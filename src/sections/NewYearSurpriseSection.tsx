import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Rocket } from 'lucide-react';
import { ParticleBackground } from '../components/ParticleBackground';
import { ShapeFireworks, type ShapeFireworksHandle } from '../components/ShapeFireworks';
import { useReducedMotion } from '../hooks/useReducedMotion';

const SURPRISE_PHOTO = '/assets/new-year/surprise-photo.jpg';
const SURPRISE_NOTE = '২০২৭-এর প্রতিটি আলোয়, আমার সবচেয়ে সুন্দর প্রাপ্তি তুমি।';

export function NewYearSurpriseSection() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'ready' | 'launching' | 'revealed'>('ready');
  const [skyBurst, setSkyBurst] = useState(0);
  const timersRef = useRef<number[]>([]);
  const fireworksRef = useRef<ShapeFireworksHandle | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(window.clearTimeout);
    };
  }, []);

  const launchRockets = () => {
    if (phase !== 'ready') return;
    setPhase('launching');

    timersRef.current.push(window.setTimeout(
      () => {
        setSkyBurst(1);
        timersRef.current.push(window.setTimeout(() => {
          setPhase('revealed');
        }, reducedMotion ? 0 : 360));
      },
      reducedMotion ? 0 : 1350
    ));
  };

  return (
    <section
      id="new-year-surprise-section"
      className="section-shell new-year-surprise relative flex flex-col items-center justify-center overflow-hidden px-6 py-24 text-center sm:py-32"
    >
      <ParticleBackground mode="stars" density={48} />

      <div aria-hidden="true" className="surprise-sky-glow" />
      {skyBurst > 0 && (
        <ShapeFireworks
          ref={fireworksRef}
          triggerKey={skyBurst}
          initialVolley={12}
          className="surprise-shape-fireworks"
        />
      )}
      {skyBurst > 0 && (
        <div aria-hidden="true" key={`burst-${skyBurst}`} className="surprise-firework-field">
          {[0, 1, 2].map((burstIndex) => (
            <div
              key={`${skyBurst}-${burstIndex}`}
              className={`surprise-firework surprise-firework-${burstIndex + 1}`}
            >
              {Array.from({ length: 16 }, (_, sparkIndex) => (
                <span key={sparkIndex} style={{ '--spark': sparkIndex } as CSSProperties} />
              ))}
            </div>
          ))}
          {Array.from({ length: 18 }, (_, petalIndex) => (
            <span
              key={`petal-${petalIndex}`}
              className="surprise-falling-petal"
              style={{
                '--petal': petalIndex,
                '--petal-x': (petalIndex * 37) % 100,
              } as CSSProperties}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
        <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
          Wishes Across the Sky
        </p>
        <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
          One Tap, One New Year Surprise
        </h2>
        <p className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[#FFF5F0]/72 sm:text-base">
          Tap once to send three firework rockets into the sky. After the burst, one special photo appears.
        </p>

        <div className={`surprise-launch-stage relative mt-12 flex h-[310px] w-full max-w-xl items-end justify-center sm:h-[350px] ${phase === 'revealed' ? 'surprise-stage-revealed' : ''}`}>
          <div aria-hidden="true" className="launch-moon" />
          <div aria-hidden="true" className="launch-horizon" />

          {phase !== 'revealed' ? (
            <button
              type="button"
              onClick={launchRockets}
              disabled={phase === 'launching'}
              aria-label="Launch all three firework rockets once"
              className={`rocket-bundle ${phase === 'launching' ? 'rocket-bundle-launching' : ''}`}
            >
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={`rocket-launcher rocket-launcher-${index + 1} ${
                    phase === 'launching' ? 'rocket-launching' : ''
                  }`}
                >
                  <span className="rocket-trail" />
                  <span className="rocket-body">
                    <span className="rocket-nose" />
                    <span className="rocket-band" />
                    <span className="rocket-stick" />
                    <span className="rocket-fuse-spark" />
                  </span>
                  <span className="rocket-number">✦</span>
                </span>
              ))}
            </button>
          ) : (
            <motion.article
              initial={{ opacity: 0, scale: 0.5, rotateY: 180, y: 10 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 95, damping: 14 }}
              className="rocket-memory-reveal"
              aria-label="A New Year surprise photo and message"
            >
              <div className="rocket-memory-photo">
                <span aria-hidden="true" className="rocket-reveal-sheen" />
                <img
                  src={SURPRISE_PHOTO}
                  alt="A special New Year memory"
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="rocket-memory-note">{SURPRISE_NOTE}</p>
            </motion.article>
          )}
        </div>

        <p className="mt-4 inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#F5D58B]/75">
          <Rocket className="h-3.5 w-3.5" />
          {phase === 'ready'
            ? 'Tap once to launch all three'
            : phase === 'launching'
              ? 'Watch them fly…'
              : 'One wish, kept just for you'}
        </p>
      </div>
    </section>
  );
}
