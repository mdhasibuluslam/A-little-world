import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function runEyeReveal(container: HTMLElement, reducedMotion: boolean) {
  const maskEllipse = container.querySelector('#eye-reveal-ellipse');
  const photo = container.querySelector('[data-eye-photo]');
  const glow = container.querySelector('[data-eye-glow]');
  const caption = container.querySelector('[data-eye-caption]');
  const subtitle = container.querySelector('[data-eye-subtitle]');

  if (reducedMotion) {
    if (maskEllipse) {
      gsap.set(maskEllipse, { attr: { rx: 1.05, ry: 1.05 } });
    }
    gsap.set([photo, glow, caption, subtitle].filter(Boolean), { opacity: 1, scale: 1, y: 0 });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top 76%',
        once: true,
      },
    });

    if (maskEllipse) {
      tl.fromTo(
        maskEllipse,
        { attr: { rx: 0, ry: 0 } },
        { attr: { rx: 1.05, ry: 1.05 }, duration: 1.85, ease: 'power3.inOut' }
      );
    }

    if (photo) {
      tl.fromTo(
        photo,
        { opacity: 0, scale: 1.06 },
        { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' },
        0
      );
    }

    if (glow) {
      tl.fromTo(
        glow,
        { opacity: 0, scale: 0.8 },
        { opacity: 0.9, scale: 1, duration: 1.5, ease: 'power2.out' },
        0.2
      );
    }

    if (caption) {
      tl.fromTo(
        caption,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' },
        '-=0.75'
      );
    }

    if (subtitle) {
      tl.fromTo(
        subtitle,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
        '-=0.6'
      );
    }
  }, container);

  return () => ctx.revert();
}
