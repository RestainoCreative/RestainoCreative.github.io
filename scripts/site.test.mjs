// Tests for the page renderer (site.js). Run: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Site = require('../site.js');
const root = new URL('../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

const work = json('content/work.json').projects;
const home = json('content/home.json');
const about = json('content/about.json');
const cases = Object.fromEntries(readdirSync(new URL('content/projects/', root)).map((f) => [f.replace(/\.json$/, ''), json('content/projects/' + f)]));
const count = (s, re) => (s.match(re) || []).length;
const kase = (slug, dupes = []) => Site.renderCase({ slug, c: cases[slug], work, dupes });

test('esc escapes markup characters', () => {
  assert.equal(Site.esc('<a&"\'>'), '&lt;a&amp;&quot;&#39;&gt;');
  assert.equal(Site.esc(undefined), '');
});

test('home: cards in work.json order, linking to static case pages', () => {
  const h = Site.renderHome({ work, home });
  assert.equal(count(h, /class="card"/g), work.length);
  const hrefs = [...h.matchAll(/class="card" href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, work.map((p) => `/project/${p.slug}/`));
  assert.match(h, /Phish – Sphere ’26/);
  assert.doesNotMatch(h, /class="metric"|150K\+/);
  assert.match(kase('phish-sphere-2026'), /<b>150K\+<\/b>/);
});

test('Paris and Louis Vuitton have separate work cards, stories and photos', () => {
  const paris = '2019-worlds', louis = 'louis-vuitton';
  const cards = work.filter(({ slug }) => slug === paris || slug === louis);
  assert.equal(new Set(cards.map(p => p.slug)).size, 2);
  assert.notEqual(cards[0].media.src, cards[1].media.src);
  const body = slug => kase(slug).split('<a class="next"')[0];
  assert.match(body(paris), /True Damage/);
  assert.doesNotMatch(body(paris), /Louis Vuitton/);
  assert.match(body(louis), /Summoner’s Cup/);
  assert.doesNotMatch(body(louis), /Emmy Award|Social impressions/);
  const photos = slug => [...body(slug).matchAll(/<img[^>]*src="([^"]+)"/g)].map(m => m[1]);
  const parisPhotos = new Set(photos(paris));
  assert.ok(photos(louis).length > 1);
  assert.ok(photos(louis).every(src => !parisPhotos.has(src)));
});

test('home: record strip, intro, reel and logos', () => {
  const h = Site.renderHome({ work, home });
  assert.match(h, /<b>3×<\/b>/);
  assert.match(h, /<b>1\.1B<\/b>/);
  assert.match(h, /<b>14\+<\/b><span class="mono">Years of experience<\/span>/);
  assert.ok(h.includes(Site.esc(home.intro.lead)));
  assert.ok(h.includes(Site.esc(home.intro.sub)));
  assert.match(h, /data-reel/);
  assert.match(h, /1:45/);
  assert.match(h, /media="\(max-width: 900px\)" src="\/media\/hero-loop-720\.mp4"/);
  assert.equal(count(h, /class="logo"/g), 10);
});

test('home: a case result change does not affect the work grid', () => {
  const key = Site.homeKey({ work, home });
  assert.equal(Site.homeKey({ work, home, cases }), key);
  assert.notEqual(Site.homeKey({ work: work.slice(1), home }), key);
});

test('case with a film: video lead, sound button, results and approach', () => {
  const h = kase('igniteupriseunleash');
  assert.match(h, /<video class="film"[^>]*src="\/media\/igniteupriseunleash\/feature\.mp4"/);
  assert.match(h, /data-sound/);
  assert.match(h, /<b>99%<\/b>/);
  assert.match(h, /Riot Games – LCS Kickoff/);
  assert.match(h, /What I led/);
});

test('case with a feature image and no film: hero image leads, feature image is in the gallery', () => {
  const h = kase('lcs-rebrand');
  assert.doesNotMatch(h, /class="film"/);
  assert.match(h, /class="lead"[^]*?src="\/media\/lcs-rebrand\/hero\.webp"/);
  assert.match(h.slice(h.indexOf('class="gallery"')), /\/media\/lcs-rebrand\/feature\.webp/);
});

test('case: repeat images listed in dupes are left out; nothing shows twice', () => {
  const h = kase('2019-worlds', ['/media/2019-worlds/g01.webp']);
  assert.doesNotMatch(h, /g01\.webp/);
  const srcs = [...h.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !s.includes('/next'));
  const gallery = srcs.slice(0, -1); // last image is the next-project card
  assert.equal(new Set(gallery).size, gallery.length);
});

test('case: gallery videos play inline, muted', () => {
  const h = kase('slyde');
  assert.match(h, /<video[^>]*muted[^>]*src="\/media\/slyde\/build-the-brain\.mp4"/);
});

test('case: next project follows work.json order and wraps; unlisted cases point to the first', () => {
  assert.match(kase('slyde'), /class="next" href="\/project\/phish-sphere-2026\/"/);
  assert.match(kase('2017-worlds'), /class="next" href="\/project\/2018-worlds\/"/);
  assert.match(kase('lost-and-found'), /class="next" href="\/project\/phish-sphere-2026\/"/);
});

test('case not on the list renders from its own facts', () => {
  const h = kase('pfl-brand-film');
  assert.match(h, new RegExp(Site.esc(cases['pfl-brand-film'].title)));
  assert.doesNotMatch(h, /undefined/);
});

test('cases render without undefined or empty sections', () => {
  for (const slug of Object.keys(cases)) {
    const h = kase(slug);
    assert.doesNotMatch(h, /undefined|null|NaN/, slug);
    assert.doesNotMatch(h, /<section class="strip results"><\/section>/, slug);
  }
});

test('about: bio, disciplines, 10 experience rows, 4 awards', () => {
  const h = Site.renderAbout({ about });
  assert.match(h, /Justin Restaino/);
  assert.ok(h.includes(Site.esc(about.bio)));
  assert.equal(count(h.split('class="about-words">')[1].split('</div>')[0], /<p>/g), about.story.length);
  assert.ok(h.includes('<a href="https://www.myslyde.com/">www.myslyde.com</a>'));
  assert.ok(h.includes(`<a href="mailto:${about.email}">Hit me up.</a>`));
  assert.equal(count(h, /class="disc"/g), 3);
  assert.equal(count(h, /class="row xp"/g), 10);
  assert.equal(count(h, /class="row aw"/g), 4);
  assert.match(h, /Senior Graphics Designer &amp; Producer/);
});

test('header marks the active page; footer carries email and socials', () => {
  assert.match(Site.header('about'), /href="\/about\/" aria-current="page"/);
  const f = Site.footer(home);
  assert.match(f, /mailto:jrestaino91@gmail\.com/);
  assert.match(f, /LinkedIn/);
  assert.match(f, /Instagram/);
});

test('WITHIN launches from an independent case study without loading its player', () => {
  assert.ok(work.some(p => p.slug === 'within' && p.tags[0] === 'Proof of Concept'));
  const html = kase('within');
  assert.match(html, /Proof of Concept/);
  assert.match(html, /href="\/within\/">Launch experience/);
  assert.doesNotMatch(html, /<iframe|\/within\/assets\//);
  for (const experience of ['javascript:alert(1)', '//example.com/', '/../']) {
    const c = { ...cases.within, experience };
    assert.doesNotMatch(Site.renderCase({slug:'within', c, work}), /class="launch"|Launch experience/);
  }
});

test('WITHIN uses a Summary heading while other cases default to Results', () => {
  assert.ok(kase('within').includes('<section class="note"><div class="mono">Summary</div>'));
  assert.ok(kase('2019-worlds').includes('<section class="note"><div class="mono">Results</div>'));
});
