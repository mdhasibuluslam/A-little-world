import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useIsInViewport } from '../hooks/useIsInViewport';

export type ParticleMode = 'welcome' | 'hero' | 'stars' | 'petals' | 'ambient';

interface ParticleBackgroundProps {
  mode?: ParticleMode;
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  kind: 'dot' | 'spark' | 'petal' | 'heart';
  color: string;
  rotation: number;
  vRot: number;
}

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.9, -s * 1.5, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.9, -s * 1.5, s * 1.4, -s * 0.4, 0, s * 0.6);
  ctx.fill();
  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.9, size * 0.45, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ParticleBackground({
  mode = 'ambient',
  density = 46,
  className = '',
}: ParticleBackgroundProps) {
  const [wrapperRef, isVisible] = useIsInViewport<HTMLDivElement>('180px');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const palette =
      mode === 'stars'
        ? ['#FFF5F0', '#F5D58B', '#FBE9B7', '#FFD5E5']
        : ['#FF6B9D', '#FFA8C5', '#F5D58B', '#FFF5F0'];

    const createParticles = (count: number): Particle[] =>
      Array.from({ length: count }, (_, idx) => {
        let kind: Particle['kind'] = 'dot';
        if (mode === 'hero') {
          if (idx % 9 === 0) kind = 'petal';
          else if (idx % 14 === 0) kind = 'heart';
          else if (idx % 4 === 0) kind = 'spark';
        } else if (mode === 'petals') {
          kind = idx % 3 === 0 ? 'spark' : 'petal';
        } else if (mode === 'welcome') {
          kind = idx % 10 === 0 ? 'spark' : idx % 16 === 0 ? 'heart' : 'dot';
        } else if (mode === 'stars') {
          kind = idx % 5 === 0 ? 'spark' : 'dot';
        } else {
          kind = idx % 7 === 0 ? 'spark' : 'dot';
        }

        const isFalling = kind === 'petal';
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isFalling ? 0.55 : mode === 'stars' ? 0.08 : 0.28),
          vy: isFalling
            ? 0.35 + Math.random() * 0.65
            : kind === 'heart'
            ? -(0.2 + Math.random() * 0.38)
            : -(0.04 + Math.random() * (mode === 'stars' ? 0.04 : 0.22)),
          size:
            kind === 'petal'
              ? 4 + Math.random() * 5
              : kind === 'heart'
              ? 6 + Math.random() * 6
              : kind === 'spark'
              ? 1.8 + Math.random() * 2.1
              : 0.9 + Math.random() * 1.9,
          alpha: mode === 'stars' ? 0.25 + Math.random() * 0.65 : 0.2 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.4,
          kind,
          color:
            kind === 'petal'
              ? idx % 2 === 0
                ? '#FF6B9D'
                : '#D44A7B'
              : kind === 'heart'
              ? '#FF85B0'
              : palette[idx % palette.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.02,
        };
      });

    let particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = window.innerWidth < 640;
      const effectiveCount = Math.max(12, Math.round(density * (isMobile ? 0.52 : 1)));
      particles = createParticles(effectiveCount);
    };

    resize();

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;

      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(t * p.speed + p.phase) * (p.kind === 'petal' ? 0.42 : 0.14);
          p.y += p.vy;
          p.rotation += p.vRot;

          if (p.y < -20) {
            p.y = height + 16;
            p.x = Math.random() * width;
          } else if (p.y > height + 24) {
            p.y = -16;
            p.x = Math.random() * width;
          }
          if (p.x < -24) p.x = width + 18;
          else if (p.x > width + 24) p.x = -18;
        }

        const twinkle = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * p.speed * 1.5 + p.phase);
        const a = Math.max(0.08, p.alpha * twinkle);

        if (p.kind === 'petal') {
          drawPetal(ctx, p.x, p.y, p.size, p.rotation, p.color, a * 0.72);
        } else if (p.kind === 'heart') {
          drawMiniHeart(ctx, p.x, p.y, p.size, Math.sin(t + p.phase) * 0.25, p.color, a * 0.65);
        } else if (p.kind === 'spark') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          const r = p.size * 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.22, -r * 0.22);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * 0.22, r * 0.22);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.22, r * 0.22);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * 0.22, -r * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const loop = (time: number) => {
      drawFrame(time);
      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(loop);
      }
    };

    drawFrame(0);
    if (!reducedMotion && isVisible) {
      rafId = requestAnimationFrame(loop);
    }

    const onResize = () => {
      resize();
      drawFrame(0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [mode, density, reducedMotion, isVisible]);

  return (
    <div ref={wrapperRef} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
    </div>
  );
}
