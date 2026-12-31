import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useIsInViewport } from '../hooks/useIsInViewport';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type FireworkShape =
  | 'heart'
  | 'star'
  | 'flower'
  | 'ring'
  | 'spiral'
  | 'butterfly'
  | 'ball'
  | 'sphere'
  | 'willow';

export interface ShapeFireworksHandle {
  launch: (shape?: FireworkShape, x?: number, y?: number) => void;
  volley: (count?: number) => void;
}

interface ShapeFireworksProps {
  className?: string;
  auto?: boolean;
  steadyCount?: number;
  triggerKey?: number;
  initialVolley?: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  hue: number;
  shape: FireworkShape;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
  life: number;
  decay: number;
  gravity: number;
  twinkle?: boolean;
  glitter?: boolean;
}

interface Flash {
  x: number;
  y: number;
  hue: number;
  life: number;
  radius: number;
}

interface Smoke {
  x: number;
  y: number;
  radius: number;
  life: number;
}

const TAU = Math.PI * 2;
const SHAPES: FireworkShape[] = [
  'sphere', 'sphere', 'sphere', 'sphere',
  'willow', 'willow',
  'ring', 'heart', 'star', 'flower', 'butterfly', 'spiral',
];

const random = (min: number, max: number) => Math.random() * (max - min) + min;

function points(count: number, fn: (angle: number, index: number) => [number, number]) {
  return Array.from({ length: count }, (_, index) => fn(index / count * TAU, index));
}

function shapePoints(shape: Exclude<FireworkShape, 'willow'>): [number, number][] {
  switch (shape) {
    case 'heart':
      return points(130, (angle) => [
        Math.pow(Math.sin(angle), 3),
        -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 16,
      ]);
    case 'star':
      return points(150, (angle, index) => {
        const corner = (k: number) => {
          const cornerAngle = -Math.PI / 2 + k * Math.PI / 5;
          const radius = k % 2 ? 0.45 : 1.1;
          return [Math.cos(cornerAngle) * radius, Math.sin(cornerAngle) * radius] as [number, number];
        };
        const k = Math.floor(index / 15);
        const fraction = (index % 15) / 15;
        const [ax, ay] = corner(k);
        const [bx, by] = corner(k + 1);
        return [ax + (bx - ax) * fraction, ay + (by - ay) * fraction];
      });
    case 'flower':
      return points(180, (angle) => {
        const radius = 0.35 + 0.75 * Math.abs(Math.cos(3 * angle));
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      });
    case 'ring':
      return [
        ...points(90, (angle) => [Math.cos(angle), Math.sin(angle)]),
        ...points(50, (angle) => [Math.cos(angle) * 0.5, Math.sin(angle) * 0.5]),
      ];
    case 'spiral':
      return points(150, (angle, index) => {
        const radius = 0.15 + index / 150;
        const spiralAngle = angle * 4;
        return [Math.cos(spiralAngle) * radius, Math.sin(spiralAngle) * radius];
      });
    case 'butterfly':
      return points(170, (angle) => {
        const radius = (Math.exp(Math.sin(angle)) - 2 * Math.cos(4 * angle)) / 3.5;
        return [Math.cos(angle) * radius, -Math.sin(angle) * radius];
      });
    case 'ball':
      return points(200, () => {
        const angle = random(0, TAU);
        const radius = Math.sqrt(Math.random()) * 1.1;
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      });
    case 'sphere':
      return points(220, () => {
        const z = random(-1, 1);
        const angle = random(0, TAU);
        const radius = Math.sqrt(1 - z * z) * random(0.9, 1.1);
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      });
  }
}

export const ShapeFireworks = forwardRef<ShapeFireworksHandle, ShapeFireworksProps>(
  function ShapeFireworks(
    { className = '', auto = false, steadyCount = 0, triggerKey = 0, initialVolley = 0 },
    ref
  ) {
    const [wrapperRef, isVisible] = useIsInViewport<HTMLDivElement>('160px');
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const apiRef = useRef<ShapeFireworksHandle>({
      launch: () => {},
      volley: () => {},
    });
    const reducedMotion = useReducedMotion();

    useImperativeHandle(ref, () => ({
      launch: (shape, x, y) => apiRef.current.launch(shape, x, y),
      volley: (count) => apiRef.current.volley(count),
    }), []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || reducedMotion) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = 0;
      let height = 0;
      let rafId = 0;
      let rockets: Rocket[] = [];
      let sparks: Spark[] = [];
      let flashes: Flash[] = [];
      let smoke: Smoke[] = [];
      let regularTimer = 0;
      let volleyTimer = 0;
      let steadyTimer = 0;
      let stopped = false;

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        width = Math.max(rect.width, 1);
        height = Math.max(rect.height, 1);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const addSpark = (
        x: number,
        y: number,
        vx: number,
        vy: number,
        hue: number,
        options: Partial<Spark> = {}
      ) => {
        if (sparks.length >= (width < 640 ? 2500 : 4500)) return;
        sparks.push({
          x,
          y,
          vx,
          vy,
          hue,
          life: 1,
          decay: random(0.009, 0.015),
          gravity: 0.035,
          ...options,
        });
      };

      const explode = ({ x, y, hue, shape }: Rocket) => {
        const size = Math.min(width, height) / random(65, 95);
        flashes.push({ x, y, hue, life: 1, radius: size * 22 });
        for (let i = 0; i < 5; i++) {
          smoke.push({
            x: x + random(-40, 40),
            y: y + random(-40, 40),
            radius: random(30, 70),
            life: 1,
          });
        }

        if (shape === 'willow') {
          for (let i = 0; i < 170; i++) {
            const angle = random(0, TAU);
            const velocity = Math.sqrt(Math.random()) * size;
            addSpark(
              x,
              y,
              Math.cos(angle) * velocity,
              Math.sin(angle) * velocity,
              random(32, 45),
              { decay: random(0.004, 0.008), gravity: 0.045, glitter: true }
            );
          }
          return;
        }

        const second = Math.random() < 0.5 ? hue + random(90, 180) : hue;
        const glitter = Math.random() < 0.35;
        shapePoints(shape).forEach(([px, py], index) => {
          const jitter = random(0.96, 1.04);
          addSpark(
            x,
            y,
            px * size * jitter,
            py * size * jitter,
            index % 2 ? hue : second,
            { glitter }
          );
        });

        for (let i = 0; i < 30; i++) {
          addSpark(x, y, random(-2, 2), random(-2, 2), hue + 180, { decay: 0.03 });
        }
      };

      const launch = (shape?: FireworkShape, x?: number, y?: number) => {
        if (rockets.length > 30 || stopped) return;
        rockets.push({
          x: x ?? random(width * 0.08, width * 0.92),
          y: height,
          targetY: y ?? random(height * 0.1, height * 0.55),
          hue: random(0, 360),
          shape: shape ?? SHAPES[Math.floor(Math.random() * SHAPES.length)],
        });
      };

      const volley = (count = 3) => {
        if (document.hidden) return;
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => launch(), i * 110);
        }
      };

      apiRef.current = { launch, volley };

      const dot = (x: number, y: number, radius: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
      };

      const streak = (
        spark: Pick<Spark, 'x' | 'y' | 'hue' | 'life'>,
        oldX: number,
        oldY: number
      ) => {
        const light = spark.life > 0.85 ? 92 : 50 + spark.life * 20;
        ctx.strokeStyle = `hsla(${spark.hue},100%,${light}%,${Math.min(1, spark.life * 1.6)})`;
        ctx.lineWidth = spark.life * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(oldX, oldY);
        ctx.lineTo(spark.x, spark.y);
        ctx.stroke();
      };

      const glow = (x: number, y: number, radius: number, color: string) => {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      };

      const animate = () => {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';

        smoke = smoke.filter((item) => {
          item.radius += 0.4;
          item.x += 0.2;
          item.life -= 0.008;
          glow(
            item.x,
            item.y,
            item.radius,
            `rgba(120,110,130,${0.018 * Math.max(item.life, 0)})`
          );
          return item.life > 0;
        });

        flashes = flashes.filter((flash) => {
          glow(
            flash.x,
            flash.y,
            flash.radius,
            `hsla(${flash.hue},100%,75%,${0.45 * flash.life})`
          );
          flash.life -= 0.09;
          return flash.life > 0;
        });

        rockets = rockets.filter((rocket) => {
          const oldX = rocket.x;
          const oldY = rocket.y;
          rocket.y -= Math.max((rocket.y - rocket.targetY) * 0.035, 4);
          rocket.x += random(-0.7, 0.7);
          streak({ x: rocket.x, y: rocket.y, hue: 40, life: 0.8 }, oldX, oldY);
          addSpark(
            rocket.x,
            rocket.y,
            random(-0.7, 0.7),
            random(0.5, 2.5),
            random(25, 45),
            { decay: 0.045 }
          );
          if (rocket.y > rocket.targetY) return true;
          explode(rocket);
          return false;
        });

        const born: Spark[] = [];
        sparks = sparks.filter((spark) => {
          const oldX = spark.x;
          const oldY = spark.y;
          spark.vx *= 0.955;
          spark.vy = spark.vy * 0.955 + spark.gravity;
          spark.x += spark.vx;
          spark.y += spark.vy;
          spark.life -= spark.decay;
          if (spark.life <= 0) return false;
          if (spark.life > 0.3 || Math.random() > 0.45) streak(spark, oldX, oldY);
          if (spark.glitter && Math.random() < 0.025) born.push(spark);
          return true;
        });
        born.forEach((spark) =>
          addSpark(
            spark.x,
            spark.y,
            random(-0.5, 0.5),
            random(-0.5, 0.5),
            48,
            { decay: 0.06, gravity: 0.02 }
          )
        );

        rafId = isVisible ? requestAnimationFrame(animate) : 0;
      };

      resize();
      if (isVisible) rafId = requestAnimationFrame(animate);
      window.addEventListener('resize', resize, { passive: true });

      if (initialVolley > 0) volley(initialVolley);
      if (auto) {
        regularTimer = window.setInterval(() => volley(3), 800);
        volleyTimer = window.setInterval(() => volley(10), 5000);
      }
      if (steadyCount > 0) {
        steadyTimer = window.setInterval(() => volley(steadyCount), 2300);
      }

      const onPointerDown = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        launch(undefined, event.clientX - rect.left, event.clientY - rect.top);
      };
      canvas.addEventListener('pointerdown', onPointerDown);

      return () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        window.clearInterval(regularTimer);
        window.clearInterval(volleyTimer);
        window.clearInterval(steadyTimer);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointerdown', onPointerDown);
      };
    }, [auto, initialVolley, isVisible, reducedMotion, ref, triggerKey]);

    return (
      <div ref={wrapperRef} aria-hidden="true" className={`shape-fireworks ${className}`}>
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    );
  }
);
