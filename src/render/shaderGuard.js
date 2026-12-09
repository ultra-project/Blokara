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
// connus passent sans frais. Sans l'extension, le comportement d'origine est gardé.
//
// `warmUp` prépare d'avance (pendant l'écran de chargement) une liste d'objets : leurs shaders sont
// compilés sans bloquer, et leurs matériaux restent en vie pour que Three.js ne jette jamais ces
// programmes, même quand la dernière créature d'une espèce disparaît.

const keep = []; // objets de préchauffage gardés en vie (leurs programmes restent en cache)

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
  const guard = { pending: 0, enabled: parallel };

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
    if (!st.program || st.program.isReady()) st.ready = true;
    return st.ready;
  }

  renderer.render = (scene, camera) => {
    // Les passes plein écran (post-traitement) ne sont pas des scènes : rendu direct.
    if (!guard.enabled || !scene?.isScene) return render(scene, camera);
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
 * Renvoie une promesse résolue quand tous les shaders sont prêts.
 */
export async function warmUp(renderer, scene, camera, objects = [], { flip = null, target = null } = {}) {
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile');
  // Les shaders dépendent de la cible (texture du post-traitement ou écran) : on compile pour celle
  // où la scène sera vraiment dessinée.
  const previousTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  for (const o of objects) {
    keep.push(o);
    o.position.y -= 10000; // hors de vue, au cas où une image serait dessinée pendant la compilation
    scene.add(o);
  }
  const waits = [];
  try {
    // La compilation est lancée tout de suite (synchrone) ; seule l'attente de la fin est asynchrone.
    const compile = () => (parallel ? waits.push(renderer.compileAsync(scene, camera)) : renderer.compile(scene, camera));
    compile();
    // `flip` : bascule d'un état (ombres…) qui change les shaders ; la seconde variante est compilée
    // aussi, puis l'état d'origine est rendu aussitôt.
    if (flip) { flip(); try { compile(); } finally { flip(); } }
  } finally {
    for (const o of objects) scene.remove(o);
    renderer.setRenderTarget(previousTarget);
  }
  await Promise.all(waits);
  for (const o of objects) o.position.y += 10000;
}
