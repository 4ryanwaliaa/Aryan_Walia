import { useEffect, useRef } from 'react';
import styles from '../styles/Orbit.module.css';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
// Half the canvas height, in globe radii. Leaves room for the arcs above the limb.
const REACH = 1.2;
// Degrees between land dots.
const DOT_STEP = 1.95;
// Longest side of the backing store in pixels.
const MAX_SIDE = 1500;
const RED = '#ff3a2b';
const INK = '#090a0c';
const BONE = '#f1eadc';

// Hand-drawn silhouettes on an unwrapped sphere. A slightly ragged dot edge
// keeps the coastlines from looking like the outlines of the control polygons.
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
// What each skill group turns to: the longitude facing the reader and the routes between hubs.
// The page crops the right side of the globe, so the routes sit left of that longitude.
const GROUPS = [
  { facing: 70, routes: [[1,0],[5,9],[9,1],[0,6]] },
  { facing: 130, routes: [[0,7],[10,0],[7,6],[8,7]] },
  { facing: 290, routes: [[11,2],[3,2],[2,4],[3,4]] },
  { facing: 355, routes: [[2,1],[4,1],[2,4],[5,1]] },
];

function vector(lon, lat, radius = 1) {
  const flat = Math.cos(lat * DEG) * radius;
  return [Math.sin(lon * DEG) * flat, -Math.sin(lat * DEG) * radius, Math.cos(lon * DEG) * flat];
}

const sample = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

function makeGeometry(ctx) {
  const land = new Path2D();
  for (const shape of SHAPES) {
    land.moveTo(shape[0], shape[1]);
    for (let i = 2; i < shape.length; i += 2) land.lineTo(shape[i], shape[i + 1]);
    land.closePath();
  }
  const dots = [];
  // Vary the step per row to keep a uniform surface density at the poles.
  for (let lat = -83; lat < 85; lat += DOT_STEP) {
    const step = DOT_STEP / Math.cos(lat * DEG);
    for (let lon = -180; lon < 180; lon += step) {
      const x = lon + Math.sin(lat * 0.53 + lon * 0.6) * 1.5;
      const y = lat + Math.sin(lon * 0.85 - lat * 0.6) * 1.4;
      if (ctx.isPointInPath(land, x, y)) dots.push(...vector(lon, lat));
    }
  }
  const mesh = [];
  for (let lon = 0; lon < 180; lon += 20) mesh.push(sample(48, t => vector(lon, t * 360)));
  for (let lat = -60; lat <= 60; lat += 20) mesh.push(sample(48, t => vector(t * 360, lat)));

  // Interpolate directions along the great circle, then lift each path above
  // the globe. Keeping the paths in object space gives real limb occlusion.
  const groups = GROUPS.map(({ facing, routes }) => ({
    facing: facing * DEG,
    hubs: [...new Set(routes.flat())].map(i => vector(...HUBS[i])),
    arcs: routes.map(([a, b], i) => sample(44, t => {
      const from = vector(...HUBS[a]), to = vector(...HUBS[b]);
      const p = from.map((v, k) => v * (1 - t) + to[k] * t);
      const scale = (1 + (0.1 + (i % 3) * 0.05) * Math.sin(t * Math.PI)) / Math.hypot(...p);
      return p.map(v => v * scale);
    })),
  }));
  return { dots: new Float32Array(dots), mesh, groups };
}

/* One land dot, drawn once and stamped a couple of thousand times per frame. */
function makeStamp(size) {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = Math.max(2, Math.ceil(size));
  const ctx = stamp.getContext('2d');
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(stamp.width / 2, stamp.width / 2, stamp.width / 2, 0, TAU);
  ctx.fill();
  return stamp;
}

function frame(ctx, model, { r, right, unit, stamp }, time, longitude, tilt, group) {
  const cs = Math.cos(longitude), sn = Math.sin(longitude);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  // Reuse the projected coordinates instead of allocating a point object every time.
  let x, y, z;
  function project(p) {
    const depth = p[2] * cs + p[0] * sn;
    x = (p[0] * cs - p[2] * sn) * r;
    y = (p[1] * ct + depth * st) * r;
    z = depth * ct - p[1] * st;
  }
  // Add the visible stretches of a line to the current path.
  function trace(line, lifted) {
    let drawing = false;
    for (const p of line) {
      project(p);
      const shown = z > 0 || (lifted && x * x + y * y > r * r);
      if (shown) {
        if (drawing) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      drawing = shown;
    }
  }
  function disk(radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  x = y = 0;
  disk(r, RED);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3 * unit;
  ctx.beginPath();
  for (const line of model.mesh) trace(line);
  ctx.stroke();

  const size = r * DOT_STEP * DEG * 0.9;
  const { dots } = model;
  // Written out rather than calling project(): this loop is most of the frame.
  for (let i = 0; i < dots.length; i += 3) {
    const depth = dots[i + 2] * cs + dots[i] * sn;
    z = depth * ct - dots[i + 1] * st;
    if (z < 0.02) continue;
    x = (dots[i] * cs - dots[i + 2] * sn) * r;
    if (x > right) continue;
    y = (dots[i + 1] * ct + depth * st) * r;
    const s = size * (0.4 + 0.6 * z);
    ctx.drawImage(stamp, x - s / 2, y - s / 2, s, s);
  }

  ctx.lineJoin = ctx.lineCap = 'round';
  group.arcs.forEach((arc, index) => {
    ctx.beginPath();
    trace(arc, true);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9 * unit;
    ctx.stroke();
    ctx.strokeStyle = BONE;
    ctx.lineWidth = 3.5 * unit;
    ctx.stroke();
    const at = ((time * 0.2 + index * 0.371) % 1) * (arc.length - 1);
    const i = Math.floor(at);
    project(arc[i].map((v, k) => v + (arc[i + 1][k] - v) * (at - i)));
    if (z > 0 || x * x + y * y > r * r) {
      disk(10 * unit, INK);
      disk(6.5 * unit, BONE);
    }
  });
  for (const hub of group.hubs) {
    project(hub);
    if (z < 0.05) continue;
    disk(12 * unit, INK);
    disk(7.5 * unit, BONE);
  }
}

export default function Orbit({ active = 0 }) {
  const element = useRef(null);
  const select = useRef(null);

  useEffect(() => {
    const canvas = element.current;
    // The panels cover much of the globe, so the whole section steers it.
    const section = canvas.closest('section');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const model = makeGeometry(ctx);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let time = 0, last = 0, id = 0, visible = false, running = false;
    let selected = model.groups[0], facing = selected.facing, dx = 0, dy = 0, yaw = 0, pitch = 0;
    let stage = null;

    function draw(dt = 0) {
      const ease = running ? 1 - Math.exp(-dt * 4) : 1;
      // Turn the short way round.
      const turn = selected.facing - facing;
      facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * ease;
      yaw += (dx - yaw) * ease;
      pitch += (dy - pitch) * ease;
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.translate(canvas.height / 2, canvas.height / 2);
      const sway = Math.sin(time * 0.22) * 0.3;
      frame(ctx, model, stage, time, facing + sway + yaw, 0.28 + pitch, selected);
    }
    function animate(now) {
      if (now - last >= 1000 / 34) {
        const dt = last ? Math.min(.075, (now - last) / 1000) : 0;
        last = now;
        time += dt;
        draw(dt);
      }
      id = requestAnimationFrame(animate);
    }
    function sync() {
      if (!stage) return;
      running = !reduce.matches;
      cancelAnimationFrame(id);
      if (!running) dx = dy = 0;
      last = 0;
      if (!visible) return;
      draw();
      if (running && !document.hidden) id = requestAnimationFrame(animate);
    }
    function move(event) {
      if (!running) return;
      const rect = section.getBoundingClientRect();
      dx = ((event.clientX - rect.left) / rect.width - .5) * .6;
      dy = ((event.clientY - rect.top) / rect.height - .5) * .4;
    }
    function leave() { dx = dy = 0; }
    const size = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, MAX_SIDE / Math.max(width, height, 1));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const r = canvas.height / 2 / REACH;
      // Lines thin out on small globes, but less than the globe itself shrinks.
      const unit = ratio * Math.min(1, 0.45 + height / 2400);
      stage = { r, unit, right: canvas.width - canvas.height / 2 + r * 0.03, stamp: makeStamp(r * DOT_STEP * DEG) };
      sync();
    });
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    size.observe(canvas);
    view.observe(canvas);
    reduce.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    section.addEventListener('pointercancel', leave);
    select.current = value => {
      selected = model.groups[value];
      if (!running && visible) draw();
    };
    return () => {
      cancelAnimationFrame(id);
      select.current = null;
      view.disconnect();
      size.disconnect();
      reduce.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      section.removeEventListener('pointercancel', leave);
    };
  }, []);

  useEffect(() => { select.current?.(active); }, [active]);
  return <canvas ref={element} className={styles.orbit} aria-hidden="true" />;
}
