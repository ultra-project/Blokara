// Web Worker : génération de terrain et maillage hors du fil principal (cahier des charges §2.8).
import { createGenerator } from './dimensions.js';
import { buildChunkMesh, transferList } from './mesher.js';
import { computeChunkLight } from './light.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from './constants.js';

let generator = null;

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'init') {
    generator = createGenerator(msg.dimension ?? 'surface', msg.seed);
    return;
  }
  if (msg.type === 'generate') {
    const t0 = performance.now();
    const data = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
    generator.fillChunk(msg.cx, msg.cz, data);
    const t1 = performance.now();
    const light = computeChunkLight(data);
    const t2 = performance.now();
    self.postMessage({ jobId: msg.jobId, data, light, ms: t1 - t0, lightMs: t2 - t1 }, [data.buffer, light.buffer]);
    return;
  }
  if (msg.type === 'light') {
    // Chunk relu depuis le disque : la lumière n'est pas sauvegardée, on la recalcule.
    const t0 = performance.now();
    const light = computeChunkLight(msg.data);
    self.postMessage({ jobId: msg.jobId, light, lightMs: performance.now() - t0 }, [light.buffer]);
    return;
  }
  if (msg.type === 'mesh') {
    const mesh = buildChunkMesh(msg.padded, msg.cx, msg.cz, msg.paddedLight);
    self.postMessage({ jobId: msg.jobId, mesh }, transferList(mesh));
  }
};
