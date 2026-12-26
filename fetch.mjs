// Fetch! A hand-drawn title sequence for Creative Explorations.
// All animation is in seconds. Positions are measured in poster coordinates.

import { cuts as shapes, marker } from './tape-art.mjs';
import { installCare, drawings } from './pup.mjs';
const tau = Math.PI * 2;
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x));
const mix = (a, b, v) => a + (b - a) * v;
const part = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const cue = (t, a, b) => smooth(part(t, a, b));

const enter = (t, a, b) => part(t, a, b) ** 3;
const slam = (t, a, b) => {
  const p = part(t, a, b);
  return p === 1 ? 1 : 1 - Math.exp(-p * 6.2) * Math.cos(p * 10);
};
const spring = (t, a, b) => {
  const p = part(t, a, b);
  return p === 1 ? 1 : 1 - Math.exp(-p * 7.5) * (Math.cos(p * 12) + Math.sin(p * 12) * 0.36);
};
function rand(seed = 1) {
  let s = seed;
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return a + (b - a) * (s / 4294967296);
  };
}
function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d');
  if (draw) draw(g, c.width, c.height);
  return c;
}
function box(g, x, y, w, h, r, fill, stroke, line = 1) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  finish(g, fill, stroke, line);
}
function finish(g, fill, stroke, line = 1) {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = line;
    g.stroke();
  }
}
// Only the brows and stretching tongue change shape. Reuse every ink outline.
const outlines = new Map();
function path(g, d, fill, stroke, line = 1) {
  let p = d;
  if (typeof d === 'string') {
    if (!outlines.has(d)) outlines.set(d, new Path2D(d));
    p = outlines.get(d);
  }
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = line;
    g.stroke(p);
  }
  return p;
}
function poly(g, points, fill, stroke, line = 1, close = true) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  if (close) g.closePath();
  finish(g, fill, stroke, line);
}
function line(g, points, color, width = 1) {
  poly(g, points, null, color, width, false);
}
function oval(g, x, y, rx, ry, fill, stroke, width = 1, tilt = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, tilt, 0, tau);
  finish(g, fill, stroke, width);
}
function mark(g, str, x, y, font, color, align = 'left', maxWidth = 10000) {
  g.font = font;
  g.textAlign = align;
  g.fillStyle = color;
  g.fillText(str, x, y, maxWidth);
}
function local(g, x, y, a = 0, s = 1, Y = s) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, Y);
}
function cover(g, img, x, y, w, h, zoom = 1, cx = 0.5, cy = 0.5) {
  const iw = img.naturalWidth || img.videoWidth || img.width;
  const ih = img.naturalHeight || img.videoHeight || img.height;
  if (!iw || !ih || w <= 0 || h <= 0) return;
  const ratio = Math.max(w / iw, h / ih) * zoom;
  const sw = w / ratio,
    sh = h / ratio;
  g.drawImage(img, (iw - sw) * cx, (ih - sh) * cy, sw, sh, x, y, w, h);
}
// Keep the real page live until the tongue connects. At that instant paint
// just the visible portfolio content onto the sheet the dog will crumple.
export function photograph(doc = document) {
  const view = doc.defaultView,
    w = view.innerWidth,
    h = view.innerHeight;
  const k = Math.min(view.devicePixelRatio || 1, 2, 2300 / w, Math.sqrt(3000000 / (w * h)));
  const frame = sheet(w * k, h * k);
  const g = frame.getContext('2d');
  g.scale(k, k);
  g.fillStyle = '#fafaf8';
  g.fillRect(0, 0, w, h);
  const area = (node) => node.getBoundingClientRect();
  const visible = (b) => b.bottom > 0 && b.top < h && b.width > 0 && b.height > 0;
  const style = (n) => view.getComputedStyle(n);
  function paint(n) {
    if (!n || n.hidden || n.matches('script,source,link,style,dialog,svg')) return;
    const r = area(n);
    if (!visible(r)) return;
    const css = style(n);
    if (css.visibility === 'hidden' || css.opacity === '0') return;
    g.save();
    g.globalAlpha *= Number(css.opacity);
    if (!n.matches('.explore i') && css.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      box(g, r.x, r.y, r.width, r.height, parseFloat(css.borderRadius) || 0, css.backgroundColor);
    }
    if (n.matches('img,video')) {
      if (n.naturalWidth || n.readyState >= 2) {
        try {
          if (css.objectFit === 'cover') cover(g, n, r.x, r.y, r.width, r.height);
          else g.drawImage(n, r.x, r.y, r.width, r.height);
        } catch {}
      }
      g.restore();
      return;
    }
    if (n.matches('.explore i')) burst(g, r.x + r.width / 2, r.y + r.height / 2, r.width * 0.51, 8, ink, -0.14, 0.36);
    if (parseFloat(css.borderBottomWidth)) line(g, [r.left, r.bottom, r.right, r.bottom], css.borderBottomColor, 1);
    if (parseFloat(css.borderRightWidth)) line(g, [r.right, r.top, r.right, r.bottom], css.borderRightColor, 1);
    for (const child of n.childNodes) {
      if (child.nodeType === 1) {
        paint(child);
        continue;
      }
      if (child.nodeType !== 3 || !child.nodeValue.trim()) continue;
      const range = doc.createRange();
      range.selectNodeContents(child);
      if (!visible(range.getBoundingClientRect())) continue;
      g.textBaseline = 'middle';
      g.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
      g.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
      g.fillStyle = css.color;
      for (const match of child.nodeValue.matchAll(/\S+/g)) {
        range.setStart(child, match.index);
        range.setEnd(child, match.index + match[0].length);
        const b = range.getBoundingClientRect();
        if (!visible(b)) continue;
        const value = css.textTransform === 'uppercase' ? match[0].toUpperCase() : match[0];
        g.fillText(value, b.x, b.top + b.height * 0.5 + parseFloat(css.fontSize) * 0.04);
      }
    }
    g.restore();
  }
  for (const sel of ['main', '.foot', 'header.top']) paint(doc.querySelector(sel));
  const button = doc.querySelector('.top .explore i') || doc.querySelector('.top .explore');
  const hit = button && area(button);
  const metrics = Array.from(doc.querySelectorAll('.record b,.results b'))
    .slice(0, 5)
    .map((b) => b.textContent);
  const crumbs = metrics.length ? metrics : Array.from(doc.querySelectorAll('.top nav a')).map((a) => a.textContent);
  return {
    frame,
    crumbs,
    snag: hit?.width ? [(hit.left + hit.width / 2) / w, (hit.top + hit.height / 2) / h] : [0.9, 0.04],
  };
}

const ink = '#181619',
  milk = '#fff8d9',
  gum = '#ff7fa3',
  pup = '#fb594a',
  blush = '#d73538',
  blue = '#174de4',
  banana = '#ffdd3e';
// Cut-paper alphabet. Uneven caps, small counters and wonky feet are intentional.

// Repeated letters and hand-drawn marks are cached as paths, never raster type.
const cuts = Object.fromEntries(Object.entries(shapes).map(([c, d]) => [c, new Path2D(d)]));

function marquee(g, x, y, s, angle, t, life, wave) {
  local(g, x, y, angle, s);
  for (const [offset, color] of [
    [8, milk],
    [0, ink],
  ]) {
    local(g, -47 + offset, -81 + offset);
    word(g, 'CREATIVE', 514, 149, color, t - 4.05, life, wave);
    g.restore();
    local(g, offset, 72 + offset);
    word(g, 'EXPLORATIONS', 613, 134, color, t - 4.24, life, wave);
    g.restore();
  }
  burst(g, 260, -117, 49 * slam(t, 4.47, 5.21), 8, blue, 0.23 + 0.096 * Math.sin(life * 2), 0.34);
  g.globalAlpha *= cue(t, 4.64, 5.18);
  scrawl(g, "Justin Restaino's", -139, -184, 23, blue, -0.018, 5.8);
  path(g, 'M-282 -161Q-234 -167 -174 -162', null, blue, 3.8);
  g.restore();
}

// A different sight gag for each tape. Each accessory is drawn in face
// coordinates, so it follows the ears, jaw, and squash of the sneeze.
// WITHIN. The hood swallows his ears as he pops up over the counter.
function expeditionJacket(g, t, progress) {
  const gold = '#ffbd16', shade = '#ef8015';
  local(g, 0, (1 - progress) * 435, 0, 0.82 + 0.18 * progress, 1);
  g.globalAlpha *= cue(progress, 0, 0.45);
  // Puffy shoulders and sleeves tuck behind the paws.
  path(g, 'M-229 181Q-413 195 -448 348Q-479 417 -451 466L-423 689L444 697Q489 527 458 401Q466 237 223 175Z', gold, ink, 13);
  path(g, 'M-401 291Q-360 242 -298 240M342 266Q409 293 417 345', null, milk, 14);
  path(g, 'M-452 401Q-407 356 -305 388M335 381Q411 361 456 402M-296 327Q-359 458 -318 614M302 315Q351 413 333 589', null, ink, 10);
  path(g, 'M-324 451Q-213 498 -34 464L23 468Q189 498 330 418L334 459Q201 528 12 513Q-208 537 -329 484Z', shade);
  path(g, 'M-252 170Q-359 219 -392 296Q-316 289 -311 414Q-195 467 6 449Q182 468 328 401Q327 292 392 287Q356 208 232 180Z', ink);
  path(g, 'M-311 411Q-199 452 -27 439M-304 505Q-111 542 -21 522M29 529Q208 526 324 471', null, ink, 8);
  // Oversized yellow hood, dark lining and a folded storm flap.
  path(g, 'M-288 269C-418 174 -383 -146 -278 -276Q-170 -411 15 -385C209 -407 344 -245 349 -75Q401 135 294 258Q196 318 0 346Q-205 328 -288 269Z', gold, ink, 14);
  path(g, 'M-328 120Q-285 239 -189 239L-33 320Q-314 297 -328 120M300 -214Q394 122 204 249L290 235Q410 43 300 -214', shade);
  path(g, 'M-323 -135Q-262 -332 -97 -344M-59 -348L-33 -349M237 -278Q280 -237 298 -175', null, milk, 15);
  path(g, 'M-253 163C-338 -20 -251 -347 -36 -324Q196 -354 264 -130Q355 111 188 233Q-40 353 -253 163Z', ink, ink, 10);
  path(g, 'M-306 173Q-184 243 3 289Q154 259 311 158L293 257Q142 340 1 351Q-181 341 -294 266Z', gold, ink, 11);
  path(g, 'M-277 244Q-152 307 -30 311M49 307Q181 280 273 218', null, shade, 12);
  // Zipper tape, teeth and pull.
  path(g, 'M-22 297L26 299L46 627L-15 628Z', ink);
  path(g, 'M2 321L13 602', null, milk, 6);
  for (let i = 0; i < 10; i++) {
    const y = 376 + i * 20;
    oval(g, 4 + i + (i % 2 ? 6 : -6), y, 7, 4, banana);
  }
  local(g, 3, 332, 0.13 * Math.sin(t * 5) - 0.17);
  path(g, 'M-15 -10L15 -10L22 52Q0 65 -22 52Z', milk, ink, 7);
  oval(g, 0, 37, 9, 7, ink);
  g.restore();
  local(g, -185, 285, 0.14 * Math.sin(t * 5));
  path(g, 'M0 0Q-31 65 10 111', null, ink, 15);
  path(g, 'M0 0Q-31 65 10 111', null, milk, 6);
  oval(g, -3, 0, 13, 11, ink);
  path(g, 'M-17 80L16 75L22 106L-10 111Z', gold, ink, 6);
  g.restore();
  // White Half Dome patch on the black yoke.
  local(g, 172, 379, -0.19);
  for (const [i, label] of ['THE', 'NORTH', 'FACE'].entries())
    mark(g, label, i === 0 ? -36 : 0, -12 + 27 * i, '1000 30px Arial,sans-serif', milk, 'right', 104);
  path(g, 'M-31 -34H9Q78 -34 78 42H57Q57 -13 9 -13H-31ZM7 -7Q51 -7 51 42H30Q30 13 7 13ZM7 19Q24 19 24 42H7Z', milk);
  g.restore();
  g.restore();
}

// Mr. Proper lends the dog his conductor’s cap for the Little Trouble tape.
function conductorCap(g, progress) {
  local(g, 33, -228, 0.12 + (1 - progress) * .36, progress);
  path(g, 'M-133 -5Q-205 -70 -133 -96Q-26 -145 106 -103Q199 -83 138 -14L110 9Z', '#1a868e', ink, 9);
  path(g, 'M-136 -6Q-3 -53 137 -15L123 17L-119 26Z', banana, ink, 7);
  path(g, 'M-119 23Q-10 -17 121 13C22 72 -148 66 -119 23Z', '#154963', ink, 8);
  path(g, 'M-118 -72Q-77 -95 -46 -93M-85 30L-42 24', null, milk, 7);
  oval(g, 0, -61, 39, 39, banana, ink, 7);
  burst(g, 0, -60, 28, 5, ink, -Math.PI / 2);
  g.restore();
}
function slideDeck(g, t, progress) {
  local(g, 289, -91 + 7 * Math.cos(t * 4), 0.17, progress);
  for (const [angle, paper] of [
    [-0.91, '#7132ed'],
    [-0.46, '#c4adff'],
    [0, milk],
  ]) {
    local(g, -38, 27, angle * progress);
    path(g, 'M-13 -94L137 -98L141 3L-16 5Z', paper, ink, 8);
    g.restore();
  }
  path(g, 'M-25 11L-26 -20H-6V11Z M9 11V-38H30L31 10Z M46 10L45 -54H68L70 9Z', '#7132ed');
  dashes(g, 127, -74, 0.68, milk, 1.34);
  g.restore();
}
function glasses(g, t, progress) {
  local(g, -47, -127 - (1 - progress) * 124, (1 - progress) * 0.23 - 0.045, progress);
  path(g, 'M-227 -58L-155 -37L-139 -5L-229 -16ZM156 -79L254 -56L246 -13L169 -27Z', milk, ink, 8);
  path(
    g,
    'M-195 -83Q-82 -94 1 -86Q93 -92 190 -77L178 48Q172 77 149 79L55 82Q21 86 14 43Q0 17 -19 48Q-28 80 -57 82L-163 79Q-184 77 -184 53Z',
    milk,
    ink,
    10
  );
  path(g, 'M-165 -52L-25 -56L-34 33Q-36 57 -62 56L-140 54Q-159 53 -159 32Z', '#ff3740', ink, 6);
  path(g, 'M24 -57L159 -51L152 41Q150 57 125 56L52 56Q36 56 33 38Z', '#1794fa', ink, 6);
  const drift = 9 * Math.cos(t * 3);
  for (const x of [-132, 53]) {
    local(g, x + drift, -47);
    path(g, 'M43 0L67 0L12 95L-9 95ZM76 0L85 0L31 95L21 95Z', '#ffffff81');
    g.restore();
  }
  const star = Math.max(0, Math.sin(t * 4));
  glint(g, 137, -37, 0.35 + star ** 4 * 0.55, '#fff');
  g.restore();
}
function bat(g, x, y, s, t) {
  local(g, x, y, 0.2 * Math.cos(t * 6), s);
  for (const dir of [-1, 1]) {
    local(g, 0, 0, 0, dir, 0.62 + Math.sin(t * 16) * 0.4);
    path(g, 'M0 4Q38 -66 84 -35Q53 -15 72 20Q42 9 42 35Q13 19 8 50Z', '#502861', ink, 7);
    path(g, 'M8 11L55 -21', null, '#9a60b8', 6);
    g.restore();
  }
  path(g, 'M-18 7L-20 -18L-3 -6L17 -18L17 4Q24 42 0 51Q-22 45 -18 7', ink, ink, 4);
  oval(g, -9, 10, 4, 6, milk);
  oval(g, 7, 10, 4, 6, milk);
  g.restore();
}

const cache = new Map();
function scrawl(g, txt, x, y, h, color, tilt = 0, th = 5) {
  const letters = [...txt.toUpperCase()].map((c) => marker[c] || [10]);
  let width = letters.reduce((a, l) => a + l[0] + 8, 0) - 8;
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(h / 40, h / 40);
  g.translate(-width * 0.5, -20);
  g.strokeStyle = color;
  g.lineWidth = th;
  g.lineJoin = g.lineCap = 'round';
  for (const [i, [w, d]] of letters.entries()) {
    if (d) {
      if (!cache.has(d)) cache.set(d, new Path2D(d));
      g.save();
      g.transform(1, 0, -0.065, 1 + 0.05 * Math.cos(i * 3), 0, 2.1 * Math.sin(i * 23));
      g.rotate(0.064 * Math.sin(i * 7));
      g.stroke(cache.get(d));
      g.restore();
    }
    g.translate(w + 8, 0);
  }
  g.restore();
}

function paw(g, x, y, s, a) {
  local(g, x, y, a, s);
  path(g, 'M-75 0 C-78 -76 61 -67 71 -8 C110 33 69 68 39 52 C31 77 -3 75 -17 58 C-63 75 -96 38 -75 0Z', pup, ink, 8);
  path(g, 'M-77 27Q-56 55 -20 43Q12 67 37 38Q61 52 80 25Q76 61 39 47Q18 76 -16 54Q-56 70 -77 27Z', blush);
  path(g, 'M-18 57Q-32 35 -22 14M39 52Q26 36 31 17', null, ink, 7);
  path(g, 'M-55 -11Q-43 -28 -21 -30M-8 -32L-1 -32', null, '#ff9780', 9);
  g.restore();
}
function glint(g, x, y, s, c) {
  local(g, x, y, 0, s);
  path(g, 'M0 -42Q2 -1 31 0Q3 1 0 36Q-5 -1 -32 0Q-1 -3 0 -42', c);
  g.restore();
}
function dashes(g, x, y, s, c, rot = 0) {
  local(g, x, y, rot, s);
  path(g, 'M0 0L-37 -45M-21 19L-71 0M18 -14L9 -50', null, c, 9);
  g.restore();
}
function word(g, txt, w, h, col, age = 1, time = 0, roll = 0) {
  const total = [...txt].reduce((s, c) => s + (c === 'I' ? 56 : 79), 0);
  const rr = rand(42);
  let x = -total * 0.5;
  local(g, 0, 0, 0, w / total, h / 106);
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i],
      width = c === 'I' ? 56 : 79;
    let pop = slam(age - i * 0.036, 0, 0.62);
    const bend = Math.sin(time * 3.7 + i * 0.9) * roll;
    local(g, x + width * 0.5, rr(-2.7, 2.7) + bend, rr(-0.058, 0.057) + bend * 0.012, pop, pop * rr(0.96, 1.07));
    g.translate(-38, -50);
    g.fillStyle = col;
    g.fill(cuts[c], 'evenodd');
    g.restore();
    x += width;
  }
  g.restore();
}
function burst(g, x, y, r, points, c, angle = 0, s = 0.44) {
  const arr = [];
  for (let i = 0; i < points * 2; i++) {
    const a = angle + (i * Math.PI) / points,
      rad = r * (i % 2 ? s : 1) * (1 + 0.12 * Math.sin(i * 33));
    arr.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  poly(g, arr, c);
}
const facePath =
  'M-224 -26 Q-238 -160 -174 -227 Q-95 -308 45 -279 Q177 -276 213 -150 Q244 -110 233 -3 Q299 67 247 146 Q221 186 175 198 Q111 280 -43 256 Q-182 244 -212 167 Q-303 105 -224 -26 Z';
function eye(g, x, y, rx, ry, rot, tx, ty, shut, surprise) {
  if (shut > 0.75) {
    local(g, x, y, rot);
    path(g, 'M-54 4 Q0 -39 54 3', null, milk, 17);
    path(g, 'M-54 4 Q0 -39 54 3', null, ink, 10);
    g.restore();
    return;
  }
  local(g, x, y, rot, 1, Math.max(0.034, 1 - shut));
  const R = rx * (1 + 0.13 * surprise),
    H = ry * (1 + 0.16 * surprise);
  oval(g, 0, 0, R, H, milk, ink, 8);
  local(g, tx * R * 0.49, ty * H * 0.4, 0, 1 - 0.3 * surprise);
  oval(g, 0, 0, R * 0.42, H * 0.55, ink);
  oval(g, -10, -19, 9, 13, '#fffdf0');
  oval(g, 6, 9, 4.8, 5, '#fffdf0');
  g.restore();
  g.restore();
}
function paintDog(g, t, q) {
  const { wag, nap, pant, shock, closed, lookX, lookY, nose, tilt, chew } = q;
  if (q.fangs > 0.025) {
    bat(g, -348 + 36 * Math.sin(t * 3), -219 + 48 * Math.cos(t * 4), 0.79 * q.fangs, t);
    bat(g, 377 + 25 * Math.cos(t * 3), -97 + 58 * Math.sin(t * 3), 0.68 * q.fangs, t + 0.4);
  }
  // Ears, a brushed tail of hair and a heavy collar.
  g.save();
  g.globalAlpha *= 1 - cue(q.jacket, 0.3, 0.92);
  local(g, -177, -157, -0.42 + 0.26 * Math.sin(5.2 * t) + tilt);
  path(g, 'M34 -65 Q-52 -155 -107 -62 C-187 25 -233 135 -181 185 C-123 242 -90 148 -56 97 Q-7 35 34 22 Z', ink, ink, 8);
  path(g, 'M-106 -38 Q-152 -5 -182 76 M-63 -68 Q-88 -63 -98 -52', null, '#514247', 10);
  g.restore();
  local(g, 146, -197, -0.26 - 0.24 * Math.sin(t * 5.2) + tilt);
  path(g, 'M-46 -32 Q50 -111 149 0 C242 85 195 190 138 166 Q104 147 69 109 Q31 57 -36 21 Z', ink, ink, 9);
  path(g, 'M79 -18 Q127 -8 154 50', null, '#534047', 13);
  g.restore();
  g.restore();
  path(g, 'M-160 88 Q-155 263 -266 355 L-341 1260 L370 1260 Q379 358 178 244 L138 119 Z', pup, ink, 10);
  path(g, 'M75 337 Q4 385 6 1240 L180 1250 Q240 460 149 388 L135 420 Z', milk);
  path(g, 'M-149 218 Q-189 257 -172 288 C-154 347 159 351 191 257 L177 192 Q101 247 -149 218 Z', blue, ink, 11);
  path(g, 'M-117 283 Q24 309 159 255', null, '#5495ff', 8);
  for (let a = -2; a <= 2; a++) oval(g, a * 57, 296 - a * a * 5, 8, 8, milk, ink, 4);
  local(g, -2, 314, 0.23 * Math.sin(5 * t) + 0.2 * wag);
  oval(g, 0, 0, 18, 29, null, ink, 8);
  oval(g, 0, 49, 46, 46, banana, ink, 8);
  mark(g, 'JR', 1, 65, 'bold 39px "Arial Black",sans-serif', ink, 'center');
  g.restore();
  if (q.jacket > 0.01) expeditionJacket(g, t, q.jacket);
  local(g, 0, 0, 0, 1 + 0.105 * chew, 1 - 0.086 * chew);
  path(g, facePath, pup, ink, 10);
  path(g, 'M-211 76 Q-124 245 114 207 Q197 196 244 104 Q207 246 41 255 Q-169 276 -211 76 Z', blush);
  path(g, 'M-127 -249 C-85 -308 -94 -340 -23 -296 L-23 -346 Q31 -319 43 -284 Q78 -326 106 -317 L93 -271', pup, ink, 9);
  path(g, 'M-180 -81 Q-199 -222 -86 -231 Q3 -250 3 -141 Q7 -21 -108 -25 Z', ink);
  const tx = clamp(lookX, -1, 1),
    ty = clamp(lookY, -1, 1);
  eye(g, -116, -121, 71, 94, -0.13, tx + 0.07, ty, nap, shock);
  eye(g, 16, -128, 76, 97, 0.13, tx - 0.16, ty, nap, shock);
  path(
    g,
    new Path2D(`M-179 -234 Q-150 ${-278 - 14 * shock} -99 -246 M-2 -246 Q70 ${-270 - 16 * shock} 96 -209`),
    null,
    ink,
    14
  );
  if (q.cap > 0.025) conductorCap(g, q.cap);
  if (q.slides > 0.025) slideDeck(g, t, q.slides);
  if (q.specs > 0.025) glasses(g, t, q.specs);
  // A hinged mouth. The tongue and the tapes leave from the same point.
  local(g, -26, 93, -0.09, 1, 0.1 + 0.9 * (1 - closed));
  path(g, 'M-158 -19 Q-123 5 -13 -20 Q82 -20 136 -43 L143 -50 Q126 145 7 147 Q-97 157 -158 -19 Z', ink, ink, 10);
  path(g, 'M-87 81 Q-45 44 -12 76 Q36 44 63 64 L78 99 Q37 155 -37 127 Z', '#a23749');
  for (const [x, y, a] of [
    [-121, -7, -0.08],
    [-86, -3, 0.06],
    [78, -17, -0.18],
    [108, -26, 0.22],
  ]) {
    local(g, x, y, a, 1 + (Math.abs(x) > 90 ? q.fangs * 0.25 : 0), 1 + (Math.abs(x) > 90 ? q.fangs * 2.5 : 0));
    path(g, 'M-17 -3 Q-4 77 16 -2 Z', milk, ink, 5);
    g.restore();
  }
  if (pant > 0.01) {
    local(g, 15, 85, -0.12 + 0.17 * Math.sin(t * 6), 1, pant * (1 + 0.12 * Math.sin(t * 6)));
    path(
      g,
      'M-45 -9 Q-68 47 -44 115 Q-25 180 27 163 Q80 143 60 93 Q37 19 48 -7 Q31 -22 2 -1 Q-11 -24 -45 -9 Z',
      gum,
      ink,
      8
    );
    path(g, 'M3 2 Q-4 54 12 87', null, '#c14368', 6);
    path(g, 'M32 124 Q39 118 39 106', null, '#fff4dd', 9);
    g.restore();
  }
  g.restore();
  path(
    g,
    'M-51 34 C-137 -34 -242 -13 -261 54 C-269 124 -145 141 -82 93 L-60 65 Q4 142 91 100 C201 58 114 -76 -51 34 Z',
    '#ffdfad',
    ink,
    8
  );
  for (const [x, y] of [
    [-207, 47],
    [-166, 77],
    [-183, 30],
    [54, 36],
    [85, 57],
    [45, 68],
  ])
    oval(g, x, y, 5, 5, ink);
  for (const a of [-1, 0, 1]) {
    line(g, [98 + a * 4, 47 + a * 18, 167, 46 + a * 36], ink, 6);
    line(g, [-202 + a * 4, 55 + a * 17, -287, 59 + a * 32], ink, 6);
  }
  local(g, -64, 0, -0.04 + 0.025 * Math.cos(t * 4), nose, nose);
  path(g, 'M-94 -44 Q-88 -92 3 -81 Q94 -96 91 -44 C96 13 41 65 -4 63 Q-94 50 -94 -44 Z', ink, ink, 7);
  path(g, 'M-67 -38 Q-61 -62 -22 -60', null, milk, 13);
  oval(g, 4, -61, 7, 6, milk);
  oval(g, -50, -4, 19, 11, '#48343c', null, 0, 0.4);
  oval(g, 54, -6, 19, 11, '#48343c', null, 0, -0.43);
  g.restore();
  g.restore();
}
// All the props move with the dog's skull. His bite, ears and eyelids use the same clock.
function prop(g, name, x, y, angle, scale) {
  local(g, x, y, angle, scale);
  for (const [d, fill, stroke = ink, width = 4.6] of drawings[name]) path(g, d, fill, stroke, width);
  g.restore();
}
function carePose(ctx) {
  const age = ctx.t - ctx.careStart;
  const kind = ctx.careAction;
  const t = ctx.reduce ? { treat: 0.4, pet: 0.55, bath: 0.8 }[kind] || 0 : age;
  const munch = kind === 'treat' ? cue(t, 0.44, 0.6) * (1 - cue(t, 1.26, 1.54)) : 0;
  const pet = kind === 'pet' ? cue(t, 0, 0.18) * (1 - cue(t, 1.22, 1.61)) : 0;
  const bath = kind === 'bath' ? cue(t, 0, 0.24) * (1 - cue(t, 1.35, 1.96)) : 0;
  const shake = bath * cue(t, 0.79, 1.06) * (1 - cue(t, 1.44, 1.75));
  const chomp = munch * (0.24 + 0.76 * Math.abs(Math.cos((t - 0.6) * 12)));
  return {
    kind,
    t,
    munch,
    pet,
    bath,
    shake,
    chomp,
    tilt: pet * (-0.15 + 0.09 * Math.sin(t * 11)) + shake * 0.2 * Math.sin(29 * t),
    nod: pet * (20 + 10 * Math.sin(t * 12)) + chomp * 18 + bath * 17,
  };
}
function paintCare(g, pose, ctx) {
  const { kind, t, pet, bath, munch, shake } = pose;
  if (kind === 'treat' && t < 0.64) {
    const fly = cue(t, 0, 0.52);
    prop(
      g,
      'treat',
      mix(-335, -26, fly),
      mix(-60, 131, fly) - 135 * Math.sin(Math.PI * fly),
      -1.1 + fly * 4.16,
      1.85 * slam(t, 0, 0.25) * (1 - cue(t, 0.43, 0.63))
    );
  }
  if (munch > 0) {
    for (let j = 0; j < 11; j++) {
      const u = (t * 2.6 + j * 0.37) % 1;
      oval(
        g,
        (j % 2 ? 1 : -1) * (65 + u * (118 + j * 11)) - 23,
        130 - 60 * Math.sin(u * 3.6) + u * u * 115,
        10 * munch,
        8 * munch,
        '#f4a454',
        ink,
        3
      );
    }
  }
  if (bath > 0) {
    const f = bath * (1 - 0.6 * shake);
    for (let j = 0; j < 17; j++) {
      const x = Math.cos(j * 4.4) * 155,
        y = -248 + (j % 4) * 12 + Math.sin(j * 2.2) * 36;
      const r = f * (36 + (j % 4) * 8);
      oval(g, x, y, r, r, '#b4eafa', ink, 5);
    }
    for (let j = 0; j < 13; j++) {
      const x = Math.cos(j * 4.4) * 148,
        y = -249 + (j % 4) * 12 + Math.sin(j * 2.2) * 36;
      oval(g, x, y, 49 * f, 48 * f, '#fffef3');
    }
    prop(g, 'bath', 32 + 15 * Math.cos(t * 7), -305 + 16 * Math.sin(t * 8), Math.cos(t * 9) * 0.23, bath * 1.68);
    for (let j = 0; j < 20; j++) {
      const u = (t * 0.82 + j * 0.36) % 1;
      const x = (j % 2 ? -1 : 1) * (198 + 111 * Math.sin(j * 3.65) ** 2 + 72 * u);
      const y = 165 - u * 430,
        r = bath * (20 + 18 * Math.sin(j * 2.3) ** 2) * Math.sin(u * 3.14);
      if (r < 2) continue;
      oval(g, x, y, r, r, '#a8ecff', ink, 4);
      oval(g, x - r * 0.27, y - r * 0.34, r * 0.38, r * 0.22, 'white', null, 0, -0.6);
    }
  }
  if (pet > 0) {
    for (const side of [-1, 1]) {
      oval(g, side * 171 - 20, -10, 34 * pet, 19 * pet, '#f58c94');
      for (let j = 0; j < 3; j++) {
        const u = (t * 0.93 + j / 3) % 1;
        local(
          g,
          side * (306 + 35 * Math.sin(6 * u + j)),
          68 - 306 * u,
          side * 0.29,
          pet * (0.52 + 0.52 * Math.sin(3.14 * u))
        );
        path(g, 'M0 28C-100 -30 -20 -70 0 -31C28 -77 88 -19 0 28Z', '#ff7fa3', ink, 6);
        g.restore();
      }
    }
    prop(
      g,
      'pet',
      104 + 76 * Math.sin(12 * t),
      -241 + 12 * Math.sin(24 * t),
      -1.1 + 0.2 * Math.sin(12 * t),
      2.22 * pet
    );
  }
  if (ctx.crowned && pet < 0.2 && bath < 0.2) {
    const age = ctx.t - ctx.rewardStart;
    const s = ctx.reduce ? 1 : slam(age, 0.45, 1.06);
    if (s > 0) {
      local(g, 100, -255, 0.28, s);
      path(g, 'M-94 -85L-41 -39L-7 -113L38 -45L91 -91L73 11Q0 35 -82 12Z', '#ffbc22', ink, 9);
      path(g, 'M-81 -13Q-6 -1 74 -16L73 12Q-6 35 -82 12Z', banana, ink, 7);
      for (const [x, y] of [
        [-94, -85],
        [-7, -113],
        [91, -91],
      ])
        oval(g, x, y, 13, 13, milk, ink, 6);
      path(g, 'M-20 -44L-5 -66L12 -44L-4 -23Z', gum, ink, 5);
      g.restore();
      if (!ctx.reduce && age < 2.3) {
        for (let j = 0; j < 24; j++) {
          const u = part(age, 0.53 + (j % 6) * 0.063, 1.9 + (j % 4) * 0.12);
          if (!u || u === 1) continue;
          local(
            g,
            (j % 2 ? -1 : 1) * (155 + u * (120 + ((j * 47) % 170))),
            -205 - (90 + (j % 3) * 29) * Math.sin(u * Math.PI) + u * u * 400,
            j + u * 7,
            1 - u * u
          );
          burst(g, 0, 0, 14 + (j % 4) * 5, 5, [milk, blue, gum, pup][j % 4]);
          g.restore();
        }
      }
    }
  }
}

export function makeFetch(ctx) {
  let nudge = -10;
  const r = rand(498);
  const motes = Array.from({ length: 94 }, (_, i) => ({
    x: r(-1.2, 1),
    y: r(-1.78, 0.39),
    s: r(2, 16),
    k: r(0, 6),
    a: r(-12, 12),
    c: [ink, blue, milk, pup][i % 4],
  }));
  const paperBits = Array.from({ length: 22 }, (_, j) => ({
    x: r(0, 1),
    y: r(0, 1),
    a: r(-7, 7),
    w: r(0.05, 0.23),
    h: r(0.04, 0.13),
  }));
  const duration = 5.45;
  let layout;
  function boop() {
    if (ctx.reduce || ctx.t - nudge > 1.29) {
      nudge = ctx.t;
      return true;
    }
    return false;
  }
  function reset() {
    nudge = -10;
  }
  function resize() {
    const { w, small, ledge } = ctx;
    const cx = w / 2;
    // Scale the desk and the illustration together, with space for the
    // controls on short windows. The mobile title sits above the ears.
    let k = small ? Math.min(w / 420, (ledge - 50) / 437) : Math.min(w / 1440, (ledge - (ctx.compact ? 27 : 0)) / 466);
    if (ctx.care) {
      // Fit inside the old title space. The shelf never moves, even on a small phone.
      const top = ctx.navBottom + 5;
      const panelHeight = small
        ? Math.min(230, Math.max(102, (ledge - top) * 0.46))
        : Math.min(k * 356, ledge - top - 9);
      const panelWidth = small
        ? Math.min(w - 26, Math.max(panelHeight * 2.25, 288))
        : Math.min(w * 0.47, Math.max(k * 617, 250));
      const x = small ? cx - panelWidth / 2 : cx - 305 * k - panelWidth / 2;
      const y = small ? top : Math.max(top, ledge - 198 * k - panelHeight / 2);
      ctx.place('panel', x, y, panelWidth, panelHeight, 0);
      if (small) k = Math.min(k, (ledge - top - panelHeight - 4) / 261);
    }
    const dx = cx + (small ? 12 : 300) * k;
    const dy = ledge - (small ? 101 : 188) * k;
    const head = small ? 0.407 : 0.678;
    layout = { cx, k, dx, dy, head, left: cx - (small ? 0 : 274) * k, top: ledge - (small ? 325 : 194) * k };
    const unit = k * head;
    const nw = Math.max(44, 187 * unit),
      nh = Math.max(44, 147 * unit);
    ctx.place('nose', dx - 64 * unit - nw / 2, dy - 6 * unit - nh / 2, nw, nh, 0.08);
    ctx.place('fur', dx - 338 * unit, dy - 320 * unit, 667 * unit, 437 * unit, 0);
    const tagWidth = Math.max(58, (small ? 83 : 114) * k);
    ctx.place('boop', dx + (small ? -153 : 208) * k - tagWidth / 2, dy + (small ? 34 : 69) * k - 22, tagWidth, 44, 0);
  }
  function draw(t) {
    const { w, h, small, ledge } = ctx,
      g = ctx.flat(),
      { cx, k, dx, dy, head, left, top } = layout;
    const life = ctx.reduce ? 0 : t;
    const nt = ctx.reduce ? 10 : t - nudge;

    const sneezeTitle = cue(nt, 0.02, 0.2) * (1 - cue(nt, 0.8, 1.08));
    const sneeze = ctx.reduce ? 0 : cue(nt, 0, 0.22) * (1 - cue(nt, 0.27, 0.55));
    const ka = cue(nt, 0.21, 0.31) * (1 - cue(nt, 0.3, 0.67));
    const tongue = cue(t, 1.18, 1.53) * (1 - cue(t, 1.87, 2.58));
    const take = cue(t, 1.73, 2.79),
      bite = cue(t, 2.32, 2.66) * (1 - cue(t, 3.1, 3.8));
    const burp = cue(t, 3.44, 3.77) * (1 - cue(t, 3.81, 4.27));
    const impact = cue(t, 1.41, 1.49) * (1 - cue(t, 1.49, 1.85));
    const pose = ctx.care ? carePose(ctx) : null;
    const chew = (pose?.chomp || 0) + bite * (0.27 + 0.73 * Math.abs(Math.sin(11 * t))) + 0.5 * sneeze;

    const settle = spring(t, 3.7, 4.93);
    const full = small ? Math.min(k, w / 420, h / 700) : Math.min(k, w / 1440, h / 845);
    const zoom = mix((small ? 0.6 : 1.02) * full, head * k, settle);
    const leap = (1 - spring(t, 0.13, 1.42)) * (h * 0.62 + 410 * zoom);
    const headX = mix(cx + (small ? 29 : 320) * full, dx, settle) + Math.sin(life * 2.21) * 4 * k;
    const headY =
      mix(h * (small ? 0.56 : 0.58), dy, settle) +
      leap - (small ? 34 : 53) * k * ctx.jacket +
      ((pose?.nod || 0) - impact * 13 + Math.cos(life * 5.02) * 7 + chew * 14 - burp * 46 - 44 * sneeze + ka * 57) *
        zoom;
    const tilt =
      (pose?.tilt || 0) +
      0.058 * Math.cos(life * 1.82) +
      0.045 * ctx.px +
      0.067 +
      0.08 * (1 - settle) -
      0.23 * impact +
      0.27 * ka;
    const size = zoom * (1 - 0.31 * ctx.jacket) * (1 + 0.082 * burp + 0.027 * chew);

    const X = headX - size * (55 * Math.cos(tilt) + 105 * Math.sin(tilt));
    const Y = headY + size * (105 * Math.cos(tilt) - 55 * Math.sin(tilt));
    const snagX = w * ctx.snag[0],
      snagY = h * ctx.snag[1];
    const grabbed = mix(snagX, X, take),
      snagged = mix(snagY, Y, take);
    const scale = 1 - take;
    if (ctx.live && take === 0) g.clearRect(0, 0, w, h);
    else {
      g.fillStyle = banana;
      g.fillRect(0, 0, w, h);
    }
    if (ctx.frame && (!ctx.live || take > 0) && t < 2.79) {
      const side = take * 190 * k;
      local(g, grabbed, snagged, -take * 0.42, scale, scale);
      g.translate(-snagX, -snagY);
      if (take === 0) g.drawImage(ctx.frame, 0, 0, w, h);
      else {
        const count = 32;
        let xx = w;
        for (let i = count - 1; i >= 0; i--) {
          const q = i / count,
            sx = ctx.frame.width * q;
          const span = (w / count) * (1 - take * 0.21 * Math.cos(i * 1.3));
          const lift = Math.sin(i * 0.57 + take * 12) * side * (1 - q);
          g.drawImage(ctx.frame, sx, 0, ctx.frame.width / count, ctx.frame.height, xx - span, lift, span + 1, h);
          if (i % 2 === 1) {
            g.fillStyle = 'rgba(22,15,17,' + 0.38 * take + ')';
            g.fillRect(xx - span, lift, span + 1, h);
          }
          xx -= span;
        }
      }
      g.restore();
    }
    if (ctx.frame && t > 1.79 && t < 3.36) {
      for (const [j, bit] of paperBits.entries()) {
        const u = part(t, 1.79 + (j % 6) * 0.104, 2.8 + (j % 6) * 0.096);
        if (u <= 0 || u >= 1) continue;
        const x = mix(bit.x * w, X, u),
          y = mix(bit.y * h, Y, u) - Math.sin(u * Math.PI) * 120;
        local(g, x, y, bit.a * u, 1 - 0.86 * u);
        const sw = bit.w * ctx.frame.width,
          sh = bit.h * ctx.frame.height;
        g.drawImage(
          ctx.frame,
          bit.x * (ctx.frame.width - sw),
          bit.y * (ctx.frame.height - sh),
          sw,
          sh,
          (-bit.w * w) / 2,
          (-bit.h * h) / 2,
          bit.w * w,
          bit.h * h
        );
        g.restore();
      }
    }
    // The dog's ears lead the leap. His eyes then follow the tape, or your pointer.
    if (t > 0.12) {
      const lookX =
        ctx.pointer && !ctx.reduce ? (ctx.mx - headX) / size / 245 : -0.72 + tongue * 1.16 + 0.12 * Math.cos(t * 3);
      const lookY =
        ctx.pointer && !ctx.reduce ? (ctx.my - headY) / size / 214 : 0.38 - tongue * 1.31 + 0.1 * Math.sin(t * 2);
      const nap = Math.max(
        pose?.pet || 0,
        pose?.shake || 0,
        chew,
        burp,
        ka,
        1 - cue(Math.abs(((life + 1.6) % 3.6) - 1.8), 0.02, 0.115)
      );
      const nose =
        1 +
        0.17 * (ctx.over === 'nose' ? 1 : 0) +
        Math.sin(t * 19) * 0.085 * cue(t, 0.45, 0.68) * (1 - cue(t, 1.05, 1.25)) +
        0.28 * sneeze;
      local(g, headX, headY, tilt, size);
      paintDog(g, life, {
        wag: burp,
        fangs: ctx.fangs,
        specs: ctx.specs,
        slides: ctx.slides,
        cap: ctx.cap,
        jacket: ctx.jacket,
        nap,
        pant: cue(t, 4.02, 4.6) * (1 - (pose?.munch || 0)),
        shock: impact + burp + 0.36 * ctx.hover,
        closed: chew,
        lookX,
        lookY,
        nose,
        tilt,
        chew,
      });
      if (pose) paintCare(g, pose, ctx);
      g.restore();
      if (tongue > 0) {
        const tx = mix(X, snagX, tongue),
          ty = mix(Y, snagY, tongue);
        const width = (small ? 32 : 66) * k;
        const d = new Path2D(
          `M${X} ${Y} C${X - 270 * k * head * tongue} ${Y - 18 * head} ${tx - 42 * k} ${ty + 152 * k * head * tongue} ${tx} ${ty}`
        );
        path(g, d, null, ink, width + 13 * head);
        path(g, d, null, gum, width);
        path(g, d, null, '#c84668', 5 * head);
        oval(g, tx, ty, width * 0.73, width * 0.6, gum, ink, 4 * head);
        if (impact > 0)
          for (let i = 0; i < 11; i++) {
            let a = (i * tau) / 11,
              xx = Math.cos(a) * impact,
              yy = Math.sin(a) * impact;
            line(g, [tx + xx * width, ty + yy * width, tx + xx * width * 1.65, ty + yy * width * 1.65], pup, 8 * head);
          }
      }
    }
    // Eat a few stray characters. All lettering is cut by hand above.
    if (t > 2.12 && t < 3.52) {
      for (const [j, txt] of ctx.crumbs.entries()) {
        const u = part(t, 2.14 + j * 0.11, 2.86 + j * 0.147);
        if (u === 0 || u === 1) continue;
        local(
          g,
          mix(w * (0.13 + 0.136 * j), X, u),
          mix(h * 0.73, Y, u) - Math.sin(u * Math.PI) * 150 * k,
          Math.sin(7 * u + j) * 0.4,
          (1 - 0.7 * u) * head
        );
        mark(g, txt, 0, 0, 'bold 67px Geist,Arial', ink, 'center', 221);
        g.restore();
      }
    }
    if (t > 2.49 && t < 3.6) {
      const a = slam(t, 2.49, 2.96) * (1 - enter(t, 3.22, 3.59));
      local(g, left, (small ? 0.244 : 0.46) * h, -0.14, a * (small ? 0.53 : 1) * k);
      burst(g, 0, -10, 271, 16, milk, 0.2, 0.55);
      word(g, 'GULP!', 447, 146, ink, 2, t, 1.13);
      g.restore();
    }
    let action = nt < 1.4 ? nt + 0.19 : t - 3.46;
    if (action > 0 && action < 1.6) {
      const u = part(action, 0.08, 1.57);
      g.save();
      g.globalAlpha = 1 - cue(u, 0.55, 1);
      for (const [j, m] of motes.entries()) {
        let x = X + m.x * 808 * k * head * u,
          y = Y + (m.y * 625 * u + 650 * u * u) * k * head;
        local(g, x, y, u * m.a, (1 - 0.67 * u) * size);
        if (j % 3 === 0) burst(g, 0, 0, m.s * 1.25, 5, m.c, m.k, 0.4);
        else box(g, -m.s, -m.s * 0.5, m.s * 2, m.s, 1, m.c);
        g.restore();
      }
      g.restore();
    }
    if (!ctx.care && ((t > 3.46 && t < 4.48) || nt < 1.15)) {
      const a = slam(action, 0, 0.48) * (1 - cue(action, 0.72, 1.02));
      local(
        g,
        left,
        nt < 1.15 ? top : (small ? 0.24 : 0.44) * h,
        -0.18,
        (nt < 1.15 ? sneezeTitle : a) * (small ? 0.6 : 1) * k
      );
      if (nt < 1.15) burst(g, 0, -7, 244, 17, milk, 0.36, 0.57);
      word(g, nt < 1.15 ? 'ACHOO!' : 'BURP!', 510, 174, blue, 2, t, 5);
      g.restore();
    }
    if (t > 4.05 && !ctx.care) {
      g.save();
      g.globalAlpha = 1 - sneezeTitle;
      const s = small ? 0.534 : 1.035;
      marquee(
        g,
        left,
        top,
        s * k * (1 - 0.78 * sneezeTitle),
        -0.07 + 0.009 * ctx.px,
        t,
        life,
        ka * 5 + ctx.hover * 0.7
      );
      g.globalAlpha *= cue(t, 4.4, 4.97);
      if (!small) {
        glint(g, cx - 603 * k, ledge - 101 * k, (0.73 + 0.09 * Math.cos(life * 2.9)) * k, milk);
        if (ctx.fangs < 0.01) glint(g, cx + 77 * k, ledge - 327 * k, 0.86 * k, milk);
        dashes(g, dx + 171 * k, dy - 161 * k, 0.62 * k, pup, 1.4);
      }
      if (ctx.fangs < 0.01) glint(g, dx + (small ? 151 : 300) * k, dy + 8 * k, (small ? 0.59 : 0.92) * k, milk);
      g.restore();
    }
    if (t > 4.72 && !ctx.care) {
      g.save();
      g.globalAlpha = cue(t, 4.75, 5.26) * (1 - sneezeTitle) * (1 - ctx.jacket);
      if (small) {
        local(g, dx, dy, 0, k);
        scrawl(g, 'Boop!', -153, 33, 17, blue, -0.21, 5.8);
        path(g, 'M-158 51Q-120 86 -64 29M-83 29L-62 27L-68 48', null, blue, 3.6);
      } else {
        local(g, dx, dy, 0, k);
        scrawl(g, 'Boop!', 208, 69, 23, blue, 0.19, 5.65);
        path(g, 'M193 96Q128 133 8 36M17 64L6 33L38 34', null, blue, 5);
      }
      g.restore();
      g.restore();
    }
    // A painted counter covers the bottom of the puppet. His paws land
    // just after the edge comes to rest, independently of the links.
    if (t > 3.76) {
      const edge = mix(h + 100, ledge, spring(t, 3.76, 4.69));
      local(g, cx, edge, 0, k);
      const half = w / (2 * k) + 25;
      path(
        g,
        new Path2D(`M${-half} 2 L-700 2 Q-232 -7 33 2 Q397 10 697 -7 L${half} -7 V${h / k + 120} H${-half}Z`),
        blue,
        ink,
        small ? 5 : 7
      );
      path(
        g,
        new Path2D(`M${-half} 14 L-700 14 Q-232 5 33 14 Q397 22 697 5 L${half} 5`),
        null,
        '#77c0ff',
        small ? 3.5 : 4
      );
      g.restore();
      for (const dir of [-1, 1]) {
        const lift = slam(t, dir < 0 ? 4.03 : 4.16, dir < 0 ? 4.74 : 4.94);
        const y =
          edge + ((dir < 0 ? 0 : -5) - 83 * (1 - lift) - 19 * ka - ctx.hover * 13 + 2 * Math.cos(life * 5 + dir)) * k;
        const x = dx + dir * (small ? 111 : 195) * k;
        const s = (small ? 0.47 : 0.81) * k * lift;
        if (s > 0) paw(g, x, y, s, dir * 0.105 + 0.046 * Math.sin(life * 2 + dir));
      }
    }
    if (t < 2.65 || ctx.grain.style.opacity !== '0.72') ctx.grain.style.opacity = String(cue(t, 1.79, 2.6) * 0.72);
    if (t >= 3.8) ctx.deal(X, Y);
  }
  return { length: duration, draw, resize, reset, boop };
}

// The canvas paints the illustration. Real links and buttons above it handle
// touch, mouse, focus, keyboard controls and opening a tape in a new tab.
export function mountDog({ section, origin, mix, events, pauseSource }) {
  const canvas = section.querySelector('canvas');
  const art = canvas.getContext('2d');
  if (!art || !art.roundRect) return null;
  const tape = section.querySelector('.tape'),
    nose = section.querySelector('.nose');
  const controls = new Map([['nose', nose]]);
  const hero = section.querySelector('.sunshine');
  const rentals = [...section.querySelectorAll('.rental')];
  for (const rental of rentals) controls.set(rental.dataset.slug, rental);
  let dealt = false;
  const skip = section.querySelector('.skip');
  const replay = section.querySelector('.replay');
  const reaction = section.querySelector('.quip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = {
    fangs: 0,
    specs: 0,
    slides: 0,
    cap: 0,
    jacket: 0,
    deal(x, y) {
      if (dealt || arrived) return;
      dealt = true;
      // Measure final positions only once, before applying entrance transforms.
      for (const item of rentals.slice(0, 6)) {
        const box = item.getBoundingClientRect();
        item.style.setProperty('--toss-x', Math.round(x - box.x - box.width / 2) + 'px');
        item.style.setProperty('--toss-y', Math.round(y - box.y - box.height / 2) + 'px');
      }
      section.classList.add('dealing');
    },
    grain: section.querySelector('.print'),
    snag: [0.91, 0.04],
    crumbs: [],
    frame: null,
    live: false,
    pointer: false,
    px: 0,
    hover: 0,
    over: '',
    t: 0,
    reduce: motion.matches,
    place(name, x, y, w, h, a) {
      Object.assign(elements[name].style, {
        left: x + 'px',
        top: y + 'px',
        width: w + 'px',
        height: h + 'px',
        transform: 'rotate(' + a + 'rad)',
      });
    },
    flat() {
      art.setTransform(this.d, 0, 0, this.d, 0, 0);
      art.globalAlpha = 1;
      art.lineJoin = art.lineCap = 'round';
      art.textBaseline = 'alphabetic';
      return art;
    },
  };
  const boop = document.createElement('button');
  boop.type = 'button';
  boop.className = 'boop-sign';
  boop.tabIndex = -1;
  boop.setAttribute('aria-label', 'Play with the dog');
  hero.append(boop);
  const scene = makeFetch(ctx);
  let clearPose;
  const game = installCare(hero, nose, events, (open, action, crowned, earned) => {
    if (!open) scene.reset();
    ctx.care = open;
    ctx.careAction = action;
    ctx.careStart = ctx.t;
    ctx.rewardStart = earned ? ctx.t : -10;
    ctx.crowned = crowned;
    boop.hidden = open;
    clearTimeout(clearPose);
    if (action) {
      scene.reset();
      mix.care(action, earned);
      if (ctx.reduce)
        clearPose = setTimeout(() => {
          ctx.careAction = null;
          if (!paused) draw(ctx.t);
        }, 1100);
    }
    lastInput = now();
    scene.resize();
    if (!paused) draw(ctx.t);
  });
  const elements = { nose, boop, fur: game.fur, panel: game.panel };
  let arrived = false,
    paused = false,
    frame = 0,
    start = 0,
    lastInput = 0,
    charge = 0,
    booped = 0,
    recover;
  const now = () => performance.now();
  const gone = () => events.signal.aborted;
  function measure() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const style = getComputedStyle(hero);
    ctx.small = style.getPropertyValue('--stacked').trim() === '1';
    ctx.compact = style.getPropertyValue('--compact').trim() === '1';
    ctx.ledge = hero.offsetHeight;
    ctx.navBottom =
      section.querySelector('.fetch-nav').getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2980000 / (width * height)));
    ctx.w = width;
    ctx.h = height;
    ctx.d = ratio;
    const cw = Math.ceil(width * ratio),
      ch = Math.ceil(height * ratio);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    scene.resize();
    if (!ctx.pointer) {
      ctx.mx = ctx.w * 0.5;
      ctx.my = ctx.h * 0.5;
    }
    if (origin && !ctx.frame) {
      const entry = origin.querySelector('.top .explore i');
      const hit = entry?.getBoundingClientRect();
      if (hit?.width) ctx.snag = [(hit.x + hit.width / 2) / width, (hit.y + hit.height / 2) / height];
    }
  }
  function capture(doc) {
    try {
      Object.assign(ctx, photograph(doc));
    } catch {
      ctx.frame = null;
    }
    ctx.live = false;
    pauseSource();
  }
  function finish(silent = false) {
    const restore = section.querySelector('.skip-bar').contains(document.activeElement);
    arrived = true;
    ctx.live = false;
    ctx.reduce = motion.matches;
    section.classList.add('fetch-ready');
    section.classList.remove('taking', 'dealing');
    section.querySelector('.rack').inert = false;
    pauseSource();
    if (silent) mix.stop();
    if (restore) tape.focus({ preventScroll: true });
  }
  function draw(t) {
    const elapsed = Math.max(0, Math.min(0.06, t - ctx.t));
    ctx.t = t;
    if (ctx.live && t >= 1.73) capture(origin);
    if (!arrived && t >= scene.length) finish();
    const follow = ctx.pointer && arrived && !ctx.reduce;
    const smooth = 1 - Math.exp(-14 * elapsed);
    ctx.px += ((follow ? (2 * ctx.mx) / ctx.w - 1 : 0) - ctx.px) * smooth;
    const target = arrived ? ctx.over : '';
    const damp = ctx.reduce ? 1 : smooth;
    ctx.hover += ((target && target !== 'nose' ? 1 : 0) - ctx.hover) * damp;
    ctx.jacket += ((target === 'within' ? 1 : 0) - ctx.jacket) * damp;
    ctx.fangs += ((target === 'castle-ravenloft' ? 1 : 0) - ctx.fangs) * damp;
    ctx.cap += ((target === 'little-trouble' ? 1 : 0) - ctx.cap) * damp;
    ctx.slides += ((target === 'slyde' ? 1 : 0) - ctx.slides) * damp;
    ctx.specs += ((target === 'lost-and-found' ? 1 : 0) - ctx.specs) * damp;
    scene.draw(t);
  }
  function tick(time) {
    if (gone() || paused || document.hidden) return;
    const t = Math.max(0, (time - start) / 1000);
    // Run the entrance and reactions at display rate. Let the quiet moments
    // idle at 24 frames per second, and stop entirely for reduced motion.
    const fast = !arrived || time - lastInput < 1550;
    if (fast || t - ctx.t >= 0.04) draw(t);
    if (!arrived || !motion.matches) frame = requestAnimationFrame(tick);
  }
  function wake() {
    cancelAnimationFrame(frame);
    if (!paused && !document.hidden && !gone()) {
      start = now() - ctx.t * 1000;
      frame = requestAnimationFrame(tick);
    }
  }
  function skipShow() {
    if (arrived) return;
    if (ctx.live) capture(origin);
    finish(true);
    draw(scene.length + 0.02);
    wake();
  }
  function startShow(live = false) {
    game.close(false);
    scene.reset();
    dealt = false;
    section.scrollTop = 0;
    section.querySelector('.rack').inert = true;
    ctx.jacket = ctx.cap = ctx.slides = ctx.specs = ctx.fangs = 0;
    ctx.reduce = false;
    ctx.live = live;
    ctx.over = '';
    ctx.px = ctx.hover = 0;
    ctx.pointer = false;
    if (live) ctx.frame = null;
    arrived = false;
    section.classList.remove('fetch-ready');
    section.classList.add('taking');
    if (!live) skip.focus({ preventScroll: true });
    draw(0);
    mix.start(0);
    wake();
  }
  // A shared URL opens on the finished poster. Fetch a local view of the real
  // home page only if that visitor specifically requests a replay.
  async function sourceForReplay() {
    if (origin) {
      capture(origin);
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.className = 'for-replay';
    iframe.tabIndex = -1;
    iframe.inert = true;
    iframe.setAttribute('aria-hidden', 'true');
    const ready = new Promise((resolve) => {
      iframe.addEventListener('load', resolve, { once: true });
      events.signal.addEventListener('abort', resolve, { once: true });
      setTimeout(resolve, 3500);
    });
    iframe.src = '/';
    document.body.append(iframe);
    try {
      await ready;
      if (gone()) return;
      const doc = iframe.contentDocument;
      if (!doc?.querySelector('.top')) return;
      const loop = doc.querySelector('.loop');
      if (loop) loop.pause();
      await Promise.race([doc.fonts.ready, new Promise((r) => setTimeout(r, 650))]);
      if (!gone()) capture(doc);
    } finally {
      iframe.remove();
    }
  }
  replay.onclick = async () => {
    if (paused || !arrived || charge) return;
    charge = 1;
    replay.setAttribute('aria-busy', 'true');
    try {
      if (!ctx.frame) await sourceForReplay();
      if (!gone() && !paused) startShow();
    } finally {
      charge = 0;
      replay.removeAttribute('aria-busy');
    }
  };
  skip.onclick = skipShow;
  boop.onclick = nose.onclick = () => {
    if (!arrived || !scene.boop()) return;
    lastInput = now();
    mix.sneeze();
    game.open();
    booped++;
    reaction.textContent = booped % 3 === 0 ? 'Bless you!' : 'Achoo!';
    clearTimeout(recover);
    recover = setTimeout(() => (reaction.textContent = ''), 1150);
    wake();
  };
  for (const [name, el] of controls) {
    const show = () => {
      ctx.over = name;
      if (motion.matches) draw(ctx.t);
      lastInput = now();
    };
    const hide = () => {
      if (ctx.over === name) ctx.over = '';
      if (motion.matches) draw(ctx.t);
      lastInput = now();
    };
    el.addEventListener('pointerenter', show, events);
    el.addEventListener('pointerleave', hide, events);
    el.addEventListener('focusin', show, events);
    el.addEventListener('focusout', hide, events);
  }
  section.addEventListener(
    'pointermove',
    (e) => {
      if (motion.matches || !arrived || e.pointerType === 'touch') return;
      ctx.pointer = true;
      ctx.mx = e.clientX;
      ctx.my = e.clientY + section.scrollTop;
      lastInput = now();
    },
    events
  );
  section.addEventListener(
    'pointerleave',
    () => {
      ctx.pointer = false;
      lastInput = now();
    },
    events
  );
  motion.addEventListener(
    'change',
    () => {
      ctx.reduce = motion.matches;
      ctx.careAction = null;
      ctx.pointer = false;
      ctx.over = '';
      ctx.px = ctx.hover = 0;
      scene.reset();
      if (!arrived && ctx.reduce) skipShow();
      draw(ctx.t);
      wake();
    },
    events
  );
  const observer = new ResizeObserver(() => {
    measure();
    if (!paused) draw(ctx.t);
  });
  observer.observe(section);
  observer.observe(hero);
  events.signal.addEventListener('abort', () => {
    observer.disconnect();
    clearTimeout(clearPose);
    clearTimeout(recover);
    cancelAnimationFrame(frame);
    ctx.frame = null;
  });
  section.classList.add('illustrated');
  measure();
  return {
    begin(perform) {
      if (perform && !motion.matches) startShow(true);
      else {
        finish(true);
        draw(scene.length + 0.2);
        wake();
      }
    },
    get playing() {
      return !arrived;
    },
    get time() {
      return ctx.t;
    },
    closeCare: game.close,
    pause(value) {
      paused = value;
      if (paused) {
        mix.stop();
        cancelAnimationFrame(frame);
      } else {
        measure();
        draw(ctx.t);
        if (!arrived) mix.start(ctx.t);
        wake();
      }
    },
    skip: skipShow,
  };
}

// The print at the end of a story doubles as a tiny loop. Leave it still
// unless that part of the page is in view.
export function mountCameo(canvas, slug) {
  const g = canvas?.getContext('2d');
  if (!g) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cast = {
    fangs: slug === 'castle-ravenloft' ? 1 : 0,
    specs: slug === 'lost-and-found' ? 1 : 0,
    slides: slug === 'slyde' ? 1 : 0,
    cap: slug === 'little-trouble' ? 1 : 0,
    jacket: slug === 'within' ? 1 : 0,
  };
  let raf,
    last = -100,
    active = false;
  function draw(time) {
    if (time - last > 50) {
      last = time;
      const t = motion.matches ? 0.5 : time * 0.001;
      g.clearRect(0, 0, 650, 468);
      g.lineJoin = g.lineCap = 'round';
      local(g, 330, 277 - 67 * cast.jacket + Math.cos(t * 3) * 5, 0.14 + 0.05 * Math.sin(3 * t), cast.jacket ? 0.49 : 0.71);
      paintDog(g, t, {
        ...cast,
        wag: 0.3,
        nap: clamp(1 - Math.abs((t % 3.9) - 2.2) * 11),
        pant: 1,
        shock: 0,
        closed: 0,
        lookX: 0.95,
        lookY: -0.45,
        nose: 1,
        tilt: 0.06,
        chew: 0,
      });
      g.restore();
      dashes(g, 546, 120, 0.7, pup, 1.3);
      glint(g, 71, 283, 0.72, blue);
    }
    if (!motion.matches && active) raf = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last = -100;
    if (active) draw(performance.now());
  }
  const observer = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting;
    sync();
  });
  observer.observe(canvas);
  motion.addEventListener('change', sync);
  return () => {
    observer.disconnect();
    motion.removeEventListener('change', sync);
    cancelAnimationFrame(raf);
  };
}
