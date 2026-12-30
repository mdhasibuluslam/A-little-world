import gsap from 'gsap';

export function animateGiftOpen(
  lidEl: HTMLElement | null,
  ribbonEl: HTMLElement | null,
  reducedMotion: boolean
) {
  if (reducedMotion) {
    if (lidEl) gsap.set(lidEl, { y: -92, rotation: -18, opacity: 0.15 });
    if (ribbonEl) gsap.set(ribbonEl, { scale: 1.25, opacity: 0 });
    return;
  }

  const tl = gsap.timeline();
  if (ribbonEl) {
    tl.to(ribbonEl, {
      scale: 1.32,
      y: -14,
      opacity: 0,
      duration: 0.42,
      ease: 'power2.out',
    });
  }
  if (lidEl) {
    tl.to(
      lidEl,
      {
        y: -108,
        x: 24,
        rotation: -24,
        rotationX: 52,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
      },
      ribbonEl ? '-=0.22' : 0
    );
  }
}

export function animateGiftReset(
  lidEl: HTMLElement | null,
  ribbonEl: HTMLElement | null
) {
  if (lidEl) {
    gsap.to(lidEl, {
      y: 0,
      x: 0,
      rotation: 0,
      rotationX: 0,
      opacity: 1,
      duration: 0.65,
      ease: 'power3.out',
    });
  }
  if (ribbonEl) {
    gsap.to(ribbonEl, {
      scale: 1,
      y: 0,
      opacity: 1,
      duration: 0.55,
      ease: 'power3.out',
      delay: 0.15,
    });
  }
}
