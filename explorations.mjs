const title = 'Creative Explorations — Justin Restaino';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');
const base = '/explorations/';
const edition = new URL(import.meta.url).search;
const soundPath = '/media/explorations/fetch/';
const isPlainClick = (event) =>
  !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
const gamePath = (p) => (/^\/explorations\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(p.game || '') ? p.game : '');

function action(p) {
  return gamePath(p) ? 'Play game' : 'Open project';
}
function details(p) {
  return p.film && p.gallery?.length ? 'Film & gallery' : 'Project details';
}
function tapeLabel(p) {
  return action(p) + ' — ' + p.title + (gamePath(p) && p.download ? ' (' + p.download + ')' : '');
}
function playGame(p, esc) {
  return gamePath(p)
    ? `<a class="game-link" href="${esc(gamePath(p))}">Play game <span>${esc(p.download)}</span></a>`
    : '';
}

function soundButton() {
  return `<button class="sound" type="button" aria-pressed="false" aria-label="Sound">
    <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="sound-label">Sound off</span>
  </button>`;
}

function arrows(name) {
  return `<div class="arrows">
    <button data-step="-1" aria-label="Previous ${name}">←</button>
    <button data-step="1" aria-label="Next ${name}">→</button>
  </div>`;
}

function projectLink(project, esc) {
  return /^https?:\/\//i.test(project.link || '')
    ? `<a class="outbound" href="${esc(project.link)}" target="_blank" rel="noopener">Open project ↗</a>`
    : '';
}

// Build-time HTML doubles as the fallback when scripts or canvas are unavailable.
export function renderCollection(data, esc) {
  const first = data.projects[0];
  if (!first) return '<div class="no-worlds"><h1>Creative Explorations</h1><a href="/">← Portfolio</a></div>';
  const fallback = data.projects
    .map((p) =>
      [
        `<article id="${esc(p.slug)}"><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p>`,
        playGame(p, esc),
        projectLink(p, esc),
        p.soundtrack ? `<audio src="${esc(p.soundtrack)}" controls preload="none"></audio>` : '',
        p.film ? `<video src="${esc(p.film)}" poster="${esc(p.cover)}" controls preload="none"></video>` : '',
        ...(p.gallery || []).map((v) => `<img loading="lazy" src="${esc(v.image)}" alt="${esc(v.title)}">`),
        '</article>',
      ].join('')
    )
    .join('');
  return `<div class="universe" tabindex="-1">
    <section class="fetch" aria-labelledby="collection-title">
      <h1 id="collection-title">Creative Explorations</h1>
      <p class="intro-text">${esc(data.intro)}</p>
      <canvas aria-hidden="true"></canvas>
      <div class="print" aria-hidden="true"></div>
      <div class="fetch-nav">
        <a href="/" class="return"><span aria-hidden="true">←</span> Portfolio</a>
        <div class="tools">
          ${soundButton()}
          <button class="replay" type="button"><span aria-hidden="true">↻</span> Replay</button>
          <a href="#${esc(first.slug)}" class="details">${esc(details(first))}</a>
        </div>
      </div>
      <a class="tape" href="${esc(gamePath(first) || '#' + first.slug)}" aria-label="${esc(tapeLabel(first))}">
        <img src="${esc(first.cover)}" alt="" fetchpriority="high">
        <span aria-live="polite">${esc(tapeLabel(first))}</span>
      </a>
      <button class="nose" type="button" aria-label="Boop the dog’s nose"></button>
      <div class="quip" role="status"></div>
      ${data.projects.length > 1 ? `<div class="navigator"><span class="position">01 / ${pad(data.projects.length)}</span>${arrows('project')}</div>` : ''}
      <div class="skip-bar">${soundButton()}<button class="skip" type="button">Skip <span aria-hidden="true">→</span></button></div>
    </section>
    <noscript>${fallback}</noscript>
  </div>`.replace(/^ +$/gm, '');
}

function renderProject(project, esc) {
  const words = project.title.trim().split(/\s+/);
  const last = words.pop();
  const name = words.length ? esc(words.join(' ')) + ' <em>' + esc(last) + '</em>' : esc(last);
  const views = project.gallery || [];
  const images = views
    .map(
      (view, index) =>
        `<button data-index="${index}" aria-label="${esc(view.title || 'Image ' + (index + 1))}"><img src="${esc(view.thumb || view.image)}" alt="" loading="lazy"></button>`
    )
    .join('');
  return `<article class="encounter" tabindex="-1">
    <div class="project-view"><img class="panorama" src="${esc(project.cover)}" alt="${esc(project.title)}"></div>
    <header class="skybar">
      <a href="/explorations/" class="world-back"><span aria-hidden="true">←</span> Creative Explorations</a>
      ${project.soundtrack ? soundButton() : ''}
    </header>
    <div class="project-details">
      <div class="summary">
        <div class="coordinates">${esc(project.category)} <span>/</span> ${esc(project.year)}</div>
        <h2>${name}</h2>
        <p>${esc(project.description)}</p>
      </div>
      <div class="actions">
        ${playGame(project, esc)}
        ${project.film ? '<button class="watch">Watch film</button>' : ''}
        ${views.length ? `<button class="browse">Gallery <span>${views.length}</span></button>` : ''}
        ${projectLink(project, esc)}
      </div>
      ${views.length > 1 ? `<div class="scene-control"><div class="readout"></div>${arrows('image')}</div>` : ''}
    </div>
    ${
      views.length
        ? `<dialog class="viewer" aria-label="${esc(project.title)} gallery">
      <div class="viewer-bar"><strong>${esc(project.title)}</strong>${project.soundtrack ? soundButton() : ''}<button class="dismiss" aria-label="Close gallery">×</button></div>
      <div class="lightbox"><img alt=""></div>
      <div class="legend"><div class="readout" aria-live="polite"></div>${views.length > 1 ? arrows('image') : ''}</div>
      <div class="roll">${images}</div>
    </dialog>`
        : ''
    }
    ${
      project.film
        ? `<dialog class="cinema" aria-label="${esc(project.title)} film">
      <button class="dismiss" aria-label="Close film">×</button>
      <video src="${esc(project.film)}" poster="${esc(project.cover)}" controls playsinline preload="none"></video>
    </dialog>`
        : ''
    }
  </article>`;
}

function loadImage(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

function swipe(element, step) {
  let start;
  element.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    element.setPointerCapture?.(event.pointerId);
    start = [event.clientX, event.clientY, event.pointerId];
  });
  element.addEventListener('pointercancel', () => {
    start = null;
  });
  element.addEventListener('pointerup', (event) => {
    if (!start || event.pointerId !== start[2]) return;
    const dx = event.clientX - start[0],
      dy = event.clientY - start[1];
    start = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    step(-Math.sign(dx));
    const suppress = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    element.addEventListener('click', suppress, { capture: true, once: true });
    setTimeout(() => element.removeEventListener('click', suppress, true), 300);
  });
  element.addEventListener('dragstart', (event) => event.preventDefault());
}

function soundState(root, playing, label) {
  root.querySelectorAll('.sound').forEach((button) => {
    button.setAttribute('aria-pressed', String(playing));
    button.querySelector('.sound-label').textContent = playing ? 'Sound on' : 'Sound off';
    button.title = label || 'Sound';
  });
}

function bindProject(article, project, esc, music, exit) {
  const views = project.gallery || [];
  const gallery = article.querySelector('.viewer');
  const roll = article.querySelector('.roll');
  const photo = article.querySelector('.panorama');
  const cinema = article.querySelector('.cinema');
  const movie = article.querySelector('video');
  const audio = project.soundtrack ? new Audio() : null;
  let current = views[0]?.image === project.cover ? 0 : -1;
  let resume = false;
  if (audio) {
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.58;
    audio.src = project.soundtrack;
    const update = () => soundState(article, !audio.paused, project.track);
    audio.onplay = audio.onpause = update;
    update();
    if (music.enabled) audio.play().catch(update);
  }

  function show(index) {
    if (!views.length) return;
    current = (index + views.length) % views.length;
    const view = views[current];
    const readout = `<span class="coordinates">${pad(current + 1)} / ${pad(views.length)}</span>${esc(view.title)}`;
    article.querySelectorAll('.readout').forEach((el) => {
      el.innerHTML = readout;
    });
    if (gallery.open) {
      const image = gallery.querySelector('.lightbox img');
      image.alt = view.title || '';
      image.src = view.image;
      roll
        .querySelectorAll('button')
        .forEach((button, i) => button.setAttribute('aria-current', String(i === current)));
      const thumb = roll.children[current];
      roll.scrollLeft = thumb.offsetLeft - roll.offsetLeft - (roll.clientWidth - thumb.offsetWidth) / 2;
    } else if (photo.getAttribute('src') !== view.image) {
      loadImage(view.image)
        .then(() => {
          if (views[current] !== view) return;
          photo.src = view.image;
          photo.alt = view.title || project.title;
          if (!reduced())
            photo.animate(
              [
                { opacity: 0.35, transform: 'scale(1.025)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 520, easing: 'ease-out' }
            );
        })
        .catch(() => {});
    }
  }

  const step = (direction) => show((current < 0 && direction < 0 ? 0 : current) + direction);
  if (gallery) {
    if (current === 0) show(0);
    swipe(article.querySelector('.panorama'), step);
    gallery.onclose = () => show(current);
    swipe(gallery.querySelector('.lightbox'), step);
  }
  if (movie) {
    cinema.onclose = () => {
      movie.pause();
      if (resume && !document.hidden) audio.play().catch(() => {});
    };
  }
  article.addEventListener('click', (event) => {
    const button = event.target.closest('button, .world-back');
    if (!button) return;
    if (button.matches('.world-back')) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      exit();
    } else if (button.matches('.sound')) {
      music.setEnabled(audio.paused);
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    } else if (button.matches('.dismiss')) {
      button.closest('dialog').close();
    } else if (button.matches('.watch')) {
      resume = audio && !audio.paused;
      audio?.pause();
      cinema.showModal();
      movie.currentTime = 0;
      movie.play().catch(() => {});
    } else if (button.matches('.browse')) {
      gallery.showModal();
      show(Math.max(0, current));
      gallery.querySelector('.dismiss').focus();
    } else if (button.hasAttribute('data-step')) step(Number(button.dataset.step));
    else if (button.hasAttribute('data-index')) show(Number(button.dataset.index));
  });

  function key(event) {
    if (cinema?.open) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Escape' && !gallery?.open) {
      event.preventDefault();
      exit();
    }
  }
  let resumeAudio = false;
  function silence() {
    if (document.hidden) {
      resumeAudio = audio && !audio.paused;
      audio?.pause();
      movie?.pause();
    } else if (resumeAudio && !cinema?.open) {
      resumeAudio = false;
      audio.play().catch(() => {});
    }
  }
  document.addEventListener('visibilitychange', silence);
  document.addEventListener('keydown', key);
  return () => {
    document.removeEventListener('visibilitychange', silence);
    document.removeEventListener('keydown', key);
    resume = false;
    movie?.pause();
    if (movie) {
      movie.removeAttribute('src');
      movie.load();
    }
    audio?.pause();
    article.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
  };
}

function loadStyles() {
  const href = '/explorations.css' + edition;
  if (document.querySelector('link[href="' + href + '"]')) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = href;
    style.onload = resolve;
    style.onerror = reject;
    document.head.append(style);
  });
}

async function getCollection(baked) {
  try {
    const response = await fetch('/content/explorations.json', { cache: 'no-cache' });
    if (!response.ok) throw Error('Collection unavailable');
    const content = await response.json();
    if (!Array.isArray(content.projects)) throw Error('Incomplete collection');
    return content;
  } catch (error) {
    if (!baked) throw error;
    return baked;
  }
}

// Small, opt-in sound effects. Film and gallery audio have their own controls.
function effects(section) {
  const intro = new Audio(),
    sneeze = new Audio();
  intro.volume = 0.82;
  sneeze.volume = 0.65;
  let enabled = false;
  const buttons = section.querySelectorAll('.sound');
  const cue = (audio, file, offset = 0) => {
    if (!enabled || document.hidden) return;
    if (!audio.src) audio.src = soundPath + file + '.m4a';
    audio.currentTime = offset;
    audio.play().catch(() => {});
  };
  function stop() {
    intro.pause();
    sneeze.pause();
  }
  function setEnabled(value) {
    enabled = !!value;
    soundState(section, enabled, 'Dog sound effects');
    if (!enabled) stop();
  }
  return {
    get enabled() {
      return enabled;
    },
    stop,
    setEnabled,
    bind(show) {
      buttons.forEach(
        (button) =>
          (button.onclick = () => {
            setEnabled(!enabled);
            if (enabled) cue(intro, 'fetch', show?.playing ? show.time : 4.99);
          })
      );
    },
    start(t) {
      stop();
      cue(intro, 'fetch', t);
    },
    sneeze() {
      cue(sneeze, 'sneeze');
    },
  };
}

// Keep the film and gallery available without offering the desktop game on phones.
export function mobileVisitor() {
  return matchMedia('(pointer: coarse) and (hover: none)').matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export async function prepare(esc, baked) {
  const artwork = import('./fetch.mjs' + edition).catch(() => null);
  const direct = !!baked;
  const [data] = await Promise.all([getCollection(baked), loadStyles()]);
  const mobile = mobileVisitor();
  const projects = data.projects
    .filter((p) => p.slug && p.cover && p.title)
    .map((p) => ({ ...p, game: mobile && p.slug === 'castle-ravenloft' ? '' : gamePath(p) }));
  const markup = renderCollection({ ...data, projects }, esc);
  if (!projects.length)
    return () => {
      if (!direct) location.assign(base);
      else document.querySelector('main').innerHTML = markup;
    };
  const covers = new Map();
  function cover(n) {
    if (!covers.has(n))
      covers.set(
        n,
        loadImage(projects[n].cover).catch(() => null)
      );
    return covers.get(n);
  }
  const hashIndex = () => projects.findIndex((p) => p.slug === location.hash.slice(1));
  const first = direct ? Math.max(0, hashIndex()) : 0;
  const ready = Promise.all([artwork, cover(first)]);
  let mounted = false,
    entry;

  async function open(source, restore = false) {
    if (mounted) return;
    mounted = true;
    entry = source;
    const original = document.title;
    const theme = document.querySelector('meta[name="theme-color"]');
    const color = theme?.content;
    const [drawing, image] = await ready;
    if (restore && location.pathname !== base) {
      mounted = false;
      return;
    }
    const holder = direct ? document.querySelector('main') : document.createElement('dialog');
    if (!direct) {
      holder.className = 'gateway';
      holder.setAttribute('aria-label', 'Creative Explorations');
      document.body.append(holder);
    }
    if (!direct || JSON.stringify(data) !== JSON.stringify(baked)) holder.innerHTML = markup;
    const root = holder.querySelector('.universe'),
      section = root.querySelector('.fetch');
    const tape = section.querySelector('.tape'),
      more = section.querySelector('.details');
    const homePlayers = direct ? [] : [...document.querySelectorAll('main video')].filter((v) => !v.paused);
    const pauseSource = () => homePlayers.forEach((v) => v.pause());
    const lifetime = new AbortController(),
      events = { signal: lifetime.signal };
    const mix = effects(section);
    let index = first,
      show,
      article,
      unbind,
      change = 0;
    if (!direct) {
      if (!restore) history.pushState({ collection: true }, '', base);
      holder.showModal();
    }
    homePlayers.filter((v) => !v.muted).forEach((v) => v.pause());
    document.title = title;
    if (theme) theme.content = '#ffdd3e';
    root.focus({ preventScroll: true });
    const update = (p) => {
      tape.setAttribute('href', gamePath(p) || '#' + p.slug);
      tape.setAttribute('aria-label', tapeLabel(p));
      tape.querySelector('span').textContent = tapeLabel(p);
      tape.querySelector('img').src = p.cover;
      more.href = '#' + p.slug;
      more.textContent = details(p);
      const number = section.querySelector('.position');
      if (number) number.textContent = pad(index + 1) + ' / ' + pad(projects.length);
    };
    if (index || mobile) update(projects[index]);
    try {
      show = drawing?.mountDog({
        section,
        project: projects[index],
        index,
        image,
        origin: direct ? null : document,
        mix,
        events,
        pauseSource,
      });
      show?.begin(!direct && !restore && hashIndex() < 0);
    } catch (error) {
      console.warn('Showing the static collection.', error);
      show = null;
    }
    if (!show) {
      section.classList.remove('illustrated', 'taking');
      pauseSource();
      section.classList.add('fetch-ready');
    }
    mix.bind(show);
    async function choose(n, dir = 0) {
      const request = ++change;
      if (n === index) return true;
      const photo = await cover(n);
      if (!mounted || lifetime.signal.aborted || request !== change) return false;
      index = n;
      update(projects[index]);
      show?.setTape(projects[index], photo, index, dir);
      return true;
    }
    function step(dir) {
      if (projects.length < 2 || show?.playing || article) return;
      choose((index + dir + projects.length) % projects.length, dir);
    }
    function enterProject() {
      if (article) return;
      const p = projects[index];
      show?.skip();
      show?.pause(true);
      mix.stop();
      section.inert = true;
      root.classList.add('inside');
      document.title = p.title + ' — ' + title;
      if (theme) theme.content = '#0c0e10';
      root.insertAdjacentHTML('beforeend', renderProject(p, esc));
      article = root.querySelector('.encounter');
      unbind = bindProject(article, p, esc, mix, exitProject);
      article.focus({ preventScroll: true });
    }
    function leaveProject() {
      if (!article) return;
      unbind();
      article.remove();
      article = null;
      document.title = title;
      if (theme) theme.content = '#ffdd3e';
      section.inert = false;
      root.classList.remove('inside');
      show?.pause(false);
      more.focus({ preventScroll: true });
    }
    function exitProject() {
      if (history.state?.inCollection) history.back();
      else {
        history.replaceState(null, '', base);
        leaveProject();
      }
    }
    function close() {
      change++;
      mounted = false;
      lifetime.abort();
      mix.stop();
      unbind?.();
      if (theme) theme.content = color;
      if (!direct) {
        holder.close();
        holder.remove();
        document.title = original;
        homePlayers.forEach((v) => v.play().catch(() => {}));
        entry?.focus({ preventScroll: true });
      }
    }
    async function route() {
      if (location.pathname !== base) {
        close();
        return;
      }
      const n = hashIndex();
      if (n < 0) {
        change++;
        leaveProject();
        return;
      }
      if (article && n !== index) leaveProject();
      if (await choose(n)) enterProject();
    }
    function seeDetails(e) {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      change++;
      history.pushState({ inCollection: true }, '', base + '#' + projects[index].slug);
      enterProject();
    }
    more.onclick = seeDetails;
    tape.onclick = (e) => {
      if (!gamePath(projects[index])) seeDetails(e);
      else if (isPlainClick(e)) {
        // Start navigation immediately. The short pull-in covers the handoff
        // on slower connections without making the game wait for an animation.
        show?.pause(true);
        mix.stop();
        if (!reduced() && show) {
          const r = tape.getBoundingClientRect();
          const cx = r.left + r.width * 0.5,
            cy = r.top + r.height * 0.43;
          section.style.transformOrigin = cx + 'px ' + cy + 'px';
          section.animate(
            [
              { transform: 'none' },
              {
                transform:
                  'translate(' +
                  (innerWidth / 2 - cx) +
                  'px,' +
                  (innerHeight / 2 - cy) +
                  'px) rotate(6deg) scale(3.6)',
                opacity: 0,
              },
            ],
            { duration: 480, easing: 'cubic-bezier(.67,.05,.78,.6)' }
          );
        }
      }
    };
    const nav = section.querySelector('.navigator');
    if (nav) {
      swipe(tape, step);
      nav.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => step(Number(b.dataset.step))));
    }
    section.querySelector('.return').onclick = (e) => {
      if (direct || !isPlainClick(e)) return;
      e.preventDefault();
      history.back();
    };
    document.addEventListener(
      'keydown',
      (e) => {
        if (article || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          if (show?.playing) show.skip();
          else if (!direct) history.back();
          else location.assign('/');
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') step(e.key === 'ArrowRight' ? 1 : -1);
      },
      events
    );
    if (!direct)
      holder.oncancel = (e) => {
        e.preventDefault();
        if (article) exitProject();
        else if (show?.playing) show.skip();
        else history.back();
      };
    addEventListener('popstate', route, events);
    document.addEventListener('visibilitychange', () => show?.pause(document.hidden || !!article), events);
    addEventListener(
      'pagehide',
      () => {
        mix.stop();
        show?.pause(true);
      },
      events
    );
    addEventListener(
      'pageshow',
      (event) => {
        if (event.persisted && !article) {
          section.getAnimations().forEach((a) => a.finish());
          show?.pause(false);
        }
      },
      events
    );
    if (hashIndex() >= 0) await route();
  }

  if (!direct)
    addEventListener('popstate', () => {
      if (!mounted && location.pathname === base) open(entry, true);
    });
  return open;
}
