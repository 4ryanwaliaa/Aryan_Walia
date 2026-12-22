/* The phone shows both Android apps. Press the clock, or Try the alarm on the card, and it goes off:
   the only quick way to stop it is what Wake Me asks for, a sum solved on the phone.
   All state lives here. The card mirrors the snapshot that every action returns and emits. */
import { click, noise, thud, tone } from '../sound';
import { THREE, INK, BONE, RED, ink, put, box, cyl, ball, ring, lathe, pipe, slab, sign, draw, bake, shadow, damp, clamp, ease, tweens } from '../kit';
import recon1 from '../../public/apps/myrecon-1.jpg';
import recon2 from '../../public/apps/myrecon-2.jpg';
import wake1 from '../../public/apps/wakeme-1.jpg';
import wake3 from '../../public/apps/wakeme-3.jpg';
import wake4 from '../../public/apps/wakeme-4.jpg';

/* The store artwork is a poster with a phone drawn on it. crop is [x, y, width, height] of that phone's
   screen in pixels; skew straightens a phone that was drawn at an angle. */
const SHOTS = {
  myrecon: [
    { src: recon2, crop: [87, 208, 366, 717], text: 'Email breach details' },
    { src: recon1, crop: [36, 274, 244, 624], skew: -2.2, text: 'Username search in dark mode' },
  ],
  wakeme: [
    { src: wake1, crop: [113, 256, 314, 659], text: 'Next alarm and quick naps' },
    { src: wake3, crop: [77, 287, 385, 673], text: 'Wake Check after the alarm' },
    { src: wake4, crop: [87, 269, 366, 691], text: 'Dream journal' },
  ],
};
const rnd = (from, count) => from + Math.floor(Math.random() * count);
const LEVELS = {
  Easy: () => { const a = rnd(2, 8), b = rnd(2, 8); return { q: `${a} + ${b}`, answer: a + b }; },
  Medium: () => { const a = rnd(12, 30), b = rnd(11, 30); return { q: `${a} + ${b}`, answer: a + b }; },
  Hard: () => { const a = rnd(6, 7), b = rnd(4, 6), c = rnd(5, 20); return { q: `${a} × ${b} + ${c}`, answer: a * b + c }; },
};
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
const W = 512, H = 1040, FINE = 1.5, KEY = { x: 38, y: 500, w: 138, h: 116, gap: 11 };
const keyBox = (i) => [KEY.x + (i % 3) * (KEY.w + KEY.gap), KEY.y + Math.floor(i / 3) * (KEY.h + KEY.gap)];
const RING_FOR = 12000;
const TOP = 0.46; // crate height

/* It only ever goes off by itself once per page view, even if the flat is rebuilt. */

/* India has one time zone and no summer time. */
const ist = () => { const s = (Date.now() / 1000 + 19800) % 86400; const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return { s, h, m, text: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }; };

/* Stretch a word to exactly fill a box, like poster lettering. */
function fit(c, f, text, x, y, w, h, stretch = true) {
  c.font = `400 200px ${f.display}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(text), sx = w / m.width, sy = h / m.actualBoundingBoxAscent, k = Math.min(sx, sy);
  c.save(); c.translate(stretch ? x : x + (w - m.width * k) / 2, y + (stretch ? h : (h + m.actualBoundingBoxAscent * k) / 2)); c.scale(stretch ? sx : k, stretch ? sy : k); c.fillText(text, 0, 0); c.restore();
}
function rounded(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

function crate(parent, mat) {
  const { wood, pale, black, red } = mat;
  put(parent, box(0.98, 0.42, 0.52, 0), black, [0, 0.215, 0], [0, 0, 0], 0);
  [[0.075, 0.004], [0.218, -0.006], [0.361, 0.005]].forEach(([y, tilt], i) => {
    put(parent, box(1.02, 0.122, 0.024, 0), i === 1 ? pale : wood, [0, y, 0.274], [0, 0, tilt], 1.1);
    [-1, 1].forEach((s) => put(parent, box(0.024, 0.122, 0.54, 0), i === 1 ? wood : pale, [s * 0.505, y, 0], [tilt, 0, 0], 1.1));
  });
  [-1, 1].forEach((s) => {
    put(parent, box(0.085, 0.43, 0.024, 0.005), pale, [s * 0.475, 0.216, 0.298], [0, 0, 0], 1.1);
    [0.075, 0.218, 0.361].forEach((y) => [-0.018, 0.018].forEach((d) => put(parent, cyl(0.007, 0.007, 0.006, 8), black, [s * 0.475 + d, y + d, 0.311], [Math.PI / 2, 0, 0], 0)));
  });
  [-0.232, -0.077, 0.078, 0.233].forEach((z, i) => {
    put(parent, box(1.1 - (i % 2) * 0.016, 0.03, 0.146, 0.006), i % 2 ? wood : pale, [(i % 2) * 0.006, TOP - 0.015, z], [0, (i - 1.5) * 0.004, 0], 1.1);
    [-1, 1].forEach((s) => put(parent, cyl(0.008, 0.008, 0.004, 8), black, [s * 0.49, TOP + 0.001, z], [0, 0, 0], 0));
  });
  // The crate has been turned over to make a table, so its stencil is upside down.
  sign(parent, 0.62, 0.37, draw(620, 370, (c, w, h, f) => {
    c.fillStyle = INK;
    [96, w - 96].forEach((x) => { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 62, 142); c.lineTo(x + 24, 142); c.lineTo(x + 24, 300); c.lineTo(x - 24, 300); c.lineTo(x - 24, 142); c.lineTo(x - 62, 142); c.fill(); c.fillRect(x - 62, 318, 124, 16); });
    fit(c, f, 'THIS WAY UP', 178, 139, 264, 92);
    c.globalCompositeOperation = 'destination-out'; [103, 246].forEach((y) => c.fillRect(0, y, w, 21));
    for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((i * 197) % w, (i * 131) % h, 1 + (i % 4), 0, 7); c.fill(); }
  }), [0, 0.218, 0.2885], [0, 0, Math.PI], { lit: 0.2 });
  // Charging cable, over the edge and down to a power strip on the floor.
  put(parent, pipe([[-0.33, 0.482, -0.1], [-0.44, 0.476, -0.04], [-0.545, 0.468, 0.08], [-0.585, 0.38, 0.12], [-0.575, 0.2, 0.14], [-0.6, 0.05, 0.2], [-0.68, 0.014, 0.33], [-0.8, 0.03, 0.34], [-0.79, 0.1, 0.24], [-0.77, 0.1, 0.17]], 0.0105, 56), red, [0, 0, 0], [0, 0, 0], 1.1);
  put(parent, box(0.11, 0.05, 0.42, 0.012), pale, [-0.77, 0.026, 0.02], [0, 0, 0], 1.1);
  put(parent, box(0.07, 0.07, 0.09, 0.01), black, [-0.77, 0.085, 0.13], [0, 0, 0], 1.1);
  [-0.02, -0.13].forEach((z) => [[0, -0.024], [-0.018, 0.012], [0.018, 0.012]].forEach(([x, d]) => put(parent, cyl(0.007, 0.007, 0.003, 8), black, [-0.77 + x, 0.052, z + d], [0, 0, 0], 0)));
  // Dock.
  put(parent, box(0.32, 0.045, 0.25, 0.012), black, [-0.21, TOP + 0.023, -0.05], [0, 0.06, 0], 1.1);
  put(parent, box(0.27, 0.34, 0.03, 0.01), black, [-0.216, TOP + 0.19, -0.137], [-0.24, 0.06, 0], 1.1);
  put(parent, box(0.32, 0.034, 0.018, 0.005), red, [-0.203, TOP + 0.06, 0.03], [0, 0.06, 0], 1.1);
}

function handset(parent, { black, red, bone }) {
  const body = new THREE.Group(); parent.add(body);
  put(body, slab(rounded(0.36, 0.735, 0.046), 0.03, 0.007), red, [0, 0, -0.015], [0, 0, 0], 1.3);
  put(body, slab(rounded(0.348, 0.722, 0.042), 0.006), black, [0, 0, 0.0195], [0, 0, 0], 0);
  [[0.13, 0.1], [0.015, 0.06]].forEach(([y, h]) => put(body, box(0.012, h, 0.016, 0), black, [0.19, y, 0], [0, 0, 0], 1.3));
  put(body, box(0.3, 0.115, 0.018, 0.008), black, [0, 0.255, -0.03], [0, 0, 0], 1.3);
  [-0.09, 0].forEach((x) => { put(body, cyl(0.04, 0.04, 0.012, 20), bone, [x, 0.255, -0.042], [Math.PI / 2, 0, 0], 0); put(body, cyl(0.029, 0.029, 0.016, 18), black, [x, 0.255, -0.043], [Math.PI / 2, 0, 0], 0); put(body, cyl(0.009, 0.009, 0.018, 10), bone, [x + 0.01, 0.265, -0.044], [Math.PI / 2, 0, 0], 0); });
  put(body, cyl(0.014, 0.014, 0.014, 12), bone, [0.09, 0.255, -0.036], [Math.PI / 2, 0, 0], 0);
  bake(body);
  sign(parent, 0.21, 0.21, draw(256, 256, (c, w, h, f) => { c.fillStyle = INK; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = BONE; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.fillStyle = INK; fit(c, f, 'AW', 52, 74, 152, 108); }), [0, -0.06, -0.0245], [0, Math.PI, 0.16], { lit: 0.4 });
}

const MOODS = {
  calm: (c) => { [-80, 80].forEach((d) => { c.beginPath(); c.arc(256 + d, 196, 17, 0, 7); c.fill(); }); c.beginPath(); c.moveTo(222, 336); c.lineTo(290, 336); c.stroke(); },
  loud: (c) => {
    [-80, 80].forEach((d) => { c.beginPath(); c.arc(256 + d, 190, 40, 0, 7); c.stroke(); c.beginPath(); c.arc(256 + d, 190, 13, 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(256, 336, 44, 52, 0, 0, 7); c.fill(); c.fillStyle = RED; c.beginPath(); c.ellipse(256, 362, 28, 20, 0, 0, 7); c.fill();
  },
  tired: (c) => { [-80, 80].forEach((d) => { c.beginPath(); c.moveTo(222 + d, 194); c.lineTo(290 + d, 194); c.stroke(); c.beginPath(); c.arc(256 + d, 202, 15, 0, Math.PI); c.fill(); }); c.beginPath(); c.arc(256, 362, 30, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); },
  happy: (c) => { [-80, 80].forEach((d) => { c.beginPath(); c.arc(256 + d, 186, 32, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }); c.beginPath(); c.arc(256, 300, 58, 0.14 * Math.PI, 0.86 * Math.PI); c.stroke(); },
};
const paintFace = (mood) => (c, w, h, f) => {
  c.clearRect(0, 0, w, h); c.fillStyle = BONE; c.beginPath(); c.arc(256, 256, 255, 0, 7); c.fill();
  c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round';
  for (let i = 0; i < 60; i++) { c.save(); c.translate(256, 256); c.rotate((i / 60) * Math.PI * 2); if (i % 5) c.fillRect(-2, -240, 4, 12); else if (i % 15) c.fillRect(-7, -240, 14, 40); c.restore(); }
  c.font = `400 78px ${f.display}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  [['12', 256, 60], ['3', 448, 262], ['6', 256, 462], ['9', 64, 262]].forEach(([n, x, y]) => c.fillText(n, x, y));
  c.lineWidth = 13; MOODS[mood](c);
};

/* A twin-bell alarm clock standing on its feet at the group's origin. */
function clockwork(parent, { black, red, steel }) {
  const body = new THREE.Group(), hammer = new THREE.Group(), mid = 0.255; parent.add(body, hammer);
  put(body, cyl(0.178, 0.17, 0.13, 40), black, [0, mid, 0], [Math.PI / 2, 0, 0], 1.3);
  put(body, ring(0.17, 0.018, 44), red, [0, mid, 0.064], [0, 0, 0], 1.3);
  put(body, cyl(0.03, 0.03, 0.02, 14), steel, [0.06, mid, -0.075], [Math.PI / 2, 0, 0], 1.3);
  [-1, 1].forEach((s) => {
    put(body, cyl(0.014, 0.018, 0.12, 12), black, [s * 0.125, 0.066, 0], [0, 0, s * 0.5], 1.3);
    put(body, ball(0.026, 14, 10), black, [s * 0.15, 0.024, 0], [0, 0, 0], 1.3);
    put(body, cyl(0.011, 0.011, 0.09, 10), black, [s * 0.1, mid + 0.18, 0], [0, 0, -s * 0.5], 1.3);
    put(body, lathe([[0, 0.012], [0.088, 0], [0.1, 0], [0.097, 0.026], [0.082, 0.06], [0.052, 0.085], [0.018, 0.096], [0, 0.097]], 26), steel, [s * 0.112, mid + 0.2, 0], [0, 0, -s * 0.5], 1.3);
    put(body, ball(0.017, 12, 8), red, [s * 0.163, mid + 0.294, 0], [0, 0, 0], 1.3);
  });
  put(body, pipe([[-0.17, mid + 0.29, 0], [-0.12, mid + 0.375, 0], [0, mid + 0.405, 0], [0.12, mid + 0.375, 0], [0.17, mid + 0.29, 0]], 0.0115, 26), black, [0, 0, 0], [0, 0, 0], 1.3);
  hammer.position.set(0, mid + 0.17, 0.0);
  put(hammer, cyl(0.007, 0.007, 0.17, 8), red, [0, 0.085, 0], [0, 0, 0], 1.3);
  put(hammer, cyl(0.026, 0.026, 0.05, 14), red, [0, 0.165, 0], [0, 0, Math.PI / 2], 1.3);
  bake(body); bake(hammer);
  const face = sign(parent, 0.318, 0.318, draw(512, 512, paintFace('calm')), [0, mid, 0.0665], [0, 0, 0], { lit: 0.55 });
  const hand = (w, len, mat, z) => { const g = new THREE.Group(); g.position.set(0, mid, z); parent.add(g); put(g, box(w, len, 0.004, 0), mat, [0, len / 2 - 0.018, 0], [0, 0, 0], 0); return g; };
  const flat = ink(INK, INK, { flat: 1 }), hour = hand(0.017, 0.1, flat, 0.071), minute = hand(0.012, 0.142, flat, 0.076), second = hand(0.005, 0.15, ink(RED, RED, { flat: 1 }), 0.081);
  put(second, cyl(0.011, 0.011, 0.008, 14), second.children[0].material, [0, 0, 0], [Math.PI / 2, 0, 0], 0); bake(second);
  return { hammer, face, hour, minute, second };
}

/* Jagged lines thrown off by the bells. Two drawings swap to make them shake. */
const zigzag = (turn) => draw(640, 640, (c) => {
  c.translate(320, 320); c.lineJoin = 'miter';
  for (let i = 4; i < 14; i++) {
    const a = -Math.PI + (i / 12) * Math.PI + turn * 0.09, long = (i + (turn > 0 ? 1 : 0)) % 2, r = 226 + (long ? 0 : 14), l = long ? 84 : 50;
    c.save(); c.rotate(a); c.beginPath(); c.moveTo(r, -9); c.lineTo(r + l * 0.5, -13); c.lineTo(r + l * 0.44, 1); c.lineTo(r + l, 3); c.lineTo(r + l * 0.36, 17); c.lineTo(r + l * 0.42, 4); c.lineTo(r, 7); c.closePath();
    c.lineWidth = 13; c.strokeStyle = INK; c.stroke(); c.fillStyle = i % 3 ? BONE : RED; c.fill(); c.restore();
  }
});
const lettering = (text, color) => (c, w, h, f) => {
  c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2 + 6); c.rotate(-0.07); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 158px ${f.display}`;
  c.lineJoin = 'round'; c.lineWidth = 34; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = color; c.fillText(text, 0, 0); c.restore();
};

export default function phone(api) {
  const group = new THREE.Group(), table = new THREE.Group(), still = new THREE.Group(), clock = new THREE.Group(), tilt = new THREE.Group(), set = new THREE.Group();
  group.position.set(2.95, 0, 2.5); group.rotation.y = -0.2; group.add(table); table.add(still, clock, tilt); tilt.add(set);
  const mat = {
    wood: ink('#dcc9a8', '#8a4334', { lit: 0.22 }), pale: ink('#efe3cc', '#a2584a', { lit: 0.22 }), black: ink('#1c1d21', INK, { rim: 0.8 }),
    red: ink(RED, '#7c1511', { lit: 0.15 }), steel: ink('#ded7ca', '#6f4a45', { shine: 1, lit: 0.15 }), bone: ink(BONE, '#a2584a', { lit: 0.2 }),
  };
  crate(still, mat); bake(still);
  shadow(group, 1.9, 1.35, [-0.02, 0.006, 0.08]); shadow(table, 0.98, 0.52, [0.02, TOP + 0.002, 0.02]);
  tilt.position.set(-0.207, TOP + 0.052, -0.012); tilt.rotation.set(-0.24, 0.06, 0, 'YXZ'); set.position.y = 0.375;
  handset(set, mat);
  clock.position.set(0.3, TOP, 0.07); clock.rotation.y = -0.1;
  const parts = clockwork(clock, mat);

  const lines = [-1, 1].map((k) => { const m = sign(table, 0.98, 0.98, zigzag(k), [0.3, TOP + 0.36, -0.12], [0, 0, 0], { flat: 1 }); m.visible = false; return m; });
  const word = sign(table, 0.56, 0.225, draw(640, 256, lettering('RRRING', BONE)), [0.31, TOP + 0.83, 0.05], [0, 0, 0], { flat: 1 }); word.visible = false;

  /* ── State ── */
  let phase = 'apps', view = 'idle', level = 'Easy', sum = LEVELS.Easy(), input = '', wrong = false, solved = false;
  let app = 'wakeme', shot = 0, pressed = -1, slideFrom = null, slideK = 1, minute = -1, dead = false;
  const images = new Map();
  let tw = tweens();
  const snap = () => ({ phase, level, q: sum.q, input, wrong, solved, app, shot, shots: SHOTS[app].length, caption: SHOTS[app][shot].text });
  const tell = () => { const s = snap(); api.emit('phone', s); return s; };

  /* ── The phone's screen: one canvas, repainted only when something changes ── */
  function paintShot(c, f, name, i, dx) {
    const { crop: [x, y, w, h], skew = 0 } = SHOTS[name][i], img = images.get(`${name}${i}`), k = W / w, slope = Math.tan((skew * Math.PI) / 180);
    c.save(); c.translate(dx, 0); c.fillStyle = name === 'wakeme' ? '#f7f5ee' : '#f7f7f5'; c.fillRect(0, 0, W, H);
    if (!img?.naturalWidth) { c.fillStyle = INK; fit(c, f, name === 'wakeme' ? 'WAKE ME' : 'MYRECON', 60, 440, 392, 150); c.restore(); return; }
    const iw = img.naturalWidth, end = Math.floor(h * k);
    c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.imageSmoothingQuality = 'high';
    c.save(); c.transform(k, k * slope, 0, k, -x * k, (-y - (slope * iw) / 2) * k); c.drawImage(img, 0, 0); c.restore();
    // Shorter screenshots run out before the glass does: carry their last row down to the edge.
    if (end < H) c.drawImage(img, x, y + h - 2, w, 1, 0, end - 2, W, H - end + 2);
    c.restore();
  }
  function paintScreen(c, w, h, f) {
    c.save(); c.scale(FINE, FINE); c.clearRect(0, 0, W, H); c.beginPath(); c.roundRect(0, 0, W, H, 46); c.clip();
    const now = ist(), hole = (fill) => { c.fillStyle = fill; c.beginPath(); c.arc(W / 2, 40, 13, 0, 7); c.fill(); };
    if (view === 'idle') {
      c.fillStyle = BONE; c.fillRect(0, 0, W, H); hole(INK);
      c.fillStyle = INK; fit(c, f, String(now.h % 12 || 12).padStart(2, '0'), 42, 96, W - 84, 376);
      c.fillStyle = '#d8261b'; fit(c, f, String(now.m).padStart(2, '0'), 42, 512, W - 84, 376);
      c.fillStyle = INK; c.font = `700 46px ${f.sans}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText('Hyderabad', 42, 976); c.textAlign = 'right'; c.fillText(now.h < 12 ? 'AM' : 'PM', W - 42, 976);
    } else if (view === 'shot') {
      if (slideFrom !== null && slideK < 1) { const e = ease(slideK), d = slideFrom.dir; paintShot(c, f, app, slideFrom.i, -d * e * W); paintShot(c, f, app, shot, d * (1 - e) * W); } else paintShot(c, f, app, shot, 0);
    } else if (view === 'awake') {
      c.fillStyle = INK; c.fillRect(0, 0, W, H); hole('#26272c'); c.fillStyle = RED; fit(c, f, 'ALARM', 42, 300, W - 84, 190); c.fillStyle = BONE; fit(c, f, 'OFF', 42, 524, W - 84, 300);
      c.font = `700 44px ${f.sans}`; c.textAlign = 'left'; c.fillText(now.text, 42, 906);
    } else {
      const loud = phase === 'ringing';
      c.fillStyle = loud ? RED : BONE; c.fillRect(0, 0, W, H); hole(INK);
      c.fillStyle = INK; c.textBaseline = 'alphabetic'; c.font = `700 32px ${f.sans}`; c.textAlign = 'left'; c.fillText(now.text, 40, 52); c.textAlign = 'right'; c.fillText('Wake Me', W - 40, 52);
      c.textAlign = 'center'; c.font = `700 35px ${f.sans}`; c.fillText('Solve it to stop the alarm', W / 2, 122);
      fit(c, f, sum.q, 38, 152, W - 76, 188, false);
      c.fillRect(38, 364, W - 76, 112); c.fillStyle = wrong ? INK : BONE; c.fillRect(46, 372, W - 92, 96);
      if (wrong) { c.fillStyle = BONE; c.textAlign = 'center'; c.font = `700 40px ${f.sans}`; c.fillText('Not quite. Try again', W / 2, 434); }
      else { c.fillStyle = INK; fit(c, f, input || '?', 60, 384, W - 120, 72, false); }
      KEYS.forEach((key, i) => {
        const [x, y] = keyBox(i), down = i === pressed, ok = key === 'ok';
        c.fillStyle = down !== ok ? BONE : INK; c.fillRect(x, y, KEY.w, KEY.h);
        c.fillStyle = c.strokeStyle = down !== ok ? INK : BONE; if (!loud) { c.lineWidth = 6; c.strokeRect(x + 3, y + 3, KEY.w - 6, KEY.h - 6); }
        const mx = x + KEY.w / 2, my = y + KEY.h / 2;
        if (ok) { c.lineWidth = 13; c.beginPath(); c.moveTo(mx - 28, my + 2); c.lineTo(mx - 7, my + 23); c.lineTo(mx + 30, my - 22); c.stroke(); }
        else if (key === 'del') { c.lineWidth = 8; c.beginPath(); c.moveTo(mx - 38, my); c.lineTo(mx - 14, my - 24); c.lineTo(mx + 36, my - 24); c.lineTo(mx + 36, my + 24); c.lineTo(mx - 14, my + 24); c.closePath(); c.moveTo(mx, my - 9); c.lineTo(mx + 18, my + 9); c.moveTo(mx + 18, my - 9); c.lineTo(mx, my + 9); c.stroke(); }
        else fit(c, f, key, x, y + 26, KEY.w, KEY.h - 52, false);
      });
    }
    c.restore();
  }
  const screen = sign(set, 0.33, 0.67, draw(W * FINE, H * FINE, paintScreen), [0, 0, 0.0275], [0, 0, 0], { flat: 1 });
  const paint = () => { if (!dead) screen.material.uniforms.uMap.value.repaint(paintScreen); };
  const mood = (m) => parts.face.material.uniforms.uMap.value.repaint(paintFace(m));
  const say = (text, color) => word.material.uniforms.uMap.value.repaint(lettering(text, color));
  function load() {
    if (images.size) return;
    Object.entries(SHOTS).forEach(([name, list]) => list.forEach((s, i) => { const img = new Image(); images.set(`${name}${i}`, img); img.onload = () => { if (view === 'shot' && name === app) paint(); }; img.src = s.src.src; }));
  }

  /* ── The alarm ── */
  let ringing = false, ringT = 0, since = 0, strikes = 0, power = 0, hop = 0, hopV = 0, squash = 0, squashV = 0, lean = 0, leanV = 0, wob = 0, wobV = 0, nod = 0, nodV = 0;
  const strike = (v = 1) => { tone({ from: 2120, to: 2070, time: 0.13, gain: 0.034 * v, type: 'triangle' }); tone({ from: 2860, to: 2820, time: 0.09, gain: 0.018 * v }); if (strikes % 3 === 0) noise({ time: 0.03, gain: 0.05 * v, from: 420 }); strikes++; };
  function ring_() {
    phase = 'ringing'; view = 'sum'; input = ''; wrong = false; solved = false; app = 'wakeme'; shot = 0; sum = LEVELS[level]();
    ringing = !api.still; ringT = -0.65; since = performance.now(); squashV = -1.4; say('RRRING', BONE); mood(api.still ? 'calm' : 'loud'); paint();
  }
  function hush() { ringing = false; lines.forEach((m) => { m.visible = false; }); word.visible = false; }
  function clunk() {
    thud(0.75); tone({ from: 640, to: 210, time: 0.16, gain: 0.11, type: 'triangle' }); noise({ time: 0.05, gain: 0.16, pass: 'bandpass', from: 1300, delay: 0.015 }); tone({ from: 1046, time: 0.32, gain: 0.05, delay: 0.17 }); tone({ from: 1568, time: 0.5, gain: 0.045, delay: 0.27 });
    if (api.still) return;
    squashV = -4.4; wobV = 5; nodV = 1.6; say('CLUNK', RED); word.visible = true;
    tw.run(0.75, (k) => { word.scale.setScalar(k < 0.16 ? 0.5 + (k / 0.16) * 0.65 : 1.15 - Math.min(1, (k - 0.16) / 0.14) * 0.15); word.rotation.z = 0; }, () => { word.visible = false; });
  }

  /* ── The two apps: the phone lifts out of its dock and turns round once, and changes while its back is showing ── */
  let turning = false, shown = '';
  const reveal = () => { view = 'shot'; shown = app; slideFrom = null; slideK = 1; paint(); };
  function turn() {
    if (api.still) { reveal(); return; }
    if (turning) return;
    turning = true; let swapped = false; noise({ time: 0.3, gain: 0.05, pass: 'bandpass', from: 500, to: 1600 });
    tw.run(1.2, (k) => {
      const back = (t) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
      set.rotation.y = k < 0.42 ? ease(k / 0.42) * Math.PI : k < 0.56 ? Math.PI : Math.PI + back((k - 0.56) / 0.44) * Math.PI;
      const up = Math.min(1, Math.sin(Math.PI * k) * 1.5); set.position.set(0, 0.375 + up * 0.07, up * 0.17);
      if (k > 0.48 && !swapped) { swapped = true; reveal(); }
    }, () => { turning = false; set.rotation.y = 0; set.position.set(0, 0.375, 0); nodV = 0.9; hopV += 0.12; thud(0.2); click(); if (shown !== app) turn(); });
  }
  let later = null;
  function settle() { tw = tweens(); later = null; turning = false; pressed = -1; slideK = 1; set.rotation.y = 0; set.position.set(0, 0.375, 0); }
  function toApps(wait) { phase = 'apps'; later?.(); later = null; if (wait) later = tw.run(wait, () => {}, () => { later = null; turn(); }); else turn(); }
  function solve() { solved = true; hush(); mood('happy'); clunk(); view = 'awake'; paint(); toApps(1.25); }

  function press(key) {
    if (phase === 'apps') return;
    pressed = KEYS.indexOf(key); tw.run(0.12, () => {}, () => { pressed = -1; if (view === 'sum') paint(); }); nodV -= 0.35;
    if (key === 'ok') {
      if (!input) { paint(); return; }
      if (Number(input) === sum.answer) { solve(); return; }
      wrong = true; input = ''; nodV = 2.2; tone({ from: 170, to: 110, time: 0.2, gain: 0.12, type: 'square' });
    } else { click(); wrong = false; input = key === 'del' ? input.slice(0, -1) : input.length >= 4 ? input : input + key; }
    paint();
  }
  const actions = {
    state() {},
    key: (k) => { if (KEYS.includes(k)) press(k); },
    level: (l) => { if (!LEVELS[l]) return; level = l; if (phase !== 'apps') { sum = LEVELS[l](); input = ''; wrong = false; click(); paint(); } },
    skip: () => { if (phase === 'apps') return; hush(); mood('calm'); click(); toApps(0); },
    ring: () => { settle(); ring_(); },
    app: (id) => { if (phase !== 'apps' || !SHOTS[id] || id === app) return; app = id; shot = 0; later?.(); later = null; turn(); },
    shot: (dir) => {
      if (phase !== 'apps' || turning || view !== 'shot') return;
      const n = SHOTS[app].length, from = shot; shot = (shot + dir + n) % n; click();
      if (api.still) { paint(); return; }
      slideFrom = { i: from, dir }; slideK = 0; nodV = -0.5;
      const mine = slideFrom; tw.run(0.3, (k) => { if (slideFrom === mine) { slideK = k; paint(); } });
    },
  };

  const invisible = new THREE.MeshBasicMaterial({ visible: false });
  const solid = (geo, parent, pos) => { const m = new THREE.Mesh(geo, invisible); m.position.set(...pos); parent.add(m); return m; };
  const hitCrate = solid(new THREE.BoxGeometry(1.1, TOP, 0.62), table, [0, TOP / 2, 0]), hitPhone = solid(new THREE.BoxGeometry(0.38, 0.76, 0.04), set, [0, 0, 0]), hitClock = solid(new THREE.BoxGeometry(0.44, 0.66, 0.18), clock, [0, 0.33, 0]);

  return {
    id: 'phone', label: 'Phone', group, sharp: true, hit: [screen, hitPhone, hitClock, hitCrate],
    anchor: new THREE.Vector3(3.1, 1.25, 2.45),
    view: { pos: [2.52, 1.2, 4.62], look: [2.95, 0.83, 2.5], fov: 34, portrait: { pos: [2.38, 1.42, 5.54], look: [3, 0.91, 2.5], fov: 45 } },
    onHover(on) { if (on) { load(); if (!api.still) { squashV = -1.3; wobV = 1.6; } } },
    onEnter() {
      load();
      if (phase !== 'apps') phase = 'apps';
      reveal();
    },
    onLeave() {
      hush(); settle();
      phase = 'apps'; view = 'idle'; if (!solved) mood('calm'); paint();
    },
    action(name, data) { if (!actions[name]) return undefined; actions[name](data); return name === 'state' ? snap() : tell(); },
    press(u, hit) {
      const on = hit?.object;
      if (on === screen && phase !== 'apps' && hit.uv) {
        const x = hit.uv.x * W, y = (1 - hit.uv.y) * H, i = KEYS.findIndex((_, n) => { const [a, b] = keyBox(n); return x >= a - 5 && x <= a + KEY.w + 5 && y >= b - 5 && y <= b + KEY.h + 5; });
        if (i >= 0) { press(KEYS[i]); tell(); }
      } else if (on === screen || on === hitPhone) { if (phase === 'apps') this.action('shot', 1); } else if (on === hitClock) { if (phase === 'apps') this.action('ring'); else { if (!api.still) { squashV = -3.4; wobV = 4; } if (!ringing) strike(1.3); } }
    },
    update(dt, t, { focused }) {
      tw.tick(dt);
      const now = ist();
      if (now.m !== minute) { minute = now.m; if (view === 'idle' || view === 'sum') paint(); }
      parts.hour.rotation.z = -(now.s / 43200) * Math.PI * 2; parts.minute.rotation.z = -(now.s / 3600) * Math.PI * 2;
      const sec = now.s % 60, tick = clamp((sec % 1) / 0.12); parts.second.rotation.z = api.still ? 0 : -((Math.floor(sec) - 1 + tick + Math.sin(tick * Math.PI) * 0.35) / 60) * Math.PI * 2;

      let loud = 0;
      if (ringing) {
        const was = ringT; ringT += dt; const beat = ringT % 1.5;
        loud = ringT > 0 && beat < 1.02 ? 1 : 0;
        if (loud && Math.floor(was / 0.083) !== Math.floor(ringT / 0.083)) strike();
        if (performance.now() - since > RING_FOR) { hush(); loud = 0; phase = 'quiet'; mood('tired'); squashV = -2; paint(); tell(); }
      }
      power = damp(power, loud, 26, dt); if (power < 0.004) power = 0;
      const shake = power;
      // Springs carry the weight: squash on the feet, a wagging hammer, a nodding phone.
      squashV += (-squash * 420 - squashV * 13) * dt; squash += squashV * dt; wobV += (-wob * 520 - wobV * 9) * dt; wob += wobV * dt;
      nodV += (-nod * 300 - nodV * 11) * dt; nod += nodV * dt; hopV += (-hop * 500 - hopV * 16) * dt; hop += hopV * dt; leanV += ((ringing ? Math.sin(t * 5.1) * 0.09 * shake : 0) - lean) * 90 * dt - leanV * 10 * dt; lean += leanV * dt;
      const s = clamp(squash, -0.24, 0.24), calm = solved && focused && !api.still && !ringing ? Math.sin(t * 1.5) * 0.012 : 0;
      clock.scale.set(1 - s * 0.55, 1 + s + calm, 1 - s * 0.55);
      clock.position.set(0.3 + Math.sin(t * 61) * 0.006 * shake + lean * 0.12, TOP + Math.abs(Math.sin(t * 37)) * 0.02 * shake, 0.07);
      clock.rotation.z = Math.sin(t * 71) * 0.05 * shake + lean + calm;
      parts.hammer.rotation.z = shake > 0.05 ? Math.sin(t * 76) * 0.27 * shake : clamp(wob, -0.25, 0.25);
      table.position.set(0, Math.abs(Math.sin(t * 43)) * 0.005 * shake + Math.max(0, hop), 0); table.rotation.z = Math.sin(t * 57) * 0.0035 * shake;
      tilt.rotation.z = Math.sin(t * 67) * 0.011 * shake; tilt.rotation.x = -0.24 + clamp(nod, -0.1, 0.1) * 0.6;
      if (ringing) {
        const on = shake > 0.4, flip = Math.floor(t * 13) % 2;
        lines[0].visible = on && !flip; lines[1].visible = on && !!flip; word.visible = on;
        word.scale.setScalar(0.94 + (flip ? 0.07 : 0)); word.rotation.z = flip ? 0.035 : -0.035;
      }
    },
    dispose() { dead = true; ringing = false; images.forEach((i) => { i.onload = null; }); },
  };
}
