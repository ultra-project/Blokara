// Fichier de sauvegarde unique (.blokara) : toutes les parties du navigateur dans un seul fichier.
//
// Contenu : en-tête « BLOKARA1 », puis un bloc compressé gzip qui contient
//   [longueur du JSON sur 4 octets][JSON][données binaires mises bout à bout].
// Le JSON décrit les mondes (métadonnées et chunks, exactement comme dans IndexedDB) et les
// statistiques et succès de chaque monde. Les tableaux typés (chunks compressés, etc.) ne passent
// pas par le texte : ils sont rangés dans la partie binaire et le JSON n'en garde que la place.
//
// Pur JavaScript, sans DOM : testé sous Node (tests/fichier-sauvegarde.test.js).

export const SAVE_FILE_MAGIC = 'BLOKARA1';
export const SAVE_FILE_VERSION = 1;
export const SAVE_FILE_EXTENSION = '.blokara';

const TYPED = {
  Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array,
  Float32Array, Float64Array, BigInt64Array, BigUint64Array,
};

/** Remplace les tableaux typés par des renvois vers la partie binaire (blobs). */
function flatten(value, blobs) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) return { $num: String(value) };
    if (typeof value === 'bigint') return { $big: value.toString() };
    return value;
  }
  if (ArrayBuffer.isView(value)) {
    const type = value.constructor.name;
    if (!TYPED[type]) throw new Error(`Type binaire non pris en charge : ${type}`);
    blobs.push(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
    return { $bin: blobs.length - 1, type };
  }
  if (value instanceof ArrayBuffer) {
    blobs.push(new Uint8Array(value));
    return { $bin: blobs.length - 1, type: 'ArrayBuffer' };
  }
  if (Array.isArray(value)) return value.map((v) => flatten(v, blobs));
  if (value instanceof Map) return { $map: [...value].map(([k, v]) => [flatten(k, blobs), flatten(v, blobs)]) };
  if (value instanceof Set) return { $set: [...value].map((v) => flatten(v, blobs)) };
  if (value instanceof Date) return { $date: value.getTime() };
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v === undefined) continue;
    // Une clé d'objet qui commence par « $ » est protégée pour ne pas être prise pour un marqueur.
    out[k.startsWith('$') ? `$${k}` : k] = flatten(v, blobs);
  }
  return out;
}

function inflate(value, blobs) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => inflate(v, blobs));
  if ('$bin' in value) {
    const bytes = blobs[value.$bin];
    if (!bytes) throw new Error('Fichier de sauvegarde abîmé (données binaires manquantes).');
    const copy = bytes.slice(); // aligné, indépendant du fichier
    if (value.type === 'ArrayBuffer') return copy.buffer;
    const Ctor = TYPED[value.type];
    if (!Ctor) throw new Error(`Type binaire inconnu : ${value.type}`);
    return new Ctor(copy.buffer, 0, copy.byteLength / Ctor.BYTES_PER_ELEMENT);
  }
  if ('$num' in value) return Number(value.$num);
  if ('$big' in value) return BigInt(value.$big);
  if ('$map' in value) return new Map(value.$map.map(([k, v]) => [inflate(k, blobs), inflate(v, blobs)]));
  if ('$set' in value) return new Set(value.$set.map((v) => inflate(v, blobs)));
  if ('$date' in value) return new Date(value.$date);
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k.startsWith('$$') ? k.slice(1) : k] = inflate(v, blobs);
  return out;
}

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/**
 * Sauvegarde complète → octets du fichier.
 * @param {{ worlds: Array<{ name: string, meta: object, chunks: Array<[string, object]> }>, local: Record<string,string> }} snapshot
 *   chunks : [« cx,cz », enregistrement] ; local : entrées de localStorage propres aux mondes (stats, succès).
 */
export async function packSave(snapshot) {
  const blobs = [];
  const doc = { magic: SAVE_FILE_MAGIC, version: SAVE_FILE_VERSION, ...flatten({ ...snapshot, writtenAt: snapshot.writtenAt ?? Date.now() }, blobs) };
  const json = new TextEncoder().encode(JSON.stringify(doc));
  let size = 4 + json.length;
  for (const b of blobs) size += b.length;
  const body = new Uint8Array(size);
  new DataView(body.buffer).setUint32(0, json.length, true);
  body.set(json, 4);
  let o = 4 + json.length;
  for (const b of blobs) { body.set(b, o); o += b.length; }
  // Les blobs sont rangés dans l'ordre : leurs positions se retrouvent en relisant les longueurs.
  const header = new TextEncoder().encode(JSON.stringify({ lengths: blobs.map((b) => b.length) }));
  const gz = await pipe(body, new CompressionStream('gzip'));
  const out = new Uint8Array(SAVE_FILE_MAGIC.length + 4 + header.length + gz.length);
  out.set(new TextEncoder().encode(SAVE_FILE_MAGIC), 0);
  new DataView(out.buffer).setUint32(SAVE_FILE_MAGIC.length, header.length, true);
  out.set(header, SAVE_FILE_MAGIC.length + 4);
  out.set(gz, SAVE_FILE_MAGIC.length + 4 + header.length);
  return out;
}

/** Octets du fichier → sauvegarde complète (même forme que pour packSave, plus writtenAt). */
export async function unpackSave(bytes) {
  bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const magic = new TextDecoder().decode(bytes.subarray(0, SAVE_FILE_MAGIC.length));
  if (magic !== SAVE_FILE_MAGIC) throw new Error('Ce fichier n\'est pas une sauvegarde Blokara.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const headerLen = view.getUint32(SAVE_FILE_MAGIC.length, true);
  const headerStart = SAVE_FILE_MAGIC.length + 4;
  const { lengths } = JSON.parse(new TextDecoder().decode(bytes.subarray(headerStart, headerStart + headerLen)));
  let body;
  try {
    body = await pipe(bytes.subarray(headerStart + headerLen), new DecompressionStream('gzip'));
  } catch {
    throw new Error('Fichier de sauvegarde abîmé (décompression impossible).');
  }
  const jsonLen = new DataView(body.buffer).getUint32(0, true);
  const doc = JSON.parse(new TextDecoder().decode(body.subarray(4, 4 + jsonLen)));
  if (doc.version > SAVE_FILE_VERSION) throw new Error('Cette sauvegarde vient d\'une version plus récente du jeu.');
  const blobs = [];
  let o = 4 + jsonLen;
  for (const len of lengths) { blobs.push(body.subarray(o, o + len)); o += len; }
  const { magic: _m, version: _v, ...rest } = doc;
  const data = inflate(rest, blobs);
  return { writtenAt: data.writtenAt ?? 0, worlds: data.worlds ?? [], local: data.local ?? {} };
}

/** Moment de la dernière sauvegarde d'un monde (pour savoir quelle copie est la plus récente). */
export function worldStamp(meta) {
  return meta?.savedAt ?? meta?.played ?? meta?.created ?? 0;
}

/** Nom du monde principal (« monde::fournaise » appartient à « monde »). */
export function rootWorld(name) {
  const i = name.indexOf('::');
  return i < 0 ? name : name.slice(0, i);
}

/**
 * Quels mondes du fichier remplacent ceux du navigateur : ceux qui manquent, et ceux dont la
 * copie du fichier est plus récente. Un monde et ses dimensions (« nom::dimension ») vont
 * toujours ensemble, d'après la date du monde principal.
 * @param {Array<{name, meta}>} fileWorlds
 * @param {Map<string, object>} localMetas nom → métadonnées dans le navigateur
 * @returns {Set<string>} noms des mondes principaux à reprendre du fichier
 */
export function worldsToImport(fileWorlds, localMetas) {
  const out = new Set();
  const fileRoots = new Map();
  for (const w of fileWorlds) {
    const root = rootWorld(w.name);
    if (w.name === root) fileRoots.set(root, w.meta);
    else if (!fileRoots.has(root)) fileRoots.set(root, null);
  }
  for (const [root, meta] of fileRoots) {
    const local = localMetas.get(root);
    if (!local || worldStamp(meta) > worldStamp(local)) out.add(root);
  }
  return out;
}

/** Clés de localStorage qui suivent un monde : statistiques et succès. */
export const WORLD_LOCAL_PREFIXES = ['blokara.stats.', 'blokara.succes.'];

export function localKeyWorld(key) {
  const p = WORLD_LOCAL_PREFIXES.find((x) => key.startsWith(x));
  return p ? key.slice(p.length) : null;
}
