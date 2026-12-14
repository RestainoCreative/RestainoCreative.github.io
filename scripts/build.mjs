// Builds every page of justinrestaino.com from /content with the renderer in site.js.
// Pages ship fully rendered (fast, readable without JavaScript, right link previews); in the
// browser site.js re-renders a page if its CMS JSON changed after this build.
// Run: ./build.sh  (or: node scripts/build.mjs)
import { renderCollection, notesURL } from '../explorations.mjs';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://justinrestaino.com';
const require = createRequire(import.meta.url);
const Site = require(join(ROOT, 'site.js'));
const { esc } = Site;

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const write = (p, s) => { mkdirSync(dirname(join(ROOT, p)), { recursive: true }); writeFileSync(join(ROOT, p), s); };
const ver = (p) => createHash('sha1').update(read(p)).digest('hex').slice(0, 8);

const home = json('content/home.json');
const about = json('content/about.json');
const work = json('content/work.json').projects;
const cases = Object.fromEntries(readdirSync(join(ROOT, 'content/projects')).filter((f) => f.endsWith('.json'))
  .map((f) => { const c = json('content/projects/' + f); return [c.slug || f.replace(/\.json$/, ''), c]; }));
for (const p of work) if (!cases[p.slug]) throw new Error(`work.json lists "${p.slug}" but content/projects/${p.slug}.json is missing`);
const dupes = JSON.parse(execFileSync('python3', [join(ROOT, 'scripts/dupes.py')], { encoding: 'utf8' }));

const CSS = `/site.css?v=${ver('site.css')}`;
const JS = `/site.js?v=${ver('site.js')}`;
const collection = json('content/explorations.json');
const edition = ['explorations.mjs', 'fetch.mjs', 'tape-art.mjs', 'explorations.css'].map(ver).join('');
const builtTapes = collection.projects.map(p => p.slug).join(' ');
const client = `<script src="${JS}" data-explorations="/explorations.mjs?v=${edition}" data-tapes="${esc(builtTapes)}" data-showreel="${esc(home.hero?.video || '')}" defer></script>`;
const HOME_TITLE = 'Justin Restaino — Creative Director, Brand + Technology';
const HOME_DESC = [home.intro?.lead, home.intro?.sub].filter(Boolean).join(' ') || HOME_TITLE;
const DEFAULT_OG = `${SITE}/media/og-image.jpg`;

// Link-preview scrapers prefer jpg/png: map a .webp to its original sibling when one exists.
function ogImage(c) {
  const cands = [];
  const h = c.hero || {}, f = c.feature || {};
  if (h.type === 'image' && h.src) cands.push(h.src);
  if (h.poster) cands.push(h.poster);
  if (f.poster) cands.push(f.poster);
  const g = (c.gallery || []).find((x) => x.type === 'image' && x.src);
  if (g) cands.push(g.src);
  for (const src of cands) {
    const local = src.split('?')[0].replace(/^\//, '');
    if (/\.webp$/i.test(local)) {
      for (const ext of ['.jpg', '.jpeg', '.png']) {
        const orig = local.replace(/\.webp$/i, ext);
        if (existsSync(join(ROOT, orig))) return `${SITE}/${orig}`;
      }
      continue;
    }
    if (existsSync(join(ROOT, local))) return `${SITE}/${local}`;
  }
  return DEFAULT_OG;
}

function head({ title, desc, path, image = DEFAULT_OG, noindex = false, extra = '' }) {
  const url = SITE + path;
  const t = esc(title), d = esc(desc), i = esc(image);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t}</title>
<meta name="description" content="${d}" />
${noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${esc(url)}" />`}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Justin Restaino" />
<meta property="og:title" content="${t}" />
<meta property="og:description" content="${d}" />
<meta property="og:url" content="${esc(url)}" />
<meta property="og:image" content="${i}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${t}" />
<meta name="twitter:description" content="${d}" />
<meta name="twitter:image" content="${i}" />
<meta name="author" content="Justin Restaino" />
<meta name="theme-color" content="#FAFAF8" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="alternate icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${CSS}" />${extra}
</head>`;
}

// JSON inside <script>: never let content close the tag early.
const dataTag = (o) => `<script type="application/json" id="page-data">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const foot = Site.fp(JSON.stringify(home.contact || {}));

function page({ kind, active, main, data, ...meta }) {
  return `${head(meta)}
<body class="page-${kind}">
${Site.header(active)}
<main>${main}</main>
${Site.footer(home)}
${data ? dataTag({ kind, foot, ...data }) : ''}
${client}
</body>
</html>
`;
}

function redirect(to, title) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="robots" content="noindex" />
<link rel="canonical" href="${esc(SITE + to)}" />
<meta http-equiv="refresh" content="0; url=${esc(to)}" />
<script>location.replace(${JSON.stringify(to)});</script>
</head>
<body><p><a href="${esc(to)}">Continue to ${esc(title)}</a></p></body>
</html>
`;
}

let n = 0;
const out = (p, s) => { write(p, s); n++; };

// Home
out('index.html', page({
  kind: 'home', active: 'home', title: HOME_TITLE, desc: HOME_DESC, path: '/',
  extra: home.hero && home.hero.poster ? `\n<link rel="preload" as="image" href="${esc(home.hero.poster)}" />` : '',
  main: Site.renderHome({ work, home }),
  data: { key: Site.fp(Site.homeKey({ work, home })) },
}));

// Each tape has a real, shareable page, separate from its game or film.
// Only the notes subdirectory is used for generated project pages.
function explorationPage(index = -1) {
  const p = collection.projects[index];
  const path = p ? notesURL(p) : '/explorations/';
  const label = 'Creative Explorations — Justin Restaino';
  const meta = head({
    title: p ? `${p.title} — ${label}` : label, desc: p?.description || collection.intro, path,
    image: p ? ogImage({ hero: { type: 'image', src: p.cover } }) : `${SITE}/media/explorations/fetch/creative-explorations.jpg`,
    extra: `\n<meta property="og:image:alt" content="${p ? esc(p.title) : 'A red dog beside the hand-lettered Creative Explorations title.'}" />\n<link rel="stylesheet" href="/explorations.css?v=${edition}" />`,
  });
  out(path.slice(1) + 'index.html', `${meta}
<body class="page-explorations">
<main>${renderCollection(collection, esc, index, home.hero?.video)}</main>
<script id="exploration-data" type="application/json">${JSON.stringify(collection).replace(/</g, '\\u003c')}</script>
${client}
</body>
</html>
`);
}
explorationPage();
collection.projects.forEach((_, index) => explorationPage(index));


// Case studies — every case file, listed or not, so old links keep working.
for (const [slug, c] of Object.entries(cases)) {
  out(`project/${slug}/index.html`, page({
    kind: 'case', active: 'work', path: `/project/${slug}/`,
    title: `${Site.caseTitle(slug, c, work)} — Justin Restaino`,
    desc: c.tagline || 'Case study by Justin Restaino, Creative Director.',
    image: ogImage(c),
    main: Site.renderCase({ slug, c, work, dupes: dupes[slug] || [] }),
    data: { slug, dupes: dupes[slug] || [], key: Site.fp(Site.caseKey({ slug, c, work })) },
  }));
}

// About — /about/ is canonical; /about.html serves the same page for old links.
const aboutPage = page({
  kind: 'about', active: 'about', path: '/about/', title: 'About — Justin Restaino',
  desc: about.bio || HOME_DESC,
  main: Site.renderAbout({ about }),
  data: { key: Site.fp(Site.aboutKey({ about })) },
});
out('about/index.html', aboutPage);
out('about.html', aboutPage);

// Old addresses that now live on the homepage grid.
out('work/index.html', redirect('/#work', 'Work — Justin Restaino'));
out('work.html', redirect('/#work', 'Work — Justin Restaino'));
out('project/index.html', redirect('/#work', 'Work — Justin Restaino'));
out('project.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Work — Justin Restaino</title>
<meta name="robots" content="noindex" />
<script>
  var p = new URLSearchParams(location.search), s = p.get('p') || p.get('slug');
  location.replace(s && /^[a-z0-9-]+$/.test(s) ? '/project/' + s + '/' : '/#work');
</script>
<noscript><meta http-equiv="refresh" content="0; url=/#work" /></noscript>
</head>
<body><p><a href="/#work">See the work</a></p></body>
</html>
`);

// 404 — GitHub Pages serves this for any missing path.
out('404.html', page({
  kind: 'notfound', active: '', path: '/404.html', noindex: true, title: 'Page not found — Justin Restaino',
  desc: 'This page doesn’t exist or has moved.',
  main: `<section class="title missing"><div class="bar"><span class="mono">404</span></div><h1>Page not found.</h1>` +
    `<p>This page doesn’t exist or has moved.</p><div class="links"><a href="/">Home</a><a href="/#work">See the work</a></div></section>`,
}));

console.log(`built ${n} pages (${Object.keys(cases).length} case studies); repeats skipped: ` +
  (Object.entries(dupes).map(([s, l]) => `${s} ×${l.length}`).join(', ') || 'none'));
