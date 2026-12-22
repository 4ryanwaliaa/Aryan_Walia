/* The flat: a red room in Hyderabad at night. Metres. The front wall is missing, like a stage set.
   Back wall z = 0, floor y = 0, side walls x = -5 and x = 5, room depth 5. */
import { THREE, INK, BONE, RED, ink, put, box, plane, cyl, slab, sign, draw, bake, shadow, seeded, pipe, ring } from './kit';

export const WINDOW = { x: 2.28, y: 2.76, w: 3.5, h: 2.5 };

function charminar(c, x, base, s, fill, glow) {
  const R = (a, b, w, h) => c.fillRect(x + a * s, base - (b + h) * s, w * s, h * s);
  c.fillStyle = fill;
  R(-50, 0, 100, 92); R(-54, 92, 108, 5); R(-46, 97, 92, 16); R(-54, 113, 108, 4);
  for (let i = -44; i <= 40; i += 12) { c.beginPath(); c.arc(x + (i + 4) * s, base - 117 * s, 5 * s, Math.PI, 0); c.fill(); }
  [-58, 46].forEach((a) => {
    R(a, 0, 12, 150);
    [60, 98, 124, 146].forEach((y) => R(a - 3, y, 18, 4));
    R(a + 1.5, 150, 9, 16);
    c.beginPath(); c.ellipse(x + (a + 6) * s, base - 166 * s, 7 * s, 9 * s, 0, 0, 7); c.fill();
    R(a + 5.2, 172, 1.6, 15);
  });
  [-32, 22].forEach((a) => { R(a, 113, 9, 32); R(a - 2, 126, 13, 3); c.beginPath(); c.ellipse(x + (a + 4.5) * s, base - 145 * s, 5.5 * s, 7 * s, 0, 0, 7); c.fill(); R(a + 4, 150, 1.2, 10); });
  const arch = (cx, w, h, y0 = 0) => {
    c.beginPath(); c.moveTo(x + (cx - w / 2) * s, base - y0 * s); c.lineTo(x + (cx - w / 2) * s, base - (y0 + h * 0.6) * s);
    c.quadraticCurveTo(x + (cx - w / 2) * s, base - (y0 + h * 0.86) * s, x + cx * s, base - (y0 + h) * s);
    c.quadraticCurveTo(x + (cx + w / 2) * s, base - (y0 + h * 0.86) * s, x + (cx + w / 2) * s, base - (y0 + h * 0.6) * s);
    c.lineTo(x + (cx + w / 2) * s, base - y0 * s); c.fill();
  };
  c.fillStyle = glow; arch(0, 46, 72);
  for (let i = 0; i < 6; i++) arch(-35 + i * 14, 7, 11, 99);
}

const skylines = {
  far: (c, w, h) => {
    const r = seeded(7); c.fillStyle = '#6d1a15';
    for (let x = -20; x < w; x += 34 + r() * 46) { const b = 90 + r() * r() * 330; c.fillRect(x, h - b, 40 + r() * 50, b); if (r() > 0.7) c.fillRect(x + 18, h - b - 46, 3, 46); }
    c.fillRect(170, h - 420, 150, 420); c.beginPath(); c.ellipse(245, h - 420, 75, 20, 0, 0, 7); c.fill(); c.fillRect(240, h - 500, 6, 80);
    c.fillStyle = '#f2362b';
    for (let i = 0; i < 260; i++) { const x = r() * w, y = h - r() * 330; const p = c.getImageData(x, y, 1, 1).data; if (p[3] > 200) c.fillRect(x, y, 4, 6); }
  },
  bridge: (c, w, h) => {
    c.fillStyle = '#2a0d0d'; c.strokeStyle = '#2a0d0d';
    c.fillRect(0, h - 120, w, 16);
    [w * 0.3, w * 0.74].forEach((x) => {
      c.beginPath(); c.moveTo(x - 13, h); c.lineTo(x - 5, h - 420); c.lineTo(x + 5, h - 420); c.lineTo(x + 13, h); c.fill();
      c.lineWidth = 2.4; for (let i = 1; i < 13; i++) [-1, 1].forEach((k) => { c.beginPath(); c.moveTo(x, h - 414 + i * 11); c.lineTo(x + k * i * 24, h - 118); c.stroke(); });
      c.fillStyle = '#f2362b'; c.beginPath(); c.arc(x, h - 428, 6, 0, 7); c.fill(); c.fillStyle = '#2a0d0d';
    });
    c.fillStyle = '#f1e9dc'; for (let x = 12; x < w; x += 44) c.fillRect(x, h - 130, 4, 8);
  },
  near: (c, w, h) => {
    const r = seeded(21); c.fillStyle = INK;
    for (let x = -10; x < w; x += 60 + r() * 70) {
      const b = 50 + r() * 100; c.fillRect(x, h - b, 74 + r() * 60, b);
      if (r() > 0.45) { c.fillRect(x + 14, h - b - 30, 34, 22); c.fillRect(x + 17, h - b - 10, 4, 12); c.fillRect(x + 41, h - b - 10, 4, 12); }
    }
    charminar(c, w * 0.34, h - 20, 2.35, INK, '#f1e9dc');
    c.fillStyle = INK; c.fillRect(0, h - 44, w, 44);
    for (let i = 0; i < 170; i++) { const x = r() * w, y = h - 8 - r() * 130; const p = c.getImageData(x, y, 1, 1).data; if (p[3] > 200 && p[0] < 60) { c.fillStyle = r() > 0.4 ? '#f1e9dc' : '#f2362b'; c.fillRect(x, y, 6, 8); } }
  },
};

export default function createRoom() {
  const group = new THREE.Group(), still = new THREE.Group(), out = new THREE.Group();
  group.add(still, out);
  const red = ink('#e23327', '#5a0f0d'), redSide = ink('#c42a20', '#3d0a0a'), floor = ink('#2a2427', '#101013'), trim = ink('#1b1c20', INK), bone = ink(BONE, '#a2584a');
  const { x, y, w, h } = WINDOW;

  // Back wall with the window cut out. It runs far above the stage so tall phone screens never see its end.
  const wall = new THREE.Shape([[-5, 0], [5, 0], [5, 9], [-5, 9]].map(([a, b]) => new THREE.Vector2(a, b)));
  wall.holes.push(new THREE.Path([[x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2]].map(([a, b]) => new THREE.Vector2(a, b))));
  put(still, new THREE.ExtrudeGeometry(wall, { depth: 0.24, bevelEnabled: false }), red, [0, 0, -0.24], [0, 0, 0], 0);
  put(still, plane(12, 9), redSide, [-5, 4.5, 6], [0, Math.PI / 2, 0], 0);
  put(still, plane(12, 9), redSide, [5, 4.5, 6], [0, -Math.PI / 2, 0], 0);
  put(still, plane(10, 12), floor, [0, 0, 6], [-Math.PI / 2, 0, 0], 0);
  // Corners, skirting and floor boards, drawn as ink lines.
  const flatInk = ink(INK, INK, { flat: 1 });
  [-5, 5].forEach((s) => put(still, box(0.035, 9, 0.035, 0), flatInk, [s, 4.5, 0.01], [0, 0, 0], 0));
  put(still, box(10, 0.16, 0.05, 0.01), trim, [0, 0.08, 0.02]);
  [-4.98, 4.98].forEach((s) => put(still, box(0.05, 0.16, 12, 0.01), trim, [s, 0.08, 6]));
  for (let i = 0; i < 17; i++) put(still, box(0.014, 0.002, 12, 0), flatInk, [-5 + i * 0.62, 0.002, 6], [0, 0, 0], 0);
  const r = seeded(4);
  for (let i = 0; i < 26; i++) put(still, box(0.62, 0.002, 0.014, 0), flatInk, [-4.69 + Math.floor(r() * 16) * 0.62, 0.002, r() * 6], [0, 0, 0], 0);
  // A steel beam and pipes under the ceiling: the bag hangs from the beam.
  put(still, box(10, 0.2, 0.05, 0), trim, [0, 4.72, 1.7]); put(still, box(10, 0.05, 0.24, 0), trim, [0, 4.62, 1.7]); put(still, box(10, 0.05, 0.24, 0), trim, [0, 4.82, 1.7]);
  put(still, pipe([[-5, 4.5, 0.12], [0, 4.5, 0.12], [0.24, 4.5, 0.12], [0.24, 4.2, 0.12], [0.24, 1.4, 0.12], [0.24, 0, 0.12]], 0.035, 60), trim);
  [3.6, 2.4, 1.2].forEach((b) => put(still, ring(0.055, 0.016, 14), trim, [0.24, b, 0.09], [Math.PI / 2, 0, 0]));

  // The name, painted straight on the wall, with a few drips.
  const mural = draw(2048, 1240, (c, W, H, f) => {
    c.fillStyle = BONE; c.textBaseline = 'alphabetic';
    const fit = (t, y0, hh) => {
      c.font = `400 200px ${f.display}`; const m = c.measureText(t), tall = m.actualBoundingBoxAscent;
      c.save(); c.translate(14, y0); c.scale((W - 40) / m.width, hh / tall); c.fillText(t, 0, 0); c.restore();
    };
    fit('ARYAN', 596, 580); fit('WALIA', 1212, 580);
    const q = seeded(12);
    for (let i = 0; i < 11; i++) { const px = 60 + q() * (W - 120), py = 1200; if (c.getImageData(px, py, 1, 1).data[3] > 100) { const l = 10 + q() * 26; c.fillRect(px - 3, py, 6, l); c.beginPath(); c.arc(px, py + l, 5, 0, 7); c.fill(); } }
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) { c.globalAlpha = 1; c.beginPath(); c.arc(q() * W, q() * H, q() * q() * 4.4, 0, 7); c.fill(); }
  });
  const name = sign(still, 4.75, 2.88, mural, [-2.42, 2.94, 0.012], [0, 0, 0], { lit: 0.12, shade: '#c98d7f' }); name.userData.keep = true;

  // Window frame and sill.
  const f = 0.09, frame = ink('#26272c', INK, { lit: 0.2 });
  [[x, y + h / 2, w + 0.18, f], [x, y - h / 2, w + 0.18, f], [x, y + 0.55, w, 0.05]].forEach(([a, b, c, d]) => put(still, box(c, d, 0.16, 0.012), frame, [a, b, 0]));
  [x - w / 2, x + w / 2].forEach((a) => put(still, box(f, h, 0.16, 0.012), frame, [a, y, 0]));
  [x - w / 6, x + w / 6].forEach((a) => put(still, box(0.05, h, 0.09, 0.01), frame, [a, y, -0.04]));
  put(still, box(w + 0.44, 0.07, 0.42, 0.015), bone, [x, y - h / 2 - 0.06, 0.13]);

  // Outside: sky, then three layers of Hyderabad that slide past each other as the camera moves.
  const sky = draw(512, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0.34, INK); g.addColorStop(0.55, '#3a0f0e'); g.addColorStop(0.74, '#c42a20'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  const layer = (t, W, H, X, Y, Z) => { const m = sign(out, W, H, t, [X, Y, Z], [0, 0, 0], { flat: 1 }); m.userData.keep = true; return m; };
  layer(sky, 30, 17, x, 5.2, -14);
  layer(draw(2048, 640, skylines.far), 17, 5.3, x + 0.6, 3.05, -9.5);
  layer(draw(1600, 560, skylines.bridge), 10.5, 3.68, x + 2.3, 2.3, -6.4);
  layer(draw(1800, 620, skylines.near), 8.4, 2.9, x + 1.05, 2.42, -3.6);

  // Two industrial pendants. Their light pools are the lamps in the kit.
  [[-2.5, 4.52, 2.1], [3.3, 4.42, 1.9]].forEach(([a, b, d]) => {
    put(still, cyl(0.008, 0.008, 3, 6), trim, [a, b + 1.6, d], [0, 0, 0], 0);
    put(still, new THREE.CylinderGeometry(0.06, 0.3, 0.24, 28, 1, true), ink('#1b1c20', INK, { side: THREE.DoubleSide }), [a, b, d]);
    put(still, cyl(0.06, 0.06, 0.1), trim, [a, b + 0.15, d]);
    put(still, new THREE.SphereGeometry(0.1, 18, 12), ink('#fff3d8', '#fff3d8', { flat: 1 }), [a, b - 0.08, d], [0, 0, 0], 0);
  });
  // Rug.
  const rug = draw(1024, 640, (c, W, H) => {
    c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 4; c.strokeRect(58, 58, W - 116, H - 116);
    c.fillStyle = RED; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const cx = 128 + i * 96, cy = 128 + j * 96; c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4); c.fillStyle = (i + j) % 2 ? RED : INK; c.fillRect(-26, -26, 52, 52); if (!((i + j) % 2)) { c.fillStyle = BONE; c.fillRect(-10, -10, 20, 20); } c.restore(); }
  });
  const rg = put(still, box(3.5, 0.025, 2.1, 0), ink('#c9bca9', '#6f3a31'), [0.35, 0.013, 2.9], [0, 0.05, 0]); rg.userData.keep = true;
  sign(rg, 3.5, 2.1, rug, [0, 0.014, 0], [-Math.PI / 2, 0, 0], { lit: 0.1, shade: '#7a4640' });
  bake(still);
  return { group, update() {} };
}
export { slab, shadow };
