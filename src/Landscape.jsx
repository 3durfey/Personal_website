import { useEffect, useRef, useState } from 'react';

// A fixed pixel grid keeps the skyline and its reflection aligned at any scale.
function paint(ctx) {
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
  block(0, 125, 300, 65, '#233956');
  for (let i = 0; i < 740; i++) {
    const y = random() * 65;
    block(random() * 300, 125 + y, random() * 19, 1, i % 3 ? '#5682b55c' : '#142339');
    if (i % 6 === 0) block(174 + (random() - .5) * (12 + y), 125 + y, random() * 10, 1, '#a4d5ff99');
  }
  for (let x = 0; x < 300; x++) {
    const edge = Math.abs(x - 164);
    const y = 189 - Math.max(0, edge - 56) * .52 + random() * 3;
    block(x, y, 1, 60, '#101827');
    if (edge > 76 && random() < .22) pine(x, y + 3, (edge - 72) * random() + 8, '#101827');
  }
  pine(252, 181, 83, '#101827');
  pine(272, 175, 112, '#101827');
}

export default function Landscape() {
  const ref = useRef(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    paint(ctx);
    const still = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame, last = 0, visible = false;

    function animate(time) {
      frame = requestAnimationFrame(animate);
      if (time - last < 50) return;
      last = time;
      ctx.putImageData(still, 0, 0);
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
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) ctx.putImageData(still, 0, 0);
      else if (visible && !paused) frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    reduced.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return <>
    <canvas ref={ref} width="300" height="190" aria-hidden="true" />
    <button className="motion" aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'} onClick={() => setPaused(!paused)}>
      {paused ? '▶' : 'Ⅱ'}
    </button>
  </>;
}
