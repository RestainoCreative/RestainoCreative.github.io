import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { renderCollection, notesURL } from '../explorations.mjs';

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
  film: '/media/explorations/ravenloft/the-castle-unfolds.mp4',
};

test('the portfolio header links to the standalone collection without embedding its media', () => {
  const links = Site.header('about');
  assert.match(links, /href="\/explorations\/"/);
  assert.doesNotMatch(links, /canvas|\/media\/explorations\//);
});

test('the shelf lists every project in CMS order, with a real link for each notes page', () => {
  assert.doesNotMatch(collection([]), /undefined|class="tape"/);
  const solo = renderCollection({ projects: [example] }, Site.esc, 0);
  assert.doesNotMatch(solo, /class="next-tape"|class="spine-link/);
  const another = { ...example, slug: 'another', title: 'Light & glass', gallery: [] };
  const list = [
    another,
    example,
    { ...example, slug: 'different', title: 'Another title' },
    { ...another, slug: 'fourth' },
  ];
  const html = collection(list);
  assert.deepEqual(
    [...html.matchAll(/href="([^"]+)" class="tape"/g)].map((m) => m[1]),
    list.map(notesURL)
  );
  assert.match(html, /Light &amp; glass/);
  assert.doesNotMatch(html, /class="encounter/);
  assert.match(html, /class="rack count-4"/);
  const end = renderCollection({ projects: list }, Site.esc, 3);
  assert.match(end, /class="next-tape" data-notes href="\/explorations\/notes\/another\/"/);
  assert.match(end, /class="spine-link [^"]+" data-notes href="\/explorations\/notes\/another\/"/);
});

test('a standalone story includes What, How and Result in order, with media and an exit', () => {
  data.projects.forEach((project, i) => {
    const html = renderCollection(data, Site.esc, i);
    const entry = html.match(/<article class="encounter[\s\S]*?<\/article>/)[0];
    assert.ok(entry.includes(`data-slug="${project.slug}"`));
    assert.match(entry, /class="world-back bone-link" href="\/explorations\/"/);
    assert.match(entry, /class="world-back end-back" href="\/explorations\/"/);
    assert.equal((html.match(/<article class="encounter/g) || []).length, 1);
    const headings = [...entry.matchAll(/<h2>.*?<span class="audible">([^<]+)<\/span>/gs)].map((m) => m[1]);
    assert.deepEqual(headings, ['What', 'How', 'Result']);
    for (const key of ['description', 'how', 'result']) {
      assert.ok(project[key].trim().length > 0);
      assert.ok(entry.includes('<p>' + Site.esc(project[key]) + '</p>'));
    }
    if (project.film) {
      assert.match(project.filmLength, /^\d+:[0-5]\d$/);
      assert.match(entry, /class="watch|class="ticket watch"/);
      assert.ok(entry.includes(`<video src="${project.film}"`));
      assert.match(entry, /controls playsinline preload="none"/);
    }
    assert.equal((entry.match(/data-index=/g) || []).length, project.gallery?.length || 0);
  });
});

test('notes paths cannot escape their subdirectory and CMS strings are escaped', () => {
  for (const slug of ['..', '../thing', 'a/b', ' A', 'x?js', 'bad--name', 'a"b', '', null, undefined]) {
    assert.throws(() => notesURL({ slug }), /Invalid exploration/);
  }
  const unsafe = {
    ...example,
    title: 'A "title" & <svg onload=attack()>',
    description: '<img onerror=bad()>',
    how: '<p>ok</p>',
    result: '</p><script>bad()</script>',
  };
  const html = renderCollection({ projects: [unsafe] }, Site.esc, 0);
  assert.doesNotMatch(html, /<svg onload|<script>bad|<img onerror|<p><p>/);
  assert.match(html, /A &quot;title&quot; &amp; &lt;svg/);
});

test('between CMS updates and builds a new tape can still link to its hash address', () => {
  const fresh = { ...example, pendingBuild: true };
  assert.ok(collection([fresh]).includes(`href="/explorations/#${fresh.slug}" class="tape"`));
  assert.equal(notesURL(fresh), '/explorations/notes/castle-ravenloft/');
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
  assert.ok(fallback.includes(`<video src="${first.film}"`));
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
    if (project.heroVideo) check(project.heroVideo);
    if (project.heroVideoSmall) check(project.heroVideoSmall);
    if (project.heroPoster) check(project.heroPoster);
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
  assert.ok(html.includes('href="/explorations/castle-ravenloft/" class="game-link ticket"'));
  assert.ok(
    html.includes(
      'href="/explorations/notes/castle-ravenloft/" class="tape" aria-label="Castle Ravenloft project notes"'
    )
  );
  assert.doesNotMatch(html, /<iframe|castle-ravenloft\/assets\/|[\t ]+\n/);
  assert.match(html, /class="nose" type="button" aria-label="Boop the dog’s nose"/);
  for (const game of ['javascript:alert(1)', '//example.com/', '/explorations/../', '/other/']) {
    const page = collection([{ ...example, game }]);
    assert.ok(page.includes('href="/explorations/notes/castle-ravenloft/" class="tape"'));
    assert.doesNotMatch(page, /game-link|javascript:/);
  }
});

test('Ravenloft labels the phone controls while leaving other games and films alone', () => {
  const game = data.projects.find((p) => p.slug === 'castle-ravenloft');
  assert.match(collection([game]), /class="ravenloft-phone" hidden>Computer only<\/small>/);
  const notes = renderCollection({ projects: [game] }, Site.esc, 0);
  assert.match(notes, /class="file-size"><strong class="ravenloft-phone" hidden>Computer only<\/strong>/);
  assert.match(notes, /class="ravenloft-desktop">Plays in your browser<\/span> · 280 MB/);
  const phone = { ...game, computerOnly: true };
  const mobileNotes = renderCollection({ projects: [phone] }, Site.esc, 0);
  assert.doesNotMatch(mobileNotes, /class="game-link/);
  assert.match(mobileNotes, /class="quick-film ticket"/);
  assert.match(mobileNotes, /Game available on <strong>computer only/);
  assert.match(mobileNotes, /class="ticket watch"/);
  const other = { ...game, slug: 'other-game', game: '/explorations/other-game/' };
  assert.doesNotMatch(renderCollection({ projects: [other] }, Site.esc, 0), /ravenloft-phone|Computer only/);
  assert.doesNotMatch(collection(data.projects.filter((p) => !p.game)), /ravenloft-phone|Computer only/);
  const css = readFileSync(new URL('explorations/ravenloft-phone.css', root), 'utf8');
  assert.match(css, /any-pointer:coarse/);
  assert.match(css, /orientation:landscape/);
});

test('Lost and Found uses the original film and stills and has its own playable tape', () => {
  const film = data.projects.find((p) => p.slug === 'lost-and-found');
  const source = JSON.parse(readFileSync(new URL('content/projects/lost-and-found.json', root), 'utf8'));
  assert.equal(film.film, source.feature.src);
  assert.deepEqual(
    film.gallery.map((v) => v.image).sort(),
    [source.hero.src, ...source.gallery.map((v) => v.src)].sort()
  );
  const html = collection([film]);
  assert.ok(
    html.includes(
      'href="/explorations/notes/lost-and-found/" class="quick-film ticket" aria-label="Watch Lost and Found"'
    )
  );
  assert.ok(html.includes('<video src="' + film.film + '"'));
  assert.doesNotMatch(html, /class="game-link/);
});

test('the web edition includes the game, all castle chunks and media credits', () => {
  for (const project of data.projects.filter((p) => p.game)) {
    assert.match(project.game, /^\/explorations\/[a-z0-9-]+\/$/);
    const folder = new URL(project.game.slice(1), root);
    const file = (path) => new URL(path, folder);
    const doc = readFileSync(file('index.html'), 'utf8');
    if (project.slug !== 'castle-ravenloft') continue;
    assert.match(doc, /id="view"/);
    assert.ok(doc.includes('href="/explorations/ravenloft-phone.css"'));
    assert.match(doc, /class="ravenloft-phone" role="note".+Computer only/);
    assert.match(doc, /id="start".+Begin hunt/);
    assert.match(doc, /href="\/explorations\/"/);
    assert.match(doc, /if \(mobileVisitor\(\)\) location.replace\('\/explorations\/#castle-ravenloft'\);/);
    assert.doesNotMatch(doc, /id="touch-nav"|<script[^>]*src=/);
    const assets = [...doc.matchAll(/(?:import\(|href=)"(\.\/assets\/index-[^"]+)"/g)].map((m) => file(m[1]));
    assert.equal(assets.length, 2);
    assert.ok(assets.every((a) => statSync(a).size > 0));
    const app = readFileSync(
      assets.find((a) => a.pathname.endsWith('.js')),
      'utf8'
    );
    const packs = JSON.parse(readFileSync(file('assets/scene/halls.json'), 'utf8'));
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

test('Slyde links to the studio from the shelf and plays the launch film in the notes', () => {
  const studio = data.projects.find((p) => p.slug === 'slyde');
  const source = JSON.parse(readFileSync(new URL('content/projects/slyde.json', root), 'utf8'));
  assert.equal(studio.film, source.feature.src);
  assert.equal(studio.cover, source.hero.src);
  const shelf = collection([studio]).split('<noscript>')[0];
  assert.match(shelf, /href="https:\/\/www\.myslyde\.com\/"[^>]*>Visit Slyde/);
  assert.doesNotMatch(shelf, /quick-film|game-link/);
  const notes = renderCollection({ projects: [studio] }, Site.esc, 0);
  assert.match(notes, /class="ticket watch"/);
  assert.ok(notes.includes('<video src="' + source.feature.src + '"'));
});

test('Slyde leads with the welcome page product film and keeps the launch film and pictures separate', () => {
  const studio = data.projects.find((p) => p.slug === 'slyde');
  const notes = renderCollection(data, Site.esc, data.projects.indexOf(studio));
  const lead = notes.match(/<figure class="snapshot">([\s\S]*?)<\/figure>/)[1];
  assert.ok(lead.includes('src="/media/slyde/slyde-film-v4-1080.mp4"'));
  assert.ok(lead.includes('media="(max-width: 760px)" src="/media/slyde/slyde-film-v4-720.mp4"'));
  assert.ok(lead.includes('poster="' + studio.heroPoster + '"'));
  assert.doesNotMatch(notes, /\/media\/reel\.mp4/);
  assert.match(lead, /controls muted loop playsinline/);
  assert.match(lead, /class="browse gallery-label"/);
  assert.doesNotMatch(lead, /<img|class="arrows"/);
  assert.ok(notes.includes('<video src="' + studio.film + '"'));
  assert.doesNotMatch(renderCollection(data, Site.esc, -1), /class="hero-video"/);
  assert.doesNotMatch(renderCollection(data, Site.esc, 0), /class="hero-video"/);
});

test('Little Trouble opens its own touch-friendly game and keeps the game files off the shelf', () => {
  const game = data.projects.find((p) => p.slug === 'little-trouble');
  assert.equal(game.game, '/explorations/little-trouble/');
  const shelf = collection([game]);
  assert.ok(shelf.includes('href="' + game.game + '" class="game-link ticket"'));
  assert.doesNotMatch(shelf, /ravenloft-phone|little-trouble\/assets\//);
  const entry = renderCollection({ projects: [game] }, Site.esc, 0);
  assert.match(entry, /Touch or mouse/);
  assert.ok(entry.includes('src="' + game.film + '"'));
  const folder = new URL(game.game.slice(1), root);
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', folder), 'utf8'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  const worker = readFileSync(new URL('sw.js', folder), 'utf8');
  const files = JSON.parse(worker.match(/const files=(\[.*\])/)[1]);
  for (const file of ['index.html', 'credits.txt', ...files]) {
    const url = new URL(file, folder);
    assert.ok(url.href.startsWith(folder.href) && statSync(url).size > 0, file);
  }
  const html = readFileSync(new URL('index.html', folder), 'utf8');
  assert.match(html, /<canvas id="toy"/);
  for (const [, file] of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)) assert.ok(files.includes(file), file);
});

test('WITHIN has separate notes and launch links on the tape shelf', () => {
  const i = data.projects.findIndex(p => p.slug === 'within');
  assert.equal(data.projects[i].category, 'Proof of Concept');
  const shelf = collection(data.projects).split('<noscript>')[0];
  assert.ok(shelf.includes('href="/explorations/notes/within/" class="tape"'));
  assert.ok(shelf.includes('href="/within/" aria-label="Explore WITHIN"'));
  const page = renderCollection(data, Site.esc, i).split('<article class="encounter')[1].split('</article>')[0];
  assert.match(page, /Proof of Concept/);
  assert.match(page, /href="\/within\/".*>Launch experience/);
  assert.doesNotMatch(shelf + page, /\/within\/assets\/|<iframe/);
});
