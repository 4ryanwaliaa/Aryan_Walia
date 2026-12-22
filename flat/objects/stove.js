/* The kitchen counter. Projects are cooked out of the technologies they are really made of: throw
   ingredients in the pot, the lid goes on, three whistles, and the finished project is served.
   This file owns the pot and every rule about it. The card (components/flat/Kitchen.js) only shows
   what the 'stove' event says and sends actions back. */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { projects } from '../../components/portfolioData';
import { tone, noise, click } from '../sound';
import { THREE, INK, BONE, RED, ink, line, soften, put as ink3d, box, cyl, ball, ring, lathe, pipe, slab, sign, draw, bake, shadow, damp, clamp, tweens } from '../kit';

/* ── Pantry ── */
const NOT_TECH = ['Privacy', 'MyOSINT engine', 'Browser-local analysis'];
const GROUPS = [
  ['Languages', 'CODE', ['Python', 'TypeScript', 'JavaScript', 'Kotlin', 'Java']],
  ['Web and apps', 'WEB', ['Next.js', 'Flask', 'Tailwind CSS', 'REST APIs', 'JSON-LD', 'Android', 'PySide6']],
  ['Cloud and services', 'CLOUD', ['Firebase', 'Vercel', 'Render', 'Razorpay', 'Cloudflare DNS']],
  ['Security', 'SECURITY', ['Nmap', 'WinRM', 'SARIF', 'NIST CSF 2.0']],
  ['Machine learning', 'ML', ['PyTorch', 'ONNX', 'onnxruntime-web', 'Computer Vision', 'scikit-learn', 'Random Forest', 'Pandas']],
];
const recipes = projects.map((p) => ({ id: p.id, name: p.name, need: [...new Set(p.tech.filter((t) => !NOT_TECH.includes(t)).map((t) => t.replace(/^Next\.js \d+$/, 'Next.js')))] })).filter((r) => r.need.length);
const all = [...new Set(recipes.flatMap((r) => r.need))], known = GROUPS.flatMap((g) => g[2]), extra = all.filter((t) => !known.includes(t));
const groups = GROUPS.map(([name, jar, items]) => ({ name, jar, items: items.filter((t) => all.includes(t)) }));
if (extra.length) groups.push({ name: 'Also used', jar: 'MORE', items: extra });
const jarOf = (t) => groups.findIndex((g) => g.items.includes(t)) % GROUPS.length;

/* One line weight, so baked parts share their lines too. w: 0 leaves the line off. */
const put = (parent, geo, mat, pos, rot, w = 1) => ink3d(parent, geo, mat, pos, rot, !w ? 0 : 1.1);

/* ── Places (metres, world) ── */
const POT = [2.6, 1.03, 0.38], PAN = [3.12, 1.03, 0.36], RIM = 0.25, HOOK = [2.98, 1.352, 0.075];
const JARS = GROUPS.map((_, i) => 1.63 + i * 0.152), KNOBS = [[2.6, 0.955, 0.575], [3.12, 0.955, 0.575]];
const LEVELS = [0, 0.32, 0.58, 0.86], SLOTS = 8, CARTON = [0.13, 0.17, 0.06];
const bez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
const back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;

/* ── Print ── */
const fitText = (c, text, x, y, w, size, face) => { c.font = `400 ${size}px ${face}`; const m = c.measureText(text).width; if (m > w) c.font = `400 ${Math.floor((size * w) / m)}px ${face}`; c.fillText(text, x, y); };
const COLS = 4, ROWS = Math.ceil(all.length / COLS), CW = 240, CH = 314;
function cartons(c, W, H, f) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  all.forEach((t, i) => {
    const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH, [side, panel, text, flap] = [[RED, BONE, INK, INK], [BONE, INK, BONE, RED], ['#232428', RED, INK, BONE], [BONE, RED, INK, INK], [RED, INK, BONE, BONE]][jarOf(t)];
    c.fillStyle = side; c.fillRect(x, y, CW, CH);
    c.fillStyle = flap; c.fillRect(x + 24, y, CW - 24, 34); c.fillRect(x + 24, y + CH - 16, CW - 24, 16);
    c.fillStyle = panel; c.fillRect(x + 24, y + 56, CW - 48, CH - 98);
    c.fillStyle = text;
    const words = t.length > 8 ? t.split(/[\s]|(?<=-)/) : [t], step = words.length > 2 ? 62 : 82;
    words.forEach((w, k) => fitText(c, w, x + CW / 2, y + 56 + (CH - 98) / 2 + 6 + (k - (words.length - 1) / 2) * step, CW - 70, words.length > 2 ? 62 : 84, f.display));
  });
}
const PR = 1024;
function printed(c, W, H, f) {
  c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
  GROUPS.forEach(([, t], i) => { const y = i * 130; c.fillStyle = RED; c.fillRect(0, y, 380, 130); c.fillStyle = BONE; c.fillRect(0, y + 10, 380, 6); c.fillRect(0, y + 114, 380, 6); fitText(c, t, 190, y + 71, 330, 92, f.display); });
  // A red check kitchen cloth.
  c.fillStyle = RED; c.fillRect(420, 0, 600, 860);
  c.fillStyle = BONE; for (let i = 0; i < 6; i++) { c.fillRect(456 + i * 100, 0, 12, 860); c.fillRect(478 + i * 100, 0, 5, 860); } for (let j = 0; j < 8; j++) { c.fillRect(420, 40 + j * 100, 600, 12); c.fillRect(420, 62 + j * 100, 600, 5); }
  c.fillRect(420, 770, 600, 90); c.fillStyle = INK; c.fillRect(420, 790, 600, 16); c.fillRect(420, 820, 600, 16);
  c.fillStyle = RED; c.fillRect(0, 700, 380, 200); c.fillStyle = BONE; c.font = `400 170px ${f.display}`; c.fillText('LPG', 190, 812);
}
const burst = (word, color) => draw(512, 384, (c, W, H, f) => {
  const star = (k, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = (i % 2 ? 0.64 : 1) * k * (0.9 + 0.1 * Math.sin(i * 4.7)); c.lineTo(W / 2 + Math.cos(a) * r * W * 0.48, H / 2 + Math.sin(a) * r * H * 0.48); } c.closePath(); c.fill(); };
  star(1, INK); star(0.9, color); c.translate(W / 2, H / 2); c.rotate(-0.1); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, word, 0, 8, 290, 130, f.display); c.setTransform(1, 0, 0, 1, 0, 0);
});
function broth(c, W) {
  const m = W / 2; c.fillStyle = RED; c.fillRect(0, 0, W, W); c.lineCap = 'round';
  [['#8f1a13', 34, 0], ['#8f1a13', 22, 2.1], [BONE, 9, 1.1], [BONE, 7, 4.2]].forEach(([col, w, a0]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 46; i++) { const a = a0 + i * 0.105, r = 26 + i * 4.6; c.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); } c.stroke(); });
}

/* Many copies of one shape in two draw calls. set(i, position, quaternion, scale), then show(count). */
function swarm(parent, geo, mat, max, w = 1) {
  const m = new THREE.InstancedMesh(soften(geo), mat, max); m.frustumCulled = false; parent.add(m);
  let o = null; if (w) { o = new THREE.InstancedMesh(geo, line(INK, w), max); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; parent.add(o); }
  const x = new THREE.Matrix4();
  return { set(i, p, q, s) { m.setMatrixAt(i, x.compose(p, q, s)); }, show(n) { m.count = n; m.visible = n > 0; if (o) { o.count = n; o.visible = n > 0; } m.instanceMatrix.needsUpdate = true; } };
}

function buildCounter(group) {
  const g = new THREE.Group(); group.add(g);
  const bone = ink(BONE, '#a2584a', { lit: 0.24 }), steel = ink('#d8d2c6', '#6a4a46', { shine: 1, lit: 0.24 }), dark = ink('#26272c', INK, { rim: 0.7 }), red = ink(RED, '#7c1511', { lit: 0.2 }), wood = ink('#dcb48c', '#8a3f33', { lit: 0.15 });
  const print = ink('#fff', undefined, { map: draw(PR, PR, printed), lit: 0.75 });
  const uv = (geo, [x, y, w, h]) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (x + a.getX(i) * w) / PR, 1 - (y + (1 - a.getY(i)) * h) / PR); return geo; };
  const flat = (w, h, r) => uv(new THREE.PlaneGeometry(w, h), r);

  // Carcass, with an open bay on the left for the gas cylinder.
  put(g, box(1.92, 0.77, 0.55, 0), dark, [2.94, 0.485, 0.285]);
  put(g, box(1.88, 0.1, 0.48, 0), dark, [2.94, 0.05, 0.25], [0, 0, 0], 0);
  put(g, box(0.04, 0.87, 0.57, 0), bone, [1.52, 0.435, 0.29]);
  put(g, box(0.46, 0.87, 0.02, 0), dark, [1.76, 0.435, 0.02], [0, 0, 0], 0);
  put(g, box(2.46, 0.05, 0.64, 0), dark, [2.7, 0.895, 0.32], [0, 0, 0], 1);
  put(g, box(2.46, 0.022, 0.012, 0), bone, [2.7, 0.893, 0.642], [0, 0, 0], 0);
  const front = (x, y, w, h) => { put(g, box(w, h, 0.028, 0), bone, [x, y, 0.574]); put(g, box(w - 0.13, h - 0.13, 0.01, 0), bone, [x, y, 0.59]); };
  const bar = (x, y, w) => { put(g, cyl(0.009, 0.009, w, 8), dark, [x, y, 0.632], [0, 0, Math.PI / 2]); [-1, 1].forEach((s) => put(g, box(0.014, 0.014, 0.04, 0), dark, [x + s * (w / 2 - 0.03), y, 0.61], [0, 0, 0], 0)); };
  [2.32, 2.935].forEach((x) => { front(x, 0.485, 0.59, 0.73); bar(x, 0.8, 0.34); [0.2, 0.68].forEach((y) => put(g, cyl(0.008, 0.008, 0.05, 6), dark, [x + (x < 2.6 ? -0.297 : 0.297), y, 0.59], [0, 0, 0], 0)); });
  [0.73, 0.49, 0.24].forEach((y, i) => { put(g, box(0.62, i ? 0.235 : 0.215, 0.028, 0), bone, [3.565, y, 0.574]); bar(3.565, y + 0.03, 0.22); });

  // Kitchen cloth over a door handle.
  put(g, flat(0.21, 0.4, [420, 0, 600, 860]), print, [2.99, 0.615, 0.652], [-0.03, 0, 0.015], 0.8);
  put(g, cyl(0.016, 0.016, 0.21, 10), red, [2.99, 0.806, 0.636], [0, 0, Math.PI / 2 + 0.015]);

  // LPG cylinder, regulator and hose.
  put(g, lathe([[0, 0.05], [0.1, 0.05], [0.15, 0.08], [0.168, 0.14], [0.168, 0.4], [0.15, 0.48], [0.1, 0.53], [0, 0.55]], 24), red, [1.765, 0, 0.32], [0, 0, 0], 1);
  put(g, cyl(0.12, 0.125, 0.07, 20), dark, [1.765, 0.035, 0.32]);
  put(g, ring(0.09, 0.011, 20), red, [1.765, 0.66, 0.32], [Math.PI / 2, 0, 0]);
  [0.5, 2.6, 4.7].forEach((a) => put(g, box(0.034, 0.14, 0.012, 0), red, [1.765 + Math.sin(a) * 0.09, 0.59, 0.32 + Math.cos(a) * 0.09], [0, a, 0]));
  put(g, cyl(0.022, 0.028, 0.1, 10), steel, [1.765, 0.59, 0.32]); put(g, cyl(0.04, 0.04, 0.045, 14), dark, [1.765, 0.655, 0.32]);
  put(g, pipe([[1.79, 0.66, 0.33], [1.88, 0.68, 0.4], [1.94, 0.76, 0.34], [1.93, 0.88, 0.2]], 0.011, 14), bone);
  put(g, uv(new THREE.CylinderGeometry(0.1695, 0.1695, 0.13, 10, 1, true, -0.65, 1.3), [0, 700, 380, 200]), print, [1.765, 0.27, 0.32], [0, 0, 0], 0);

  // One row of tiles, the spice shelf and its five jars.
  for (let i = 0; i < 20; i++) put(g, box(0.118, 0.118, 0.014, 0), i % 2 ? dark : bone, [1.56 + i * 0.12, 0.98, 0.007], [0, 0, 0], 0);
  put(g, box(0.8, 0.028, 0.16, 0), wood, [1.935, 1.06, 0.085]);
  [1.6, 2.27].forEach((x) => put(g, slab([[0, 0], [0.12, 0], [0, -0.09]], 0.016), dark, [x + 0.008, 1.046, 0.01], [0, -Math.PI / 2, 0]));
  const jar = lathe([[0, 0], [0.06, 0], [0.066, 0.012], [0.066, 0.135], [0.055, 0.165]], 14);
  JARS.forEach((x, i) => {
    put(g, jar, i % 2 ? steel : bone, [x, 1.074, 0.088]); put(g, cyl(0.061, 0.061, 0.034, 14), dark, [x, 1.252, 0.088]); put(g, cyl(0.02, 0.026, 0.016, 10), red, [x, 1.277, 0.088], [0, 0, 0], 0.7);
    put(g, uv(new THREE.CylinderGeometry(0.0675, 0.0675, 0.076, 10, 1, true, -0.95, 1.9), [0, i * 130, 380, 130]), print, [x, 1.145, 0.088], [0, 0, 0], 0);
  });

  // Rail with a spatula and a skimmer. The ladle on it is a moving part.
  put(g, cyl(0.009, 0.009, 0.66, 8), steel, [3.2, 1.37, 0.075], [0, 0, Math.PI / 2]);
  [2.89, 3.51].forEach((x) => { put(g, cyl(0.022, 0.022, 0.014, 12), steel, [x, 1.37, 0.007], [Math.PI / 2, 0, 0]); put(g, cyl(0.008, 0.008, 0.075, 6), steel, [x, 1.37, 0.04], [Math.PI / 2, 0, 0], 0.7); });
  [3.17, 3.36].forEach((x, i) => {
    put(g, ring(0.016, 0.004, 10), steel, [x, 1.355, 0.075], [0, Math.PI / 2, 0], 0.6);
    put(g, box(0.02, 0.21, 0.008, 0), steel, [x, 1.235, 0.075]); put(g, box(0.028, 0.09, 0.014, 0), red, [x, 1.29, 0.075]);
    if (i) { put(g, cyl(0.058, 0.058, 0.01, 20), steel, [x, 1.09, 0.078], [Math.PI / 2, 0, 0]); [[0, 0], [0.028, 0], [-0.028, 0], [0, 0.028], [0, -0.028]].forEach(([a, b]) => put(g, cyl(0.007, 0.007, 0.012, 7), dark, [x + a, 1.09 + b, 0.079], [Math.PI / 2, 0, 0], 0)); }
    else { put(g, slab([[-0.036, 0], [0.036, 0], [0.044, 0.1], [-0.044, 0.1]], 0.008), steel, [x, 1.035, 0.072]); [-0.018, 0, 0.018].forEach((a) => put(g, box(0.007, 0.055, 0.004, 0), dark, [x + a, 1.085, 0.082], [0, 0, 0], 0)); }
  });

  // Hob: steel body, cast iron grates.
  put(g, box(1.14, 0.07, 0.44, 0.012), steel, [2.86, 0.955, 0.35], [0, 0, 0], 1.1);
  [POT, PAN].forEach(([x, , z], i) => {
    put(g, cyl(0.1, 0.105, 0.008, 22), dark, [x, 0.993, z], [0, 0, 0], 0); put(g, cyl(0.055, 0.062, 0.022, 18), dark, [x, 1.004, z]); put(g, cyl(0.036, 0.036, 0.008, 14), i ? steel : red, [x, 1.018, z], [0, 0, 0], 0.7);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; put(g, box(0.13, 0.016, 0.016, 0), dark, [x + Math.cos(a) * 0.115, 1.02, z + Math.sin(a) * 0.115], [0, -a, 0], 0.8); put(g, box(0.016, 0.035, 0.016, 0), dark, [x + Math.cos(a) * 0.175, 1.007, z + Math.sin(a) * 0.175], [0, -a, 0], 0.8); }
  });
  KNOBS.forEach(([x, y]) => { for (let k = 0; k < 4; k++) { const a = -2.2 + k * 1.05; put(g, box(0.007, 0.007, 0.004, 0), dark, [x + Math.sin(a) * 0.046, y - Math.cos(a) * -0.03, 0.571], [0, 0, 0], 0); } });

  // Frying pan.
  put(g, lathe([[0, 0], [0.13, 0], [0.165, 0.045], [0.172, 0.045], [0.172, 0.052], [0.158, 0.052], [0.126, 0.012], [0, 0.012]], 28), dark, PAN, [0, 0, 0], 1.2);
  put(g, box(0.22, 0.02, 0.032, 0), dark, [PAN[0] + 0.24, 1.085, PAN[2] + 0.14], [0, -0.52, 0.14]); put(g, box(0.09, 0.024, 0.037, 0.008), red, [PAN[0] + 0.31, 1.096, PAN[2] + 0.18], [0, -0.52, 0.14]);

  // Chopping board, knife and two chillies.
  const b = new THREE.Group(); b.position.set(1.88, 0.92, 0.42); b.rotation.y = 0.1; g.add(b);
  put(b, box(0.5, 0.03, 0.27, 0), wood, [0, 0.016, 0], [0, 0, 0], 1.1); put(b, cyl(0.018, 0.018, 0.004, 14), dark, [-0.215, 0.032, 0], [0, 0, 0], 0);
  put(b, slab([[0, 0], [0.2, 0], [0.23, 0.02], [0.19, 0.05], [0, 0.055]], 0.005), steel, [-0.06, 0.034, 0.075], [-Math.PI / 2, 0, 0.12]);
  put(b, box(0.12, 0.022, 0.03, 0), dark, [-0.12, 0.046, 0.055], [0, 0.12, 0]); [-0.15, -0.095].forEach((x) => put(b, cyl(0.005, 0.005, 0.004, 7), steel, [x, 0.059, 0.055 + (x + 0.12) * -0.12], [0, 0, 0], 0));
  [[-0.02, -0.06, 0.1], [0.1, -0.075, -0.25]].forEach(([x, z, r]) => { const c = new THREE.Group(); c.position.set(x, 0.045, z); c.rotation.y = r; b.add(c); const body = pipe([[0, 0, 0], [0.05, 0.004, 0.006], [0.1, 0, 0.026]], 0.013, 8); put(c, body, red); put(c, ball(0.013, 8, 6), red, [0, 0, 0], [0, 0, 0], 0.8); put(c, new THREE.ConeGeometry(0.013, 0.03, 7), red, [0.108, 0, 0.031], [Math.PI / 2 - 0.2, 0, -1.25], 0.8); put(c, pipe([[-0.012, 0, 0], [-0.025, 0.004, 0], [-0.034, 0.012, 0]], 0.004, 5), dark, [0, 0, 0], [0, 0, 0], 0.6); });

  // Masala box and two steel tumblers.
  put(g, lathe([[0, 0], [0.15, 0], [0.155, 0.01], [0.155, 0.06], [0.147, 0.06], [0.147, 0.012], [0, 0.012]], 28), steel, [3.7, 0.92, 0.42]);
  for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI * 2, r = i < 6 ? 0.093 : 0; put(g, cyl(0.041, 0.038, 0.042, 10), steel, [3.7 + Math.cos(a) * r, 0.955, 0.42 + Math.sin(a) * r], [0, 0, 0], 0.7); put(g, cyl(0.034, 0.034, 0.004, 10), [red, bone, wood, red, dark, bone, red][i], [3.7 + Math.cos(a) * r, 0.978, 0.42 + Math.sin(a) * r], [0, 0, 0], 0); }
  [[3.62, 0.13], [3.76, 0.12]].forEach(([x, z]) => put(g, lathe([[0, 0], [0.036, 0], [0.046, 0.12], [0.05, 0.125], [0.042, 0.125], [0.034, 0.02], [0, 0.02]], 18), steel, [x, 0.92, z]));
  bake(g);
  shadow(group, 2.9, 1.2, [2.7, 0.005, 0.62]);
  return { bone, steel, dark, red };
}

export default function stove(api) {
  const still = api.still, group = new THREE.Group(), { bone, steel, dark, red } = buildCounter(group);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q0 = new THREE.Quaternion(), UP = V(0, 1, 0);

  // Pot. Everything inside it is in pot space, so it all rocks together.
  const pot = new THREE.Group(), shell = new THREE.Group(); pot.position.set(...POT); pot.add(shell); group.add(pot);
  put(shell, lathe([[0, 0], [0.18, 0], [0.21, 0.02], [0.222, 0.07], [0.222, 0.225], [0.238, 0.238], [0.238, RIM], [0.214, RIM], [0.208, 0.23], [0.205, 0.03], [0, 0.022]], 40), bone, [0, 0, 0], [0, 0, 0], 1.5);
  put(shell, cyl(0.2245, 0.2245, 0.062, 40, true), red, [0, 0.12, 0], [0, 0, 0], 0); [0.158, 0.082].forEach((y) => put(shell, cyl(0.2247, 0.2247, 0.008, 40, true), dark, [0, y, 0], [0, 0, 0], 0));
  put(shell, ring(0.228, 0.0095, 40), dark, [0, RIM, 0], [Math.PI / 2, 0, 0], 0);
  [-1, 1].forEach((s) => { put(shell, pipe([[s * 0.215, 0.2, -0.062], [s * 0.285, 0.212, -0.05], [s * 0.298, 0.214, 0], [s * 0.285, 0.212, 0.05], [s * 0.215, 0.2, 0.062]], 0.0145, 16), dark, [0, 0, 0], [0, 0, 0], 1.2); [-0.062, 0.062].forEach((z) => put(shell, box(0.02, 0.05, 0.034, 0), dark, [s * 0.212, 0.198, z])); });
  bake(shell);
  const soup = put(pot, new THREE.CircleGeometry(0.207, 36), ink('#fff', undefined, { map: draw(512, 512, broth), flat: 1 }), [0, 0.1, 0], [-Math.PI / 2, 0, 0], 0);

  // Lid. The red weight on top is the whistle: it is one of the knob shapes, so it costs nothing extra.
  const lid = new THREE.Group(); group.add(lid);
  put(lid, lathe([[0.238, 0], [0.243, 0.006], [0.243, 0.016], [0.2, 0.034], [0.11, 0.054], [0.03, 0.06], [0, 0.06]], 40), bone, [0, 0, 0], [0, 0, 0], 1.4);
  put(lid, cyl(0.2445, 0.2445, 0.011, 40, true), dark, [0, 0.011, 0], [0, 0, 0], 0); put(lid, cyl(0.232, 0.232, 0.004, 32), dark, [0, 0.002, 0], [0, 0, 0], 0);
  put(lid, cyl(0.014, 0.034, 0.024, 14), dark, [0, 0.068, 0]);
  [-1, 1].forEach((s) => put(lid, pipe([[s * 0.1, 0.05, 0], [s * 0.115, 0.088, 0], [s * 0.165, 0.082, 0], [s * 0.185, 0.034, 0]], 0.0115, 12), dark, [0, 0, 0], [0, 0, 0], 1.1));
  bake(lid);

  // Ladle: its origin is the hook, the bowl hangs below.
  const ladle = new THREE.Group(); group.add(ladle);
  const spoon = ink('#d8d2c6', '#6a4a46', { shine: 1, lit: 0.24, side: THREE.DoubleSide });
  put(ladle, box(0.02, 0.27, 0.009, 0), spoon, [0, -0.145, 0]); put(ladle, ring(0.014, 0.004, 10), spoon, [0, 0.002, 0]);
  put(ladle, new THREE.SphereGeometry(0.05, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), spoon, [0, -0.27, 0.035]);
  bake(ladle);

  // Knobs and whistle weight, flames and splashes, steam: each a swarm.
  const grip = mergeGeometries([cyl(0.03, 0.034, 0.024, 16), new THREE.BoxGeometry(0.016, 0.034, 0.058).translate(0, 0.012, 0)].map((k) => k.toNonIndexed()));
  const knobs = swarm(group, grip, red, 3, 1);
  const drop = lathe([[0, 0], [0.34, 0.07], [0.5, 0.25], [0.4, 0.5], [0.16, 0.8], [0, 1]], 7);
  const fire = swarm(group, drop, ink(RED, RED, { flat: 1 }), 42, 1), core = swarm(group, drop, ink(BONE, BONE, { flat: 1 }), 24, 0);
  const cloud = mergeGeometries([[0, 0, 0, 0.5], [0.46, -0.08, 0.06, 0.36], [-0.45, -0.1, 0.04, 0.38], [0.2, 0.36, 0, 0.36], [-0.24, 0.3, 0.05, 0.33]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 9, 6).translate(x, y, z)));
  const steam = swarm(group, cloud, ink(BONE, '#c08e7f', { lit: 0.3 }), 26, 1);

  // Cartons: eight boxes in one mesh. Their corners are written by hand, so all of them cost two draw calls.
  const unit = soften(new THREE.BoxGeometry(...CARTON)), N = unit.attributes.position.count, geo = new THREE.BufferGeometry(), idx = [];
  ['position', 'normal', 'aSoft'].forEach((k) => geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(SLOTS * N * 3), 3).setUsage(THREE.DynamicDrawUsage)));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(SLOTS * N * 2), 2));
  for (let s = 0; s < SLOTS; s++) for (let i = 0; i < unit.index.count; i++) idx.push(unit.index.getX(i) + s * N);
  geo.setIndex(idx);
  const packs = new THREE.Mesh(geo, ink('#fff', '#7a4640', { map: draw(COLS * CW, ROWS * CH, cartons), lit: 0.42 })); packs.frustumCulled = false; packs.visible = false;
  const packLine = new THREE.Mesh(geo, line(INK, 1.2)); packLine.frustumCulled = false; packs.add(packLine); group.add(packs);
  const slots = Array.from({ length: SLOTS }, (_, i) => ({ i, name: null }));
  function print(s) {
    const n = all.indexOf(s.name), u0 = (n % COLS) / COLS, v1 = 1 - Math.floor(n / COLS) / ROWS, from = unit.attributes.uv, to = geo.attributes.uv;
    for (let i = 0; i < N; i++) { const face = i >= 16; to.setXY(s.i * N + i, u0 + (face ? 0.02 + from.getX(i) * 0.96 : 0.05) / COLS, v1 - (face ? 1 - from.getY(i) : 0.4) / ROWS); }
    to.needsUpdate = true;
  }

  // The plate a finished project is served on.
  const plate = new THREE.Group(); plate.visible = false; group.add(plate);
  put(plate, lathe([[0, 0], [0.17, 0], [0.25, 0.028], [0.258, 0.028], [0.258, 0.036], [0.245, 0.038], [0.165, 0.012], [0, 0.012]], 44), bone, [0, 0, 0], [Math.PI / 2, 0, 0], 1.5);
  put(plate, new THREE.RingGeometry(0.206, 0.222, 44), red, [0, 0, 0.031], [0, 0, 0], 0); put(plate, new THREE.RingGeometry(0.13, 0.15, 44), red, [0, 0, -0.001], [0, Math.PI, 0], 0);
  bake(plate);
  const menu = draw(640, 640, () => {}), menuSign = sign(plate, 0.4, 0.4, menu, [0, 0, 0.034], [0, 0, 0], { flat: 1 }); menuSign.material.polygonOffset = true;
  let logos = {}, picture = null, onDark = false;
  const paintMenu = (name) => menu.repaint((c, W, H, f) => {
    c.clearRect(0, 0, W, H);
    if (picture) {
      const k = Math.min(340 / picture.width, 340 / picture.height), w = picture.width * k, h = picture.height * k;
      if (onDark) { c.fillStyle = INK; c.beginPath(); c.roundRect((W - w) / 2 + 3, 245 - h / 2 + 3, w - 6, h - 6, w * 0.24); c.fill(); }
      c.drawImage(picture, (W - w) / 2, 245 - h / 2, w, h);
    }
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, name, W / 2, picture ? 484 : 330, picture ? 430 : 540, 104, f.display);
  });
  function loadLogo({ id, name }) {
    picture = null; onDark = id === 'mypentest'; paintMenu(name); if (!logos[id]) return; // that logo is see-through and drawn for dark
    const im = new Image(), g = gen; im.onload = () => { if (g === gen) { if (!im.width) { im.width = 300; im.height = 300; } picture = im; paintMenu(name); } }; im.src = logos[id];
  }

  const pops = { plop: burst('PLOP', BONE), hiss: burst('PSSST', BONE) };
  Object.keys(pops).forEach((k) => { const m = sign(group, 0.36, 0.27, pops[k], [0, 0, 0], [0, 0, 0], { flat: 1 }); m.visible = false; m.material.depthTest = false; m.renderOrder = 9; pops[k] = m; });

  /* ── State ── */
  let tw = tweens(), gen = 0, focused = false;
  let phase = 'idle', inPot = [], dish = null, had = [], whistle = 0, chosen = 0;
  let level = 1, panLevel = 0, heat = LEVELS[1], panHeat = 0, boost = 0;
  let rx = 0, rz = 0, vx = 0, vz = 0, swirl = 0, spin = 0, soupY = 0.1, sink = 0, press = 0, jump = 0;
  let lidK = 0, ladleK = 0, ladleA = 0, ladleBusy = false, plateK = 0, plateSpin = 0, puffIn = 0, rattleIn = 0, hovered = false;
  let puffs = [], drops = [], fresh = [], stirs = 0, flights = 0;
  const angles = [0, 0];

  // Anything queued belongs to one pot. Emptying it starts a new generation and the old steps die.
  const run = (s, fn, done) => { const g = gen; tw.run(still ? 0.01 : s, (k) => { if (g === gen) fn?.(k); }, () => { if (g === gen) done?.(); }); };
  const wait = (s, done) => run(s, null, done);
  const hold = (s, done) => { const g = gen; tw.run(s, () => {}, () => { if (g === gen) done(); }); }; // keeps its length under reduced motion
  const matches = () => recipes.map((r) => ({ id: r.id, name: r.name, total: r.need.length, missing: r.need.filter((t) => !inPot.includes(t)) }))
    .map((r) => ({ ...r, got: r.total - r.missing.length })).filter((r) => r.got).sort((a, b) => b.got - a.got || a.missing.length - b.missing.length);
  const state = () => ({ phase, pot: [...inPot], matches: matches(), dish: dish && { id: dish.id, name: dish.name, had: [...had], need: dish.need }, whistle, level, panLevel });
  const tell = () => api.emit('stove', state());

  /* ── Effects ── */
  function puff(x, y, z, { vy = 0.35, out = 0.1, size = 0.06, life = 0.9, vx: side = 0 } = {}) {
    if (still || puffs.length >= 26) return;
    puffs.push({ p: V(x, y, z), v: V(side + (Math.random() - 0.5) * out, vy * (0.8 + Math.random() * 0.4), 0.12 + Math.random() * out), size: size * (0.75 + Math.random() * 0.5), life: life * (0.8 + Math.random() * 0.4), t: 0, turn: Math.random() * 6 });
  }
  function splash(x, z) {
    if (still) return;
    for (let i = 0; i < 9 && drops.length < 18; i++) { const a = (i / 9) * Math.PI * 2 + Math.random() * 0.5; drops.push({ p: V(x, POT[1] + soupY + 0.03, z), v: V(Math.cos(a) * 0.55, 1.35 + Math.random() * 0.7, Math.sin(a) * 0.4 + 0.12), t: 0 }); }
  }
  function pop(name, x, y, z, size = 1) {
    if (still) return;
    const m = pops[name], turn = (Math.random() - 0.5) * 0.35; m.position.set(x, y, z); m.rotation.z = turn; m.visible = true;
    run(0.5, (k) => { m.scale.setScalar(size * (0.3 + 0.7 * back(Math.min(1, k * 4)) + k * 0.1)); }, () => { m.visible = false; });
  }
  const clang = (g = 1) => { tone({ from: 640, to: 600, time: 0.22, gain: 0.12 * g, type: 'triangle' }); tone({ from: 1730, to: 1660, time: 0.14, gain: 0.05 * g, type: 'triangle' }); noise({ time: 0.05, gain: 0.16 * g, pass: 'bandpass', from: 1900 }); };
  const moveLid = (to, s, done) => { const a = lidK; if (a === to) { done?.(); return; } run(s, (k) => { lidK = a + (to - a) * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); }, done); };
  const ladleHome = () => { stirs++; ladleBusy = false; const l = ladleK; if (l) run(0.22, (k) => { ladleK = l * (1 - k); }); };
  const closeLid = (done) => moveLid(0, 0.42, () => { clang(); vz += 0.9; vx += 0.6; jump = Math.max(jump, 0.4); done?.(); });

  /* ── Cooking ── */
  function launch(name, done) {
    if (!level) { level = 1; click(); }
    const free = slots.find((s) => !s.name) || slots.filter((s) => s.mode === 'float').sort((a, b) => a.born - b.born)[0] || slots[0];
    const j = jarOf(name); let a = 0.6 + free.i * 2.4;
    const id = ++flights; Object.assign(free, { name, id, mode: 'fly', k: 0, born: performance.now(), a, r: 0.11 + (free.i % 2) * 0.022, from: V(JARS[j], 1.24, 0.13), dip: 0, tilt: Math.sin(free.i * 2.1 + 0.4) * 0.3, turn: Math.sin(free.i * 3.3) * 0.35 }); print(free);
    inPot.push(name); noise({ time: 0.16, gain: 0.07, pass: 'bandpass', from: 500, to: 1700 });
    run(0.62, (k) => { if (free.id === id) free.k = k; }, () => {
      if (free.id !== id) return; // fished out, or its place was taken, while it was in the air
      a = free.a + spin; free.mode = 'float'; free.dip = 1;
      const x = POT[0] + Math.cos(a) * free.r, z = POT[2] + Math.sin(a) * free.r;
      splash(x, z); pop('plop', POT[0] + 0.3, 1.5, 0.72, 0.8); vz += (x > POT[0] ? -1 : 1) * 1.15; vx += 0.8; heat += 0.25; swirl += 0.6;
      tone({ from: 330, to: 74, time: 0.17, gain: 0.34 }); noise({ time: 0.2, gain: 0.16, pass: 'bandpass', from: 1300, to: 380, delay: 0.02 });
      done?.();
    });
  }
  const flying = () => slots.some((s) => s.name && s.mode === 'fly');
  function landed(name) {
    fresh.push(name); if (phase !== 'idle' || flying()) return;
    // A one ingredient recipe would end the game on its first tap, so those wait for the Cook button.
    const full = recipes.filter((r) => r.need.length > 1 && r.need.some((t) => fresh.includes(t)) && r.need.every((t) => inPot.includes(t))).sort((a, b) => b.need.length - a.need.length)[0];
    fresh = []; if (full) cook(full);
  }
  function add(name) {
    if (!all.includes(name) || phase === 'picking' || phase === 'cooking') return;
    if (phase === 'served') clear();
    if (inPot.includes(name)) return;
    launch(name, () => landed(name)); tell();
  }
  function remove(name) {
    if (phase !== 'idle' || !inPot.includes(name)) return;
    inPot = inPot.filter((t) => t !== name); const s = slots.find((o) => o.name === name);
    if (s && s.mode === 'float') { s.mode = 'out'; splash(POT[0], POT[2]); tone({ from: 120, to: 420, time: 0.14, gain: 0.2 }); const id = s.id = ++flights; run(0.5, (k) => { if (s.id === id) s.k = 1 - k; }, () => { if (s.id === id) { s.name = null; click(); } }); } else if (s) { s.name = null; s.id = 0; click(); }
    tell();
  }
  /* finish: throw in whatever a recipe still needs, one after the other, then cook it. */
  function finish(r) {
    if (!r || phase === 'picking' || phase === 'cooking') return;
    if (phase === 'served') clear();
    phase = 'picking'; dish = r;
    const rest = r.need.filter((t) => !inPot.includes(t)); let left = rest.length;
    const done = () => { if (--left <= 0) cook(r); };
    if (!left) { cook(r); return; }
    rest.forEach((t, i) => wait(i * Math.min(0.24, 1.5 / rest.length), () => { launch(t, done); tell(); })); tell();
  }
  function cook(r) {
    phase = 'cooking'; dish = r; had = r.need.filter((t) => inPot.includes(t)); whistle = 0; boost = 1; if (!level) level = 1; loadLogo(r); ladleHome(); tell();
    const serve = () => { plate.visible = true; phase = 'served'; [784, 1175, 1568].forEach((f, i) => tone({ from: f, time: 0.5, gain: 0.1, type: 'triangle', delay: 0.12 + i * 0.09 })); run(0.85, (k) => { plateK = k; }); tell(); };
    const uncover = () => { slots.forEach((o) => { o.name = null; }); sink = 0; boost = 0; };
    if (still) { lidK = 0; clang(); hold(0.9, () => { lidK = 1; uncover(); serve(); }); return; }
    const blow = () => {
      whistle++; tell(); jump = 1; press = 1; vz += (whistle % 2 ? 1 : -1) * 0.7;
      pop('hiss', POT[0] + (whistle % 2 || api.camera.aspect < 0.8 ? 0.3 : -0.3), 1.6, 0.75); for (let i = 0; i < 7; i++) puff(POT[0], 1.4 + i * 0.02, POT[2] + 0.06, { vy: 0.75 + i * 0.09, out: 0.34, size: 0.075, life: 0.75 });
      noise({ time: 0.5, gain: 0.16, pass: 'bandpass', from: 2100, to: 3300, q: 3, attack: 0.05 }); tone({ from: 1750, to: 2350, time: 0.46, gain: 0.05, type: 'triangle' });
      wait(0.68, whistle < 3 ? blow : open);
    };
    const open = () => {
      press = 0; clang(0.6); for (let i = 0; i < 16; i++) puff(POT[0] + (Math.random() - 0.5) * 0.36, 1.33, POT[2] + Math.random() * 0.2, { vy: 0.5, out: 0.7, size: 0.115, life: 1.15 });
      noise({ time: 0.8, gain: 0.14, pass: 'lowpass', from: 2600, to: 300, attack: 0.03 }); moveLid(1, 0.45, () => clang(0.4));
      uncover(); vx -= 0.8; wait(0.16, serve);
    };
    wait(0.3, () => { run(0.3, (k) => { sink = k; }); closeLid(() => run(0.5, (k) => { press = k * 0.7; }, blow)); });
  }
  function clear() {
    gen++; tw = tweens(); phase = 'idle'; inPot = []; dish = null; had = []; whistle = 0; boost = 0; press = 0; jump = 0; sink = 0; plateK = 0; plate.visible = false; picture = null; fresh = [];
    slots.forEach((s) => { s.name = null; }); Object.values(pops).forEach((m) => { m.visible = false; });
    ladleHome(); if (focused) moveLid(1, 0.35);
  }
  function stir() {
    if (phase === 'cooking') { vz += 0.8; jump = Math.max(jump, 0.5); clang(0.4); return; }
    if (phase === 'served') { plateSpin += 5; tone({ from: 1175, time: 0.3, gain: 0.08, type: 'triangle' }); return; }
    if (lidK < 0.9) return;
    swirl += still ? 0 : 4.2; if (still) spin += 0.8; vz += 0.45; noise({ time: 0.7, gain: 0.1, pass: 'bandpass', from: 380, to: 760, attack: 0.12 });
    if (ladleBusy || still) return;
    ladleBusy = true; const a0 = ladleA % (Math.PI * 2), id = ++stirs, mine = (f) => (k) => { if (id === stirs) f(k); };
    run(0.24, mine((k) => { ladleK = k; }), mine(() => run(1, mine((k) => { ladleA = a0 + k * Math.PI * 4; }), mine(() => { clang(0.35); run(0.3, mine((k) => { ladleK = 1 - k; }), mine(() => { ladleBusy = false; click(); })); }))));
    run(0.24, (k) => { ladleK = k; }, () => run(1, (k) => { ladleA = a0 + k * Math.PI * 4; }, () => { clang(0.35); run(0.3, (k) => { ladleK = 1 - k; }, () => { ladleBusy = false; click(); }); }));
  }
  function knob(i) {
    if (i) { panLevel = (panLevel + 1) % 4; if (panLevel) panHeat += 0.35; } else { level = (level + 1) % 4; if (level) heat += 0.35; }
    click(); if (i ? panLevel : level) noise({ time: 0.22, gain: 0.12, from: 500, to: 1400, delay: 0.05, attack: 0.05 }); tell();
  }

  /* ── Hits ── */
  const ghost = new THREE.MeshBasicMaterial({ visible: false }), hits = [];
  const hit = (g, pos, use) => { const m = new THREE.Mesh(g, ghost); m.position.set(...pos); m.userData.use = use; group.add(m); hits.push(m); };
  hit(box(2.42, 0.9, 0.56, 0), [2.7, 0.46, 0.3]);
  hit(cyl(0.29, 0.26, 0.4, 12), [POT[0], POT[1] + 0.2, POT[2]], stir);
  KNOBS.forEach(([x, y], i) => hit(box(0.16, 0.12, 0.08, 0), [x, y, 0.62], () => knob(i)));
  JARS.forEach((x, i) => hit(box(0.148, 0.24, 0.14, 0), [x, 1.17, 0.1], () => {
    const items = groups.filter((_, k) => k % GROUPS.length === i).flatMap((g) => g.items), next = items.find((t) => phase === 'served' || !inPot.includes(t));
    if (next) add(next); else click();
  }));

  /* ── Frame ── */
  const p = V(), q = new THREE.Quaternion(), s3 = V(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = V(), dir = V(), w = V();
  const ON = V(POT[0], POT[1] + RIM + 0.004, POT[2]), PARK = V(PAN[0] + 0.01, PAN[1] + 0.066, PAN[2] + 0.02);
  function placePack(s, t) {
    if (!s.name) { m4.makeScale(0, 0, 0); return; }
    const a = s.a + spin, x = POT[0] + Math.cos(a) * s.r, z = POT[2] + Math.sin(a) * s.r, y = POT[1] + soupY + 0.112 - s.dip * 0.09 - sink * 0.3 + (still ? 0 : Math.sin(t * 2.6 + s.i * 1.9) * 0.006);
    if (s.mode === 'float') { p.set(x, y, z); e.set(-0.12 + rx, s.turn, s.tilt + rz + (still ? 0 : Math.sin(t * 1.9 + s.i) * 0.05)); s3.setScalar(1); } else {
      const k = s.k; p.set(bez(s.from.x, (s.from.x + x) / 2 + 0.05, x, k), bez(s.from.y, 2.02, y, k), bez(s.from.z, 1.35, z, k));
      const big = Math.sin(k * Math.PI); e.set(-0.12 + big * 0.1, s.turn + (1 - k) * (1 - k) * 5, s.tilt + big * 0.25); s3.setScalar(0.35 + 0.65 * Math.min(1, k * 2.5) + big * 0.55);
    }
    m4.compose(p, q.setFromEuler(e), s3);
  }
  function flames(t) {
    let n = 0;
    [[POT, heat, 14, 0.2], [PAN, panHeat, 10, 0.12]].forEach(([at, h, count, r0], b) => {
      if (h < 0.03) return;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + b, f = still ? 0.9 + (i % 3) * 0.12 : 0.84 + 0.2 * Math.sin(t * 13 + i * 2.4) + 0.14 * Math.sin(t * 21 + i * 5.1), tall = (0.035 + h * 0.125) * f, r = r0 + h * (b ? 0.055 : 0.034);
        p.set(at[0] + Math.cos(a) * r, 1.0, at[2] + Math.sin(a) * r); dir.set(Math.cos(a) * 0.16, 1, Math.sin(a) * 0.16).normalize(); q.setFromUnitVectors(UP, dir);
        s3.set(0.036 + h * 0.036, tall, 0.036 + h * 0.036); fire.set(n, p, q, s3); p.y += 0.004; p.z += s3.x * 0.34; s3.set(s3.x * 0.6, tall * 0.62, s3.x * 0.5); core.set(n, p, q, s3); n++;
      }
    });
    core.show(n);
    drops.forEach((d) => { q.setFromUnitVectors(UP, dir.copy(d.v).negate().normalize()); s3.set(0.034, 0.055, 0.034); fire.set(n++, d.p, q, s3); });
    fire.show(n);
  }

  clear();
  return {
    id: 'stove', label: 'Stove', group, hit: hits,
    anchor: V(2.6, 1.56, 0.5),
    view: { pos: [2.5, 2.08, 2.62], look: [2.5, 1.2, 0.36], fov: 42, portrait: { pos: [2.66, 2.24, 2.82], look: [2.66, 1.29, 0.36], fov: 50 } },
    onHover(on) { hovered = on; if (on) { jump = Math.max(jump, 0.5); vz += 0.35; if (!still) for (let i = 0; i < 3; i++) puff(POT[0], 1.42, POT[2] + 0.08, { size: 0.05 }); } },
    onEnter() { clear(); focused = true; level = 1; panLevel = 0; wait(0.55, () => { moveLid(1, 0.5, () => clang(0.4)); for (let i = 0; i < 6; i++) puff(POT[0], 1.32, POT[2] + 0.1, { size: 0.085, out: 0.4 }); }); },
    onLeave() { focused = false; clear(); level = 1; panLevel = 0; moveLid(0, 0.4); tell(); },
    /* add/remove(name), finish(projectId), cook, pick, empty, stir, flame, pan, state, pantry, logos({ id: url }) */
    action(name, data) {
      if (name === 'pantry') return { groups, recipes };
      if (name === 'logos') { logos = data; return undefined; }
      if (name === 'state') return state();
      if (!focused) return undefined;
      if (name === 'add') add(data);
      else if (name === 'remove') remove(data);
      else if (name === 'finish') finish(recipes.find((r) => r.id === data));
      else if (name === 'pick') { if (phase === 'picking' || phase === 'cooking') return undefined; if (inPot.length) clear(); finish(recipes[chosen++ % recipes.length]); }
      else if (name === 'cook') { if (phase === 'idle' && inPot.length) cook(recipes.find((r) => r.id === matches()[0].id)); }
      else if (name === 'empty') { const mid = phase !== 'idle' || inPot.length; clear(); if (mid) { splash(POT[0], POT[2]); vz -= 1.2; noise({ time: 0.35, gain: 0.16, from: 1500, to: 200 }); } tell(); }
      else if (name === 'stir') stir();
      else if (name === 'flame') knob(0);
      else if (name === 'pan') knob(1);
      return state();
    },
    press(u, h) { if (h?.id === 'stove') h.object.userData.use?.(); },
    update(dt, t) {
      tw.tick(dt);
      const shake = still ? 0 : press;
      vx += (-rx * 190 - vx * 9) * dt; vz += (-rz * 190 - vz * 9) * dt; rx += vx * dt; rz += vz * dt; if (still) { rx = 0; rz = 0; vx = 0; vz = 0; }
      pot.rotation.set(rx + Math.sin(t * 41) * 0.006 * shake, 0, rz + Math.sin(t * 33) * 0.011 * shake); pot.position.y = POT[1] + Math.abs(Math.sin(t * 27)) * 0.004 * shake;
      const want = level ? Math.min(1, LEVELS[level] + inPot.length * 0.07 + boost) : 0; heat = damp(heat, want, 7, dt); panHeat = damp(panHeat, LEVELS[panLevel], 7, dt); flames(t);

      swirl = damp(swirl, 0, 1.5, dt); spin += swirl * dt; soup.rotation.z = -spin;
      soupY = damp(soupY, 0.115 + Math.min(inPot.length, 7) * 0.012, 6, dt); soup.position.y = soupY; soup.visible = lidK > 0.02;

      // Lid: over the pot, or parked on the frying pan. It swings out in front of the window sill.
      const arc = Math.sin(lidK * Math.PI); jump = damp(jump, 0, 5, dt);
      lid.position.lerpVectors(ON, PARK, lidK); lid.position.y += arc * 0.08 + (1 - lidK) * (Math.abs(Math.sin(t * 39)) * 0.013 * shake); lid.position.z += arc * 0.24;
      lid.rotation.set(rx * (1 - lidK) + arc * 0.35, lidK * 0.5, (rz + Math.sin(t * 35) * 0.03 * shake) * (1 - lidK) - 0.11 * lidK);
      p.set(0, 0.084 + (still ? 0 : jump * (0.035 + Math.abs(Math.sin(t * 30)) * 0.03)), 0).applyEuler(lid.rotation).add(lid.position); q.setFromEuler(lid.rotation); knobs.set(2, p, q, s3.set(0.95, 1.25, 0.95));
      KNOBS.forEach((k, i) => { angles[i] = still ? [level, panLevel][i] : damp(angles[i], [level, panLevel][i], 18, dt); q.setFromEuler(e.set(Math.PI / 2, 0, 0)).multiply(dirQ.setFromAxisAngle(UP, angles[i] * 1.05 * -1)); knobs.set(i, p.set(...k), q, s3.set(1.1, 1.1, 1.1)); });
      knobs.show(3);

      // Ladle: on its hook, or going round in the pot.
      w.set(POT[0] + Math.cos(ladleA) * 0.11, POT[1] + soupY + 0.0, POT[2] + 0.02 + Math.sin(ladleA) * 0.09); v.set(POT[0] + 0.12 + Math.cos(ladleA) * 0.05, POT[1] + soupY + 0.27, POT[2] + 0.12 + Math.sin(ladleA) * 0.05);
      const lk = ladleK * ladleK * (3 - 2 * ladleK); p.set(...HOOK); dir.set(0, -1, 0); ladle.position.lerpVectors(p, v, lk); ladle.position.z += Math.sin(lk * Math.PI) * 0.22; dir.lerp(w.sub(v).normalize(), lk).normalize(); ladle.quaternion.setFromUnitVectors(v.set(0, -1, 0), dir);

      // Cartons.
      packs.visible = slots.some((s) => s.name);
      if (packs.visible) {
        const { position: P, normal: M, aSoft: A } = geo.attributes, u = unit.attributes;
        slots.forEach((s) => { s.dip = damp(s.dip || 0, 0, 4.5, dt); placePack(s, t); n3.setFromMatrix4(m4); for (let i = 0; i < N; i++) { const o = s.i * N + i; v.fromBufferAttribute(u.position, i).applyMatrix4(m4); P.setXYZ(o, v.x, v.y, v.z); v.fromBufferAttribute(u.normal, i).applyMatrix3(n3); M.setXYZ(o, v.x, v.y, v.z); v.fromBufferAttribute(u.aSoft, i).applyMatrix3(n3); A.setXYZ(o, v.x, v.y, v.z); } });
        P.needsUpdate = true; M.needsUpdate = true; A.needsUpdate = true;
      }

      // Steam and splashes.
      if (!still) {
        puffIn -= dt;
        if (puffIn <= 0 && level) {
          if (phase === 'cooking' && press > 0.1) { puffIn = 0.1; const s = Math.random() > 0.5 ? 1 : -1; puff(POT[0] + s * 0.22, 1.3, POT[2] + 0.12, { vx: s * 0.45, vy: 0.22, size: 0.055, life: 0.55 }); }
          else if (focused && lidK > 0.9) { puffIn = clamp(1.5 - inPot.length * 0.16, 0.4, 1.5); puff(POT[0] + (Math.random() > 0.5 ? 1 : -1) * (0.13 + Math.random() * 0.08), 1.36, POT[2] + 0.06, { vy: 0.26, size: 0.05 + inPot.length * 0.004, life: 1.2 }); }
          else if (!focused) { puffIn = hovered ? 0.35 : 1.7; jump = Math.max(jump, 0.16); puff(POT[0], 1.44, POT[2] + 0.1, { vy: 0.2, size: 0.042, life: 1.5 }); }
        }
        if (phase === 'cooking' && press > 0.1) { rattleIn -= dt; if (rattleIn <= 0) { rattleIn = 0.085 + Math.random() * 0.05; tone({ from: 900 + Math.random() * 500, time: 0.035, gain: 0.035, type: 'triangle' }); } }
      }
      puffs = puffs.filter((o) => (o.t += dt) < o.life);
      puffs.forEach((o, i) => { const k = o.t / o.life; o.v.multiplyScalar(Math.exp(-1.1 * dt)); o.p.addScaledVector(o.v, dt); const size = o.size * (k < 0.35 ? back(k / 0.35) : 1 - ((k - 0.35) / 0.65) ** 2.2) * (1 + k * 0.7); steam.set(i, o.p, q.setFromAxisAngle(dir.set(0, 0, 1), Math.sin(o.turn) * 0.5), s3.setScalar(Math.max(0.0001, size))); });
      steam.show(puffs.length);
      drops = drops.filter((d) => { d.t += dt; d.v.y -= 7.5 * dt; d.p.addScaledVector(d.v, dt); return d.p.y > 0.95; });

      if (plate.visible) {
        const k = still ? 1 : back(plateK), bob = still ? 0 : Math.sin(t * 1.7) * 0.007; plateSpin = damp(plateSpin, 0, 3, dt);
        plate.position.set(POT[0], 1.22 + k * 0.36 + bob, POT[2] + 0.02 + clamp(k) * 0.26); plate.scale.setScalar(0.2 + k * 0.8);
        plate.rotation.set(-0.24, still ? 0 : (1 - plateK) ** 2 * -7 + Math.sin(t * 1.1) * 0.05 + Math.sin(plateSpin) * 1.2, 0);
      }
    },
  };
}
const dirQ = new THREE.Quaternion();
