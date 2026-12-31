import { Sparkles } from 'lucide-react';
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface FireworksHandle {
  launchAt: (normX?: number, normY?: number) => void;
  launchVolley: (count?: number) => void;
}

interface FireworksCanvasProps {
  /** 'section' renders an interactive playground section; 'overlay' renders a transparent background layer. */
  variant?: 'section' | 'overlay';
  autoLaunch?: boolean;
  launchIntervalMs?: number;
  className?: string;
}

type Pattern = 'chrysanthemum' | 'willow' | 'ring' | 'double' | 'palm';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
  pattern: Pattern;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface Flash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

const PALETTE = [
  '#D4AF37', // primary metallic gold
  '#F5E6BE', // champagne
  '#FFFFFF', // crisp white
  '#E2E8F0', // subtle silver
  '#F3C969', // warm starlight gold
];

const PATTERNS: Pattern[] = ['chrysanthemum', 'willow', 'ring', 'double', 'palm'];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const FireworksCanvas = forwardRef<FireworksHandle, FireworksCanvasProps>(
  function FireworksCanvas(
    { variant = 'section', autoLaunch = true, launchIntervalMs = 2400, className = '' },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const reducedMotion = useReducedMotion();
    const [launchCount, setLaunchCount] = useState(0);

    const launchFnRef = useRef<(x?: number, y?: number) => void>(() => {});
    const volleyFnRef = useRef<(count?: number) => void>(() => {});

    useImperativeHandle(ref, () => ({
      launchAt: (normX?: number, normY?: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = normX !== undefined ? rect.width * normX : undefined;
        const y = normY !== undefined ? rect.height * normY : undefined;
        launchFnRef.current(x, y);
      },
      launchVolley: (count = 4) => volleyFnRef.current(count),
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = 0;
      let height = 0;
      let rafId = 0;
      let rockets: Rocket[] = [];
      let sparks: Spark[] = [];
      let flashes: Flash[] = [];
      const timeouts: number[] = [];

      const isMobile = () => width < 768;
      const maxSparks = () => (isMobile() ? 520 : 1200);

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width || window.innerWidth);
        height = Math.max(1, rect.height || window.innerHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const explode = (x: number, y: number, pattern: Pattern) => {
        const mobile = isMobile();
        const baseColor = pick(PALETTE);
        const accentColor = pick(PALETTE);

        flashes.push({
          x,
          y,
          radius: mobile ? 55 : 92,
          alpha: 0.36,
          color: baseColor,
        });

        const spawn = (
          angle: number,
          speed: number,
          color: string,
          size: number,
          decay: number,
          gravity: number,
          drag: number,
          twinkle = false
        ) => {
          if (sparks.length >= maxSparks()) return;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay,
            gravity,
            drag,
            size,
            color,
            twinkle,
            trail: [],
          });
        };

        if (pattern === 'chrysanthemum') {
          const count = mobile ? 54 : 104;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
            const speed = (2.6 + Math.random() * 2.9) * (mobile ? 0.8 : 1);
            spawn(
              angle,
              speed,
              i % 4 === 0 ? accentColor : baseColor,
              1.35 + Math.random() * 1.15,
              0.01 + Math.random() * 0.008,
              0.048,
              0.976,
              Math.random() > 0.6
            );
          }
        } else if (pattern === 'willow') {
          const count = mobile ? 46 : 84;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
            const speed = (1.6 + Math.random() * 2.4) * (mobile ? 0.82 : 1);
            spawn(
              angle,
              speed,
              i % 5 === 0 ? '#FFFFFF' : '#F5E6BE',
              1.2 + Math.random() * 0.9,
              0.0065 + Math.random() * 0.0045,
              0.068,
              0.968,
              true
            );
          }
        } else if (pattern === 'ring') {
          const count = mobile ? 44 : 76;
          const ringSpeed = mobile ? 3.2 : 4.3;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            spawn(
              angle,
              ringSpeed + (Math.random() - 0.5) * 0.25,
              i % 2 === 0 ? '#D4AF37' : '#F5E6BE',
              1.75,
              0.011 + Math.random() * 0.005,
              0.04,
              0.975,
              true
            );
          }
          // Subtle inner sparkle core
          for (let i = 0; i < (mobile ? 14 : 24); i++) {
            spawn(
              Math.random() * Math.PI * 2,
              0.9 + Math.random() * 1.4,
              '#FFFFFF',
              1.3,
              0.016,
              0.032,
              0.965,
              true
            );
          }
        } else if (pattern === 'double') {
          const outer = mobile ? 42 : 76;
          const inner = mobile ? 24 : 44;
          for (let i = 0; i < outer; i++) {
            const angle = (Math.PI * 2 * i) / outer + (Math.random() - 0.5) * 0.04;
            spawn(
              angle,
              (mobile ? 3.6 : 4.8) + Math.random() * 0.5,
              '#D4AF37',
              1.5,
              0.0105 + Math.random() * 0.006,
              0.046,
              0.975,
              false
            );
          }
          for (let i = 0; i < inner; i++) {
            const angle = (Math.PI * 2 * i) / inner;
            spawn(
              angle,
              (mobile ? 1.9 : 2.5) + Math.random() * 0.35,
              '#FFFFFF',
              1.4,
              0.014,
              0.04,
              0.972,
              true
            );
          }
        } else {
          // palm — graceful golden fronds
          const arms = mobile ? 7 : 10;
          const perArm = mobile ? 8 : 11;
          for (let a = 0; a < arms; a++) {
            const baseAngle = (Math.PI * 2 * a) / arms + (Math.random() - 0.5) * 0.12;
            for (let k = 0; k < perArm; k++) {
              const speed = (1.1 + k * 0.36) * (mobile ? 0.85 : 1);
              spawn(
                baseAngle + (Math.random() - 0.5) * 0.09,
                speed,
                k % 3 === 0 ? '#FFFFFF' : '#F3C969',
                1.4 + (perArm - k) * 0.08,
                0.0085 + Math.random() * 0.005,
                0.058,
                0.972,
                k > perArm - 4
              );
            }
          }
        }
      };

      const launchRocket = (targetX?: number, targetY?: number) => {
        if (reducedMotion) return;
        const x = targetX ?? width * (0.14 + Math.random() * 0.72);
        const startX = targetX !== undefined ? targetX + (Math.random() - 0.5) * 56 : x + (Math.random() - 0.5) * 90;
        const clampedY =
          targetY !== undefined
            ? Math.max(height * 0.12, Math.min(height * 0.66, targetY))
            : height * (0.16 + Math.random() * 0.34);

        const flightFrames = 36 + Math.random() * 14;
        const gravity = 0.075;
        const vx = (x - startX) / flightFrames;
        const vy = (clampedY - height - 0.5 * gravity * flightFrames * flightFrames) / flightFrames;

        rockets.push({
          x: startX,
          y: height + 4,
          vx,
          vy,
          targetY: clampedY,
          color: pick(PALETTE),
          trail: [],
          pattern: pick(PATTERNS),
        });
      };

      const launchVolley = (count = 4) => {
        if (reducedMotion) return;
        for (let i = 0; i < count; i++) {
          const id = window.setTimeout(() => {
            const x = width * (0.14 + ((i + 0.5) / count) * 0.72 + (Math.random() - 0.5) * 0.08);
            const y = height * (0.18 + Math.random() * 0.28);
            launchRocket(x, y);
          }, i * 240);
          timeouts.push(id);
        }
      };

      launchFnRef.current = launchRocket;
      volleyFnRef.current = launchVolley;

      resize();
      window.addEventListener('resize', resize, { passive: true });

      // Static elegant frozen starburst for prefers-reduced-motion users
      if (reducedMotion) {
        ctx.clearRect(0, 0, width, height);
        const centers = [
          { x: width * 0.28, y: height * 0.34 },
          { x: width * 0.72, y: height * 0.28 },
          { x: width * 0.5, y: height * 0.42 },
        ];
        for (const c of centers) {
          const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 90);
          g.addColorStop(0, 'rgba(245, 230, 190, 0.45)');
          g.addColorStop(0.5, 'rgba(212, 175, 55, 0.14)');
          g.addColorStop(1, 'rgba(5, 5, 5, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 90, 0, Math.PI * 2);
          ctx.fill();

          for (let i = 0; i < 32; i++) {
            const a = (Math.PI * 2 * i) / 32;
            ctx.beginPath();
            ctx.moveTo(c.x + Math.cos(a) * 14, c.y + Math.sin(a) * 14);
            ctx.lineTo(c.x + Math.cos(a) * (44 + (i % 3) * 16), c.y + Math.sin(a) * (44 + (i % 3) * 16));
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(212, 175, 55, 0.42)' : 'rgba(245, 230, 190, 0.36)';
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
        return () => window.removeEventListener('resize', resize);
      }

      let intervalId: number | undefined;
      if (autoLaunch) {
        // Subtle opening burst after mount
        const firstId = window.setTimeout(() => launchRocket(), 380);
        timeouts.push(firstId);
        intervalId = window.setInterval(() => {
          if (document.visibilityState === 'visible') {
            launchRocket();
            if (Math.random() > 0.65) {
              const second = window.setTimeout(() => launchRocket(), 320);
              timeouts.push(second);
            }
          }
        }, launchIntervalMs);
      }

      const animate = () => {
        // Soft trail fade keeping deep midnight transparency intact
        if (variant === 'section') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(5, 6, 12, 0.22)';
          ctx.fillRect(0, 0, width, height);
        } else {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          ctx.fillRect(0, 0, width, height);
        }

        ctx.globalCompositeOperation = 'lighter';

        // Radial bloom flashes
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i];
          f.alpha *= 0.88;
          if (f.alpha < 0.01) {
            flashes.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.radius);
          grad.addColorStop(0, `rgba(255, 250, 235, ${f.alpha})`);
          grad.addColorStop(0.45, `rgba(212, 175, 55, ${f.alpha * 0.42})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rising rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.075;

          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let t = 1; t < r.trail.length; t++) {
              ctx.lineTo(r.trail[t].x, r.trail[t].y);
            }
            ctx.strokeStyle = 'rgba(245, 230, 190, 0.55)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();

          if (r.vy >= 0 || r.y <= r.targetY) {
            explode(r.x, r.y, r.pattern);
            rockets.splice(i, 1);
          }
        }

        // Falling fading sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 6) s.trail.shift();

          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;

          if (s.alpha <= 0.015) {
            sparks.splice(i, 1);
            continue;
          }

          const twinkleFactor = s.twinkle ? 0.6 + Math.random() * 0.45 : 1;
          const drawAlpha = Math.max(0, Math.min(1, s.alpha * twinkleFactor));

          if (s.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(s.trail[0].x, s.trail[0].y);
            for (let t = 1; t < s.trail.length; t++) {
              ctx.lineTo(s.trail[t].x, s.trail[t].y);
            }
            ctx.strokeStyle = s.color;
            ctx.globalAlpha = drawAlpha * 0.48;
            ctx.lineWidth = s.size * 0.85;
            ctx.stroke();
          }

          ctx.globalAlpha = drawAlpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        rafId = window.requestAnimationFrame(animate);
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        window.cancelAnimationFrame(rafId);
        if (intervalId !== undefined) window.clearInterval(intervalId);
        timeouts.forEach((id) => window.clearTimeout(id));
        window.removeEventListener('resize', resize);
      };
    }, [autoLaunch, launchIntervalMs, reducedMotion, variant]);

    if (variant === 'overlay') {
      return (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none h-full w-full ${className}`}
        />
      );
    }

    const handleCanvasPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      launchFnRef.current(x, y);
      setLaunchCount((c) => c + 1);
    };

    return (
      <section
        id="fireworks"
        aria-label="Interactive Fireworks Sky"
        className={`relative z-10 w-full overflow-hidden bg-[#05060c] ${className}`}
      >
        <div
          id="fireworks-interactive-stage"
          onPointerDown={handleCanvasPointerDown}
          role="button"
          tabIndex={0}
          aria-label="Tap or click anywhere to launch fireworks into the 2027 night sky"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              launchFnRef.current();
              setLaunchCount((c) => c + 1);
            }
          }}
          className="relative flex min-h-[72svh] w-full cursor-crosshair select-none flex-col items-center justify-between overflow-hidden px-6 py-16 text-center sm:min-h-[82svh] sm:py-20"
        >
          {/* Ambient midnight horizon glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0b1020]/90 via-[#0b1020]/25 to-transparent"
          />

          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full"
          />

          {/* Top editorial prompt */}
          <div className="pointer-events-none relative z-10 flex max-w-2xl flex-col items-center">
            <p className="mb-3 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase">
              Chapter V · Interactive Celebration
            </p>
            <h2 className="text-metallic-gold font-display text-[clamp(2rem,5vw,3.6rem)] leading-tight font-medium tracking-[0.06em]">
              LIGHT UP THE SKY
            </h2>
            <p className="mt-3 font-sans text-sm font-light tracking-[0.08em] text-[#e5e2db]/80 sm:text-base">
              Click or tap anywhere across the horizon to launch golden fireworks.
            </p>
          </div>

          {/* Bottom interactive status + volley button */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-4">
            <div className="glass-obsidian pointer-events-none inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11px] font-medium tracking-[0.2em] text-[#f5e6be]/90 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>
                {launchCount === 0
                  ? 'Tap sky to ignite'
                  : `${launchCount} ${launchCount === 1 ? 'Firework' : 'Fireworks'} Launched`}
              </span>
            </div>

            <button
              id="launch-volley-btn"
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                volleyFnRef.current(5);
                setLaunchCount((c) => c + 5);
              }}
              className="btn-gold-ghost rounded-full px-5 py-2.5 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
            >
              Launch Finale Volley
            </button>
          </div>
        </div>
      </section>
    );
  }
);
