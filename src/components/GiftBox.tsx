import { useRef } from 'react';
import { animateGiftOpen, animateGiftReset } from '../animations/giftAnimations';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface GiftBoxProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function GiftBox({ isOpen, onToggle }: GiftBoxProps) {
  const lidRef = useRef<HTMLDivElement | null>(null);
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const handleClick = () => {
    if (!isOpen) {
      animateGiftOpen(lidRef.current, ribbonRef.current, reducedMotion);
    } else {
      animateGiftReset(lidRef.current, ribbonRef.current);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isOpen ? 'Close gift box' : 'Open your special gift box'}
      className="gift-stage perspective-1200 group relative flex cursor-pointer items-center justify-center focus-visible:outline-offset-8"
    >
      {/* Floor shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 h-8 w-[82%] rounded-full bg-[#04060F]/75 blur-xl transition-transform duration-500 group-hover:scale-105"
      />

      {/* Ambient warm gold glow rising from inside when opened */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-8 h-40 rounded-full blur-3xl transition-opacity duration-700 ${
          isOpen ? 'opacity-90' : 'opacity-25 group-hover:opacity-45'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(245, 213, 139, 0.65) 0%, rgba(255, 107, 157, 0.35) 55%, transparent 75%)',
        }}
      />

      {/* 3D Burgundy Box Body */}
      <div className="preserve-3d relative h-[156px] w-[178px] sm:h-[178px] sm:w-[208px]">
        {/* Inner glowing cavity */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-2 top-0 h-10 rounded-t-md bg-gradient-to-b from-[#F5D58B]/55 via-[#FF6B9D]/30 to-[#1B0714] transition-opacity duration-500 ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Box Front Face */}
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-b-xl border border-[#F5D58B]/28 shadow-[0_24px_55px_rgba(4,6,15,0.65)]"
          style={{
            background:
              'linear-gradient(155deg, #5C153B 0%, #310D25 58%, #1B0714 100%)',
          }}
        >
          {/* Vertical champagne-gold ribbon */}
          <div
            className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 sm:w-8"
            style={{
              background:
                'linear-gradient(90deg, #B68436 0%, #F5D58B 45%, #FBE9B7 55%, #C49341 100%)',
              boxShadow: '0 0 18px rgba(245, 213, 139, 0.28)',
            }}
          />

          {/* Horizontal subtle sheen band */}
          <div
            className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#F5D58B]/25"
            aria-hidden="true"
          />

          {/* Center glowing heart seal */}
          <div
            className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#F5D58B]/65 bg-[#310D25] shadow-[0_0_24px_rgba(255,107,157,0.45)] transition-transform duration-500 ${
              isOpen ? 'scale-110' : 'group-hover:scale-110'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#FF6B9D]" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        </div>

        {/* 3D Box Lid */}
        <div
          ref={lidRef}
          className="absolute -inset-x-2.5 -top-4 z-20 h-12 rounded-md border border-[#F5D58B]/38 shadow-[0_14px_28px_rgba(4,6,15,0.65)] sm:-top-5 sm:h-14"
          style={{
            background:
              'linear-gradient(160deg, #6E1C48 0%, #3F102F 60%, #24081B 100%)',
          }}
        >
          {/* Horizontal gold lid ribbon */}
          <div
            className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 sm:w-9"
            style={{
              background:
                'linear-gradient(90deg, #B68436 0%, #F5D58B 45%, #FBE9B7 55%, #C49341 100%)',
            }}
          />

          {/* Ribbon Bow sitting on top of lid */}
          <div
            ref={ribbonRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 left-1/2 flex -translate-x-1/2 items-end justify-center"
          >
            <span
              className="h-9 w-11 -rotate-[24deg] rounded-[50%_50%_15%_50%] border border-[#FBE9B7]/70"
              style={{
                background:
                  'linear-gradient(135deg, #FBE9B7 0%, #F5D58B 50%, #B68436 100%)',
                boxShadow: '0 4px 16px rgba(245, 213, 139, 0.35)',
              }}
            />
            <span
              className="-ml-4 h-9 w-11 rotate-[24deg] rounded-[50%_50%_50%_15%] border border-[#FBE9B7]/70"
              style={{
                background:
                  'linear-gradient(225deg, #FBE9B7 0%, #F5D58B 50%, #B68436 100%)',
                boxShadow: '0 4px 16px rgba(245, 213, 139, 0.35)',
              }}
            />
            <span className="absolute bottom-1 h-4 w-4 rounded-full bg-[#FFF5D6] shadow-[0_0_12px_rgba(245,213,139,0.75)]" />
          </div>
        </div>
      </div>
    </button>
  );
}
