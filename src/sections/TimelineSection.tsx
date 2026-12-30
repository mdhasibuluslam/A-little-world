import { useEffect, useRef } from 'react';
import { Heart } from 'lucide-react';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { runTimelineReveals } from '../animations/timelineAnimations';
import { ParticleBackground } from '../components/ParticleBackground';

export function TimelineSection() {
  const entries = personalization.timeline.filter(
    (entry) => entry.date.trim() || entry.title.trim() || entry.description.trim()
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (entries.length === 0 || !sectionRef.current) return;
    return runTimelineReveals(sectionRef.current, reducedMotion);
  }, [entries.length, reducedMotion]);

  // Never invent relationship dates or events; hide in production when empty
  if (entries.length === 0 && !import.meta.env.DEV) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="timeline-section"
      className="section-shell relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0E0B20] via-[#1C0B1F] to-[#0E0B20] px-6 py-24 sm:py-32"
    >
      <ParticleBackground mode="ambient" density={24} />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.28em] text-[#F5D58B]/85">
            Our Timeline
          </p>
          <h2 className="font-display text-balance mt-4 text-3xl font-medium leading-tight text-[#FFF5F0] sm:text-5xl">
            Moments That Brought Us Here
          </h2>
        </div>

        {entries.length === 0 ? (
          <div className="romantic-glass mx-auto mt-12 max-w-lg rounded-2xl px-8 py-10 text-center">
            <p className="font-display text-xl text-[#FFF5F0]">No timeline moments added yet</p>
            <p className="mt-3 text-xs leading-relaxed text-[#FFF5F0]/65">
              Dev notice only · Add your real dates, titles, descriptions, and optional image paths
              to the <span className="text-[#F5D58B]">timeline</span> array inside{' '}
              <span className="text-[#F5D58B]">src/config/personalization.ts</span>. This section
              automatically hides in production when left empty.
            </p>
          </div>
        ) : (
          <div className="relative mt-16 sm:mt-20">
            {/* Vertical connecting line (left on mobile, center on desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-[18px] w-px bg-[#F5D58B]/15 md:left-1/2 md:-translate-x-1/2"
            />
            <div
              data-timeline-line
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-[18px] w-px bg-gradient-to-b from-[#F5D58B] via-[#FF6B9D] to-[#F5D58B]/50 md:left-1/2 md:-translate-x-1/2"
            />

            <div className="space-y-12 md:space-y-16">
              {entries.map((entry, idx) => {
                const isLeft = idx % 2 === 0;
                return (
                  <div
                    key={`${entry.date}-${entry.title}-${idx}`}
                    data-timeline-card
                    className={`relative flex items-start pl-12 md:w-1/2 md:pl-0 ${
                      isLeft ? 'md:pr-12' : 'md:ml-auto md:pl-12'
                    }`}
                  >
                    {/* Glowing Heart Marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-[7px] top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#F5D58B]/60 bg-[#310D25] shadow-[0_0_18px_rgba(255,107,157,0.45)] ${
                        isLeft ? 'md:left-auto md:-right-3' : 'md:-left-3'
                      }`}
                    >
                      <Heart className="h-3 w-3 fill-[#FF6B9D] text-[#FF6B9D]" />
                    </span>

                    <article className="romantic-glass w-full overflow-hidden rounded-2xl p-6 text-left sm:p-7">
                      {entry.date && (
                        <p className="text-xs font-medium tracking-[0.2em] text-[#F5D58B]">
                          {entry.date}
                        </p>
                      )}
                      {entry.title && (
                        <h3 className="font-display mt-2 text-2xl font-medium text-[#FFF5F0]">
                          {entry.title}
                        </h3>
                      )}
                      {entry.description && (
                        <p className="mt-3 whitespace-pre-line text-sm font-light leading-relaxed text-[#FFF5F0]/75">
                          {entry.description}
                        </p>
                      )}
                      {entry.image && (
                        <div className="mt-5 overflow-hidden rounded-xl border border-[#F5D58B]/15">
                          <img
                            src={entry.image}
                            alt={entry.title || entry.date || 'Timeline memory'}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="aspect-[16/10] w-full object-cover"
                          />
                        </div>
                      )}
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
