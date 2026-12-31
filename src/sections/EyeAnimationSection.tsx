import { useEffect, useRef, useState } from 'react';

export function EyeAnimationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHasEntered(true);
        observer.disconnect();
      },
      { threshold: 0.25 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="the-eyes-section"
      className="section-shell viewport-full relative overflow-hidden bg-gradient-to-b from-[#080B1A] via-[#1B091D] to-[#310D25]"
    >
      {hasEntered && (
        <iframe
          src="/eye-butterfly-animation.html"
          title="Animated eye portrait with butterflies"
          className="absolute inset-0 h-full w-full border-0"
        />
      )}
    </section>
  );
}
