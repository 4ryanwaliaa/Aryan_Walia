/* The can collection: one energy can per certificate, and two real Monsters (flat/shelf.js). Six stand in a
   pyramid that behaves like one: take a lower can and the ones above drop into the gap, so the can in your
   hand goes back on top. A certificate marked `pending` stays sealed in a carton and will not open. */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shelf } from '../shelf';
import { monster } from '../monster';
import { tone, noise, click, thud } from '../sound';
import { THREE, INK, BONE, RED, ACID, ink, line, soften, put, box, cyl, lathe, slab, sign, draw, bake, shadow, damp, clamp, seeded, tweens } from '../kit';

const H = 0.36, R = 0.074, SILL = 1.485, Z = 0.19, TIER = 0.352, BOX = [0.19, 0.4, 0.19];
const DARK = '#17181b', BACK = Math.PI;

/* ── Label artwork ── 1280 px is once around the can. x = 640 faces you, x = 0 is the back. */
const LW = 1280, LH = 914, MID = 640;
function fit(c, f, text, x, y, w, h, fill) {
  c.font = `400 200px ${f.display}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(text); c.save(); c.translate(x - w / 2, y + h); c.scale(w / m.width, h / m.actualBoundingBoxAscent); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
}
const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const shape = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
const cloud = (c, x, y, s, fill, grow = 0) => { [[-150, 0, 74], [-62, -62, 96], [62, -40, 88], [152, 6, 68]].forEach(([a, b, r]) => disc(c, x + a * s, y + b * s, r * s + grow, fill)); rect(c, x - 150 * s, y - 10 * s, 302 * s, 84 * s + grow, fill); };

const DESIGNS = [
  { is: /ethical hacker/i, body: DARK, neck: ACID, foot: RED, art(c, f) {
    for (let i = 0; i < 40; i++) for (let j = 0; j < 9; j++) disc(c, i * 32 + (j % 2) * 16, 160 + j * 28, 11 - j * 1.1, '#3a3b40');
    shape(c, [[462, 398], [488, 206], [560, 176], [640, 204], [720, 176], [792, 206], [818, 398]], BONE);
    shape(c, [[468, 352], [812, 352], [820, 414], [460, 414]], RED);
    c.fillStyle = BONE; c.beginPath(); c.ellipse(MID, 420, 262, 40, 0, 0, 7); c.fill();
    [-1, 1].forEach((s) => shape(c, [[MID + s * 34, 520], [MID + s * 150, 484], [MID + s * 162, 522], [MID + s * 70, 544]], ACID));
    fit(c, f, 'CEH', MID, 588, 344, 236, BONE);
  } },
  { is: /cloud associate/i, body: BONE, neck: RED, foot: INK, art(c, f) {
    disc(c, MID, 330, 196, RED);
    for (let i = 0; i < 16; i++) rect(c, i * 80 + 30, 452, 12, 54 + (i % 3) * 26, INK);
    cloud(c, MID + 20, 392, 1.22, BONE, 14); cloud(c, MID + 20, 392, 1.22, INK);
    shape(c, [[668, 318], [590, 424], [640, 424], [610, 512], [712, 392], [656, 392], [694, 318]], ACID);
    fit(c, f, 'CLOUD', MID, 566, 344, 152, INK); fit(c, f, 'ASSOCIATE', MID, 742, 344, 88, RED);
  } },
  { is: /cloud architect/i, body: RED, neck: BONE, foot: INK, art(c, f) {
    cloud(c, MID, 262, 1.12, INK, 13); cloud(c, MID, 262, 1.12, BONE);
    rect(c, 440, 352, 400, 30, INK);
    [474, 568, 662, 756].forEach((x, i) => { rect(c, x - 4, 382, 60, 20, INK); rect(c, x + 6, 382, 40, 140, i === 2 ? ACID : INK); rect(c, x - 4, 506, 60, 20, INK); });
    rect(c, 430, 526, 420, 20, INK); rect(c, 404, 546, 472, 20, INK);
    fit(c, f, 'CLOUD', MID, 594, 344, 132, BONE); fit(c, f, 'ARCHITECT', MID, 748, 344, 88, INK);
  } },
  { is: /nse/i, body: BONE, neck: INK, foot: RED, art(c, f) {
    fit(c, f, 'NSE', MID, 160, 330, 210, INK);
    [0, 1, 2].forEach((j) => {
      const y = 402 + j * 150; rect(c, 0, y, LW, 138, INK);
      for (let k = 0; k < 2; k++) for (let i = -1; i < 9; i++) rect(c, i * 160 + (k ? 80 : 0) + 6, y + 6 + k * 65, 148, 60, RED);
      rect(c, MID - 108, y - 8, 216, 154, INK); rect(c, MID - 96, y + 4, 192, 130, j ? BONE : ACID); fit(c, f, String(3 - j), MID, y + 18, j === 2 ? 40 : 64, 102, INK);
    });
  } },
  { is: /scada/i, body: DARK, neck: RED, foot: ACID, art(c, f) {
    rect(c, 0, 296, LW, 74, INK); rect(c, 0, 304, LW, 58, RED); rect(c, 0, 316, LW, 10, BONE);
    [90, 330, 950, 1190].forEach((x) => { rect(c, x - 26, 278, 52, 110, INK); rect(c, x - 18, 286, 36, 94, BONE); });
    disc(c, MID, 336, 206, INK); disc(c, MID, 336, 192, RED); disc(c, MID, 336, 168, BONE);
    c.lineWidth = 34; c.strokeStyle = ACID; c.beginPath(); c.arc(MID, 336, 140, Math.PI * 1.18, Math.PI * 1.62); c.stroke(); c.strokeStyle = INK; c.beginPath(); c.arc(MID, 336, 140, Math.PI * 1.66, Math.PI * 1.82); c.stroke();
    c.save(); c.translate(MID, 336); for (let i = 0; i < 11; i++) { c.save(); c.rotate(-Math.PI * 0.75 + i * Math.PI * 0.15); rect(c, -5, -156, 10, 34, INK); c.restore(); }
    c.rotate(-0.42); shape(c, [[-13, 26], [-5, -128], [5, -128], [13, 26]], RED); disc(c, 0, 0, 26, INK); c.restore();
    fit(c, f, 'OT / ICS', MID, 572, 344, 118, BONE); fit(c, f, 'SCADA', MID, 712, 344, 124, ACID);
  } },
  { is: /101/, body: RED, neck: INK, foot: BONE, art(c, f) {
    rect(c, 0, 640, LW, 274, INK);
    [[0, -1], [320, 0], [960, 0], [1280, 0]].forEach(([x]) => { for (let i = 0; i < 6; i++) rect(c, x - 60, 170 + i * 74, 120, 14, '#b3231a'); });
    fit(c, f, '1', 484, 182, 92, 420, BONE); fit(c, f, '1', 796, 182, 92, 420, BONE);
    [[128, INK], [104, BONE], [78, INK], [52, RED], [26, ACID]].forEach(([r, fill]) => { c.fillStyle = fill; c.beginPath(); c.ellipse(MID, 392, r * 0.82, r * 1.64, 0, 0, 7); c.fill(); });
    fit(c, f, 'CYBER', MID, 672, 344, 92, BONE); fit(c, f, 'SECURITY', MID, 782, 344, 56, ACID);
  } },
  { is: /machine learning/i, body: DARK, neck: BONE, foot: RED, art(c, f) {
    const r = seeded(7), edge = (x) => 344 + Math.sin((x / LW) * Math.PI * 4 + 0.4) * 86;
    for (let i = 0; i < 90; i++) { const x = r() * LW, y = 156 + r() * 380, d = y - edge(x); if (Math.abs(d) < 46) continue; if (d < 0) disc(c, x, y, 19, BONE); else rect(c, x - 17, y - 17, 34, 34, RED); }
    c.lineWidth = 26; c.strokeStyle = ACID; c.beginPath(); for (let x = -20; x <= LW + 20; x += 16) c.lineTo(x, edge(x)); c.stroke();
    rect(c, 0, 556, LW, 300, BONE);
    fit(c, f, 'SUPERVISED', MID, 578, 344, 70, RED); fit(c, f, 'MACHINE', MID, 666, 344, 80, INK); fit(c, f, 'LEARNING', MID, 764, 344, 74, INK);
  } },
  { is: /cisa/i, body: RED, neck: INK, foot: INK, art(c, f) {
    for (let i = 0; i < 5; i++) { rect(c, 0, 176 + i * 74, LW, 10, '#a81d14'); }
    rect(c, 478, 160, 324, 400, INK); rect(c, 492, 174, 296, 372, BONE); rect(c, 576, 140, 128, 52, INK);
    [0, 1, 2].forEach((i) => { const y = 226 + i * 104; rect(c, 520, y, 64, 64, INK); rect(c, 531, y + 11, 42, 42, BONE); rect(c, 606, y + 10, 150, 14, INK); rect(c, 606, y + 38, 100, 14, INK); });
    disc(c, 748, 470, 92, INK); disc(c, 748, 470, 70, ACID); c.save(); c.translate(748, 470); c.rotate(-0.75); rect(c, -20, 84, 40, 116, INK); c.restore();
    fit(c, f, 'CISA', MID, 604, 344, 226, BONE);
  } },
];
const plain = (name) => ({ body: DARK, neck: ACID, foot: RED, art(c, f) { name.split(' ').slice(0, 4).forEach((w, i) => fit(c, f, w.toUpperCase(), MID, 180 + i * 160, 400, 130, BONE)); } });

function wrap(c, text, w) {
  const out = ['']; text.split(' ').forEach((t) => { const n = out.length - 1, next = out[n] ? `${out[n]} ${t}` : t; if (out[n] && c.measureText(next).width > w) out.push(t); else out[n] = next; });
  return out;
}
/* The facts panel on the back, drawn at both ends of the canvas so the seam falls inside it. */
function facts(c, f, cert) {
  [0, LW].forEach((x) => {
    c.save(); c.translate(x, 0); rect(c, -212, 150, 424, 690, INK); rect(c, -200, 162, 400, 666, BONE);
    fit(c, f, cert.monster ? 'CERTIFIED' : 'CERTIFICATE', 0, 186, 352, 62, INK); rect(c, -176, 266, 352, 14, INK);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = INK; let y = 326;
    c.font = `700 40px ${f.sans}`; wrap(c, cert.name, 352).forEach((l) => { c.fillText(l, -176, y); y += 46; });
    const rows = [cert.issuer && ['Issuer', cert.monster ? 'My fridge' : cert.issuer.split(',')[0]], ['Holder', 'Aryan Walia'], ['State', cert.monster ? 'Renewed daily' : cert.pending ? 'In preparation' : 'Completed']].filter(Boolean);
    y = Math.max(y, 470);
    rows.forEach(([k, v]) => { rect(c, -176, y, 352, 4, INK); c.font = `600 28px ${f.sans}`; c.fillStyle = '#4c443d'; c.fillText(k, -176, y + 40); c.font = `700 38px ${f.sans}`; c.fillStyle = INK; c.fillText(v, -176, y + 84); y += 108; });
    c.restore();
  });
}
const label = (cert) => {
  if (cert.monster) return draw(LW, LH, (c, w, h, f) => { monster(c, f, cert.monster); facts(c, f, cert); });
  const d = DESIGNS.find((x) => x.is.test(cert.name)) || plain(cert.name);
  return draw(LW, LH, (c, w, h, f) => {
    rect(c, 0, 0, w, h, d.body); d.art(c, f); facts(c, f, cert);
    rect(c, 0, 0, w, 118, d.neck); rect(c, 0, 112, w, 12, INK); rect(c, 0, 0, w, 10, INK);
    rect(c, 0, h - 62, w, 62, d.foot); rect(c, 0, h - 70, w, 10, INK); rect(c, 0, h - 10, w, 10, INK);
  });
};

/* ── The can ── centred on its middle, so it spins in your hand. */
const LABEL = [[0.062, -0.17], [0.072, -0.156], [R, -0.146], [R, 0.118], [0.0725, 0.131], [0.067, 0.147], [0.0612, 0.158], [0.06, 0.162]];
function canShapes() {
  const skin = lathe(LABEL, 36), p = skin.attributes.position, uv = skin.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + 0.17) / 0.332);
  // Lean the side normals down a little: the highlight then sits on the shoulder and never crosses the lettering.
  const nn = skin.attributes.normal, side = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) ** 2 + p.getZ(i) ** 2 - R * R) < 1e-7) { side.fromBufferAttribute(nn, i).setY(-0.42).normalize(); nn.setXYZ(i, side.x, side.y, side.z); }
  skin.rotateY(Math.PI);
  const foot = lathe([[0, -0.162], [0.03, -0.164], [0.047, -0.173], [0.053, -0.18], [0.057, -0.178], [0.062, -0.17]], 32);
  const lid = lathe([[0.06, 0.162], [0.0645, 0.168], [0.0645, 0.177], [0.061, 0.18], [0.0575, 0.177], [0.0545, 0.163], [0.051, 0.161], [0.049, 0.165], [0, 0.165]], 32);
  const rivet = cyl(0.0055, 0.0065, 0.006, 10); rivet.translate(0, 0.17, 0);
  const steel = mergeGeometries([foot, lid, rivet]);
  const edge = soften(lathe([[0, -0.166], [0.053, -0.18], [0.062, -0.17], [R, -0.146], [R, 0.118], [0.067, 0.147], [0.06, 0.162], [0.0645, 0.168], [0.0635, 0.18], [0.055, 0.17], [0, 0.166]], 30));
  // Pull tab: finger end towards the back, nose over the mouth.
  const s = new THREE.Shape(), pow = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](pow(Math.cos(a)) * 0.0175, 0.014 + pow(Math.sin(a)) * 0.029); }
  const eye = new THREE.Path(); eye.absellipse(0, 0.026, 0.0095, 0.0095, 0, Math.PI * 2, true); s.holes.push(eye);
  const tab = slab(s, 0.0045); tab.rotateX(-Math.PI / 2); soften(tab);
  const score = new THREE.RingGeometry(0.0168, 0.0188, 28); score.scale(1.15, 1, 1); score.rotateX(-Math.PI / 2); score.translate(0, 0.1658, 0.0285);
  const mouth = new THREE.CircleGeometry(0.0168, 24); mouth.scale(1.15, 1, 1); mouth.rotateX(-Math.PI / 2);
  return { skin, steel, edge, tab, score, mouth };
}

function carton(cert) {
  const g = new THREE.Group(), [w, h, d] = BOX, FW = 380, FH = 800, SW = 40, CH = FH + SW;
  const skin = draw(FW * 4, CH, (c, W, HH, f) => {
    rect(c, 0, 0, W, HH, BONE); rect(c, 0, 0, W, 158, RED); rect(c, 0, 158, W, 10, INK); rect(c, 0, 716, W, 84, INK);
    [0, 2].forEach((k) => { const x = FW * (k + 0.5); fit(c, f, 'SEALED', x, 34, 300, 94, BONE); fit(c, f, 'IN PREPARATION', x, 738, 300, 38, ACID); });
    [1, 3].forEach((k) => { const x = FW * (k + 0.5); fit(c, f, 'CISA', x, 34, 300, 94, BONE); for (let i = 0; i < 3; i++) shape(c, [[x - 110, 620 - i * 130], [x, 520 - i * 130], [x + 110, 620 - i * 130], [x + 110, 660 - i * 130], [x, 560 - i * 130], [x - 110, 660 - i * 130]], i === 2 ? RED : INK); });
    const b = FW * 2.5; c.textAlign = 'left'; c.fillStyle = INK; c.font = `700 52px ${f.sans}`; c.fillText(cert.name, b - 150, 270); c.font = `600 34px ${f.sans}`; c.fillText((cert.issuer || '').split(',')[0], b - 150, 320); c.fillText('Aryan Walia', b - 150, 366);
    [BONE, '#2b1a19', RED, '#cdbfa9'].forEach((fill, i) => rect(c, i * 60, FH, 60, SW, fill));
  });
  const mat = ink('#fff', undefined, { map: skin, lit: 0.22 }), top = SW / CH;
  const face = (geo, k, along) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (k + clamp(along(p.getX(i), p.getZ(i)) / w + 0.5, 0.002, 0.998)) / 4, top + (p.getY(i) / h + 0.5) * (1 - top)); return geo; };
  const swatch = (geo, n) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (n * 60 + 30) / (FW * 4), top / 2); return geo; };
  const front = new THREE.Shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => new THREE.Vector2(x, y)));
  front.holes.push(new THREE.Path([[-0.078, -0.152], [-0.078, 0.108], [0.078, 0.108], [0.078, -0.152]].map(([x, y]) => new THREE.Vector2(x, y))));
  put(g, face(new THREE.ExtrudeGeometry(front, { depth: 0.006, bevelEnabled: false }), 0, (x) => x), mat, [0, 0, d / 2 - 0.006], [0, 0, 0], 1.3);
  put(g, face(box(w, h, 0.006, 0), 2, (x) => -x), mat, [0, 0, -d / 2 + 0.003], [0, 0, 0], 1.3);
  put(g, face(box(0.006, h, d, 0), 1, (x, z) => -z), mat, [w / 2 - 0.003, 0, 0], [0, 0, 0], 1.3);
  put(g, face(box(0.006, h, d, 0), 3, (x, z) => z), mat, [-w / 2 + 0.003, 0, 0], [0, 0, 0], 1.3);
  [[-1, 0], [1, 0]].forEach(([s]) => put(g, swatch(box(0.004, h - 0.02, d - 0.02, 0), 1), mat, [s * (w / 2 - 0.009), 0, 0], [0, 0, 0], 0));
  put(g, swatch(box(w - 0.016, h - 0.02, 0.004, 0), 1), mat, [0, 0, -d / 2 + 0.01], [0, 0, 0], 0);
  put(g, swatch(box(w, 0.006, d, 0), 3), mat, [0, -h / 2 + 0.003, 0], [0, 0, 0], 0);
  put(g, swatch(box(w, 0.008, d, 0), 3), mat, [0, h / 2 + 0.002, 0], [0, 0, 0], 1.3);
  // The seal: one red strip folded over the top edge.
  put(g, swatch(box(0.05, 0.004, 0.11, 0), 2), mat, [0, h / 2 + 0.008, d / 2 - 0.05], [0, 0, 0], 0.9);
  put(g, swatch(box(0.05, 0.016, 0.004, 0), 2), mat, [0, h / 2 - 0.001, d / 2 + 0.003], [0, 0, 0], 0.9);
  return bake(g);
}

const starburst = (word, fill) => draw(640, 360, (c, W, HH, f) => {
  const star = (k, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, r = (i % 2 ? 0.72 : 1) * k * (0.91 + 0.09 * Math.sin(i * 4.1)); c.lineTo(W / 2 + Math.cos(a) * r * W * 0.49, HH / 2 + Math.sin(a) * r * HH * 0.49); } c.closePath(); c.fill(); };
  star(1, INK); star(0.9, fill); c.save(); c.translate(W / 2, HH / 2); c.rotate(-0.08); fit(c, f, word, 0, -56, 360, 118, INK); c.restore();
});

/* ── Where they stand ── */
const PLACES = [[0.68, 0], [0.838, 0], [0.996, 0], [0.759, 1], [0.917, 1], [0.838, 2], [1.25, 0], [1.56, 0], [1.72, 0]].map(([x, t]) => new THREE.Vector3(x, SILL + t * TIER, Z));
const ABOVE = { 0: 3, 1: 4, 2: 4, 3: 5, 4: 5 };
const START = [5, 3, 0, 2, 1, 4, 6, 7, 8];
const opened = new Set(); // Outlives the scene, so the cans are still open when you come back from another page.

const spring = (x = 0) => ({ x, v: 0 });
const step = (s, to, k, c, dt) => { s.v += ((to - s.x) * k - s.v * c) * dt; s.x += s.v * dt; };
const clink = (g = 1, d = 0) => { tone({ from: 2300, to: 2050, time: 0.11, gain: 0.035 * g, type: 'triangle', delay: d }); tone({ from: 3650, to: 3400, time: 0.07, gain: 0.02 * g, delay: d }); noise({ time: 0.04, gain: 0.09 * g, pass: 'bandpass', from: 1500, to: 700, delay: d }); };

export default function cans(api) {
  const list = shelf.slice(0, PLACES.length), N = list.length, group = new THREE.Group(), S = canShapes(), rnd = seeded(21);
  const many = (geo, mat, n = N) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; group.add(m); return m; };
  const mark = ink(INK, INK, { flat: 1 }), green = ink(ACID, '#5c8a12', { lit: 0.25 });
  const steel = many(S.steel, ink('#ded7ca', '#6d4a45', { shine: 1, lit: 0.1 })), edges = many(S.edge, line(INK, 1.4));
  const tabs = many(S.tab, green), tabEdges = many(S.tab, line(INK, 0.95)), scores = many(S.score, mark), mouths = many(S.mouth, mark);
  const dropGeo = soften(lathe([[0, -0.66], [0.38, -0.54], [0.58, -0.22], [0.56, 0.12], [0.34, 0.55], [0, 1.25]], 9)), DROPS = 26;
  const drops = many(dropGeo, ink(ACID, ACID, { flat: 1 }), DROPS), dropEdges = many(dropGeo, line(INK, 1.1), DROPS); drops.visible = dropEdges.visible = false;

  const noShow = new THREE.MeshBasicMaterial({ visible: false });
  const all = list.map((cert, i) => {
    const boxed = !!cert.pending, h = boxed ? BOX[1] : H, body = new THREE.Mesh(S.skin, ink('#fff', undefined, { map: label(cert), lit: 0.5, shine: 1, rim: 1 }));
    const pack = boxed ? carton(cert) : null; [body, pack].forEach((m) => { if (m) { m.matrixAutoUpdate = false; group.add(m); } });
    const hit = new THREE.Mesh(boxed ? new THREE.BoxGeometry(...BOX) : new THREE.CylinderGeometry(R * 1.06, R * 1.06, H, 12), noShow); hit.matrixAutoUpdate = false; hit.userData.can = i; group.add(hit);
    const slot = START[i] ?? i, rest = boxed ? -0.1 : (rnd() - 0.5) * 0.26;
    return { i, cert, boxed, h, body, pack, hit, slot, home: PLACES[slot].clone(), fall: 0, wait: 0, x0: 0, y0: 0, held: false, p: spring(), yaw: spring(rest), rest, face: 0, tilt: spring(), roll: spring(), peek: spring(), slip: spring(), tab: spring(), mouth: opened.has(i) ? 1 : 0, m: new THREE.Matrix4() };
  });
  const floors = [[0.84, 0.66], [1.25, 0.27], [1.56, 0.27], [1.72, 0.27]].map(([x, w]) => shadow(group, w, 0.29, [x, SILL + 0.002, Z]));

  const pops = [['KRAK', BONE], ['PSSSHT', ACID]].map(([w, c]) => { const m = sign(group, 1.6, 0.9, starburst(w, c), [0, 0, 0], [0, 0, 0], { flat: 1 }); m.visible = false; m.material.depthTest = false; m.renderOrder = 9; return m; });
  const tw = tweens(), spray = Array.from({ length: DROPS }, () => ({ life: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3(), size: 1 }));
  // From the room the whole collection is one target; up close every can is its own.
  const wide = [[0.838, 0.56, 1.1], [1.52, 0.66, 0.46]].map(([x, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), noShow); m.position.set(x, SILL + h / 2, Z); group.add(m); return m; });
  const hit = [...wide], each = all.map((c) => c.hit);

  let held = null, op = null, over = null, awake = 1, refusals = 0, drag = null, shots = 0;
  const state = () => ({ held: held ? held.i : null, opened: [...opened].filter((i) => i < N && !all[i].boxed), refusals, back: !!held && Math.round(held.face / BACK) % 2 !== 0 });
  const tell = () => api.emit('cans', state());
  const wake = () => { awake = 3; };
  const free = (c) => ABOVE[c.slot] == null || !all.some((o) => o !== c && o.slot === ABOVE[c.slot]);

  function stopOpening() { if (op) { op = null; } }
  function putBack(quiet) {
    if (!held) return; const c = held; held = null; stopOpening(); wake();
    c.held = false; c.face = c.rest + Math.round((c.yaw.x - c.rest) / (Math.PI * 2)) * Math.PI * 2;
    if (api.still) { c.p.x = c.p.v = 0; c.yaw.x = c.rest; }
    if (!quiet) tell();
  }
  function pick(i) {
    const c = all[i]; if (!c) return; if (held === c) return;
    putBack(true); wake();
    // Everything stacked above drops one place, and this can's own place becomes the top.
    let s = c.slot, wait = 0.15;
    while (ABOVE[s] != null) { const up = all.find((o) => o !== c && o.slot === ABOVE[s]); if (!up) break; const from = up.slot; up.slot = s; up.wait = wait; up.fall = 0; up.x0 = up.home.x; up.y0 = up.home.y; wait += 0.13; s = from; }
    c.slot = s; c.held = true; held = c; over = null; c.p.v = Math.max(c.p.v, 1.2); c.face = 0; c.yaw.x = c.yaw.x - Math.PI * 2; c.yaw.v = 4;
    if (api.still) { c.p.x = 1; c.p.v = 0; c.yaw.x = 0; c.yaw.v = 0; all.forEach((o) => { if (o !== c) o.home.copy(PLACES[o.slot]); }); }
    clink(1.1); noise({ time: 0.16, gain: 0.05, pass: 'bandpass', from: 700, to: 1900, delay: 0.04 }); tell();
  }
  function turn(dir = 1) { if (!held) return; held.face = (Math.round(held.face / BACK) + dir) * BACK; if (api.still) held.yaw.x = held.face; noise({ time: 0.12, gain: 0.05, pass: 'bandpass', from: 900, to: 1600 }); wake(); tell(); }
  function open() {
    const c = held; if (!c || op) return;
    if (Math.round(c.face / BACK) % 2) turn(1);
    if (c.boxed) {
      refusals++; if (!api.still) op = { t: 0, no: true, k: 0 }; else thud(0.25); tell(); return;
    }
    if (opened.has(c.i)) return;
    if (api.still) { crack(c); return; }
    op = { t: 0, k: 0 }; click(); tone({ from: 480, to: 620, time: 0.16, gain: 0.03, type: 'triangle' });
  }
  function crack(c) {
    opened.add(c.i); c.mouth = Math.max(c.mouth, 0.3); if (api.still) c.mouth = 1;
    noise({ time: 0.035, gain: 0.4, pass: 'highpass', from: 1800 }); tone({ from: 1500, to: 320, time: 0.06, gain: 0.16, type: 'square' });
    noise({ time: 0.62, gain: 0.2, pass: 'bandpass', from: 7200, to: 2600, q: 0.6, delay: 0.035, attack: 0.02 }); noise({ time: 1.5, gain: 0.022, pass: 'highpass', from: 6500, delay: 0.5, attack: 0.2 });
    c.tilt.v -= 5; c.roll.v += 1.6; wake(); tell();
  }
  const at = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), m = new THREE.Matrix4(), m2 = new THREE.Matrix4(), hold = new THREE.Vector3(), bend = new THREE.Vector3(), nil = new THREE.Matrix4().makeScale(0, 0, 0), size = { d: 1 };
  const mouthAt = (c) => at.set(0, 0.17, 0.028).applyMatrix4(c.m);
  function pop(n, c, x, y, turned) {
    const o = pops[n], tall = api.camera.aspect < 0.8, k = size.d * (tall ? 0.105 : 0.185); mouthAt(c); v.set(tall ? x * 0.46 : x, tall ? y * 0.5 : y, 0).multiplyScalar(size.d).applyQuaternion(api.camera.quaternion);
    o.position.copy(at).add(v); o.quaternion.copy(api.camera.quaternion).multiply(q.setFromAxisAngle(v.set(0, 0, 1), turned)); o.visible = true;
    tw.run(n ? 0.85 : 0.5, (t) => { const g = t < 0.14 ? t / 0.14 : 1; o.scale.setScalar(k * (0.3 + 0.7 * g + 0.16 * Math.sin(Math.min(1, t * 4) * Math.PI) * g)); }, () => { o.visible = false; });
  }
  function squirt(c, n) {
    for (; n > 0; n--) { const d = spray[shots++ % DROPS]; d.pos.copy(mouthAt(c)); d.vel.set((Math.random() - 0.5) * 1.7, 0.45 + Math.random() * 0.75, Math.random() * 0.16).applyQuaternion(api.camera.quaternion).multiplyScalar(size.d); d.life = 0.6 + Math.random() * 0.4; d.size = (0.006 + Math.random() ** 2 * 0.013) * size.d * 1.35; }
  }

  /* Drag to turn, hover to nudge. Flat only forwards taps, so the can listens for the rest while it is in focus. */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let canvas = null;
  const down = (ev) => { if (ev.target.tagName !== 'CANVAS' || !held || op) return; drag = { x: ev.clientX, far: 0, v: 0, t: ev.timeStamp }; };
  const move = (ev) => {
    if (drag && held) {
      const dx = ev.clientX - drag.x, dt = Math.max(8, ev.timeStamp - drag.t) / 1000; drag.x = ev.clientX; drag.t = ev.timeStamp; drag.far += Math.abs(dx);
      if (drag.far > 9) { const g = dx * (window.innerWidth < 800 ? 0.016 : 0.011); held.yaw.x += g; held.yaw.v = 0; drag.v = drag.v * 0.6 + (g / dt) * 0.4; drag.on = true; }
      return;
    }
    if (ev.pointerType !== 'mouse' || ev.target.tagName !== 'CANVAS') { over = null; return; }
    canvas = ev.target; const r = canvas.getBoundingClientRect();
    ray.setFromCamera(ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), api.camera);
    const f = ray.intersectObjects(each, false)[0]; over = f ? f.object.userData.can : null; canvas.style.cursor = f ? (held?.i === over ? 'grab' : 'pointer') : ''; wake();
  };
  const lift = () => { if (drag?.on && held) { held.face = Math.round((held.yaw.x + clamp(drag.v, -16, 16) * 0.2) / BACK) * BACK; held.yaw.v = clamp(drag.v, -16, 16); if (api.still) { held.yaw.x = held.face; held.yaw.v = 0; } tell(); } drag = null; };
  const listen = (on) => { const f = on ? 'addEventListener' : 'removeEventListener'; window[f]('pointerdown', down); window[f]('pointermove', move); window[f]('pointerup', lift); window[f]('pointercancel', lift); if (!on && canvas) { canvas.style.cursor = ''; canvas = null; } };

  function stand(c, dt) { // On the shelf: fall into the place below, with one small bounce.
    const to = PLACES[c.slot]; if (c.home.y <= to.y + 0.0004 && !c.fall) { c.home.copy(to); return; }
    if ((c.wait -= dt) > 0) return;
    c.fall -= 7.5 * dt; c.home.y += c.fall * dt; const k = clamp((c.y0 - c.home.y) / Math.max(0.01, c.y0 - to.y)); c.home.x = c.x0 + (to.x - c.x0) * k;
    if (c.home.y <= to.y) { c.home.copy(to); c.x0 = to.x; const hard = -c.fall; c.fall = hard > 0.7 ? hard * 0.24 : 0; if (hard > 0.7) { clink(1); thud(0.12); c.roll.v += c.i % 2 ? 1.5 : -1.5; } }
  }
  function place(c, dt, t) {
    const cam = api.camera, still = api.still;
    if (still) { c.p.x = c.held ? 1 : 0; c.p.v = 0; } else step(c.p, c.held ? 1 : 0, c.held ? 62 : 58, c.held ? 10.5 : 11, dt);
    if (!c.held && c.p.x <= 0) {
      if (c.p.v < -0.25) { clink(clamp(-c.p.v / 3, 0.35, 1)); c.roll.v += (c.i % 2 ? -1 : 1) * Math.min(1.6, -c.p.v * 0.5); }
      if (c.p.x < 0) { c.x0 = c.home.x; c.y0 = c.home.y; c.wait = c.fall = 0; }
      c.p.x = 0; c.p.v = 0;
    }
    const p = clamp(c.p.x, 0, 1.12), out = clamp(p);
    if (p > 0) { if (!c.held || p > 0.85) { const to = PLACES[c.slot]; ['x', 'y', 'z'].forEach((a) => { c.home[a] = damp(c.home[a], to[a], 13, dt); }); c.fall = 0; } } else if (!still) stand(c, dt); else c.home.copy(PLACES[c.slot]);

    const opening = op && held === c && !op.no;
    if (drag?.on && c.held) c.yaw.v = 0; else if (still) c.yaw.x = c.held ? c.face : c.rest; else step(c.yaw, c.held ? c.face : c.face || c.rest, 46, 8.4, dt);
    step(c.tilt, c.held ? (opening && op.t < 1.05 ? 0.98 : 0.3) : 0, 90, 13, dt); if (still) { c.tilt.x = c.held ? 0.34 : 0; c.tilt.v = 0; }
    step(c.roll, 0, 210, 9, dt); if (still) c.roll.x = 0;
    step(c.peek, over === c.i && !c.held && !still ? 1 : 0, 170, 13, dt);
    step(c.slip, 0, 260, 9, dt);
    const lifted = opened.has(c.i), straining = opening && !lifted && op.t > 0.14;
    const tabTo = straining ? 0.24 : !lifted ? 0 : opening && op.t < 0.85 ? 1.62 : c.held ? 0.72 : free(c) ? 1.42 : 0.12;
    if (still) c.tab.x = tabTo; else step(c.tab, tabTo, 420, 19, dt);
    if (lifted) c.mouth = Math.min(1, c.mouth + dt * 9);

    const tan = Math.tan((cam.fov * Math.PI) / 360), far = c.h / ((cam.aspect < 0.8 ? 0.35 : 0.63) * 2 * tan); if (c.held) size.d = far;
    hold.set(0, still ? 0 : Math.sin(t * 1.5) * 0.0035, -far).applyMatrix4(cam.matrixWorld);
    v.copy(c.home); v.y += c.h / 2; v.z += c.peek.x * 0.045; bend.copy(v); bend.z += 0.42; bend.y += c.held ? 0.02 : 0.08;
    const a = (1 - p) ** 2, b = 2 * p * (1 - p), d = p * p; at.set(0, 0, 0).addScaledVector(v, a).addScaledVector(bend, b).addScaledVector(hold, d);
    q.identity().slerp(cam.quaternion, out); q.multiply(q2.setFromEuler(e.set(c.tilt.x + c.peek.x * -0.05, 0, c.roll.x * (c.held ? 0.8 : 1), 'ZXY'))).multiply(q2.setFromAxisAngle(Y, c.yaw.x));
    // On the sill it rocks on its foot, in the hand around its middle.
    v.set(0, c.h / 2, 0).applyQuaternion(q); v.y -= c.h / 2; at.addScaledVector(v, 1 - out);
    m.compose(at, q, one);
    c.hit.matrix.copy(m); c.hit.matrixWorldNeedsUpdate = true;
    if (c.boxed) { c.pack.matrix.copy(m); c.pack.matrixWorldNeedsUpdate = true; m.multiply(m2.makeTranslation(c.slip.x, -0.012 + Math.abs(c.slip.x) * 0.3, 0)); }
    c.body.material.uniforms.uLit.value = 0.5 + out * 0.32;
    c.m.copy(m); c.body.matrix.copy(m); c.body.matrixWorldNeedsUpdate = true;
    [steel, edges, scores].forEach((o) => o.setMatrixAt(c.i, m));
    m2.makeRotationX(c.tab.x).setPosition(0, 0.1668, 0); m2.premultiply(m); tabs.setMatrixAt(c.i, m2); tabEdges.setMatrixAt(c.i, m2);
    if (c.mouth > 0) { m2.makeScale(c.mouth, 1, c.mouth).setPosition(0, 0.1663, 0.0285); m2.premultiply(m); mouths.setMatrixAt(c.i, m2); } else mouths.setMatrixAt(c.i, nil);
  }
  function sequence(dt) {
    if (!op) return; op.t += dt; const c = held;
    if (op.no) { // The carton: three stubborn shakes and it goes quiet again.
      if (op.k < 3 && op.t > op.k * 0.13) { const s = op.k % 2 ? 1 : -1; c.roll.v += s * (4.6 - op.k); c.slip.v -= s * 0.32; thud(0.22); clink(0.4, 0.03); op.k++; }
      if (op.t > 0.75) op = null; return;
    }
    if (op.k === 0 && op.t > 0.34) { op.k = 1; crack(c); pop(0, c, -0.186, 0.03, 0.16); }
    if (op.k === 1 && op.t > 0.42) { op.k = 2; pop(1, c, 0.19, 0.08, -0.1); }
    if (op.k > 0 && op.t < 0.74) { op.owed = (op.owed ?? 13) + dt * 34; const n = Math.floor(op.owed); op.owed -= n; squirt(c, n); }
    if (op.k === 2 && op.t > 0.86) { op.k = 3; click(); }
    if (op.t > 1.15) op = null;
  }
  function droplets(dt) {
    let live = 0;
    spray.forEach((d, i) => {
      if (d.life <= 0) { drops.setMatrixAt(i, nil); dropEdges.setMatrixAt(i, nil); return; }
      live++; d.life -= dt; d.vel.y -= 4.4 * size.d * dt; d.pos.addScaledVector(d.vel, dt); const s = d.size * clamp(d.life * 5);
      m.compose(d.pos, q.setFromUnitVectors(Y, v.copy(d.vel).normalize().negate()), at.set(s, s * 1.15, s)); drops.setMatrixAt(i, m); dropEdges.setMatrixAt(i, m);
    });
    drops.visible = dropEdges.visible = live > 0; drops.instanceMatrix.needsUpdate = dropEdges.instanceMatrix.needsUpdate = true;
  }

  const anchor = new THREE.Vector3(0.96, 2.62, Z);
  const view = { pos: [1.2, 2.06, 2.3], look: [1.2, 1.98, Z], fov: 38, card: 'right', portrait: { pos: [1.2, 2.06, 3.7], look: [1.2, 1.98, Z], fov: 50 } };
  return {
    id: 'cans', label: 'Cans', group, hit, anchor,
    view,
    onHover(on) { if (on && !api.still) { all.forEach((c, k) => { c.roll.v += (k % 2 ? 1 : -1) * (0.5 + rnd() * 0.35); }); wake(); } },
    onEnter() { hit.splice(0, hit.length, ...each); listen(true); wake(); },
    onLeave() { hit.splice(0, hit.length, ...wide); listen(false); over = null; drag = null; putBack(); wake(); },
    action(name, data) {
      if (name === 'pick') pick(data); else if (name === 'open') open(); else if (name === 'turn') turn(data || 1); else if (name === 'back') putBack();
      return state();
    },
    press(u, h) {
      const i = h?.id === 'cans' ? h.object.userData.can : null;
      if (i == null) { putBack(); return; }
      if (held?.i !== i) { pick(i); return; }
      const y = v.copy(h.point).applyMatrix4(m.copy(held.hit.matrixWorld).invert()).y;
      if (held.boxed || (y > 0.1 && !opened.has(i))) open(); else turn(u < 0 ? -1 : 1);
    },
    update(dt, t, { focused }) {
      const wideness = api.camera.aspect; view.pos[2] = Z + Math.max(2.11, 3.35 / wideness); // Step back until the whole shelf fits beside the card.
      anchor.x = wideness < 1.5 ? 1.18 : 0.96; // On narrow screens the captions sit closer together: keep clear of the heavy bag's.
      if (!focused && awake <= 0) return;
      awake -= dt; sequence(dt); tw.tick(dt);
      all.forEach((c) => place(c, dt, t)); droplets(dt);
      [steel, edges, scores, tabs, tabEdges, mouths].forEach((o) => { o.instanceMatrix.needsUpdate = true; });
      [6, 7, 8].forEach((slot, i) => { floors[i + 1].visible = !all.some((c) => c.slot === slot && c.p.x > 0.05); });
    },
    dispose() { listen(false); },
  };
}
