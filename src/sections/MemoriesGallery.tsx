import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Expand, Heart, Sparkles } from 'lucide-react';
import { useGalleryAssets } from '../hooks/useGalleryAssets';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { runGalleryEntrance } from '../animations/galleryAnimations';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { ParticleBackground } from '../components/ParticleBackground';

const FALLBACK_CARDS = [
  { id: 'fallback-1', label: '01', title: 'A Quiet Beginning', subtitle: 'Every moment starts here' },
  { id: 'fallback-2', label: '02', title: 'Unforgettable Laughter', subtitle: 'Held inside the heart' },
  { id: 'fallback-3', label: '03', title: 'Still Ahead of Us', subtitle: 'Memories waiting for 2027' },
];

interface CardTheme {
  radiusClass: string;
  borderColor: string;
  shadow: string;
  glowBg: string;
  motionClass: string;
  accent: 'filigree' | 'rose' | 'double' | 'arch' | 'diamond' | 'aurora';
}

const CARD_THEMES: CardTheme[] = [
  {
    radiusClass: 'rounded-[20px]',
    borderColor: 'rgba(245, 213, 139, 0.72)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.85), 0 0 42px rgba(245, 213, 139, 0.28)',
    glowBg: 'radial-gradient(ellipse, rgba(245, 213, 139, 0.42) 0%, transparent 70%)',
    motionClass: 'animate-gallery-a',
    accent: 'filigree',
  },
  {
    radiusClass: 'rounded-[32px_12px_32px_12px]',
    borderColor: 'rgba(255, 107, 157, 0.72)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.85), 0 0 44px rgba(255, 107, 157, 0.32)',
    glowBg: 'radial-gradient(ellipse, rgba(255, 107, 157, 0.44) 0%, transparent 70%)',
    motionClass: 'animate-gallery-b',
    accent: 'rose',
  },
  {
    radiusClass: 'rounded-[18px]',
    borderColor: 'rgba(251, 233, 183, 0.68)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.85), 0 0 40px rgba(245, 213, 139, 0.24)',
    glowBg: 'radial-gradient(ellipse, rgba(251, 233, 183, 0.38) 0%, transparent 70%)',
    motionClass: 'animate-gallery-c',
    accent: 'double',
  },
  {
    radiusClass: 'rounded-t-[44px] rounded-b-[16px]',
    borderColor: 'rgba(255, 245, 240, 0.62)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.85), 0 0 44px rgba(255, 168, 197, 0.28)',
    glowBg: 'radial-gradient(ellipse, rgba(255, 168, 197, 0.4) 0%, transparent 70%)',
    motionClass: 'animate-gallery-d',
    accent: 'arch',
  },
  {
    radiusClass: 'rounded-[16px]',
    borderColor: 'rgba(255, 107, 157, 0.58)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.88), 0 0 48px rgba(140, 29, 79, 0.48)',
    glowBg: 'radial-gradient(ellipse, rgba(232, 71, 126, 0.42) 0%, transparent 70%)',
    motionClass: 'animate-gallery-b',
    accent: 'diamond',
  },
  {
    radiusClass: 'rounded-[14px_34px_14px_34px]',
    borderColor: 'rgba(245, 213, 139, 0.66)',
    shadow: '0 28px 64px rgba(4, 6, 15, 0.85), 0 0 46px rgba(255, 107, 157, 0.28)',
    glowBg: 'radial-gradient(ellipse, rgba(245, 213, 139, 0.36) 0%, rgba(255, 107, 157, 0.22) 48%, transparent 72%)',
    motionClass: 'animate-gallery-a',
    accent: 'aurora',
  },
];

export function MemoriesGallery() {
  const photos = useGalleryAssets();
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [screenW, setScreenW] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const pointerStartX = useRef<number | null>(null);

  const hasPhotos = photos.length > 0;
  const itemCount = hasPhotos ? photos.length : FALLBACK_CARDS.length;

  useEffect(() => {
    const onResize = () => setScreenW(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setActiveIndex((idx) => (itemCount > 0 ? idx % itemCount : 0));
  }, [itemCount]);

  useEffect(() => {
    if (!sectionRef.current) return;
    return runGalleryEntrance(sectionRef.current, reducedMotion);
  }, [reducedMotion]);

  const goNext = useCallback(() => {
    setCardTilt({ rx: 0, ry: 0 });
    setActiveIndex((prev) => (prev + 1) % itemCount);
  }, [itemCount]);

  const goPrev = useCallback(() => {
    setCardTilt({ rx: 0, ry: 0 });
    setActiveIndex((prev) => (prev - 1 + itemCount) % itemCount);
  }, [itemCount]);

  // Fast continuous carousel orbit
  useEffect(() => {
    if (reducedMotion || isPaused || lightboxIndex !== null || itemCount <= 1) return;
    const timer = window.setInterval(goNext, 650);
    return () => window.clearInterval(timer);
  }, [goNext, isPaused, lightboxIndex, reducedMotion, itemCount]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    setIsPaused(true);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current !== null) {
      const dx = e.clientX - pointerStartX.current;
      if (dx < -35) goNext();
      else if (dx > 35) goPrev();
    }
    pointerStartX.current = null;
    setIsPaused(false);
  };

  const handleCenterTilt = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || screenW < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setCardTilt({ rx: -py * 11, ry: px * 13 });
  };

  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > itemCount / 2) diff -= itemCount;
    if (diff < -itemCount / 2) diff += itemCount;
    return diff;
  };

  // Match each card's exact pixel dimensions to its photo's natural aspect ratio
  // so 100% of every photo fills 100% of its card edge-to-edge with zero cropping.
  const isCompact = screenW < 640;
  const maxW = isCompact ? Math.min(screenW * 0.82, 310) : screenW < 1024 ? 430 : 520;
  const maxH = isCompact ? 390 : screenW < 1024 ? 470 : 540;
  const orbitRadiusX = isCompact ? Math.min(screenW * 0.34, 190) : screenW < 1024 ? 390 : 560;
  const orbitRadiusZ = isCompact ? 220 : screenW < 1024 ? 330 : 470;

  const getCardSize = (id: string) => {
    const r = ratios[id] || 0.8;
    const safeR = Math.min(Math.max(r, 0.42), 2.4);
    let w = maxH * safeR;
    let h = maxH;
    if (w > maxW) {
      w = maxW;
      h = maxW / safeR;
    }
    return { width: Math.round(w), height: Math.round(h) };
  };

  return (
    <section
      ref={sectionRef}
      id="memories-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setCardTilt({ rx: 0, ry: 0 });
      }}
      className="section-shell relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#060814] via-[#130C22] to-[#080B1A] px-4 py-24 sm:px-6 sm:py-32"
    >
      {/* Subtle 3D celestial floor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] h-[340px] w-[min(92vw,920px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 65% 42% at 50% 50%, rgba(255, 107, 157, 0.34) 0%, rgba(245, 213, 139, 0.16) 45%, transparent 76%)',
        }}
      />

      <ParticleBackground mode="ambient" density={38} />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <p
          data-gallery-reveal
          className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85"
        >
          Our Little Memories
        </p>

        <h2
          data-gallery-reveal
          className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl"
        >
          Frames Kept Close to the Heart
        </h2>

        <p
          data-gallery-reveal
          className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[#FFF5F0]/72 sm:text-base"
        >
          Every memory framed uniquely in motion — swipe or tap any card to open fullscreen.
        </p>

        {/* True 360-degree 3D orbital carousel */}
        <div
          data-gallery-reveal
          className="carousel-stage orbital-carousel-stage relative mt-14 flex w-full touch-pan-y select-none items-center justify-center"
          style={{ perspective: '1450px' }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
            setIsPaused(false);
          }}
        >
          <div aria-hidden="true" className="orbital-carousel-ring" />
          <div aria-hidden="true" className="orbital-carousel-halo" />
          <div className="preserve-3d relative flex h-full w-full items-center justify-center">
            {(hasPhotos ? photos : FALLBACK_CARDS).map((item, idx) => {
              const diff = getOffset(idx);
              const absDiff = Math.abs(diff);
              const isVisible = true;
              const isCenter = diff === 0;
              const theme = CARD_THEMES[idx % CARD_THEMES.length];

              const size = hasPhotos
                ? getCardSize(item.id)
                : { width: isCompact ? 240 : 320, height: isCompact ? 320 : 410 };

              // Evenly place every card around a wide 360-degree 3D ring.
              const angle = (diff * 360) / itemCount;
              const angleRad = (angle * Math.PI) / 180;
              const depth = Math.cos(angleRad);
              const translateX = Math.sin(angleRad) * orbitRadiusX;
              const translateZ = (depth - 1) * orbitRadiusZ + (isCenter ? 90 : 0);
              const translateY = isCenter ? -6 : Math.abs(depth - 1) * 38 - 10;
              const rotateY = isCenter ? cardTilt.ry : -angle * 0.72;
              const rotateX = isCenter ? cardTilt.rx : 0;
              const scale = isCenter ? 1.09 : Math.max(0.58, 0.62 + ((depth + 1) / 2) * 0.38);
              const opacity = isCenter ? 1 : Math.max(0.18, 0.35 + ((depth + 1) / 2) * 0.62);

              return (
                <div
                  key={item.id}
                  className="absolute flex items-center justify-center"
                  style={{
                    width: `${size.width}px`,
                    height: `${size.height}px`,
                    transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
                    transformStyle: 'preserve-3d',
                    opacity,
                    zIndex: 60 + Math.round(depth * 30),
                    pointerEvents: isVisible ? 'auto' : 'none',
                    transition:
                      isCenter && (cardTilt.rx !== 0 || cardTilt.ry !== 0)
                        ? 'transform 0.14s ease-out, opacity 0.35s ease, width 0.28s ease, height 0.28s ease'
                        : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease, width 0.22s ease, height 0.22s ease',
                  }}
                >
                  {/* Unique ambient floating/swaying wrapper per card */}
                  <div
                    className={`relative h-full w-full ${
                      isCenter && !reducedMotion ? theme.motionClass : ''
                    }`}
                  >
                    {/* Unique outer double-ring offset frame for 'double' theme */}
                    {theme.accent === 'double' && isCenter && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-2.5 border border-[#F5D58B]/38 ${theme.radiusClass}`}
                      />
                    )}

                    {/* Unique outer diamond glow pins for 'diamond' theme */}
                    {theme.accent === 'diamond' && isCenter && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-1.5 -left-1.5 z-20 h-3 w-3 rotate-45 border border-[#F5D58B] bg-[#310D25]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 h-3 w-3 rotate-45 border border-[#F5D58B] bg-[#310D25]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-20 h-3 w-3 rotate-45 border border-[#F5D58B] bg-[#310D25]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-1.5 -right-1.5 z-20 h-3 w-3 rotate-45 border border-[#F5D58B] bg-[#310D25]"
                        />
                      </>
                    )}

                    {/* Unique gold filigree corner brackets for 'filigree' theme */}
                    {theme.accent === 'filigree' && isCenter && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-1.5 -left-1.5 z-20 h-6 w-6 rounded-tl-xl border-t-2 border-l-2 border-[#F5D58B]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-1.5 -right-1.5 z-20 h-6 w-6 rounded-br-xl border-r-2 border-b-2 border-[#F5D58B]"
                        />
                      </>
                    )}

                    <button
                      type="button"
                      onMouseMove={isCenter ? handleCenterTilt : undefined}
                      onMouseLeave={isCenter ? () => setCardTilt({ rx: 0, ry: 0 }) : undefined}
                      onClick={() => {
                        if (isCenter && hasPhotos) {
                          setLightboxIndex(idx);
                        } else {
                          setCardTilt({ rx: 0, ry: 0 });
                          setActiveIndex(idx);
                        }
                      }}
                      aria-label={
                        hasPhotos
                          ? isCenter
                            ? `Open memory ${idx + 1} in fullscreen`
                            : `Focus memory ${idx + 1}`
                          : `Preview card ${idx + 1}`
                      }
                      className={`group relative flex h-full w-full cursor-pointer overflow-hidden focus-visible:outline-offset-4 ${theme.radiusClass}`}
                      style={{
                        border: isCenter
                          ? `1.5px solid ${theme.borderColor}`
                          : '1px solid rgba(245, 213, 139, 0.22)',
                        boxShadow: isCenter
                          ? theme.shadow
                          : '0 22px 46px rgba(4, 6, 15, 0.68)',
                      }}
                    >
                      {/* Unique corner icon badge per theme */}
                      {isCenter && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-3 left-3 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-[#F5D58B]/45 bg-[#080B1A]/70 backdrop-blur-sm"
                        >
                          {theme.accent === 'rose' || theme.accent === 'arch' ? (
                            <Heart className="h-3.5 w-3.5 fill-[#FF6B9D] text-[#FF6B9D]" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 text-[#F5D58B]" />
                          )}
                        </span>
                      )}

                      {/* Expand icon on active photo hover */}
                      {isCenter && hasPhotos && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#F5D58B]/35 bg-[#080B1A]/70 text-[#F5D58B] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
                        >
                          <Expand className="h-3.5 w-3.5" />
                        </span>
                      )}

                      {/* Animated subtle light sheen sweep for center card */}
                      {isCenter && !reducedMotion && (
                        <span
                          aria-hidden="true"
                          className="animate-gallery-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent, rgba(255,245,240,0.18), transparent)',
                          }}
                        />
                      )}

                      {hasPhotos ? (
                        <img
                          src={(item as (typeof photos)[number]).url}
                          alt={
                            (item as (typeof photos)[number]).caption ||
                            `Memory photograph ${idx + 1}`
                          }
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onLoad={(e) => {
                            const img = e.currentTarget;
                            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                              const nextRatio = img.naturalWidth / img.naturalHeight;
                              setRatios((prev) =>
                                prev[item.id] === nextRatio
                                  ? prev
                                  : { ...prev, [item.id]: nextRatio }
                              );
                            }
                          }}
                          className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#310D25]/95 via-[#1B102E] to-[#080B1A] px-8 text-center">
                          <span className="text-[11px] font-medium tracking-[0.22em] text-[#F5D58B]/80">
                            {(item as (typeof FALLBACK_CARDS)[number]).label}
                          </span>
                          <p className="font-display mt-3 text-xl text-[#FFF5F0]/92 sm:text-2xl">
                            {(item as (typeof FALLBACK_CARDS)[number]).title}
                          </p>
                          <p className="mt-2 text-xs font-light text-[#FFF5F0]/55">
                            {(item as (typeof FALLBACK_CARDS)[number]).subtitle}
                          </p>
                        </div>
                      )}
                    </button>

                    {/* Unique colored floor reflection glow beneath each card */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-7 left-[8%] right-[8%] h-7 rounded-full blur-xl"
                      style={{
                        background: isCenter
                          ? theme.glowBg
                          : 'radial-gradient(ellipse, rgba(4, 6, 15, 0.55) 0%, transparent 72%)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active counter & optional caption */}
        <div className="mt-9 flex min-h-[48px] flex-col items-center justify-center gap-1.5">
          {hasPhotos && (
            <span className="text-[11px] font-medium tracking-[0.22em] text-[#F5D58B]/75 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
          )}
          {hasPhotos && photos[activeIndex]?.caption && (
            <p className="font-display text-lg italic text-[#FFF5F0]/92 sm:text-xl">
              {photos[activeIndex].caption}
            </p>
          )}
        </div>

        {/* Manual Navigation Controls */}
        <div className="mt-4 flex items-center gap-5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous memory"
            className="romantic-glass inline-flex h-11 w-11 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#F5D58B]/60 hover:text-[#F5D58B]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2" aria-label="Memory indicators">
            {(hasPhotos ? photos : FALLBACK_CARDS).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCardTilt({ rx: 0, ry: 0 });
                  setActiveIndex(idx);
                }}
                aria-label={`View memory ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? 'w-7 bg-[#F5D58B]'
                    : 'w-1.5 bg-[#FFF5F0]/30 hover:bg-[#FF6B9D]/70'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next memory"
            className="romantic-glass inline-flex h-11 w-11 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#F5D58B]/60 hover:text-[#F5D58B]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
