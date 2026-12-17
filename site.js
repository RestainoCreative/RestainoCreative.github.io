/* justinrestaino.com — page renderer.
 * The same functions run in Node (scripts/build.mjs prerenders every page) and in the browser,
 * where boot() re-renders a page if the live CMS JSON in /content changed since the last build. */
(function (root, factory) {
  const Site = factory();
  if (typeof module === 'object' && module.exports) module.exports = Site;
  else { root.Site = Site; Site.boot(); }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => (s == null ? '' : String(s).replace(/[&<>"']/g, (c) => ESC[c]));
  const attr = esc;
  const trim = (s) => (s == null ? '' : String(s).trim());
  const isVideo = (m) => !!m && (m.type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(m.src || ''));
  const fact = (c, k) => trim(((c && c.facts) || []).find((f) => trim(f.k) === k)?.v);
  const metric = (m) => esc(trim(m.n) + (m.suffix || ''));
  const entry = (work, slug) => (work || []).find((p) => p.slug === slug) || null;
  const cardImage = (p) => (p.media && (isVideo(p.media) ? p.media.poster : p.media.src)) || '';

  /* ── Shared chrome ─────────────────────────────────────── */
  function header(active) {
    const link = (href, label, key) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="top"><a class="name" href="/">Justin Restaino<span>Creative Director</span></a>` +
      `<nav>${link('/#work', 'Work', 'work')}${link('/about/', 'About', 'about')}<a href="#contact">Contact</a>` +
      `<a class="explore" href="/explorations/"><i aria-hidden="true"></i>Explorations</a></nav></header>`;
  }

  function footer(home) {
    const ct = (home && home.contact) || {};
    const links = [];
    if (ct.email) links.push(`<a href="mailto:${attr(ct.email)}">${esc(ct.email)}</a>`);
    (ct.socials || []).filter((s) => s.url).forEach((s) => links.push(`<a href="${attr(s.url)}" rel="me noopener" target="_blank">${esc(s.label)}</a>`));
    const where = trim(ct.location).split('\n').map(trim).filter(Boolean).join(' · ');
    return `<footer class="foot" id="contact"><div class="mono">Contact</div><div>` +
      `<h2>Let’s make something.</h2><div class="links">${links.join('')}</div>` +
      `<p class="mono fine">© ${new Date().getFullYear()} Justin Restaino${where ? ' · ' + esc(where) : ''}</p></div></footer>`;
  }

  const strip = (cls, cells) => cells.length ? `<section class="strip ${cls}">${cells.join('')}</section>` : '';
  const sec = (label, inner, cls = '') => `<section class="sec${cls ? ' ' + cls : ''}"><div class="mono">${esc(label)}</div><div class="body">${inner}</div></section>`;
  const paras = (list) => (list || []).map(trim).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');

  /* ── Home ──────────────────────────────────────────────── */
  function renderHome({ work, home }) {
    const hero = home.hero || {};
    const loopSrc = [hero.loopSmall && `<source media="(max-width: 900px)" src="${attr(hero.loopSmall)}">`, hero.loop && `<source src="${attr(hero.loop)}">`].filter(Boolean).join('');
    const reel = `<section class="reel">` +
      `<video class="loop" autoplay muted loop playsinline preload="auto" poster="${attr(hero.poster)}" aria-label="Showreel preview">${loopSrc}</video>` +
      (hero.video ? `<button class="play" type="button" data-reel>▶&nbsp; Play reel with sound${hero.length ? ' · ' + esc(hero.length) : ''}</button>` : '') +
      `</section>` +
      (hero.video ? `<div class="overlay" id="reelOverlay" hidden><button class="x" type="button" aria-label="Close reel">✕</button>` +
        `<video controls playsinline preload="none" poster="${attr(hero.poster)}" src="${attr(hero.video)}"></video></div>` : '');

    const nums = ((home.numbers && home.numbers.metrics) || []).map((m) =>
      `<div><b>${esc(String(m.value ?? '') + (m.suffix || ''))}</b><span class="mono">${esc(m.label)}</span></div>`);

    const intro = home.intro && home.intro.lead
      ? `<section class="intro"><div class="mono">About</div><p>${esc(home.intro.lead)} <span>${esc(home.intro.sub)}</span> <a class="more" href="/about/">More about me&nbsp;→</a></p></section>` : '';

    const years = work.map((p) => +p.year).filter(Boolean);
    const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '';
    const cards = work.map((p) => {
      return `<a class="card" href="/project/${attr(p.slug)}/">` +
        `<div class="im"><img loading="lazy" decoding="async" src="${attr(cardImage(p))}" alt="${attr(p.short || p.title)}"></div>` +
        `<h3>${esc(p.short || p.title)}</h3><div class="mono">${esc(trim((p.tags || [])[0]))}${p.year ? ' · ' + esc(p.year) : ''}</div></a>`;
    });

    const logos = (home.brandLogos || []).filter((l) => l.image).map((l) =>
      `<img class="logo" loading="lazy" src="${attr(l.image)}" alt="${attr(l.name)}">`);

    return reel + strip('record', nums) + intro +
      `<div class="head" id="work"><span class="mono">Selected work</span><span class="mono">${work.length} projects${span ? ' · ' + span : ''}</span></div>` +
      `<section class="grid">${cards.join('')}</section>` +
      (logos.length ? `<section class="logos"><span class="mono">Clients &amp; partners</span><div class="row">${logos.join('')}</div></section>` : '');
  }
  const homeKey = ({ work, home }) => JSON.stringify({ work, home });

  /* ── Case study ────────────────────────────────────────── */
  const caseTitle = (slug, c, work) => trim(entry(work, slug)?.short) || trim(c.title) || slug;

  function media(m, cls) {
    if (isVideo(m)) return `<video${cls ? ` class="${cls}"` : ''} autoplay muted loop playsinline preload="metadata"${m.poster ? ` poster="${attr(m.poster)}"` : ''} src="${attr(m.src)}"></video>`;
    return `<img loading="lazy" decoding="async" src="${attr(m.src)}" alt="${attr(m.alt || m.caption || '')}">`;
  }

  function renderCase({ slug, c, work, dupes }) {
    const e = entry(work, slug) || {};
    const title = caseTitle(slug, c, work);
    const eyebrow = [fact(c, 'Client') || fact(c, 'Brand') || trim(e.client), fact(c, 'Year') || trim(e.year), trim((c.tags || e.tags || [])[0])].filter(Boolean).map(esc).join(' · ');
    const f = c.feature && c.feature.src ? c.feature : null;
    const hero = c.hero && c.hero.src ? c.hero : null;

    let lead = '', leadSrc = null;
    const film = isVideo(f) ? f : isVideo(hero) ? hero : null;
    if (film) {
      const poster = film.poster || (hero && !isVideo(hero) ? hero.src : '');
      lead = `<video class="film" autoplay muted loop playsinline preload="metadata"${poster ? ` poster="${attr(poster)}"` : ''} src="${attr(film.src)}"></video>` +
        `<button class="play" type="button" data-sound>▶&nbsp; Play film with sound</button>`;
    } else if (hero) {
      leadSrc = hero.src;
      lead = `<img decoding="async" fetchpriority="high" src="${attr(hero.src)}" alt="${attr(hero.alt || title)}">`;
    }

    // Keep the WebGL player off the case page until the visitor launches it.
    const experience = /^\/[a-z0-9-]+\/$/.test(c.experience || '') ? c.experience : '';
    if (experience && leadSrc) {
      lead = `<a class="launch" href="${attr(experience)}" aria-label="Launch ${attr(title)}">${lead}</a>`;
    }

    const skip = new Set(dupes || []);
    const seen = new Set([leadSrc, film && film.src].filter(Boolean));
    const shown = [c.challenge && c.challenge.media, f && !isVideo(f) ? f : null, ...(c.gallery || [])].filter((m) => {
      if (!m || !m.src || seen.has(m.src) || skip.has(m.src)) return false;
      seen.add(m.src);
      return true;
    });

    const metrics = ((c.impact && c.impact.metrics) || []).filter((m) => trim(m.n));
    const note = trim(c.impact && c.impact.note);
    const facts = (c.facts || []).filter((x) => trim(x.v));
    const approach = c.approach || {};
    const led = (approach.led || []).map(trim).filter(Boolean);

    const idx = (work || []).findIndex((p) => p.slug === slug);
    const nx = (work || [])[idx < 0 ? 0 : (idx + 1) % work.length];

    return `<section class="title"><div class="bar"><span class="mono">${eyebrow}</span><a class="mono" href="/#work">← All work</a></div>` +
      `<h1>${esc(title)}</h1>${c.tagline ? `<p>${esc(c.tagline)}</p>` : ''}` +
      (experience ? `<div class="experience"><a href="${attr(experience)}">Launch experience ↗</a><span>Scroll or swipe · Headphones recommended</span></div>` : '') + '</section>' +
      (lead ? `<section class="lead">${lead}</section>` : '') +
      strip('results', metrics.map((m) => `<div><b>${metric(m)}</b><span class="mono">${esc(m.k)}</span></div>`)) +
      (note ? `<section class="note"><div class="mono">${esc(trim(c.impact.heading) || 'Results')}</div><p>${esc(note)}</p></section>` : '') +
      strip('facts', facts.map((x) => `<div><span class="mono">${esc(x.k)}</span><div class="v">${esc(x.v)}</div></div>`)) +
      ((c.challenge && (c.challenge.body || []).length) ? sec('Challenge', paras(c.challenge.body)) : '') +
      ((approach.body || []).length || led.length ? sec('Approach', paras(approach.body) +
        (led.length ? `<div class="mono led">What I led</div><ul>${led.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')) : '') +
      (shown.length ? `<section class="gallery">${shown.map((m, k) =>
        `<figure class="${k % 3 === 0 ? 'wide' : ''}">${media(m)}${trim(m.caption) ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`).join('')}</section>` : '') +
      ((c.credits || []).length ? `<section class="credits"><div class="mono">Credits</div><dl>${c.credits.map((x) => `<dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd>`).join('')}</dl></section>` : '') +
      (nx && nx.slug !== slug ? `<a class="next" href="/project/${attr(nx.slug)}/"><div class="bar"><span class="mono">Next project</span><span class="mono">${esc(trim((nx.tags || [])[0]))}${nx.year ? ' · ' + esc(nx.year) : ''}</span></div>` +
        `<h2>${esc(nx.short || nx.title)}&nbsp;→</h2><div class="im"><img loading="lazy" decoding="async" src="${attr(cardImage(nx))}" alt=""></div></a>` : '');
  }
  const caseKey = ({ slug, c, work }) => JSON.stringify({ c, w: work.map((p) => [p.slug, p.short, p.title, p.year, p.tags, p.media]) , slug });

  /* ── About ─────────────────────────────────────────────── */
  function renderAbout({ about: a }) {
    const story = paras(a.story)
      .replace('www.myslyde.com', '<a href="https://www.myslyde.com/">www.myslyde.com</a>')
      .replace('Hit me up.', (text) => a.email ? `<a href="mailto:${attr(a.email)}">${text}</a>` : text);
    const rows = (list, cls, fn) => `<div class="rows">${(list || []).map((x) => `<div class="row ${cls}">${fn(x)}</div>`).join('')}</div>`;
    return `<section class="title"><div class="bar"><span class="mono">About</span></div><h1>${esc(a.name)}</h1>${a.bio ? `<p>${esc(a.bio)}</p>` : ''}</section>` +
      `<section class="about-hero">${a.portrait ? `<figure class="portrait"><img decoding="async" src="${attr(a.portrait)}" alt="${attr(a.name)}"></figure>` : ''}` +
      `<div class="about-words">${story}</div></section>` +
      strip('facts highlights', (a.highlights || []).map((h, i) => `<div><span class="mono">${String(i + 1).padStart(2, '0')}</span><div class="v">${esc(h)}</div></div>`)) +
      ((a.disciplines || []).length ? sec('What I do', a.disciplines.map((d, i) =>
        `<div class="disc"><span class="mono">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(d.title)}</h3><p>${esc(d.body)}</p></div></div>`).join('') +
        ((a.capabilities || []).length ? `<div class="chips">${a.capabilities.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : '')) : '') +
      ((a.experience || []).length ? sec('Experience', rows(a.experience, 'xp', (x) => `<b>${esc(x.role)}</b><span>${esc(x.org)}</span><i>${esc(x.years)}</i>`)) : '') +
      ((a.awards || []).length ? sec('Awards', rows(a.awards, 'aw', (x) => `<b>${esc(x.title)}</b><span>${esc(x.detail)}</span><i>${esc(x.year)}</i>`)) : '') +
      (a.wideImage ? `<section class="wide-photo"><img loading="lazy" decoding="async" src="${attr(a.wideImage)}" alt=""></section>` : '') +
      ((a.funFacts || []).length || a.descriptor ? sec('Off the clock',
        (a.descriptor ? `<p class="big">${esc(a.descriptor)}</p>` : '') +
        ((a.funFacts || []).length ? `<ul>${a.funFacts.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '') +
        (a.sideImage ? `<figure class="side"><img loading="lazy" decoding="async" src="${attr(a.sideImage)}" alt=""></figure>` : ''), 'offclock') : '');
  }
  const aboutKey = ({ about }) => JSON.stringify(about);

  /* ── Browser behaviour ─────────────────────────────────── */
  const fp = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };

  function bind(doc) {
    const ov = doc.getElementById('reelOverlay');
    if (ov) {
      const v = ov.querySelector('video'), loop = doc.querySelector('.reel .loop');
      const close = () => { ov.hidden = true; v.pause(); doc.body.classList.remove('locked'); if (loop) loop.play().catch(() => {}); };
      doc.querySelectorAll('[data-reel]').forEach((b) => b.addEventListener('click', () => {
        ov.hidden = false; doc.body.classList.add('locked'); if (loop) loop.pause();
        v.currentTime = 0; v.play().catch(() => {}); ov.querySelector('.x').focus();
      }));
      ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('.x')) close(); });
      doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ov.hidden) close(); });
    }
    doc.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => {
      const film = b.parentElement.querySelector('video');
      film.muted = false; film.loop = false; film.controls = true; film.currentTime = 0;
      film.play().catch(() => {}); b.remove();
    }));
  }

  async function refresh(doc, page) {
    const get = (p) => fetch(p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
    let html = null, key = '';
    const home = await get('/content/home.json');
    if (page.kind === 'home') {
      const work = (await get('/content/work.json')).projects;
      key = homeKey({ work, home }); html = () => renderHome({ work, home });
    } else if (page.kind === 'case') {
      const [work, c] = await Promise.all([get('/content/work.json').then((w) => w.projects), get(`/content/projects/${page.slug}.json`)]);
      key = caseKey({ slug: page.slug, c, work }); html = () => renderCase({ slug: page.slug, c, work, dupes: page.dupes });
    } else if (page.kind === 'about') {
      const about = await get('/content/about.json');
      key = aboutKey({ about }); html = () => renderAbout({ about });
    }
    if (html && fp(key) !== page.key) { doc.querySelector('main').innerHTML = html(); bind(doc); }
    if (fp(JSON.stringify(home.contact || {})) !== page.foot) doc.querySelector('.foot').outerHTML = footer(home);
  }

  // Keep the immersive page and its media off the regular portfolio's load path.
  function explorations(doc, data) {
    const entry = doc.querySelector('.top .explore');
    const moduleURL = doc.querySelector('script[data-explorations]')?.dataset.explorations;
    if (!moduleURL) return;
    let ready;
    const load = () => ready ||= import(moduleURL).then(module => module.prepare(esc, data));
    if (data) {
      load().then(open => open()).catch(() => { /* The standalone page also works without animation. */ });
      return;
    }
    if (!entry) return;
    const warm = () => load().catch(() => { ready = null; });
    entry.addEventListener('pointerenter', warm);
    entry.addEventListener('focus', warm);
    entry.addEventListener('pointerdown', warm);
    entry.addEventListener('click', async event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (entry.getAttribute('aria-busy') === 'true') return;
      entry.setAttribute('aria-busy', 'true');
      try {
        const open = await load();
        await open(entry);
      } catch {
        location.assign(entry.href);
      } finally {
        entry.removeAttribute('aria-busy');
      }
    });
  }

  function boot() {
    if (typeof document === 'undefined') return;
    const start = () => {
      const standalone = document.getElementById('exploration-data');
      explorations(document, standalone && JSON.parse(standalone.textContent));
      if (standalone) return;
      bind(document);
      const el = document.getElementById('page-data');
      if (!el || !/^https?:$/.test(location.protocol)) return;
      let page; try { page = JSON.parse(el.textContent); } catch (e) { return; }
      setTimeout(() => refresh(document, page).catch(() => {}), 1200);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  return { esc, header, footer, renderHome, renderCase, renderAbout, caseTitle, homeKey, caseKey, aboutKey, fp, boot };
});
