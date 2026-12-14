import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { renderCollection } from '../explorations.mjs';

const Site = createRequire(import.meta.url)('../site.js');
const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/explorations.json', root), 'utf8'));
const collection = (projects) => renderCollection({ ...data, projects }, Site.esc);
const example = {
  slug: 'castle-ravenloft',
  title: 'Castle Ravenloft',
  year: '2026',
  category: 'First-person game',
  cover: '/media/explorations/ravenloft/J.webp',
  film: '/media/explorations/ravenloft/walkthrough.mp4',
};

test('the portfolio header links to the standalone collection without embedding its media', () => {
  const links = Site.header('about');
  assert.match(links, /href="\/explorations\/"/);
  assert.doesNotMatch(links, /canvas|\/media\/explorations\//);
});

test('project selection follows CMS order and appears only with multiple entries', () => {
  const first = example;
  const solo = collection([first]);
  assert.match(solo, new RegExp(`href="#${first.slug}"`));
  assert.doesNotMatch(solo, /class="navigator"/);
  const second = { ...first, slug: 'another', title: 'Light & glass', gallery: [] };
  const pair = collection([second, first]);
  assert.match(pair, /class="tape" href="#another"/);
  assert.match(pair, /Light &amp; glass/);
  assert.match(pair, /01 \/ 02/);
  assert.match(pair, /aria-label="Next project"/);
  assert.doesNotMatch(collection([]), /undefined|class="tape"/);
});

test('a visitor without JavaScript can still open the project, film and images', () => {
  const first = example;
  const html = collection([
    {
      ...first,
      link: 'https://example.com/',
      gallery: [{ image: first.cover, title: 'A "view"' }],
    },
  ]);
  const fallback = html.match(/<noscript>([\s\S]+)<\/noscript>/)[1];
  assert.ok(fallback.includes(`id="${first.slug}"`));
  assert.match(fallback, /<video [^>]*controls preload="none"/);
  assert.match(fallback, /alt="A &quot;view&quot;"/);
  assert.match(fallback, /href="https:\/\/example.com\/"/);
  const minimal = collection([{ ...first, link: 'javascript:alert(1)', film: '', gallery: [], soundtrack: '' }]);
  assert.doesNotMatch(minimal, /<video|<audio|javascript:|undefined/);
});

test('each exploration has a unique share link and all referenced media exist', () => {
  const slugs = new Set();
  function check(path) {
    assert.match(path, /^\/media\//);
    const file = statSync(new URL(path.slice(1), root));
    assert.ok(file.isFile() && file.size > 0, path);
  }
  for (const project of data.projects) {
    assert.match(project.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(!slugs.has(project.slug), project.slug);
    slugs.add(project.slug);
    check(project.cover);
    if (project.film) check(project.film);
    if (project.soundtrack) check(project.soundtrack);
    for (const item of project.gallery || []) {
      check(item.image);
      if (item.thumb) check(item.thumb);
    }
  }
  for (const asset of [
    'fetch/fetch.m4a',
    'fetch/sneeze.m4a',
    'fetch/ink.webp',
    'fetch/creative-explorations.jpg',
  ]) {
    check('/media/explorations/' + asset);
  }
});

test('the game tape links straight to play while film and gallery stay separate', () => {
  const html = collection(data.projects);
  assert.match(
    html,
    /class="tape" href="\/explorations\/castle-ravenloft\/" aria-label="Play game — Castle Ravenloft/
  );
  assert.match(html, /href="#castle-ravenloft" class="details">Film &amp; gallery/);
  assert.doesNotMatch(html, /<iframe|castle-ravenloft\/assets\/|[\t ]+\n/);
  assert.match(html, /class="nose" type="button" aria-label="Boop the dog’s nose"/);
  for (const game of ['javascript:alert(1)', '//example.com/', '/explorations/../', '/other/']) {
    const page = collection([{ ...example, game }]);
    assert.match(page, /class="tape" href="#castle-ravenloft"/);
    assert.doesNotMatch(page, /game-link|javascript:/);
  }
});

test('the web edition includes the game, all castle chunks and media credits', () => {
  for (const project of data.projects.filter((p) => p.game)) {
    assert.match(project.game, /^\/explorations\/[a-z0-9-]+\/$/);
    const folder = new URL(project.game.slice(1), root);
    const file = (path) => new URL(path, folder);
    const doc = readFileSync(file('index.html'), 'utf8');
    if (project.slug !== 'castle-ravenloft') continue;
    assert.match(doc, /id="view"/);
    assert.match(doc, /id="start".+Begin hunt/);
    assert.match(doc, /viewport-fit=cover/);
    assert.match(doc, /id="touch-nav"/);
    assert.match(doc, /id="touch" role="group"/);
    assert.match(doc, /href="\/explorations\/"/);
    const assets = [...doc.matchAll(/(?:src|href)="(\.\/assets\/index-[^"]+)"/g)].map((m) => file(m[1]));
    assert.equal(assets.length, 2);
    assert.ok(assets.every((a) => statSync(a).size > 0));
    const app = readFileSync(
      assets.find((a) => a.pathname.endsWith('.js')),
      'utf8'
    );
    const packs = JSON.parse(readFileSync(file('assets/scene/halls.json'), 'utf8'));
    const mobile = JSON.parse(readFileSync(file('assets/mobile/manifest.json'), 'utf8'));
    assert.ok(app.includes('mobile/sky.bin'));
    assert.ok(statSync(file('assets/mobile/sky.bin')).size > 0);
    assert.ok(mobile.offsets.length && mobile.offsets[0] === 0);
    assert.ok(mobile.offsets.every((v, i, a) => !i || v > a[i - 1]));
    assert.ok(statSync(file('assets/mobile/windows.bin')).size > 0);
    if (mobile.scans) assert.ok(statSync(file('assets/mobile/blocks.webp')).size > 0);
    assert.ok(packs.length > 1);
    for (const chunk of packs) {
      assert.ok(app.includes(chunk.file), chunk.file);
      assert.ok(chunk.bytes < 25 * 1024 * 1024);
      assert.equal(statSync(file('assets/' + chunk.file)).size, chunk.bytes);
    }
    for (const name of [
      'THIRD-PARTY.txt',
      'assets/scene/world.json.pack',
      'assets/scene/volume.bin',
      'assets/scene/windows.bin',
      'assets/residents.bin.pack',
      'assets/clouds.hdr',
      'assets/gate.jpg',
    ]) {
      assert.ok(statSync(file(name)).size > 0, name);
    }
  }
});
