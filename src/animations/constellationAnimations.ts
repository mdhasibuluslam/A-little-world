import gsap from 'gsap';

export function pulseConstellationNode(node: Element | null, reducedMotion: boolean) {
  if (!node || reducedMotion) return;
  gsap.fromTo(
    node,
    { scale: 1 },
    {
      scale: 1.55,
      duration: 0.28,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out',
      transformOrigin: 'center center',
    }
  );
}

export function revealHeartOutline(pathEl: SVGPathElement | null, reducedMotion: boolean) {
  if (!pathEl) return;
  const length = pathEl.getTotalLength();
  if (reducedMotion) {
    gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: 0, opacity: 1 });
    return;
  }

  gsap.fromTo(
    pathEl,
    { strokeDasharray: length, strokeDashoffset: length, opacity: 0.95 },
    { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }
  );
}
