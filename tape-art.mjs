// Reuse the same two alphabets for the animated titles and the server-rendered tape labels.
export const cuts = {
  C: 'M73 32 Q62 4 42 4 Q0 -1 3 55 Q4 105 43 101 Q69 98 74 67 L49 59 Q46 77 38 76 Q31 76 32 48 Q32 29 38 28 Q44 25 50 40 Z',
  R: 'M3 2 L40 2 Q72 0 71 30 Q71 54 55 57 L77 95 L48 102 L31 68 L33 100 L5 98 Z M29 24 L30 45 Q47 46 45 32 Q44 22 29 24 Z',
  E: 'M6 3 L70 1 L71 26 L31 27 L32 39 L60 38 L61 59 L31 60 L32 74 L71 73 L69 100 L4 100 Z',
  A: 'M0 97 L19 4 L56 1 L76 97 L48 101 L45 82 L28 83 L26 101 Z M31 63 L42 63 L36 30 Z',
  T: 'M0 1 L76 4 L74 30 L51 28 L50 102 L21 100 L23 28 L1 27 Z',
  I: 'M16 4 L59 1 L56 100 L19 98 Z',
  V: 'M-1 5 L28 1 L39 64 L50 0 L77 6 L55 102 L20 98 Z',
  X: 'M2 5 L29 2 L40 29 L53 1 L76 7 L56 49 L78 94 L49 101 L38 72 L25 101 L0 95 L21 50 Z',
  P: 'M2 4 L41 3 Q74 2 73 33 Q74 70 31 68 L32 101 L4 101 Z M30 24 L31 47 Q48 47 47 34 Q47 22 30 24 Z',
  L: 'M4 1 L34 3 L32 72 L70 71 L72 100 L6 99 Z',
  O: 'M38 2 Q74 -1 74 47 Q77 100 38 102 Q0 103 2 52 Q1 3 38 2 Z M37 25 Q29 25 30 50 Q29 79 38 79 Q47 79 46 48 Q46 25 37 25 Z',
  N: 'M5 3 L33 1 L49 48 L48 1 L73 4 L71 100 L46 98 L27 52 L28 100 L3 99 Z',
  S: 'M43 32 Q41 18 33 23 Q23 30 47 40 Q72 46 71 70 Q72 98 43 101 Q14 105 2 76 L27 66 Q32 82 42 77 Q51 70 27 61 Q-2 49 4 24 Q7 5 31 2 Q58 -3 69 22 Z',
  G: 'M73 30 Q60 -3 34 3 Q1 6 2 53 Q4 106 44 100 L72 96 L74 45 L40 45 L41 63 L50 63 L50 76 Q29 87 30 50 Q30 15 47 36 Z',
  U: 'M4 5 L33 3 L31 67 Q30 78 38 78 Q47 78 46 67 L46 2 L73 4 L72 72 Q70 104 35 100 Q4 100 5 70 Z',
  B: 'M4 1 L43 2 Q65 3 67 22 Q69 39 53 47 Q76 50 73 75 Q71 101 38 101 L3 99 Z M30 20 L30 39 Q44 40 43 30 Q44 20 30 20 Z M30 58 L29 80 Q48 80 46 69 Q46 57 30 58 Z',
  H: 'M4 3 L30 2 L29 38 L46 37 L45 2 L72 3 L71 100 L45 101 L46 60 L31 61 L32 99 L3 98 Z',
  '!': 'M14 2 L62 3 L50 64 L22 62 Z M20 70 L56 69 L54 101 L22 101 Z',
  D: 'M5 4 Q76 -11 74 49 Q75 106 4 99 Z M31 28 L31 73 Q46 74 46 50 Q47 28 31 28 Z',
  F: 'M3 3L73 0L72 27L32 27L33 42L65 40L63 66L33 67L32 101L4 99Z',
  J: 'M15 3L73 2L73 66Q73 104 35 101Q0 99 1 60L28 56Q30 80 38 76Q44 75 43 62L42 29L16 29Z',
  K: 'M2 3L30 1L30 39L48 -1L76 6L53 49L76 96L47 102L30 63L31 100L2 98Z',
  M: 'M3 5L28 1L39 43L52 1L74 3L77 98L52 100L51 60L43 87L32 87L24 61L25 101L1 99Z',
  Q: 'M37 2Q75 1 73 55Q74 70 66 81L78 92L59 106L48 97Q44 101 32 100Q1 100 2 50Q3 3 37 2Z M36 25C23 23 25 78 38 76C52 77 49 24 36 25Z',
  W: 'M1 6L24 2L27 54L35 22L45 22L52 52L57 0L79 5L70 97L46 101L38 67L28 100L6 98Z',
  Y: 'M0 5L30 0L40 35L50 0L77 6L51 62L53 99L24 100L25 62Z',
  Z: 'M3 0L73 2L74 24L39 75L74 72L72 102L2 98L2 74L34 25L4 27Z',
  0: 'M37 1C87 0 87 102 38 103C-9 105 -10 1 37 1Z M38 26C27 25 26 78 38 78C52 78 49 26 38 26Z',
  1: 'M8 17L32 2L59 3L56 76L71 76L72 101L8 99L9 77L26 75L27 36L16 44Z',
  2: 'M2 30Q7 -3 39 1Q76 -1 72 32Q73 49 35 76L73 75L72 100L4 101L4 75Q64 23 38 24Q30 23 28 39Z',
  3: 'M3 21Q15 -1 40 0C72 -2 84 29 60 48C87 63 71 103 42 102Q13 107 2 77L26 67C41 95 63 55 26 60L24 40C60 39 40 9 26 33Z',
  4: 'M28 3L65 1L65 56L75 56L73 81L64 81L64 101L37 101L36 81L2 82L1 56Z M36 29L24 56L38 56Z',
  5: 'M9 2L70 2L69 27L33 25L30 37C83 17 90 103 40 102Q9 102 2 77L24 65C34 94 58 67 42 56Q32 52 23 59L5 55Z',
  6: 'M72 16L52 33C42 19 30 24 29 42C80 12 95 102 37 102C-11 101 -8 1 37 0Q59 -2 72 16Z M37 60C25 60 28 82 37 81C52 81 49 60 37 60Z',
  7: 'M3 2L72 1L72 26L41 102L13 98L42 28L4 27Z',
  8: 'M37 1C71 -2 83 28 61 47C89 68 72 103 37 102C6 104 -11 70 13 49C-7 27 6 1 37 1Z M37 21C28 21 25 40 37 39C50 39 47 20 37 21Z M38 59C25 58 26 81 37 81C51 81 48 59 38 59Z',
  9: 'M5 84L26 70C35 83 45 80 47 60C-11 88 -11 -2 38 0C91 1 86 102 37 103Q13 103 5 84Z M39 22C24 21 25 44 39 44C49 43 49 22 39 22Z',
  '&': 'M73 43L67 70L79 86L62 101L54 94C7 123 -18 69 15 49C-20 -7 69 -19 58 25Q56 41 42 51L52 63L55 41Z M32 33C46 20 23 13 32 33Z M28 64C17 72 30 88 40 78Z',
  '.': 'M20 71L52 69L51 101L19 101Z',
  '-': 'M4 40L72 38L71 62L5 64Z',
  "'": 'M18 4L55 2L39 40L15 41Z',
  ' ': 'M0 0',
};

// Single stroke marker alphabet, coordinates in millimeters on a 4cm cap line.
export const marker = {
  A: [32, 'M0 40Q11 14 18 0L33 40M6 28L28 25'],
  B: [28, 'M3 2L2 39M0 3C25 -6 36 8 9 18C36 13 34 38 2 40'],
  C: [29, 'M29 5C23 -6 2 6 1 25C-1 44 20 43 28 34'],
  D: [30, 'M2 2L2 40M0 2C31 -4 43 31 2 40'],
  E: [25, 'M25 1L3 3L1 40L26 38M2 21L21 18'],
  F: [25, 'M25 0L2 2L2 40M3 22L19 19'],
  G: [31, 'M25 3C15 -7 -1 13 0 28C2 50 31 39 30 18L17 21'],
  H: [28, 'M4 1L2 40M29 1L26 40M4 23L26 19'],
  I: [13, 'M10 2L6 38M0 39L14 38M3 2L16 1'],
  J: [22, 'M19 0Q23 42 11 40Q2 40 0 31'],
  K: [28, 'M3 1L1 40M27 0L4 22L28 39'],
  L: [22, 'M3 0L0 39L23 38'],
  M: [39, 'M0 40L6 0L19 28L36 0L39 40'],
  N: [30, 'M1 40L3 0L27 40L31 0'],
  O: [29, 'M18 1C-2 -3 -8 42 13 41C33 40 34 0 18 1'],
  P: [26, 'M3 2L2 40M1 3C27 -10 40 16 3 23'],
  Q: [33, 'M18 1C-1 -3 -8 42 13 40C33 38 34 1 18 1M16 27L32 44'],
  R: [28, 'M4 1L1 40M2 4C27 -11 42 16 5 22L28 39'],
  S: [26, 'M25 4C16 -6 -9 13 10 19C44 29 15 47 0 36'],
  T: [30, 'M0 3L31 0M17 3L14 40'],
  U: [28, 'M3 2Q-3 43 11 40Q27 39 28 0'],
  V: [30, 'M1 2L12 40L31 0'],
  W: [41, 'M1 1L7 40L21 15L30 40L43 1'],
  X: [29, 'M3 2L28 39M0 40L30 1'],
  Y: [30, 'M0 2L14 19L30 0M14 19L11 40'],
  Z: [30, 'M3 3L30 1L0 40L30 38'],
  '!': [7, 'M8 0L3 26M2 38L2 40'],
  "'": [6, 'M7 -2L3 8'],
  '.': [6, 'M3 37L2 40'],
  '?': [25, 'M1 7C18 -13 39 5 17 18Q10 21 10 28M10 38L9 40'],
  0: [24, 'M17 0C2 -1 -8 41 10 40C25 39 29 1 17 0'],
  1: [14, 'M1 11L14 1L10 40'],
  2: [25, 'M0 9C19 -15 42 7 2 39L27 38'],
  3: [24, 'M2 7C26 -10 32 10 12 18C31 13 26 46 0 38'],
  4: [26, 'M14 1L1 26L26 24M21 11L19 40'],
  5: [27, 'M26 1L6 3L3 20C30 2 35 44 1 39'],
  6: [24, 'M23 0C3 4 -10 43 12 40C33 37 22 6 2 25'],
  7: [26, 'M0 2L27 0L7 40'],
  8: [24, 'M20 2C7 -6 -13 14 13 20C34 26 14 49 2 37C-10 25 37 12 20 2'],
  9: [24, 'M20 23C-10 27 -1 0 16 0C31 0 23 21 7 40'],
  ':': [5, 'M3 10L3 12M1 31L1 33'],
  '/': [19, 'M23 -1L1 40'],
  '+': [25, 'M15 9L12 34M1 23L26 21'],
  '-': [21, 'M1 21L21 19'],
};

function svg(width, height, content, css = '', stretch = false) {
  return `<svg aria-hidden="true" focusable="false" class="${css}" viewBox="0 0 ${width} ${height}"${stretch ? ' preserveAspectRatio="none"' : ''} xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
}
function glyphs(text) {
  return [...String(text).replaceAll('’', "'").toUpperCase()];
}
function canCut(text) {
  return text && text.length < 32 && glyphs(text).every((c) => Object.hasOwn(cuts, c));
}
// All paths are selected from the artwork above. No text from the CMS is used as markup.
export function cut(text) {
  let x = 6;
  const letters = glyphs(text).map((c, i) => {
    const advance = "I.'".includes(c) ? 53 : c === ' ' ? 41 : 81;
    const pos = x + (advance - 76) / 2;
    x += advance;
    const rot = Math.round(2.6 * Math.cos(17 * i + 1));
    return cuts[c]
      ? `<path d="${cuts[c]}" transform="translate(${pos} ${5 + Math.round(1.7 * Math.sin(21 * i))}) rotate(${rot} 38 50)" fill="currentColor" fill-rule="evenodd"/>`
      : '';
  });
  return svg(x + 4, 113, letters.join(''), 'punch', true);
}

export function pen(text, weight = 5.2) {
  let x = 9;
  const letters = glyphs(text).map((c, i) => {
    const [w, d] = marker[c] || [11];
    const pos = x;
    x += w + 8;
    return d
      ? `<path transform="translate(${pos} ${6 + Math.round(Math.sin(i * 21) * 2)}) rotate(${Math.round(3 * Math.sin(i * 7))}) skewX(-4)" d="${d}"/>`
      : '';
  });
  return svg(
    x + 3,
    56,
    `<g stroke="currentColor" stroke-linejoin="round" fill="none" stroke-linecap="round" stroke-width="${weight}">${letters.join('')}</g>`,
    'scrawl'
  );
}

const icons = {
  left: 'M31 16H5M16 5L4 16L16 27',
  right: 'M3 16H30M19 5L31 16L19 27',
  out: 'M5 27L28 5M8 5H28V24',
  cross: 'M6 5L27 27M28 5L6 28',
  again: 'M7 9C14 -2 33 5 29 21C26 33 9 33 5 20M5 3V11H14',
  gallery: 'M7 3H31V24H7ZM2 10V29H25M8 19L15 12L22 19L26 16L31 20M23 9H23.5',
  expand: 'M3 12L3 4H12M22 4H31V12M31 21V29H22M12 29H3V21',
  controller:
    'M8 6Q3 6 1 22Q1 31 9 24L12 21H21L25 25Q35 32 31 15C30 9 29 5 24 6ZM7 14H14M10.5 10.5V17.5M21 15H21.4M25 11H25.4',

  note: 'M13 24V7L30 3V21M12 12L29 8M12 24A5 4 0 1 1 2 25A5 4 0 1 1 12 24M30 21A5 4 0 1 1 20 22A5 4 0 1 1 30 21',
};
export function icon(type) {
  return svg(
    34,
    34,
    type === 'play'
      ? '<path fill="currentColor" d="M6 4Q6 1 10 3L30 15Q33 17 30 19L10 31Q6 33 6 30Z"/>'
      : `<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3" d="${icons[type]}"/>`,
    'glyph'
  );
}
export function bone() {
  const shape = 'M43 17 C30 -4 5 0 10 24 C-8 43 20 68 42 44 L160 44 C175 67 201 49 192 29 C204 9 176 -6 159 16Z';
  return svg(
    204,
    63,
    `<g stroke="var(--ink)" stroke-linecap="round" stroke-width="3.6"><path transform="translate(2 3)" fill="var(--ink)" d="${shape}"/><path fill="var(--cream)" d="${shape}"/><path d="M15 17Q17 9 25 10" fill="none" stroke="#fff"/></g>`,
    'bone',
    true
  );
}
export function shine(css = '') {
  return svg(
    60,
    70,
    '<path fill="currentColor" d="M30 1Q32 34 60 35Q33 37 31 70Q28 37 0 35Q28 32 30 1"/>',
    'glint ' + css
  );
}
export function spark(css = '') {
  return svg(
    80,
    80,
    '<path fill="currentColor" d="M36 0L44 26L64 6L54 31L79 25L56 43L80 53L50 51L57 78L39 57L27 80L28 53L3 69L22 45L0 36L26 33L7 12L33 24Z"/>',
    'aster ' + css
  );
}
export function fleck(css = '') {
  return svg(
    76,
    62,
    '<path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="8" d="M48 42L19 8M39 57L4 43M71 33L65 4"/>',
    'fleck ' + css
  );
}
export function boothDoodles() {
  return `<div class="pick" aria-hidden="true">${pen('Pick a', 5.9)}${pen('tape!', 6)}${svg(111, 80, '<path d="M8 9Q2 69 101 54M75 37L105 53L86 74" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="6"/>', 'pick-arrow')}</div>
  <div class="trinkets" aria-hidden="true">${bone()}${shine()}${shine()}</div>`;
}
export function scribble(css = '') {
  return svg(
    245,
    25,
    '<path d="M4 17 Q75 3 240 9 Q154 9 81 21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
    'underline ' + css,
    true
  );
}
function wheel(x) {
  const teeth = Array.from(
    { length: 12 },
    (_, i) => `<path d="M-8 -21L-6 -44L4 -45L7 -20Z" transform="rotate(${30 * i})"/>`
  ).join('');
  return `<g transform="translate(${x} 165)"><g class="spool" fill="#181619">
  <circle r="60" fill="#fff8d9" stroke="#131019" stroke-width="5"/><circle r="46" stroke="#cfb88c" stroke-width="2" fill="none"/>
  ${teeth}<circle r="25"/><circle r="9" fill="#29252c"/></g>
  <path fill="#fff" opacity=".16" d="M-54 66L-14 -63H10L-32 64ZM-20 64L17 -63H26L-10 64Z"/></g>`;
}
const shell = svg(
  668,
  362,
  `<g stroke-linejoin="round" stroke-linecap="round" stroke="#14121a">
 <path d="M6 17Q6 6 20 5L639 4Q658 5 661 21L665 341Q665 356 648 357L22 358Q9 357 8 344Z" fill="#29262e" stroke-width="7"/>
 <path stroke="#635865" stroke-width="11" stroke-dasharray="1 6" d="M26 346L650 344"/>
 <path d="M4 19Q4 4 19 4L642 4Q657 4 658 17L659 323Q659 339 646 338L20 340Q4 340 5 327Z" fill="#353138" stroke-width="7"/>
 <path d="M13 18L649 17M24 319L636 318" stroke="#645961" stroke-width="4"/>
 <path d="M12 23L652 22M24 324L638 323" stroke-width="4"/>
 <path d="M318 35L320 310" stroke-dasharray="4 6" stroke-linecap="butt" stroke-width="605"/>
 <rect x="25" y="73" width="611" height="187" rx="15" fill="#211c22" stroke-width="5"/>
 </g>${wheel(90)}${wheel(572)}
 ${[
   [26, 41],
   [630, 40],
   [29, 296],
   [630, 295],
 ]
   .map(
     ([x, y]) =>
       `<g transform="translate(${x} ${y})"><circle r="9" fill="#8d8380" stroke="#110e16" stroke-width="4"/><path d="M-4 4L4 -4" stroke="#16141a" stroke-width="3"/></g>`
   )
   .join('')}`,
  'tape-shell',
  true
);

export function tapeFace(p, index, esc) {
  const id = String(index + 1).padStart(2, '0');
  const medium = p.slug === 'within' ? 'POC' : p.slug === 'slyde' ? 'Product' : p.game ? 'Game' : p.film ? 'Film' : 'Project';
  const name = canCut(p.title) && p.title.length <= 20 ? cut(p.title) : '';
  return `<span class="cassette" aria-hidden="true">
  ${shell}
  <span class="sleeve">
    <img alt="" src="${esc(p.cover)}" decoding="async" ${index > 2 ? 'loading="lazy"' : ''}>
    <span class="tape-name">${name || esc(p.title)}</span>
    <span class="type-line">${pen((p.slug === 'within' ? 'Proof of Concept' : medium) + ' / ' + p.year)}</span>
    <span class="hatch"></span>
  </span>
  <span class="edition">${pen(id, 6)}</span><span class="format">${pen(medium, 7.5)}</span>
  ${icon('out')}
 </span>`;
}

// Two lines of condensed, uneven ink. Longer names from the CMS use live type.
export function titleArt(text, esc) {
  if (!canCut(text) || text.length > 23) return `<span class="typeset">${esc(text)}</span>`;
  const words = text.trim().split(/\s+/);
  let split = 1;
  for (let j = 2; j < words.length; j++) {
    if (
      Math.abs(words.slice(0, j).join(' ').length - words.slice(j).join(' ').length) <
      Math.abs(words.slice(0, split).join(' ').length - words.slice(split).join(' ').length)
    )
      split = j;
  }
  if (text === 'Lost and Found') split = 2;
  const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')].filter(Boolean);
  if (lines.some((l) => l.length > 14)) return `<span class="typeset">${esc(text)}</span>`;
  const longest = Math.max(5, ...lines.map((l) => l.length));
  return (
    `<span class="audible">${esc(text)}</span>` +
    lines
      .map((l) => {
        const width = Math.max(44, Math.min(100, 100 * (l.length / longest) ** 0.62));
        return `<span class="cut-line" style="--line-width:${width.toFixed(1)}%">${cut(l)}</span>`;
      })
      .join('')
  );
}
export function divider(tone = '') {
  const pts = Array.from({ length: 228 }, (_, i) =>
    [
      i * 7,
      6 +
        Math.round(
          Math.cos(i * 111) * 1.6 + Math.sin(i * 5.7) * 3 + Math.cos(i * 17) * 1.5 + Math.sin(i * 0.33) * 3
        ),
    ].join(',')
  ).join(' ');
  return svg(1589, 21, `<polygon points="0,22 ${pts} 1590,22" fill="currentColor"/>`, 'rough-edge ' + tone, true);
}
export function badge(num) {
  return `<span class="badge" aria-hidden="true">${svg(64, 66, '<path d="M42 5C-6 -2 -14 65 33 62C66 59 75 10 30 7C3 6 0 44 14 52" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>')}${pen(num, 6.4)}</span>`;
}
export function looseArrow() {
  return svg(
    110,
    51,
    '<path d="M5 41Q49 1 102 29M86 8L104 30L75 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>',
    'loose-arrow'
  );
}
