// The little game behind the dog's nose. Nothing here owns the tape links.
import { cut, icon } from './tape-art.mjs';

const actions = [
  {
    id: 'treat',
    label: 'Treat',
    name: 'Give him a treat',
    hours: 4,
    lines: ['Did you bring seconds?', 'I saved a crumb for you.', 'That hit the spot!'],
  },
  {
    id: 'bath',
    label: 'Bath',
    name: 'Give him a bath',
    hours: 12,
    lines: ['I smell like a cloud.', 'Who ordered the bubbles?', 'I’m clean. Where’s the mud?'],
  },
  {
    id: 'pet',
    label: 'Pet',
    name: 'Pet his head',
    hours: 6,
    lines: ['Behind the ears, please.', 'A little to the left…', 'Yep. Right there.'],
  },
];
const storageKey = 'jr.good-dog.v1';
const filled = (state) => actions.every(({ id }) => state[id].hearts === 3);

// Each need has its own clock. Giving a treat never resets the bath timer.
export function dogState(saved, now) {
  const state = {};
  for (const { id, hours } of actions) {
    const last = saved?.[id];
    const period = hours * 3600000;
    if (
      !Number.isInteger(last?.hearts) ||
      last.hearts < 0 ||
      last.hearts > 3 ||
      !Number.isFinite(last.at) ||
      last.at < 0 ||
      last.at > now
    ) {
      state[id] = { hearts: 1, at: now };
      continue;
    }
    const elapsed = Math.floor((now - last.at) / period);
    state[id] = { hearts: Math.max(0, last.hearts - elapsed), at: last.at + elapsed * period };
  }
  return state;
}
export function careForDog(saved, action, now) {
  const state = dogState(saved, now);
  const full = filled(state);
  if (actions.some((a) => a.id === action)) state[action] = { hearts: Math.min(3, state[action].hearts + 1), at: now };
  return { state, crowned: filled(state), earned: !full && filled(state) };
}

// The same cookie, rubber duck and glove are painted on the tickets and on the dog.
export const drawings = {
  treat: [
    [
      'M-34 -11Q-41 -28 -56 -21Q-71 -13 -60 1Q-72 16 -58 24Q-41 32 -33 14L32 14Q40 32 56 23Q71 14 61 -1Q72 -14 55 -23Q40 -31 32 -12Z',
      '#f2a55e',
    ],
    ['M-54 -10Q-49 -17 -44 -9M-28 -5L24 -6M49 -13Q54 -14 55 -8', null, '#ffdf99', 4],
    ['M-20 3h1M-5 4h1M10 3h1M24 3h1', null, '#8d442c', 5],
  ],
  bath: [
    ['M-7 -5C-28 -41 21 -57 27 -26Q32 -8 15 -1Q39 6 49 -8C58 18 37 35 6 35Q-35 37 -38 15Q-39 -1 -7 -5Z', '#ffdb36'],
    ['M-17 -24Q-33 -16 -46 -22Q-42 -2 -15 -9Q-9 -16 -17 -24Z', '#ff8040'],
    ['M-5 -27v2', null, '#181619', 6],
    ['M1 11Q18 23 31 6Q22 31 3 23', '#fda643', '#181619', 3],
    ['M-37 0a9 9 0 1 1 -1 0M-48 21a7 7 0 1 1 -1 0M36 -29a8 8 0 1 1 -1 0', '#fff8d9', '#181619', 3],
  ],
  pet: [
    [
      'M-22 25Q-30 11 -43 1Q-51 -16 -36 -13L-25 -6L-36 -26Q-40 -42 -25 -36L-12 -15L-17 -35Q-16 -50 -4 -41L5 -16L6 -34Q12 -48 22 -36L21 -10Q36 -29 40 -14Q38 -4 30 4L22 22Z',
      '#fff8d9',
    ],
    ['M-26 22L22 17Q34 18 28 31L-21 38Q-37 37 -26 22Z', '#fb594a'],
    ['M-25 -6Q-10 -6 -9 8M5 8L8 -2', null, '#181619', 3],
  ],
};
const heart =
  '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 27C-14 10 8 -7 16 7C25 -7 46 10 16 27Z" fill="currentColor" stroke="#181619" stroke-width="2.7"/></svg>';
function ticket({ id, label, name }) {
  const art = drawings[id]
    .map(
      ([d, fill, stroke = '#181619', width = 4.6]) =>
        `<path d="${d}" fill="${fill || 'none'}" stroke="${stroke}" stroke-width="${width}"/>`
    )
    .join('');
  return `<button type="button" class="pup-action" data-care="${id}" aria-label="${name}">
   <svg class="pup-doodle" aria-hidden="true" viewBox="-74 -49 148 98" stroke-linecap="round" stroke-linejoin="round">${art}</svg>
   ${cut(label)}
   <span class="pup-hearts">${heart.repeat(3)}</span>
 </button>`;
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}
export function installCare(hero, nose, events, update) {
  const panel = document.createElement('div');
  panel.className = 'pup-club';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Good dog! Fill his hearts to earn a crown.');
  panel.innerHTML = `<div class="pup-heading">${cut('Good dog!')}</div>
    <button class="pup-close" type="button" aria-label="Close dog game">${icon('cross')}</button>
    <div class="pup-choices">${actions.map(ticket).join('')}</div>
    <div class="pup-voice" role="status" aria-live="polite"></div>`;
  const fur = document.createElement('div');
  fur.className = 'pup-fur';
  fur.setAttribute('aria-hidden', 'true');
  fur.hidden = panel.hidden = true;
  hero.insertBefore(fur, nose);
  hero.append(panel);
  nose.setAttribute('aria-label', 'Boop the dog’s nose to play');
  nose.setAttribute('aria-expanded', 'false');
  const voice = panel.querySelector('.pup-voice');
  const tickets = [...panel.querySelectorAll('.pup-action')];
  let state,
    timer,
    lastStroke = -Infinity;
  function refresh(message) {
    for (const [i, button] of tickets.entries()) {
      const { id, name } = actions[i];
      const n = state[id].hearts;
      button.setAttribute('aria-label', name + ', ' + n + ' of 3 hearts');
      button.querySelectorAll('.pup-hearts svg').forEach((s, j) => s.classList.toggle('full', j < n));
    }
    voice.textContent = message || (filled(state) ? 'King of the couch!' : 'Fill my hearts for a surprise!');
  }
  function act(id) {
    if (panel.hidden) return;
    const result = careForDog(state, id, Date.now());
    state = result.state;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* Private browsing still lets him play. */
    }
    const item = actions.find((a) => a.id === id);
    refresh(result.earned ? 'I’m king of the couch!' : item.lines[state[id].hearts - 1]);
    update(true, id, result.crowned, result.earned);
  }
  function close(focus = true) {
    if (panel.hidden) return false;
    clearInterval(timer);
    cancelDrag();
    panel.hidden = fur.hidden = true;
    nose.setAttribute('aria-expanded', 'false');
    update(false);
    if (focus) nose.focus({ preventScroll: true });
    return true;
  }
  function open() {
    if (!panel.hidden) return;
    state = dogState(state || read(), Date.now());
    panel.hidden = fur.hidden = false;
    nose.setAttribute('aria-expanded', 'true');
    refresh();
    update(true, null, filled(state));
    timer = setInterval(() => {
      const next = dogState(state, Date.now());
      if (actions.some(({ id }) => state[id].hearts !== next[id].hearts)) {
        state = next;
        refresh();
        update(true, null, filled(state));
      }
    }, 60000);
    if (nose.matches(':focus-visible')) tickets[0].focus({ preventScroll: true });
  }
  panel.querySelector('.pup-close').onclick = () => close();
  // A tool can also be dragged over his face. Only the original button
  // captures the pointer, so a stray drop never follows a tape link.
  let drag;
  function cancelDrag() {
    drag?.prop?.remove();
    drag = null;
  }
  for (const button of tickets) {
    const action = button.dataset.care;
    let dragged = false;
    button.onclick = (event) => {
      if (!dragged || !event.detail) act(action);
      dragged = false;
    };
    button.onpointerdown = (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      cancelDrag();
      dragged = false;
      button.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    button.onpointermove = (event) => {
      if (drag?.id !== event.pointerId) return;
      const { clientX: x, clientY: y } = event;
      if (!dragged) {
        if (Math.hypot(x - drag.x, y - drag.y) < 10) return;
        dragged = true;
        drag.prop = button.querySelector('.pup-doodle').cloneNode(true);
        drag.prop.setAttribute('class', 'pup-prop');
        hero.append(drag.prop);
      }
      const box = hero.getBoundingClientRect();
      drag.prop.style.left = x - box.left + 'px';
      drag.prop.style.top = y - box.top + 'px';
    };
    button.onpointerup = (event) => {
      if (drag?.id !== event.pointerId) return;
      const dog = fur.getBoundingClientRect();
      if (
        dragged &&
        event.clientX >= dog.left &&
        event.clientX <= dog.right &&
        event.clientY >= dog.top &&
        event.clientY <= dog.bottom + dog.height * 0.35
      )
        act(action);
      cancelDrag();
    };
    button.onlostpointercapture = (event) => {
      if (drag?.id === event.pointerId) cancelDrag();
    };
  }
  // A tap or a real back-and-forth ear scratch works without selecting a tool.
  let touch = null;
  fur.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    fur.setPointerCapture(e.pointerId);
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
    lastStroke = performance.now();
    act('pet');
  };
  fur.onpointermove = (e) => {
    if (touch?.id !== e.pointerId || performance.now() - lastStroke < 680) return;
    if (Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 12) return;
    touch.x = e.clientX;
    touch.y = e.clientY;
    lastStroke = performance.now();
    act('pet');
  };
  fur.onlostpointercapture = () => {
    touch = null;
  };
  events.signal.addEventListener('abort', () => {
    clearInterval(timer);
    cancelDrag();
  });
  return { open, close, fur, panel };
}
