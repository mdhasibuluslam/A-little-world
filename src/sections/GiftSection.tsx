import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GiftBox } from '../components/GiftBox';
import { ParticleBackground } from '../components/ParticleBackground';
import { ASSET_PATHS, personalization } from '../config/personalization';
import { useGalleryAssets } from '../hooks/useGalleryAssets';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface GiftSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  alpha: number;
  color: string;
  isHeart: boolean;
}

export function GiftSection() {
  const galleryPhotos = useGalleryAssets();
  const surpriseImageUrl =
    galleryPhotos.find(
      ({ filename }) => filename === 'WhatsApp Image 2026-12-27 at 9.53.21 PM.jpeg'
    )?.url ?? ASSET_PATHS.surpriseImage;
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const [imageRatio, setImageRatio] = useState(0.8);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Probe optional surprise image
  useEffect(() => {
    setImageLoaded(false);
    const probe = new Image();
    probe.onload = () => {
      setImageLoaded(true);
    };
    probe.onerror = () => {
      setImageLoaded(false);
    };
    probe.src = surpriseImageUrl;
  }, [surpriseImageUrl]);

  const spawnGiftBurst = () => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(rect.width, 1) * dpr;
    canvas.height = Math.max(rect.height, 1) * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = rect.width / 2;
    const cy = rect.height * 0.56;
    const colors = ['#F5D58B', '#FBE9B7', '#FF6B9D', '#FFA8C5', '#FFF5F0'];

    const sparks: GiftSpark[] = Array.from({ length: 64 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
      const speed = 4.2 + Math.random() * 5.8;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        gravity: 0.11 + Math.random() * 0.05,
        size: 3 + Math.random() * 4.5,
        alpha: 1,
        color: colors[i % colors.length],
        isHeart: i % 5 === 0,
      };
    });

    const frame = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = 0;

      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += s.gravity;
        s.vx *= 0.99;
        s.alpha -= 0.014;

        if (s.alpha > 0.02) {
          alive += 1;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = s.color;

          if (s.isHeart) {
            const h = s.size * 1.1;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.5);
            ctx.bezierCurveTo(-h * 1.3, -h * 0.3, -h * 0.8, -h * 1.4, 0, -h * 0.5);
            ctx.bezierCurveTo(h * 0.8, -h * 1.4, h * 1.3, -h * 0.3, 0, h * 0.5);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, s.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (alive > 0) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    requestAnimationFrame(frame);
  };

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      window.setTimeout(spawnGiftBurst, 160);
    }
  };

  const surpriseText = personalization.surpriseMessage.trim();
  const safeRatio = Math.min(Math.max(imageRatio, 0.42), 2.4);
  const frameMaxWidth = typeof window !== 'undefined' && window.innerWidth < 640 ? 300 : 420;
  const frameMaxHeight = typeof window !== 'undefined' && window.innerWidth < 640 ? 320 : 360;
  let frameWidth = frameMaxHeight * safeRatio;
  let frameHeight = frameMaxHeight;
  if (frameWidth > frameMaxWidth) {
    frameWidth = frameMaxWidth;
    frameHeight = frameMaxWidth / safeRatio;
  }

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setCardTilt({ rx: -py * 8, ry: px * 10 });
  };

  return (
    <section
      id="gift-section"
      className="section-shell relative flex min-h-[88svh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#160713] via-[#1E0B20] to-[#080B1A] px-6 py-24 sm:py-32"
    >
      <ParticleBackground mode="ambient" density={30} />

      {/* Fountain burst canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
          A Special Gift
        </p>
        <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
          Something Small, Kept Just for You
        </h2>
        <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#FFF5F0]/72 sm:text-base">
          {isOpen ? 'Wrapped with everything I wish I could say aloud.' : 'Tap the ribboned box to lift the lid.'}
        </p>

        {/* 3D Gift Box Stage */}
        <div className="mt-16 flex flex-col items-center">
          <GiftBox isOpen={isOpen} onToggle={handleToggle} />
          <span className="mt-4 text-[11px] font-medium tracking-[0.2em] text-[#F5D58B]/75">
            {isOpen ? 'Tap box to wrap again' : 'Tap to unwrap'}
          </span>
        </div>

        {/* Revealed Surprise Card */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.82, rotateX: -18, rotateY: 8 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: cardTilt.rx, rotateY: cardTilt.ry, rotateZ: 0 }}
              exit={{ opacity: 0, y: 12, scale: 0.92, rotateX: 8, rotateY: -5 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={() => setCardTilt({ rx: 0, ry: 0 })}
              className="gift-surprise-card mt-10 flex w-full max-w-lg flex-col items-center rounded-[28px] p-5 text-center sm:p-7"
              style={{ transformPerspective: 1100, transformStyle: 'preserve-3d' }}
            >
              {imageLoaded && (
                <div
                  className="gift-photo-frame relative mb-6 overflow-hidden rounded-[22px]"
                  style={{
                    width: `${Math.round(frameWidth)}px`,
                    height: `${Math.round(frameHeight)}px`,
                    maxWidth: '100%',
                  }}
                >
                  <span aria-hidden="true" className="gift-photo-sheen" />
                  <span aria-hidden="true" className="gift-photo-corner gift-photo-corner-tl" />
                  <span aria-hidden="true" className="gift-photo-corner gift-photo-corner-tr" />
                  <span aria-hidden="true" className="gift-photo-corner gift-photo-corner-bl" />
                  <span aria-hidden="true" className="gift-photo-corner gift-photo-corner-br" />
                  <img
                    src={surpriseImageUrl}
                    alt="A favorite photo of us together"
                    referrerPolicy="no-referrer"
                    onLoad={(event) => {
                      const image = event.currentTarget;
                      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
                        setImageRatio(image.naturalWidth / image.naturalHeight);
                      }
                    }}
                    className="relative z-10 h-full w-full object-contain"
                  />
                </div>
              )}

              {surpriseText ? (
                <p className="font-display text-xl italic leading-relaxed text-[#FFF5F0] sm:text-2xl">
                  “{surpriseText}”
                </p>
              ) : (
                <p className="font-display text-xl italic text-[#FFF5F0]/90">
                  My favorite gift going into 2027 is still you.
                </p>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
