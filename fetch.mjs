// Fetch! A hand-drawn title sequence for Creative Explorations.
// All animation is in seconds. Positions are measured in poster coordinates.

const tau = Math.PI * 2;
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x));
const mix = (a, b, v) => a + (b - a) * v;
const part = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const cue = (t, a, b) => smooth(part(t, a, b));
const out = (t, a, b) => 1 - (1 - part(t, a, b)) ** 3;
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
function path(g, d, fill, stroke, line = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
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
function label(g, str, x, y, size, color, align = 'left', max = 10000) {
  mark(g, str, x, y, `500 ${size}px "Geist Mono",monospace`, color, align, max);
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
function grain(size = 256, strength = 0.13, seed = 2026, rough = false) {
  const r = rand(seed);
  return sheet(size, size, (c, w, h) => {
    const p = c.createImageData(w, h),
      d = p.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = r() > 0.51 ? 247 : 10;
      d[i] = l;
      d[i + 1] = l;
      d[i + 2] = l;
      d[i + 3] = 255 * r() * strength;
    }
    c.putImageData(p, 0, 0);
    if (rough) {
      for (let i = 0; i < 700; i++) {
        let x = r(0, w),
          y = r(0, h),
          q = r(0, tau);
        line(
          c,
          [x, y, x + Math.cos(q) * r(1, 12), y + Math.sin(q) * r(1, 10)],
          r() > 0.52 ? '#15100c28' : '#fff3d73d',
          r(0.25, 1.1)
        );
      }
    }
  });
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
    if (n.matches('.explore i'))
      burst(g, r.x + r.width / 2, r.y + r.height / 2, r.width * 0.51, 8, ink, -0.14, 0.36);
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
  const crumbs = metrics.length
    ? metrics
    : Array.from(doc.querySelectorAll('.top nav a')).map((a) => a.textContent);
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
const cuts = {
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
};
for (const name in cuts) cuts[name] = new Path2D(cuts[name]);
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
function videoLabel(ctx) {
  const r = rand(668);
  const name = ctx.project.title.toUpperCase();
  const play = Boolean(ctx.project.game);
  return sheet(1360, 780, (g, w, h) => {
    g.scale(2, 2);
    g.lineJoin = 'round';
    box(g, 9, 18, 655, 351, 22, ink, ink, 8);
    box(g, 15, 10, 653, 336, 15, '#363235', ink, 6);
    box(g, 10, 6, 651, 328, 14, ink, '#161319', 6);
    box(g, 28, 16, 619, 302, 8, '#302b2c', '#48403c', 2);
    for (let i = 0; i < 105; i++) {
      const x = i * 5.7 + 44;
      line(g, [x, 22, x, 309], i % 2 ? '#252226' : '#100e14', 2);
    }
    for (const x of [93, 581]) {
      box(g, x - 63, 86, 126, 168, 14, '#101013', '#494548', 4);
      oval(g, x, 169, 56, 56, '#f7f3d2', '#ffa95a', 3);
      for (let i = 0; i < 12; i++) {
        const a = (tau * i) / 12;
        line(
          g,
          [x + Math.cos(a) * 10, 169 + Math.sin(a) * 10, x + Math.cos(a + 0.1) * 46, 169 + Math.sin(a + 0.1) * 46],
          ink,
          9
        );
      }
      oval(g, x, 169, 23, 23, ink);
    }
    local(g, 336, 154, -0.016);
    box(g, -227, -132, 454, 267, 7, milk, ink, 4);
    box(g, -214, -119, 428, 191, 0, blue);
    if (ctx.image) cover(g, ctx.image, -214, -119, 428, 191, 1.065);
    local(g, 0, -20, 0.014);
    const bw = play ? 217 : 166;
    box(g, -bw / 2, -33, bw, 65, 32, ink, ink, 4);
    box(g, -bw / 2 - 3, -38, bw, 65, 32, banana, ink, 4);
    poly(g, [-bw / 2 + 19, -21, -bw / 2 + 42, -6, -bw / 2 + 19, 10], ink);
    mark(
      g,
      play ? 'PLAY GAME' : 'OPEN',
      14,
      6,
      '900 31px Impact,"Arial Black",system-ui,sans-serif',
      ink,
      'center',
      bw - 68
    );
    g.restore();
    mark(g, name, 0, 119, '900 44px Impact,"Arial Black",system-ui,sans-serif', ink, 'center', 405);
    g.restore();
    for (const x of [31, 640])
      for (const y of [30, 306]) {
        oval(g, x, y, 6, 6, '#675c4f');
        line(g, [x - 3, y - 3, x + 3, y + 3], ink, 2);
      }
    line(g, [32, 323, 621, 323], '#696763', 2);
    box(g, 77, 306, 515, 35, 2, '#45423e', ink, 3);
    box(g, 81, 309, 501, 24, 2, '#fcf1ce');
    label(
      g,
      (play && ctx.project.download
        ? 'BROWSER GAME   •   ' + ctx.project.download
        : 'JR HOME VIDEO   •   ' + String(ctx.index + 1).padStart(3, '0')) +
        '   •   ' +
        ctx.project.year,
      332,
      327,
      16,
      ink,
      'center',
      488
    );
    for (let i = 0; i < 2000; i++) {
      g.fillStyle = r() > 0.5 ? '#fffccb16' : '#231d3133';
      g.fillRect(r(9, 655), r(20, 337), r(0.5, 2), r(0.2, 2.7));
    }
  });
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
  // Ears, a brushed tail of hair and a heavy collar.
  local(g, -177, -157, -0.42 + 0.26 * Math.sin(5.2 * t) + tilt);
  path(
    g,
    'M34 -65 Q-52 -155 -107 -62 C-187 25 -233 135 -181 185 C-123 242 -90 148 -56 97 Q-7 35 34 22 Z',
    ink,
    ink,
    8
  );
  path(g, 'M-106 -38 Q-152 -5 -182 76 M-63 -68 Q-88 -63 -98 -52', null, '#514247', 10);
  g.restore();
  local(g, 146, -197, -0.26 - 0.24 * Math.sin(t * 5.2) + tilt);
  path(g, 'M-46 -32 Q50 -111 149 0 C242 85 195 190 138 166 Q104 147 69 109 Q31 57 -36 21 Z', ink, ink, 9);
  path(g, 'M79 -18 Q127 -8 154 50', null, '#534047', 13);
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
  local(g, 0, 0, 0, 1 + 0.105 * chew, 1 - 0.086 * chew);
  path(g, facePath, pup, ink, 10);
  path(g, 'M-211 76 Q-124 245 114 207 Q197 196 244 104 Q207 246 41 255 Q-169 276 -211 76 Z', blush);
  path(
    g,
    'M-127 -249 C-85 -308 -94 -340 -23 -296 L-23 -346 Q31 -319 43 -284 Q78 -326 106 -317 L93 -271',
    pup,
    ink,
    9
  );
  path(g, 'M-180 -81 Q-199 -222 -86 -231 Q3 -250 3 -141 Q7 -21 -108 -25 Z', ink);
  const tx = clamp(lookX, -1, 1),
    ty = clamp(lookY, -1, 1);
  eye(g, -116, -121, 71, 94, -0.13, tx + 0.07, ty, nap, shock);
  eye(g, 16, -128, 76, 97, 0.13, tx - 0.16, ty, nap, shock);
  path(
    g,
    `M-179 -234 Q-150 ${-278 - 14 * shock} -99 -246 M-2 -246 Q70 ${-270 - 16 * shock} 96 -209`,
    null,
    ink,
    14
  );
  // A hinged mouth. The tongue and the tape leave from the same point.
  local(g, -26, 93, -0.09, 1, 0.1 + 0.9 * (1 - closed));
  path(g, 'M-158 -19 Q-123 5 -13 -20 Q82 -20 136 -43 L143 -50 Q126 145 7 147 Q-97 157 -158 -19 Z', ink, ink, 10);
  path(g, 'M-87 81 Q-45 44 -12 76 Q36 44 63 64 L78 99 Q37 155 -37 127 Z', '#a23749');
  for (const [x, y, a] of [
    [-121, -7, -0.08],
    [-86, -3, 0.06],
    [78, -17, -0.18],
    [108, -26, 0.22],
  ]) {
    local(g, x, y, a);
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
export function makeFetch(ctx) {
  let tape = videoLabel(ctx);
  let nudge = -10,
    swap = -10,
    direction = 1;
  const texture = grain(384, 0.14, 112, true);
  ctx.grain.style.backgroundImage = 'url(' + texture.toDataURL() + ')';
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
  function setTape(dir = 0) {
    tape = videoLabel(ctx);
    if (dir) {
      swap = ctx.t;
      direction = dir;
    }
  }
  function reset() {
    nudge = swap = -10;
  }
  function resize() {
    const { w, h, small } = ctx;
    const k = small ? Math.min(w / 420, h / 830) : Math.min(w / 1440, h / 880);
    const cx = w / 2,
      cy = h / 2;
    layout = {
      cx,
      cy,
      k,
      dx: cx + (small ? 37 : 347) * k,
      dy: cy + (small ? 50 : 46) * k,
      head: small ? 0.55 : 1.01,
      cxTape: cx - (small ? 12 : 265) * k,
      cyTape: cy + (small ? 254 : 194) * k,
      tapeSize: small ? 0.505 : 0.88,
      left: cx - (small ? 5 : 337) * k,
      top: cy - (small ? 239 : 174) * k,
    };
    for (const key of ['dy', 'cyTape', 'top']) layout[key] += ctx.extraTop / ctx.unit;
    const { dx, dy, head, cxTape, cyTape, tapeSize } = layout;
    ctx.place(
      'project',
      cxTape - 330 * k * tapeSize,
      cyTape - 167 * k * tapeSize,
      660 * k * tapeSize,
      335 * k * tapeSize,
      -0.137
    );
    ctx.place('nose', dx - 155 * k * head, dy - 74 * k * head, 187 * k * head, 139 * k * head, 0.09);
  }
  function draw(t) {
    const { w, h, small } = ctx,
      g = ctx.flat(),
      { cx, cy, k, dx, dy, head, cxTape, cyTape, tapeSize, left, top } = layout;
    const life = ctx.reduce ? 0 : t;
    const nt = ctx.reduce ? 10 : t - nudge;
    const flipTime = ctx.reduce ? 1 : part(t - swap, 0, 0.54);
    const turn = Math.sin(flipTime * Math.PI);
    const sneezeTitle = cue(nt, 0.02, 0.2) * (1 - cue(nt, 0.8, 1.08));
    const sneeze = ctx.reduce ? 0 : cue(nt, 0, 0.22) * (1 - cue(nt, 0.27, 0.55));
    const ka = cue(nt, 0.21, 0.31) * (1 - cue(nt, 0.3, 0.67));
    const tongue = cue(t, 1.18, 1.53) * (1 - cue(t, 1.87, 2.58));
    const take = cue(t, 1.73, 2.79),
      bite = cue(t, 2.32, 2.66) * (1 - cue(t, 3.1, 3.8));
    const burp = cue(t, 3.44, 3.77) * (1 - cue(t, 3.81, 4.27));
    const excited = spring(t, 3.54, 4.48);
    const impact = cue(t, 1.41, 1.49) * (1 - cue(t, 1.49, 1.85));
    const chew = bite * (0.27 + 0.73 * Math.abs(Math.sin(11 * t))) + 0.5 * sneeze;
    const leap = (1 - spring(t, 0.13, 1.42)) * (h * 0.62 + 410 * k * head);
    const headX = dx + (small ? 6 : -38) * k * (1 - excited) + Math.sin(life * 2.21) * 4 * k;
    const headY =
      dy +
      leap +
      ((small ? -4 : 18) * (1 - excited) -
        impact * 13 +
        Math.cos(life * 5.02) * 7 +
        chew * 14 -
        burp * 46 -
        44 * sneeze +
        ka * 57) *
        head *
        k;
    const tilt = 0.075 * Math.cos(life * 1.82) + 0.061 * ctx.px + 0.11 * (1 - excited) - 0.23 * impact + 0.27 * ka;
    const size = k * head * (1 + 0.082 * burp + 0.027 * chew);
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
      const lookX = ctx.pointer ? (ctx.mx - headX) / size / 245 : -0.72 + tongue * 1.16 + 0.12 * Math.cos(t * 3);
      const lookY = ctx.pointer ? (ctx.my - headY) / size / 214 : 0.38 - tongue * 1.31 + 0.1 * Math.sin(t * 2);
      const nap = Math.max(chew, burp, ka, 1 - cue(Math.abs(((life + 1.6) % 3.6) - 1.8), 0.02, 0.115));
      const nose =
        1 +
        0.17 * (ctx.over === 'nose' ? 1 : 0) +
        Math.sin(t * 19) * 0.085 * cue(t, 0.45, 0.68) * (1 - cue(t, 1.05, 1.25)) +
        0.28 * sneeze;
      local(g, headX, headY, tilt, size);
      paintDog(g, life, {
        wag: burp,
        nap,
        pant: cue(t, 4.02, 4.6),
        shock: impact + burp,
        closed: chew,
        lookX,
        lookY,
        nose,
        tilt,
        chew,
      });
      g.restore();
      if (tongue > 0) {
        const tx = mix(X, snagX, tongue),
          ty = mix(Y, snagY, tongue);
        const width = (small ? 32 : 66) * k;
        const d = `M${X} ${Y} C${X - 270 * k * head * tongue} ${Y - 18 * head} ${tx - 42 * k} ${ty + 152 * k * head * tongue} ${tx} ${ty}`;
        path(g, d, null, ink, width + 13 * head);
        path(g, d, null, gum, width);
        path(g, d, null, '#c84668', 5 * head);
        oval(g, tx, ty, width * 0.73, width * 0.6, gum, ink, 4 * head);
        if (impact > 0)
          for (let i = 0; i < 11; i++) {
            let a = (i * tau) / 11,
              xx = Math.cos(a) * impact,
              yy = Math.sin(a) * impact;
            line(
              g,
              [tx + xx * width, ty + yy * width, tx + xx * width * 1.65, ty + yy * width * 1.65],
              pup,
              8 * head
            );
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
      local(g, left, top + 62 * k, -0.14, a * (small ? 0.53 : 1) * k);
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
    if ((t > 3.46 && t < 4.48) || nt < 1.15) {
      const a = slam(action, 0, 0.48) * (1 - cue(action, 0.72, 1.02));
      local(
        g,
        left,
        top + (nt < 1.15 ? -47 : 59) * k,
        -0.18,
        (nt < 1.15 ? sneezeTitle : a) * (small ? 0.6 : 1) * k
      );
      if (nt < 1.15) burst(g, 0, -7, 244, 17, milk, 0.36, 0.57);
      word(g, nt < 1.15 ? 'ACHOO!' : 'BURP!', 510, 174, blue, 2, t, 5);
      g.restore();
    }
    if (t > 4.08) {
      const scale = small ? 0.54 : 1;
      local(g, left, top, -0.078 + 0.019 * ctx.px, scale * k * (1 - 0.92 * sneezeTitle));
      g.globalAlpha *= 1 - sneezeTitle;
      for (const [offset, col] of [
        [7, milk],
        [0, ink],
      ]) {
        local(g, (small ? -49 : -33) + offset, offset - 94);
        word(g, 'CREATIVE', small ? 588 : 552, 160, col, t - 4.08, t, (ka + ctx.hover * 0.3) * 5);
        g.restore();
        local(g, offset, offset + 70);
        word(g, 'EXPLORATIONS', small ? 705 : 622, 139, col, t - 4.29, t, (ka + ctx.hover * 0.37) * 5);
        g.restore();
      }
      burst(g, small ? 303 : 298, -125, 55 * slam(t, 4.79, 5.35), 8, blue, life * 0.41, 0.35);
      g.restore();
    }
    if (t > 3.68) {
      const u = clamp((t - 3.68) / 0.935);
      const spin = cue(t, 3.68, 4.62);
      const bounce =
        Math.abs(Math.sin((t - 4.615) * 12)) * Math.exp(-6 * Math.max(0, t - 4.615)) * (t >= 4.615 ? 1 : 0);
      const flip = part(nt, 0.25, 1.07);
      const z = (0.045 + 0.955 * out(t, 3.68, 4.62)) * tapeSize * k * (1 + 0.069 * ctx.hover) * (1 - 0.17 * turn);
      const x =
        mix(X, cxTape, out(t, 3.68, 4.62)) +
        k * Math.sin(flip * Math.PI) * 48 -
        direction * (1 - out(flipTime, 0, 1)) * k * 440 * head;
      const y =
        mix(Y, cyTape, u) -
        Math.sin(Math.PI * u) * 186 * k * head -
        78 * bounce * k -
        ctx.hover * 20 * k -
        Math.sin(flip * Math.PI) * 73 * k * head -
        145 * turn * k * head;
      const angle =
        -0.138 +
        (1 - spin) * 6.1 +
        ctx.hover * 0.086 +
        Math.sin(life * 2.04) * 0.013 +
        flip * tau +
        turn * direction * 0.48;
      local(g, x, y, angle, z);
      g.globalAlpha *= cue(flipTime, 0, 0.15);
      box(g, -304, -147 + 12 * ctx.hover, 637, 342, 22, pup);
      g.drawImage(tape, -340, -185, 680, 390);
      if (u > 0.98) {
        for (const [d, y, v] of [
          [266, -149, 29],
          [247, -149, 66],
          [-245, -147, 34],
        ]) {
          const len = v + 7 * Math.cos(life * 4 + d);
          line(g, [d, y, d + 1, y + len], '#a7e7f5', 11);
          oval(g, d, y + len, 7, 9, '#a7e7f5');
        }
      }
      g.restore();
    }
    if (t > 4.9) {
      g.save();
      g.globalAlpha = cue(t, 4.92, 5.36) * (1 - sneezeTitle);
      local(g, headX - size * 255, headY - size * 79, -0.16, size);
      const arrow = 'M-12 4 C-43 26 -14 67 58 72 M34 55 L63 72 L39 82';
      path(g, arrow, null, milk, 12);
      path(g, arrow, null, blue, 5.2);
      g.font = 'bold 39px "Bradley Hand","Comic Sans MS",cursive';
      g.textAlign = 'center';
      g.lineWidth = 9;
      g.strokeStyle = milk;
      g.strokeText('Boop!', 4, -11);
      g.fillStyle = blue;
      g.fillText('Boop!', 4, -11);
      g.restore();
      g.restore();
    }
    if (t < 2.65 || ctx.grain.style.opacity !== '0.72') ctx.grain.style.opacity = String(cue(t, 1.79, 2.6) * 0.72);
  }
  return { length: duration, draw, resize, reset, boop, setTape };
}

// The canvas paints the illustration. Real links and buttons above it handle
// touch, mouse, focus, keyboard controls and opening a tape in a new tab.
export function mountDog({ section, project, image, index, origin, mix, events, pauseSource }) {
  const canvas = section.querySelector('canvas');
  const art = canvas.getContext('2d');
  if (!art || !art.roundRect) return null;
  const tape = section.querySelector('.tape'),
    nose = section.querySelector('.nose');
  const controls = { project: tape, nose };
  const skip = section.querySelector('.skip');
  const replay = section.querySelector('.replay');
  const reaction = section.querySelector('.quip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const multi = section.querySelector('.navigator');
  const ctx = {
    project,
    index,
    image,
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
      const s = this.unit;
      Object.assign(controls[name].style, {
        left: x * s + 'px',
        top: y * s + 'px',
        width: w * s + 'px',
        height: h * s + 'px',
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
  const scene = makeFetch(ctx);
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
    const width = section.clientWidth,
      height = section.clientHeight;
    if (!width || !height) return;
    const small = (ctx.small = width / height < 0.9);
    const bottom = multi ? Math.min(70, height * 0.105) : 0;
    const reserved = small ? Math.max(0, 68 - height * 0.078) : 0;
    const wh = height - bottom - reserved;
    const unit = (ctx.unit = small ? Math.min(width / 420, wh / 820) : Math.min(width / 1440, wh / 870));
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2460000 / (width * height)));
    ctx.w = width / unit;
    ctx.h = wh / unit;
    ctx.d = unit * ratio;
    ctx.extraTop = reserved;
    const cw = Math.ceil(width * ratio),
      ch = Math.ceil(height * ratio);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    scene.resize();
    ctx.h = height / unit;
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
    section.classList.remove('taking');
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
    ctx.hover += ((ctx.over === 'project' && !ctx.reduce ? 1 : 0) - ctx.hover) * smooth;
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
    scene.reset();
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
  nose.onclick = () => {
    if (!arrived || !scene.boop()) return;
    lastInput = now();
    mix.sneeze();
    booped++;
    reaction.textContent = booped % 3 === 0 ? 'Bless you!' : 'Achoo!';
    clearTimeout(recover);
    recover = setTimeout(() => (reaction.textContent = ''), 1150);
    wake();
  };
  for (const [name, el] of Object.entries(controls)) {
    el.onpointerenter = el.onfocus = () => {
      ctx.over = name;
      lastInput = now();
    };
    el.onpointerleave = el.onblur = () => {
      if (ctx.over === name) ctx.over = '';
      lastInput = now();
    };
  }
  section.addEventListener(
    'pointermove',
    (e) => {
      if (motion.matches || !arrived || e.pointerType === 'touch') return;
      ctx.pointer = true;
      ctx.mx = e.clientX / ctx.unit;
      ctx.my = e.clientY / ctx.unit;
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
  events.signal.addEventListener('abort', () => {
    observer.disconnect();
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
    setTape(project, image, index, dir) {
      Object.assign(ctx, { project, image, index });
      scene.setTape(dir);
      lastInput = now();
      draw(ctx.t);
    },
    get playing() {
      return !arrived;
    },
    get time() {
      return ctx.t;
    },
    pause(value) {
      paused = value;
      if (paused) {
        mix.stop();
        cancelAnimationFrame(frame);
      } else {
        if (!arrived) mix.start(ctx.t);
        wake();
      }
    },
    skip: skipShow,
  };
}
