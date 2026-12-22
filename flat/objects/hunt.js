/* The security layer. Six small mistakes are hidden in the room, each with a note next to it in ink
   that only shows under the blacklight. The card, the counter and the report live in components/flat/Hunt.js. */
import { THREE, INK, BONE, RED, ACID, shared, ink, put, box, plane, cyl, ring, lathe, pipe, draw, fonts, bake, shadow, clamp, tweens } from '../kit';

/* ── Marker pen ── one-stroke letters on a grid: pairs of x (0 to 4) and y (0 top, 6 baseline, 8 tail). */
const PEN = {
  a: '42220305264542 4246', b: '0006 032243452605', c: '432203052645', d: '4046 432203052645', e: '0444432203052645', f: '40302126 0242',
  g: '432203052645 42472807', h: '0006 03224346', i: '0206 0000', k: '0006 4204 1446', l: '0006', m: '0206 03122326 23324346', n: '0206 03224346',
  o: '22030526454322', p: '0208 032243452605', r: '0206 032232', s: '432203452605', t: '10152636 0232', u: '0205264542 4246', v: '022642',
  w: '0216233642', x: '0246 4206', y: '0226 4208', 0: '20010526454120', 2: '0120410646', 4: '300444 3036', '?': '0120412324 2626',
};
function trace(c, pts) {
  c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  c.lineTo(...pts[pts.length - 1]); c.stroke();
}
/* scribe() records strokes in metres around the middle of a sheet, then prints them: core in red, outline in green. */
function scribe() {
  const list = [], line = (pts, w) => list.push({ pts, w });
  const api = {
    line,
    write(text, x, y, u, w = u * 1.25, sx = 0.8) {
      let at = x;
      [...text].forEach((ch, n) => {
        if (ch === ' ') { at += u * 3; return; }
        let wide = 0; const lift = Math.sin(n * 2.4 + text.length) * u * 0.35;
        PEN[ch].split(' ').forEach((s) => { const pts = s.match(/../g).map(([a, b]) => { wide = Math.max(wide, +a); return [at + a * u * sx, y + (b - 6) * u + lift + a * u * -0.05]; }); if (pts.length === 1 || (pts.length === 2 && s.slice(0, 2) === s.slice(2))) pts[1] = [pts[0][0] + 0.001, pts[0][1]]; line(pts, w); });
        at += (wide * sx + 1.75) * u;
      });
      return at;
    },
    loop(cx, cy, rx, ry, w, turns = 1.12) { const pts = []; for (let i = 0; i <= 40 * turns; i++) { const a = -2.2 + (i / 40) * Math.PI * 2, k = 1 + (i / 40) * 0.07; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } line(pts, w); },
    arrow(pts, w, head = 0.09) {
      line(pts, w); const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(y - py, x - px);
      line([[x + Math.cos(a + 2.5) * head, y + Math.sin(a + 2.5) * head], [x, y]], w); line([[x + Math.cos(a - 2.5) * head, y + Math.sin(a - 2.5) * head], [x, y]], w);
    },
    finger(cx, cy, r, turn = 0.3) {
      for (let k = 1; k < 5; k++) { const q = (k / 4.4) * r; const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.92 + (i / 14) * 1.16); const x = Math.cos(a) * q * 0.78, y = Math.sin(a) * q; pts.push([x, y]); } pts.push([q * 0.8, r * (1.05 - k * 0.12)]); pts.unshift([-q * 0.8, r * (0.95 - k * 0.1)]); line(pts.map(([x, y]) => [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]), r * 0.13); }
      line([[cx, cy], [cx, cy + r * 0.8]], r * 0.13);
    },
    print(c, passes = [['#00ff00', 0.026], ['#ffff00', 0]]) {
      c.lineCap = c.lineJoin = 'round';
      passes.forEach(([color, extra]) => { c.strokeStyle = color; list.forEach(({ pts, w }) => { c.lineWidth = w + extra; trace(c, pts); }); });
    },
  };
  return api;
}

/* Shelf packing: many small drawings, one texture. */
function atlas(size, cells) {
  let x = 6, y = 6, row = 0; const rects = {};
  const map = draw(size, size, (c, W, H, f) => Object.entries(cells).forEach(([id, { w, h, paint }]) => {
    if (x + w + 6 > size) { x = 6; y += row + 12; row = 0; }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); paint(c, w, h, f); c.restore();
    rects[id] = [x / size, 1 - (y + h) / size, w / size, h / size]; x += w + 12; row = Math.max(row, h);
  }));
  const cut = (id, w, h) => { const g = plane(w, h), uv = g.attributes.uv, [a, b, c, d] = rects[id]; for (let i = 0; i < uv.count; i++) uv.setXY(i, a + uv.getX(i) * c, b + uv.getY(i) * d); return g; };
  return { map, cut };
}

/* ── What is printed on the props ── Also shown enlarged on the finding card. The QR holds https://www.myosintapp.com/ */
const QR = '1fc597f 1054f41 174125d 175dc5d 174855d 105b741 1fd557f e000 1f7bfaa 6151a2 dd43fb 1a225a1 15efcf7 128b5aa 16543fb 143c2b1 13efdf4 1e518 1fd4157 104211a 175bbf4 175e85f 1758d0d 105b3b9 1fd9c3f'.split(' ').map((r) => parseInt(r, 16));
const pen = (c, text, x, y, u, w, color = INK) => { const s = scribe(); s.write(text, x, y, u, w); s.print(c, [[color, 0]]); };
const PRINTS = {
  note: { w: 300, h: 300, paint(c, W, H) { c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.fillStyle = '#d9cbb4'; c.fillRect(0, 0, W, 46); pen(c, 'laptop', 44, 112, 9, 8, RED); pen(c, 'summer', 26, 190, 9.5, 11); pen(c, '2024', 30, 274, 9.5, 11); } },
  qr: { w: 340, h: 430, paint(c, W, H, f) { c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.fillRect(0, 0, W, 84); c.fillStyle = BONE; c.textAlign = 'center'; c.font = `400 62px ${f.display}`; c.fillText('FREE WI-FI', W / 2, 64); c.fillStyle = INK; const s = 10, o = (W - 25 * s) / 2; QR.forEach((r, y) => { for (let x = 0; x < 25; x++) if ((r >> (24 - x)) & 1) c.fillRect(o + x * s, 124 + y * s, s, s); }); c.font = `700 25px ${f.sans}`; c.fillText('Scan me', W / 2, 415); } },
  usb: { w: 300, h: 180, paint(c, W, H, f) { c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.fillStyle = RED; c.fillRect(0, 0, W, 34); c.fillStyle = INK; c.textAlign = 'center'; c.font = `400 84px ${f.display}`; c.fillText('SALARIES', W / 2, 138, W - 24); } },
  letter: { w: 460, h: 320, paint(c, W, H, f) {
    c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.fillStyle = RED; c.fillRect(0, 0, W, 112); c.fillStyle = BONE; c.textAlign = 'center'; c.font = `400 92px ${f.display}`; c.fillText('PARCEL HELD', W / 2, 91, W - 40);
    c.fillStyle = INK; c.font = `700 33px ${f.sans}`; c.fillText('Pay the fee today', W / 2, 160); c.fillRect(40, 182, W - 80, 62); c.fillStyle = BONE; c.font = `700 30px ${f.sans}`; c.fillText('parcel-fee.example', W / 2, 223);
    c.fillStyle = INK; for (let i = 0, x = 60; x < W - 66; i++) { const b = 3 + ((i * 7) % 5) * 2; c.fillRect(x, 264, b, 38); x += b + 4 + ((i * 5) % 3) * 3; }
  } },
  router: { w: 300, h: 190, paint(c, W, H, f) { c.fillStyle = BONE; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = `700 30px ${f.sans}`; c.fillText('Default login', 20, 44); c.fillRect(20, 58, W - 40, 5); c.font = `600 38px ${f.mono}`; c.fillText('user admin', 20, 112); c.fillText('pass admin', 20, 162); } },
};

/* ── The marks in blacklight ink ── size and drawing in metres. */
const K = 330;
const sheet = (w, h, make) => { const s = scribe(); make(s); return { s, m: [w, h], w: w * K, h: h * K, paint: (c, W, H) => { c.translate(W / 2, H / 2); c.scale(K, K); s.print(c); } }; };
const MARKS = {
  note: sheet(1.1, 1.24, (s) => { s.loop(0, 0.32, 0.21, 0.22, 0.03); s.write('left in', -0.4, -0.24, 0.028, 0.035); s.write('the open', -0.45, 0.0, 0.028, 0.035); }),
  qr: sheet(1.06, 1.24, (s) => { s.loop(0, -0.24, 0.31, 0.35, 0.03); s.write('who stuck', -0.45, 0.36, 0.021, 0.028); s.write('this here?', -0.45, 0.54, 0.021, 0.028); }),
  usb: sheet(0.98, 0.76, (s) => { s.write('not', -0.38, -0.12, 0.029, 0.033); s.write('yours', -0.4, 0.13, 0.026, 0.033); s.arrow([[0.18, -0.2], [0.34, -0.16], [0.4, 0.02], [0.41, 0.26]], 0.03); }),
  letter: sheet(1.4, 0.7, (s) => { s.loop(0.2, -0.14, 0.44, 0.13, 0.028); s.write('fake', -0.64, 0.26, 0.034, 0.038, 1.15); }),
  router: sheet(0.86, 0.9, (s) => { s.arrow([[-0.32, 0.12], [-0.36, -0.1], [-0.16, -0.26]], 0.028, 0.08); s.write('never', -0.24, 0.12, 0.021, 0.028); s.write('changed', -0.38, 0.32, 0.02, 0.028); }),
  handle: sheet(1.04, 0.9, (s) => { s.write('4ryan', -0.43, -0.15, 0.039, 0.04, 0.78); s.write('walia', -0.36, 0.12, 0.036, 0.04, 0.78); s.line([[-0.42, 0.2], [-0.07, 0.175], [0.41, 0.185]], 0.026); s.write('every site', -0.37, 0.37, 0.0185, 0.025); }),
  thumb: sheet(0.4, 0.46, (s) => s.finger(0, 0.0, 0.15)),
  stamp: { m: [0.44, 0.44], w: 256, h: 256, paint(c, W, H, f) {
    c.translate(W / 2, H / 2); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = '#00ff00'; c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fill(); c.fillStyle = '#ffff00'; c.beginPath(); c.arc(0, 0, 108, 0, 7); c.fill(); c.strokeStyle = '#00ff00'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 92, 0, 7); c.stroke();
    c.fillStyle = '#00ff00'; c.textAlign = 'center'; c.font = `400 78px ${f.display}`; c.fillText('FOUND', 0, 30, 158);
  } },
};

/* Fluorescent ink. Outside the torch a few dots still show, so a wide sweep hints that something is there.
   base: how much shows without the torch. 2 is solid, and visible in normal light too. */
function fluor(map, base) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    uniforms: { ...shared, uMap: { value: map }, uBase: { value: base }, uAcid: { value: new THREE.Color(ACID) } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      varying vec2 vU; uniform sampler2D uMap; uniform float uCell, uUv, uBase; uniform vec3 uTorch, uAcid;
      void main(){
        vec4 m = texture2D(uMap, vU); if (m.g < .5) discard;
        vec2 g = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / uCell; float r = length(fract(g) - .5) * 1.42;
        float torch = 1. - smoothstep(uTorch.z * .55, uTorch.z, length(gl_FragCoord.xy - uTorch.xy));
        if (r > (uBase > 1.5 ? 2. : max(torch * 1.25, uBase) * uUv)) discard;
        gl_FragColor = vec4(mix(vec3(.012, .006, .04), uAcid, smoothstep(.35, .6, m.r)), 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/* at: middle of the prop. half: how far a tap may land from it, in metres. mark: where its ink goes. */
const SPOTS = {
  note: { at: [-1.0, 1.42, 0.03], half: [0.2, 0.2], mark: [-1.0, 1.72, 0.02], stamp: [-0.76, 1.58, 0.06] },
  qr: { at: [1.02, 1.0, 0.03], half: [0.22, 0.26], mark: [1.02, 0.76, 0.02], stamp: [1.26, 0.78, 0.06] },
  usb: { at: [-3.7, 0.8, 1], half: [0.24, 0.24], mark: [-4.44, 1.2, 0.02], stamp: [-3.42, 0.6, 1.16] },
  letter: { at: [2.2, 0.16, 1.2], half: [0.3, 0.22], mark: [2.0, 0.032, 1.38], stamp: [1.86, 0.24, 1.4] },
  router: { at: [4.58, 3.0, 0.08], half: [0.34, 0.28], mark: [4.6, 2.52, 0.02], stamp: [4.36, 2.86, 0.2] },
  handle: { at: [-0.6, 0.72, 0.03], half: [0.46, 0.42], mark: [-0.6, 0.72, 0.02], stamp: [-0.34, 1.2, 0.06] },
};
export const SPOT_IDS = Object.keys(SPOTS);

export default function hunt(api) {
  const group = new THREE.Group(), props = new THREE.Group(); group.add(props);
  const dark = ink('#26272c', INK, { rim: 0.8 }), bone = ink(BONE, '#a2584a'), red = ink(RED, '#7c1511');
  const { map: printMap, cut: print } = atlas(1024, PRINTS), paper = ink('#fff', undefined, { map: printMap, lit: 0.55 });
  const at = (id, turn = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...SPOTS[id].at); g.rotation.set(...turn); props.add(g); return g; };

  // Sticky notes on the wall by the desk. The top one has the laptop password on it.
  const note = at('note', [0, 0, 0.07]);
  put(note, box(0.2, 0.2, 0.008, 0), red, [0.1, -0.1, -0.018], [0, 0, -0.2]);
  put(note, box(0.27, 0.27, 0.01, 0), bone, [0, 0, 0], [-0.07, 0, 0]);
  put(note, print('note', 0.262, 0.262), paper, [0, 0, 0.0065], [-0.07, 0, 0], 0);

  // A sticker someone slapped on the wall, with one corner coming off.
  const qr = at('qr', [0, 0, -0.06]);
  put(qr, box(0.36, 0.45, 0.008, 0), bone, [0, 0, -0.01], [0, 0, 0]);
  put(qr, print('qr', 0.35, 0.44), paper, [0, 0, -0.004], [0, 0, 0], 0);

  // USB stick on the front corner of the desk. Its lanyard hangs over the edge.
  const usb = new THREE.Group(); usb.position.set(-3.68, 0.83, 0.9); usb.rotation.y = 0.32; props.add(usb);
  put(usb, box(0.21, 0.062, 0.1, 0.018), dark, [0, 0, 0]);
  put(usb, box(0.05, 0.066, 0.104, 0.006), red, [-0.03, 0, 0], [0, 0, 0], 0);
  put(usb, box(0.085, 0.042, 0.07, 0.004), bone, [0.145, 0, 0]);
  [-0.018, 0.018].forEach((z) => put(usb, box(0.016, 0.044, 0.014, 0), dark, [0.155, 0.001, z], [0, 0, 0], 0));
  put(usb, ring(0.02, 0.006, 12), bone, [-0.118, 0, 0], [0, Math.PI / 2, 0], 0.7);
  put(props, pipe([[-3.79, 0.83, 0.94], [-3.82, 0.815, 1.02], [-3.8, 0.79, 1.075], [-3.78, 0.68, 1.08], [-3.75, 0.62, 1.08]], 0.009, 20), red, [0, 0, 0], [0, 0, 0], 0.7);
  put(props, pipe([[-3.79, 0.83, 0.92], [-3.75, 0.815, 1.03], [-3.73, 0.78, 1.075], [-3.73, 0.68, 1.08], [-3.75, 0.62, 1.08]], 0.009, 20), red, [0, 0, 0], [0, 0, 0], 0.7);
  const tag = new THREE.Group(); tag.position.set(-3.74, 0.545, 1.085); tag.rotation.z = -0.1; props.add(tag);
  put(tag, box(0.25, 0.15, 0.01, 0), bone, [0, 0, 0], [0, 0, 0]); put(tag, print('usb', 0.242, 0.145), paper, [0, 0, 0.0065], [0, 0, 0], 0);

  // The parcel note: a folded card standing on the floor.
  const card = new THREE.Group(); card.position.set(2.2, 0, 1.2); card.rotation.y = -0.16; props.add(card);
  put(card, box(0.48, 0.335, 0.009, 0), bone, [0, 0.151, 0.075], [-0.45, 0, 0]); put(card, box(0.48, 0.335, 0.009, 0), bone, [0, 0.151, -0.075], [0.45, 0, 0]);
  put(card, print('letter', 0.468, 0.325), paper, [0, 0.1535, 0.0805], [-0.45, 0, 0], 0);
  shadow(group, 0.86, 0.6, [2.24, 0.006, 1.26]);

  // Wi-Fi router above the fridge, its default login still on the front.
  const router = at('router');
  put(router, box(0.54, 0.2, 0.09, 0.022), dark, [0, 0, 0], [0, 0, 0]);
  put(router, box(0.46, 0.05, 0.05, 0.01), dark, [0, -0.115, -0.03]);
  [[-0.2, 0.2], [0, 0], [0.2, -0.2]].forEach(([x, tilt]) => { put(router, cyl(0.02, 0.02, 0.04, 12), dark, [x, 0.115, -0.01]); put(router, box(0.034, 0.3, 0.018, 0.008), dark, [x - Math.sin(tilt) * 0.15, 0.27, -0.01], [0, 0, tilt]); });
  put(router, box(0.22, 0.145, 0.006, 0), bone, [0.13, 0, 0.046], [0, 0, 0], 0.7); put(router, print('router', 0.215, 0.138), paper, [0.13, 0, 0.0505], [0, 0, 0], 0);
  [-0.22, -0.17, -0.12, -0.07].forEach((x, i) => put(router, box(0.024, 0.024, 0.01, 0), i < 3 ? red : bone, [x, 0.045, 0.047], [0, 0, 0], 0));
  for (let i = 0; i < 4; i++) put(router, box(0.018, 0.06, 0.004, 0), bone, [-0.21 + i * 0.045, -0.035, 0.046], [0, 0, 0], 0);
  put(props, pipe([[4.4, 2.88, 0.04], [4.38, 2.6, 0.03], [4.44, 2.3, 0.03], [4.4, 1.9, 0.03]], 0.011, 24), dark, [0, 0, 0], [0, 0, 0], 0.7);

  // A tin of paint and a brush, below a wall that looks empty.
  const tin = new THREE.Group(); tin.position.set(-0.8, 0, 0.3); props.add(tin);
  put(tin, cyl(0.085, 0.085, 0.17, 24), dark, [0, 0.085, 0]); put(tin, lathe([[0.07, 0.168], [0.094, 0.168], [0.094, 0.188], [0.07, 0.188]], 24), bone, [0, 0, 0], [0, 0, 0], 0.7);
  put(tin, cyl(0.0865, 0.0865, 0.07, 24, true), bone, [0, 0.085, 0], [0, 0, 0], 0);
  put(tin, box(0.022, 0.2, 0.014, 0.006), red, [0.05, 0.29, 0], [0, 0, -0.35]); put(tin, box(0.05, 0.07, 0.022, 0.004), bone, [0.008, 0.175, 0], [0, 0, -0.35], 0.7);
  shadow(group, 0.42, 0.3, [-0.78, 0.006, 0.34]);
  bake(props);

  // The hidden ink.
  const { map: glowMap, cut } = atlas(2048, MARKS); glowMap.colorSpace = THREE.NoColorSpace;
  const hidden = fluor(glowMap, 0.2), known = fluor(glowMap, 0.62), solid = fluor(glowMap, 2);
  const marks = new THREE.Group(); marks.visible = false; group.add(marks);
  const spots = SPOT_IDS.map((id) => {
    const { at: p, half, mark, stamp } = SPOTS[id], floor = id === 'letter', size = MARKS[id].m;
    // Written on the floor like a road marking: stretched, so it reads from where the camera stands.
    const m = new THREE.Mesh(cut(id, size[0], size[1] * (floor ? 2.6 : 1)), hidden); m.position.set(...mark); if (floor) m.rotation.x = -Math.PI / 2; marks.add(m);
    const st = new THREE.Mesh(cut('stamp', 0.38, 0.38), solid); st.position.set(...stamp); st.visible = false; st.renderOrder = 3; group.add(st);
    const hit = new THREE.Mesh(box(half[0] * 2, half[1] * 2, 0.12, 0), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(...p); hit.userData.spot = id; group.add(hit);
    return { id, p: new THREE.Vector3(...p), half, m, st, hit, found: false, show: 0, turn: 0.12 + ((id.length * 7) % 5) * -0.07 };
  });
  [[3.74, 2.02, 0, -0.25], [3.4, 2.2, 0, -0.05]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(cut('thumb', 0.3, 0.345), hidden); m.position.set(x, y, z); m.rotation.z = r; marks.add(m); });
  const byId = new Map(spots.map((s) => [s.id, s])), boxes = spots.map((s) => s.hit), tw = tweens();

  /* While the torch is on, a sheet in front of the camera takes every tap, so a near miss never flies off to the laptop. */
  const curtain = new THREE.Mesh(plane(3, 3), new THREE.MeshBasicMaterial({ visible: false })); group.add(curtain);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), view = () => api.camera.view || { fullWidth: 1, fullHeight: 1 };
  const onScreen = (v) => { q.copy(v).project(api.camera); return [(q.x * 0.5 + 0.5) * view().fullWidth, (0.5 - q.y * 0.5) * view().fullHeight]; };
  function nearest(x, y) {
    let best = null;
    spots.forEach((s) => {
      const [cx, cy] = onScreen(s.p), k = onScreen(p.copy(s.p).setX(s.p.x + 1))[0] - cx;
      const dx = Math.abs(x - cx) - Math.max(26, s.half[0] * k), dy = Math.abs(y - cy) - Math.max(26, s.half[1] * k), d = Math.hypot(x - cx, y - cy);
      if (dx < 8 && dy < 8 && (!best || d < best.d)) best = { d, id: s.id };
    });
    return best?.id;
  }
  const off = api.on((type, data) => {
    if (type !== 'tap' || data.hit?.id !== 'hunt') return;
    const id = data.hit.object.userData.spot || nearest(data.x, data.y);
    api.emit(id ? 'weak' : 'weak-miss', { id, x: data.x, y: data.y });
  });
  function mark(id, pop) {
    const s = byId.get(id); if (!s) return;
    s.found = true; s.m.material = known; s.st.rotation.z = s.turn; s.st.scale.setScalar(1);
    if (!pop) return;
    s.show = 1.5;
    if (api.still) return;
    tw.run(0.42, (k) => { const land = clamp(k / 0.38), back = k > 0.38 ? Math.sin(((k - 0.38) / 0.62) * Math.PI * 2) * 0.09 * (1 - k) : 0; s.st.scale.setScalar(2.3 - 1.3 * land * land + back); s.st.rotation.z = s.turn + (1 - land) * 0.7; });
  }
  let aim = null;

  return {
    id: 'hunt', label: null, passive: true, group, view: {}, anchor: new THREE.Vector3(0, -5, 0),
    get hit() { if (api.focus || api.cue) return []; return api.uv ? [curtain] : boxes; },
    /* find: stamp one. restore: mark many without the stamp. aim: point the torch at one (null lets go).
       exhibit: the printed face of a prop as an image, to look at up close. */
    action(name, data) {
      if (name === 'find') mark(data, true);
      else if (name === 'restore') spots.forEach((s) => { if (data.includes(s.id)) mark(s.id, false); else { s.found = false; s.m.material = hidden; } });
      else if (name === 'aim') aim = byId.get(data) || null;
      else if (name === 'exhibit') {
        const wall = { w: 460, h: 390, paint: (x, w, h) => { x.fillStyle = '#1b1040'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); x.scale(K, K); MARKS.handle.s.print(x, [[ACID, 0]]); } };
        const { w, h, paint } = PRINTS[data] || wall, c = document.createElement('canvas'); c.width = w * 1.5; c.height = h * 1.5;
        const x = c.getContext('2d'); x.scale(1.5, 1.5); paint(x, w, h, fonts());
        return c.toDataURL();
      }
      return undefined;
    },
    update(dt, t, { uv }) {
      tw.tick(dt); marks.visible = uv > 0;
      spots.forEach((s) => { s.show = Math.max(0, s.show - dt); s.st.visible = s.found && (uv > 0.4 || s.show > 0); });
      curtain.position.set(0, 0, -0.4).applyMatrix4(api.camera.matrixWorld); curtain.quaternion.copy(api.camera.quaternion);
      if (!uv) return;
      if (aim) { const [x, y] = onScreen(aim.p), v = view(), res = shared.uRes.value; shared.uTorch.value.x = (x / v.fullWidth) * res.x; shared.uTorch.value.y = (1 - y / v.fullHeight) * res.y; }
    },
    dispose() { off(); },
  };
}
