import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { ParticleBackground } from '../components/ParticleBackground';
import { personalization } from '../config/personalization';
import { useGalleryAssets } from '../hooks/useGalleryAssets';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  pulseConstellationNode,
  revealHeartOutline,
} from '../animations/constellationAnimations';

interface StarNode {
  id: number;
  label: string;
  cx: number;
  cy: number;
}

// 8 points tracing a graceful heart in a 600x460 SVG sky
const HEART_STARS: StarNode[] = [
  { id: 0, label: '01', cx: 300, cy: 138 },
  { id: 1, label: '02', cx: 215, cy: 82 },
  { id: 2, label: '03', cx: 122, cy: 148 },
  { id: 3, label: '04', cx: 158, cy: 268 },
  { id: 4, label: '05', cx: 300, cy: 382 },
  { id: 5, label: '06', cx: 442, cy: 268 },
  { id: 6, label: '07', cx: 478, cy: 148 },
  { id: 7, label: '08', cx: 385, cy: 82 },
];

const getPhotoTileBounds = (index: number) => ({
  x: (index % 6) * 100 + 1,
  y: Math.floor(index / 6) * 88 + 1,
});

const COMPLETE_HEART_PATH =
  'M300 138 C282 96 244 76 215 82 C164 92 122 118 122 148 C122 204 140 242 158 268 C196 322 256 356 300 382 C344 356 404 322 442 268 C460 242 478 204 478 148 C478 118 436 92 385 82 C356 76 318 96 300 138 Z';

export function ConstellationSection() {
  const reducedMotion = useReducedMotion();
  const photos = useGalleryAssets();
  const photoTiles = photos.slice(0, 30);
  const photoClipId = useId().replace(/:/g, '');
  const [activatedIds, setActivatedIds] = useState<number[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const selectedPhoto =
    selectedId !== null && photos.length > 0 ? photos[selectedId % photos.length] : null;

  const starRefs = useRef<Array<SVGGElement | null>>([]);
  const heartPathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (activatedIds.length === HEART_STARS.length && !isComplete) {
      setIsComplete(true);
      revealHeartOutline(heartPathRef.current, reducedMotion);
    }
  }, [activatedIds.length, isComplete, reducedMotion]);

  const handleStarClick = (id: number) => {
    setSelectedId(id);
    pulseConstellationNode(starRefs.current[id], reducedMotion);
    setActivatedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleReset = () => {
    setActivatedIds([]);
    setSelectedId(null);
    setIsComplete(false);
    setStageTilt({ rx: 0, ry: 0 });
    if (heartPathRef.current) {
      heartPathRef.current.style.opacity = '0';
    }
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setStageTilt({ rx: -py * 7, ry: px * 9 });
  };

  const configuredMessages = personalization.constellationMessages;
  const activeMessage =
    selectedId !== null ? configuredMessages[selectedId]?.trim() || '' : '';
  const finalMessage =
    personalization.constellationFinalMessage.trim() ||
    'Every star found its way back to you.';

  // Draw golden links sequentially between adjacent activated stars
  const activePairs: Array<[StarNode, StarNode]> = [];
  for (let i = 0; i < HEART_STARS.length; i++) {
    const nextIdx = (i + 1) % HEART_STARS.length;
    if (activatedIds.includes(i) && activatedIds.includes(nextIdx)) {
      activePairs.push([HEART_STARS[i], HEART_STARS[nextIdx]]);
    }
  }

  return (
    <section
      id="constellation-section"
      className="section-shell relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#080B1A] via-[#060918] to-[#0E0B20] px-6 py-24 sm:py-32"
    >
      {/* Hundreds of subtle stars & slow drifting particles */}
      <ParticleBackground mode="stars" density={115} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-1000"
        style={{
          opacity: isComplete ? 0.55 : 0.22,
          background:
            'radial-gradient(circle, rgba(255, 107, 157, 0.35) 0%, rgba(245, 213, 139, 0.16) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
          Our Constellation
        </p>
        <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
          Connect the Stars Written for Us
        </h2>
        <p className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[#FFF5F0]/70 sm:text-base">
          Tap each glowing star to light up a memory and form the heart.
        </p>

        {/* Quiet progress text (no pill capsule) */}
        <div className="mt-5 flex items-center gap-3 text-xs tracking-[0.16em] text-[#F5D58B]/80 tabular-nums">
          <span>
            {activatedIds.length} / {HEART_STARS.length} stars lit
          </span>
          {activatedIds.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-[#FFF5F0]/65 transition-colors hover:text-[#F5D58B]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset sky
              </button>
            </>
          )}
        </div>

        {/* Interactive 3D SVG Heart Constellation */}
        <motion.div
          onPointerMove={handleStagePointerMove}
          onPointerLeave={() => setStageTilt({ rx: 0, ry: 0 })}
          animate={{
            rotateX: stageTilt.rx,
            rotateY: stageTilt.ry,
            scale: isComplete ? 1.018 : 1,
          }}
          transition={{ type: 'spring', stiffness: 110, damping: 18, mass: 0.8 }}
          className={`constellation-stage relative mt-8 w-full max-w-[600px] ${
            isComplete && !reducedMotion ? 'constellation-complete-stage' : ''
          }`}
          style={{ transformPerspective: 1200, transformStyle: 'preserve-3d' }}
        >
          <svg
            viewBox="0 0 600 440"
            className="h-auto w-full overflow-visible"
            role="group"
            aria-label="Interactive heart constellation sky"
          >
            <defs>
              <filter id="star-glow" x="-120%" y="-120%" width="340%" height="340%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="constellation-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D58B" />
                <stop offset="50%" stopColor="#FFF5F0" />
                <stop offset="100%" stopColor="#FF6B9D" />
              </linearGradient>
              <radialGradient id="constellation-core" cx="50%" cy="42%" r="68%">
                <stop offset="0%" stopColor="#FFF5F0" stopOpacity="0.9" />
                <stop offset="38%" stopColor="#FF8FB2" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#310D25" stopOpacity="0" />
              </radialGradient>
              <clipPath id={photoClipId}>
                <path d={COMPLETE_HEART_PATH} />
              </clipPath>
            </defs>

            {photoTiles.length > 0 && (
              <g
                clipPath={`url(#${photoClipId})`}
                aria-hidden="true"
                className={isComplete ? 'constellation-photo-reveal' : 'transition-opacity duration-1000'}
                opacity={isComplete ? 1 : 0.42}
              >
                {photoTiles.map((photo, index) => (
                  <image
                    key={photo.id}
                    href={photo.url}
                    {...getPhotoTileBounds(index)}
                    width="98"
                    height="86"
                    preserveAspectRatio="xMidYMid slice"
                  />
                ))}
                <rect
                  x="0"
                  y="0"
                  width="600"
                  height="440"
                  fill="#160713"
                  opacity={isComplete ? 0.2 : 0.82}
                />
              </g>
            )}

            {selectedPhoto && (
              <g
                clipPath={`url(#${photoClipId})`}
                aria-hidden="true"
                className={reducedMotion ? undefined : 'constellation-selected-photo'}
              >
                <image
                  href={selectedPhoto.url}
                  x="220"
                  y="158"
                  width="160"
                  height="124"
                  preserveAspectRatio="xMidYMid meet"
                />
                <rect
                  x="220"
                  y="158"
                  width="160"
                  height="124"
                  rx="6"
                  fill="none"
                  stroke="#FFF5F0"
                  strokeWidth="3"
                  filter="url(#star-glow)"
                />
              </g>
            )}

            {isComplete && (
                <ellipse
                  cx="300"
                  cy="238"
                  rx="112"
                  ry="118"
                  fill="url(#constellation-core)"
                  opacity="0.24"
                  className={reducedMotion ? undefined : 'constellation-inner-glow'}
                />
            )}

            {/* Faint guide constellation lines */}
            {HEART_STARS.map((star, idx) => {
              const next = HEART_STARS[(idx + 1) % HEART_STARS.length];
              return (
                <line
                  key={`guide-${idx}`}
                  x1={star.cx}
                  y1={star.cy}
                  x2={next.cx}
                  y2={next.cy}
                  stroke="rgba(245, 213, 139, 0.14)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
              );
            })}

            {/* Illuminated golden connections */}
            {activePairs.map(([a, b]) => (
              <line
                key={`active-${a.id}-${b.id}`}
                x1={a.cx}
                y1={a.cy}
                x2={b.cx}
                y2={b.cy}
                stroke="url(#constellation-gold)"
                strokeWidth="2.2"
                filter="url(#star-glow)"
                className="transition-opacity duration-700"
              />
            ))}

            {/* Complete glowing heart curve drawn when all stars are lit */}
            <path
              ref={heartPathRef}
              d={COMPLETE_HEART_PATH}
              fill="none"
              stroke="url(#constellation-gold)"
              strokeWidth="2.6"
              filter="url(#star-glow)"
              opacity="0"
            />

            {/* Interactive Star Nodes */}
            {HEART_STARS.map((star) => {
              const active = activatedIds.includes(star.id);
              const selected = selectedId === star.id;

              return (
                <g
                  key={star.id}
                  ref={(el) => {
                    starRefs.current[star.id] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Activate star ${star.label}`}
                  onClick={() => handleStarClick(star.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleStarClick(star.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {/* Generous mobile touch target */}
                  <circle cx={star.cx} cy={star.cy} r="28" fill="transparent" />

                    {active && !reducedMotion && (
                      <circle
                        cx={star.cx}
                        cy={star.cy}
                        r="13"
                        fill="none"
                        stroke="#FFF5F0"
                        strokeWidth="0.8"
                        className="constellation-star-ripple"
                      />
                    )}

                  {/* Outer soft halo when lit */}
                  <circle
                    cx={star.cx}
                    cy={star.cy}
                    r={selected ? 22 : active ? 16 : 11}
                    fill={active ? 'rgba(255, 107, 157, 0.25)' : 'rgba(245, 213, 139, 0.1)'}
                    className="transition-all duration-500"
                  />

                  {/* Subtle selection ring */}
                  {selected && (
                    <circle
                      cx={star.cx}
                      cy={star.cy}
                      r="20"
                      fill="none"
                      stroke="rgba(245, 213, 139, 0.72)"
                      strokeWidth="1"
                    />
                  )}

                  {/* Four-point star core */}
                  <path
                    transform={`translate(${star.cx}, ${star.cy}) scale(${active ? 1.25 : 0.85})`}
                    d="M0,-12 L2.8,-2.8 L12,0 L2.8,2.8 L0,12 L-2.8,2.8 L-12,0 L-2.8,-2.8 Z"
                    fill={active ? '#FFF5F0' : '#F5D58B'}
                    filter={active ? 'url(#star-glow)' : undefined}
                    className="transition-all duration-300"
                  />

                  {/* Quiet numerical label */}
                  <text
                    x={star.cx}
                    y={star.cy + 30}
                    textAnchor="middle"
                    fill={active ? 'rgba(245,213,139,0.92)' : 'rgba(255,245,240,0.45)'}
                    fontSize="11"
                    fontFamily="Poppins, sans-serif"
                    letterSpacing="1.5"
                  >
                    {star.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </motion.div>

        {/* Message Display Panel */}
        <div className="mt-8 min-h-[112px] w-full max-w-xl">
          <AnimatePresence mode="wait">
            {isComplete ? (
              <motion.div
                key="constellation-complete"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45 }}
                className="romantic-glass rounded-2xl px-7 py-6 text-center"
              >
                <p className="text-[11px] font-medium tracking-[0.24em] text-[#F5D58B]">
                  Constellation Complete
                </p>
                <p className="font-display mt-3 text-2xl italic leading-snug text-[#FFF5F0]">
                  {finalMessage}
                </p>
                {selectedId !== null && (
                  <div className="mt-5 border-t border-[#FFF5F0]/10 pt-4">
                    <p className="text-[11px] font-medium tracking-[0.2em] text-[#F5D58B]">
                      Star {HEART_STARS[selectedId].label}
                    </p>
                    <p className="font-display mt-2 text-lg italic leading-relaxed text-[#FFF5F0]/85">
                      {activeMessage ||
                        (import.meta.env.DEV
                          ? `Add your note for Star ${HEART_STARS[selectedId].label} inside constellationMessages in src/config/personalization.ts.`
                          : 'This star glows quietly in your sky.')}
                    </p>
                  </div>
                )}
              </motion.div>
            ) : selectedId !== null ? (
              <motion.div
                key={`star-msg-${selectedId}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="romantic-glass rounded-2xl px-7 py-6 text-center"
              >
                <p className="text-[11px] font-medium tracking-[0.24em] text-[#F5D58B]">
                  Star {HEART_STARS[selectedId].label}
                </p>
                {activeMessage ? (
                  <p className="font-display mt-2.5 text-xl italic leading-relaxed text-[#FFF5F0]">
                    “{activeMessage}”
                  </p>
                ) : (
                  <p className="mt-2.5 text-sm font-light text-[#FFF5F0]/70">
                    {import.meta.env.DEV
                      ? `Add your note for Star ${HEART_STARS[selectedId].label} inside constellationMessages in src/config/personalization.ts.`
                      : 'This star glows quietly in your sky.'}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.p
                key="star-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-4 text-xs font-light tracking-[0.18em] text-[#FFF5F0]/45"
              >
                Choose any star above to begin
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
