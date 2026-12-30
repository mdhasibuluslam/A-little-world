import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AnimatedHeart } from '../components/AnimatedHeart';
import { ParticleBackground } from '../components/ParticleBackground';
import { personalization } from '../config/personalization';
import { useGalleryAssets } from '../hooks/useGalleryAssets';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const HEARTBEAT_FRAME_THEMES = [
  {
    name: 'Golden Arch',
    frameClass: 'rounded-t-[44px] rounded-b-[18px]',
    frameAnimation: 'animate-heartbeat-frame-gold',
    accent: '#F5D58B',
  },
  {
    name: 'Rose Jewel',
    frameClass: 'rounded-[28px_10px_28px_10px]',
    frameAnimation: 'animate-heartbeat-frame-rose',
    accent: '#FF8FB2',
  },
  {
    name: 'Ivory Classic',
    frameClass: 'rounded-[20px]',
    frameAnimation: 'animate-heartbeat-frame-ivory',
    accent: '#FFF5F0',
  },
  {
    name: 'Crimson Diamond',
    frameClass: 'rounded-[12px_36px_12px_36px]',
    frameAnimation: 'animate-heartbeat-frame-diamond',
    accent: '#FF6B9D',
  },
  {
    name: 'Velvet Window',
    frameClass: 'rounded-[42px]',
    frameAnimation: 'animate-heartbeat-frame-velvet',
    accent: '#DDA6C1',
  },
  {
    name: 'Aurora Frame',
    frameClass: 'rounded-[16px_16px_38px_38px]',
    frameAnimation: 'animate-heartbeat-frame-aurora',
    accent: '#FBE9B7',
  },
] as const;

export function HeartbeatSection() {
  const reducedMotion = useReducedMotion();
  const photos = useGalleryAssets();
  const [beatCount, setBeatCount] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [waves, setWaves] = useState<number[]>([]);
  const [photoRatio, setPhotoRatio] = useState(0.8);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerParticleBurst = () => {
    if (reducedMotion) return;
    const canvas = burstCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(rect.width, 1) * dpr;
    canvas.height = Math.max(rect.height, 1) * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const colors = ['#FF6B9D', '#FFA8C5', '#F5D58B', '#FFF5F0'];

    const fresh: SparkParticle[] = Array.from({ length: 34 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 34 + Math.random() * 0.18;
      const speed = 2.2 + Math.random() * 3.8;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 2.8,
        alpha: 1,
        color: colors[idx % colors.length],
      };
    });

    particlesRef.current = [...particlesRef.current.slice(-80), ...fresh];

    if (rafRef.current !== null) return;

    const step = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      const next: SparkParticle[] = [];

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.alpha -= 0.022;

        if (p.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          next.push(p);
        }
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handleHeartTap = () => {
    const id = Date.now() + Math.random();
    setBeatCount((c) => c + 1);
    setPulseKey((k) => k + 1);
    setWaves((prev) => [...prev.slice(-3), id]);
    triggerParticleBurst();

    window.setTimeout(() => {
      setWaves((prev) => prev.filter((item) => item !== id));
    }, 1450);
  };

  const heartbeatNotes = personalization.heartbeatNotes.filter(
    ({ nickname, note }) => nickname.trim() || note.trim()
  );
  const noteIndex = heartbeatNotes.length > 0 ? (beatCount - 1) % heartbeatNotes.length : -1;
  const activeNote = noteIndex >= 0 ? heartbeatNotes[noteIndex] : null;
  const activePhoto = beatCount > 0 && photos.length > 0 ? photos[(beatCount - 1) % photos.length] : null;
  const activeTheme = HEARTBEAT_FRAME_THEMES[beatCount > 0 ? (beatCount - 1) % HEARTBEAT_FRAME_THEMES.length : 0];
  const safeRatio = Math.min(Math.max(photoRatio, 0.42), 2.4);
  const frameMaxWidth = typeof window !== 'undefined' && window.innerWidth < 640 ? 280 : 360;
  const frameMaxHeight = typeof window !== 'undefined' && window.innerWidth < 640 ? 230 : 270;
  let frameWidth = frameMaxHeight * safeRatio;
  let frameHeight = frameMaxHeight;
  if (frameWidth > frameMaxWidth) {
    frameWidth = frameMaxWidth;
    frameHeight = frameMaxWidth / safeRatio;
  }

  return (
    <section
      id="heartbeat-section"
      className="section-shell relative flex min-h-[86svh] flex-col items-center justify-center overflow-hidden px-6 py-24 sm:py-32"
      style={{
        background:
          'radial-gradient(ellipse 75% 65% at 50% 48%, #4C1236 0%, #310D25 48%, #160713 100%)',
      }}
    >
      <ParticleBackground mode="ambient" density={34} />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
          Heartbeat Surprise
        </p>
        <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
          Every Beat Belongs to You
        </h2>
        <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#FFF5F0]/74 sm:text-base">
          Tap the heart for a new photo and a little reminder of how much you mean to me.
        </p>

        {/* Interactive Heart Stage */}
        <div className="relative mt-14 flex h-[280px] w-[280px] items-center justify-center sm:h-[320px] sm:w-[320px]">
          {/* Radial spark burst canvas */}
          <canvas
            ref={burstCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-24%] h-[148%] w-[148%]"
          />

          {/* Expanding circular light waves */}
          {waves.map((waveId) => (
            <span
              key={waveId}
              aria-hidden="true"
              className="animate-wave-expand pointer-events-none absolute h-32 w-32 rounded-full border border-[#F5D58B]/55 shadow-[0_0_24px_rgba(255,107,157,0.45)]"
            />
          ))}

          {/* Interactive 3D-styled Glowing Heart */}
          <button
            type="button"
            onClick={handleHeartTap}
            aria-label="Tap heart to reveal a photo and love note"
            className="group relative z-10 cursor-pointer rounded-full p-4 transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-offset-8"
          >
            <div
              key={pulseKey}
              className={pulseKey > 0 && !reducedMotion ? 'animate-heartbeat-strong' : ''}
            >
              <AnimatedHeart size={156} variant="crimson" glow pulse={pulseKey === 0} />
            </div>
          </button>
        </div>

        {/* Surprise Message Reveal */}
        <div className="mt-4 min-h-[112px] w-full max-w-xl">
          <AnimatePresence mode="wait">
            {beatCount > 0 ? (
              <motion.div
                key={`beat-msg-${noteIndex}`}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45 }}
                className="heartbeat-note relative overflow-hidden rounded-[26px] px-5 py-5 sm:px-7 sm:py-6"
              >
                {activePhoto && (
                  <motion.div
                    key={`photo-${beatCount}`}
                    initial={{
                      opacity: 0,
                      y: 18,
                      scale: 0.82,
                      rotate: (beatCount % 2 === 0 ? -1 : 1) * 4,
                    }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 16, delay: 0.08 }}
                    className={`heartbeat-photo-wrap relative mx-auto mb-5 ${activeTheme.frameAnimation} ${activeTheme.frameClass}`}
                    style={{
                      width: `${Math.round(frameWidth)}px`,
                      height: `${Math.round(frameHeight)}px`,
                      border: `2px solid ${activeTheme.accent}`,
                      boxShadow: `0 24px 60px rgba(8, 3, 12, 0.72), 0 0 30px ${activeTheme.accent}38`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 z-30 border border-white/12"
                      style={{ borderRadius: 'inherit' }}
                    />
                    <img
                      src={activePhoto.url}
                      alt={activePhoto.caption || `Memory ${beatCount}`}
                      onLoad={(event) => {
                        const image = event.currentTarget;
                        if (image.naturalWidth > 0 && image.naturalHeight > 0) {
                          setPhotoRatio(image.naturalWidth / image.naturalHeight);
                        }
                      }}
                      className={`relative z-10 h-full w-full object-contain ${activeTheme.frameClass}`}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#080B1A]/72 px-3 py-1 text-[9px] font-medium tracking-[0.18em] text-[#FFF5F0]/80 backdrop-blur-md"
                    >
                      {activeTheme.name} · {String((beatCount - 1) % photos.length + 1).padStart(2, '0')}
                    </span>
                  </motion.div>
                )}
                {activeNote ? (
                  <>
                    <p className="text-xs font-medium tracking-[0.16em] text-[#F5D58B]">
                      {activeNote.nickname}
                    </p>
                    <p className="font-display mt-2 text-xl italic leading-relaxed text-[#FFF5F0] sm:text-2xl">
                      {activeNote.note}
                    </p>
                    <p className="mt-3 text-[10px] tracking-[0.18em] text-[#FFF5F0]/50">
                      {noteIndex + 1} / {heartbeatNotes.length}
                    </p>
                  </>
                ) : (
                  <p className="font-display text-xl italic text-[#FFF5F0]/90">
                    Still beating louder whenever you are near.
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.p
                key="tap-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-4 text-xs font-light tracking-[0.18em] text-[#F5D58B]/70"
              >
                Tap the heart above
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
