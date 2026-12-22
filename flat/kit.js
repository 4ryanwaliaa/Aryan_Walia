/* The drawing kit for the flat. Everything in the 3D world is made with these few pieces, so it all
   reads as one inked comic: two flat inks per surface, halftone dots where light turns to shadow,
   and an ink line around every shape. No textures are downloaded. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const INK = '#0a0b0d';
export const BONE = '#f1e9dc';
export const RED = '#f2362b';
export const ACID = '#b6ff2e';

/* Uniforms every material shares. The engine writes them once per frame. */
export const shared = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uCell: { value: 6 },
  uLine: { value: 2 },
  uLamp: { value: [new THREE.Vector3(-2.2, 3.5, 2.6), new THREE.Vector3(2.7, 3.4, 2.2), new THREE.Vector3(0, 3, 7), new THREE.Vector3(-3.62, 1.3, 0.62)] }, // the last one is the desk lamp
  uLampR: { value: [6.2, 5.2, 7.5, 0.01] },
  uMoon: { value: new THREE.Vector3(1.6, 2.6, -2.2).normalize() },
  uUv: { value: 0 },
  uTorch: { value: new THREE.Vector3(0, 0, 200) },
};

const VERT = /* glsl */`
varying vec3 vN; varying vec3 vW; varying vec2 vUv2;
void main(){
  vUv2 = uv;
  vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 w = modelMatrix * p;
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */`
uniform vec3 uBase, uShade, uRimC; uniform float uLit, uRim, uShine, uAlpha, uFlat, uHasMap;
uniform sampler2D uMap;
uniform float uCell, uTime, uUv; uniform vec3 uLamp[4]; uniform float uLampR[4]; uniform vec3 uMoon, uTorch;
varying vec3 vN; varying vec3 vW; varying vec2 vUv2;
void main(){
  vec3 base = uBase, shade = uShade; float a = uAlpha;
  if (uHasMap > .5) { vec4 m = texture2D(uMap, vUv2); a *= m.a; base = m.rgb; shade = m.rgb * uShade; }
  if (a < .4) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(cameraPosition - vW);
  float l = uLit;
  for (int i = 0; i < 4; i++) {
    vec3 d = uLamp[i] - vW; float q = length(d); d /= q;
    float f = 1. - smoothstep(0., uLampR[i], q);
    l += max(dot(n, d) * .72 + .28, 0.) * f * 1.75;
  }
  vec2 g = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / uCell;
  float r = length(fract(g) - .5) * 1.42;
  float t = clamp((l - .34) / .52, 0., 1.);
  float edge = .9 / uCell;
  float lit = t <= 0. ? 0. : (t >= 1. ? 1. : smoothstep(-edge, edge, r - sqrt(1. - t) * 1.02));
  lit = mix(lit, 1., uFlat);
  vec3 c = mix(shade, base, lit);
  float fr = 1. - abs(dot(n, v));
  c = mix(c, uRimC, step(.62, fr) * step(.15, dot(n, uMoon)) * uRim);
  vec3 h = normalize(normalize(uLamp[0] - vW) + v);
  c = mix(c, vec3(.96, .93, .87), step(.965, pow(max(dot(n, h), 0.), 2.)) * uShine);
  if (uUv > .001) {
    float lum = dot(c, vec3(.35, .5, .15));
    float torch = 1. - smoothstep(uTorch.z * .55, uTorch.z, length(gl_FragCoord.xy - uTorch.xy));
    float tl = step(r, torch * 1.25);
    vec3 dark = mix(vec3(.018, .01, .05), vec3(.10, .055, .30), lum);
    vec3 glow = mix(vec3(.07, .03, .24), vec3(.45, .30, 1.), lum);
    c = mix(c, mix(dark, glow, tl), uUv);
  }
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

const LINE_VERT = /* glsl */`
attribute vec3 aSoft; uniform vec2 uRes; uniform float uLine, uW;
void main(){
  vec4 p = vec4(position, 1.0); vec3 n = aSoft;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 c = projectionMatrix * modelViewMatrix * p;
  vec2 d = (projectionMatrix * vec4(normalize(mat3(modelViewMatrix) * n), 0.)).xy;
  float k = length(d); d = k > .0001 ? d / k : vec2(0.);
  float near = clamp(7.5 / c.w, .55, 2.2);
  c.xy += d * uLine * uW * near * 2. / uRes * c.w;
  gl_Position = c;
}`;
const LINE_FRAG = /* glsl */`
uniform vec3 uBase; uniform float uUv;
void main(){ gl_FragColor = vec4(mix(uBase, vec3(.012, .006, .035), uUv), 1.); 
  #include <colorspace_fragment>
}`;

const col = (c) => new THREE.Color(c);

/* ink(base, shade, options): one printed surface.
   lit: lifts it out of shadow (0 to 1). flat: ignores light. rim: moonlit edge. shine: hard highlight.
   map: a canvas texture from draw(), whose alpha cuts the shape out. */
export function ink(base, shade = INK, { lit = 0, flat = 0, rim = 0, rimColor = RED, shine = 0, alpha = 1, map = null, side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side,
    uniforms: {
      ...shared,
      uBase: { value: col(base) }, uShade: { value: map ? col(shade === INK ? '#5a2a2a' : shade) : col(shade) }, uRimC: { value: col(rimColor) },
      uLit: { value: lit }, uFlat: { value: flat }, uRim: { value: rim }, uShine: { value: shine }, uAlpha: { value: alpha },
      uHasMap: { value: map ? 1 : 0 }, uMap: { value: map },
    },
  });
}

const lines = new Map();
export function line(color = INK, w = 1) {
  const key = `${color}${w}`;
  if (!lines.has(key)) lines.set(key, new THREE.ShaderMaterial({
    vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, side: THREE.BackSide,
    uniforms: { ...shared, uBase: { value: col(color) }, uW: { value: w } },
  }));
  return lines.get(key);
}

/* Hard corners have split normals, which would tear the ink line open. Average them by position. */
export function soften(geo) {
  if (geo.attributes.aSoft) return geo;
  const p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
    keys.push(k);
    const s = sum.get(k) || sum.set(k, new THREE.Vector3()).get(k);
    s.x += n.getX(i); s.y += n.getY(i); s.z += n.getZ(i);
  }
  const out = new Float32Array(p.count * 3);
  keys.forEach((k, i) => { const s = sum.get(k); const l = s.length() || 1; out.set([s.x / l, s.y / l, s.z / l], i * 3); });
  geo.setAttribute('aSoft', new THREE.BufferAttribute(out, 3));
  return geo;
}

/* ── Shapes ── */
export const box = (w, h, d, r = 0.02) => (r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d));
export const cyl = (top, bottom, h, seg = 24, open = false) => new THREE.CylinderGeometry(top, bottom, h, seg, 1, open);
export const ball = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
export const ring = (r, tube, seg = 28, arc = Math.PI * 2) => new THREE.TorusGeometry(r, tube, 8, seg, arc);
export const plane = (w, h) => new THREE.PlaneGeometry(w, h);
export const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const pipe = (pts, r = 0.02, seg = 24, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, 7, closed);
export function slab(points, depth = 0.05, bevel = 0) {
  const s = points instanceof THREE.Shape ? points : new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 });
}

/* put(parent, geometry, material, position, rotation, lineWidth): adds a mesh and its ink line.
   lineWidth 0 leaves the line off. Returns the mesh; the line is its child, so it moves with it. */
export function put(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], w = 1, lineColor = INK) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(...rot);
  if (w > 0) { soften(geo); const o = new THREE.Mesh(geo, line(lineColor, w)); o.userData.line = true; m.add(o); }
  parent.add(m);
  return m;
}

/* Merge everything in a group that never moves on its own into one mesh per material. */
export function bake(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), sets = new Map(), old = [];
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));
    if (o.userData.line) {
      const nm = new THREE.Matrix3().getNormalMatrix(inv.clone().multiply(o.matrixWorld)), a = g.attributes.aSoft, v = new THREE.Vector3();
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix3(nm).normalize(); a.setXYZ(i, v.x, v.y, v.z); }
    }
    Object.keys(g.attributes).forEach((k) => { if (!['position', 'normal', 'uv', ...(o.userData.line ? ['aSoft'] : [])].includes(k)) g.deleteAttribute(k); });
    (sets.get(o.material) || sets.set(o.material, { list: [], line: o.userData.line }).get(o.material)).list.push(g);
    old.push(o);
  });
  old.forEach((o) => o.removeFromParent());
  sets.forEach(({ list, line: isLine }, mat) => {
    const m = new THREE.Mesh(mergeGeometries(list), mat); m.userData.line = isLine; group.add(m);
  });
  return group;
}

/* ── Drawing ── fonts() returns the site's real font families for canvas text. */
export function fonts() {
  const s = getComputedStyle(document.querySelector('.site') || document.body);
  const f = (v, d) => s.getPropertyValue(v).trim() || d;
  return { display: f('--font-display', 'Impact'), sans: f('--font-sans', 'sans-serif'), mono: f('--font-plex', 'monospace') };
}
export function draw(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); paint(x, w, h, fonts());
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repaint = (p) => { p(x, w, h, fonts()); t.needsUpdate = true; };
  return t;
}
/* A flat printed sign, sticker, poster or screen. flat: 1 ignores light (screens). */
export function sign(parent, w, h, texture, pos, rot, { flat = 0, lit = 0.25, line: lw = 0, shade } = {}) {
  return put(parent, plane(w, h), ink('#fff', shade, { map: texture, flat, lit, side: THREE.DoubleSide }), pos, rot, lw);
}

/* Contact shadow: a solid ink blob that breaks into dots at its rim. Lies on the floor by default. */
const shadowMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: shared,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `varying vec2 vU; uniform float uCell;
  void main(){ float d = 1. - length(vU - .5) * 2.; vec2 g = mat2(.7071,-.7071,.7071,.7071) * gl_FragCoord.xy / uCell;
    float r = length(fract(g) - .5) * 1.42; if (d <= 0. || r > smoothstep(0., .55, d) * 1.5) discard; gl_FragColor = vec4(.0025,.0022,.003,1.); 
    #include <colorspace_fragment>
  }`,
});
export function shadow(parent, w, d, pos, rot = [-Math.PI / 2, 0, 0]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadowMat);
  m.position.set(...pos); m.rotation.set(...rot); m.renderOrder = 1; m.userData.keep = true; parent.add(m);
  return m;
}

/* ── Motion ── */
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* tweens(): run(seconds, fn(0..1), done). Call tick(dt) from update. */
export function tweens() {
  let list = [];
  return {
    run(s, fn, done) { const t = { e: 0, s, fn, done }; list.push(t); return () => { list = list.filter((x) => x !== t); }; },
    tick(dt) { [...list].forEach((t) => { t.e += dt; const k = clamp(t.e / t.s); t.fn(k); if (k >= 1) { list = list.filter((x) => x !== t); t.done?.(); } }); },
    get busy() { return list.length > 0; },
  };
}
export { THREE };
