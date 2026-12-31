import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatedHeart } from '../components/AnimatedHeart';
import { ParticleBackground } from '../components/ParticleBackground';
import { ShapeFireworks, type ShapeFireworksHandle } from '../components/ShapeFireworks';
import { useIsInViewport } from '../hooks/useIsInViewport';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { runCelebrationReveal } from '../animations/celebrationAnimations';
import { personalization } from '../config/personalization';

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface Shell {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  isHeart: boolean;
}

export function CelebrationSection() {
  const [viewRef, isVisible] = useIsInViewport<HTMLElement>('120px');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shapeFireworksRef = useRef<ShapeFireworksHandle | null>(null);
  const reducedMotion = useReducedMotion();
  const launchRef = useRef<((heart?: boolean) => void) | null>(null);

  useEffect(() => {
    if (!viewRef.current) return;
    return runCelebrationReveal(viewRef.current, reducedMotion);
  }, [reducedMotion, viewRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let shells: Shell[] = [];
    let sparks: FireworkParticle[] = [];
    let lastLaunch = 0;

    const palette = ['#F5D58B', '#FBE9B7', '#FF6B9D', '#FFA8C5', '#FFF5F0'];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const explode = (cx: number, cy: number, color: string, isHeart: boolean) => {
      const isMobile = window.innerWidth < 640;
      const count = isHeart ? (isMobile ? 42 : 64) : isMobile ? 38 : 62;

      if (isHeart) {
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = 0.22 + Math.random() * 0.04;
          sparks.push({
            x: cx,
            y: cy,
            vx: hx * scale,
            vy: hy * scale,
            size: 1.9 + Math.random() * 1.4,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.006,
            color: i % 3 === 0 ? '#F5D58B' : '#FF6B9D',
          });
        }
      } else {
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = 1.6 + Math.random() * 3.8;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 1.4 + Math.random() * 2.1,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.009,
            color: i % 4 === 0 ? '#FFF5F0' : color,
          });
        }
      }
    };

    const launchShell = (forceHeart?: boolean) => {
      if (width < 10) return;
      const x = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.34);
      const isHeart = forceHeart ?? Math.random() < 0.42;
      shells.push({
        x,
        y: height + 10,
        vy: -(7.2 + Math.random() * 2.6),
        targetY,
        color: palette[Math.floor(Math.random() * palette.length)],
        isHeart,
      });
    };

    launchRef.current = launchShell;
    resize();

    if (reducedMotion) {
      // Static celebratory golden constellation burst for reduced motion
      ctx.clearRect(0, 0, width, height);
      explode(width * 0.25, height * 0.24, '#F5D58B', false);
      explode(width * 0.5, height * 0.2, '#FF6B9D', true);
      explode(width * 0.75, height * 0.26, '#F5D58B', false);
      for (const s of sparks) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x + s.vx * 14, s.y + s.vy * 14, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    const loop = (time: number) => {
      // Soft trail fade on transparent canvas
      ctx.clearRect(0, 0, width, height);

      if (time - lastLaunch > 1350 && shells.length < 4) {
        launchShell();
        lastLaunch = time;
      }

      const nextShells: Shell[] = [];
      for (const sh of shells) {
        sh.y += sh.vy;
        sh.vy += 0.085;

        ctx.save();
        ctx.fillStyle = '#FBE9B7';
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (sh.y <= sh.targetY || sh.vy >= -0.6) {
          explode(sh.x, sh.y, sh.color, sh.isHeart);
        } else {
          nextShells.push(sh);
        }
      }
      shells = nextShells;

      const nextSparks: FireworkParticle[] = [];
      for (const sp of sparks) {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.978;
        sp.vy = sp.vy * 0.978 + 0.032;
        sp.alpha -= sp.decay;

        if (sp.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = sp.alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          nextSparks.push(sp);
        }
      }
      sparks = nextSparks;

      if (isVisible) {
        rafId = requestAnimationFrame(loop);
      }
    };

    if (isVisible) {
      launchShell(true);
      rafId = requestAnimationFrame(loop);
    }

    const onResize = () => resize();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      launchRef.current = null;
    };
  }, [isVisible, reducedMotion]);

  const handleExtraFireworks = useCallback(() => {
    shapeFireworksRef.current?.volley(12);
    if (!launchRef.current) return;
    launchRef.current(true);
    window.setTimeout(() => launchRef.current?.(false), 180);
    window.setTimeout(() => launchRef.current?.(true), 380);
  }, []);

  const sender = personalization.senderName.trim();

  return (
    <section
      ref={viewRef}
      id="celebration-section"
      className="celebration-section section-shell viewport-full relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#080B1A] via-[#1B091D] to-[#080B1A] px-6 py-28 text-center"
    >
      <div aria-hidden="true" className="celebration-ornaments">
        <div className="celebration-aurora celebration-aurora-left" />
        <div className="celebration-aurora celebration-aurora-right" />

        <div className="celebration-corner celebration-corner-tl">
          <span /><span /><span />
        </div>
        <div className="celebration-corner celebration-corner-tr">
          <span /><span /><span />
        </div>
        <div className="celebration-corner celebration-corner-bl">
          <span /><span /><span />
        </div>
        <div className="celebration-corner celebration-corner-br">
          <span /><span /><span />
        </div>

        {Array.from({ length: 28 }, (_, index) => (
          <span
            key={`celebration-star-${index}`}
            className="celebration-star"
            style={{
              '--star-x': (index * 37 + 7) % 100,
              '--star-y': (index * 53 + 11) % 86,
              '--star-delay': (index % 9) * 0.31,
              '--star-size': 3 + (index % 5),
            } as CSSProperties}
          />
        ))}

        {Array.from({ length: 22 }, (_, index) => (
          <span
            key={`celebration-confetti-${index}`}
            className={`celebration-confetti celebration-confetti-${index % 4}`}
            style={{
              '--confetti-x': (index * 41 + 9) % 100,
              '--confetti-delay': (index % 11) * -0.48,
              '--confetti-drift': (index % 2 === 0 ? 1 : -1) * (24 + (index % 5) * 9),
              '--confetti-duration': 6.5 + (index % 7) * 0.55,
            } as CSSProperties}
          />
        ))}

        {['♡', '♥', '✦', '♡', '♥', '✦', '♡', '♥'].map((symbol, index) => (
          <span
            key={`floating-love-${index}`}
            className="celebration-floating-love"
            style={{
              '--love-x': (index * 27 + 8) % 96,
              '--love-delay': index * 0.72,
              '--love-duration': 7.5 + (index % 4) * 1.1,
            } as CSSProperties}
          >
            {symbol}
          </span>
        ))}
      </div>

      {/* Subtle golden glow along horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 h-[420px] opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(255, 107, 157, 0.32) 0%, rgba(245, 213, 139, 0.22) 48%, transparent 78%)',
        }}
      />

      {/* Falling rose petals layer */}
      <ParticleBackground mode="petals" density={34} />

      <ShapeFireworks
        ref={shapeFireworksRef}
        auto
        initialVolley={12}
        className="celebration-shape-fireworks"
      />

      {/* Live golden & heart-shaped Canvas fireworks */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      <div className="celebration-content relative z-20 mx-auto flex max-w-4xl flex-col items-center">
        <p
          data-celebration-item
          className="celebration-kicker text-xs font-medium tracking-[0.28em] text-[#F5D58B]/90"
        >
          Forever &amp; Always
        </p>

        <div data-celebration-item className="celebration-year-wrap mt-5">
          <span aria-hidden="true" className="celebration-year-ring" />
          <span aria-hidden="true" className="celebration-year-ring celebration-year-ring-two" />
          <div className="font-display text-gold-shimmer animate-gold-shimmer text-7xl font-semibold tracking-tight sm:text-8xl md:text-[7.5rem] leading-none">
            2027
          </div>
        </div>

        <h2
          data-celebration-item
          className="font-display text-balance mt-8 max-w-2xl text-2xl font-medium leading-snug text-[#FFF5F0] sm:text-4xl md:text-[2.6rem]"
        >
          ANOTHER YEAR, ANOTHER THOUSAND REASONS TO LOVE YOU.
        </h2>

        <p
          data-celebration-item
          className="mt-7 font-display text-xl italic text-[#FFA8C5] sm:text-2xl"
        >
          I CHOOSE YOU, EVERY YEAR. ❤️
        </p>

        <div data-celebration-item className="mt-12">
          <AnimatedHeart size={96} variant="rose" glow pulse />
        </div>

        {!reducedMotion && (
          <button
            data-celebration-item
            type="button"
            onClick={handleExtraFireworks}
            className="romantic-glass mt-10 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#F5D58B] transition-all hover:scale-[1.03] hover:border-[#F5D58B]/60 hover:text-[#FFF5F0] active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Launch Heart Fireworks
          </button>
        )}

        <div data-celebration-item className="hairline-gold mt-16 w-48" aria-hidden="true" />

        <p
          data-celebration-item
          className="mt-6 text-xs font-light tracking-[0.18em] text-[#FFF5F0]/55"
        >
          {sender ? `Made with all my love, ${sender}` : 'Made just for you · New Year 2027'}
        </p>
      </div>
    </section>
  );
}
