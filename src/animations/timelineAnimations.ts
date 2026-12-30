import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function runTimelineReveals(container: HTMLElement, reducedMotion: boolean) {
  if (reducedMotion) {
    gsap.set(container.querySelectorAll('[data-timeline-card], [data-timeline-line]'), {
      opacity: 1,
      y: 0,
      scaleY: 1,
    });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const line = container.querySelector('[data-timeline-line]');
    if (line) {
      gsap.fromTo(
        line,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 65%',
            end: 'bottom 78%',
            scrub: 0.6,
          },
        }
      );
    }

    const cards = container.querySelectorAll('[data-timeline-card]');
    cards.forEach((card, index) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 34, x: index % 2 === 0 ? -18 : 18 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            once: true,
          },
        }
      );
    });
  }, container);

  return () => ctx.revert();
}
