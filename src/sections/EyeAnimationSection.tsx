import { useEffect, useRef, useState } from 'react';
import { ParticleBackground } from '../components/ParticleBackground';
import { ASSET_PATHS, personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { runEyeReveal } from '../animations/eyeAnimations';

type AngleDeg = 0 | 90 | -90 | 180;

function rotateImageToUrl(img: HTMLImageElement, angle: AngleDeg): string {
  if (angle === 0) return img.src;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return img.src;

  const swap = angle === 90 || angle === -90;
  const canvas = document.createElement('canvas');
  canvas.width = swap ? h : w;
  canvas.height = swap ? w : h;

  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.save();
  if (angle === -90) {
    ctx.translate(0, canvas.height);
    ctx.rotate(-Math.PI / 2);
  } else if (angle === 90) {
    ctx.translate(canvas.width, 0);
    ctx.rotate(Math.PI / 2);
  } else if (angle === 180) {
    ctx.translate(canvas.width, canvas.height);
    ctx.rotate(Math.PI);
  }
  ctx.drawImage(img, 0, 0);
  ctx.restore();

  try {
    return canvas.toDataURL('image/jpeg', 0.94);
  } catch {
    return img.src;
  }
}

export function EyeAnimationSection() {
  const eyeImageUrl = ASSET_PATHS.eyeImage;
  const sectionRef = useRef<HTMLElement | null>(null);
  const irisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [imgState, setImgState] = useState<'loading' | 'loaded' | 'missing'>('loading');
  const [displayUrl, setDisplayUrl] = useState<string>('');

  useEffect(() => {
    setImgState('loading');
    const probe = new Image();
    probe.onload = () => {
      const configRot = personalization.eyeImageRotation;
      let initialAngle: AngleDeg = 0;
      if (configRot === 'auto') {
        initialAngle = probe.naturalHeight > probe.naturalWidth ? -90 : 0;
      } else {
        initialAngle = configRot;
      }

      setDisplayUrl(rotateImageToUrl(probe, initialAngle));
      setImgState('loaded');
    };
    probe.onerror = () => {
      setDisplayUrl('');
      setImgState('missing');
    };
    probe.src = eyeImageUrl;
  }, [eyeImageUrl]);

  useEffect(() => {
    if (imgState !== 'loaded' || !sectionRef.current) return;
    return runEyeReveal(sectionRef.current, reducedMotion);
  }, [imgState, reducedMotion]);

  useEffect(() => {
    if (imgState !== 'loaded' || reducedMotion) return;
    const canvas = irisCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      phase: number;
      color: string;
    }

    let sparks: Spark[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = window.innerWidth < 640 ? 28 : 54;
      sparks = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(0.08 + Math.random() * 0.18),
        r: 1.1 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        color: idx % 3 === 0 ? '#F5D58B' : idx % 3 === 1 ? '#FF6B9D' : '#FFF5F0',
      }));
    };

    resize();

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;

      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        else if (s.x > width + 10) s.x = -10;

        const alpha = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(t * 1.9 + s.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [imgState, reducedMotion]);

  if (imgState === 'missing') {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="the-eyes-section"
      className="section-shell viewport-full relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#060814]"
    >
      {/* Background radial starlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(49, 13, 37, 0.45) 0%, rgba(8, 11, 26, 0.94) 58%, #050712 100%)',
        }}
      />

      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="eye-horizontal-clip" clipPathUnits="objectBoundingBox">
            <ellipse id="eye-reveal-ellipse" cx="0.5" cy="0.5" rx="0" ry="0" />
          </clipPath>
        </defs>
      </svg>

      <div
        className="absolute inset-0 h-full w-full overflow-hidden"
        style={{ clipPath: 'url(#eye-horizontal-clip)' }}
      >
        <img
          src={displayUrl || eyeImageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover object-center opacity-40 blur-3xl md:hidden"
        />

        <div
          className={`relative flex h-full w-full items-center justify-center ${
            !reducedMotion ? 'md:animate-hero-drift' : ''
          }`}
        >
          <img
            data-eye-photo
            src={displayUrl || eyeImageUrl}
            alt="In a world full of stars, my favorite view is you"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain object-center opacity-0 md:object-cover"
          />
        </div>

        <div
          data-eye-glow
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 50% at 50% 45%, rgba(245, 213, 139, 0.14) 0%, rgba(255, 107, 157, 0.1) 45%, transparent 78%)',
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060814]/90 via-transparent to-[#060814]/95"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 88% 76% at 50% 48%, transparent 38%, rgba(6, 8, 20, 0.72) 100%)',
          }}
        />
      </div>

          {/* Code-drawn delicate celestial arc frames */}
          <svg
            viewBox="0 0 1440 820"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-45"
          >
            <ellipse
              cx="720"
              cy="410"
              rx="660"
              ry="290"
              fill="none"
              stroke="rgba(245, 213, 139, 0.24)"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <ellipse
              cx="720"
              cy="410"
              rx="590"
              ry="245"
              fill="none"
              stroke="rgba(255, 107, 157, 0.18)"
              strokeWidth="1"
            />
            <line
              x1="120"
              y1="410"
              x2="210"
              y2="410"
              stroke="rgba(245, 213, 139, 0.35)"
              strokeWidth="1"
            />
            <line
              x1="1230"
              y1="410"
              x2="1320"
              y2="410"
              stroke="rgba(245, 213, 139, 0.35)"
              strokeWidth="1"
            />
          </svg>

          {/* Full-screen floating golden & rose particles */}
          <canvas
            ref={irisCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Top subtle label with clear mobile headroom */}
          <p className="relative z-20 mb-auto pt-24 text-xs font-medium tracking-[0.28em] text-[#F5D58B]/90 drop-shadow-[0_2px_10px_rgba(6,8,20,0.85)] sm:pt-16">
            My moon
          </p>

          {/* Bottom cinematic quote floating over measured scrim */}
          <div className="relative z-20 mt-auto flex w-full max-w-4xl flex-col items-center px-6 pb-20 text-center sm:pb-20">
            <h2
              data-eye-caption
              className="font-display text-balance text-2xl font-normal italic leading-snug text-[#FFF5F0] opacity-0 drop-shadow-[0_4px_24px_rgba(4,6,15,0.92)] sm:text-4xl md:text-[2.75rem]"
            >
              “In a world full of stars, my favorite view is you.”
            </h2>

            <div
              data-eye-subtitle
              className="hairline-gold mt-7 w-40 opacity-0"
              aria-hidden="true"
            />
          </div>

    </section>
  );
}
