import { useEffect, useRef } from 'react';
import styles from '../styles/CityMotion.module.css';

// Antenna tops in the original 1774 by 887 artwork. Map them through the same
// cover crop as the image so the light stays on the mast on a narrow display.
const MASTS = [[1740, 62, 48], [1656, 310, 58], [823, 286, 24], [715, 379, 22], [578, 500, 30]];
const RAIN = [
  { count: 310, speed: 310, width: 0.75, color: 'rgba(244,221,218,.22)' },
  { count: 145, speed: 520, width: 1, color: 'rgba(255,142,120,.29)' },
  { count: 42, speed: 850, width: 1.25, color: 'rgba(255,239,230,.33)' },
];

function glowSprite() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext('2d');
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fff5b3');
  glow.addColorStop(.09, '#ffad74');
  glow.addColorStop(.2, '#ff391cda');
  glow.addColorStop(.5, '#ff231647');
  glow.addColorStop(1, '#ff170000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

function animateCity(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const glow = glowSprite();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, rain, embers, lights;
  let visible = true;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let wind = 0;
  let target = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(1.5, window.devicePixelRatio, Math.sqrt(1900000 / (width * height)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const image = canvas.parentElement.querySelector('img');
    const [xPos, yPos] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
    const scale = Math.max(width / 1774, height / 887);
    const dx = (width - 1774 * scale) * xPos / 100;
    const dy = (height - 887 * scale) * yPos / 100;
    lights = MASTS.map(([x, y, size]) => ({ x: x * scale + dx, y: y * scale + dy, size: size * scale }));

    const density = Math.max(.22, Math.min(1.5, width * height / 1000000));
    rain = RAIN.map((layer) => ({
      ...layer,
      drops: Array.from({ length: layer.count * density }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: layer.speed * (.75 + Math.random() * .5) * Math.min(1, height / 510),
      })),
    }));
    embers = Array.from({ length: 68 * density }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      phase: Math.random() * Math.PI * 2,
      speed: 16 + Math.random() * 35,
      size: 6 + Math.random() ** 2 * 17,
    }));
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const delta = Math.min((now - last) / 1000, .05);
    if (delta < .015) return;
    last = now;
    elapsed += delta;
    wind += (target - wind) * delta * 3;
    const slant = -.28 + wind + Math.sin(elapsed * .9) * .05;
    ctx.clearRect(0, 0, width, height);

    // Render each depth as one path. The closest drops travel fastest and
    // leave the longest exposure trails.
    for (const layer of rain) {
      ctx.beginPath();
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      for (const drop of layer.drops) {
        drop.x += slant * drop.speed * delta;
        drop.y += drop.speed * delta;
        if (drop.y > height + 32) {
          drop.y = 0;
          drop.x = Math.random() * width;
        }
        if (drop.x < -12) drop.x += width + 12;
        const len = drop.speed * .028;
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - slant * len, drop.y - len);
      }
      ctx.stroke();
    }

    for (const ember of embers) {
      const phase = elapsed + ember.phase;
      ember.y -= ember.speed * delta;
      ember.x += (slant * 52 + Math.sin(phase * 1.8) * 17) * delta;
      if (ember.y < -12 || ember.x < -12) {
        ember.x = Math.random() * width;
        ember.y = height + 12;
      }
      ctx.globalAlpha = .63 + .36 * Math.sin(phase * 2);
      ctx.drawImage(glow, ember.x, ember.y, ember.size, ember.size);
    }
    lights.forEach(({ x, y, size }, index) => {
      ctx.globalAlpha = Math.max(0, Math.sin(elapsed * 2.6 + index * 1.6)) ** 4;
      ctx.drawImage(glow, x - size / 2, y - size / 2, size, size);
    });
    ctx.globalAlpha = 1;
  }

  function update() {
    const enabled = !reduced.matches;
    if (enabled && visible && !document.hidden) {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!enabled) ctx.clearRect(0, 0, width, height);
    }
  }

  function steer(event) {
    if (frame) target = (event.clientX / window.innerWidth - .5) * .38;
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  const bounds = new ResizeObserver(resize);
  resize();
  viewport.observe(canvas);
  bounds.observe(canvas);
  window.addEventListener('pointermove', steer, { passive: true });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
  update();
  return () => {
    cancelAnimationFrame(frame);
    viewport.disconnect();
    bounds.disconnect();
    window.removeEventListener('pointermove', steer);
    document.removeEventListener('visibilitychange', update);
    reduced.removeEventListener('change', update);
  };
}

export default function CityMotion() {
  const canvas = useRef(null);
  useEffect(() => animateCity(canvas.current), []);
  return <canvas className={styles.weather} ref={canvas} aria-hidden="true" />;
}
