import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function runGalleryEntrance(container: HTMLElement, reducedMotion: boolean) {
  if (reducedMotion) {
    gsap.set(container.querySelectorAll('[data-gallery-reveal]'), { opacity: 1, y: 0 });
    return () => {};
  }

  const ctx = gsap.context(() => {
    gsap.fromTo(
      '[data-gallery-reveal]',
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 75%',
          once: true,
        },
      }
    );
  }, container);

  return () => ctx.revert();
}
