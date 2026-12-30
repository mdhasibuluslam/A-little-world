import gsap from 'gsap';

export function runHeroReveal(container: HTMLElement, reducedMotion: boolean) {
  if (reducedMotion) {
    gsap.set(container.querySelectorAll('[data-hero-line], [data-hero-scroll]'), {
      opacity: 1,
      y: 0,
    });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.25 });

    tl.fromTo(
      '[data-hero-kicker]',
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.9 }
    )
      .fromTo(
        '[data-hero-title]',
        { opacity: 0, y: 34, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 1.25 },
        '-=0.55'
      )
      .fromTo(
        '[data-hero-subtitle]',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1.0 },
        '-=0.7'
      )
      .fromTo(
        '[data-hero-name]',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.85 },
        '-=0.65'
      )
      .fromTo(
        '[data-hero-scroll]',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.85 },
        '-=0.45'
      );
  }, container);

  return () => ctx.revert();
}
