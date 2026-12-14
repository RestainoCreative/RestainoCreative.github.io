// Whitespace in third-party notices and bundled shader strings comes from
// the upstream packages. Keep their wording and normalize line endings.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { mobileVisitor } from '../../explorations.mjs';

// Guard bookmarks and previously shared links before importing the 3D engine.
export function desktopEntry(html) {
  return html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,
    (_, file) => `<script type="module">
    ${mobileVisitor.toString().replaceAll('\n', '\n    ')}
    if (mobileVisitor()) location.replace('/explorations/#castle-ravenloft');
    else import("${file}");
  </script>`);
}

export function finish(out) {
  const assets = readdirSync(join(out,'assets')).filter(file => /\.txt$|^index-.*\.js$/.test(file));
  for (const name of ['index.html','THIRD-PARTY.txt',...assets.map(file=>'assets/'+file)]) {
    const file = join(out,name);
    const text = readFileSync(file,'utf8');
    const normalized = (name === 'index.html' ? desktopEntry(text) : text).replace(/[ \t]+$/gm,'').trimEnd()+'\n';
    if (normalized !== text) writeFileSync(file,normalized);
  }
}
