/* The desk. He works on the monitor beside it (me.js), so the laptop is the way in to the projects: focus it, the lid lifts, the camera squares up
   to the screen, then the page puts real HTML exactly over it (see components/flat/Desktop.js). */
import { noise, thud, tone } from '../sound';
import { THREE, INK, BONE, RED, ink, put, box, cyl, ball, ring, lathe, pipe, slab, sign, draw, bake, shadow, damp, clamp, tweens } from '../kit';
import { ASPECT, fit, loadLogos, paintScreen } from '../../components/flat/DesktopScreen';

const SCREEN = { w: 0.74, h: 0.46 };
const OPEN = 0.3, AJAR = -0.72, FOV = 34; // lid angles from upright, and the lens at the desk

export default function laptop(api) {
  const group = new THREE.Group(), still = new THREE.Group(), lid = new THREE.Group();
  group.position.set(-2.75, 0, 0.62); group.add(still);
  const dark = ink('#212227', INK, { rim: 0.9 }), black = ink('#17181b', INK), wood = ink('#e9dcc6', '#9b4a3b'), metal = ink('#d8d2c6', '#6a4a46', { shine: 1 }), red = ink(RED, '#7c1511');

  // Desk: thick bone top on black steel legs, with a drawer unit.
  put(still, box(2.9, 0.07, 0.86, 0.015), wood, [0.2, 0.76, 0], [0, 0, 0], 1.3);
  [[-1.16, -0.36], [-1.16, 0.36], [1.56, -0.36], [1.56, 0.36]].forEach(([x, z]) => put(still, box(0.06, 0.73, 0.06, 0.005), black, [x, 0.365, z]));
  put(still, box(2.7, 0.05, 0.04, 0), black, [0.2, 0.64, -0.36]);
  put(still, box(0.5, 0.56, 0.7, 0.012), dark, [-0.8, 0.42, 0.02]);
  [0.58, 0.41, 0.24].forEach((y) => { put(still, box(0.44, 0.145, 0.03, 0.008), red, [-0.8, y, 0.375]); put(still, box(0.14, 0.018, 0.03, 0.004), black, [-0.8, y + 0.02, 0.4]); });
  shadow(still, 3.6, 1.7, [0.2, 0.004, 0.2]);

  // Desk mat, mug, books.
  put(still, box(1.34, 0.008, 0.6, 0), black, [-0.12, 0.8, 0.08], [0, 0, 0], 0.7);
  put(still, lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0.05, 0.11], [0.043, 0.11], [0.043, 0.02], [0, 0.02]]), ink(BONE, '#a2584a'), [0.42, 0.796, -0.2]);
  put(still, ring(0.03, 0.009, 16), ink(BONE, '#a2584a'), [0.48, 0.852, -0.2]);
  [['#f2362b', 0.3, 0.05], ['#f1e9dc', 0.27, 0.04], ['#26272c', 0.31, 0.055]].reduce((y, [c, w, t], i) => { put(still, box(w, t, 0.21, 0.006), ink(c, i === 1 ? '#a2584a' : INK), [1.5, y + t / 2, -0.2], [0, 0.12 - i * 0.16, 0]); return y + t; }, 0.796);
  // Hand wraps: one still rolled, its tail left hanging off the desk.
  const cloth = ink(BONE, '#a2584a'), tail = new THREE.Shape([[0, 0], [0.24, 0], [0.24, 0.006], [0, 0.006]].map(([x, y]) => new THREE.Vector2(x, y)));
  put(still, cyl(0.05, 0.05, 0.06, 26), red, [0.5, 0.846, 0.26], [Math.PI / 2, 0, 0]);
  [0.041, 0.029, 0.017].forEach((r) => put(still, ring(r, 0.0022, 22), cloth, [0.5, 0.846, 0.2905], [0, 0, 0], 0));
  put(still, slab(tail, 0.06), red, [0.5, 0.796, 0.23], [0, 0, 0], 0.8);
  // Notebook and pen.
  put(still, box(0.2, 0.018, 0.27, 0.004), ink('#26272c', INK), [-0.93, 0.806, 0.2], [0, 0.2, 0]); put(still, box(0.19, 0.012, 0.26, 0), cloth, [-0.927, 0.806, 0.204], [0, 0.2, 0], 0);
  put(still, box(0.012, 0.02, 0.272, 0), red, [-0.86, 0.806, 0.186], [0, 0.2, 0], 0); put(still, cyl(0.006, 0.006, 0.17, 8), red, [-0.95, 0.822, 0.2], [Math.PI / 2, 0, 0.5], 0.7);
  // Power lead, over the back edge.
  put(still, pipe([[-0.54, 0.812, 0.02], [-0.66, 0.803, 0.0], [-0.7, 0.803, -0.2], [-0.74, 0.8, -0.42], [-0.74, 0.62, -0.49], [-0.72, 0.3, -0.52], [-0.78, 0.02, -0.5]], 0.007, 44), black, [0, 0, 0], [0, 0, 0], 0.6);

  // The laptop.
  const lap = new THREE.Group(); lap.position.set(-0.14, 0.805, 0.06); group.add(lap);
  const base = new THREE.Group(); lap.add(base);
  put(base, box(0.8, 0.022, 0.52, 0.01), metal, [0, 0.011, 0.02], [0, 0, 0], 1.1);
  put(base, box(0.7, 0.004, 0.22, 0.002), black, [0, 0.023, -0.06], [0, 0, 0], 0);
  const key = box(0.041, 0.008, 0.034, 0), keyMat = ink('#33343a', INK);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) put(base, key, (r === 1 && k === 1) || (r === 2 && k > 0 && k < 4) ? red : keyMat, [-0.319 + k * 0.049 + (r % 2) * 0.004, 0.028, -0.135 + r * 0.046], [0, 0, 0], 0);
  put(base, box(0.24, 0.003, 0.13, 0.002), ink('#b9b1a4', '#5a3c39'), [0, 0.023, 0.17], [0, 0, 0], 0.5);
  [-0.26, 0.26].forEach((x) => put(base, cyl(0.013, 0.013, 0.15, 14), black, [x, 0.024, -0.243], [0, 0, Math.PI / 2], 0.8));
  bake(base);
  lid.position.set(0, 0.022, -0.24); lap.add(lid);
  put(lid, box(0.8, 0.53, 0.018, 0.01), metal, [0, 0.27, -0.009], [0, 0, 0], 1.1);
  put(lid, box(0.78, 0.5, 0.004, 0.004), ink('#0c0d0f', INK, { flat: 1 }), [0, 0.272, 0.001], [0, 0, 0], 0);
  put(lid, cyl(0.0045, 0.0045, 0.002, 14), ink('#33343a', INK, { flat: 1 }), [0, 0.5155, 0.004], [Math.PI / 2, 0, 0], 0);
  sign(lid, 0.066, 0.0165, draw(256, 64, (c, W, H, f) => { c.fillStyle = BONE; c.font = `400 58px ${f.display}`; c.textAlign = 'center'; c.fillText('4RYAN', W / 2, 56); }), [0, 0.0345, 0.0038], [0, 0, 0], { flat: 1 });
  let art = {}, gone = false;
  const paint = (k) => (c, W, H, f) => paintScreen(c, W, H, f, art, k);
  const picture = draw(1776, 1104, paint(1)), screen = sign(lid, SCREEN.w, SCREEN.h, picture, [0, 0.278, 0.0045], [0, 0, 0], { flat: 1 });
  screen.userData.keep = true; bake(lid);
  loadLogos().then((a) => { if (!gone) { art = a; picture.repaint(paint(1)); } });
  shadow(group, 1.05, 0.72, [-0.14, 0.8045, 0.1]);

  bake(still);

  const hit = new THREE.Mesh(box(0.86, 0.62, 0.6, 0), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(-0.14, 1.06, 0); group.add(hit);

  /* The open screen, measured once: the camera and the page both aim at this pose, never at a moving lid. */
  lid.rotation.x = -OPEN; group.updateMatrixWorld(true);
  const c = screen.getWorldPosition(new THREE.Vector3()), q = screen.getWorldQuaternion(new THREE.Quaternion());
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), p = new THREE.Vector3();
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => screen.localToWorld(new THREE.Vector3((x * SCREEN.w) / 2, (y * SCREEN.h) / 2, 0)));
  /* Stand where the screen fills the place fit() gives it. */
  function view() {
    const w = window.innerWidth, h = window.innerHeight, f = fit(w, h);
    const tall = f.compact ? Math.min(h * 0.72, (w * 0.9) / ASPECT) : f.height, mid = f.compact ? h / 2 : f.top + f.height / 2;
    const d = (SCREEN.h * h) / tall / (2 * Math.tan((FOV * Math.PI) / 360)), look = c.clone().addScaledVector(up, ((mid - h / 2) * SCREEN.h) / tall);
    return { pos: look.clone().addScaledVector(n, d).toArray(), look: look.toArray(), fov: FOV, lock: true, card: 'none' };
  }

  const tw = tweens();
  let tilt = AJAR, inside = false, stop = null;
  lid.rotation.x = -tilt;
  const move = (s, fn, done) => { stop?.(); stop = tw.run(s, fn, () => { stop = null; done?.(); }); };

  return {
    id: 'laptop', label: 'Laptop', group, hit: [hit],
    anchor: new THREE.Vector3(-3.3, 1.4, 0.6),
    get view() { return view(); },
    /* The lid dips under your fingers, swings up, goes a little too far and settles before the camera lands. */
    onEnter() {
      inside = true;
      const { innerWidth: w, innerHeight: h } = window, f = fit(w, h); picture.repaint(paint(f.compact ? 1 : f.width / 1184));
      if (api.still) { stop?.(); stop = null; tilt = OPEN; return; }
      const from = tilt;
      noise({ time: 0.34, gain: 0.05, pass: 'bandpass', from: 380, to: 1300, delay: 0.1, attack: 0.08 }); tone({ from: 190, to: 120, time: 0.05, gain: 0.12, type: 'triangle', delay: 0.62 });
      move(0.95, (k) => {
        if (k < 0.13) { tilt = from - 0.07 * Math.sin((k / 0.13) * Math.PI * 0.5); return; }
        const r = clamp((k - 0.13) / 0.87) - 1; tilt = from - 0.07 + (OPEN - from + 0.07) * (1 + 2.9 * r * r * r + 1.9 * r * r);
      }, () => { tilt = OPEN; });
    },
    onLeave() {
      inside = false;
      if (api.still) { tilt = AJAR; return; }
      const from = tilt; let hit = false;
      move(0.7, (k) => {
        const a = k < 0.6 ? (k / 0.6) ** 2 : 1 - 0.09 * Math.sin(((k - 0.6) / 0.4) * Math.PI);
        if (k >= 0.6 && !hit) { hit = true; thud(0.28); }
        tilt = from + (AJAR - from) * a;
      });
    },
    update(dt, t, { hovered }) {
      tw.tick(dt);
      if (!stop) tilt = inside ? OPEN : api.still ? AJAR : damp(tilt, hovered ? AJAR + 0.24 : AJAR, 9, dt);
      lid.rotation.x = -tilt;
    },
    /* The open screen's four corners in page pixels, so HTML can sit exactly on it. */
    screen(camera, w, h) { return corners.map((v) => { p.copy(v).project(camera); return [(p.x * 0.5 + 0.5) * w, (-p.y * 0.5 + 0.5) * h]; }); },
    dispose() { gone = true; },
  };
}
