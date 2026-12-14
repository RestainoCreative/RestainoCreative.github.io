// Whitespace in third-party notices and bundled shader strings comes from
// the upstream packages. Keep their wording and normalize line endings.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function finish(out) {
  const assets = readdirSync(join(out,'assets')).filter(file => /\.txt$|^index-.*\.js$/.test(file));
  for (const name of ['index.html','THIRD-PARTY.txt',...assets.map(file=>'assets/'+file)]) {
    const file = join(out,name);
    const text = readFileSync(file,'utf8');
    const normalized = text.replace(/[ \t]+$/gm,'').trimEnd()+'\n';
    if (normalized !== text) writeFileSync(file,normalized);
  }
}
