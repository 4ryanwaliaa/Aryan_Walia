/* Runs the flat: renderer, camera, pointer, and the list of objects. No React in here.
   Objects live in flat/objects/*.js and follow the contract in flat/README.md. */
import { THREE, shared, damp, clamp, ease } from './kit';
import createRoom from './room';

const V = (a) => new THREE.Vector3(...a);

export default function createFlat(canvas, { makers = [], onFrame, onEvent, still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor('#0a0b0d');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.05, 60);
  const room = createRoom(); scene.add(room.group);
  const listeners = new Set();
  const api = {
    still, camera,
    emit: (type, data) => { onEvent?.(type, data); listeners.forEach((f) => f(type, data)); },
    on: (f) => { listeners.add(f); return () => listeners.delete(f); },
    get focus() { return focus; }, get uv() { return uvOn; },
    wake: () => { asleep = 0; },
    go: (id, options) => go(id, options),
    send: (id, name, data) => byId.get(id)?.action?.(name, data),
    object: (id) => byId.get(id),
    /* A line in a speech bubble. replies: [[text, function], ...]. null clears it. */
    say: (line) => api.emit('say', line),
    get cue() { return cue?.id || null; },
  };
  const objects = [], byId = new Map();
  makers.forEach((make) => {
    let o = null;
    // One broken object must never take the room down with it.
    try { o = make(api); } catch (e) { console.warn('Flat: an object failed to build', e); }
    if (!o) return; scene.add(o.group); objects.push(o); byId.set(o.id, o);
  });

  let cue = null; // the short scene that plays before an object opens
  let w = 1, h = 1, focus = null, uvOn = false, paused = false, raf = 0, last = 0, asleep = 0, clock = 0, hover = null, frames = 0;
  const pointer = new THREE.Vector2(0, 0), look = new THREE.Vector2(0, 0), slide = { x: 0, to: 0 };
  const torch = new THREE.Vector2(0, 0), ray = new THREE.Raycaster();
  const pos = new THREE.Vector3(), aim = new THREE.Vector3(), from = { pos: new THREE.Vector3(), aim: new THREE.Vector3(), fov: 34 }, to = { pos: new THREE.Vector3(), aim: new THREE.Vector3(), fov: 34 };
  let fly = 1, flySpeed = 1, fov = 34;
  const shift = { x: 0, y: 0 };
  const tall = () => w / h < 0.8;

  /* The whole flat fits a wide screen. A phone sees about half of it and slides along. */
  function home(out) {
    const a = w / h;
    if (tall()) { out.pos.set(-2.42 + slide.x, 2.7, 13.6); out.aim.set(-2.42 + slide.x, 2.0, 0); out.fov = 41; }
    else {
      const dist = clamp(11.1 * (1.6 / a), 9.8, 14.5);
      out.pos.set(0, 2.45, dist); out.aim.set(0, 2.02, 0); out.fov = 34;
    }
    return out;
  }
  function target(out) {
    if (!focus && !cue) return home(out);
    const v = cue ? cue.view : byId.get(focus)?.view || {}, k = tall() && v.portrait ? { ...v, ...v.portrait } : v;
    out.pos.copy(V(k.pos)); out.aim.copy(V(k.look)); out.fov = k.fov || 34;
    return out;
  }
  const depart = (time) => { from.pos.copy(pos); from.aim.copy(aim); from.fov = fov; fly = still ? 1 : 0; flySpeed = 1 / time; asleep = 0; };
  function open(id) {
    depart(1.15); focus = id && byId.has(id) ? id : null;
    byId.get(focus)?.onEnter?.(); if (quality < 1) resize(); // photos and app screens are always drawn sharp
    api.emit('focus', focus);
  }
  /* Before an object opens, Aryan may play a short scene for it (flat/objects/me.js). The object itself is only
     entered when the scene is over. skip() jumps to the end, go(null) walks away from it,
     and { straight: true } goes without a scene. */
  function go(id, options) {
    if (cue) { const c = cue; cue = null; c.stop(id === c.id); api.emit('cue', null); if (id === c.id) { open(id); return; } }
    else if (id === focus) return;
    if (byId.get(id)?.passive) return;
    if (focus) { const was = focus; focus = null; byId.get(was)?.onLeave?.(); api.emit('focus', null); }
    const scene = id && !options?.straight && byId.has(id) ? byId.get('me')?.scene?.(id, options) : null;
    if (!scene) { open(id); return; }
    depart(scene.time || 0.9); cue = { id, ...scene }; api.emit('cue', id);
    scene.play(() => { if (cue?.id === id) { cue = null; api.emit('cue', null); open(id); } });
  }
  const skip = () => { if (cue) go(cue.id); };
  /* Slow graphics chip: draw fewer pixels rather than fewer frames. Checked once a second. The first seconds
     do not count, because loading always stutters, and sharpness comes back once there is room for it. */
  let quality = 1, slow = 0, quick = 0, tally = 0, since = 0, dropped = 0;
  function pace(raw) {
    tally += 1; since += raw;
    if (since < 1) return;
    const fps = tally / since; tally = 0; since = 0;
    if (clock < 6) return;
    slow = fps < 38 ? slow + 1 : 0; quick = fps > 55 ? quick + 1 : 0;
    if (slow >= 3 && quality > 0.72) { quality = Math.max(0.72, quality - 0.14); slow = 0; dropped++; resize(); }
    else if (quick >= 5 && quality < 1 && dropped < 4) { quality = Math.min(1, quality + 0.14); quick = 0; resize(); }
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, w < 800 ? 2 : 1.5) * (byId.get(focus)?.sharp ? 1 : quality);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    shared.uRes.value.set(w * dpr, h * dpr); shared.uCell.value = clamp(h / 150, 4.6, 7) * dpr; shared.uLine.value = clamp(h / 480, 1.15, 2.2) * dpr;
    camera.aspect = w / h; asleep = 0;
  }
  function pick(x, y) {
    ray.setFromCamera(new THREE.Vector2((x / w) * 2 - 1, -(y / h) * 2 + 1), camera);
    let best = null;
    objects.forEach((o) => (o.hit || []).forEach((m) => { const i = ray.intersectObject(m, true)[0]; if (i && (!best || i.distance < best.distance)) best = { ...i, id: o.id }; }));
    return best;
  }

  const point = new THREE.Vector3();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = now;
    if (paused) return;
    if (raw < 0.5 && !document.hidden) pace(raw);
    clock += dt; shared.uTime.value = clock;
    slide.x = damp(slide.x, slide.to, 9, dt);
    look.x = damp(look.x, still ? 0 : pointer.x, 3.2, dt); look.y = damp(look.y, still ? 0 : pointer.y, 3.2, dt);
    fly = Math.min(1, fly + dt * flySpeed);
    target(to); const k = ease(fly);
    pos.lerpVectors(from.pos, to.pos, k); aim.lerpVectors(from.aim, to.aim, k); fov = from.fov + (to.fov - from.fov) * k;
    const sway = cue ? 0.1 : byId.get(focus)?.view.lock ? 0 : focus ? 0.12 : tall() ? 0.12 : 0.85;
    camera.position.set(pos.x + look.x * sway, pos.y + look.y * sway * 0.32, pos.z);
    // Make room for the card: beside the object on wide screens, under it on phones.
    const v = cue ? null : byId.get(focus)?.view, card = v && v.card !== 'none' ? (tall() ? [0, 0.23] : [v.card === 'left' ? -0.17 : 0.17, 0]) : [0, 0];
    shift.x = damp(shift.x, card[0], 5, dt); shift.y = damp(shift.y, card[1], 5, dt);
    camera.setViewOffset(w, h, shift.x * w, shift.y * h, w, h);
    camera.fov = fov; camera.lookAt(aim.x + look.x * sway * 0.18, aim.y, aim.z); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const dpr = renderer.getPixelRatio();
    shared.uUv.value = damp(shared.uUv.value, uvOn ? 1 : 0, 9, dt); if (shared.uUv.value < 0.002) shared.uUv.value = 0;
    shared.uTorch.value.set(torch.x * dpr, (h - torch.y) * dpr, Math.min(w, h) * (tall() ? 0.36 : 0.27) * dpr);
    objects.forEach((o) => o.update?.(dt, clock, { focused: focus === o.id, hovered: hover === o.id, uv: shared.uUv.value, look }));
    renderer.render(scene, camera); frames++;
    onFrame?.((v) => { point.copy(v).project(camera); return [(point.x * 0.5 + 0.5) * w, (-point.y * 0.5 + 0.5) * h, point.z < 1]; }, { fly, focus });
  }

  resize(); home(to); pos.copy(to.pos); aim.copy(to.aim); fov = to.fov; from.pos.copy(pos); from.aim.copy(aim); from.fov = fov; torch.set(w * 0.5, h * 0.55);
  const watch = new ResizeObserver(resize); watch.observe(canvas);
  raf = requestAnimationFrame(frame);
  return {
    api, objects, scene, camera, renderer, go, skip, pick,
    get quality() { return quality; }, get focus() { return focus; }, get cue() { return cue?.id || null; }, get frames() { return frames; },
    point(x, y) { pointer.set((x / w) * 2 - 1, -(y / h) * 2 + 1); torch.set(x, y); },
    slideBy(px) { if (tall() && !focus && !cue) slide.to = clamp(slide.to - (px / w) * 4.8, -0.3, 5.4); },
    slideTo(x) { if (tall() && !focus && !cue) slide.to = clamp(x + 2.42, -0.3, 5.4); },
    get slide() { return tall() ? slide.to : null; },
    hover(id) { if (id !== hover) { byId.get(hover)?.onHover?.(false); hover = id; byId.get(id)?.onHover?.(true); } },
    uv(on) { uvOn = on; api.emit('uv', on); },
    pause(on) { paused = on; },
    send(id, action, data) { return byId.get(id)?.action?.(action, data); },
    screen(id) { const o = byId.get(id); return o?.screen?.(camera, w, h); },
    dispose() {
      cancelAnimationFrame(raf); watch.disconnect(); objects.forEach((o) => o.dispose?.());
      scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material) { o.material.uniforms?.uMap?.value?.dispose?.(); o.material.dispose(); } });
      renderer.dispose();
    },
  };
}
