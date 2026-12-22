/* The picture on the laptop screen, and where it sits. The 3D screen texture (flat/objects/laptop.js)
   and the page (Desktop.js) both paint with these functions, which is why the swap between them
   cannot be seen. No three.js in here. */
import { projects } from '../portfolioData';
import { LOGOS } from '../shared';

const INK = '#0b0a0d', BONE = '#f1e9dc', RED = '#f2362b', DEEP = '#7c1511', DARK = '#3d0f0d';
export const ASPECT = 0.74 / 0.46;
export const SHELF = 60;
const UNIT = 1184; // the wide screen is drawn 1184 units across

export const screenFonts = () => {
  const s = getComputedStyle(document.querySelector('.site') || document.body), f = (v, d) => s.getPropertyValue(v).trim() || d;
  return { display: f('--font-display', 'Impact'), sans: f('--font-sans', 'sans-serif') };
};

/* Where the laptop screen should land in a window of w by h. Small windows get the full layer instead. */
export function fit(w, h) {
  const top = 72, bottom = Math.min(92, Math.max(24, (h - 600) * 0.3));
  const height = Math.min(h - top - bottom, (w - 48) / ASPECT), width = height * ASPECT;
  const compact = w / h < 0.8 || w <= 760 || height < 480;
  return { compact, width, height, left: (w - width) / 2, top: top + (h - top - bottom - height) / 2 };
}
/* The full layer starts under the site's own bar, which is taller when it is not in its phone form. */
export const layerTop = (w, h) => (w / h <= 0.8 || w <= 760 ? 48 : 72);

const label = (name) => { const [a, ...b] = name.split(' '); return name.length > 10 ? [a, b.join(' ')] : [name]; };

export function layout(W, H, compact) {
  const icons = (cols, x, y, dx, dy, tile, text) => projects.map((p, i) => ({
    id: p.id, name: p.name, lines: label(p.name), tile, text, turn: [-0.045, 0.03, -0.02, 0.05, -0.035, 0.025, -0.03, 0.045, -0.015][i % 9],
    x: x + (i % cols) * dx, y: y + Math.floor(i / cols) * dy, w: dx,
  }));
  if (!compact) {
    const u = W / UNIT;
    return { u, W, H, title: { x: 46 * u, y: 134 * u, size: 112 * u }, sun: { x: 846 * u, y: 322 * u, r: 238 * u }, city: { u, char: 688 * u, bridge: 1010 * u },
      icons: icons(3, 28 * u, 174 * u, 146 * u, 154 * u, 84 * u, Math.max(18 * u, 14)) };
  }
  const room = H - SHELF - 6;
  if (W / H > 1.15) {
    const dy = (room - 62) / 2, tile = Math.min(64, dy - 44);
    return { u: 0.5, W, H, title: { x: 20, y: 50, size: 44 }, sun: { x: W * 0.81, y: H * 0.38, r: H * 0.31 }, city: { u: 0.5, char: W * 0.7, bridge: W * 0.9, lift: SHELF - 14 },
      icons: icons(5, 8, 66, (W * 0.62) / 5, dy, tile, 13) };
  }
  const s = Math.min(1.25, room / 660), u = 0.55 * s, dx = (W - 20) / 3;
  return { u, W, H, title: { x: 20, y: 268 * s, size: 62 * s }, sun: { x: W * 0.64, y: 132 * s, r: Math.min(116 * s, W * 0.33) }, city: { u: u * 1.1, char: W * 0.2, bridge: W * 0.68, lift: SHELF - 14 },
    icons: icons(3, 10, 292 * s, dx, 124 * s, 70 * s, Math.max(14, 14 * s)) };
}

/* Round dots on a turned grid. size(x, y) is 0 to 1. */
function dots(c, x0, y0, x1, y1, cell, color, size) {
  c.fillStyle = color; c.beginPath();
  const step = cell / 2;
  for (let j = 0, y = y0; y <= y1; y += step, j++) for (let x = x0 + (j % 2) * step; x <= x1; x += cell) {
    const r = size(x, y) * cell * 0.72; if (r > 0.25) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
  }
  c.fill();
}

function city(c, W, H, { u, char, bridge }) {
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const row = (color, low, high, w0, w1, windows) => {
    for (let x = -10 * u; x < W; ) {
      const w = (w0 + rnd() * w1) * u, h = (low + rnd() * high) * u, y = H - h;
      c.fillStyle = color; c.fillRect(x, y, w + 1, h);
      const top = rnd();
      if (top < 0.45) { c.fillRect(x + w * 0.25, y - 15 * u, 17 * u, 15 * u); c.fillRect(x + w * 0.25 - 2 * u, y - 17 * u, 21 * u, 4 * u); } // water tank
      else if (top < 0.65) c.fillRect(x + w * 0.6, y - 30 * u, 2.5 * u, 30 * u);
      if (windows) for (let i = 0; i < 7; i++) if (rnd() > 0.45) { c.fillStyle = rnd() > 0.35 ? BONE : RED; c.fillRect(x + (0.15 + 0.7 * rnd()) * w, y + (10 + rnd() * (h / u - 90)) * u, 5 * u, 7 * u); }
      x += w + (rnd() > 0.7 ? 12 * u * rnd() : 0);
    }
  };
  row(DARK, 150, 95, 46, 50, false);
  // The cable bridge.
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 2 * u;
  [-88, 88].forEach((o) => {
    const x = bridge + o * u, y = H - 292 * u;
    c.beginPath(); c.moveTo(x - 9 * u, H); c.lineTo(x - 2.5 * u, y); c.lineTo(x + 2.5 * u, y); c.lineTo(x + 9 * u, H); c.fill();
    c.beginPath(); for (let i = 1; i < 10; i++) [-1, 1].forEach((d) => { c.moveTo(x, y + i * 9 * u); c.lineTo(x + d * i * 10.5 * u, H - 128 * u); }); c.stroke();
  });
  c.fillRect(bridge - 200 * u, H - 130 * u, 400 * u, 9 * u);
  row(INK, 78, 48, 44, 56, true);
  // Charminar.
  const R = (x, y, w, h) => c.fillRect(char + x * u, H - (y + h) * u, w * u, h * u);
  c.fillStyle = INK; R(-46, 0, 92, 178); R(-50, 176, 100, 6); R(-42, 182, 84, 18); R(-49, 200, 98, 5);
  [-54, 42].forEach((x) => { R(x, 0, 12, 252); [150, 200, 226, 248].forEach((y) => R(x - 3, y, 18, 4)); c.beginPath(); c.ellipse(char + (x + 6) * u, H - 262 * u, 7 * u, 11 * u, 0, 0, 7); c.fill(); R(x + 5, 268, 2, 16); });
  [-27, 17].forEach((x) => { R(x, 200, 10, 36); c.beginPath(); c.ellipse(char + (x + 5) * u, H - 240 * u, 6 * u, 9 * u, 0, 0, 7); c.fill(); });
  c.fillStyle = BONE; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(char + (-30 + i * 15) * u, H - 190 * u, 3.6 * u, Math.PI, 0); c.fill(); c.fillRect(char + (-33.6 + i * 15) * u, H - 190 * u, 7.2 * u, 5 * u); }
}

const day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata' });
export const timeNow = () => clock.format(new Date());

/* Everything behind the project stickers. */
export function paintWall(c, L, f) {
  const { W, H, sun } = L, cell = 11 * Math.max(0.8, L.u);
  c.fillStyle = INK; c.fillRect(0, 0, W, H);
  dots(c, 0, H * 0.3, W, H, cell, DEEP, (x, y) => ((y / H - 0.3) / 0.7) * 0.86);
  c.fillStyle = RED; c.beginPath(); c.arc(sun.x, sun.y, sun.r, 0, 7); c.fill();
  c.save(); c.clip();
  dots(c, sun.x - sun.r, sun.y, sun.x + sun.r, sun.y + sun.r, cell, DEEP, (x, y) => Math.max(0, (y - sun.y) / sun.r - 0.36) * 1.15);
  c.restore();
  const ground = H - (L.city.lift || 0); c.fillStyle = INK; c.fillRect(0, ground - 1, W, H - ground + 1); city(c, W, ground, L.city);
  c.textAlign = 'center'; c.fillStyle = INK;
  c.font = `400 ${sun.r * 0.8}px ${f.display}`; c.fillText(timeNow().slice(0, 5), sun.x, sun.y + sun.r * 0.27);
  const small = Math.max(13, sun.r * 0.098); c.font = `700 ${small}px ${f.sans}`;
  const line = sun.y - Math.max(sun.r * 0.62 - small * 1.3, sun.r * 0.42 + small * 0.55);
  c.fillText('Hyderabad', sun.x, line - small * 1.3); c.fillText(day.format(new Date()), sun.x, line);
  c.textAlign = 'left'; c.fillStyle = BONE; c.font = `400 ${L.title.size}px ${f.display}`; c.fillText('PROJECTS', L.title.x, L.title.y);
}

/* One project, printed as a die-cut sticker. */
export function paintIcon(c, i, f, img) {
  const t = i.tile, e = t * 0.075, r = t * 0.24, cx = i.x + i.w / 2;
  c.save(); c.translate(cx, i.y + t / 2); c.rotate(i.turn);
  const plate = (g, rad, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(-t / 2 - g, -t / 2 - g, t + g * 2, t + g * 2, rad); c.fill(); };
  plate(e, r + e, BONE); plate(0, r, '#101114');
  if (img) { c.clip(); c.drawImage(img, -t / 2, -t / 2, t, t); }
  c.restore();
  c.textAlign = 'center'; c.fillStyle = BONE; c.font = `600 ${i.text}px ${f.sans}`;
  c.strokeStyle = INK; c.lineWidth = i.text * 0.32; c.lineJoin = 'round';
  i.lines.forEach((l, n) => { const y = i.y + t + i.text * (1.5 + n * 1.08); c.strokeText(l, cx, y); c.fillText(l, cx, y); });
  c.textAlign = 'left';
}

export function paintScreen(c, W, H, f, art = {}, k = 1) {
  c.save(); c.scale(W / (UNIT * k), W / (UNIT * k));
  const L = layout(UNIT * k, UNIT * k / ASPECT, false);
  paintWall(c, L, f); L.icons.forEach((i) => paintIcon(c, i, f, art[i.id]));
  c.restore();
}

let art = null;
export function loadLogos() {
  art ||= Promise.all(projects.filter((p) => LOGOS[p.id]).map((p) => new Promise((done) => {
    const img = new Image(); img.onload = () => done([p.id, img]); img.onerror = () => done([p.id, null]); img.src = LOGOS[p.id].src;
  }))).then(Object.fromEntries);
  return art;
}
