import { useCallback, useEffect, useRef, useState } from 'react';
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

const CARD_POSITIONS = [0, 1, 2];
const SLICE_POSITIONS = [0, 1, 2, 3, 4, 5];
const TAU = Math.PI * 2;
const STEP = TAU / 3;

export function MemoriesGallery() {
  const photos = useGalleryAssets();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shownRef = useRef<number[]>([]);
  const reducedMotion = useReducedMotion();
  const [imageIndices, setImageIndices] = useState([0, 1, 2]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const imageIndicesRef = useRef(imageIndices);
  const lightboxIndexRef = useRef(lightboxIndex);
  const hasPhotos = photos.length > 0;
  const imageCount = hasPhotos ? photos.length : FALLBACK_CARDS.length;
  imageIndicesRef.current = imageIndices;
  lightboxIndexRef.current = lightboxIndex;

  useEffect(() => {
    if (!sectionRef.current) return;
    return runGalleryEntrance(sectionRef.current, reducedMotion);
  }, [reducedMotion]);

  const openCard = useCallback((cardIndex: number) => {
    if (hasPhotos) setLightboxIndex(imageIndicesRef.current[cardIndex]);
  }, [hasPhotos]);

  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;

    let t = 0;
    let velocity = 0;
    let target = 0;
    let wait = 0;
    let last = performance.now();
    let frameId = 0;
    let front = 0;
    let dragX: number | null = null;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const wave = (cardIndex: number) => {
      if (reducedMotion) return;
      cardRefs.current[cardIndex]?.querySelectorAll('.memory-3d-slice').forEach((slice, index) => {
        slice.animate(
          [
            { transform: 'rotateY(0) translateZ(0)' },
            { transform: 'rotateY(180deg) translateZ(40px)', filter: 'brightness(1.8)', offset: 0.5 },
            { transform: 'rotateY(360deg) translateZ(0)' },
          ],
          { duration: 800, delay: index * 70, easing: 'ease-in-out' }
        );
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !reducedMotion) {
        targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
        targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;
      }

      if (dragX !== null) {
        const delta = event.clientX - dragX;
        t += delta / 150;
        dragX = event.clientX;
      }
    };

    const onPointerUp = () => {
      if (dragX === null) return;
      dragX = null;
      velocity = 0;
      wait = 0;
      target = Math.round(t / STEP) * STEP;
    };

    const onPointerDown = (event: PointerEvent) => {
      dragX = event.clientX;
      velocity = 0;
    };

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;

      if (dragX === null && lightboxIndexRef.current === null && !reducedMotion) {
        if ((wait += dt) > 2.6) {
          wait = 0;
          target += STEP;
        }
        velocity += (target - t) * 38 * dt;
        velocity *= Math.exp(-7.5 * dt);
        t += velocity * dt;
      }

      const currentFront = ((Math.round(t / STEP) % 3) + 3) % 3;
      if (currentFront !== front && Math.abs(t - target) < 0.35) {
        front = currentFront;
        wave(front);
      }

      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;
      world.style.transform = `rotateX(${-mouseY * 12}deg) rotateY(${mouseX * 16}deg)`;

      const radius = (cardRefs.current[0]?.offsetWidth || 220) * 0.9;
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const raw = t - index * STEP;
        const loop = Math.floor((raw + Math.PI) / TAU);
        const angle = raw - loop * TAU;
        const imageIndex = ((index + 3 * loop) % imageCount + imageCount) % imageCount;

        if (shownRef.current[index] !== imageIndex) {
          shownRef.current[index] = imageIndex;
          setImageIndices((current) => {
            if (current[index] === imageIndex) return current;
            const next = [...current];
            next[index] = imageIndex;
            return next;
          });
        }

        const depth = Math.cos(angle);
        const near = Math.max(0, depth);
        const float = reducedMotion ? 0 : Math.sin(now / 700 + index * 2) * 9;
        const x = Math.sin(angle) * radius * 1.15;
        const y = float - Math.pow(near, 4) * 14;
        const z = (depth - 1) * radius + Math.pow(near, 4) * 60;
        const rotateY = Math.sin(angle) * -48;
        const rotateZ = Math.sin(angle) * 7;

        card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`;
        card.style.opacity = String(Math.min(1, (depth + 1) * 1.8));
        card.style.zIndex = String(Math.round(depth * 100) + 100);
        const face = card.querySelector<HTMLElement>('.memory-3d-face');
        if (face) face.style.filter = `brightness(${0.55 + 0.45 * near})`;
        const shine = card.querySelector<HTMLElement>('.memory-3d-shine');
        if (shine) {
          shine.style.setProperty(
            '--shine-position',
            `${50 + Math.sin(angle + mouseX * 2 + now / 1400) * 50}%`
          );
        }
      });

      frameId = window.requestAnimationFrame(animate);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [imageCount, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="memories-section"
      className="section-shell memories-3d-section relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#060814] via-[#130C22] to-[#080B1A] px-4 py-20 sm:px-6 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] h-[340px] w-[min(92vw,920px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 65% 42% at 50% 50%, rgba(255, 107, 157, 0.34) 0%, rgba(245, 213, 139, 0.16) 45%, transparent 76%)',
        }}
      />

      <ParticleBackground mode="stars" density={110} />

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

        <div
          ref={stageRef}
          data-gallery-reveal
          className="memory-3d-stage mt-8"
          aria-label="Three rotating memory cards"
        >
          <div ref={worldRef} className="memory-3d-world">
            {CARD_POSITIONS.map((position) => {
              const imageIndex = imageIndices[position] % imageCount;
              const photo = hasPhotos ? photos[imageIndex] : null;
              const fallback = FALLBACK_CARDS[imageIndex % FALLBACK_CARDS.length];

              return (
                <div
                  key={position}
                  ref={(element) => {
                    cardRefs.current[position] = element;
                  }}
                  className="memory-3d-card"
                  style={{
                    transform: `translate3d(${position === 0 ? 0 : position === 1 ? -180 : 180}px, 0, ${position === 0 ? 170 : -60}px)`,
                    opacity: position === 0 ? 1 : 0.8,
                    zIndex: position === 0 ? 3 : 2,
                  }}
                >
                  <button
                    type="button"
                    className="memory-3d-face"
                    onClick={() => openCard(position)}
                    aria-label={
                      photo
                        ? `Open memory ${imageIndex + 1} in fullscreen`
                        : `${fallback.title}: ${fallback.subtitle}`
                    }
                  >
                    <span className="memory-3d-pic">
                      {photo ? (
                        SLICE_POSITIONS.map((slice) => (
                          <span className="memory-3d-slice" key={slice}>
                            <img
                              src={photo.url}
                              alt={slice === 0 ? photo.caption || `Memory photograph ${imageIndex + 1}` : ''}
                              aria-hidden={slice !== 0}
                              draggable={false}
                              style={{ left: `${-slice * 100}%` }}
                            />
                          </span>
                        ))
                      ) : (
                        <span className="memory-3d-fallback">
                          <small>{fallback.label}</small>
                          <strong>{fallback.title}</strong>
                          <span>{fallback.subtitle}</span>
                        </span>
                      )}
                    </span>
                    <span aria-hidden="true" className="memory-3d-shine" />
                  </button>
                </div>
              );
            })}
          </div>
          <div aria-hidden="true" className="memory-3d-floor-glow" />
        </div>
      </div>

      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
