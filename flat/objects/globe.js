/* The globe on the windowsill: the skills planet from the old page (components/Orbit.js) in real 3D.
   Four craft circle it, one per skill. Pick one and the globe rolls round to its landing site, the craft
   comes down in front of a trail, plants its flag, lights the ground up and throws out its tools. */
import Router from 'next/router';
import { skills } from '../../components/Studio';
import { thud, tone, noise, click } from '../sound';
import { THREE, INK, BONE, RED, ink, line, soften, put, box, cyl, ball, ring, pipe, slab, sign, draw, bake, shadow, damp, clamp, ease } from '../kit';

const DEG = Math.PI / 180, R = 1.5, Y = new THREE.Vector3(0, 1, 0);
/* The globe is modelled at R = 1.5 around its own middle, then shrunk to stand on the sill. */
const AT = [3.42, 1.815, 0.22], S = 0.14, SKY = [3.1, 3.72, -11.2];
const DOT_STEP = 2.5, STUDS = 150, TRAIL = 26, PUFF = 11;

/* Same continents, hubs and routes as Orbit.js: [lon, lat, ...] outlines on an unwrapped sphere. */
const SHAPES = [
  [-168,64,-149,71,-123,70,-106,74,-86,71,-76,61,-63,60,-56,49,-74,44,-81,27,-87,31,-97,26,-88,19,-79,9,-85,8,-102,19,-116,30,-125,46,-133,56,-149,60,-164,57],
  [-84,12,-74,12,-61,9,-49,-1,-35,-7,-46,-23,-54,-34,-66,-45,-67,-55,-75,-49,-71,-26,-82,-5],
  [-70,77,-35,84,-17,77,-28,66,-46,60,-54,70],
  [-17,27,-6,36,12,37,32,32,43,12,52,11,43,-1,39,-14,33,-26,21,-35,14,-26,11,-4,8,5,-8,5,-17,15],
  [-10,36,-9,43,1,43,-5,48,8,55,21,55,8,61,20,70,39,67,38,58,62,67,87,71,103,77,122,72,143,70,149,62,170,66,178,58,158,54,146,45,134,45,122,33,118,23,106,20,104,8,98,16,90,23,77,7,70,23,62,25,55,29,51,18,44,14,34,31,27,41,21,38,13,44,5,44,4,37],
  [112,-22,121,-17,130,-11,139,-18,144,-12,153,-27,147,-38,134,-33,115,-36],
  [45,-16,50,-13,48,-23,44,-25],[-8,50,-5,59,1,52],
  [130,32,144,45,141,36],[96,6,106,-4,115,-8,127,-9,109,-8],
  [109,6,119,5,118,-3,111,-4],[132,-3,144,-4,150,-10,138,-8],
];
const HUBS = [[76,28],[13,48],[-72,41],[-116,36],[-51,-17],[24,-26],[103,4],[138,35],[147,-32],[44,25],[104,59],[-148,63]];
const CRATERS = [[-32,30,8],[-142,22,9],[-150,-22,12],[-108,-32,7],[-18,-28,8],[82,-26,10],[101,-47,6],[172,16,8],[65,-2,5],[-172,-52,8],[2,-56,9],[62,-52,6],[-100,-4,4.5],[166,-12,5],[-128,2,4]];
/* site: the hub each skill lands on. roll: how far the globe leans once it has turned. */
const LANDINGS = [
  { site: 0, roll: 0.1, routes: [[1,0],[5,9],[9,1],[0,6]] },
  { site: 10, roll: -0.12, routes: [[0,7],[10,0],[7,6],[8,7]] },
  { site: 2, roll: 0.14, routes: [[11,2],[3,2],[2,4],[3,4]] },
  { site: 1, roll: -0.08, routes: [[2,1],[4,1],[2,4],[5,1]] },
];
const ELEVATION = 64; // where the landing site ends up, in degrees above the middle of the disc

const vector = (lon, lat, r = 1) => new THREE.Vector3(Math.sin(lon * DEG) * Math.cos(lat * DEG), Math.sin(lat * DEG), Math.cos(lon * DEG) * Math.cos(lat * DEG)).multiplyScalar(r);

/* The kit's lamps hang in the room and do not reach the sky, so the moon out there has its own sun. */
const SUN = { value: [new THREE.Vector3(-4.5, 10.5, 1), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, SUN_R = { value: [46, 0.01, 0.01, 0.01] };
function moonlit(material) { material.uniforms.uLamp = SUN; material.uniforms.uLampR = SUN_R; return material; }

/* One material for all four craft: every part takes its colour from a cell of this strip. */
const PALETTE = [BONE, '#24252a', RED, '#b9b0a3'];
const C = { bone: 0, dark: 1, red: 2, steel: 3 };
function tint(geo, cell) {
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (cell + 0.5) / PALETTE.length, 0.5);
  return geo;
}

function land() {
  const c = document.createElement('canvas').getContext('2d'), path = new Path2D(), dots = [];
  SHAPES.forEach((s) => { path.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) path.lineTo(s[i], s[i + 1]); path.closePath(); });
  for (let lat = -80; lat < 84; lat += DOT_STEP) {
    const step = DOT_STEP / Math.cos(lat * DEG);
    for (let lon = -180; lon < 180 - step / 2; lon += step) if (c.isPointInPath(path, lon + Math.sin(lat * 0.53 + lon * 0.6) * 1.5, lat + Math.sin(lon * 0.85 - lat * 0.6) * 1.4)) dots.push([lon, lat]);
  }
  return dots;
}

const surface = (dots, craters = []) => (c, W, H) => {
  const px = W / 360, X = (lon) => ((lon + 450) % 360) * px, at = (lat) => (90 - lat) * px;
  c.fillStyle = BONE; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#a8927f'; c.lineWidth = px * 0.36;
  for (let lon = 0; lon < 360; lon += 20) { c.beginPath(); c.moveTo(lon * px, at(80)); c.lineTo(lon * px, at(-80)); c.stroke(); }
  for (let lat = -60; lat <= 80; lat += 20) { c.beginPath(); c.moveTo(0, at(lat)); c.lineTo(W, at(lat)); c.stroke(); }
  craters.forEach(([lon, lat, r]) => {
    const wide = 1 / Math.cos(lat * DEG);
    c.save(); c.translate(X(lon), at(lat)); c.scale(px * wide, px);
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    c.fillStyle = '#c9b8a4'; c.beginPath(); c.arc(0, 0, r - 0.6, 0, 7); c.fill(); c.clip();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 1, 0, 7); c.arc(r * 0.2, r * 0.26, r * 0.94, 0, 7, true); c.fill();
    c.restore();
  });
  c.fillStyle = INK;
  dots.forEach(([lon, lat]) => { c.beginPath(); c.ellipse(X(lon), at(lat), DOT_STEP * 0.44 * px / Math.cos(lat * DEG), DOT_STEP * 0.44 * px, 0, 0, 7); c.fill(); });
};

/* ── The craft. Origin at the feet, facing +z. ── */
function craft(build, mat) {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = 0.34; g.add(body);
  const add = (geo, cell, pos, rot, w = 1.4) => put(body, tint(geo, cell), mat, pos, rot, w);
  const half = build(add);
  [-1, 1].forEach((s) => {
    add(cyl(0.013, 0.013, 0.1, 8), C.steel, [s * (half + 0.04), 0, 0], [0, 0, Math.PI / 2]);
    const x = s * (half + 0.24);
    add(box(0.31, 0.21, 0.02, 0.006), C.dark, [x, 0, 0]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add(box(0.078, 0.076, 0.008, 0), C.red, [x + (i - 1) * 0.094, (j - 0.5) * 0.092, 0.012], [0, 0, 0], 0);
    add(pipe([[s * 0.09, -0.1, 0.02], [s * 0.15, -0.22, 0.05], [s * 0.19, -0.32, 0.08]], 0.013, 6), C.steel);
    add(cyl(0.035, 0.042, 0.02, 12), C.dark, [s * 0.19, -0.33, 0.08]);
  });
  add(pipe([[0, -0.1, -0.02], [0, -0.22, -0.09], [0, -0.32, -0.13]], 0.013, 6), C.steel); add(cyl(0.035, 0.042, 0.02, 12), C.dark, [0, -0.33, -0.13]);
  bake(g);
  return g;
}
const CRAFT = [
  (add) => { // a padlock
    add(ring(0.105, 0.029, 16, Math.PI), C.steel, [0, 0.13, 0]);
    add(box(0.35, 0.28, 0.16, 0.035), C.bone);
    add(box(0.35, 0.045, 0.165, 0.01), C.red, [0, 0.085, 0], [0, 0, 0], 0);
    add(cyl(0.042, 0.042, 0.02, 16), C.dark, [0, -0.005, 0.08], [Math.PI / 2, 0, 0], 0); add(box(0.034, 0.09, 0.02, 0), C.dark, [0, -0.05, 0.08], [0, 0, 0], 0);
    return 0.175;
  },
  (add) => { // a browser window and its cursor
    add(box(0.5, 0.36, 0.08, 0.02), C.bone, [0, 0.03, 0]);
    add(box(0.5, 0.08, 0.088, 0.012), C.dark, [0, 0.17, 0], [0, 0, 0], 0);
    [C.red, C.bone, C.steel].forEach((k, i) => add(cyl(0.017, 0.017, 0.02, 12), k, [-0.21 + i * 0.05, 0.17, 0.04], [Math.PI / 2, 0, 0], 0));
    add(box(0.18, 0.15, 0.02, 0), C.red, [-0.12, 0.01, 0.036], [0, 0, 0], 0);
    [0.07, 0.02, -0.03].forEach((y, i) => add(box(0.2 - i * 0.04, 0.022, 0.02, 0), C.dark, [0.1 - i * 0.02, y, 0.036], [0, 0, 0], 0));
    add(slab([[0, 0], [0, -0.2], [0.05, -0.155], [0.085, -0.235], [0.122, -0.218], [0.088, -0.14], [0.15, -0.135]], 0.03), C.dark, [0.1, -0.02, 0.06], [0, 0, 0], 2);
    return 0.25;
  },
  (add) => { // a phone
    add(box(0.25, 0.46, 0.06, 0.03), C.dark, [0, 0.07, 0]);
    add(box(0.21, 0.38, 0.01, 0), C.bone, [0, 0.07, 0.029], [0, 0, 0], 0);
    for (let i = 0; i < 6; i++) add(box(0.066, 0.066, 0.014, 0), i % 4 === 1 ? C.dark : C.red, [(i % 2 - 0.5) * 0.094, 0.18 - Math.floor(i / 2) * 0.092, 0.034], [0, 0, 0], 0);
    add(box(0.1, 0.02, 0.014, 0), C.dark, [0, -0.09, 0.034], [0, 0, 0], 0);
    add(cyl(0.008, 0.008, 0.16, 6), C.steel, [0.08, 0.37, 0], [0, 0, -0.2]); add(ball(0.025, 10, 8), C.red, [0.096, 0.455, 0]);
    return 0.125;
  },
  (add) => { // a small neural network
    const nodes = [[-0.17, 0.13], [-0.17, -0.07], [0, 0.24], [0, 0.03], [0, -0.17], [0.17, 0.13], [0.17, -0.07]];
    [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [0, 4], [2, 6]].forEach(([a, b]) => {
      const [x, y] = nodes[a], [u, v] = nodes[b];
      add(cyl(0.013, 0.013, Math.hypot(u - x, v - y), 6), C.bone, [(x + u) / 2, (y + v) / 2, 0], [0, 0, Math.atan2(v - y, u - x) - Math.PI / 2], 1.4);
    });
    nodes.forEach(([x, y], i) => add(ball(0.056, 14, 10), i > 1 && i < 5 ? C.red : C.bone, [x, y, 0.01]));
    return 0.2;
  },
];
// radius (in globe radii), lean, speed, start. Tight enough to pass behind the tool plates.
const ORBITS = [[1.24, 0.12, 0.25, 0.4], [1.3, -0.34, -0.2, 2.3], [1.22, -0.16, 0.23, 3.7], [1.28, 0.04, -0.17, 5.2]];

/* ── Print ── */
const plate = (name, icon) => (c, W, H, f) => {
  c.clearRect(0, 0, W, H);
  c.fillStyle = INK; c.fillRect(0, 0, W, H); c.fillStyle = BONE; c.fillRect(9, 9, W - 18, H - 18);
  c.fillStyle = RED; c.fillRect(9, H - 84, W - 18, 75); c.fillStyle = INK; c.fillRect(9, H - 90, W - 18, 7);
  c.fillStyle = INK; [[26, 26], [W - 26, 26]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); });
  if (icon) { c.save(); c.translate(W / 2 - 78, 34); c.scale(6.5, 6.5); c.fill(icon); c.restore(); }
  let size = 44; do { c.font = `700 ${size}px ${f.sans}`; size -= 2; } while (c.measureText(name).width > W - 40);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, W / 2, H - 44);
};
const pennant = (title) => (c, W, H, f) => {
  c.clearRect(0, 0, W, H);
  const shape = (d) => { c.beginPath(); c.moveTo(d, d); c.lineTo(W - d * 2.4, d); c.lineTo(W - 62 - d, H / 2); c.lineTo(W - d * 2.4, H - d); c.lineTo(d, H - d); c.closePath(); c.fill(); };
  c.fillStyle = INK; shape(0); c.fillStyle = RED; shape(10);
  const rows = title.toUpperCase().split(' ').slice(0, 2); c.fillStyle = BONE; c.textBaseline = 'middle';
  let size = rows.length > 1 ? 100 : 158; do { c.font = `400 ${size}px ${f.display}`; size -= 4; } while (Math.max(...rows.map((r) => c.measureText(r).width)) > W - 130);
  rows.forEach((r, i) => c.fillText(r, 34, H / 2 + 6 + (i - (rows.length - 1) / 2) * 98));
};

export default function skillsGlobe(api) {
  const holder = new THREE.Group(), group = new THREE.Group(), globe = new THREE.Group(), stand_ = new THREE.Group(); holder.add(group, stand_); group.add(globe);
  group.position.set(...AT); group.scale.setScalar(S); stand_.position.set(...AT); const m = new THREE.Vector3(), eye = new THREE.Vector3();
  // Its stand: a foot, a stem, and an arm that runs behind the ball from pole to pole.
  const iron = ink('#1d1e22', INK, { rim: 0.8 }), r1 = R * S;
  put(stand_, cyl(0.095, 0.11, 0.022, 28), iron, [0, -0.318, 0]); put(stand_, cyl(0.045, 0.06, 0.02, 20), ink(RED, '#7c1511', { lit: 0.2 }), [0, -0.298, 0]); put(stand_, cyl(0.012, 0.014, 0.07, 12), iron, [0, -0.262, 0]);
  put(stand_, ring(r1 * 1.1, 0.009, 34, Math.PI), iron, [0, 0, 0], [0, -Math.PI / 2, Math.PI / 2]); [-1, 1].forEach((k) => put(stand_, cyl(0.007, 0.007, 0.03, 8), iron, [0, k * r1 * 1.05, 0]));
  bake(stand_); shadow(holder, 0.34, 0.26, [AT[0], 1.487, AT[2]]);
  // The real moon, only to look at.
  put(holder, ball(R, 48, 28), moonlit(ink('#fff', '#7a2c27', { map: draw(1024, 512, surface([], CRATERS)) })), SKY, [0.35, 0.4, 0], 1.9);
  const small = window.innerWidth < 800, dots = land(), size = small ? 2048 : 4096;
  put(globe, ball(R, 64, 36), ink('#fff', '#8d3a32', { map: draw(size, size / 2, surface(dots)), lit: 0.42 }), [0, 0, 0], [0, 0, 0], 1.9);

  const strip = draw(64, 16, (c) => PALETTE.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 16, 0, 16, 16); }));
  const metal = ink('#fff', '#5b2723', { map: strip, lit: 0.3 }), bone = ink(BONE, '#8c4338', { lit: 0.4 }), dark = ink('#24252a', INK, { lit: 0.2 });

  /* What each skill changes on the globe: which way it faces, its routes, and the ground that lights up. */
  const lands = LANDINGS.map(({ site, roll, routes }) => {
    const [lon, lat] = HUBS[site], local = vector(lon, lat);
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(-(ELEVATION - lat) * DEG, 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -lon * DEG));
    turn.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
    const back = turn.clone().invert(), up = local.clone().applyQuaternion(turn);
    const flag = up.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.42).applyQuaternion(back);
    const craftAt = up.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), 0.12).applyQuaternion(back);
    const near = dots.map(([a, b]) => vector(a, b)).map((v) => [v, v.angleTo(local)]).filter((d) => d[1] < 0.72).sort((a, b) => a[1] - b[1]).slice(0, STUDS);
    const net = new THREE.Group();
    routes.forEach(([a, b], i) => {
      const from = vector(...HUBS[a]), to = vector(...HUBS[b]);
      put(net, pipe(Array.from({ length: 15 }, (_, j) => { const t = j / 14; return from.clone().lerp(to, t).normalize().multiplyScalar(R * (1.004 + (0.12 + (i % 3) * 0.06) * Math.sin(t * Math.PI))).toArray(); }), 0.02, 30), bone, undefined, undefined, 1.4);
    });
    [...new Set(routes.flat())].forEach((h) => { const v = vector(...HUBS[h]), d = put(net, cyl(0.07, 0.07, 0.03, 16), bone, v.clone().multiplyScalar(R + 0.012).toArray(), [0, 0, 0], 1.4); d.quaternion.setFromUnitVectors(Y, v); });
    bake(net); net.visible = false; globe.add(net);
    const curves = routes.map(([a, b], i) => { const from = vector(...HUBS[a]), to = vector(...HUBS[b]), lift = 0.12 + (i % 3) * 0.06; return (t, out) => out.lerpVectors(from, to, t).normalize().multiplyScalar(R * (1.004 + lift * Math.sin(t * Math.PI))); });
    return { turn, local, flag, craftAt, near, net, curves, grown: 0 };
  });

  const crowd = (geo, mat, n, parent, w = 0) => {
    const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.frustumCulled = false; mesh.visible = false; parent.add(mesh);
    if (w) { soften(geo); const o = new THREE.InstancedMesh(geo, line(INK, w), n); o.instanceMatrix = mesh.instanceMatrix; o.frustumCulled = false; mesh.add(o); }
    return mesh;
  };
  const studGeo = cyl(0.036, 0.036, 0.05, 7); studGeo.translate(0, 0.012, 0);
  const studs = crowd(studGeo, ink(RED, '#8e1812', { lit: 0.4 }), STUDS, globe);
  const movers = crowd(ball(0.052, 12, 8), bone, 4, globe, 1.4);
  const trail = crowd(ball(1, 9, 6), ink(RED, RED, { flat: 1 }), TRAIL, group);
  const puff = crowd(ball(1, 10, 7), bone, PUFF, group, 1.4);

  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  const crafts = CRAFT.map((build, i) => {
    const g = craft(build, metal); group.add(g);
    const hit = new THREE.Mesh(ball(0.5, 8, 6), hidden); hit.position.y = 0.36; hit.userData.skill = i; g.add(hit);
    const [far, lean, speed, start] = ORBITS[i];
    return { g, hit, k: 0, hop: 0, hv: 0, a: start, speed, far: far * R, v: new THREE.Vector3(0, Math.sin(lean), Math.cos(lean)), p: new THREE.Vector3(), bank: 0 };
  });

  // Flag: pole and a cloth that ripples.
  const flag = new THREE.Group(); flag.visible = false; group.add(flag);
  put(flag, cyl(0.016, 0.02, 0.86, 8), dark, [0, 0.4, 0], [0, 0, 0], 1.2); put(flag, ball(0.035, 10, 8), dark, [0, 0.85, 0], [0, 0, 0], 0); bake(flag);
  const banner = draw(640, 256, () => {}), cloth = sign(flag, 0.82, 0.33, banner, [0, 0.64, 0], [0, 0, 0], { flat: 1 });
  cloth.geometry.dispose(); cloth.geometry = new THREE.PlaneGeometry(0.82, 0.33, 14, 1); cloth.geometry.translate(0.42, 0, 0);
  const plates = [0, 1, 2].map((i) => {
    const t = draw(320, 360, () => {}), g = sign(group, 0.74, 0.83, t, [0, 0, 0], [0, 0, 0], { flat: 1 });
    g.visible = false; g.renderOrder = 2; g.userData.plate = i; return { g, t, k: 0, v: 0, spin: 0, sv: 0 };
  });

  const target = new THREE.Mesh(ball(R * 1.02, 16, 12), hidden); group.add(target);
  const close = [target, ...crafts.map((c) => c.hit), ...plates.map((p) => p.g)], far = [target];

  /* ── Icons for the plates, fetched the first time somebody comes out here. ── */
  const icons = {}; let asked = false, gone = false;
  function fetchIcons() {
    if (asked) return; asked = true;
    skills.flatMap((s) => s.tools).forEach(([, slug]) => fetch(`${Router.basePath || ''}/tools/${slug}.svg`).then((r) => r.text()).then((svg) => {
      const d = svg.match(/<path[^>]*\sd="([^"]+)"/)?.[1]; if (!d || gone) return;
      icons[slug] = new Path2D(d);
      const i = shown >= 0 ? skills[shown].tools.findIndex((t) => t[1] === slug) : -1; if (i >= 0) paint(i);
    }).catch(() => {}));
  }
  const paint = (i) => { const [name, slug] = skills[shown].tools[i]; plates[i].t.repaint(plate(name, icons[slug])); };

  let active = -1, shown = -1, landed = false, wait = 0, since = 0, wave = -1, burst = 1, rise = 0, idle = 0, queue = 0, rush = 1, inside = false, fresh = true;
  const w = new THREE.Vector3(), err = new THREE.Quaternion(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), f = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(), mat4 = new THREE.Matrix4(), one = new THREE.Vector3(), from = new THREE.Vector3();
  const past = Array.from({ length: TRAIL }, () => new THREE.Vector3()); let trailing = 0;
  globe.quaternion.copy(lands[0].turn).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.5));

  function pick(i) {
    const next = (i + skills.length) % skills.length; queue = 0;
    if (next === active) { if (landed) { wave = 0; crafts[next].hv = 1.6; thud(0.4); } return next; }
    active = next; landed = false; wait = api.still ? 0 : 0.14; since = 0; api.emit('skill', next);
    if (!api.still) { noise({ time: 1.15, gain: 0.13, pass: 'bandpass', from: 300, to: 2400, q: 1.2, attack: 0.5 }); tone({ from: 90, to: 260, time: 0.9, gain: 0.07, type: 'triangle' }); } else click();
    past.forEach((v) => v.copy(crafts[next].p)); trailing = 1;
    return next;
  }
  function land2() {
    landed = true; since = 0; wave = 0; burst = api.still ? 1 : 0; shown = active;
    banner.repaint(pennant(skills[active].title)); [0, 1, 2].forEach(paint);
    if (!api.still) { crafts[active].hv = -2.4; thud(0.8); [0, 1, 2].forEach((i) => tone({ from: 330 + i * 110, to: 420 + i * 140, time: 0.11, gain: 0.09, type: 'square', delay: 0.16 + i * 0.09 })); }
    api.emit('landed', active);
  }
  /* Put a thing on the globe with its feet on the ground, facing the camera. */
  function stand(o, where, upward, roll = 0) {
    up.copy(upward).normalize(); f.subVectors(eye, where); f.addScaledVector(up, -f.dot(up)).normalize(); s.crossVectors(up, f);
    o.position.copy(where); o.quaternion.setFromRotationMatrix(mat4.makeBasis(s, up, f)); if (roll) o.rotateZ(roll);
  }

  return {
    id: 'globe', label: 'Globe', group: holder, get hit() { return inside ? close : far; },
    anchor: new THREE.Vector3(AT[0], AT[1] + 0.34, AT[2]),
    view: { pos: [3.44, 1.98, 1.4], look: [3.42, 1.83, 0.22], fov: 38, portrait: { pos: [3.44, 1.98, 1.55], look: [3.42, 1.82, 0.22], fov: 62 } },
    onHover(on) { rush = on ? 4 : 1; if (on) fetchIcons(); },
    onEnter() { inside = true; fetchIcons(); queue = api.still ? 0.001 : 0.75; },
    onLeave() { inside = false; queue = 0; active = -1; landed = false; },
    action(name, data) {
      if (name === 'pick') return pick(data);
      if (name === 'step') return pick((active < 0 ? 0 : active) + data);
      return Math.max(0, active);
    },
    press(u, hit) {
      const d = hit?.id === 'globe' ? hit.object.userData : {};
      if (d.skill != null) pick(d.skill);
      else if (d.plate != null) { plates[d.plate].sv += api.still ? 0 : 15; click(); }
      else if (hit?.id === 'globe') pick(active + 1);
    },
    update(dt, t, { focused }) {
      const still = api.still, L = active >= 0 ? lands[active] : null;
      if (!still) idle = damp(idle, focused ? 0.55 : rush, 3, dt);
      if (queue > 0 && (queue -= dt) <= 0) pick(0);
      rise = still ? +focused : damp(rise, focused ? 1 : 0, 2.6, dt);
      eye.copy(api.camera.position).sub(group.position).divideScalar(S);

      // The globe has mass: it is pulled round, runs past the mark a little and settles.
      if (L) {
        err.copy(globe.quaternion).invert().premultiply(L.turn); if (err.w < 0) err.set(-err.x, -err.y, -err.z, -err.w);
        const half = Math.acos(clamp(err.w, -1, 1)), k = half > 1e-4 ? (2 * half) / Math.sin(half) : 2;
        if (still) { globe.quaternion.copy(L.turn); w.set(0, 0, 0); }
        else if (wait <= 0) w.addScaledVector(a.set(err.x, err.y, err.z), k * 17 * dt).multiplyScalar(Math.exp(-5 * dt));
      } else w.multiplyScalar(Math.exp(-2.5 * dt)).addScaledVector(Y, still ? 0 : 0.05 * dt * 2.5);
      const spin = w.length() * dt; if (spin > 1e-6) { q.setFromAxisAngle(a.copy(w).normalize(), spin); globe.quaternion.premultiply(q).normalize(); }

      wait = Math.max(0, wait - dt); since += dt;
      const scale = 0.62 + 0.38 * rise;
      crafts.forEach((c, i) => {
        const on = i === active; c.a += c.speed * idle * dt;
        c.k = still ? +on : clamp(c.k + (on ? (wait > 0 ? 0 : dt / 1.05) : -dt / 0.9));
        if (on && c.k >= 1 && !landed) land2();
        const e = ease(c.k), land3 = lands[i];
        a.set(1, 0, 0).multiplyScalar(Math.cos(c.a)).addScaledVector(c.v, Math.sin(c.a)); // on its orbit
        b.copy(land3.craftAt).applyQuaternion(globe.quaternion);                          // on the ground
        q.setFromUnitVectors(a, b); err.identity().slerp(q, e); n.copy(a).applyQuaternion(err);
        if (still || !on || c.k < 1) { c.hop = 0; if (!on || c.k < 1) c.hv = 0; } else { c.hv += (-c.hop * 190 - c.hv * 11) * dt; c.hop += c.hv * dt; }
        const reach = c.far + (R - c.far) * e + Math.sin(e * Math.PI) * 0.35;
        from.copy(c.p); c.p.copy(m).addScaledVector(n, reach + Math.max(-0.05, c.hop)); if (e < 1) c.p.y -= 0.36 * scale * (1 - e);
        const drift = fresh || still ? 0 : clamp((c.p.x - from.x) / dt * 0.12, -0.7, 0.7); c.bank = damp(c.bank, -drift, 9, dt);
        stand(c.g, c.p, up.copy(Y).lerp(n, e), c.bank + (still ? 0 : Math.sin(t * 0.8 + i * 2) * 0.06 * (1 - e)));
        const crouch = on && wait > 0 ? 0.82 : 1 + c.hop * 1.4; c.g.scale.set(scale * (2 - crouch), scale * crouch, scale * (2 - crouch));
      });
      fresh = false;

      // Trail behind the craft that is flying.
      const flying = L && !still && crafts[active].k < 1; trailing = damp(trailing, flying ? 1 : 0, 7, dt); trail.visible = trailing > 0.02 && !still;
      if (trail.visible) {
        if (L) { a.copy(crafts[active].p); a.y += 0.28 * scale; for (let i = TRAIL - 1; i > 0; i--) past[i].lerp(past[i - 1], 1 - Math.exp(-46 * dt)); past[0].copy(a); }
        q.identity(); past.forEach((v, i) => trail.setMatrixAt(i, mat4.compose(v, q, one.setScalar(i < 2 ? 0.001 : 0.095 * (1 - i / TRAIL) * trailing)))); trail.instanceMatrix.needsUpdate = true;
      }
      // Dust where it touches down.
      burst = Math.min(1, burst + dt / 0.55); puff.visible = burst < 1;
      if (puff.visible && L) {
        n.copy(L.craftAt).applyQuaternion(globe.quaternion); b.copy(m).addScaledVector(n, R); const out = 1 - (1 - burst) ** 3; q.identity();
        for (let i = 0; i < PUFF; i++) { const g = (i / PUFF) * Math.PI * 2; a.set(Math.cos(g), 0, Math.sin(g)).addScaledVector(n, -n.x * Math.cos(g) - n.z * Math.sin(g)).normalize(); puff.setMatrixAt(i, mat4.compose(from.copy(b).addScaledVector(a, 0.16 + out * 0.55).addScaledVector(n, 0.05 + out * 0.09), q, one.setScalar(0.1 * (1 - burst) ** 0.7 * (0.7 + (i % 3) * 0.25)))); }
        puff.instanceMatrix.needsUpdate = true;
      }

      // The ground lights up in a ring that runs out from the feet, then the routes draw themselves.
      lands.forEach((g, i) => {
        g.grown = clamp(g.grown + (landed && i === active ? (still ? 1 : dt / 1.1) : still ? -1 : -dt / 0.3)); g.net.visible = g.grown > 0;
        if (g.net.visible) g.net.children.forEach((o) => o.geometry.setDrawRange(0, Math.floor((ease(g.grown) * o.geometry.attributes.position.count) / 3) * 3));
      });
      if (wave >= 0 && shown >= 0) {
        wave = still ? (landed ? 1 : -1) : landed ? wave + dt * 1.5 : wave - dt * 3.2; if (!landed && wave > 0.75) wave = 0.75;
        const list = lands[shown].near; studs.visible = wave > 0; studs.count = list.length;
        if (wave < 1.6) { list.forEach(([v, d], i) => { const k = clamp((wave - d) / 0.16), pop = landed ? k + Math.sin(k * Math.PI) * 1.1 : k; studs.setMatrixAt(i, mat4.compose(a.copy(v).multiplyScalar(R), q.setFromUnitVectors(Y, v), one.set(0.001 + Math.min(1.25, pop), 0.001 + pop * 1.4, 0.001 + Math.min(1.25, pop)))); }); studs.instanceMatrix.needsUpdate = true; }
      }
      movers.visible = !!L && landed && L.grown > 0.9;
      if (movers.visible) { q.identity(); L.curves.forEach((curve, i) => movers.setMatrixAt(i, mat4.compose(curve(still ? 0.5 : (t * 0.2 + i * 0.371) % 1, a), q, one.setScalar(1)))); movers.instanceMatrix.needsUpdate = true; }

      // Flag.
      const flagUp = landed ? (still ? 1 : clamp((since - 0.1) / 0.45)) : 0;
      if (shown >= 0) {
        const have = flag.userData.k || 0, k = landed ? flagUp : still ? 0 : Math.max(0, have - dt * 6); flag.userData.k = k; flag.visible = k > 0;
        if (k > 0) {
          n.copy(lands[shown].flag).applyQuaternion(globe.quaternion); stand(flag, b.copy(m).addScaledVector(n, R - 0.03), n);
          flag.scale.setScalar(1); flag.scale.y = Math.min(1, k * 1.6); cloth.scale.x = clamp((k - 0.35) / 0.65) * (1 + Math.sin(clamp((k - 0.35) / 0.65) * Math.PI) * 0.12) + 0.001;
          if (!still) { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 8 - t * 5) * 0.055 * p.getX(i)); p.needsUpdate = true; }
        }
      }
      // Tools: thrown out of the craft, each on its own spring, to hang in front of the globe.
      plates.forEach((o, i) => {
        const go = landed && since > 0.16 + i * 0.09;
        if (still) { o.k = +landed; o.v = 0; } else { o.v += ((go ? 1 : 0) - o.k) * 78 * dt; o.v *= Math.exp(-(go ? 8.5 : 17) * dt); o.k += o.v * dt; }
        o.sv += -o.spin * 40 * dt; o.sv *= Math.exp(-4.5 * dt); o.spin += o.sv * dt;
        o.g.visible = o.k > 0.02; if (!o.g.visible) return;
        a.copy(m).add(b.set((i - 1) * 0.86, -0.54 + Math.abs(i - 1) * 0.12, R + 0.72)); if (!still) a.y += Math.sin(t * 1.3 + i * 1.7) * 0.025;
        if (shown >= 0) from.copy(crafts[shown].p); from.y += 0.3;
        o.g.position.lerpVectors(from, a, o.k); o.g.position.z += Math.sin(clamp(o.k) * Math.PI) * 0.5;
        o.g.scale.setScalar(clamp(o.k, 0.01, 1.2)); o.g.quaternion.copy(api.camera.quaternion);
        o.g.rotateZ((1 - o.k) * (i - 1.4) * 2.2 + (1 - i) * 0.07); o.g.rotateY(o.spin + (still ? 0 : Math.sin(t * 0.9 + i) * 0.08));
      });
    },
    dispose() { gone = true; },
  };
}
