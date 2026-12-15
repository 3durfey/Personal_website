import { useEffect, useRef, useState } from 'react';

// A fixed pixel grid keeps the skyline and its reflection aligned at any scale.
const width = 300, height = 190;

function layer() {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

function paint(sky, terrain) {
  let ctx = sky;
  let seed = 37;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function block(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  const glow = ctx.createRadialGradient(177, 74, 0, 177, 74, 143);
  ['#719cd7', '#405e95', '#273b60', '#192337', '#15181e'].forEach((color, i) => glow.addColorStop(i / 4, color));
  block(0, 0, 300, 190, glow);
  for (let i = 0; i < 140; i++) {
    const x = random() * 300, y = random() * 98;
    block(x, y, 1, 1, i % 3 ? '#a5caff88' : '#eff8ff');
    if (i % 21 === 0) {
      block(x - 1, y, 3, 1, '#b0d7ff');
      block(x, y - 1, 1, 3, '#b0d7ff');
    }
  }
  ctx = terrain;
  for (let y = -14; y <= 14; y++) {
    const r = Math.round(Math.sqrt(210 - y * y));
    block(177 - r, 52 + y, 2 * r, 1, '#e1f2ff');
  }
  for (let i = 0; i < 32; i++) block(70 + random() * 180, 61 + random() * 30, random() * 34, 1, '#a3ceff38');

  function pine(x, y, h, color) {
    block(x, y - h, 1, h, color);
    for (let i = 2; i < h * .92; i++) {
      const width = Math.floor(i * (.09 + random() * .13));
      block(x - width, y - h + i, width * 2 + 1, 1, color);
    }
  }
  function ridge(points, color, trees = 0) {
    for (let x = 0; x < 300; x++) {
      const pos = x / 300 * (points.length - 1), i = Math.floor(pos);
      const y = points[i] + (points[i + 1] - points[i]) * (pos - i) + random() * 2;
      block(x, y, 1, 125 - y, color);
      if (trees && random() < .5) pine(x, y + 2, 3 + random() * trees, color);
    }
  }
  ridge([105, 93, 87, 96, 75, 92, 79, 96, 88, 70, 83, 62, 80], '#405e8d');
  ridge([95, 67, 88, 81, 101, 92, 106, 96, 86, 94, 76], '#2b436a');
  ridge([82, 89, 96, 107, 116, 106, 101, 85], '#1c3050', 6);
  ridge([85, 87, 110, 114, 122, 120, 112, 99], '#111f34', 10);
  // The lights go over the sky and water but behind the moon, peaks and shore.
  ctx = sky;
  block(0, 125, 300, 65, '#233956');
  for (let i = 0; i < 740; i++) {
    const y = random() * 65;
    block(random() * 300, 125 + y, random() * 19, 1, i % 3 ? '#5682b55c' : '#142339');
    if (i % 6 === 0) block(174 + (random() - .5) * (12 + y), 125 + y, random() * 10, 1, '#a4d5ff99');
  }
  ctx = terrain;
  for (let x = 0; x < 300; x++) {
    const edge = Math.abs(x - 164);
    const y = 189 - Math.max(0, edge - 56) * .52 + random() * 3;
    block(x, y, 1, 60, '#101827');
    if (edge > 76 && random() < .22) pine(x, y + 3, (edge - 72) * random() + 8, '#101827');
  }
  pine(252, 181, 83, '#101827');
  pine(272, 175, 112, '#101827');
}

function curtain(color, phase) {
  const ctx = layer();
  const ray = ctx.createLinearGradient(0, 0, 0, 60);
  ray.addColorStop(0, `${color}00`);
  ray.addColorStop(.62, `${color}55`);
  ray.addColorStop(.87, color);
  ray.addColorStop(1, `${color}00`);
  ctx.fillStyle = ray;
  for (let x = 0; x < width; x++) {
    const fold = Math.sin(x / 25 + phase) * 14 + Math.cos(x / 11 - phase) * 5;
    const strength = Math.sin(x * Math.PI / width) ** 2;
    ctx.globalAlpha = strength * (.44 + .11 * Math.sin(x * 1.7) + .08 * Math.cos(x / 3));
    ctx.setTransform(1, 0, 0, 1, x, Math.round(4 + fold));
    ctx.fillRect(0, 0, 1, 60);
  }

  // Bake a broken, vertically compressed reflection into the same moving layer.
  ctx.globalAlpha = .32;
  ctx.setTransform(1, 0, 0, -.7, 0, height);
  ctx.drawImage(ctx.canvas, 0, 0, width, 90, 0, 0, width, 90);
  ctx.resetTransform();
  for (let y = 125; y < height; y += 2) ctx.clearRect(0, y, width, 1);
  return ctx.canvas;
}

function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const sky = layer(), terrain = layer();
  paint(sky, terrain);
  const violet = curtain('#bf83ff', 3);
  const mint = curtain('#59ffce', 0);
  let time = 0, offset = 0;

  return function draw(elapsed, target) {
    time += elapsed;
    offset += (target - offset) * (1 - Math.exp(-elapsed / 220));
    ctx.drawImage(sky.canvas, 0, 0);
    ctx.drawImage(violet, Math.round(12 * Math.sin(time / 4100) - offset * 18), 0);
    ctx.drawImage(mint, Math.round(14 * Math.sin(time / 3000) + offset * 30), 0);
    ctx.drawImage(terrain.canvas, 0, 0);

    ctx.fillStyle = '#e1f5ff';
    for (let i = 0; i < 18; i++) {
      const phase = time / 700 + i * 7.3;
      const x = 175 + Math.sin(i * 13) * i + Math.sin(phase) * 4;
      ctx.globalAlpha = .25 + .24 * Math.cos(phase);
      ctx.fillRect(Math.round(x), 126 + i * 3, 3 + i % 6, 1);
    }
    const progress = (time % 8500) / 1400;
    if (progress < 1) {
      for (let i = 0; i < 24; i++) {
        const distance = progress * 100 - i;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * (1 - i / 24);
        ctx.fillRect(Math.round(156 - distance), Math.round(15 + distance / 2), 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  };
}

export default function Landscape() {
  const ref = useRef(null);
  const renderer = useRef(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!renderer.current) {
      renderer.current = createRenderer(canvas);
      renderer.current(0, 0);
    }
    if (paused) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame, last, visible = false, target = 0;

    function animate(now) {
      frame = requestAnimationFrame(animate);
      const elapsed = now - last;
      if (elapsed < 50) return;
      last = now;
      renderer.current(Math.min(elapsed, 100), target);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }
    function steer(event) {
      target = event.offsetX / canvas.clientWidth * 2 - 1;
    }
    function reset(event) {
      if (event.pointerType !== 'touch') target = 0;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    canvas.addEventListener('pointermove', steer);
    canvas.addEventListener('pointerdown', steer);
    canvas.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      canvas.removeEventListener('pointermove', steer);
      canvas.removeEventListener('pointerdown', steer);
      canvas.removeEventListener('pointerleave', reset);
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return <>
    <canvas ref={ref} width={width} height={height} aria-hidden="true" />
    <button className="motion" aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'} onClick={() => setPaused(!paused)}>
      {paused ? '▶' : 'Ⅱ'}
    </button>
  </>;
}
