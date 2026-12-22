/* Aryan, always seen from behind: grey zip hoodie, white over-ear headphones, loose jeans, messy black hair.
   Built from rigid parts on joints. Arms and legs find their own bend, so a pose is only a few points:
   where the body is, where the hands go and where the feet stand. He faces local -z and has no face. */
import { THREE, INK, RED, BONE, ink, put, box, cyl, ball, ring, lathe, slab, sign, draw, bake, seeded, clamp } from './kit';

const COLORS = ['#cfcac3', '#17171b', '#c98d66', '#33353d', '#8e4630', '#f4efe6', '#a7a29b', RED];
const C = { hoodie: 0, hair: 1, skin: 2, jeans: 3, shoe: 4, white: 5, rib: 6, red: 7 };
const UPPER = 0.285, FORE = 0.255, THIGH = 0.43, SHIN = 0.42;

/* One pose, as plain numbers so two of them can be mixed.
   at + yaw: his place on the floor. The rest is measured from there. */
export const POSE = {
  sit: { at: [0, 0, 0], yaw: 0, hip: [0, 0.585, 0], lean: -0.1, twist: 0, roll: 0, head: [-0.06, 0, 0], left: [-0.15, 0.865, -0.47], right: [0.15, 0.865, -0.47], footL: [-0.13, 0.045, -0.42], footR: [0.14, 0.045, -0.36] },
  stand: { at: [0, 0, 0], yaw: 0, hip: [0, 0.89, 0], lean: -0.03, twist: 0, roll: 0, head: [0, 0, 0], left: [-0.3, 0.86, -0.05], right: [0.3, 0.86, -0.05], footL: [-0.11, 0.045, 0], footR: [0.11, 0.045, 0] },
};
export function mix(a, b, k) {
  const out = {};
  Object.keys(a).forEach((n) => { const x = a[n], y = b[n] ?? x; out[n] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k; });
  return out;
}

export default function figure(parent) {
  const strip = draw(COLORS.length * 16, 16, (c) => COLORS.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 16, 0, 16, 16); }));
  const mat = ink('#fff', '#6b3f3c', { map: strip, lit: 0.12, rim: 0.7 });
  const add = (g, geo, cell, pos, rot, w = 1.25) => {
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (cell + 0.5) / COLORS.length, 0.5);
    return put(g, geo, mat, pos, rot, w);
  };
  const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
  const root = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); parent.add(root); root.add(hips); hips.add(torso); torso.add(head);

  const seat = new THREE.Group(); hips.add(seat);
  const pelvis = ball(0.155, 20, 14); pelvis.scale(1.05, 0.72, 0.86); add(seat, pelvis, C.jeans, [0, -0.015, 0.01]); bake(seat);

  // Hoodie: wide shoulders, ribbed hem, the hood lying on his back.
  const top = new THREE.Group(); torso.add(top); torso.position.y = 0.02;
  const trunk = lathe([[0, 0], [0.168, 0], [0.178, 0.03], [0.17, 0.12], [0.184, 0.24], [0.204, 0.33], [0.207, 0.39], [0.186, 0.436], [0.13, 0.472], [0.075, 0.5], [0, 0.505]], 30); trunk.scale(1.06, 1, 0.68);
  add(top, trunk, C.hoodie, [0, 0, 0]);
  const hem = cyl(0.176, 0.17, 0.05, 30); hem.scale(1.07, 1, 0.71); add(top, hem, C.rib, [0, 0.012, 0]);
  const drape = new THREE.Shape(); drape.moveTo(-0.115, 0.075); drape.quadraticCurveTo(0, 0.12, 0.115, 0.075); drape.quadraticCurveTo(0.142, 0.01, 0.088, -0.06); drape.quadraticCurveTo(0.04, -0.118, 0, -0.122); drape.quadraticCurveTo(-0.04, -0.118, -0.088, -0.06); drape.quadraticCurveTo(-0.142, 0.01, -0.115, 0.075);
  add(top, slab(drape, 0.045, 0.022), C.hoodie, [0, 0.425, 0.118], [-0.24, 0, 0]);
  const collar = ring(0.078, 0.032, 26); collar.scale(1.15, 1, 1); add(top, collar, C.hoodie, [0, 0.497, 0.022], [Math.PI / 2 + 0.3, 0, 0]);
  const seam = ring(0.074, 0.007, 22, Math.PI); seam.scale(1.05, 0.95, 1); add(top, seam, C.rib, [0, 0.43, 0.158], [-0.24, 0, Math.PI], 0.7);
  [-1, 1].forEach((s) => { const cap = ball(0.073, 16, 12); cap.scale(1, 1.05, 0.98); add(top, cap, C.hoodie, [s * 0.198, 0.39, 0]); });
  bake(top);
  sign(torso, 0.15, 0.1, draw(192, 128, (c, w, h, f) => { c.clearRect(0, 0, w, h); c.fillStyle = RED; c.font = `400 122px ${f.display}`; c.textAlign = 'center'; c.fillText('AW', w / 2, 116); }), [0, 0.25, 0.1425], [0.02, 0, 0], { lit: 0.4, shade: '#7c3a34' });

  // Head from behind: neck, hair in loose clumps, white headphones over it.
  head.position.set(0, 0.5, -0.012); const skull = new THREE.Group(); head.add(skull);
  add(skull, cyl(0.05, 0.056, 0.1, 16), C.skin, [0, 0.02, 0.004]);
  const face = ball(0.1, 22, 16); face.scale(0.92, 1.14, 1); add(skull, face, C.skin, [0, 0.142, -0.012]);
  const hair = ball(0.112, 22, 16); hair.scale(0.96, 1.02, 1.02); add(skull, hair, C.hair, [0, 0.17, 0.01]);
  const r = seeded(9);
  // Tufts lie along the head, swirling out from the crown and down to the neck.
  const n = new THREE.Vector3(), dir = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0), tq = new THREE.Quaternion(), te = new THREE.Euler();
  for (let i = 0; i < 64; i++) {
    const a = i * 2.39996, up = 1.45 - Math.sqrt(i / 64) * 1.95; n.set(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up));
    if (n.z < -0.3 && n.y < 0.45) continue;
    dir.set(-n.z * 0.55 + (r() - 0.5) * 0.5, -0.75 + r() * 0.35, n.x * 0.55).addScaledVector(n, 0.55 + r() * 0.25).normalize();
    const long = 0.062 + r() * 0.03, tuft = new THREE.ConeGeometry(0.024 + r() * 0.007, long, 6); tuft.translate(0, long * 0.28, 0); tuft.scale(1, 1, 0.8);
    te.setFromQuaternion(tq.setFromUnitVectors(axis, dir)); add(skull, tuft, C.hair, [n.x * 0.102, 0.168 + n.y * 0.108, 0.01 + n.z * 0.108], [te.x, te.y, te.z], 0.9);
  }
  const band = ring(0.142, 0.0135, 34, Math.PI); band.scale(0.93, 1.27, 1.7); add(skull, band, C.white, [0, 0.15, 0.005]);
  [-1, 1].forEach((s) => {
    add(skull, cyl(0.051, 0.054, 0.036, 24), C.white, [s * 0.125, 0.142, 0], [0, 0, Math.PI / 2]);
    add(skull, cyl(0.045, 0.045, 0.026, 22), C.rib, [s * 0.102, 0.142, 0], [0, 0, Math.PI / 2], 0.8);
  });
  bake(skull);

  /* A limb: two parts and a free end, bent to reach a point. */
  const Y = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3(), m = new THREE.Matrix4(), d = new THREE.Vector3(), p = new THREE.Vector3(), u = new THREE.Vector3(), lo = new THREE.Vector3(), q = new THREE.Quaternion();
  const aim = (dir, pole, out) => { Y.copy(dir).negate(); Z.copy(pole).addScaledVector(Y, -pole.dot(Y)).normalize().negate(); X.crossVectors(Y, Z); return out.setFromRotationMatrix(m.makeBasis(X, Y, Z)); };
  function limb(host, at, a, b, upper, lower, end) {
    const U = new THREE.Group(), L = new THREE.Group(), E = new THREE.Group(); U.position.set(...at); L.position.y = -a; E.position.y = -b; host.add(U); U.add(L); L.add(E);
    [[U, upper], [L, lower], [E, end]].forEach(([g, build]) => { const k = new THREE.Group(); g.add(k); build(k); bake(k); });
    const base = new THREE.Vector3(...at), lq = new THREE.Quaternion();
    return { U, L, E, bend(target, pole) {
      d.copy(target).sub(base); const len = clamp(d.length(), 0.09, a + b - 0.003); d.normalize();
      const cos = clamp((a * a + len * len - b * b) / (2 * a * len), -1, 1), sin = Math.sqrt(1 - cos * cos);
      p.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); u.copy(d).multiplyScalar(cos).addScaledVector(p, sin);
      lo.copy(d).multiplyScalar(len).addScaledVector(u, -a).normalize();
      aim(u, pole, U.quaternion); aim(lo, pole, lq); L.quaternion.copy(U.quaternion).invert().multiply(lq);
    } };
  }
  const arms = [-1, 1].map((s) => limb(torso, [s * 0.213, 0.4, 0], UPPER, FORE,
    (g) => add(g, capsule(0.064, UPPER - 0.03), C.hoodie, [0, -UPPER / 2, 0]),
    (g) => { add(g, capsule(0.055, FORE - 0.09), C.hoodie, [0, -FORE / 2 + 0.015, 0]); add(g, cyl(0.047, 0.043, 0.045, 16), C.rib, [0, -FORE + 0.035, 0]); },
    (g) => { const fist = ball(0.044, 14, 10); fist.scale(0.95, 1.1, 1.15); add(g, fist, C.skin, [0, -0.03, 0]); add(g, capsule(0.014, 0.03), C.skin, [-s * 0.036, -0.03, -0.022], [0.5, 0, s * 0.5], 0.9); }));
  const legs = [-1, 1].map((s) => limb(hips, [s * 0.088, -0.03, 0], THIGH, SHIN,
    (g) => add(g, capsule(0.09, THIGH - 0.06), C.jeans, [0, -THIGH / 2, 0]),
    (g) => { const leg = cyl(0.083, 0.094, SHIN - 0.02, 20); add(g, leg, C.jeans, [0, -SHIN / 2 + 0.01, 0]); add(g, ball(0.083, 16, 10), C.jeans, [0, -0.005, 0], [0, 0, 0], 0.9); },
    (g) => { add(g, box(0.096, 0.075, 0.235, 0.034), C.shoe, [0, 0.005, -0.052]); add(g, box(0.104, 0.026, 0.252, 0.012), C.white, [0, -0.032, -0.052]); }));

  const inv = new THREE.Matrix4(), t = new THREE.Vector3(), elbow = new THREE.Vector3(), knee = new THREE.Vector3(0, 0.45, -1).normalize(), mouth = new THREE.Vector3(), turn = new THREE.Quaternion();
  let now = POSE.sit;
  function pose(s) {
    now = s;
    root.position.set(...s.at); root.rotation.y = s.yaw; hips.position.set(...s.hip); hips.rotation.set(0, s.twist * 0.35, s.roll * 0.4);
    torso.rotation.set(s.lean, s.twist * 0.65, s.roll); head.rotation.set(s.head[0] - s.lean * 0.6, s.head[1], s.head[2]);
    root.updateMatrixWorld(true);
    const reach = (o, host, point, pole) => { t.set(...point).applyMatrix4(root.matrixWorld).applyMatrix4(inv.copy(host.matrixWorld).invert()); o.bend(t, pole); };
    arms.forEach((o, i) => reach(o, torso, i ? s.right : s.left, elbow.set(i ? 0.55 : -0.55, -0.75, 0.6)));
    legs.forEach((o, i) => {
      reach(o, hips, i ? s.footR : s.footL, knee); o.E.parent.updateWorldMatrix(true, false);
      // Shoes keep their own angle, whatever the leg is doing.
      root.getWorldQuaternion(turn); o.E.parent.getWorldQuaternion(q).invert(); o.E.quaternion.copy(q.multiply(turn));
    });
  }
  return {
    root, head, pose, get now() { return now; },
    hand: (i, out) => arms[i].E.localToWorld(out.set(0, -0.05, 0)),
    get mouth() { return head.localToWorld(mouth.set(0.02, 0.36, 0)); },
  };
}
export { BONE, INK };
