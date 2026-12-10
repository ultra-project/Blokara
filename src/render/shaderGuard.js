// Shaders sans gel du navigateur.
//
// Three.js compile un shader la première fois qu'un matériau est dessiné, et cette compilation bloque
// le navigateur (de quelques dizaines de millisecondes à plus d'une seconde sur les petites machines) :
// c'était le gel à la première créature d'une espèce, à la première explosion, au premier portail…
//
// Le garde se place devant renderer.render : avant chaque image, tout objet visible dont le matériau
// n'a pas encore son shader prêt est d'abord compilé en tâche de fond (extension
// KHR_parallel_shader_compile, présente sur tous les navigateurs récents), puis caché le temps que
// le GPU finisse ; il apparaît à l'image d'après, sans jamais bloquer la page. Les matériaux déjà
// connus passent sans frais. Sans l'extension (Safari, rendu logiciel…), la compilation bloque
// forcément : le garde l'étale alors sur plusieurs images (quelques shaders par image) au lieu de
// tout compiler d'un bloc, pour que la page et la génération du monde continuent d'avancer.
//
// `warmUp` prépare d'avance (pendant l'écran de chargement) une liste d'objets : leurs shaders sont
// compilés sans bloquer, et leurs matériaux restent en vie pour que Three.js ne jette jamais ces
// programmes, même quand la dernière créature d'une espèce disparaît.

const keep = []; // objets de préchauffage gardés en vie (leurs programmes restent en cache)
const linked = new WeakSet(); // programmes déjà liés (sans l'extension : liaison forcée, bloquante)

/** Attend la fin de la compilation d'un programme (bloquant) : Three.js lit alors ses uniformes. */
function linkProgram(program) {
  if (linked.has(program)) return;
  program.getUniforms();
  linked.add(program);
}

const nextFrame = () => new Promise((r) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => r()) : setTimeout(r, 16)));

function lightStamp(lights, scene, renderer) {
  let s = '';
  for (const l of lights) s += l.type[0] + l.type[1] + (l.castShadow ? '*' : '') + ',';
  return `${s}|${scene.fog ? (scene.fog.isFogExp2 ? 'e' : 'f') : ''}|${renderer.getRenderTarget() ? 't' : 's'}|${renderer.shadowMap.enabled ? 1 : 0}`;
}

/** Installe le garde sur un renderer (une fois). Renvoie un objet d'état (nombre de shaders en cours). */
export function guardShaders(renderer) {
  if (renderer.__shaderGuard) return renderer.__shaderGuard;
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile');
  const props = renderer.properties;
  const state = new WeakMap(); // matériau → { key, program, ready }
  const render = renderer.render.bind(renderer);
  const lights = [], drawables = [], hidden = [];
  const guard = { pending: 0, enabled: true, parallel };
  // Sans l'extension : budget de compilation bloquante par rendu (au moins un shader par image).
  const BUDGET_MS = 10;
  let spent = 0, linkedThisRender = 0;

  const collect = (o) => {
    if (o.isLight) lights.push(o);
    else if (o.isMesh || o.isPoints || o.isLine || o.isSprite) drawables.push(o);
  };

  function ready(material, object, scene, camera, stamp) {
    const key = stamp + '#' + material.version;
    let st = state.get(material);
    if (!st || st.key !== key) {
      // Matériau nouveau (ou changé) : compilation lancée sans attendre le résultat.
      renderer.compile(object, camera, scene);
      st = { key, program: props.get(material).currentProgram, ready: false };
      state.set(material, st);
    }
    if (st.ready) return true;
    if (!st.program) st.ready = true;
    else if (parallel) st.ready = st.program.isReady();
    else if (linked.has(st.program)) st.ready = true;
    else if (linkedThisRender === 0 || spent < BUDGET_MS) {
      const t = performance.now();
      linkProgram(st.program);
      spent += performance.now() - t;
      linkedThisRender++;
      st.ready = true;
    }
    return st.ready;
  }

  renderer.render = (scene, camera) => {
    // Les passes plein écran (post-traitement) ne sont pas des scènes : rendu direct.
    if (!guard.enabled || !scene?.isScene) return render(scene, camera);
    spent = 0; linkedThisRender = 0;
    scene.traverseVisible(collect);
    const stamp = lightStamp(lights, scene, renderer);
    let pending = 0;
    for (const o of drawables) {
      const m = o.material;
      if (!m) continue;
      let ok = true;
      if (Array.isArray(m)) { for (const x of m) if (x && !ready(x, o, scene, camera, stamp)) ok = false; }
      else ok = ready(m, o, scene, camera, stamp);
      if (!ok) { o.visible = false; hidden.push(o); pending++; }
    }
    guard.pending = pending;
    lights.length = 0; drawables.length = 0;
    try {
      render(scene, camera);
    } finally {
      for (const o of hidden) o.visible = true;
      hidden.length = 0;
    }
  };
  renderer.__shaderGuard = guard;
  return guard;
}

/**
 * Compile sans bloquer les shaders de `objects` tels qu'ils seront dessinés dans `scene` (vers `target`).
 * Les objets ne sont pas laissés dans la scène ; leurs matériaux sont gardés en vie.
 * `flip` : bascule d'un état (ombres…) qui change les shaders ; la seconde variante est compilée aussi
 * (pour les objets et pour tout ce qui est déjà dans la scène), puis l'état d'origine est rendu aussitôt.
 * `sliced` : en tâche de fond pendant la partie, un objet par image (pas d'à-coup).
 * Renvoie une promesse résolue quand tous les shaders sont prêts.
 */
export async function warmUp(renderer, scene, camera, objects = [], { flip = null, target = null, sliced = false } = {}) {
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile');
  keep.push(...objects);
  const waits = [];
  const toLink = new Set();
  // La compilation est lancée tout de suite (synchrone) ; seule l'attente de la fin est asynchrone.
  // Sans l'extension, les programmes sont seulement lancés ici, puis liés un à un plus bas.
  // Les shaders dépendent de la cible (texture du post-traitement ou écran) : on compile pour celle
  // où la scène sera vraiment dessinée.
  const compile = (what, withFlip) => {
    const previousTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    const one = () => {
      if (parallel) { waits.push(renderer.compileAsync(what, camera, scene)); return; }
      for (const m of renderer.compile(what, camera, scene)) {
        const program = renderer.properties.get(m).currentProgram;
        if (program) toLink.add(program);
      }
    };
    try {
      one();
      if (withFlip) { flip(); try { one(); } finally { flip(); } }
    } finally {
      renderer.setRenderTarget(previousTarget);
    }
  };

  if (!sliced) {
    for (const o of objects) {
      o.position.y -= 10000; // hors de vue, au cas où une image serait dessinée pendant la compilation
      scene.add(o);
    }
    try {
      compile(scene, false);
      if (flip) compile(scene, true);
    } finally {
      for (const o of objects) { scene.remove(o); o.position.y += 10000; }
    }
  } else {
    // Un objet par image ; pour la variante `flip` de la scène, un représentant par matériau.
    const items = objects.map((o) => [o, !!flip]);
    if (flip) {
      const seen = new Set();
      scene.traverse((o) => {
        if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (seen.has(m)) return;
        seen.add(m);
        items.push([o, 'only']);
      });
    }
    for (const [o, mode] of items) {
      if (mode === 'only') { flip(); try { compile(o, false); } finally { flip(); } } else compile(o, mode);
      await nextFrame();
    }
  }
  await Promise.all(waits);
  // Sans l'extension : liaison bloquante étalée, au plus ~10 ms par image (au moins un programme).
  let t0 = performance.now();
  for (const program of toLink) {
    if (linked.has(program)) continue;
    linkProgram(program);
    if (performance.now() - t0 > 10) { await nextFrame(); t0 = performance.now(); }
  }
}
