// Build the portfolio edition in an isolated directory. Never change the game.
import {
  realpathSync,
  mkdtempSync,
  cpSync,
  symlinkSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  unlinkSync,
} from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { finish } from './finish.mjs';

const source = resolve(process.argv[2]);
const out = fileURLToPath(new URL('../../explorations/castle-ravenloft/', import.meta.url));
const read = (f) => readFileSync(f, 'utf8');
const table = read(join(out, 'assets/scene/halls.json'));
const { build } = await import(pathToFileURL(createRequire(source + '/package.json').resolve('vite')));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'portfolio-game-')));
cpSync(join(source, 'src'), join(scratch, 'src'), { recursive: true });
cpSync(join(source, 'index.html'), join(scratch, 'index.html'));
symlinkSync(join(source, 'node_modules'), join(scratch, 'node_modules'), 'dir');
symlinkSync(join(source, 'public'), join(scratch, 'public'), 'dir');
const extra = (file) => read(new URL(file, import.meta.url));
function change(file, list) {
  let str = read(join(scratch, file));
  for (const [needle, replacement] of list) {
    if (needle instanceof RegExp ? !needle.test(str) : !str.includes(needle)) {
      throw new Error('Review the updated game source in ' + file + ' near ' + needle);
    }
    str = str.replace(needle, () => replacement);
  }
  writeFileSync(join(scratch, file), str);
}
change('src/resources.js', [
  [/async function get\(path\) \{[\s\S]*?\n\}/, extra('stream.mjs')],
  [
    /const response = await get\('scene\/castle.bin'\)[\s\S]+?const geos = \[\]/,
    'const stream = halls(' + table + ')\n  const geos = []',
  ],
  ['[1024,2560,4096]', '[1024,1792,2048]'],
  ['[832,1408,2048]', '[832,1152,1664]'],
]);
change('src/decode.js', [
  ['const view = new Float32Array(raw.buffer)', 'const fixed = new Int32Array(raw.buffer)'],
  [
    /arr\[k\] = view\[j\][\s\S]*?arr\[k \+ 4\] = view\[j \+ 4\]/,
    `for (let c=0;c<5;c++) {
      const n=fixed[j+c];
      arr[k+c]=n===-2147483648 ? -0 : n>0x08000000 ? (n-0x10000000)/65536 : n/(c<3?4096:8192);
    }`,
  ],
]);
change('src/input.js', [
  [
    'keyDown(e){',
    `keyDown(e){
    if(e.target.closest?.('#shelf a, #fan-project a'))return`,
  ],
]);
// Let the title and the progress message paint between expensive WebGL work.
change('src/engine.js', [
  [
    'const world=this.world=res.world',
    `const atGate=async(label)=>{
      const caption=document.querySelector('#loading small')
      if(caption)caption.textContent=label
      await new Promise(done=>{
        const timer=setTimeout(done,100)
        requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);done()}))
      })
    }
    await atGate('Lighting the castle')
    const world=this.world=res.world`,
  ],
  [
    'const people=this.people=new Characters(render)',
    `await atGate('Waking the household')
    const people=this.people=new Characters(render)`,
  ],
  [
    'progress(.045)',
    `progress(.045)
    await atGate('Opening the gates')`,
  ],
]);
change('src/main.js', [
  [
    "el.setAttribute('aria-valuenow',pct)",
    `el.setAttribute('aria-valuenow',pct)
    const label=$('small',el)
    label.dataset.progress=pct+'%'
    if(pct>=55 && pct<90)label.textContent='Building Ravenloft'`,
  ],
  [
    "$('#loading b').style.width='100%'",
    `$('#loading b').style.width='100%'
    $('#loading small').dataset.progress='100%'`,
  ],
  [
    'await this.engine.open(n=>this.progress(n))',
    `const probe=document.createElement('canvas').getContext('webgl2',{antialias:false})
    if(!probe || !globalThis.DecompressionStream || !globalThis.WebAssembly) {
      const message=!probe ? 'WebGL 2 is unavailable here. Try a browser with hardware acceleration turned on.' : 'This browser can’t unpack the castle. Try a recent version of Chrome or Safari.'
      $('#fatal p').textContent=message+' You can still watch the film and browse the gallery.'
      $('#fatal').hidden=false
      return
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    await this.engine.open(n=>this.progress(n))`,
  ],
  [
    "'Ravenloft needs WebGL 2 and hardware acceleration. '+(err?.message||String(err))",
    `'Please reload the game, or try a browser with WebGL 2 and hardware acceleration. '+(err?.message||String(err))`,
  ],
]);
const shelf = `<nav id="shelf" aria-label="Portfolio">
      <a href="/explorations/"><svg viewBox="0 0 18 16" aria-hidden="true"><path d="M17 8H1.5m6.5-6.4L1.5 8 8 14.4"/></svg>Explorations</a>
      <a href="/explorations/#castle-ravenloft">Film &amp; gallery<svg viewBox="0 0 18 16" aria-hidden="true"><path d="M1 8h15.5M10 1.6 16.5 8 10 14.4"/></svg></a>
      <span class="ravenloft-phone" role="note" hidden><svg viewBox="0 0 24 22" aria-hidden="true"><rect x="1.5" y="2" width="21" height="14" rx="1.5"/><path d="M12 16v4m-6 0h12"/></svg>Computer only</span>
    </nav>`;
change('index.html', [
  ['<main id="stage">', '<main id="stage">\n    ' + shelf],
  [
    '<footer class="title-tools">',
    '<div id="fan-project">Unofficial fan project · <a href="./THIRD-PARTY.txt" target="_blank" rel="noopener">Credits</a></div>\n      <footer class="title-tools">',
  ],
  ['<small>The mists part</small>', '<small data-progress="0%">The mists part</small>'],
  [
    '<title>Castle Ravenloft · Curse of Strahd</title>',
    `<title>Play Castle Ravenloft — Justin Restaino</title>
  <meta property="og:image" content="https://justinrestaino.com/media/explorations/ravenloft/J.jpg">
  <meta property="og:title" content="Play Castle Ravenloft — Justin Restaino">
  <link rel="preload" as="image" href="./assets/gate.jpg">
  <link rel="stylesheet" href="/explorations/ravenloft-phone.css">`,
  ],
]);
const css = join(scratch, 'src/style.css');
writeFileSync(css, read(css) + '\n' + extra('portfolio.css'));
const old = readdirSync(join(out, 'assets')).filter((n) => /^(index|acoustic-source)-[\w-]{8}\.(js|css)$/.test(n));
await build({
  root: scratch,
  base: './',
  configFile: false,
  cacheDir: join(scratch, 'cache'),
  logLevel: 'error',
  build: { target: 'es2022', outDir: out, assetsInlineLimit: 0, emptyOutDir: false, copyPublicDir: false },
});
finish(out);
const document = read(join(out, 'index.html'));
const script = read(join(out, document.match(/import\("(\.\/assets\/index-.*?\.js)"/)[1]));
for (const file of old)
  if (!script.includes(file) && !document.includes(file)) unlinkSync(join(out, 'assets', file));
console.log('Game mounted at /explorations/castle-ravenloft/.', document.match(/index-[\w-]{8}\.(?:js|css)/g));
