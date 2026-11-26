// Compression des chunks par plages (run-length) : les colonnes verticales sont très répétitives
// (pierre, air), un chunk de 98 Ko tombe typiquement à quelques Ko.
// Format : suite de paires [valeur, longueur-1] (longueur 1..256).

export function rleEncode(data) {
  const out = new Uint8Array(data.length * 2);
  let o = 0;
  let i = 0;
  while (i < data.length) {
    const v = data[i];
    let run = 1;
    while (run < 256 && i + run < data.length && data[i + run] === v) run++;
    out[o++] = v;
    out[o++] = run - 1;
    i += run;
  }
  return out.slice(0, o);
}

export function rleDecode(encoded, length) {
  const out = new Uint8Array(length);
  let o = 0;
  for (let i = 0; i < encoded.length; i += 2) {
    const v = encoded[i];
    const run = encoded[i + 1] + 1;
    if (o + run > length) throw new Error('Chunk corrompu : données trop longues');
    out.fill(v, o, o + run);
    o += run;
  }
  if (o !== length) throw new Error('Chunk corrompu : données trop courtes');
  return out;
}
