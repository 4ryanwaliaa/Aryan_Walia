/* Aryan at his desk, back to the visitor. He works on the big monitor (a scan on the left, four cameras on the
   right), notices whoever comes in, and answers when he is clicked. He also plays the short scenes that lead
   into the laptop, the heavy bag and the skateboard: see scene() and go() in flat/engine.js. */
import { click, noise, thud, tone } from '../sound';
import figure, { POSE, mix } from '../figure';
import glove from '../glove';
import { THREE, INK, BONE, RED, ACID, ink, put, box, cyl, ball, slab, sign, draw, bake, shadow, seeded, damp, clamp, ease } from '../kit';

const SEAT = [-1.8, 0, 1.36], DESK = 0.795, GLOVES = [-1.36, DESK + 0.075, 0.86];
const SCREEN = { w: 0.98, h: 0.56, at: [-1.8, 1.37, 0.36] };
const V = (a) => new THREE.Vector3(...a);

/* ── The monitor ── */
const W = 1176, H = 672, CAMS = ['GATE', 'STAIRS', 'DOOR', 'ROOF'];
const WORK = ['scope loaded', 'mapping pages', 'GET /login 200', 'GET /orders/41 200', 'GET /orders/42 200', 'other user, same data', 'possible IDOR', 'saving evidence', 'checking headers', 'CSP missing', 'retest in 3', 'retest in 2', 'retest in 1', 'confirmed'];
const time = () => new Date(Date.now() + 19800000).toISOString().slice(11, 19);
function person(c, x, y, s) { // a visitor, seen on camera
  c.beginPath(); c.arc(x, y - 60 * s, 13 * s, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - 20 * s, y - 42 * s); c.quadraticCurveTo(x, y - 54 * s, x + 20 * s, y - 42 * s); c.lineTo(x + 15 * s, y); c.lineTo(x - 15 * s, y); c.fill();
}
const FEEDS = [
  (c, w, h, t, seen) => { // the gate, and whoever is standing at it
    c.fillStyle = '#5c1512'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = INK; [0.08, 0.86].forEach((x) => c.fillRect(w * x, h * 0.24, w * 0.07, h * 0.62));
    for (let i = 0; i < 7; i++) c.fillRect(w * (0.18 + i * 0.1), h * 0.36, 5, h * 0.44); c.fillRect(w * 0.12, h * 0.42, w * 0.78, 7); c.fillRect(w * 0.12, h * 0.7, w * 0.78, 7);
    if (seen) { c.fillStyle = BONE; person(c, w * 0.52, h * 0.94, 1.5); }
  },
  (c, w, h) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#7c1d18' : '#4b110f'; c.fillRect(w * (0.12 + i * 0.1), h * (0.86 - i * 0.1), w * (0.8 - i * 0.1), h * 0.11); } c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.1, h * 0.62); c.lineTo(w * 0.72, h * 0.08); c.stroke(); },
  (c, w, h) => { c.fillStyle = '#5c1512'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillStyle = INK; c.fillRect(w * 0.33, h * 0.14, w * 0.34, h * 0.7); c.fillStyle = '#a3281f'; c.fillRect(w * 0.36, h * 0.19, w * 0.28, h * 0.65); c.fillStyle = BONE; c.beginPath(); c.arc(w * 0.6, h * 0.52, 6, 0, 7); c.fill(); c.fillStyle = '#d9b48a'; c.fillRect(w * 0.38, h * 0.84, w * 0.24, h * 0.06); },
  (c, w, h, t) => { c.fillStyle = RED; c.beginPath(); c.arc(w * 0.68, h * 0.42, h * 0.24, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillRect(w * 0.14, h * 0.4, w * 0.2, h * 0.24); [0.16, 0.3].forEach((x) => c.fillRect(w * x, h * 0.6, 6, h * 0.14)); if (t % 6 < 3) { c.beginPath(); c.ellipse(w * (0.45 + (t % 3) * 0.05), h * 0.68, 13, 7, 0, 0, 7); c.arc(w * (0.45 + (t % 3) * 0.05) + 10, h * 0.63, 6, 0, 7); c.fill(); } },
];
const paint = (s) => (c, w, h, f) => {
  c.fillStyle = '#0c0d10'; c.fillRect(0, 0, w, h);
  const half = 440; c.fillStyle = BONE; c.fillRect(0, 0, half, 64); c.fillStyle = INK; c.font = `400 46px ${f.display}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('BUG HUNT', 22, 50);
  c.font = `600 27px ${f.mono}`; for (let i = 0; i < 13; i++) { const text = WORK[(s.line + i) % WORK.length], hot = /IDOR|missing|confirmed/.test(text); c.fillStyle = hot ? ACID : i === 12 ? BONE : '#a9a39a'; c.fillText(`${hot ? '!' : '>'} ${text}`, 20, 112 + i * 43); }
  const cw = (w - half - 30) / 2, ch = (h - 30) / 2;
  CAMS.forEach((name, i) => {
    const x = half + 10 + (i % 2) * (cw + 10), y = 10 + Math.floor(i / 2) * (ch + 10), hot = s.hot === i;
    c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip(); c.translate(x, y); c.fillStyle = '#8f231b'; c.fillRect(0, 0, cw, ch); FEEDS[i](c, cw, ch, s.t, s.seen);
    c.fillStyle = 'rgba(10,11,13,.24)'; for (let k = 0; k < ch; k += 7) c.fillRect(0, k, cw, 2.5);
    c.fillStyle = hot ? ACID : INK; c.fillRect(0, 0, cw, 46); c.fillStyle = hot ? INK : BONE; c.font = `700 29px ${f.sans}`; c.fillText(name, 14, 34); c.textAlign = 'right'; c.font = `600 23px ${f.mono}`; c.fillText(time(), cw - 12, 33); c.textAlign = 'left';
    if (hot) { c.strokeStyle = ACID; c.lineWidth = 16; c.strokeRect(0, 0, cw, ch); }
    c.restore();
  });
};

/* What he says when clicked. A new one each time. */
const BUSY = ['Hey, don\u2019t disturb me. I\u2019m finding bugs.', 'Give me a minute. I\u2019m on a bug bounty.', 'Still working. The fridge is open if you\u2019re hungry.', 'You again? Okay, what do you need?'];

/* What he says over his shoulder when somebody walks away from a thing. Once each. */
const BYE = {
  laptop: 'Huh, leaving already? Okay, never mind.', bag: 'Good rounds. Gloves back on the desk.', board: 'Not bad. Next time, a tre flip.', phone: 'Thank you. That alarm was loud.',
  cans: 'Took me years, that shelf.', fridge: 'Did you take a Monster? I heard the door.', stove: 'Smells good from here.', globe: 'Nice. Okay, back to bugs.',
};

export default function me(api) {
  const group = new THREE.Group(), desk = new THREE.Group(), chair = new THREE.Group(), spin = new THREE.Group(); group.add(desk, chair);
  const black = ink('#1b1c20', INK, { rim: 0.6 }), dark = ink('#26272c', INK, { rim: 0.9 }), red = ink(RED, '#7c1511'), steel = ink('#d8d2c6', '#6a4a46', { shine: 1 });

  // Monitor on a foot, keyboard and mouse.
  const [mx, my, mz] = SCREEN.at;
  put(desk, box(SCREEN.w + 0.035, SCREEN.h + 0.04, 0.03, 0.01), black, [mx, my, mz - 0.017], [0, 0, 0], 1.3);
  put(desk, box(0.07, 0.42, 0.03, 0.006), dark, [mx, DESK + 0.2, mz - 0.06]); put(desk, box(0.36, 0.018, 0.22, 0.008), dark, [mx, DESK + 0.009, mz - 0.03]);
  put(desk, box(0.47, 0.022, 0.15, 0.007), black, [SEAT[0], DESK + 0.014, 0.87]);
  const cap = box(0.026, 0.009, 0.026, 0), light = ink('#55565e', INK); for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) put(desk, cap, (r + k) % 11 === 3 ? red : light, [SEAT[0] - 0.202 + k * 0.031, DESK + 0.029, 0.822 + r * 0.032], [0, 0, 0], 0);
  bake(desk); shadow(group, 0.62, 0.36, [mx, DESK + 0.002, mz]);
  const s = { t: 0, line: 0, hot: -1, seen: true }, picture = draw(W, H, paint(s)), screen = sign(group, SCREEN.w, SCREEN.h, picture, [mx, my, mz], [0, 0, 0], { flat: 1 });

  // His chair: low back, so the hoodie shows.
  chair.position.set(SEAT[0], 0, SEAT[2] + 0.03); chair.add(spin);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; put(spin, box(0.27, 0.035, 0.05, 0.01), black, [Math.cos(a) * 0.14, 0.085, Math.sin(a) * 0.14], [0, -a, 0]); put(spin, ball(0.035, 12, 8), black, [Math.cos(a) * 0.27, 0.036, Math.sin(a) * 0.27]); }
  put(spin, cyl(0.03, 0.03, 0.3), steel, [0, 0.26, 0]); put(spin, box(0.5, 0.09, 0.47, 0.04), red, [0, 0.445, 0], [0, 0, 0], 1.2);
  const back = new THREE.Shape([[-0.17, 0], [-0.235, 0.13], [-0.225, 0.2], [-0.17, 0.25], [0.17, 0.25], [0.225, 0.2], [0.235, 0.13], [0.17, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  put(spin, slab(back, 0.05, 0.015), dark, [0, 0.5, 0.215], [0.1, 0, 0], 1.3); put(spin, box(0.05, 0.3, 0.03, 0.008), black, [0, 0.47, 0.27], [0.1, 0, 0]);
  [-0.11, 0.11].forEach((x) => put(spin, box(0.05, 0.2, 0.012, 0), red, [x, 0.63, 0.297], [0.1, 0, 0], 0));
  bake(spin); shadow(group, 1.15, 0.95, [SEAT[0], 0.005, SEAT[2] + 0.05]);

  const him = figure(group), feet = shadow(group, 0.7, 0.5, [0, 0.02, 0]); feet.visible = false;
  const home = { ...POSE.sit, at: [...SEAT] };

  // The gloves on the desk, and the pair in the air.
  const pair = [-1, 1].map((k) => { const g = glove(k, false); g.scale.setScalar(0.62); group.add(g); return g; });
  const rest = pair.map((g, i) => ({ p: V([GLOVES[0] + i * 0.13 - 0.04, GLOVES[1], GLOVES[2] + (i ? 0.07 : -0.05)]), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, i ? 0.5 : -0.25, i ? 0.25 : -0.12)) }));
  const lay = () => pair.forEach((g, i) => { g.visible = true; g.position.copy(rest[i].p); g.quaternion.copy(rest[i].q); g.scale.setScalar(0.62); }); lay();

  const ghost = new THREE.MeshBasicMaterial({ visible: false });
  const body = new THREE.Mesh(box(0.72, 1.3, 0.62, 0), ghost); body.position.set(SEAT[0], 0.75, SEAT[2] + 0.05); group.add(body);
  const grab = new THREE.Mesh(box(0.4, 0.26, 0.42, 0), ghost); grab.position.set(...GLOVES); grab.userData.go = 'bag'; group.add(grab);

  /* ── Scenes ── a list of [seconds, step(0..1), sound or event at the start]. */
  let script = null, posing = false; const played = new Set();
  const run = (steps, done) => { script = { steps, i: 0, t: 0, done, fresh: true }; };
  const halt = () => { script = null; posing = false; him.pose(home); feet.visible = false; chair.position.x = SEAT[0]; spin.rotation.y = 0; };
  function play(dt) {
    if (!script) return; const now = script; let [time_, step, start] = now.steps[now.i];
    if (now.fresh) { now.fresh = false; start?.(); if (script !== now) return; }
    now.t += dt; step?.(clamp(now.t / time_)); if (script !== now) return;
    if (now.t >= time_) { now.t -= time_; now.i++; now.fresh = true; if (now.i >= now.steps.length) { script = null; now.done?.(); } }
  }
  const between = (a, b) => (k) => him.pose(mix(a, b, ease(k)));
  const say = (text, more) => api.say({ text, ...more });

  /* Laptop: he leans over, pushes it across and goes back to his own screen. */
  function lend(done) {
    const over = { ...home, twist: 0.42, lean: -0.2, roll: 0.14, head: [-0.04, 0.42, 0.06], left: [-0.62, 0.9, -0.55] }; posing = true;
    run([[0.45, between(home, over), () => say('I had a bug report open on that one.')], [1.35, () => him.pose(over)], [0.2, () => him.pose(over), () => { click(); }],
      [0.5, between(over, home), () => say('Take it. My projects are on there.')], [1.25, () => { posing = false; }]], done);
  }

  /* Bag: picks the gloves up, throws them back over his shoulder without looking, and you catch them. */
  const from = new THREE.Vector3(), to = new THREE.Vector3(), grip = new THREE.Vector3(), q = new THREE.Quaternion(), held = [0, 0];
  function toss(done) {
    const low = { ...home, right: [0.42, 0.9, -0.46], twist: -0.16, lean: -0.16 }, up = { ...home, right: [0.36, 1.32, 0.02], twist: -0.3, lean: 0.02 }, out = { ...home, right: [0.3, 1.52, 0.4], twist: -0.42, lean: 0.12, head: [0.06, -0.1, 0] }; posing = true;
    const carry = () => { him.hand(1, grip); pair.forEach((g, i) => { g.position.copy(grip); g.position.x += i * 0.07 - 0.03; g.position.y -= 0.07; }); };
    const fly = (k) => {
      const cam = api.camera, tall = cam.aspect < 0.8;
      pair.forEach((g, i) => {
        const e = clamp((k - i * 0.1) / 0.9); to.set((i ? 1 : -1) * (tall ? 0.2 : 0.4), -0.33, -0.95).applyMatrix4(cam.matrixWorld);
        g.position.lerpVectors(held[i] || from, to, e); g.position.y += Math.sin(e * Math.PI) * 0.62; g.scale.setScalar(0.62 + 0.38 * e);
        q.copy(cam.quaternion); g.quaternion.slerpQuaternions(rest[i].q, q, e); g.rotateX((1 - e) * (i ? 9 : -7.5)); g.rotateZ((1 - e) * 2.4);
      });
    };
    run([[0.4, between(home, low), () => say('Catch.')], [0.34, (k) => { him.pose(mix(low, up, ease(k))); carry(); }, () => { click(); noise({ time: 0.12, gain: 0.07, from: 700 }); }],
      [0.16, (k) => { him.pose(mix(up, out, k * k)); carry(); }], [0.72, (k) => { him.pose(mix(out, home, ease(clamp((k - 0.35) / 0.65)))); fly(k); }, () => { held[0] = pair[0].position.clone(); held[1] = pair[1].position.clone(); noise({ time: 0.5, gain: 0.08, pass: 'bandpass', from: 500, to: 1500, attack: 0.15 }); }],
      [0.05, () => {}, () => { thud(0.8); click(); posing = false; api.send('bag', 'caught'); }]], done);
  }

  /* Skateboard: up, a hop onto the board, one kickflip, and back to work. The board does its own physics. */
  function skate(done) {
    posing = true; const here = SEAT, stand = { ...POSE.stand, at: [here[0] - 0.05, 0, here[2] + 0.2] }, load = { ...stand, hip: [0, 0.7, 0.05], lean: -0.42, left: [-0.34, 0.75, 0.22], right: [0.34, 0.75, 0.22] };
    const deck = (extra = {}) => {
      const b = api.send('board', 'state'), air = b.stage === 'air' ? Math.sin(clamp(b.k) * Math.PI) : 0, bend = b.stage === 'wind' ? 0.17 : b.stage === 'snap' ? 0.05 : 0.03 + 0.12 * air;
      const cx = b.at[0], cz = b.at[2], floor = Math.max(b.at[1] - (b.stage === 'air' ? 0 : 0.0), 0.02) + 0.03, lift = air * 0.24, spread = 0.2 + air * 0.02, y = floor + lift + 0.045;
      return { ...POSE.stand, at: [cx, 0, cz + 0.02], yaw: b.yaw, hip: [0, y + 0.8 - bend - air * 0.14, 0.04], lean: -0.16 - bend * 0.9, twist: -0.2, head: [0.08, 0.1, 0], left: [-0.46 - air * 0.1, y + 0.82 + air * 0.26, -0.08], right: [0.48 + air * 0.1, y + 0.86 + air * 0.24, -0.1], footL: [-spread, y + (b.stage === 'air' && b.k < 0.35 ? -0.04 : 0), 0.01], footR: [spread, y + 0.03 * air, -0.01], ...extra };
    };
    const hop = (a, b, high) => (k) => { const p = mix(a, b(), k), up = Math.sin(k * Math.PI); p.at[1] += up * high; p.footL[1] += up * 0.1; p.footR[1] += up * 0.12; p.left[1] += up * 0.3; p.right[1] += up * 0.3; p.lean -= up * 0.1; him.pose(p); };
    let last = null; const riding = () => { last = deck(); him.pose(last); };
    const push = (k) => { chair.position.x = SEAT[0] + 0.42 * k; spin.rotation.y = -0.7 * k; };
    run([[0.5, (k) => { him.pose(mix(home, stand, ease(k))); push(ease(k)); }, () => { say('Watch this first.'); feet.visible = true; api.send('board', 'ready'); }],
      [0.22, between(stand, load)], [0.42, (k) => { hop(load, deck, 0.3)(k); }, () => noise({ time: 0.2, gain: 0.05, pass: 'bandpass', from: 500, to: 1200 })],
      [0.5, riding, () => { api.send('board', 'stomp'); thud(0.5); }], [1.75, riding, () => { say('Kickflip.'); api.send('board', 'demo'); }],
      [0.55, (k) => { riding(); him.pose({ ...last, right: [0.34 + 0.08 * k, last.hip[1] + 0.95 * ease(Math.min(1, k * 1.6)), -0.05] }); }],
      [0.46, (k) => { hop(last, () => load, 0.26)(k); }], [0.16, between(load, stand), () => thud(0.35)],
      [0.5, (k) => { him.pose(mix(stand, home, ease(k))); push(1 - ease(k)); }, () => say('Now you try.')], [0.9, () => { posing = false; feet.visible = false; }]], done);
  }

  const SCENES = {
    laptop: { play: lend, view: { pos: [-1.95, 1.75, 4.5], look: [-2.3, 1.08, 0.6], fov: 34, portrait: { pos: [-2.35, 1.95, 6.3], look: [-2.4, 1.05, 0.6], fov: 38 } } },
    bag: { play: toss, view: { pos: [-1.05, 1.72, 4.7], look: [-1.55, 1.2, 0.9], fov: 38, portrait: { pos: [-1.5, 1.8, 5.2], look: [-1.7, 1.2, 0.9], fov: 38 } } },
    board: { play: skate, time: 0.7, view: { pos: [-2.2, 1.42, 6.3], look: [-2.38, 0.94, 1.7], fov: 37, portrait: { pos: [-2.4, 1.6, 7.7], look: [-2.42, 1.0, 1.7], fov: 39 } } },
  };

  /* ── Talking ── */
  let asked = 0, quiet = 0, met = false, nod = 0, near = null, bye = null; const told = new Set();
  const leave = () => { say('Okay. Pull the door shut behind you.', { hold: 1.7, then: () => { if (api.focus === 'me') api.go(null); } }); };
  const choices = () => [['What are you looking for?', why], ['Throw me the gloves', () => api.go('bag', { again: true })], ['Show me a kickflip', () => api.go('board', { again: true })], ['Can I use the laptop?', () => api.go('laptop', { again: true })], ['Okay, never mind', leave]];
  const why = () => say('A page that shows you someone else\u2019s order when you change one number in the address. You\u2019d be surprised how many do.', { replies: choices().slice(1) });
  const greet = () => { nod = 1; s.hot = 0; repaint(); say('Hey. I saw you coming up.', { replies: [['How? You didn\u2019t even turn around', () => { say('Gate camera, the green one on my screen. Look around, everything in here opens.', { hold: 7, replies: [['Turn off the lights', () => api.emit('lights-out')], ['I\u2019ll look around', () => { s.hot = -1; repaint(); say(null); }]] }); }]], hold: 14 }); };

  const repaint = () => picture.repaint(paint(s));
  let tick = 0; const dice = seeded(3);
  him.pose(home);
  return {
    id: 'me', label: 'Me', group, hit: [body, grab],
    anchor: new THREE.Vector3(SEAT[0] + 0.62, 0.86, SEAT[2]),
    view: { pos: [-1.42, 1.62, 3.75], look: [-1.8, 1.17, 0.6], fov: 34, card: 'none', portrait: { pos: [-1.8, 1.7, 4.6], look: [-1.8, 1.0, 0.6], fov: 34 } },
    get mouth() { return him.mouth; },
    /* The scene that leads into an object: once per visit, or again when somebody asks him for it. */
    scene(id, { again = false } = {}) {
      const one = SCENES[id]; if (!one || api.still || (played.has(id) && !again)) return null; played.add(id);
      return { view: one.view, time: one.time, play: (done) => one.play(() => { say(null); done(); }), stop: (on) => { halt(); say(null); lay(); if (id === 'bag' && on) api.send('bag', 'caught'); if (id === 'board' && !on) api.object('board').onLeave(); } };
    },
    action(name, d) { if (name === 'hello' && !met) { met = true; greet(); } else if (name === 'seen') { s.hot = d; repaint(); } return undefined; },
    onEnter() { met = true; s.hot = -1; say(BUSY[asked++ % BUSY.length], { replies: choices() }); },
    onLeave() { say(null); },
    onHover(on) { if (on) nod = 1; },
    update(dt, t) {
      play(dt);
      // Somebody opened something else: he stops talking. Somebody walked away from it: he has a word about that.
      if (api.focus !== near) { if (api.focus && api.focus !== 'me') { say(null); bye = null; } else if (near && near !== 'me' && !api.focus && met && !told.has(near)) bye = { id: near, t: 0.75 }; near = api.focus; }
      if (bye && (api.cue || api.uv)) bye = null;
      if (bye && (bye.t -= dt) <= 0) { told.add(bye.id); say(BYE[bye.id], { hold: 3 }); bye = null; nod = 1; }
      const away = api.focus === 'bag' || (api.cue === null && api.focus === 'bag'); if (!script) pair.forEach((g) => { g.visible = !away; }); if (!script && !away && pair[0].scale.x > 0.7) lay();
      if (!posing) {
        nod = damp(nod, 0, 1.6, dt); quiet += dt; const still = api.still ? 0 : 1, beat = Math.sin(t * 6.6) * 0.022 * still;
        const type = (k) => Math.max(0, Math.sin(t * (13 + k * 2.3) + k * 2)) * 0.016 * (Math.sin(t * 0.7 + k) > -0.35 ? 1 : 0) * still;
        him.pose({ ...home, hip: [0, home.hip[1], 0], lean: -0.1 + Math.sin(t * 1.4) * 0.006 * still, twist: Math.sin(t * 0.45) * 0.03 * still, head: [-0.05 + beat - nod * 0.1 * Math.sin(nod * 9), Math.sin(t * 0.38) * 0.14 * still, 0],
          left: [-0.13 + Math.sin(t * 3.1) * 0.012 * still, 0.868 + type(0), -0.47], right: [0.13 + Math.sin(t * 2.7) * 0.014 * still, 0.868 + type(1), -0.47] });
      } else { const at = him.now.at; feet.position.set(at[0], 0.021, at[2]); feet.scale.setScalar(clamp(1 - at[1] * 0.8, 0.4, 1)); }
      // A new line of work about once a second, and only while his screen can be seen.
      tick += dt; if (tick > 1.1 && !api.still && (!api.focus || api.focus === 'me' || api.focus === 'laptop')) { tick = dice() * 0.3; s.t++; s.line++; repaint(); }
    },
    dispose() { picture.dispose(); },
  };
}
