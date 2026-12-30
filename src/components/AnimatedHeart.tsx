import { useId } from 'react';

interface AnimatedHeartProps {
  className?: string;
  size?: number;
  variant?: 'rose' | 'gold' | 'crimson';
  glow?: boolean;
  pulse?: boolean;
}

export function AnimatedHeart({
  className = '',
  size = 120,
  variant = 'rose',
  glow = true,
  pulse = true,
}: AnimatedHeartProps) {
  const uid = useId().replace(/:/g, '');

  const palettes = {
    rose: {
      stop1: '#FFD0E0',
      stop2: '#FF6B9D',
      stop3: '#8C1D4F',
      rim: '#F5D58B',
      halo: 'rgba(255, 107, 157, 0.48)',
    },
    gold: {
      stop1: '#FFF5D6',
      stop2: '#F5D58B',
      stop3: '#B67B2F',
      rim: '#FFF5F0',
      halo: 'rgba(245, 213, 139, 0.45)',
    },
    crimson: {
      stop1: '#FFB3CD',
      stop2: '#E8477E',
      stop3: '#5A1132',
      rim: '#F5D58B',
      halo: 'rgba(232, 71, 126, 0.52)',
    },
  };

  const p = palettes[variant];

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {glow && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[-18%] rounded-full blur-2xl ${
            pulse ? 'animate-slow-glow' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${p.halo} 0%, transparent 70%)`,
          }}
        />
      )}
      <svg
        viewBox="0 0 120 112"
        width={size}
        height={(size * 112) / 120}
        className={`relative z-10 overflow-visible ${pulse ? 'animate-heartbeat-idle' : ''}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`heart-grad-${uid}`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor={p.stop1} />
            <stop offset="48%" stopColor={p.stop2} />
            <stop offset="100%" stopColor={p.stop3} />
          </radialGradient>
          <linearGradient id={`heart-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.rim} stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.25" />
            <stop offset="100%" stopColor={p.stop2} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <path
          d="M60 102C55 97.4 10 66.8 10 34.8C10 17.5 23.8 6 39.8 6C49.2 6 56.2 11 60 18.2C63.8 11 70.8 6 80.2 6C96.2 6 110 17.5 110 34.8C110 66.8 65 97.4 60 102Z"
          fill={`url(#heart-grad-${uid})`}
          stroke={`url(#heart-rim-${uid})`}
          strokeWidth="1.6"
        />
        {/* Specular highlight arc for subtle 3D depth */}
        <path
          d="M27 32C27 23 33 17 42 17"
          fill="none"
          stroke="#FFF5F0"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    </div>
  );
}
