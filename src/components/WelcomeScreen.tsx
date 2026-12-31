import { useEffect, useRef, useState } from 'react';
import { ParticleBackground } from './ParticleBackground';
import { AnimatedHeart } from './AnimatedHeart';
import { runWelcomeEntrance, runWelcomeExit } from '../animations/welcomeAnimations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { personalization } from '../config/personalization';
import { ShapeFireworks } from './ShapeFireworks';

interface WelcomeScreenProps {
  onEnterStart: () => void;
  onEnterComplete: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export function WelcomeScreen({ onEnterStart, onEnterComplete }: WelcomeScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!containerRef.current) return;
    return runWelcomeEntrance(containerRef.current, reducedMotion);
  }, [reducedMotion]);

  const spawnHeartExplosion = () => {
    if (reducedMotion) return;
    const canvas = burstCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width / 2;
    const cy = height / 2 - 44;
    const colors = ['#FF6B9D', '#FFA8C5', '#F5D58B', '#FFF5F0'];
    const particles: BurstParticle[] = Array.from({ length: 88 }, (_, i) => {
      const t = (Math.PI * 2 * i) / 88;
      // Parametric heart shape direction vector
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const speed = 0.28 + Math.random() * 0.32;
      return {
        x: cx,
        y: cy,
        vx: hx * speed + (Math.random() - 0.5) * 1.4,
        vy: hy * speed + (Math.random() - 0.5) * 1.4,
        size: 1.8 + Math.random() * 3.4,
        alpha: 1,
        color: colors[i % colors.length],
      };
    });

    const start = performance.now();
    const duration = 1150;

    const frame = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.alpha = 1 - progress;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    requestAnimationFrame(frame);
  };

  const handleEnter = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    // Start audio immediately inside the click gesture
    onEnterStart();
    spawnHeartExplosion();

    if (containerRef.current) {
      runWelcomeExit(containerRef.current, reducedMotion, onEnterComplete);
    } else {
      onEnterComplete();
    }
  };

  const greetingName = personalization.girlfriendName.trim();

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#04060F] px-6 text-center"
      role="dialog"
      aria-label="Welcome screen"
    >
      {/* Subtle deep velvet radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(49, 13, 37, 0.58) 0%, rgba(8, 11, 26, 0.92) 55%, #04060F 100%)',
        }}
      />

      {/* Soft rotating golden light rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 opacity-25 sm:h-[900px] sm:w-[900px]"
      >
        <div
          className="h-full w-full rounded-full animate-light-rays"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(245, 213, 139, 0.14) 18deg, transparent 42deg, transparent 90deg, rgba(255, 107, 157, 0.1) 114deg, transparent 138deg, transparent 190deg, rgba(245, 213, 139, 0.12) 216deg, transparent 244deg, transparent 300deg, rgba(255, 107, 157, 0.08) 326deg, transparent 360deg)',
            maskImage: 'radial-gradient(circle, black 10%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 68%)',
          }}
        />
      </div>

      {/* Drifting rose-pink & gold particle canvas */}
      <ParticleBackground mode="welcome" density={56} />

      <ShapeFireworks
        auto
        initialVolley={3}
        className="welcome-shape-fireworks"
      />

      {/* Center burst canvas */}
      <canvas
        ref={burstCanvasRef}
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
        aria-hidden="true"
      />

      {/* Central Welcome Content */}
      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <div data-welcome-heart data-welcome-item className="mb-8 sm:mb-10">
          <AnimatedHeart size={108} variant="rose" glow pulse />
        </div>

        <div data-welcome-text className="flex flex-col items-center">
          {greetingName && (
            <p className="mb-3 text-sm font-light tracking-[0.18em] text-[#F5D58B]/90">
              For {greetingName}
            </p>
          )}

          <h1
            data-welcome-title
            data-welcome-item
            className="font-display text-balance text-4xl font-medium leading-[1.14] tracking-tight text-[#FFF5F0] sm:text-5xl md:text-6xl"
          >
            A Little World Made Just for You
          </h1>

          <p
            data-welcome-subtitle
            data-welcome-item
            className="mt-5 max-w-md text-sm font-light leading-relaxed text-[#FFF5F0]/75 sm:text-base"
          >
            Something special is waiting for you...
          </p>

          <button
            data-welcome-cta
            data-welcome-item
            type="button"
            onClick={handleEnter}
            disabled={isLeaving}
            className="group relative mt-10 inline-flex min-h-[52px] items-center justify-center overflow-hidden rounded-full border border-[#F5D58B]/55 bg-gradient-to-r from-[#310D25]/90 via-[#5E1A43]/90 to-[#310D25]/90 px-9 py-3.5 text-sm font-medium tracking-[0.14em] text-[#FFF5F0] shadow-[0_0_40px_rgba(255,107,157,0.28)] transition-all duration-300 hover:scale-[1.03] hover:border-[#F5D58B] hover:shadow-[0_0_52px_rgba(255,107,157,0.45)] active:scale-[0.98] disabled:pointer-events-none whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F5D58B]/22 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative z-10">ENTER MY LOVE ❤️</span>
          </button>
        </div>
      </div>
    </div>
  );
}
