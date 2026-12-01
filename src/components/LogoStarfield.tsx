import { useEffect, useMemo, useRef, type RefObject } from 'react';

interface StarSpec {
  nx: number;
  ny: number;
  r: number;
  color: string;
  twinkleSpeed: number;
  twinkleOffset: number;
}

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

const PALETTE = ['#ffffff', '#e4eeff', '#fff4e2', '#d7e6ff', '#fff0d8', '#f5f8ff'];
const CLUSTERS = [
  { cx: 0.14, cy: 0.32, sx: 0.042, sy: 0.18 },
  { cx: 0.36, cy: 0.72, sx: 0.048, sy: 0.16 },
  { cx: 0.58, cy: 0.26, sx: 0.045, sy: 0.17 },
  { cx: 0.79, cy: 0.66, sx: 0.05, sy: 0.18 },
  { cx: 0.91, cy: 0.34, sx: 0.036, sy: 0.15 },
];

function generateStars(): StarSpec[] {
  const stars: StarSpec[] = [];
  const totalStars = 260;

  for (let i = 0; i < totalStars; i++) {
    const isClustered = i < 110;
    let nx: number;
    let ny: number;

    if (isClustered) {
      const cl = CLUSTERS[i % CLUSTERS.length];
      const u1 = Math.max(1e-5, seeded(i * 13 + 1));
      const u2 = seeded(i * 13 + 2);
      const gaus = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * 0.48;
      const u3 = Math.max(1e-5, seeded(i * 13 + 3));
      const u4 = seeded(i * 13 + 4);
      const gausY = Math.sqrt(-2.0 * Math.log(u3)) * Math.cos(2.0 * Math.PI * u4) * 0.48;
      nx = clamp(cl.cx + gaus * cl.sx, 0.015, 0.985);
      ny = clamp(cl.cy + gausY * cl.sy, 0.08, 0.92);
    } else {
      nx = 0.015 + seeded(i * 7 + 1) * 0.97;
      ny = 0.08 + seeded(i * 7 + 2) * 0.84;
    }

    const rRoll = seeded(i * 11 + 5);
    const isBigHero = i < 12;
    const r = isBigHero
      ? 1.1 + seeded(i * 11 + 6) * 0.6
      : rRoll < 0.16
        ? 0.8 + seeded(i * 11 + 6) * 0.4
        : rRoll < 0.48
          ? 0.5 + seeded(i * 11 + 6) * 0.3
          : 0.3 + seeded(i * 11 + 6) * 0.2;

    const color = PALETTE[Math.floor(seeded(i * 17 + 8) * PALETTE.length)];
    const twinkleSpeed = 0.08 + seeded(i * 19 + 9) * 0.22;
    const twinkleOffset = seeded(i * 23 + 3) * Math.PI * 2;

    stars.push({
      nx,
      ny,
      r,
      color,
      twinkleSpeed,
      twinkleOffset,
    });
  }
  return stars;
}

interface LogoStarfieldProps {
  containerRef: RefObject<HTMLDivElement | null>;
  paused?: boolean;
}

const TRAIL_STEPS = 64;
const TRAIL_SPAN = 5.6;

export function LogoStarfield({ containerRef, paused = false }: LogoStarfieldProps) {
  const stars = useMemo(() => generateStars(), []);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const container = containerRef.current;
      if (!container) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);

      if (width <= 0 || height <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const t = now * 0.001;

      // Draw twinkling stars
      for (const st of stars) {
        const x = st.nx * width;
        const y = st.ny * height;
        const twinkle = 0.35 + 0.65 * Math.sin(t * st.twinkleSpeed * Math.PI * 2 + st.twinkleOffset);
        const alpha = clamp(twinkle, 0.08, 0.98);

        ctx.beginPath();
        ctx.arc(x, y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.globalAlpha = alpha;
        ctx.fill();

        // Glow halo for hero stars
        if (st.r >= 0.9) {
          ctx.beginPath();
          ctx.arc(x, y, st.r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = st.color;
          ctx.globalAlpha = alpha * 0.25;
          ctx.fill();
        }
      }

      // Draw Orbit Comet Trail
      if (!reducedMotion && !paused) {
        angle = (angle + 0.0055) % (Math.PI * 2);
      }

      const isSquareTile = width < height * 2.1;
      const rx = isSquareTile ? 114 : width * 1.8;
      const ry = isSquareTile ? 44 : 22;
      const rotAngle = isSquareTile ? -0.35 : -0.14; // ~-20 deg or -8 deg

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(rotAngle);

      // Draw comet wake trail segments
      for (let i = 0; i < TRAIL_STEPS; i++) {
        const t0 = i / TRAIL_STEPS;
        const t1 = (i + 1) / TRAIL_STEPS;
        const a0 = angle - t0 * TRAIL_SPAN;
        const a1 = angle - t1 * TRAIL_SPAN;
        const x0 = Math.cos(a0) * rx;
        const y0 = Math.sin(a0) * ry;
        const x1 = Math.cos(a1) * rx;
        const y1 = Math.sin(a1) * ry;
        const falloff = Math.pow(1 - t0, 1.05);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (0.4 + falloff * 0.9) * (isSquareTile ? 1.05 : 1);
        ctx.globalAlpha = falloff * 0.92;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Draw comet head dot with blur/glow
      const headX = Math.cos(angle) * rx;
      const headY = Math.sin(angle) * ry;
      const headR = isSquareTile ? 2.2 : 2.1;

      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(headX, headY, headR, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.99;
      ctx.fill();

      ctx.restore();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [containerRef, stars, paused]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
      aria-hidden="true"
    />
  );
}
