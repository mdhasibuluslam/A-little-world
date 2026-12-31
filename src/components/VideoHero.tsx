import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown } from 'lucide-react';
import { ParticleBackground } from './ParticleBackground';
import { ASSET_PATHS, personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { runHeroReveal } from '../animations/heroAnimations';
import { ShapeFireworks } from './ShapeFireworks';

interface VideoHeroProps {
  hasEntered: boolean;
}

export function VideoHero({ hasEntered }: VideoHeroProps) {
  const heroVideoUrl = ASSET_PATHS.heroVideo;
  const heroPosterUrl = ASSET_PATHS.heroPoster;
  const containerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const backdropVideoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number } | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Track viewport size for exact rotated edge-to-edge fit
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Play video once user enters welcome screen — never restarts on scroll
  useEffect(() => {
    if (!hasEntered) return;
    const vid = videoRef.current;
    if (vid && !videoError) {
      vid.play().catch(() => {
        vid.muted = true;
        vid.play().catch(() => {});
      });
    }
    const bgVid = backdropVideoRef.current;
    if (bgVid && !videoError) {
      bgVid.play().catch(() => {});
    }
  }, [hasEntered, heroVideoUrl, videoError]);

  // GSAP timed typography reveal after welcome transition
  useEffect(() => {
    if (!hasEntered || !containerRef.current) return;
    return runHeroReveal(containerRef.current, reducedMotion);
  }, [hasEntered, reducedMotion]);

  // Subtle mouse parallax on desktop
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const onMove = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx * -6, y: ny * -5 });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reducedMotion]);

  // Determine video rotation angle (default 0° keeps upright videos upright)
  const configRot = personalization.heroVideoRotation;
  const effectiveRotation = configRot === 'auto' ? 0 : configRot;

  const isQuarterTurn = effectiveRotation === 90 || effectiveRotation === -90;

  // Compute effective fit mode
  const configuredFit = personalization.heroVideoFit;
  let effectiveFit: 'cover' | 'contain' = 'cover';
  if (configuredFit === 'contain') {
    effectiveFit = 'contain';
  } else if (configuredFit === 'cover') {
    effectiveFit = 'cover';
  } else if (videoDims) {
    const effW = isQuarterTurn ? videoDims.h : videoDims.w;
    const effH = isQuarterTurn ? videoDims.w : videoDims.h;
    const mismatch = Math.max(
      (effW / effH) / (viewport.w / Math.max(viewport.h, 1)),
      (viewport.w / Math.max(viewport.h, 1)) / (effW / effH)
    );
    effectiveFit = mismatch > 1.4 ? 'contain' : 'cover';
  }

  const showBlurredBackdrop = effectiveFit === 'contain' && videoReady && !videoError;

  // Exact CSS transform style swapping width/height on ±90deg so the full video fills 100vw × 100vh cleanly
  const videoTransformStyle: CSSProperties = isQuarterTurn
    ? {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: `${viewport.h}px`,
        height: `${viewport.w}px`,
        maxWidth: 'none',
        maxHeight: 'none',
        transform: `translate(-50%, -50%) rotate(${effectiveRotation}deg)`,
        transformOrigin: 'center center',
      }
    : {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        transform: effectiveRotation === 180 ? 'rotate(180deg)' : undefined,
        transformOrigin: 'center center',
      };

  const handleScrollDown = () => {
    const next =
      document.getElementById('the-eyes-section') || document.getElementById('memories-section');
    if (next) {
      next.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const girlfriendName = personalization.girlfriendName.trim();

  return (
    <section
      ref={containerRef}
      id="hero-section"
      className="section-shell relative flex h-[100svh] min-h-[580px] flex-col items-center justify-end overflow-hidden bg-[#080B1A]"
    >
      {/* Animated fallback midnight atmosphere behind/without video */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(49, 13, 37, 0.72) 0%, rgba(16, 21, 45, 0.92) 52%, #080B1A 100%)',
        }}
      />

      {/* Lush ambient blurred matching video filling empty sides when in contain mode */}
      {showBlurredBackdrop && (
        <video
          ref={backdropVideoRef}
          src={heroVideoUrl}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          style={
            isQuarterTurn
              ? {
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: `${viewport.h * 1.15}px`,
                  height: `${viewport.w * 1.15}px`,
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(-50%, -50%) rotate(${effectiveRotation}deg)`,
                }
              : undefined
          }
          className={`pointer-events-none object-cover opacity-55 blur-3xl ${
            isQuarterTurn ? '' : 'absolute inset-0 h-full w-full scale-125'
          }`}
        />
      )}

      {/* Original HTML5 Hero Video — untouched frames, full duration, rotated cleanly to fill 100% */}
      {!videoError && (
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.015)`,
            transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 1s ease',
          }}
        >
          <video
            ref={videoRef}
            src={heroVideoUrl}
            poster={heroPosterUrl}
            muted
            loop
            playsInline
            preload="auto"
            style={videoTransformStyle}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setVideoDims({ w: v.videoWidth || 16, h: v.videoHeight || 9 });
            }}
            onCanPlay={() => {
              setVideoReady(true);
              setVideoError(false);
            }}
            onTimeUpdate={(e) => {
              const bg = backdropVideoRef.current;
              if (
                bg &&
                showBlurredBackdrop &&
                Math.abs(bg.currentTime - e.currentTarget.currentTime) > 0.35
              ) {
                bg.currentTime = e.currentTarget.currentTime;
              }
            }}
            onError={() => {
              setVideoError(true);
              setVideoReady(false);
            }}
            className={effectiveFit === 'contain' ? 'object-contain' : 'object-cover'}
          />
        </div>
      )}

      {/* Measured contrast scrims keeping the face bright & clear while text stays razor sharp below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080B1A]/50 via-transparent to-[#080B1A]/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 84% at 50% 42%, transparent 32%, rgba(8, 11, 26, 0.68) 100%)',
        }}
      />

      {/* Floating particles, rose petals, mini hearts & golden sparkles */}
      <ParticleBackground mode="hero" density={44} className="z-10" />

      {hasEntered && (
        <ShapeFireworks
          initialVolley={3}
          steadyCount={3}
          className="hero-shape-fireworks"
        />
      )}

      {/* Hero Typography anchored gracefully in the lower half so faces remain clearly visible */}
      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 pb-24 text-center sm:pb-28">
        <p
          data-hero-kicker
          data-hero-line
          className="mb-3 text-xs font-medium tracking-[0.28em] text-[#F5D58B] drop-shadow-[0_2px_12px_rgba(8,11,26,0.9)] sm:text-sm"
        >
          December 31 · Midnight into Forever
        </p>

        <h1
          data-hero-title
          data-hero-line
          className="hero-headline font-display text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-[#FFF5F0] drop-shadow-[0_6px_30px_rgba(8,11,26,0.88)] sm:text-6xl md:text-7xl"
        >
          <span className="text-gold-shimmer animate-gold-shimmer">HAPPY NEW YEAR</span>{' '}
          <span className="text-[#FFF5F0]">2027</span>
        </h1>

        <p
          data-hero-subtitle
          data-hero-line
          className="mt-4 max-w-xl font-display text-base font-normal italic leading-relaxed text-[#FFF5F0]/92 drop-shadow-[0_4px_18px_rgba(8,11,26,0.9)] sm:text-2xl"
        >
          My Love, My Favorite Person, My Everything.
        </p>

        {girlfriendName && (
          <p
            data-hero-name
            data-hero-line
            className="mt-3 text-sm font-light tracking-[0.16em] text-[#FFA8C5]"
          >
            Always yours — {girlfriendName}
          </p>
        )}

      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        data-hero-scroll
        onClick={handleScrollDown}
        className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5 text-center text-[#FFF5F0]/80 transition-colors hover:text-[#F5D58B] sm:bottom-6"
      >
        <span className="text-[10px] font-medium tracking-[0.22em] whitespace-nowrap sm:text-[11px]">
          SCROLL TO DISCOVER OUR LITTLE WORLD
        </span>
        <ChevronDown className="h-4 w-4 text-[#F5D58B] animate-scroll-cue" />
      </button>
    </section>
  );
}
