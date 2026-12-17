import {
  badge,
  bone,
  boothDoodles,
  cut,
  divider,
  fleck,
  icon,
  looseArrow,
  pen,
  scribble,
  shine,
  spark,
  tapeFace,
  titleArt,
} from './tape-art.mjs';

const title = 'Creative Explorations | Justin Restaino';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');
const base = '/explorations/';
const edition = new URL(import.meta.url).search;
const soundPath = '/media/explorations/fetch/';
const isPlainClick = (event) =>
  !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
const gamePath = (p) => (/^\/explorations\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(p.game || '') ? p.game : '');
export function notesURL(p) {
  if (typeof p.slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))
    throw Error('Invalid exploration link name');
  return base + 'notes/' + p.slug + '/';
}
// A CMS entry can appear between static builds. Share it using the old
// hash route until its dedicated page has been generated.
function notesLink(p) {
  const path = notesURL(p);
  return p.pendingBuild ? base + '#' + p.slug : path;
}
function tone(p) {
  if (p.slug === 'within') return 'apricot';
  if (p.slug === 'little-trouble') return 'sky';
  if (p.slug === 'slyde') return 'violet';
  return gamePath(p) ? 'mint' : p.film ? 'pink' : 'sky';
}
const themeColor = { apricot: '#ffb274', violet: '#c4adff', mint: '#8de6c1', pink: '#ff9dc4', sky: '#a4dafe' };
const soundButton = () => `<button class="sound" type="button" aria-pressed="false" aria-label="Dog sounds">
 <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="sound-label">Sound off</span>
</button>`;

function back(label, url, css) {
  return `<a class="${css} bone-link" href="${url}">${bone()}${icon('left')}<span>${label}</span></a>`;
}
function arrows() {
  return `<div class="arrows">
  <button type="button" data-step="-1" aria-label="Previous image">${icon('left')}</button>
  <button type="button" data-step="1" aria-label="Next image">${icon('right')}</button>
 </div>`;
}

const isRavenloft = (p) => gamePath(p) === '/explorations/castle-ravenloft/';
function gameLink(p, esc, shelf = false) {
  const game = gamePath(p);
  if (!game || p.computerOnly) return '';
  const note = shelf && isRavenloft(p) ? '<small class="ravenloft-phone" hidden>Computer only</small>' : '';
  return `<a href="${esc(game)}" class="game-link ticket">${icon('controller')}<span>Play game<span class="audible"> ${esc(p.title)}${p.download ? ' (' + esc(p.download) + ')' : ''}</span>${note}</span></a>`;
}
function gameSize(p, esc) {
  const availability = isRavenloft(p)
    ? '<strong class="ravenloft-phone" hidden>Computer only</strong><span class="ravenloft-desktop">Plays in your browser</span>'
    : p.slug === 'little-trouble' ? 'Touch or mouse' : 'Plays in your browser';
  return `<div class="file-size">${availability}${p.download ? ' · ' + esc(p.download) : ''}</div>`;
}
function projectLink(p, esc, shelf = false) {
  if (/^\/[a-z0-9-]+\/$/.test(p.link || '')) {
    return `<a class="outbound ticket" href="${esc(p.link)}" aria-label="Explore ${esc(p.title)}">${shelf ? 'Explore' : 'Launch experience'} ${icon('out')}</a>`;
  }
  return /^https?:\/\//i.test(p.link || '')
    ? `<a class="outbound ticket" href="${esc(p.link)}" target="_blank" rel="me noopener">${p.slug === 'slyde' ? 'Visit Slyde' : 'Open project'} ${icon('out')}</a>`
    : '';
}
function quickAction(p, esc) {
  if (p.computerOnly && p.film)
    return `<a href="${notesLink(p)}" class="quick-film ticket">${icon('play')}<span>Watch film<small>Game on computer only</small></span></a>`;
  return (
    gameLink(p, esc, true) ||
    projectLink(p, esc, true) ||
    (p.film
      ? `<a href="${notesLink(p)}" class="quick-film ticket" aria-label="Watch ${esc(p.title)}">${icon('play')}Watch film</a>`
      : '')
  );
}
function railItem(p, i, esc) {
  const quick = quickAction(p, esc);
  return `<li class="rental tone-${tone(p)} ${quick ? '' : 'single'}" data-slug="${esc(p.slug)}" style="--delay:${Math.min(i, 5) * 90}ms">
  <a href="${notesLink(p)}" class="tape" aria-label="${esc(p.title)} project notes" data-notes>
   <span class="audible">${esc(p.title)}</span>
   ${tapeFace({ ...p, game: gamePath(p) }, i, esc)}
   <span class="note-link"><span class="audible">Project notes</span>${pen('Project notes', 5.5)}${icon('out')}${scribble()}</span>
  </a>${quick}
 </li>`;
}

// The same project data drives the shelf, standalone notes and non-scripted alternative.
const steps = (p) =>
  [
    ['What', p.description],
    ['How', p.how],
    ['Result', p.result],
  ].filter(([, body]) => body);
function fallback(p, esc) {
  return `<article id="${esc(p.slug)}"><h2>${esc(p.title)}</h2>
  ${gameLink(p, esc, true)}${projectLink(p, esc)}
  ${steps(p)
    .map(([heading, body]) => `<h3>${heading}</h3><p>${esc(body)}</p>`)
    .join('')}
  ${p.soundtrack ? `<audio src="${esc(p.soundtrack)}" controls preload="none"></audio>` : ''}
  ${p.film ? `<video src="${esc(p.film)}" poster="${esc(p.cover)}" controls preload="none"></video>` : ''}
  ${(p.gallery || []).map((v) => `<img loading="lazy" src="${esc(v.image)}" alt="${esc(v.title)}">`).join('')}
 </article>`;
}
export function renderCollection(data, esc, initial = -1) {
  const projects = data.projects;
  if (!projects.length) return '<div class="no-worlds"><h1>Creative Explorations</h1><a href="/">← Portfolio</a></div>';
  const inside = initial >= 0 && projects[initial];
  return `<div class="universe${inside ? ' inside' : ''}" tabindex="-1">
  <section class="fetch" aria-labelledby="collection-title"${inside ? ' inert' : ''}>
    <div class="poster">
     <div class="fetch-nav">
       ${back('Portfolio', '/', 'return')}
       <div class="tools">
        ${soundButton()}
        <button type="button" class="replay">${icon('again')} Replay</button>
       </div>
     </div>
     <canvas class="puppet" aria-hidden="true"></canvas>
     <div class="sunshine">
      <h1 id="collection-title">Creative Explorations</h1>
      <p class="intro-text">${esc(data.intro)}</p>
      <button class="nose" type="button" aria-label="Boop the dog’s nose"></button>
      <span class="quip" role="status"></span>
     </div>
     <nav class="rack count-${Math.min(projects.length, 4)}${projects.length === 5 ? ' five' : ''}" aria-label="Creative projects">
      <div class="stock">
       ${boothDoodles()}
       <ol class="tapes">${projects.map((p, i) => railItem(p, i, esc)).join('')}</ol>
      </div>
     </nav>
     <div class="print" aria-hidden="true"></div>
     <div class="skip-bar">${soundButton()}<button class="skip" type="button">Skip ${icon('right')}</button></div>
    </div>
  </section>
  ${inside ? renderProject(projects, initial, esc) : ''}
  <noscript><div class="plain-media">${(inside ? [inside] : projects).map((p) => fallback(p, esc)).join('')}</div></noscript>
 </div>`.replace(/^ +$/gm, '');
}
function story(p, esc) {
  const parts = steps(p);
  return `<div class="story">
  ${divider()}
  <div class="chapters">
   ${parts
     .map(
       ([heading, text], i) => `<section class="chapter">
     <h2>${badge(pad(i + 1))}<span class="audible">${heading}</span>${cut(heading)}${i < parts.length - 1 ? looseArrow() : ''}</h2>
     <p>${esc(text)}</p>
    </section>`
     )
     .join('')}
  </div>
 </div>`;
}
function soundtrack(project, esc) {
  return project.soundtrack
    ? `<button class="sound score" type="button" aria-label="Play score, ${esc(project.track || project.title)}" aria-pressed="false">${icon('note')}<span class="sound-label">Play score</span></button>`
    : '';
}
function projectNav(projects, index, esc) {
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  return `<header class="skybar">
  ${back('All tapes', base, 'world-back')}
  <div class="tools">
   ${soundtrack(p, esc)}
   ${projects.length > 1 ? `<a class="next-tape" data-notes href="${notesLink(next)}" aria-label="Next project, ${esc(next.title)}"><span>${esc(next.title)}</span>${icon('right')}</a>` : ''}
  </div>
 </header>`;
}
function displayHero(p, esc) {
  const views = p.gallery || [];
  const count = views.length;
  if (p.heroVideo) {
    return `<figure class="snapshot">
      <span class="masking"></span>
      <video class="hero-video" aria-label="${esc(p.title)} product film" poster="${esc(p.heroPoster || p.cover)}" controls muted loop playsinline preload="metadata">
        ${p.heroVideoSmall ? `<source media="(max-width: 760px)" src="${esc(p.heroVideoSmall)}">` : ''}
        <source src="${esc(p.heroVideo)}">
      </video>
      <figcaption class="scene-control">
        <button class="hero-sound gallery-label" type="button">${icon('play')}Play film with sound</button>
        ${count ? `<button class="browse gallery-label" type="button">${icon('gallery')}Gallery <span>${count}</span></button>` : ''}
      </figcaption>
    </figure>`;
  }
  const first = views[0];
  const cover = `<img class="panorama" src="${esc(first?.image || p.cover)}" alt="${esc(first?.title || p.title)}" decoding="async">`;
  return `<figure class="snapshot">
   <span class="masking"></span>
   ${count ? `<button class="browse frame" aria-label="View gallery, ${count} images">${cover}<span>${icon('expand')}</span></button>` : cover}
   ${
     count
       ? `<figcaption class="scene-control">
     <button class="browse gallery-label" type="button" aria-label="View gallery, ${count} images">${icon('gallery')}Gallery <span>${count}</span></button>
     <span class="readout" aria-live="polite">${esc(first.title)}</span>${count > 1 ? arrows() : ''}
   </figcaption>`
       : ''
   }
  </figure>`;
}
function mediaDialogs(p, esc) {
  const views = p.gallery || [];
  const images = views
    .map(
      (v, i) =>
        `<button type="button" data-index="${i}" aria-label="${esc(v.title || 'Image ' + (i + 1))}"><img loading="lazy" src="${esc(v.thumb || v.image)}" alt=""></button>`
    )
    .join('');
  return `${
    views.length
      ? `<dialog class="viewer" aria-label="${esc(p.title)} gallery">
   <div class="viewer-bar"><strong>${esc(p.title)}</strong>${soundtrack(p, esc)}<button class="dismiss" aria-label="Close gallery">${icon('cross')}</button></div>
   <div class="lightbox"><img src="${esc(views[0].image)}" alt="${esc(views[0].title)}" loading="lazy"></div>
   <div class="legend"><div class="readout" aria-live="polite"></div>${views.length > 1 ? arrows() : ''}</div>
   <div class="roll${views.length < 5 ? ' short-roll' : ''}">${images}</div>
  </dialog>`
      : ''
  }
  ${
    p.film
      ? `<dialog class="cinema" aria-label="${esc(p.title)} film">
   <button class="dismiss" aria-label="Close film">${icon('cross')}</button>
   <video src="${esc(p.film)}" poster="${esc(p.cover)}" controls playsinline preload="none"></video>
  </dialog>`
      : ''
  }`;
}

function renderProject(projects, index, esc) {
  const p = projects[index],
    play = gameLink(p, esc);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  return `<article class="encounter tone-${tone(p)}" data-slug="${esc(p.slug)}" tabindex="-1" aria-labelledby="entry-name">
  <div class="jacket">
   ${projectNav(projects, index, esc)}
   <div class="project-hero">
     <div class="project-info">
       <div class="byline">
        <span class="serial">Tape ${pad(index + 1)}</span>
        <span>${p.slug === 'within' ? 'The North Face · ' : ''}${esc(p.category)}&nbsp;·&nbsp;${esc(p.year)}</span>
       </div>
       <h1 id="entry-name">${titleArt(p.title, esc)}${spark('seal-star')}</h1>
       <div class="actions">
        ${play}
        ${projectLink(p, esc)}
        ${p.film ? `<button class="ticket watch" type="button">${icon('play')}${p.slug === 'slyde' ? 'Launch film' : 'Watch film'}${p.filmLength ? `<small>${esc(p.filmLength)}</small>` : ''}</button>` : ''}
       </div>
       ${p.slug === 'within' ? '<div class="file-size">Scroll or swipe · Headphones recommended</div>' : ''}
       ${p.computerOnly ? '<div class="file-size">Game available on <strong>computer only</strong>.</div>' : play && (p.download || isRavenloft(p)) ? gameSize(p, esc) : ''}
     </div>
     <div class="photo-wrap">${displayHero(p, esc)}${fleck('rays')}${shine('twinkle')}</div>
   </div>
  </div>
  ${story(p, esc)}
  <footer class="endpaper">
   <div class="tailpiece">
    <div class="cameo" aria-hidden="true"><canvas width="650" height="468"></canvas></div>
    <div class="tail-links">${
      next
        ? `<span class="another">${pen('Up next!', 6)}${looseArrow()}</span>
     <a class="spine-link tone-${tone(next)}" data-notes href="${notesLink(next)}"><img alt="" loading="lazy" src="${esc(next.cover)}"><span>${esc(next.title)}</span>${icon('right')}</a>`
        : ''
    }
     <a class="world-back end-back" href="${base}">${icon('left')} All tapes</a></div>
   </div>
  </footer>
  ${mediaDialogs(p, esc)}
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
    const action = button.matches('.score')
      ? playing
        ? 'Pause score'
        : 'Play score'
      : playing
        ? 'Sound on'
        : 'Sound off';
    button.querySelector('.sound-label').textContent = action;
    if (button.matches('.score')) button.setAttribute('aria-label', action + (label ? ', ' + label : ''));
    button.title = label || 'Sound';
  });
}

function bindProject(article, project, esc, music, exit) {
  const views = project.gallery || [];
  const gallery = article.querySelector('.viewer');
  const roll = article.querySelector('.roll');
  const photo = article.querySelector('.panorama');
  const cinema = article.querySelector('.cinema');
  const movie = cinema?.querySelector('video');
  const heroVideo = article.querySelector('.hero-video');
  let resumeHero = false;
  function pauseHero() {
    if (!heroVideo || heroVideo.paused) return;
    resumeHero = true;
    heroVideo.pause();
  }
  function restoreHero() {
    if (!resumeHero || document.hidden || gallery?.open || cinema?.open) return;
    resumeHero = false;
    heroVideo.play().catch(() => {});
  }
  if (heroVideo && !reduced() && !document.hidden) heroVideo.play().catch(() => {});
  const audio = project.soundtrack ? new Audio() : null;
  let current = 0;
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
      if (gallery.contains(el)) el.innerHTML = readout;
      else el.textContent = view.title || '';
    });
    if (gallery.open) {
      const image = gallery.querySelector('.lightbox img');
      image.alt = view.title || '';
      image.src = view.image;
      roll
        .querySelectorAll('button')
        .forEach((button, i) => button.setAttribute('aria-current', String(i === current)));
      const thumb = roll.children[current];
      if (roll.scrollWidth > roll.clientWidth)
        roll.scrollLeft = thumb.offsetLeft - (roll.clientWidth - thumb.offsetWidth) / 2;
      if (roll.scrollHeight > roll.clientHeight) {
        const y = thumb.offsetTop;
        if (y < roll.scrollTop) roll.scrollTop = y - 6;
        else if (y + thumb.offsetHeight > roll.scrollTop + roll.clientHeight)
          roll.scrollTop = y + thumb.offsetHeight - roll.clientHeight + 6;
      }
    } else if (photo && photo.getAttribute('src') !== view.image) {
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

  const step = (direction) => show(current + direction);
  if (gallery) {
    if (photo) swipe(article.querySelector('.frame'), step);
    gallery.onclose = () => {
      if (photo) show(current);
      restoreHero();
    };
    swipe(gallery.querySelector('.lightbox'), step);
  }
  if (movie) {
    cinema.addEventListener('click', (event) => {
      if (event.target === cinema) cinema.close();
    });
    cinema.onclose = () => {
      movie.pause();
      restoreHero();
      if (resume && !document.hidden) audio.play().catch(() => {});
    };
  }
  article.addEventListener('click', (event) => {
    const button = event.target.closest('button, .world-back');
    if (!button) return;
    if (button.matches('.world-back')) {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      exit();
    } else if (button.matches('.sound')) {
      music.setEnabled(audio.paused);
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    } else if (button.matches('.dismiss')) {
      button.closest('dialog').close();
    } else if (button.matches('.hero-sound')) {
      heroVideo.currentTime = 0;
      heroVideo.muted = false;
      heroVideo.play().catch(() => {});
    } else if (button.matches('.watch')) {
      pauseHero();
      resume = audio && !audio.paused;
      audio?.pause();
      cinema.showModal();
      movie.currentTime = 0;
      movie.play().catch(() => {});
    } else if (button.matches('.browse')) {
      pauseHero();
      gallery.showModal();
      show(Math.max(0, current));
      gallery.querySelector('.dismiss').focus();
    } else if (button.hasAttribute('data-step')) step(Number(button.dataset.step));
    else if (button.hasAttribute('data-index')) show(Number(button.dataset.index));
  });

  function key(event) {
    if (cinema?.open || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (gallery && (photo || gallery.open) && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Escape' && !gallery?.open) {
      event.preventDefault();
      exit();
    }
  }
  let resumeAudio = false;
  function silence() {
    if (!document.hidden) restoreHero();
    if (document.hidden) {
      pauseHero();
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
    if (gallery) gallery.onclose = null;
    if (cinema) cinema.onclose = null;
    resume = false;
    for (const video of article.querySelectorAll('video')) {
      video.pause();
      video.removeAttribute('src');
      video.querySelectorAll('source').forEach((source) => source.remove());
      video.load();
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
  let enabled = false,
    synth;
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
    if (synth) {
      synth.close().catch(() => {});
      synth = null;
    }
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
    care(action, earned) {
      if (!enabled || document.hidden || !window.AudioContext) return;
      try {
        synth ||= new AudioContext();
        const notes = { treat: [310, 198], bath: [392, 587, 784, 988], pet: [440, 554, 659] }[action];
        if (earned) notes.push(784, 988, 1175, 1568);
        notes.forEach((hz, i) => {
          const voice = synth.createOscillator(),
            gain = synth.createGain(),
            at = synth.currentTime + i * 0.105;
          voice.type = action === 'treat' ? 'triangle' : 'sine';
          voice.frequency.setValueAtTime(hz * 0.72, at);
          voice.frequency.exponentialRampToValueAtTime(hz, at + 0.045);
          gain.gain.setValueAtTime(0, at);
          gain.gain.linearRampToValueAtTime(0.084, at + 0.013);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.21);
          voice.connect(gain).connect(synth.destination);
          voice.start(at);
          voice.stop(at + 0.22);
        });
      } catch {
        /* Audio may be unavailable in an embedded browser. */
      }
    },
    sneeze() {
      cue(sneeze, 'sneeze');
    },
  };
}

// Keep the film and gallery available without offering the desktop game on phones.
export function mobileVisitor() {
  return (
    matchMedia('(pointer: coarse) and (hover: none)').matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

// Punch through the label at the exact spot of the selected tape. The two
// paper layers lead the new jacket. Playback never waits for the reveal.
function popLabel(article, box) {
  if (!box || reduced() || !article.animate || !CSS.supports('clip-path', 'polygon(0 0,0 100%,100% 100%)')) return;
  const width = article.clientWidth,
    height = article.clientHeight;
  const x = Math.min(width, Math.max(0, box.x + box.width / 2));
  const y = Math.min(height, Math.max(0, box.y + box.height / 2));
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.3;
  const points = Array.from({ length: 40 }, (_, i) => {
    const a = (Math.PI * i) / 20 + 0.036 * Math.cos(7 * i);
    const r = (i % 2 ? 0.87 : 1.14) + 0.05 * Math.sin(i * 8);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  function burst(size) {
    return {
      clipPath:
        'polygon(' +
        points.map(([dx, dy]) => Math.round(x + dx * size) + 'px ' + Math.round(y + dy * size) + 'px').join(',') +
        ')',
    };
  }
  const frames = [burst(0), burst(radius)];
  const sheets = ['ink', 'cream'].map((color) => {
    const sheet = document.createElement('div');
    sheet.className = 'paper-flash';
    sheet.style.backgroundColor = 'var(--' + color + ')';
    article.before(sheet);
    return sheet;
  });
  const layers = [...sheets, article].map((el, i) =>
    el.animate(frames, { duration: 410, delay: 31 * i, fill: 'both', easing: 'cubic-bezier(.42,0,.22,1)' })
  );
  function clear() {
    sheets.forEach((sheet) => sheet.remove());
    layers.forEach((animation) => animation.cancel());
  }
  layers.at(-1).onfinish = clear;
  return clear;
}

// A visit can start on a real, pre-rendered notes page or in the dog animation
// over a portfolio page. Both routes share the same navigation and media controls.
export async function prepare(esc, baked) {
  const artwork = import('./fetch.mjs' + edition).catch(() => null);
  const direct = !!baked;
  const [data] = await Promise.all([getCollection(baked), loadStyles()]);
  const mobile = mobileVisitor();
  const built = document.querySelector('script[data-tapes]')?.dataset.tapes.split(' ');
  const projects = data.projects
    .filter((p) => p.slug && p.cover && p.title)
    .map((p) => ({
      ...p,
      game: gamePath(p),
      computerOnly: mobile && isRavenloft(p),
      pendingBuild: built && !built.includes(p.slug),
    }));
  const paths = projects.map(notesURL);
  const projectIndex = () =>
    location.pathname === base
      ? projects.findIndex((p) => p.slug === location.hash.slice(1))
      : paths.indexOf(location.pathname);
  const here = () => location.pathname === base || paths.includes(location.pathname);
  if (!projects.length)
    return () => {
      if (!direct) location.assign(base);
      else document.querySelector('main').innerHTML = renderCollection({ ...data, projects }, esc);
    };
  let mounted = false,
    entry;
  const music = {
    enabled: false,
    setEnabled(value) {
      this.enabled = value;
    },
  };
  async function open(source, restore = false) {
    if (mounted) return;
    mounted = true;
    entry = source;
    const original = document.title;
    const theme = document.querySelector('meta[name="theme-color"]');
    const color = theme?.content;
    const drawing = await artwork;
    if (restore && !here()) {
      mounted = false;
      return;
    }
    const holder = direct ? document.querySelector('main') : document.createElement('dialog');
    if (!direct) {
      holder.className = 'gateway';
      holder.setAttribute('aria-label', 'Creative Explorations');
      document.body.append(holder);
    }
    if (!direct || mobile || JSON.stringify(data) !== JSON.stringify(baked))
      holder.innerHTML = renderCollection({ ...data, projects }, esc, projectIndex());
    const root = holder.querySelector('.universe');
    const section = root.querySelector('.fetch');
    const tapes = [...root.querySelectorAll('.tape')];
    const homePlayers = direct ? [] : [...document.querySelectorAll('main video')].filter((v) => !v.paused);
    const pauseSource = () => homePlayers.forEach((v) => v.pause());
    const lifetime = new AbortController(),
      events = { signal: lifetime.signal };
    const mix = effects(section);
    let show, article, unbind, cameo, previous, finishReveal;
    if (!direct) {
      if (!restore) history.pushState({ collection: true }, '', base);
      holder.showModal();
    }
    homePlayers.filter((v) => !v.muted).forEach((v) => v.pause());
    const meta = (name, paint) => {
      document.title = name;
      if (theme) theme.content = paint;
    };
    meta(title, '#ffdd3e');
    root.focus({ preventScroll: true });
    try {
      show = drawing?.mountDog({ section, origin: direct ? null : document, mix, events, pauseSource });
      show?.begin(!direct && !restore && projectIndex() < 0);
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

    function clearProject() {
      if (!article) return;
      finishReveal?.();
      finishReveal = null;
      unbind?.();
      cameo?.();
      article.remove();
      article = unbind = cameo = null;
    }
    function enterProject(index) {
      const p = projects[index];
      if (article?.dataset.slug === p.slug) return;
      clearProject();
      show?.skip();
      show?.closeCare(false);
      show?.pause(true);
      mix.stop();
      section.inert = true;
      root.classList.add('inside');
      meta(p.title + ' | ' + title, themeColor[tone(p)]);
      article = root.querySelector('.encounter');
      if (article && article.dataset.slug !== p.slug) {
        article.remove();
        article = null;
      }
      if (!article) {
        root.insertAdjacentHTML('beforeend', renderProject(projects, index, esc));
        article = root.querySelector('.encounter');
      }
      unbind = bindProject(article, p, esc, music, exitProject);
      article.focus({ preventScroll: true });
      cameo = drawing?.mountCameo?.(article.querySelector('.cameo canvas'), p.slug);
    }
    function leaveProject() {
      if (!article) return;
      const index = projects.findIndex((p) => p.slug === article.dataset.slug);
      clearProject();
      meta(title, '#ffdd3e');
      section.inert = false;
      root.classList.remove('inside');
      show?.pause(false);
      const anchor = previous || tapes[index];
      anchor?.focus({ preventScroll: true });
      if (!previous) anchor?.scrollIntoView({ block: 'nearest' });
      previous = null;
    }
    function exitProject() {
      // Skip the intermediate notes only for the explicit "All tapes" action.
      // Browser Back still retraces each project a visitor chose.
      const depth = history.state?.tapeDepth;
      if (depth) history.go(-depth);
      else {
        history.replaceState({ collection: true }, '', base);
        leaveProject();
      }
    }
    function close() {
      mounted = false;
      lifetime.abort();
      mix.stop();
      clearProject();
      if (!direct) {
        holder.close();
        holder.remove();
        meta(original, color);
        homePlayers.forEach((v) => v.play().catch(() => {}));
        entry?.focus({ preventScroll: true });
      }
    }
    function route() {
      if (!here()) {
        close();
        return;
      }
      const n = projectIndex();
      if (n < 0) leaveProject();
      else enterProject(n);
    }
    root.addEventListener(
      'click',
      (event) => {
        if (!isPlainClick(event)) return;
        const link = event.target.closest('a');
        if (!link) return;
        if (link.matches('.game-link')) {
          mix.stop();
          return; // Leave the game as an ordinary link. No preloading the game engine.
        }
        if (!link.matches('[data-notes],.quick-film')) return;
        const index = link.hash
          ? projects.findIndex((p) => p.slug === link.hash.slice(1))
          : paths.indexOf(link.pathname);
        if (index < 0) return;
        event.preventDefault();
        const cover = link.querySelector('.cassette, img')?.getBoundingClientRect();
        if (!article) previous = link;
        const depth = article ? history.state?.tapeDepth || 0 : 0;
        history.pushState({ tapeDepth: article && !depth ? 0 : depth + 1 }, '', notesLink(projects[index]));
        enterProject(index);
        finishReveal = popLabel(article, cover);
        // Keep film playback in the user gesture, including on touch screens.
        if (link.matches('.quick-film')) {
          const watch = article.querySelector('.watch');
          watch.focus({ preventScroll: true });
          watch.click();
        }
      },
      events
    );
    section.querySelector('.return').onclick = (event) => {
      if (direct || !isPlainClick(event)) return;
      event.preventDefault();
      history.back();
    };
    document.addEventListener(
      'keydown',
      (event) => {
        if (article || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          if (show?.closeCare()) return;
          if (show?.playing) show.skip();
          else if (!direct) history.back();
          else location.assign('/');
        } else if (!show?.playing && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
          event.preventDefault();
          const current = tapes.findIndex((t) => t.parentNode.contains(document.activeElement));
          const delta = event.key === 'ArrowRight' ? 1 : -1;
          const n = current < 0 ? (delta > 0 ? 0 : tapes.length - 1) : (current + delta + tapes.length) % tapes.length;
          tapes[n].focus({ preventScroll: true });
          tapes[n].scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' });
        }
      },
      events
    );
    if (!direct)
      holder.oncancel = (event) => {
        event.preventDefault();
        if (article) exitProject();
        else if (show?.closeCare()) return;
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
        if (event.persisted && !article) show?.pause(false);
      },
      events
    );
    const first = projectIndex();
    if (first >= 0) enterProject(first);
  }
  if (!direct)
    addEventListener('popstate', () => {
      if (!mounted && here()) open(entry, true);
    });
  return open;
}
