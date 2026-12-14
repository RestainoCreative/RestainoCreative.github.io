// Transcode only the high-resolution material scans for the web edition.
// Keep the original atlas dimensions in the metadata for shader layer selection.
import { resolve, join } from 'node:path';
import { cpSync, copyFileSync, readFileSync, readdirSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const release = resolve(process.argv[2], 'dist');
const out = fileURLToPath(new URL('../../explorations/castle-ravenloft/', import.meta.url));
const source = join(release, 'assets'),
  target = join(out, 'assets');
mkdirSync(join(target, 'scene'), { recursive: true });
mkdirSync(join(target, 'surfaces'), { recursive: true });
for (const file of ['crest.svg', 'THIRD-PARTY.txt']) copyFileSync(join(release, file), join(out, file));
for (const file of readdirSync(source)) {
  if (/\.(bin|woff2|txt|svg|jpg)$/.test(file) && !['residents.bin', 'pilgrim.bin'].includes(file)) {
    copyFileSync(join(source, file), join(target, file));
  }
}
cpSync(join(source, 'omens'), join(target, 'omens'), { recursive: true });
for (const file of ['scene/volume.bin', 'scene/windows.bin']) copyFileSync(join(source, file), join(target, file));
for (const file of ['scene/world.json', 'residents.bin', 'pilgrim.bin']) {
  writeFileSync(join(target, file + '.pack'), gzipSync(readFileSync(join(source, file)), { level: 8 }));
}
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  '-i',
  join(source, 'clouds.hdr'),
  '-vf',
  'scale=2048:1024:flags=lanczos',
  '-frames:v',
  '1',
  '-c:v',
  'hdr',
  join(target, 'clouds.hdr'),
]);
const scan = join(source, 'surfaces');
const list = JSON.parse(readFileSync(join(scan, 'index.json'), 'utf8'));
let total = 0;
for (const file of readdirSync(scan)) {
  const id = file.split('.')[0],
    meta = list[id],
    dest = join(target, 'surfaces', file);
  const normal = file.endsWith('.n.webp');
  const edge = ['ash', 'blocks'].includes(id) ? 2048 : 1152;
  if (meta && !meta.decal && !/\.h[01]\./.test(file) && meta.size > edge) {
    execFileSync('cwebp', [
      '-quiet',
      '-q',
      normal ? '85' : '83',
      '-m',
      '4',
      '-resize',
      String(edge),
      String(edge),
      join(scan, file),
      '-o',
      dest,
    ]);
    if (statSync(join(scan, file)).size < statSync(dest).size) copyFileSync(join(scan, file), dest);
  } else copyFileSync(join(scan, file), dest);
  total += statSync(dest).size;
}
console.log('Material library bytes', total);
