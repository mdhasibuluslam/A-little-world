import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function runCelebrationReveal(container: HTMLElement, reducedMotion: boolean) {
  if (reducedMotion) {
    gsap.set(container.querySelectorAll('[data-celebration-item]'), {
      opacity: 1,
      y: 0,
      scale: 1,
    });
    return () => {};
  }

  const ctx = gsap.context(() => {
    gsap.fromTo(
      '[data-celebration-item]',
      { opacity: 0, y: 28, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.15,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 68%',
          once: true,
        },
      }
    );
  }, container);

  return () => ctx.revert();
}
