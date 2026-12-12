import { useEffect, useRef } from 'react';
import styles from '../styles/Orbit.module.css';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const R = 151;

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
  for (let lat = -83; lat < 85; lat += 1.56) {
    const step = 1.56 / Math.cos(lat * DEG);
    for (let lon = -180; lon < 180; lon += step) {
      const x = lon + Math.sin(lat * 0.53 + lon * 0.6) * 1.5;
      const y = lat + Math.sin(lon * 0.85 - lat * 0.6) * 1.4;
      if (ctx.isPointInPath(land, x, y)) dots.push(vector(lon, lat));
    }
  }
  const mesh = [];
  for (let lon = 0; lon < 180; lon += 15) {
    mesh.push(sample(88, t => vector(lon, t * 360)));
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    mesh.push(sample(88, t => vector(t * 360, lat)));
  }

  // Interpolate directions along the great circle, then lift each path above
  // the globe. Keeping the paths in object space gives real limb occlusion.
  const hubs = [[76,28],[13,48],[-72,41],[-116,36],[-51,-17],[24,-26],[103,4],[138,35],[147,-32],[44,25],[104,59]]
    .map(([x,y]) => vector(x,y));
  const arcs = [[0,1],[1,2],[2,3],[2,4],[4,5],[5,9],[9,1],[0,6],[6,8],[7,0],[8,7],[1,10],[10,7],[3,7]]
    .map(([a,b], i) => sample(66, t => {
      const p = hubs[a].map((v, k) => v * (1 - t) + hubs[b][k] * t);
      const height = 1 + (0.13 + (i % 3) * 0.072) * Math.sin(t * Math.PI);
      const scale = height / Math.hypot(...p);
      return p.map(v => v * scale);
    }));
  return { dots, mesh, hubs, arcs };
}

function gradient(ctx, x, y, radius, colors) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
  for (const [stop, color] of colors) fill.addColorStop(stop, color);
  return fill;
}

function disk(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function ring(ctx, radius, color, start = 0, length = TAU, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(0, 0, radius, start, start + length);
  ctx.stroke();
}

function frame(ctx, model, time, longitude, tilt, active) {
  const cs = Math.cos(longitude), sn = Math.sin(longitude);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  // Reuse the projected coordinates for every dot instead of allocating a
  // point object thousands of times per frame.
  let x, y, z;
  function project(p) {
    const depth = p[2] * cs + p[0] * sn;
    x = (p[0] * cs - p[2] * sn) * R;
    y = (p[1] * ct + depth * st) * R;
    z = depth * ct - p[1] * st;
  }

  disk(ctx, 0, 0, 215, gradient(ctx, 0, 0, 215, [[0,'#fe281600'],[.68,'#ff321e34'],[.8,'#fd251010'],[1,'#ff130000']]));
  ring(ctx, 192, '#ff72552e', 0, TAU, .7);
  ring(ctx, 169, '#ff725544', 0, TAU, .65);
  for (let i = 0; i < 120; i++) {
    const a = TAU * i / 120;
    const outer = i % 10 === 0 ? 201 : 195;
    ctx.strokeStyle = i % 10 === 0 ? '#ff97739c' : '#fc67484a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(188 * Math.cos(a), 188 * Math.sin(a));
    ctx.lineTo(outer * Math.cos(a), outer * Math.sin(a));
    ctx.stroke();
  }
  const sweep = time * .24 + active * Math.PI / 2;
  for (let i = 0; i < 2; i++) {
    const a = sweep + i * Math.PI;
    ring(ctx, 182, '#ff442f', a, .44, 1.5);
    ring(ctx, 182, '#ff442f88', a + .49, .085, 1.5);
    ring(ctx, 173, '#ff9174aa', -a, 1.11, .8);
    disk(ctx, Math.cos(-a) * 173, Math.sin(-a) * 173, 2.4, '#ffbaa4');
  }

  ctx.save();
  ctx.rotate(-.2);
  disk(ctx, 0, 0, R, gradient(ctx, -24, -56, 196, [[0,'#541619'],[.5,'#210e14'],[.9,'#0c090e'],[1,'#180b0e']]));
  disk(ctx, 0, 0, R, gradient(ctx, 0, 0, R, [[0,'#ff241000'],[.82,'#ff422005'],[.97,'#ff352432'],[1,'#ff441578']]));
  ring(ctx, R, '#ff5b45', 0, TAU, 1.2);
  ring(ctx, R + 3, '#ff321e66', 0, TAU, .8);
  ctx.lineWidth = .72;
  ctx.strokeStyle = '#ff695646';
  ctx.beginPath();
  for (const line of model.mesh) {
    let draw = false;
    for (const p of line) {
      project(p);
      if (z > 0) {
        if (draw) ctx.lineTo(x,y);
        else ctx.moveTo(x,y);
      }
      draw = z > 0;
    }
  }
  ctx.stroke();
  ctx.fillStyle = '#ff503a';
  for (const point of model.dots) {
    project(point);
    if (z < 0) continue;
    const half = .45 + .74 * z;
    ctx.fillRect(x - half, y - half, half * 2, half * 2);
  }

  ctx.globalCompositeOperation = 'lighter';
  model.arcs.forEach((arc, index) => {
    const hot = index % 4 === active;
    const head = Math.floor(((time * (.32 + (index % 5) * .04) + index * .371) % 1) * arc.length);
    let lastX, lastY, visible = false;
    for (let i = 0; i < arc.length; i++) {
      project(arc[i]);
      const shown = z >= 0 || x*x + y*y > R*R;
      if (shown && visible) {
        const tail = i <= head ? Math.max(0, 1 - (head - i) / 20) : 0;
        ctx.strokeStyle = hot ? '#ff9d6e' : '#ff5538';
        ctx.globalAlpha = (hot ? .55 : .33) + tail * .45;
        ctx.lineWidth = (hot ? 1.05 : .8) + tail * 1.15;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x,y);
        ctx.stroke();
        if (head === i) {
          ctx.globalAlpha = 1;
          disk(ctx, x, y, 8, gradient(ctx,x,y,8,[[0,'#ff8c5f'],[1,'#ff210000']]));
          disk(ctx, x, y, hot ? 2.3 : 1.7, '#fff4dc');
        }
      }
      visible = shown;
      lastX = x;
      lastY = y;
    }
  });
  for (const [i, hub] of model.hubs.entries()) {
    project(hub);
    if (z < .02) continue;
    const pulse = (time * .58 + i * .21) % 1;
    ctx.save();
    ctx.translate(x,y);
    ctx.globalAlpha = 1;
    disk(ctx, 0, 0, 14, gradient(ctx,0,0,14,[[0,'#ff573a'],[1,'#ff180000']]));
    disk(ctx, 0, 0, i % 4 === active ? 3.2 : 2, '#fff0d7');
    ctx.globalAlpha = 1 - pulse;
    ring(ctx, 4 + pulse * 11, '#ff7154');
    ctx.restore();
  }
  ctx.restore();
}

export default function Orbit({ active = 0 }) {
  const element = useRef(null);
  const select = useRef(null);

  useEffect(() => {
    const canvas = element.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const model = makeGeometry(ctx);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let time = 0, last = 0, id = 0, visible = false, running = false;
    let selected = 0, rotation = 0, dx = 0, dy = 0, yaw = 0, pitch = 0;

    function draw(dt = 0) {
      const ease = running ? 1 - Math.exp(-dt * 5) : 1;
      rotation += (selected - rotation) * ease;
      yaw += (dx - yaw) * ease;
      pitch += (dy - pitch) * ease;
      const scale = Math.min(canvas.width, canvas.height) / 424;
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      frame(ctx, model, time, .87 + time * .135 + rotation * 1.22 + yaw, .33 + pitch, selected);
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
      running = !reduce.matches;
      cancelAnimationFrame(id);
      if (!running) dx = dy = 0;
      last = 0;
      if (!visible || document.hidden) return;
      draw();
      if (running) id = requestAnimationFrame(animate);
    }
    function move(event) {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      dx = ((event.clientX - rect.left) / rect.width - .5) * .95;
      dy = ((event.clientY - rect.top) / rect.height - .5) * .7;
    }
    function leave() { dx = dy = 0; }
    const size = new ResizeObserver(([entry]) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(entry.contentRect.width * ratio);
      canvas.height = Math.round(entry.contentRect.height * ratio);
      if (visible) draw();
    });
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    size.observe(canvas);
    view.observe(canvas);
    reduce.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);
    select.current = value => {
      selected = value;
      if (!running && visible) draw();
    };
    return () => {
      cancelAnimationFrame(id);
      select.current = null;
      view.disconnect();
      size.disconnect();
      reduce.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', leave);
    };
  }, []);

  useEffect(() => { select.current?.(active); }, [active]);
  return <canvas ref={element} className={styles.orbit} aria-hidden="true" />;
}
