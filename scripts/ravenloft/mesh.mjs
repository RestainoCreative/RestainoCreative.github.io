// Repack the author's pre-lit RAV4 world for static hosting. No geometry,
// UVs or lighting are discarded. Validate every packet against the original.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const source = resolve(process.argv[2]);
const destination = fileURLToPath(new URL('../../explorations/castle-ravenloft/assets/scene/', import.meta.url));
const { MeshoptDecoder: decoder, MeshoptEncoder: encoder } = createRequire(source + '/package.json')(
  'meshoptimizer'
);
await Promise.all([decoder.ready, encoder.ready]);
const input = gunzipSync(readFileSync(resolve(source, 'dist/assets/scene/castle.bin')));
assert.equal(input.toString('ascii', 0, 4), 'RAV4');
assert.equal(input.readUInt32LE(4), 40);
mkdirSync(destination, { recursive: true });
const groups = [];
let pieces = [input.subarray(0, 20)],
  size = 20,
  triangles = 0,
  vertices = 0;

function flush() {
  const packed = gzipSync(Buffer.concat(pieces), { level: 8 });
  const hash = createHash('sha256').update(packed).digest('hex').slice(0, 12);
  const file = 'scene/hall-' + hash + '.bin';
  writeFileSync(destination + file.slice(6), packed);
  groups.push({ file, bytes: packed.length });
  pieces = [];
  size = 0;
}
// light.cpp bakes on three dyadic grids. Encoding the grid coordinates as
// integers makes the deltas smaller with an exact inverse, even for -0.
for (let pos = 20; pos < input.length;) {
  const [nv, ni, spans, vs, is] = Array.from({ length: 5 }, (_, i) => input.readUInt32LE(pos + i * 4));
  const start = pos + 20 + spans * 32;
  const head = Buffer.from(input.subarray(pos, start));
  const buffer = new Uint8Array(nv * 40);
  const original = input.subarray(start, start + vs);
  decoder.decodeVertexBuffer(buffer, nv, 40, original);
  const floats = new Float32Array(buffer.buffer);
  const ints = new Int32Array(buffer.buffer);
  for (let i = 0; i < nv * 10; i += 10)
    for (let c = 0; c < 5; c++) {
      const v = floats[i + c];
      const exact = v * (c < 3 ? 4096 : 8192);
      const n = Object.is(v, -0) ? -2147483648 : Number.isInteger(exact) ? exact : 0x10000000 + v * 65536;
      if (!Number.isInteger(n) || (n | 0) !== n) throw Error('Grid mismatch');
      ints[i + c] = n;
    }
  const vb = encoder.encodeVertexBuffer(buffer, nv, 40);
  // Exercise the same unpacking code the release uses in its background worker.
  const check = new Uint8Array(nv * 40);
  decoder.decodeVertexBuffer(check, nv, 40, vb);
  const out = new Float32Array(check.buffer);
  const fixed = new Int32Array(check.buffer);
  for (let i = 0; i < nv * 10; i += 10)
    for (let c = 0; c < 5; c++) {
      const n = fixed[i + c];
      out[i + c] = n === -2147483648 ? -0 : n > 0x08000000 ? (n - 0x10000000) / 65536 : n / (c < 3 ? 4096 : 8192);
    }
  decoder.decodeVertexBuffer(buffer, nv, 40, original);
  if (!Buffer.from(buffer.buffer).equals(Buffer.from(check.buffer))) throw Error('Lossless mesh check failed');
  head.writeUInt32LE(vb.length, 12);
  pieces.push(head, vb, input.subarray(start + vs, start + vs + is));
  pos = start + vs + is;
  size += head.length + vb.length + is;
  triangles += ni / 3;
  vertices += nv;
  if (size > 15 * 1024 * 1024) flush();
}
if (size) flush();
assert.equal(triangles * 3, input.readUInt32LE(8));
writeFileSync(destination + 'halls.json', JSON.stringify(groups));
console.log('Verified all vertices bit for bit.', {
  vertices,
  triangles,
  files: groups.length,
  bytes: groups.reduce((n, g) => n + g.bytes, 0),
});
