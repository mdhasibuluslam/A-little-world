import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ParticleBackground } from '../components/ParticleBackground';

export function LoveLetterSection() {
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const timerRef = useRef<number | null>(null);

  const rawMessage = personalization.loveMessage.trim();
  const rawSignature = personalization.signature.trim();
  const hasMessage = rawMessage.length > 0;
  const startTimerRef = useRef<number | null>(null);

  const splitGraphemes = (text: string): string[] => {
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (seg) => seg.segment);
    }
    return Array.from(text);
  };

  const stopTyping = () => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTypewriter = () => {
    stopTyping();
    if (!hasMessage) {
      setTypedText('');
      setTypingDone(true);
      return;
    }

    if (reducedMotion) {
      setTypedText(rawMessage);
      setTypingDone(true);
      return;
    }

    const graphemes = splitGraphemes(rawMessage);
    setTypedText('');
    setTypingDone(false);
    let idx = 0;

    // Slight pause so the letter paper rises out of the envelope first
    startTimerRef.current = window.setTimeout(() => {
      timerRef.current = window.setInterval(() => {
        idx += 1;
        setTypedText(graphemes.slice(0, idx).join(''));
        if (idx >= graphemes.length) {
          stopTyping();
          setTypingDone(true);
        }
      }, 32);
    }, 580);
  };

  useEffect(() => {
    return () => stopTyping();
  }, []);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    startTypewriter();
  };

  const handleClose = () => {
    stopTyping();
    setIsOpen(false);
    setTypedText('');
    setTypingDone(false);
  };

  return (
    <section
      id="letter-section"
      className="section-shell love-letter-section relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0E0B20] via-[#260C22] to-[#310D25] px-6 py-24 sm:py-32"
    >
      <ParticleBackground mode="ambient" density={28} />
      <div aria-hidden="true" className="love-flame-aura" />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
          A Letter For You
        </p>
        <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
          Sealed With Quiet Words
        </h2>
        <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#FFF5F0]/72 sm:text-base">
          {isOpen ? 'Read slowly, whenever your heart wants to.' : 'Tap the golden seal to open your envelope.'}
        </p>

        {/* Animated Envelope Container */}
        <div className="envelope-wrapper perspective-1200 relative mt-14 flex flex-col items-center">
          <span aria-hidden="true" className="love-envelope-glow" />
          {/* Closed / Opening Envelope */}
          <div className="relative w-full">
            {/* Back envelope body */}
            <div
              className="love-envelope relative mx-auto h-[230px] w-full rounded-[22px] border border-[#FFB36B]/40 shadow-[0_28px_65px_rgba(4,6,15,0.62)] sm:h-[268px]"
              style={{
                background:
                  'linear-gradient(155deg, #6A1D43 0%, #40102D 52%, #1A0916 100%)',
              }}
            >
              {/* Subtle inner gold trim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#FFC16A]/20"
              />

              {/* Diagonal pocket folds */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: 'polygon(0 0, 50% 56%, 0 100%)',
                    background: 'linear-gradient(135deg, rgba(255,140,77,0.10), rgba(18, 5, 14, 0.38))',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: 'polygon(100% 0, 50% 56%, 100% 100%)',
                    background: 'linear-gradient(225deg, rgba(255,188,107,0.10), rgba(18, 5, 14, 0.34))',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                    background: 'linear-gradient(180deg, rgba(111,31,68,0.94), rgba(49,12,35,0.98))',
                  }}
                />
              </div>

              {/* Animated Envelope Flap */}
              <div
                className="absolute inset-x-0 top-0 z-20 origin-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  height: '58%',
                  transform: isOpen ? 'rotateX(175deg)' : 'rotateX(0deg)',
                  zIndex: isOpen ? 5 : 22,
                }}
              >
                <div
                  className="h-full w-full rounded-t-xl border-t border-[#F5D58B]/35"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    background:
                      'linear-gradient(180deg, #8A2E52 0%, #501331 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,193,106,0.38)',
                  }}
                />
              </div>

              {/* Clickable Wax Heart Seal */}
              {!isOpen && (
                <button
                  type="button"
                  onClick={handleOpen}
                  aria-label="Open love letter envelope"
                  className="love-wax-seal group absolute left-1/2 top-[54%] z-30 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFC16A]/75 transition-transform duration-300 hover:scale-108 active:scale-95"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 28%, #FFB45D 0%, #B82A4A 32%, #74152F 68%, #430B20 100%)',
                    boxShadow:
                      '0 12px 34px rgba(4, 6, 15, 0.72), 0 0 34px rgba(255, 107, 157, 0.48), inset 0 2px 8px rgba(255,245,240,0.24)',
                  }}
                >
                  <span aria-hidden="true" className="love-seal-ring" />
                  <svg viewBox="0 0 24 24" className="love-seal-flame h-9 w-9" aria-hidden="true">
                    <path
                      d="M13.2 2.2c.7 4.1-2.1 5.2-1.5 8.1.8-1.2 2.3-2 3.5-3.2 2.5 2.2 4.1 4.7 3.7 7.7-.5 3.6-3.5 6-7.1 6-4.1 0-7.4-2.9-7.4-7 0-3.2 1.8-5.8 4.5-8.1.1 2.7 1.1 4.2 2.3 5.1-.8-3.4.6-6.1 2-8.6Z"
                      fill="#FFF1C8"
                    />
                    <path
                      d="M12.1 10.2c1.6 2.1 2.6 3.4 2.2 5.2-.3 1.5-1.4 2.5-2.9 2.5-1.7 0-3-1.2-3-2.9 0-1.4.8-2.7 2-4.1.1 1.4.6 2.2 1.2 2.8.2-1.3.2-2.3.5-3.5Z"
                      fill="#FF9A68"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Warm Ivory Stationery Paper rising smoothly on open */}
          <motion.div
            initial={false}
            animate={
              isOpen
                ? { opacity: 1, y: -44, scale: 1, rotateZ: 0, pointerEvents: 'auto' }
                : { opacity: 0, y: 24, scale: 0.94, rotateZ: -1.2, pointerEvents: 'none' }
            }
            transition={{ duration: 0.72, delay: isOpen ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
            className={`stationery-paper letter-manuscript-card relative z-30 w-full rounded-[26px] px-7 py-9 text-left sm:px-10 sm:py-12 ${
              isOpen ? 'mt-0' : '-mt-[230px] h-0 overflow-hidden py-0 opacity-0'
            }`}
          >
            {isOpen && (
              <>
                <div aria-hidden="true" className="letter-side-flames letter-side-flames-left">
                  <span /><span /><span /><span />
                </div>
                <div aria-hidden="true" className="letter-side-flames letter-side-flames-right">
                  <span /><span /><span /><span />
                </div>
                <div aria-hidden="true" className="letter-bottom-fire" />
                <div aria-hidden="true" className="letter-ember-field">
                  {Array.from({ length: 12 }, (_, index) => (
                      <span
                        key={index}
                        style={{
                          '--ember': index,
                          '--ember-x': (index * 37) % 100,
                        } as CSSProperties}
                      />
                  ))}
                </div>
                <span aria-hidden="true" className="letter-card-sheen" />
              </>
            )}

            {personalization.girlfriendName.trim() &&
              !rawMessage.toLowerCase().startsWith('my dearest') && (
                <p className="font-display text-lg italic text-[#7A284F]">
                  My dearest {personalization.girlfriendName.trim()},
                </p>
              )}

            <div
              className="mt-4 min-h-[140px] whitespace-pre-wrap text-[15.5px] font-normal leading-[2] text-[#2B1320]/94 sm:text-[17px]"
              style={{ fontFamily: "'Hind Siliguri', 'Poppins', sans-serif" }}
            >
              {hasMessage ? (
                <>
                  {typedText}
                  {!typingDone && (
                    <span
                      aria-hidden="true"
                      className="animate-cursor-blink ml-0.5 inline-block h-4 w-[2px] bg-[#9E3562] align-middle"
                    />
                  )}
                </>
              ) : (
                <div className="space-y-4 py-2">
                  <div className="h-px w-full bg-[#B6845C]/22" />
                  <div className="h-px w-full bg-[#B6845C]/22" />
                  <div className="h-px w-4/5 bg-[#B6845C]/22" />
                  {import.meta.env.DEV && (
                    <p className="pt-2 text-xs italic text-[#7A284F]/75">
                      Dev notice only · Write your heartfelt letter in{' '}
                      <span className="font-medium">loveMessage</span> and{' '}
                      <span className="font-medium">signature</span> inside{' '}
                      <span className="font-medium">src/config/personalization.ts</span>.
                    </p>
                  )}
                </div>
              )}
            </div>

            {typingDone && (rawSignature || personalization.senderName.trim()) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mt-8 border-t border-[#B6845C]/25 pt-5 text-right"
              >
                <p className="font-display text-xl italic text-[#7A284F]">
                  {rawSignature || personalization.senderName.trim()}
                </p>
              </motion.div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-end gap-4">
              {hasMessage && typingDone && (
                <button
                  type="button"
                  onClick={startTypewriter}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-[#7A284F]/80 transition-colors hover:text-[#4A1537]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay letter
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[40px] items-center rounded-full border border-[#7A284F]/25 px-5 text-xs font-medium tracking-[0.1em] text-[#5C153B] transition-colors hover:bg-[#5C153B]/8"
              >
                Fold envelope
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
