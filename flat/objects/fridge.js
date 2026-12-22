/* The fridge. His own photos hang on the door under magnets: pick one and it peels off, flutters over and
   fills your hand. Pull the handle and the door swings on a spring, with the light on inside. */
import Router from 'next/router';
import board from '../../components/pins.json';
import { monster } from '../monster';
import { thud, tone, noise, click } from '../sound';
import { THREE, INK, BONE, RED, ACID, shared, ink, put, box, cyl, ball, ring, lathe, slab, sign, draw, bake, shadow, damp, clamp, ease } from '../kit';

const X = 4.45, W = 0.76, H = 1.79, LOW = 0.11, HINGE = [0.38, 0.63], FRONT = 0.105, OPEN = 1.42;

/* The same four picks as the Journal section, then other bright ones. Every id is optional: pins.json is
   refetched at build time. Only photos with a copy in public/photos can become textures, because
   Pinterest's image host sends no CORS header. */
const PICKS = ['760967668380308661', '760967668380308704', '760967668380308660', '760967668380648511'];
const NEXT = ['760967668380308690', '760967668380308659', '760967668380520108', '760967668380308724', '760967668380308721'];
/* Where each print hangs: x from the middle of the door, y of its magnet, lean, size. In order of the list. */
const SLOTS = [
  [0.06, 1.81, 0.05, 1.18], [0.17, 1.21, -0.05, 1.12], [-0.215, 1.78, -0.07, 1.2], [0.06, 0.95, 0.05, 1.12],
  [0.23, 1.59, -0.06, 1.05], [-0.07, 1.45, -0.04, 1.1], [-0.225, 0.88, 0.06, 1.12], [0.225, 0.8, -0.05, 1.1], [-0.02, 0.61, -0.04, 1.16],
];

const COLORS = [BONE, '#1d1e22', RED, '#cfc8bb', ACID, '#dccfbb'], C = { bone: 0, ink: 1, red: 2, steel: 3, acid: 4, card: 5 };
function tint(geo, cell) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (cell + 0.5) / COLORS.length, 0.5); return geo; }

function rounded(w, h, r, Type = THREE.Shape) {
  const s = new Type(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/* One print: white border, the photo, the date in the corner. Dark photos are lifted so they read across the room. */
const paper = (img, date) => (c, w, h, f) => {
  const b = Math.round(w * 0.065), foot = Math.round(w * 0.15), iw = w - b * 2, ih = h - b - foot;
  c.fillStyle = INK; c.fillRect(0, 0, w, h); const e = Math.max(2, w * 0.011); c.fillStyle = '#f7f1e6'; c.fillRect(e, e, w - e * 2, h - e * 2);
  c.fillStyle = '#3b2a2a'; c.fillRect(b, b, iw, ih);
  if (img) {
    const k = Math.max(iw / img.naturalWidth, ih / img.naturalHeight), sw = iw / k, sh = ih / k, from = [img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh];
    c.drawImage(...from, b, b, iw, ih);
    const p = document.createElement('canvas'); p.width = p.height = 12; const g = p.getContext('2d'); g.drawImage(...from, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data; let lum = 0; for (let i = 0; i < d.length; i += 4) lum += (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 144;
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = clamp((105 - lum) / 80); c.drawImage(...from, b, b, iw, ih); c.restore();
  }
  c.fillStyle = '#4a4039'; c.font = `500 ${Math.round(w * 0.06)}px ${f.mono}`; c.textBaseline = 'middle'; c.fillText(date || '', b, h - foot / 2);
};

/* Lamplight on the floor when the door is open, in dots like every other shade in the flat. */
const spill = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uCell: shared.uCell, uUv: shared.uUv, uOn: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `varying vec2 vU; uniform float uCell, uOn, uUv;
  void main(){ float wide = mix(.5, .27, vU.y), d = smoothstep(0., .8, vU.y) * smoothstep(0., .14, wide - abs(vU.x - .5)) * uOn * (1. - uUv);
    vec2 g = mat2(.7071,-.7071,.7071,.7071) * gl_FragCoord.xy / uCell; if (length(fract(g) - .5) * 1.42 > d * .92) discard;
    gl_FragColor = vec4(.88,.8,.66,1.);
    #include <colorspace_fragment>
  }`,
});

export default function fridge(api) {
  const group = new THREE.Group(), body = new THREE.Group(), inside = new THREE.Group(), door = new THREE.Group(), lining = new THREE.Group(), shell = new THREE.Group();
  group.position.set(X, 0, 0); door.position.set(HINGE[0], 0, HINGE[1]); group.add(body, inside, door); door.add(shell, lining);
  const strip = draw(COLORS.length * 16, 16, (c) => COLORS.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 16, 0, 16, 16); }));
  const enamel = ink(BONE, '#a2584a', { lit: 0.26 }), chrome = ink('#ddd5c9', '#5f403d', { shine: 1, lit: 0.1 }), bits = ink('#fff', '#74352f', { map: strip }), cold = ink('#fff', '#b98d80', { map: strip, lit: 0.62 });
  const part = (g, mat) => (geo, cell, pos, rot, w = 1) => put(g, tint(geo, cell), mat, pos, rot, w);

  // Cabinet: a hollow rounded shell, so there is a real inside behind the door.
  const outer = rounded(W, H, 0.13), mid = LOW + 0.02 + H / 2; outer.holes.push(rounded(0.64, 1.67, 0.07, THREE.Path));
  put(body, slab(outer, 0.53, 0.018), enamel, [0, mid, 0.07], [0, 0, 0], 1.5);
  const b = part(body, bits);
  b(box(0.68, 0.09, 0.5, 0.01), C.ink, [0, 0.085, 0.34]);
  [-0.27, 0.27].forEach((x) => { put(body, cyl(0.035, 0.05, 0.09, 14), chrome, [x, 0.045, 0.55], [0, 0, 0], 1.5); });
  for (let i = 0; i < 9; i++) b(box(0.04, 0.03, 0.01, 0), C.steel, [-0.2 + i * 0.05, 0.085, 0.592], [0, 0, 0], 0);
  [0.36, 1.66].forEach((y) => { put(body, cyl(0.022, 0.022, 0.13, 12), chrome, [0.395, y, 0.64], [0, 0, 0], 1.5); });
  bake(body); shadow(group, 1.25, 1.15, [0, 0.006, 0.42]);

  // Inside: shelves, plain containers, a pot, eggs, and a few cans.
  const n = part(inside, cold);
  n(box(0.68, 1.7, 0.02, 0), C.bone, [0, mid, 0.075], [0, 0, 0], 0); n(box(0.2, 0.035, 0.1, 0.01), C.bone, [0, 1.8, 0.4]);
  [0.6, 0.98, 1.37].forEach((y) => { n(box(0.64, 0.016, 0.4, 0), C.steel, [0, y, 0.29], [0, 0, 0], 1); n(box(0.64, 0.032, 0.014, 0), C.steel, [0, y, 0.49], [0, 0, 0], 1); });
  n(box(0.6, 0.33, 0.36, 0.02), C.card, [0, 0.36, 0.29]); n(box(0.2, 0.03, 0.025, 0.008), C.ink, [0, 0.45, 0.48]);
  const tub = (x, y, z, w, h, d, base, lid) => { n(box(w, h, d, 0.02), base, [x, y + h / 2, z]); n(box(w + 0.016, 0.026, d + 0.016, 0.01), lid, [x, y + h + 0.012, z]); };
  tub(-0.17, 1.378, 0.32, 0.23, 0.11, 0.24, C.bone, C.red); tub(-0.18, 1.516, 0.32, 0.19, 0.08, 0.2, C.card, C.ink); tub(0.18, 1.378, 0.32, 0.21, 0.17, 0.22, C.red, C.bone);
  n(lathe([[0, 0], [0.05, 0], [0.056, 0.02], [0.056, 0.13], [0.042, 0.15], [0.042, 0.16], [0, 0.16]], 18), C.bone, [0.02, 1.378, 0.4]); n(cyl(0.048, 0.048, 0.03, 18), C.red, [0.02, 1.55, 0.4]);
  // Real Monsters, a full shelf of them and more in the door.
  const drinks = ['green', 'pink'].map((kind) => ink('#fff', undefined, { map: draw(1024, 731, (c, w, h, f) => { c.save(); c.scale(w / 1280, h / 914); monster(c, f, kind); c.restore(); }), lit: 0.72, shine: 1 }));
  const can = (add, x, y, z, turn = 0, kind = 0) => {
    const host = add === n ? inside : lining, wrap = lathe([[0.033, 0], [0.0415, 0.013], [0.0415, 0.155], [0.0335, 0.176]], 26), p = wrap.attributes.position, uv = wrap.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / 0.176);
    wrap.rotateY(Math.PI); put(host, wrap, drinks[kind], [x, y, z], [0, turn, 0], 1.1);
    add(cyl(0.034, 0.034, 0.006, 20), C.steel, [x, y + 0.177, z], [0, 0, 0], 0.8); add(cyl(0.031, 0.031, 0.006, 18), C.steel, [x, y + 0.001, z], [0, 0, 0], 0);
  };
  for (let i = 0; i < 6; i++) { const x = -0.262 + i * 0.105; can(n, x, 0.988, 0.42, 0.14 - i * 0.07, i % 3 === 1 ? 1 : 0); if (i < 5) can(n, x + 0.05, 0.988, 0.31, 0, i % 3 === 1 ? 0 : 1); }
  n(cyl(0.13, 0.12, 0.15, 26), C.ink, [-0.16, 0.683, 0.3]); n(cyl(0.136, 0.136, 0.014, 26), C.steel, [-0.16, 0.765, 0.3]); n(ball(0.022, 12, 8), C.red, [-0.16, 0.79, 0.3]); [-1, 1].forEach((s) => n(ring(0.028, 0.009, 12), C.steel, [-0.16 + s * 0.145, 0.71, 0.3], [Math.PI / 2, 0, 0]));
  n(box(0.26, 0.04, 0.15, 0.012), C.card, [0.16, 0.63, 0.38]); const egg = ball(0.029, 12, 10); egg.scale(1, 1.25, 1);
  for (let i = 0; i < 8; i++) n(egg.clone(), C.bone, [0.07 + (i % 4) * 0.061, 0.668, 0.35 + Math.floor(i / 4) * 0.062], [0, 0, 0], 0.7);
  bake(inside);

  // Door. Its own origin is the hinge line, on the right, so it opens away from the photos' side of the room.
  put(shell, slab(rounded(W, H, 0.13), 0.066, 0.02), enamel, [-HINGE[0], mid, 0.02], [0, 0, 0], 1.5);
  const d = part(shell, bits);
  put(shell, box(0.055, 0.34, 0.05, 0.024), chrome, [-0.7, 1.2, 0.185], [0, 0, 0], 1.5);
  [1.08, 1.32].forEach((y) => put(shell, box(0.05, 0.05, 0.09, 0.015), chrome, [-0.7, y, 0.14], [0, 0, 0], 1.5));
  put(shell, box(0.085, 0.42, 0.014, 0.006), chrome, [-0.7, 1.2, FRONT + 0.004], [0, 0, 0], 1.5);
  [1.03, 1.37].forEach((y) => d(cyl(0.01, 0.01, 0.008, 8), C.ink, [-0.7, y, FRONT + 0.012], [Math.PI / 2, 0, 0], 0));
  d(box(0.62, 0.035, 0.012, 0.004), C.red, [-0.38, 0.29, FRONT], [0, 0, 0], 1);

  const l = part(lining, cold);
  l(box(0.6, 1.63, 0.03, 0.01), C.bone, [-HINGE[0], mid, -0.012]);
  [0.32, 0.78, 1.26].forEach((y) => { l(box(0.54, 0.02, 0.1, 0.004), C.steel, [-0.38, y, -0.07]); l(box(0.54, 0.06, 0.012, 0.004), C.card, [-0.38, y + 0.045, -0.118]); });
  [-0.59, -0.497, -0.404].forEach((x, i) => can(l, x, 0.792, -0.066, Math.PI, i === 1 ? 1 : 0));
  l(lathe([[0, 0], [0.042, 0], [0.046, 0.02], [0.046, 0.17], [0.02, 0.23], [0.02, 0.28], [0, 0.28]], 18), C.bone, [-0.24, 0.792, -0.068]); l(cyl(0.024, 0.024, 0.026, 14), C.red, [-0.24, 1.08, -0.068]);
  l(lathe([[0, 0], [0.038, 0], [0.042, 0.02], [0.042, 0.13], [0.016, 0.18], [0.012, 0.22], [0, 0.22]], 18), C.red, [-0.54, 1.272, -0.068]); l(lathe([[0, 0], [0.04, 0], [0.04, 0.12], [0, 0.12]], 18), C.card, [-0.42, 1.272, -0.068]); l(cyl(0.043, 0.043, 0.028, 18), C.ink, [-0.42, 1.4, -0.068]);
  l(box(0.09, 0.24, 0.08, 0.004), C.bone, [-0.54, 0.45, -0.068]); l(box(0.092, 0.08, 0.082, 0), C.red, [-0.54, 0.42, -0.068], [0, 0, 0], 0); can(l, -0.38, 0.332, -0.066, Math.PI, 1); can(l, -0.285, 0.332, -0.066, Math.PI);
  bake(lining);

  /* ── Prints ── */
  const local = board.pins.filter((p) => p.local), wanted = [...PICKS, ...NEXT].map((id) => local.find((p) => p.id === id)).filter(Boolean);
  const pins = [...wanted, ...local.filter((p) => !wanted.includes(p))].slice(0, SLOTS.length);
  if (!pins.length) pins.push(...board.pins.slice(0, 6));
  const prints = pins.map((pin, i) => {
    const [x, y, lean, size] = SLOTS[i], shape = clamp((pin.h || 1) / (pin.w || 1), 0.62, 1.5), w = 0.235 * size * Math.min(1.12, shape ** -0.42), h = w * (0.87 * shape + 0.215);
    const small = draw(400, Math.round((400 * h) / w), paper(null, pin.date)), mesh = sign(door, w, h, small, [0, 0, 0], [0, 0, 0], { flat: 1 });
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(w, h, 6, 9); mesh.geometry.translate(0, 0.022 - h / 2, 0); mesh.frustumCulled = false; mesh.userData.print = i;
    // Local to the door; the magnet sits at the print's origin.
    const o = { pin, mesh, small, w, h, lean, at: new THREE.Vector3(x - HINGE[0], y, FRONT + 0.006 + i * 0.0022), k: 0, lift: 0, lv: 0, wave: 0, img: null, big: null };
    bend(o, 0.16, 0, 0); return o;
  });
  // Magnets: a disc, a star, a chilli, a deck, a can, and so on. They stay on the door when a print leaves.
  const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.016 : 0.036, a = (i / 10) * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
  prints.forEach(({ at }, i) => {
    const x = at.x, y = at.y, z = at.z + 0.012, face = [Math.PI / 2, 0, 0];
    if (i % 5 === 0) { d(cyl(0.024, 0.03, 0.022, 20), C.red, [x, y, z], face, 1.5); d(cyl(0.012, 0.012, 0.006, 14), C.bone, [x, y, z + 0.012], face, 0); }
    else if (i % 5 === 1) d(slab(star, 0.016, 0.003), C.ink, [x, y, z - 0.006], [0, 0, 0.1], 1.5);
    else if (i % 5 === 2) { const s = new THREE.CapsuleGeometry(0.014, 0.045, 5, 12); d(s, C.red, [x, y, z], [0, 0, 1.1], 1.5); d(cyl(0.004, 0.006, 0.02, 7), C.ink, [x - 0.036, y + 0.02, z], [0, 0, 1], 0); }
    else if (i % 5 === 3) { d(box(0.085, 0.026, 0.014, 0.012), C.ink, [x, y, z], [0, 0, -0.12], 1.5); [-0.024, 0.024].forEach((k) => d(cyl(0.008, 0.008, 0.006, 10), C.red, [x + k, y - k * 0.12, z + 0.008], face, 0)); }
    else { d(box(0.034, 0.056, 0.018, 0.007), C.ink, [x, y, z], [0, 0, 0.08], 1.5); d(box(0.035, 0.014, 0.019, 0), C.acid, [x, y - 0.006, z], [0, 0, 0.08], 0); }
  });
  bake(shell);

  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), spill()); lamp.position.set(-0.12, 0.012, 1.4); lamp.rotation.x = -Math.PI / 2; lamp.renderOrder = 2; lamp.visible = false; group.add(lamp);

  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  const hull = new THREE.Mesh(box(0.84, 1.95, 0.8, 0), hidden); hull.position.set(0, 0.98, 0.4); group.add(hull);
  const panel = new THREE.Mesh(box(0.8, 1.83, 0.1, 0), hidden); panel.position.set(-0.38, mid, 0.05); door.add(panel);
  const hollow = new THREE.Mesh(box(0.66, 1.7, 0.3, 0), hidden); hollow.position.set(0, mid, 0.4); group.add(hollow);
  const near = [panel, hollow, ...prints.map((p) => p.mesh)], far = [hull];

  /* Paper: curl lifts the free end, wave runs down the sheet while it flies. */
  function bend(o, curl, wave, t) {
    const p = o.mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const s = clamp((0.022 - p.getY(i)) / o.h); p.setZ(i, curl * s * s * o.h * 0.5 + Math.sin(s * 6.5 - t * 21 + p.getX(i) * 7) * wave * (0.25 + s) * 0.045); }
    p.needsUpdate = true;
  }

  /* ── Loading: once, when the browser is idle or somebody walks up. ── */
  let asked = false, gone = false, idle = 0;
  function load() {
    if (asked) return; asked = true;
    prints.forEach((o) => {
      const img = new Image(); if (!o.pin.local) img.crossOrigin = 'anonymous';
      img.onload = () => { if (gone) return; o.img = img; o.small.repaint(paper(img, o.pin.date)); if (held === prints.indexOf(o)) enlarge(o); };
      img.src = o.pin.local ? `${Router.basePath || ''}/photos/${o.pin.id}.jpg` : o.pin.big;
    });
  }
  const later = window.requestIdleCallback || ((f) => setTimeout(f, 2500)), never = window.cancelIdleCallback || clearTimeout;
  idle = later(load, { timeout: 6000 });
  function enlarge(o) { if (!o.img || o.big) return; const w = 1100; o.big = draw(w, Math.round((w * o.h) / o.w), paper(o.img, o.pin.date)); o.mesh.material.uniforms.uMap.value = o.big; }
  function shrink(o) { if (!o.big) return; o.mesh.material.uniforms.uMap.value = o.small; o.big.dispose(); o.big = null; }

  let held = -1, open = false, inRoom = true, crack = 0, angle = 0, speed = 0, glow = 0;
  const state = () => ({ held, open, total: prints.length, pin: held < 0 ? null : prints[held].pin });
  const tell = () => { const s = state(); api.emit('fridge', s); return s; };
  function swing(on) {
    if (on === open) return; open = on;
    if (on) { noise({ time: 0.16, gain: 0.2, pass: 'bandpass', from: 500, to: 1500, q: 1.4 }); tone({ from: 95, to: 170, time: 0.14, gain: 0.2 }); click(); if (!api.still) speed = 2.2; } else if (!api.still) speed = -2;
  }
  function take(i) {
    if (!prints.length) return; load();
    const next = i < 0 ? -1 : i % prints.length; if (next === held) return;
    if (next >= 0) swing(false);
    held = next;
    if (held >= 0) { enlarge(prints[held]); click(); noise({ time: 0.32, gain: 0.12, pass: 'highpass', from: 1800, to: 4200, delay: 0.03, attack: 0.05 }); } else noise({ time: 0.18, gain: 0.08, pass: 'highpass', from: 3400, to: 1700 });
  }

  const home = new THREE.Vector3(), hq = new THREE.Quaternion(), hand = new THREE.Vector3(), aq = new THREE.Quaternion(), dq = new THREE.Quaternion(), e3 = new THREE.Euler();
  return {
    id: 'fridge', label: 'Fridge', group, sharp: true, get hit() { return inRoom ? far : near; },
    anchor: new THREE.Vector3(4.42, 1.97, 0.6),
    view: { pos: [4.2, 1.34, 3.3], look: [4.42, 1.07, 0.7], fov: 43, portrait: { pos: [4.25, 1.5, 3.95], look: [4.43, 1.12, 0.7], fov: 56 } },
    onHover(on) { crack = on && inRoom ? 0.12 : 0; if (on) load(); },
    onEnter() { inRoom = false; crack = 0; load(); },
    onLeave() { inRoom = true; take(-1); swing(false); },
    action(name, data) {
      if (name === 'pick') take(data);
      else if (name === 'step') take(held < 0 ? (data > 0 ? 0 : prints.length - 1) : (held + data + prints.length) % prints.length);
      else if (name === 'back') take(-1);
      else if (name === 'door') { const to = data ?? !open; if (to) take(-1); swing(to); }
      else return state();
      return tell();
    },
    press(u, hit) {
      const i = hit?.id === 'fridge' ? hit.object.userData.print : undefined;
      if (i != null && i !== held) this.action('pick', i);
      else if (held >= 0) this.action('back');
      else if (hit?.id === 'fridge') this.action('door');
    },
    update(dt, t, { look }) {
      const still = api.still, want = open ? OPEN : crack;
      if (still) { angle = open ? OPEN : 0; speed = 0; } else {
        speed += ((want - angle) * (open ? 17 : 30) - speed * (open ? 4.6 : 5)) * dt; angle += speed * dt;
        if (angle < 0) { if (speed < -0.7) thud(clamp(-speed / 6, 0.15, 0.7)); angle = 0; speed = -speed > 0.5 ? -speed * 0.22 : 0; }
        if (angle > 1.52) { angle = 1.52; speed *= -0.3; }
      }
      door.rotation.y = angle; const ajar = angle > 0.004; inside.visible = lining.visible = ajar;
      glow = damp(glow, clamp(angle / 0.5), still ? 60 : 12, dt); lamp.visible = ajar && glow > 0.03; lamp.material.uniforms.uOn.value = glow;
      door.updateWorldMatrix(true, false);

      prints.forEach((o, i) => {
        const on = i === held; o.k = still ? +on : clamp(o.k + (on ? dt / 0.85 : -dt / 0.6));
        // The bottom edge swings out when the door moves, and settles against it again.
        o.lv += (-o.lift * 90 - o.lv * 7 + Math.abs(speed) * 9 * (-o.at.x + 0.2)) * dt; o.lift = still ? 0 : clamp(o.lift + o.lv * dt, 0, 0.9);
        const m = o.mesh;
        if (o.k <= 0) {
          if (m.parent !== door) { door.add(m); shrink(o); bend(o, 0.16, 0, t); m.renderOrder = 0; if (!still) { o.lv = 3; click(); } }
          m.position.copy(o.at); m.rotation.set(-o.lift, 0, o.lean); m.scale.setScalar(1); return;
        }
        if (m.parent !== group) { group.add(m); m.renderOrder = 3; }
        const cam = api.camera, peel = clamp(o.k / 0.24), e = ease(clamp((o.k - 0.16) / 0.84)), arc = Math.sin(e * Math.PI), tall = cam.aspect < 0.8;
        door.matrixWorld.decompose(home, hq, hand); home.copy(o.at).applyMatrix4(door.matrixWorld); hq.multiply(dq.setFromEuler(e3.set(-Math.sin(peel * Math.PI) * 0.35, 0, o.lean)));
        const tan = Math.tan((cam.fov * Math.PI) / 360), dist = Math.max(o.h / (2 * tan * (tall ? 0.4 : 0.72)), o.w / (2 * tan * cam.aspect * (tall ? 0.74 : 0.5)));
        const y = tall ? -0.012 * dist : 0;
        hand.set(0, o.h / 2 - 0.022 + y, -dist).applyMatrix4(cam.matrixWorld); aq.copy(cam.quaternion).multiply(dq.setFromEuler(e3.set(still ? 0 : look.y * 0.1, still ? 0 : look.x * 0.16, (still ? 0 : Math.sin(t * 1.1) * 0.012) + (i % 2 ? 0.022 : -0.022))));
        m.position.lerpVectors(home, hand, e); m.position.y -= arc * 0.12; m.position.x -= arc * 0.1; m.quaternion.copy(hq).slerp(aq, e); m.rotateZ(Math.sin(e * Math.PI * 2) * 0.32); m.rotateX(arc * 0.5);
        m.position.sub(group.position); m.quaternion.normalize();
        o.wave = still ? 0 : damp(o.wave, (on ? o.k < 0.98 : true) ? 1 : 0, on ? 5 : 9, dt); const landing = 1 - e;
        bend(o, 0.16 * landing + Math.sin(peel * Math.PI) * 1.1 + (still ? 0 : 0.05), o.wave * (0.35 + arc * 0.8) + (still ? 0 : 0.03), still ? 0 : o.wave > 0.05 ? t : t * 0.12);
      });
    },
    dispose() { gone = true; never(idle); prints.forEach(shrink); },
  };
}
