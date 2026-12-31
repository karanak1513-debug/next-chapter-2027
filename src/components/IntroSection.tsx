import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface IntroSectionProps {
  onScrollNext: () => void;
}

interface OrbitSpark {
  angle: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  size: number;
  alpha: number;
  tilt: number;
  depthOffset: number;
  gold: boolean;
}

export function IntroSection({ onScrollNext }: IntroSectionProps) {
  const orbitCanvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = orbitCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let sparks: OrbitSpark[] = [];

    const seed = () => {
      const mobile = width < 768;
      const count = mobile ? 95 : 190;
      const baseRx = Math.min(width * 0.42, mobile ? 185 : 390);
      const baseRy = Math.min(height * 0.24, mobile ? 92 : 168);

      sparks = Array.from({ length: count }, (_, i) => {
        const ringBand = i % 3;
        const spread = 0.72 + Math.random() * 0.56;
        return {
          angle: Math.random() * Math.PI * 2,
          radiusX: baseRx * spread,
          radiusY: baseRy * (0.58 + ringBand * 0.24 + Math.random() * 0.22),
          speed: (0.0014 + Math.random() * 0.0032) * (ringBand === 1 ? -1 : 1),
          size: 0.7 + Math.random() * 2.1,
          alpha: 0.22 + Math.random() * 0.72,
          tilt: ringBand === 0 ? -0.22 : ringBand === 1 ? 0.16 : -0.04,
          depthOffset: (Math.random() - 0.5) * 28,
          gold: Math.random() > 0.3,
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const renderFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      // Subtle golden eclipse halo behind the numeral
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.42);
      halo.addColorStop(0, 'rgba(245, 230, 190, 0.14)');
      halo.addColorStop(0.35, 'rgba(212, 175, 55, 0.07)');
      halo.addColorStop(0.7, 'rgba(11, 16, 32, 0.03)');
      halo.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Subtle hairline orbital ellipses
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.38, 360), Math.min(height * 0.19, 132), 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.43, 410), Math.min(height * 0.16, 114), 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(245, 230, 190, 0.08)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();

      for (const s of sparks) {
        if (advance) s.angle += s.speed;
        const cosA = Math.cos(s.angle);
        const sinA = Math.sin(s.angle);
        const lx = cosA * s.radiusX;
        const ly = sinA * s.radiusY + s.depthOffset;
        const cosT = Math.cos(s.tilt);
        const sinT = Math.sin(s.tilt);
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;

        const depthScale = 0.55 + (sinA + 1) * 0.35;
        const finalAlpha = s.alpha * (0.35 + (sinA + 1) * 0.38);

        ctx.beginPath();
        ctx.arc(px, py, s.size * depthScale, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(212, 175, 55, ${finalAlpha})`
          : `rgba(245, 230, 190, ${finalAlpha})`;
        ctx.fill();

        if (s.size > 1.75 && sinA > 0.25) {
          ctx.beginPath();
          ctx.arc(px, py, s.size * 3.1 * depthScale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 230, 190, ${finalAlpha * 0.18})`;
          ctx.fill();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reducedMotion) {
      renderFrame(false);
      return () => window.removeEventListener('resize', resize);
    }

    const loop = () => {
      renderFrame(true);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      id="intro"
      aria-label="Opening Introduction"
      className="relative z-10 flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center"
    >
      {/* Volumetric deep black & faint golden horizon rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(212,175,55,0.09)_0%,rgba(11,16,32,0.28)_38%,rgba(5,5,5,0.96)_76%)]"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-ray-breath absolute -top-24 left-1/2 h-[78vh] w-[26vw] max-w-[340px] origin-top bg-gradient-to-b from-[#f5e6be]/14 via-[#d4af37]/5 to-transparent blur-3xl"
          style={{ ['--ray-angle' as string]: '-18deg' }}
        />
        <div
          className="animate-ray-breath absolute -top-28 left-1/2 h-[82vh] w-[20vw] max-w-[260px] origin-top bg-gradient-to-b from-[#ffffff]/10 via-[#d4af37]/4 to-transparent blur-3xl"
          style={{ ['--ray-angle' as string]: '14deg', animationDelay: '-4s' }}
        />
        <div
          className="animate-ray-breath absolute -top-16 left-1/2 h-[70vh] w-[14vw] max-w-[180px] origin-top bg-gradient-to-b from-[#f5e6be]/16 via-transparent to-transparent blur-2xl"
          style={{ ['--ray-angle' as string]: '-2deg', animationDelay: '-2s' }}
        />
      </div>

      {/* Orbiting golden particle rings around 2026 */}
      <canvas
        ref={orbitCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Center hero narrative */}
      <div className="relative z-10 flex max-w-5xl flex-col items-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          className="mb-5 flex items-center gap-4"
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d4af37]/70 sm:w-14" />
          <p className="font-sans text-[11px] font-medium tracking-[0.42em] text-[#f5e6be]/90 uppercase sm:text-xs">
            The Final Moments Of
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d4af37]/70 sm:w-14" />
        </motion.div>

        {/* Hero 2026 Numeral */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.45 }}
          className="relative select-none"
        >
          <h1
            className="text-champagne-sweep font-display text-[clamp(5.2rem,22vw,16.5rem)] leading-[0.88] font-medium tracking-[0.06em]"
            aria-label="2026 — One chapter ends. Another begins."
          >
            2026
          </h1>

          {/* Soft cinematic light sweep beam across typography */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="animate-light-sweep-bar h-full w-1/4 bg-gradient-to-r from-transparent via-[#fffdf5]/22 to-transparent blur-md" />
            </div>
          )}
        </motion.div>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1], delay: 0.95 }}
          className="mt-7 font-editorial text-[clamp(1.25rem,2.6vw,1.95rem)] font-light tracking-[0.04em] text-[#e8e2d3]/90 italic"
        >
          One chapter ends. Another begins.
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 1.2 }}
          className="gold-hairline mt-8 w-44 sm:w-64"
        />
      </div>

      {/* Minimal bottom scroll instruction */}
      <motion.button
        id="intro-scroll-cta"
        type="button"
        onClick={onScrollNext}
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 1.45 }}
        className="group absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-center text-[#f5e6be]/75 transition-colors duration-300 hover:text-[#f5e6be] sm:bottom-11"
      >
        <span className="font-sans text-[10px] font-medium tracking-[0.34em] uppercase whitespace-nowrap sm:text-[11px]">
          Scroll to begin your next chapter
        </span>
        <span className="animate-scroll-cue flex h-7 w-7 items-center justify-center rounded-full border border-[#d4af37]/30 transition-colors group-hover:border-[#f5e6be]/70">
          <ArrowDown className="h-3.5 w-3.5 text-[#d4af37]" />
        </span>
      </motion.button>
    </section>
  );
}
