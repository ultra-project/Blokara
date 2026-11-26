// Web Worker : génération de terrain et maillage hors du fil principal (cahier des charges §2.8).
import { TerrainGenerator } from './TerrainGenerator.js';
import { buildChunkMesh, transferList } from './mesher.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from './constants.js';

let generator = null;

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'init') {
    generator = new TerrainGenerator(msg.seed);
    return;
  }
  if (msg.type === 'generate') {
    const t0 = performance.now();
    const data = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
    generator.fillChunk(msg.cx, msg.cz, data);
    self.postMessage({ jobId: msg.jobId, data, ms: performance.now() - t0 }, [data.buffer]);
    return;
  }
  if (msg.type === 'mesh') {
    const mesh = buildChunkMesh(msg.padded, msg.cx, msg.cz);
    self.postMessage({ jobId: msg.jobId, mesh }, transferList(mesh));
  }
};
