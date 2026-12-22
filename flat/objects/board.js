/* The skateboard. In the room it sits on its side with the stickers showing. Focus it and it drops onto its
   wheels, and the visitor's finger does the riding: flick for tricks, drag to roll, hold for a manual.

   Rig: nose at +x, a regular rider standing behind the board and facing the camera, so +z is the toe side.
   place + yaw (y) + pitch (z) + roll (x), in that order, then an inner half turn that remembers which end
   leads after a shove-it. A kickflip lifts the toe side towards the rider: negative roll. A backside
   shove-it scoops the tail behind the rider: negative yaw. */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { socials, profile } from '../../components/portfolioData';
import { tone, noise, thud, click } from '../sound';
import { THREE, INK, BONE, RED, ink, line, put, box, cyl, slab, lathe, sign, draw, soften, bake, shadow, seeded, damp, clamp, ease } from '../kit';

const AT = [-2.83, 2.05], FLOOR = 0.018, TURN = -0.27; // place on the floor, top of the ply sheet, resting angle
const HALF = 0.48, WIDE = 0.125, THICK = 0.02, RIDE = 0.12, AXLE = [0.235, -0.084], WHEEL = 0.036, RANGE = 0.24;
const LW = 1.15, PI = Math.PI, G = 7.8;

/* air: seconds off the ground. nose: [share of the air, angle] keys. flip and spin: [turns, start, end]. */
const TRICKS = {
  ollie: { word: 'OLLIE', air: 0.68, nose: [[0.15, 0.86], [0.52, 0.02], [0.74, -0.07], [1, 0]] },
  kickflip: { word: 'KICKFLIP', air: 0.73, nose: [[0.12, 0.6], [0.5, 0.1], [0.78, -0.03], [1, 0]], flip: [-1, 0.09, 0.73] },
  heelflip: { word: 'HEELFLIP', air: 0.73, nose: [[0.12, 0.6], [0.5, 0.1], [0.78, -0.03], [1, 0]], flip: [1, 0.09, 0.73] },
  shove: { word: 'POP SHOVE-IT', air: 0.68, nose: [[0.12, 0.42], [0.45, 0.05], [1, 0]], spin: [-0.5, 0.0, 0.74] },
  tre: { word: '360 FLIP', air: 0.8, nose: [[0.12, 0.5], [0.5, 0.08], [0.8, -0.03], [1, 0]], flip: [-1, 0.08, 0.77], spin: [-1, 0.0, 0.76] },
  manual: { word: 'MANUAL' },
};
const WIND = 0.13, SNAP = 0.055;

/* ── Deck ── */
const kick = (x) => { const d = Math.abs(x) - 0.3, c = 0.06; return d <= 0 ? 0 : (x > 0 ? 0.43 : 0.39) * (d < c ? (d * d) / (2 * c) : d - c / 2); };
const halfWidth = (x) => { const d = Math.max(0, Math.abs(x) - (HALF - 0.17)) / 0.17; return Math.max(0.002, WIDE * (1 - Math.min(1, d) ** 2.2) ** (1 / 2.2)); };
const skin = (x, z) => kick(x) + 0.014 * (z / WIDE) ** 2;

function deckShape() {
  const NX = 46, NV = 8, xs = Array.from({ length: NX + 1 }, (_, i) => HALF * Math.sin(((i / NX) * 2 - 1) * (PI / 2)));
  const make = (pos, uv, idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const face = (up) => {
    const pos = [], uv = [], idx = [];
    xs.forEach((x) => { for (let j = 0; j <= NV; j++) {
      const z = halfWidth(x) * ((j / NV) * 2 - 1); pos.push(x, skin(x, z) + (up * THICK) / 2, z);
      if (up > 0) uv.push((x + HALF) / (2 * HALF), 0.5 - z / (2 * WIDE)); else uv.push(0.5 - z / (2 * WIDE), (x + HALF) / (2 * HALF));
    } });
    for (let i = 0; i < NX; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1;
      if (up > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
    return make(pos, uv, idx);
  };
  const edge = [...xs.map((x) => [x, halfWidth(x)]), ...[...xs].reverse().map((x) => [x, -halfWidth(x)])]; edge.push(edge[0]);
  const pos = [], uv = [], idx = [];
  edge.forEach(([x, z], i) => { const y = skin(x, z); pos.push(x, y + THICK / 2, z, x, y - THICK / 2, z); uv.push(i / edge.length, 1, i / edge.length, 0); });
  for (let i = 0; i < edge.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const parts = [face(1), face(-1), make(pos, uv, idx)];
  return { top: parts[0], under: parts[1], rim: parts[2], hull: soften(mergeGeometries(parts)), edge };
}

const paintGrip = (c, W, H) => {
  const q = seeded(5); c.fillStyle = '#34353b'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) { c.fillStyle = q() < 0.62 ? '#1d1e22' : '#54555d'; c.fillRect(q() * W, q() * H, 2.4, 2.4); }
  // The cut: two strips of grip that do not quite meet, with bare wood between them.
  c.strokeStyle = BONE; c.lineWidth = 15; c.beginPath(); c.moveTo(W * 0.635, -10); c.lineTo(W * 0.565, H + 10); c.stroke();
  c.strokeStyle = RED; c.lineWidth = 9; c.beginPath(); c.moveTo(W * 0.61, -10); c.lineTo(W * 0.54, H + 10); c.stroke();
};
const paintPly = (c, W, H) => { [BONE, '#c7a58a', RED, '#d9c4a8', BONE, '#c7a58a', BONE].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, (i * H) / 7, W, H / 7 + 1); }); };

/* ── Stickers ── one per link, drawn once and used twice: on the deck, and lifted off it. */
const GLYPH = {
  instagram: ['M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.4-5.4h.01', 2.1],
  linkedin: ['M3.7 9h3v12h-3zM5.2 3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM10.6 9h3.2v1.7c1-1.3 2-1.9 3.5-1.9 3 0 3.8 2 3.8 5V21h-3.3v-6.5c0-1.7-.5-2.6-1.9-2.6s-2.1 1.1-2.1 2.6V21h-3.2z', 0],
  spotify: ['M5.2 8.6c4.7-1.4 9.9-.9 14 1.4M6.3 12.6c3.7-1.1 7.7-.6 10.9 1.2M7.5 16.4c2.7-.8 5.4-.5 7.7.9', 2.3],
  youtube: ['M8 5.5v13l11-6.5z', 0],
  github: ['M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z', 0],
  pinterest: ['M9 21.5 12 9.5M8 12.8C6.2 9.6 8.2 5.4 12.4 5.4c3.6 0 5.7 2.6 5.2 6-.5 3.6-3 5.6-5.3 5.2-1.2-.2-1.9-1-2.1-1.8', 2.7],
};
/* x, y: centre on the 532 x 2048 underside (nose at the top). w, h: size there. */
const DECK = [532, 2048];
const LAYOUT = {
  github: { x: 266, y: 236, w: 296, h: 296, r: 0.06, shape: 'round', paper: INK, art: BONE },
  instagram: { x: 143, y: 812, w: 250, h: 330, r: -0.06, shape: 'tall', paper: RED, art: BONE },
  youtube: { x: 392, y: 800, w: 246, h: 280, r: 0.07, shape: 'tv', paper: INK, art: RED },
  spotify: { x: 140, y: 1206, w: 250, h: 250, r: 0.09, shape: 'round', paper: INK, art: BONE },
  linkedin: { x: 388, y: 1192, w: 254, h: 336, r: -0.045, shape: 'hello', paper: RED, art: INK },
  pinterest: { x: 266, y: 1812, w: 290, h: 290, r: -0.08, shape: 'round', paper: RED, art: BONE },
};
const LINKS = [...socials.links, { id: 'linkedin', name: 'LinkedIn', href: profile.linkedin }].filter((s) => LAYOUT[s.id]);

function paintSticker({ id, name }) {
  const L = LAYOUT[id];
  return draw(Math.round(L.w * 1.5), Math.round(L.h * 1.5), (c, W, H, f) => {
    const cut = (m, fill) => {
      c.fillStyle = fill; c.beginPath();
      if (L.shape === 'round') c.arc(W / 2, H / 2, W / 2 - m, 0, 7); else c.roundRect(m, m, W - m * 2, H - m * 2, Math.max(6, (L.shape === 'tv' ? 58 : 30) - m));
      c.fill();
    };
    const glyph = (x, y, size, fill) => {
      const [d, w] = GLYPH[id], p = new Path2D(d); c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24);
      c.fillStyle = c.strokeStyle = fill; c.lineCap = c.lineJoin = 'round'; if (w) { c.lineWidth = w; c.stroke(p); } else c.fill(p); c.restore();
    };
    const text = (y, room, fill, max = 120) => { let s = max; const t = name.toUpperCase(); do { c.font = `400 ${s}px ${f.display}`; s -= 2; } while (c.measureText(t).width > room && s > 20); c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, W / 2, y); };
    cut(2, INK); cut(9, BONE); cut(24, L.paper);
    if (L.shape === 'round') {
      glyph(W / 2, H * 0.4, W * (id === 'github' ? 0.44 : 0.5), L.art); text(H * 0.815, W * 0.6, L.art, 74);
    } else if (L.shape === 'hello') {
      text(H * 0.235, W * 0.76, BONE, 100); c.fillStyle = BONE; c.fillRect(24, H * 0.29, W - 48, H * 0.59); glyph(W / 2, H * 0.575, W * 0.56, L.art);
    } else if (L.shape === 'tv') {
      c.fillStyle = BONE; c.beginPath(); c.roundRect(48, 50, W - 96, H * 0.56, 26); c.fill(); glyph(W / 2, H * 0.4, W * 0.5, L.art); text(H * 0.86, W * 0.72, BONE, 90);
    } else { glyph(W / 2, H * 0.4, W * 0.72, L.art); text(H * 0.855, W * 0.78, L.art, 90); }
  });
}
const paintUnder = (prints) => (c, W, H) => {
  const q = seeded(12); c.fillStyle = BONE; c.fillRect(0, 0, W, H);
  // Red behind each truck, then a screen print's worth of dots fading into the middle.
  [[330, 720], [1330, 1720]].forEach(([a, b]) => { c.fillStyle = RED; c.fillRect(0, a, W, b - a); c.fillStyle = INK; c.fillRect(0, a - 26, W, 12); c.fillRect(0, b + 14, W, 12); });
  c.fillStyle = INK; for (let y = 0; y < 26; y++) for (let x = 0; x < 20; x++) { const yy = 746 + y * 22, r = 7 * Math.abs(y - 13) / 13; if (yy < 1304 && r > 1) { c.beginPath(); c.arc(14 + x * 28 + (y % 2) * 14, yy, r, 0, 7); c.fill(); } }
  LINKS.forEach((s) => { const L = LAYOUT[s.id]; c.save(); c.translate(L.x, L.y); c.rotate(L.r); c.drawImage(prints[s.id].image, -L.w / 2, -L.h / 2, L.w, L.h); c.restore(); });
  // Scrapes across the middle and at the ends, where a board gets used.
  c.strokeStyle = '#d9c4a8'; for (let i = 0; i < 26; i++) { const y = i < 16 ? 960 + q() * 130 : (i % 2 ? 26 + q() * 60 : H - 26 - q() * 60), x = q() * W * 0.8; c.lineWidth = 1 + q() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + q() * 150, y + (q() - 0.5) * 16); c.stroke(); }
};
const paintWheel = (c, W) => {
  const m = W / 2; c.translate(m, m);
  c.strokeStyle = RED; c.lineWidth = 34; c.beginPath(); c.arc(0, 0, 100, 0.35, 2.75); c.stroke(); c.beginPath(); c.arc(0, 0, 100, 3.5, 5.9); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fill(); c.fillStyle = '#cfc8bb'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill();
  c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 45, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * PI / 3) * 27, Math.sin(i * PI / 3) * 27); c.closePath(); c.fill();
  c.fillStyle = BONE; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill();
};
const paintBurst = (word, color) => draw(640, 360, (c, W, H, f) => {
  const star = (k, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 30; i++) { const a = (i / 30) * PI * 2, r = (i % 2 ? 0.74 : 1) * k * (0.92 + 0.08 * Math.sin(i * 4.1)); c.lineTo(W / 2 + Math.cos(a) * r * W * 0.49, H / 2 + Math.sin(a) * r * H * 0.49); } c.closePath(); c.fill(); };
  star(1, INK); star(0.92, color);
  let s = 140; do { c.font = `400 ${s}px ${f.display}`; s -= 3; } while (c.measureText(word).width > W * 0.56);
  c.save(); c.translate(W / 2, H / 2); c.rotate(-0.06); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, 0, 6); c.restore();
});

/* ── Sounds ── */
const popSound = () => { tone({ from: 620, to: 190, time: 0.055, gain: 0.34, type: 'triangle' }); noise({ time: 0.045, gain: 0.42, pass: 'bandpass', from: 2300, to: 900, q: 1.1 }); };
const clack = (p = 1) => { [0, 0.022].forEach((delay, i) => { noise({ time: 0.05, gain: (i ? 0.2 : 0.32) * p, pass: 'bandpass', from: 1500 - i * 350, to: 600, q: 1.3, delay }); tone({ from: 300 - i * 50, to: 120, time: 0.06, gain: 0.2 * p, type: 'triangle', delay }); }); if (p > 0.7) thud(0.32); };
const whoosh = () => noise({ time: 0.3, gain: 0.05, pass: 'bandpass', from: 700, to: 1900, q: 1.6, attack: 0.1 });

const smooth = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
const nearest = (a, to) => to + Math.round((a - to) / (2 * PI)) * 2 * PI;

export default function board(api) {
  const group = new THREE.Group(), rig = new THREE.Group(), body = new THREE.Group(), deck = new THREE.Group(), base = new THREE.Group();
  group.add(base, rig); rig.add(body); rig.rotation.order = 'YZX';
  const steel = ink('#d3ccbf', '#5f403d', { lit: 0.15 }), bone = ink(BONE, '#a2584a', { lit: 0.3 }), red = ink(RED, '#7c1511', { lit: 0.1 }), dark = ink('#26272c', INK);

  // A sheet of painted ply to skate on.
  const sheet = put(base, box(1.5, FLOOR, 0.78, 0.004), red, [AT[0], FLOOR / 2, AT[1]], [0, 0.03, 0], LW);
  sign(sheet, 1.49, 0.77, draw(1024, 528, (c, W, H) => {
    const q = seeded(31); c.fillStyle = RED; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 7; c.strokeRect(26, 26, W - 52, H - 52);
    [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26], [W / 2, 26], [W / 2, H - 26]].forEach(([a, b]) => { c.fillStyle = INK; c.beginPath(); c.arc(a, b, 13, 0, 7); c.fill(); c.fillStyle = BONE; c.beginPath(); c.arc(a, b, 7, 0, 7); c.fill(); });
    c.strokeStyle = '#8f1c15'; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = 90 + q() * (W - 330), b = 70 + q() * (H - 140), l = 40 + q() * 190; c.lineWidth = 1.5 + q() * 4; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b + (q() - 0.3) * 26, a + l, b + (q() - 0.2) * 34); c.stroke(); }
  }), [0, FLOOR / 2 + 0.0008, 0], [-PI / 2, 0, 0], { lit: 0.2, shade: '#8a4038' });
  bake(base);
  const under = shadow(group, 1, 1, [AT[0], FLOOR + 0.002, AT[1]]);

  // Deck, with everything that moves with it when the trucks squash.
  const shape = deckShape(), prints = Object.fromEntries(LINKS.map((s) => [s.id, paintSticker(s)]));
  put(deck, shape.top, ink('#fff', '#6b4a4a', { map: draw(1024, 268, paintGrip), lit: 0.22 }), [0, 0, 0], [0, 0, 0], 0);
  put(deck, shape.under, ink('#fff', '#b98a7c', { map: draw(...DECK, paintUnder(prints)), lit: 0.62 }), [0, 0, 0], [0, 0, 0], 0);
  put(deck, shape.rim, ink('#fff', '#b98a7c', { map: draw(64, 56, paintPly), lit: 0.35 }), [0, 0, 0], [0, 0, 0], 0);
  const hull = new THREE.Mesh(shape.hull, line(INK, LW)); hull.userData.line = true; deck.add(hull);
  const hangers = new THREE.Group(), axles = [];
  [1, -1].forEach((s) => {
    const x = s * AXLE[0], bolt = cyl(0.0068, 0.0068, 0.005, 10);
    [-1, 1].forEach((a) => [-1, 1].forEach((b) => put(deck, bolt, s > 0 && a > 0 && b > 0 ? red : steel, [x + a * 0.03, 0.012, b * 0.022], [0, 0, 0], 0)));
    put(deck, box(0.108, 0.007, 0.07, 0.002), red, [x, -0.0135, 0], [0, 0, 0], LW);
    put(deck, box(0.1, 0.011, 0.062, 0.003), steel, [x, -0.0225, 0], [0, 0, 0], LW);
    // Kingpin and bushings lean in towards the middle of the board, the pivot points out to the tip.
    const pin = new THREE.Group(); pin.position.set(x - s * 0.012, -0.026, 0); pin.rotation.z = -s * 0.42; deck.add(pin);
    put(pin, cyl(0.0175, 0.0175, 0.013, 16), red, [0, -0.009, 0], [0, 0, 0], LW);
    put(pin, cyl(0.019, 0.019, 0.003, 16), steel, [0, -0.0175, 0], [0, 0, 0], 0);
    put(pin, cyl(0.015, 0.017, 0.014, 16), bone, [0, -0.05, 0], [0, 0, 0], LW);
    put(pin, cyl(0.006, 0.006, 0.075, 10), steel, [0, -0.034, 0], [0, 0, 0], 0);
    put(pin, cyl(0.0095, 0.0095, 0.009, 6), dark, [0, -0.064, 0], [0, 0, 0], LW);
    const h = new THREE.Group(); h.position.set(x, AXLE[1], 0); hangers.add(h);
    put(h, slab([[-0.078, -0.012], [0.078, -0.012], [0.08, 0.009], [0.03, 0.036], [-0.03, 0.036], [-0.08, 0.009]], 0.022, 0.003), steel, [-0.011, 0, 0], [0, PI / 2, 0], LW);
    put(h, cyl(0.009, 0.013, 0.05, 12), steel, [s * 0.024, 0.034, 0], [0, 0, -s * 0.75], LW);
    put(h, cyl(0.0052, 0.0052, 0.262, 10), steel, [0, 0, 0], [PI / 2, 0, 0], 0);
    const set = new THREE.Group(); set.position.set(x, AXLE[1], 0); axles.push(set);
    const tyre = lathe([[0.01, -0.019], [0.029, -0.02], [0.034, -0.015], [WHEEL, -0.008], [WHEEL, 0.008], [0.034, 0.015], [0.029, 0.02], [0.01, 0.019]], 26);
    [-1, 1].forEach((z) => put(set, tyre, bone, [0, 0, z * 0.105], [PI / 2, 0, 0], LW));
  });
  const face = ink('#fff', '#b98a7c', { map: draw(256, 256, paintWheel), lit: 0.45 }), disc = new THREE.CircleGeometry(0.0275, 22);
  axles.forEach((set) => { [-1, 1].forEach((z) => put(set, disc, face, [0, 0, z * 0.1257], [0, z < 0 ? PI : 0, 0], 0)); bake(set); });
  bake(deck); bake(hangers); body.add(deck, hangers, ...axles);

  // One sticker at a time can lift off the deck.
  const lift = sign(deck, 1, 1, Object.values(prints)[0], [0, 0, 0], [0, 0, 0], { lit: 0.9, shade: '#b98a7c' }); lift.visible = false; lift.matrixAutoUpdate = false;
  const spots = Object.fromEntries(LINKS.map((s) => { const L = LAYOUT[s.id], k = (2 * HALF) / DECK[1], x = HALF - L.y * k, z = -(L.x - DECK[0] / 2) * ((2 * WIDE) / DECK[0]); return [s.id, { x, z, y: skin(x, z) - THICK / 2, tilt: Math.atan((kick(x + 0.01) - kick(x - 0.01)) / 0.02), w: L.w * k, h: L.h * k, r: -L.r }]; }));
  const ghost = new THREE.MeshBasicMaterial({ visible: false });
  const pads = LINKS.map((s) => { const p = spots[s.id], m = new THREE.Mesh(box(p.h, 0.02, p.w, 0), ghost); m.position.set(p.x, p.y - 0.012, p.z); m.rotation.z = p.tilt; m.userData.sticker = s.id; deck.add(m); return m; });
  const whole = new THREE.Mesh(box(1.15, 0.46, 0.62, 0), ghost); whole.position.set(AT[0], 0.2, AT[1]); group.add(whole);

  const bursts = Object.fromEntries(Object.entries(TRICKS).map(([k, t], i) => [k, paintBurst(t.word, i % 2 ? BONE : RED)]));
  const pop = sign(group, 0.6, 0.3375, bursts.ollie, [0, 0, 0], [0, 0, 0], { flat: 1 }); pop.visible = false; pop.material.depthTest = false; pop.renderOrder = 9;

  /* ── Where the board touches down ── lowest point of the turned board, so it can never sink into the ply. */
  const feet = shape.edge.filter((_, i) => i % 3 === 0).flatMap(([x, z]) => [[x, skin(x, z) - THICK / 2, z], [x, skin(x, z) + THICK / 2, z]]);
  [1, -1].forEach((s) => [-0.125, -0.085, 0.085, 0.125].forEach((z) => { for (let i = 0; i < 12; i++) feet.push([s * AXLE[0] + Math.cos(i * PI / 6) * WHEEL, AXLE[1] + Math.sin(i * PI / 6) * WHEEL, z]); }));
  const mat = new THREE.Matrix4(), eul = new THREE.Euler(0, 0, 0, 'YZX');
  function support(roll, pitch, turned) {
    const e = mat.makeRotationFromEuler(eul.set(roll, 0, pitch)).elements, s = turned ? -1 : 1; let low = 9;
    for (const p of feet) low = Math.min(low, e[1] * p[0] * s + e[5] * p[1] + e[9] * p[2] * s);
    return -low;
  }
  // Pitching on the back wheels: where the middle of the board goes while the axle stays put.
  const lean = (p) => [-AXLE[0] + Math.cos(p) * AXLE[0] + Math.sin(p) * AXLE[1], WHEEL + Math.sin(p) * AXLE[0] - Math.cos(p) * AXLE[1]];
  let scrape = 0; for (; scrape < 1; scrape += 0.004) if (support(0, scrape, false) > lean(scrape)[1] + 0.001) break;

  /* ── State ── */
  const REST = { yaw: TURN, pitch: 0, roll: -PI / 2, dz: -0.1 }, WHEELS = { yaw: TURN, pitch: 0, roll: 0, dz: 0 }, STAND = { yaw: -PI / 2, pitch: PI / 2 + 0.03, roll: 0, dz: 0.02 };
  const p = { ...REST, x: 0, ox: 0, y: support(REST.roll, 0, false) };
  let mode = 'rest', turned = false, vx = 0, vy = 0, wheel = 0, free = 0, squash = 0, sv = 0, rock = 0, rv = 0, twist = 0, tv = 0, twistTo = 0, move = null, trick = null, next = null, manual = null, drag = null, burst = null, hiss = 0, aimed = 0, peel = null, peeled = 0, tapOk = true, portrait = false;
  const landed = new Set();
  const tell = (type, data) => api.emit('board', { type, ...data });

  const VIEW = {
    ride: { pos: [AT[0], 1.02, AT[1] + 2.62], look: [AT[0], 0.33, AT[1]], fov: 34, tall: { pos: [AT[0], 1.5, AT[1] + 4.05], look: [AT[0], 0.48, AT[1]], fov: 38 } },
    stand: { pos: [AT[0], 0.78, AT[1] + 2.3], look: [AT[0], 0.5, AT[1]], fov: 34, tall: { pos: [AT[0], 0.85, AT[1] + 3.35], look: [AT[0], 0.5, AT[1]], fov: 38 } },
  };
  const copy = (v) => ({ pos: [...v.pos], look: [...v.look], fov: v.fov });
  const view = { ...copy(VIEW.ride), lock: true, card: 'right', portrait: copy(VIEW.ride.tall) };
  function frame(k) {
    const mix = (o, a, b) => { ['pos', 'look'].forEach((n) => { for (let i = 0; i < 3; i++) o[n][i] = a[n][i] + (b[n][i] - a[n][i]) * k; }); o.fov = a.fov + (b.fov - a.fov) * k; };
    mix(view, VIEW.ride, VIEW.stand); mix(view.portrait, VIEW.ride.tall, VIEW.stand.tall);
  }

  /* Turn to a pose. fall: gathers speed like something dropping, instead of easing in. */
  function turn(to, time, fall, done) {
    const goal = { ...to, yaw: nearest(p.yaw, to.yaw), roll: nearest(p.roll, to.roll), x: to === STAND ? 0 : p.x };
    if (api.still) { Object.assign(p, goal, { ox: 0 }); p.y = support(p.roll, p.pitch, turned); vy = 0; move = null; done?.(); return; }
    move = { from: { ...p }, to: goal, t: 0, time, fall, done };
  }
  const knock = (v, lean2 = 0) => { sv += v; rv += lean2; };
  function show(id) {
    burst = { t: 0, id }; pop.material.uniforms.uMap.value = bursts[id];
    pop.position.set(AT[0] + p.x + (portrait ? 0.12 : 0.3) * (landed.size % 2 ? 1 : -1), api.still ? 0.2 : portrait ? 0.62 : 0.66, AT[1] + 0.2);
  }
  function score(id) { landed.add(id); show(id); tell('landed', { id, landed: [...landed] }); }

  /* One move can wait its turn: asked for in the air, it starts on landing. */
  function flush() { if (!next) return; const n = next; next = null; ask(n); }
  function toWheels(then) { if (mode === 'ride') { then?.(); return; } mode = 'turning'; peel = null; turn(WHEELS, 0.42, true, () => { mode = 'ride'; clack(0.8); knock(0.5, 0.5); tell('mode', { mode }); if (then) then(); else flush(); }); }
  function toStand() {
    if (mode === 'stand') return;
    if (mode !== 'ride' || trick) { next = 'stand'; return; }
    dropManual(true); next = null; mode = 'turning'; vx = 0; drag = null;
    // The nose has to end up on top, so hand the half turn from the inner group back to the yaw.
    if (turned) { turned = false; p.yaw += PI; }
    noise({ time: 0.22, gain: 0.08, pass: 'bandpass', from: 500, to: 1100 });
    turn(STAND, 0.62, false, () => { mode = 'stand'; next = null; clack(0.6); rv += 0.35; tell('mode', { mode }); });
  }

  function start(id, mirror) {
    trick = { id, t: 0, stage: 'wind', ...TRICKS[id] };
    trick.demo = mirror; if (mirror && trick.flip) trick.flip = [-trick.flip[0], trick.flip[1], trick.flip[2]]; // Aryan rides it from the other side dropManual(true); drag = null;
    if (api.still) { trick.stage = 'frozen'; popSound(); show(id); }
  }
  function ask(id) {
    if (id === 'stand') { toStand(); return; }
    if (!TRICKS[id]) return;
    if (id === 'manual') { holdManual(1.5); return; }
    if (mode !== 'ride') { if (mode === 'stand') toWheels(() => start(id)); else next = id; return; }
    if (!trick) { start(id); return; }
    // Shove-it and kickflip together, before the tail pops, make a 360 flip.
    const pair = [trick.id, id].sort().join();
    if (trick.stage === 'wind' && pair === 'kickflip,shove') { trick = { ...trick, ...TRICKS.tre, id: 'tre' }; return; }
    next = id;
  }
  function holdManual(timed = 0) { if (mode === 'stand') { toWheels(() => holdManual(timed || 1.2)); return; } if (mode !== 'ride' || trick || manual) return; manual = { t: 0, up: true, timed, v: 0 }; vx = 0; click(); }
  function dropManual(now = false) { if (!manual) return; if (now) { manual = null; } else manual.up = false; }

  const keyed = (keys, k, from) => { let a = [0, from]; for (const b of keys) { if (k <= b[0]) return a[1] + (b[1] - a[1]) * smooth((k - a[0]) / (b[0] - a[0])); a = b; } return a[1]; };
  const part = ([n, a, b], k) => n * 2 * PI * (k <= a ? 0 : 1 - (1 - clamp((k - a) / (b - a))) ** 1.22);
  function inAir(T, k) {
    const y0 = lean(scrape)[1], s = k * T.air, v = (RIDE - y0) / T.air + (G * T.air) / 2;
    p.pitch = keyed(T.nose, k, scrape); p.roll = T.flip ? part(T.flip, k) : 0; p.yaw = TURN + (T.spin ? part(T.spin, k) : 0);
    // Feet meet the board: the turn stops dead and shivers.
    const c = T.flip ? T.flip[2] : 2; if (k > c) p.roll += Math.sin((k - c) * T.air * 46) * 0.13 * Math.exp(-(k - c) * T.air * 20) * Math.sign(T.flip[0]);
    if (T.spin && !T.flip) p.roll = -Math.sin(clamp(k / 0.8) * PI) * 0.16;
    p.ox = lean(scrape)[0] * (1 - smooth(k / 0.6)); p.y = Math.max(y0 + v * s - (G * s * s) / 2, support(p.roll, p.pitch, turned));
  }
  function land() {
    const T = trick; if (T.spin && Math.abs(T.spin[0]) === 0.5) turned = !turned;
    Object.assign(p, { yaw: TURN, pitch: 0, roll: 0, ox: 0, y: RIDE }); vy = 0; trick = null;
    clack(1); knock(api.still ? 0 : 0.62, api.still ? 0 : (T.flip ? T.flip[0] : 1) * 0.9); if (!api.still) vx += 0.2 * (p.x > 0 ? -1 : 1);
    if (api.still) { landed.add(T.id); tell('landed', { id: T.id, landed: [...landed] }); } else if (T.demo) show(T.id); else score(T.id);
    flush();
  }
  function ride(dt, t) {
    if (trick?.stage === 'frozen') { trick.t += dt; if (trick.t < 0.75) inAir(trick, 0.22); else land(); return; }
    if (trick) {
      trick.t += dt;
      if (trick.stage === 'wind') { p.pitch = damp(p.pitch, 0, 40, dt); [p.ox, p.y] = lean(p.pitch); sv += 0.9 * dt / WIND; if (trick.t >= WIND) { trick.stage = 'snap'; trick.t -= WIND; } }
      if (trick.stage === 'snap') {
        const k = clamp(trick.t / SNAP); p.pitch = scrape * k * k; [p.ox, p.y] = lean(p.pitch);
        if (k >= 1) { trick.stage = 'air'; trick.t -= SNAP; squash = 0; sv = -0.25; free = vx / WHEEL + 9; popSound(); if (trick.flip || trick.spin) whoosh(); tell('pop', { id: trick.id }); }
      }
      if (trick.stage === 'air') { const k = trick.t / trick.air; if (k >= 1) land(); else inAir(trick, k); }
      return;
    }
    if (manual) {
      manual.t += dt; if (manual.timed && manual.t > manual.timed) manual.up = false;
      if (manual.up) {
        const goal = 0.3 + (api.still ? 0 : Math.sin(manual.t * 2.6) * 0.055 + Math.sin(manual.t * 6.1) * 0.022);
        manual.v += ((goal - p.pitch) * 170 - manual.v * 17) * dt; p.pitch = clamp(p.pitch + manual.v * dt, 0, scrape - 0.02); if (!drag && !api.still) vx = damp(vx, Math.cos(manual.t * 1.5) * 0.3, 4, dt);
      } else {
        manual.v = Math.min(manual.v, 0) - 26 * dt; p.pitch += manual.v * dt;
        if (p.pitch <= 0) { const held = manual.t; p.pitch = 0; manual = null; clack(0.9); knock(0.35, 0.3); if (held > 0.8) score('manual'); else tell('dropped'); }
      }
      [p.ox, p.y] = lean(p.pitch); return;
    }
    p.pitch = 0; p.roll = 0; p.ox = 0; p.yaw = TURN; p.y = RIDE;
  }
  function roll(dt) {
    const was = p.x, limit = portrait ? 0.13 : RANGE;
    if (drag) { p.x = damp(p.x, clamp(drag.to, -limit, limit), 24, dt); vx = damp(vx, (p.x - was) / dt, 18, dt); }
    else {
      vx *= Math.exp(-(trick ? 0 : 0.9) * dt); if (!trick && Math.abs(vx) < 0.012) vx = 0; p.x += vx * dt;
      if (Math.abs(p.x) > limit) { p.x = clamp(p.x, -limit, limit); if (Math.abs(vx) > 0.3 && !trick) clack(0.25); vx *= -0.3; }
    }
    const down = !trick || trick.stage === 'wind' || trick.stage === 'snap';
    if (down) { wheel -= (p.x - was) / WHEEL; free = vx / WHEEL; hiss -= Math.abs(p.x - was); if (hiss < 0 && Math.abs(vx) > 0.05) { hiss = 0.032; noise({ time: 0.13, gain: clamp(Math.abs(vx) * 0.05, 0.008, 0.045), pass: 'bandpass', from: 420 + Math.abs(vx) * 500, q: 0.9, attack: 0.03 }); } }
    else spinFree(dt);
  }
  function spinFree(dt) { wheel -= free * dt; free *= Math.exp(-0.7 * dt); if (Math.abs(free) < 0.05) free = 0; }

  /* ── Fingers ── */
  let canvas = null, g = null, timer = 0; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const flick = (dx, dy) => {
    const a = (Math.atan2(-dy, dx) * 180 / PI + 360) % 360;
    ask(a >= 58 && a <= 122 ? 'ollie' : a > 122 && a < 200 ? 'kickflip' : a >= 200 && a < 250 ? 'tre' : a >= 250 && a < 335 ? 'shove' : 'heelflip');
  };
  const down = (e) => {
    if (e.button > 0 || g) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0, trail: [[e.clientX, e.clientY, e.timeStamp]], kind: '', from: p.x }; tapOk = true;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer knows */ }
    clearTimeout(timer); timer = setTimeout(() => { if (g && !g.kind && mode === 'ride' && !trick) { g.kind = 'manual'; g.x = g.trail[g.trail.length - 1][0]; g.from = p.x; tapOk = false; holdManual(); } }, 300);
    canvas.style.cursor = 'grabbing';
  };
  const slip = (e) => {
    if (!g) { if (e.pointerType === 'mouse') aimAt(e); return; }
    if (e.pointerId !== g.id) return;
    g.trail.push([e.clientX, e.clientY, e.timeStamp]); while (g.trail.length > 2 && e.timeStamp - g.trail[0][2] > 110) g.trail.shift();
    const dx = e.clientX - g.x; g.far = Math.max(g.far, Math.hypot(dx, e.clientY - g.y));
    if (g.far > 10) { tapOk = false; if (!g.kind) { clearTimeout(timer); g.kind = 'roll'; } }
    if (mode === 'stand') { twistTo = clamp(dx * 0.006, -0.75, 0.75); return; }
    if (mode !== 'ride' || g.kind === 'done') return;
    const fx = e.clientX - g.trail[0][0], fy = e.clientY - g.trail[0][1];
    if (g.kind === 'roll' && Math.hypot(fx, fy) > (Math.abs(fy) > Math.abs(fx) ? 40 : 64)) { g.kind = 'done'; drag = null; vx = clamp(vx, -0.2, 0.2); flick(fx, fy); return; }
    if ((g.kind === 'roll' || g.kind === 'manual') && !trick) {
      const r = canvas.getBoundingClientRect(), d = Math.abs(api.camera.position.z - AT[1]);
      drag = { to: g.from + (dx * 2 * d * Math.tan((api.camera.fov * PI) / 360)) / r.height };
    }
  };
  const lifted = (e) => {
    if (!g || e.pointerId !== g.id) return;
    clearTimeout(timer); const o = g; g = null; drag = null; twistTo = 0; if (canvas) canvas.style.cursor = 'grab';
    if (o.kind === 'manual') { dropManual(); return; }
    const dx = e.clientX - o.x, dy = e.clientY - o.y;
    if (e.type === 'pointerup' && o.kind === 'roll' && mode === 'ride' && e.timeStamp - o.t < 240 && Math.hypot(dx, dy) > 24) flick(dx, dy);
  };
  function aimAt(e) {
    if (mode !== 'stand') return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), api.camera);
    const id = ray.intersectObjects(pads, false)[0]?.object.userData.sticker || null;
    if (id !== peel) { peel = id; tell('peel', { id }); } canvas.style.cursor = id ? 'pointer' : 'grab';
  }
  const LISTEN = [['pointerdown', down], ['pointermove', slip], ['pointerup', lifted], ['pointercancel', lifted]];
  function unhook() { clearTimeout(timer); g = null; drag = null; if (!canvas) return; LISTEN.forEach(([n, f]) => canvas.removeEventListener(n, f)); canvas.style.cursor = ''; canvas = null; }

  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  let shown = null;
  function peelOff(dt, t) {
    if (peel && peel !== shown) { shown = peel; peeled = 0; lift.material.uniforms.uMap.value = prints[peel]; }
    peeled = damp(peeled, peel ? 1 : 0, api.still ? 60 : 13, dt); lift.visible = peeled > 0.02 && !!shown; if (!lift.visible) { shown = peel; return; }
    const s = spots[shown], r = s.r + (api.still ? 0 : Math.sin(t * 5) * 0.035 * peeled), k = 1 + 0.16 * peeled, c = Math.cos(s.tilt), n = Math.sin(s.tilt);
    // Right is -z, up is the nose, and the sticker faces down out of the deck.
    X.set(Math.sin(r) * c, Math.sin(r) * n, -Math.cos(r)).multiplyScalar(s.w * k); Y.set(Math.cos(r) * c, Math.cos(r) * n, Math.sin(r)).multiplyScalar(s.h * k); Z.set(n, -c, 0);
    lift.matrix.makeBasis(X, Y, Z).setPosition(s.x + Z.x * (0.004 + 0.03 * peeled), s.y + Z.y * (0.004 + 0.03 * peeled), s.z); lift.matrixWorldNeedsUpdate = true;
  }

  function pose() {
    const a = p.x + p.ox, tip = mode === 'ride' ? 0 : rock * 0.6;
    rig.rotation.set(p.roll + tip, p.yaw + twist, p.pitch); body.rotation.y = turned ? PI : 0;
    rig.position.set(AT[0] + Math.cos(TURN) * a, FLOOR + Math.max(p.y, tip ? support(p.roll + tip, p.pitch, turned) : 0), AT[1] - Math.sin(TURN) * a + p.dz);
    const side = turned ? -1 : 1; axles.forEach((w) => { w.rotation.z = wheel * side; });
    deck.position.y = -squash; deck.rotation.x = mode === 'ride' ? rock * 0.55 * side : 0;
    // The shadow keeps to the ply: long and flat under a level board, small under a standing one, tighter as it flies.
    const flat = Math.abs(Math.cos(p.pitch)), up = clamp((p.y - RIDE) / 0.6), wide = 0.15 + 0.2 * Math.abs(Math.cos(p.roll));
    under.position.set(rig.position.x, FLOOR + 0.002, rig.position.z + 0.02); under.rotation.z = p.yaw + twist;
    under.scale.set((0.34 + 0.86 * flat) * (1 - up * 0.3), (flat < 0.3 ? 0.4 : wide) * (1 - up * 0.3) + 0.02, 1);
  }
  pose();

  return {
    id: 'board', label: 'Skateboard', group, view,
    get hit() { return mode === 'stand' ? pads : [whole]; },
    anchor: new THREE.Vector3(AT[0], 0.36, AT[1]),
    onHover(on) { if (on && mode === 'rest') { rv += 0.55; free = 26; } },
    onEnter() {
      canvas = document.querySelector('[aria-label="My flat in Hyderabad"] canvas');
      if (canvas) { LISTEN.forEach(([n, f]) => canvas.addEventListener(n, f)); canvas.style.cursor = 'grab'; }
      aimed = 0; frame(0); next = null; mode = 'turning'; turn(WHEELS, 0.5, true, () => { mode = 'ride'; clack(0.9); knock(0.6, 0.8); tell('mode', { mode }); flush(); });
      if (move) move.t = -0.35; // let the camera set off first
    },
    onLeave() {
      unhook(); trick = null; next = null; manual = null; peel = null; twistTo = 0; vx = 0; mode = 'rest'; burst = null; pop.visible = false;
      p.x += p.ox; p.ox = 0; if (turned) { turned = false; p.yaw += PI; } turn(REST, 0.55, false, () => clack(0.4)); if (move) move.to.x = 0; else p.x = 0;
    },
    /* trick: name. hold / drop: the manual. stickers: true or false. peel: sticker id or null. open: sticker id. state: what is going on. */
    action(name, d) {
      if (name === 'trick') ask(d);
      else if (name === 'hold') holdManual();
      else if (name === 'drop') dropManual();
      else if (name === 'stickers') { if (d) toStand(); else if (mode === 'stand') toWheels(); }
      else if (name === 'ready') { mode = 'turning'; turn(WHEELS, 0.45, true, () => { mode = 'ride'; clack(0.7); knock(0.4, 0.4); }); }
      else if (name === 'stomp') { clack(0.8); knock(0.7, 0.6); }
      else if (name === 'demo') { if (mode === 'ride' && !trick) start('kickflip', true); }
      else if (name === 'peel') { if (mode === 'stand') peel = d || null; }
      else if (name === 'state') return { mode, landed: [...landed], stage: trick?.stage || '', k: trick?.stage === 'air' ? trick.t / trick.air : 0, manual: !!manual, x: p.x, y: p.y, turned, at: rig.position.toArray(), yaw: TURN };
      return undefined;
    },
    press(u, hit) {
      if (!tapOk) return;
      if (mode === 'ride') { ask('ollie'); return; }
      const link = mode === 'stand' && LINKS.find((s) => s.id === hit?.object?.userData.sticker);
      if (!link) { if (mode === 'stand') rv += 0.4; return; }
      peel = link.id; click(); tone({ from: 240, to: 520, time: 0.09, gain: 0.12, type: 'triangle' }); tell('peel', { id: link.id });
      window.open(link.href, '_blank', 'noopener,noreferrer');
    },
    update(dt, t, { focused }) {
      portrait = api.camera.aspect < 0.8;
      if (move) {
        move.t += dt; const k = clamp(move.t / move.time), e = move.fall ? k * k : ease(k), { from, to } = move;
        ['yaw', 'pitch', 'roll', 'dz', 'x'].forEach((n) => { p[n] = from[n] + (to[n] - from[n]) * e; }); p.ox = from.ox * (1 - e);
        const low = support(p.roll, p.pitch, turned); vy -= G * dt; p.y += vy * dt; if (p.y <= low || move.t < 0) { p.y = low; vy = 0; }
        if (k >= 1 && p.y <= low + 0.004) { p.y = low; const { done } = move; move = null; done?.(); }
      } else if (mode === 'ride') { roll(dt); ride(dt, t); }
      if (mode !== 'ride') spinFree(dt);
      for (let i = 0; i < 3; i++) {
        const h = dt / 3, k = mode === 'stand' ? 60 : 190;
        sv += (-squash * 900 - sv * 24) * h; squash = clamp(squash + sv * h, -0.005, 0.02);
        rv += (-rock * k - rv * (mode === 'stand' ? 3.6 : 8)) * h; rock = clamp(rock + rv * h, -0.2, 0.2);
        tv += ((twistTo - twist) * 90 - tv * 11) * h; twist += tv * h;
      }
      if (api.still) { squash = sv = rock = rv = 0; }
      if (focused) { const to = mode === 'stand' || (move && move.to.pitch > 1) ? 1 : 0; if (Math.abs(aimed - to) > 0.0005) { aimed = api.still ? to : damp(aimed, to, 5.5, dt); frame(aimed); } }
      peelOff(dt, t);
      if (burst) {
        burst.t += dt / 0.95; const k = burst.t, q = clamp(k / 0.13), size = (portrait ? 0.92 : 1) * (api.still ? 1 : 0.4 + 0.6 * q + Math.sin(q * PI) * 0.16 + k * 0.05);
        pop.visible = k < 1; pop.scale.setScalar(size); pop.quaternion.copy(api.camera.quaternion); if (k >= 1) burst = null;
      }
      pose();
    },
    dispose() { unhook(); Object.values(prints).forEach((x) => x.dispose()); Object.values(bursts).forEach((x) => x.dispose()); },
  };
}
