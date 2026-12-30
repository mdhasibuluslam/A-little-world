import gsap from 'gsap';

export function runWelcomeEntrance(container: HTMLElement, reducedMotion: boolean) {
  if (reducedMotion) {
    gsap.set(container.querySelectorAll('[data-welcome-item]'), { opacity: 1, y: 0, scale: 1 });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      '[data-welcome-heart]',
      { opacity: 0, scale: 0.55 },
      { opacity: 1, scale: 1, duration: 1.5, ease: 'elastic.out(1, 0.7)' }
    )
      .fromTo(
        '[data-welcome-title]',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.05 },
        '-=0.8'
      )
      .fromTo(
        '[data-welcome-subtitle]',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.9 },
        '-=0.65'
      )
      .fromTo(
        '[data-welcome-cta]',
        { opacity: 0, y: 16, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85 },
        '-=0.55'
      );
  }, container);

  return () => ctx.revert();
}

export function runWelcomeExit(
  container: HTMLElement,
  reducedMotion: boolean,
  onComplete: () => void
) {
  if (reducedMotion) {
    gsap.to(container, { opacity: 0, duration: 0.35, onComplete });
    return;
  }

  const tl = gsap.timeline({ onComplete });

  tl.to('[data-welcome-text]', {
    opacity: 0,
    y: -18,
    duration: 0.4,
    ease: 'power2.in',
  })
    .to(
      '[data-welcome-heart]',
      {
        scale: 2.35,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.in',
      },
      '-=0.25'
    )
    .to(
      container,
      {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
      },
      '-=0.45'
    );
}
