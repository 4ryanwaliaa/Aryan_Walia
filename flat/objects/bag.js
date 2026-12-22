/* The heavy bag. Focus it and you are wearing the gloves: click left or right to punch.
   It swings on a real pendulum, and every clean hit prints a comic burst. */
import { thud } from '../sound';
import glove from '../glove';
import { THREE, INK, BONE, RED, ink, put, box, cyl, ring, lathe, sign, draw, bake, shadow, damp, clamp, tweens } from '../kit';

const TOP = 4.55, LEN = 3.0; // beam height, and beam to the middle of the bag
const WORDS = [['JAB', RED], ['CROSS', BONE], ['HOOK', RED], ['THUD', BONE], ['WHAM', RED]];

const burst = (word, color) => draw(512, 384, (c, W, H, f) => {
  const star = (k, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = (i % 2 ? 0.66 : 1) * k * (0.9 + 0.1 * Math.sin(i * 5.3)); c.lineTo(W / 2 + Math.cos(a) * r * W * 0.48, H / 2 + Math.sin(a) * r * H * 0.48); } c.closePath(); c.fill(); };
  star(1, INK); star(0.9, color);
  c.save(); c.translate(W / 2, H / 2); c.rotate(-0.09); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 ${word.length > 4 ? 104 : 132}px ${f.display}`; c.fillText(word, 0, 8); c.restore();
});

export default function bag(api) {
  const group = new THREE.Group(), swing = new THREE.Group(), body = new THREE.Group(); swing.position.set(0.12, TOP, 1.7); group.add(swing); swing.add(body);
  const hide = ink('#232428', INK, { rim: 1 }), steel = ink('#cfc8bb', '#5f403d'), red = ink(RED, '#7c1511', { rim: 0 }), y = -LEN;
  put(body, lathe([[0, -0.62], [0.17, -0.62], [0.21, -0.585], [0.22, -0.5], [0.222, 0.5], [0.21, 0.585], [0.17, 0.62], [0, 0.62]], 36), hide, [0, y, 0], [0, 0, 0], 1.6);
  put(body, cyl(0.2245, 0.2245, 0.34, 36, true), red, [0, y + 0.02, 0], [0, 0, 0], 0);
  [0.2, -0.16].forEach((d) => put(body, cyl(0.226, 0.226, 0.014, 36, true), ink(BONE, '#a2584a'), [0, y + d, 0], [0, 0, 0], 0));
  const wrap = draw(2048, 300, (c, W, H, f) => { c.fillStyle = BONE; c.font = `400 262px ${f.display}`; c.textAlign = 'center'; [1 / 6, 0.5, 5 / 6].forEach((k) => c.fillText('4RYAN', W * k, 262)); });
  const band = new THREE.CylinderGeometry(0.2275, 0.2275, 0.21, 48, 1, true); band.rotateY(Math.PI);
  put(body, band, ink('#fff', undefined, { map: wrap, lit: 0.15 }), [0, y + 0.02, 0], [0, 0, 0], 0);
  // Straps meet at a swivel, then one chain runs to the beam.
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6; const from = new THREE.Vector3(Math.cos(a) * 0.17, y + 0.6, Math.sin(a) * 0.17), end = new THREE.Vector3(0, y + 0.98, 0), mid = from.clone().add(end).multiplyScalar(0.5); const m = put(body, cyl(0.01, 0.01, from.distanceTo(end), 8), steel, mid.toArray(), [0, 0, 0], 0.8); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(from).normalize()); }
  put(body, cyl(0.03, 0.04, 0.09, 14), steel, [0, y + 1.02, 0]);
  const link = ring(0.026, 0.0075, 10); link.scale(0.72, 1.25, 1);
  for (let i = 0; i < 34; i++) put(body, link, steel, [0, y + 1.1 + i * 0.052, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.7);
  bake(body);
  put(group, box(0.22, 0.14, 0.3, 0.02), steel, [0.12, 4.56, 1.7]);
  const floor = shadow(group, 1.1, 0.9, [0.12, 0.03, 1.75]);

  const gloves = [-1, 1].map((s) => { const g = glove(s); g.visible = false; group.add(g); return { g, s, punch: 0, t: 0 }; });
  const pops = WORDS.map(([w, c]) => { const m = sign(group, 0.78, 0.585, burst(w, c), [0, 0, 0], [0, 0, 0], { flat: 1 }); m.visible = false; m.material.depthTest = false; m.renderOrder = 9; return m; });
  const tw = tweens();
  const hit = new THREE.Mesh(cyl(0.36, 0.36, 1.7, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = y; swing.add(hit);

  let ax = 0, az = 0, vx = 0, vz = 0, count = 0, up = 0, side = 1, spin = 0, vs = 0;
  function land(s, power = 1) {
    vx -= 1.15 * power; vz += -s * 0.5 * power; vs += s * 2.2 * power; count++;
    const p = pops[(count - 1) % pops.length], at = new THREE.Vector3(0.12 + s * 0.26, TOP - LEN + 0.42 + (count % 3) * 0.12, 2.12), turn = (Math.random() - 0.5) * 0.4;
    p.position.copy(at); p.visible = true; p.rotation.z = turn;
    tw.run(0.62, (k) => { const q = k < 0.18 ? k / 0.18 : 1; p.scale.setScalar(0.35 + 0.65 * q + k * 0.12); if (k > 0.8) p.visible = false; }, () => { p.visible = false; });
    thud(); api.emit('punch', { count, side: s });
  }
  return {
    id: 'bag', label: 'Heavy bag', group, hit: [hit],
    anchor: new THREE.Vector3(0.12, 2.45, 1.75),
    view: { pos: [0.12, 1.78, 3.75], look: [0.12, 1.72, 1.7], fov: 46, portrait: { pos: [0.12, 1.75, 4.3], look: [0.12, 1.5, 1.7], fov: 52 } },
    onHover(on) { if (on) vz += 0.16; },
    onEnter() { count = 0; gloves.forEach((o) => { o.g.visible = true; }); },
    /* punch: side is -1 (left hand) or 1 (right hand); leave it out to alternate. */
    action(name, s) {
      if (name === 'caught') { up = 1; return undefined; } // they are already on your hands
      if (name !== 'punch') return undefined;
      const hand = gloves[(s || (side = -side)) < 0 ? 0 : 1]; if (hand.punch) return count;
      hand.punch = 1; hand.t = 0; hand.done = false; return count;
    },
    press(u) { this.action('punch', u < 0 ? -1 : 1); },
    update(dt, t, { focused, look }) {
      tw.tick(dt);
      vx += (-ax * 14 - vx * 1.15) * dt; vz += (-az * 14 - vz * 1.15) * dt; vs += (-spin * 5 - vs * 1.6) * dt;
      ax = clamp(ax + vx * dt, -0.42, 0.42); az = clamp(az + vz * dt, -0.36, 0.36); spin += vs * dt;
      swing.rotation.set(-ax * -1, 0, az); body.rotation.y = spin * 0.4 - 0.28;
      if (!focused && !api.still) swing.rotation.z += Math.sin(t * 0.7) * 0.006;
      floor.position.x = 0.12 + Math.sin(az) * LEN; floor.position.z = 1.75 + Math.sin(-ax) * LEN;
      up = damp(up, focused ? 1 : 0, focused ? 5 : 11, dt);
      gloves.forEach((o) => {
        o.g.visible = up > 0.02; if (!o.g.visible) return;
        if (o.punch) { o.t += dt / 0.3; if (o.t > 0.38 && !o.done) { o.done = true; land(o.s); } if (o.t >= 1) o.punch = 0; }
        const e = o.punch ? Math.sin(Math.min(1, o.t < 0.38 ? o.t / 0.38 * 0.5 : 0.5 + (o.t - 0.38) / 1.24) * Math.PI) : 0;
        const bob = Math.sin(t * 4.2 + o.s) * 0.011, cam = api.camera, wide = cam.aspect < 0.8 ? 0.2 : 0.4;
        o.g.position.set(o.s * (wide - e * (wide - 0.09)) + look.x * 0.02, -0.33 + bob + e * 0.25 - (1 - up) * 0.6, -0.95 - e * 0.68).applyMatrix4(cam.matrixWorld);
        o.g.quaternion.copy(cam.quaternion); o.g.rotateY(o.s * (0.34 - e * 0.5)); o.g.rotateX(0.34 - e * 0.3); o.g.rotateZ(-o.s * (0.35 - e * 0.9));
      });
    },
  };
}
