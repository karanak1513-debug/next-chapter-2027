import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface DissolveParticle {
  originX: number;
  originY: number;
  centerX: number;
  centerY: number;
  swirlAngle: number;
  swirlRadius: number;
  delay: number;
  size: number;
  hue: 'gold' | 'champagne' | 'white';
}

export function Goodbye2026() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgGlowRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: DissolveParticle[] = [];
    let rafId = 0;

    const sampleTypography = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || Math.min(window.innerHeight * 0.56, 460);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen rasterization of "2026" to turn real letterforms into golden particles
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.floor(width));
      off.height = Math.max(1, Math.floor(height));
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(width * 0.28, height * 0.72, 270);
      octx.clearRect(0, 0, off.width, off.height);
      octx.fillStyle = '#ffffff';
      octx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('2026', off.width / 2, off.height / 2);

      const image = octx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 640 ? 5 : 6;
      const sampled: DissolveParticle[] = [];
      const cx = off.width / 2;
      const cy = off.height / 2;

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const alpha = image[(y * off.width + x) * 4 + 3];
          if (alpha > 130) {
            const jitterX = (Math.random() - 0.5) * 2.2;
            const jitterY = (Math.random() - 0.5) * 2.2;
            const dx = x - cx;
            const dy = y - cy;
            const distFromCenter = Math.hypot(dx, dy);
            const maxDist = Math.max(cx, 1);
            const roll = Math.random();
            sampled.push({
              originX: x + jitterX,
              originY: y + jitterY,
              centerX: cx + (Math.random() - 0.5) * 26,
              centerY: cy + (Math.random() - 0.5) * 26,
              swirlAngle: Math.atan2(dy, dx),
              swirlRadius: 18 + Math.random() * 88,
              delay: Math.min(0.42, (1 - distFromCenter / maxDist) * 0.24 + Math.random() * 0.22),
              size: 1.05 + Math.random() * 1.45,
              hue: roll < 0.56 ? 'gold' : roll < 0.88 ? 'champagne' : 'white',
            });
          }
        }
      }

      // Cap particle budget smoothly for consistent 60fps across devices
      const maxParticles = width < 768 ? 950 : 2100;
      if (sampled.length > maxParticles) {
        const stride = Math.ceil(sampled.length / maxParticles);
        particles = sampled.filter((_, idx) => idx % stride === 0);
      } else {
        particles = sampled;
      }
    };

    const drawDissolve = (rawProgress: number) => {
      const p = Math.max(0, Math.min(1, rawProgress));
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Central convergence glow intensifies as particles travel inward
      const coreIntensity = Math.pow(Math.sin(Math.min(1, p * 1.08) * Math.PI * 0.72), 1.4);
      const glowRadius = 56 + p * Math.min(width, height) * 0.42;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRadius);
      grad.addColorStop(0, `rgba(245, 230, 190, ${0.06 + coreIntensity * 0.42})`);
      grad.addColorStop(0.32, `rgba(212, 175, 55, ${0.03 + coreIntensity * 0.2})`);
      grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const localT = Math.max(0, Math.min(1, (p - pt.delay * 0.7) / 0.72));
        // Smooth cubic ease-in-out
        const ease =
          localT < 0.5 ? 4 * localT * localT * localT : 1 - Math.pow(-2 * localT + 2, 3) / 2;

        // Swirl inward into the radiant core
        const spiralStrength = Math.sin(ease * Math.PI) * pt.swirlRadius;
        const angle = pt.swirlAngle + ease * 2.15;
        const x =
          pt.originX +
          (pt.centerX - pt.originX) * ease +
          Math.cos(angle) * spiralStrength * 0.42;
        const y =
          pt.originY +
          (pt.centerY - pt.originY) * ease +
          Math.sin(angle) * spiralStrength * 0.28;

        const alpha = localT < 0.85 ? 0.88 : (1 - localT) / 0.15 * 0.88;
        const radius = pt.size * (1 - ease * 0.28 + Math.sin(ease * Math.PI) * 0.35);

        if (alpha <= 0.01) continue;

        ctx.fillStyle =
          pt.hue === 'gold'
            ? `rgba(212, 175, 55, ${alpha})`
            : pt.hue === 'champagne'
              ? `rgba(245, 230, 190, ${alpha})`
              : `rgba(255, 255, 255, ${alpha * 0.92})`;
        ctx.fillRect(x - radius * 0.5, y - radius * 0.5, radius, radius);
      }

      // Luminous pin-light core ready for the next chapter
      if (p > 0.38) {
        const starAlpha = Math.min(1, (p - 0.38) / 0.45);
        const coreR = 2 + starAlpha * 4.5;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 252, 240, ${starAlpha * 0.9})`;
        ctx.fill();
      }
    };

    sampleTypography();
    drawDissolve(0);

    const onResize = () => {
      sampleTypography();
      drawDissolve(progressRef.current);
    };
    window.addEventListener('resize', onResize, { passive: true });

    if (reducedMotion) {
      drawDissolve(0.12);
      return () => window.removeEventListener('resize', onResize);
    }

    const ctxGsap = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top 72%',
        end: 'bottom 28%',
        scrub: 0.75,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          if (bgGlowRef.current) {
            bgGlowRef.current.style.opacity = `${0.16 + self.progress * 0.74}`;
          }
        },
      });

      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current,
          { y: 36, opacity: 0.7 },
          {
            y: -18,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'center center',
              scrub: 0.6,
            },
          }
        );
      }

      return () => {
        trigger.kill();
      };
    }, section);

    const tick = () => {
      drawDissolve(progressRef.current);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      ctxGsap.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="goodbye"
      ref={sectionRef}
      aria-label="Goodbye 2026"
      className="relative z-10 flex min-h-[115svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center sm:py-36"
    >
      {/* Background subtly brightens from pure obsidian to luminous midnight navy */}
      <div
        ref={bgGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse 80% 62% at 50% 50%, rgba(212, 175, 55, 0.14) 0%, rgba(11, 16, 32, 0.88) 46%, rgba(5, 5, 5, 0.96) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase"
        >
          Chapter I · Farewell
        </motion.p>

        {/* Scroll-linked dissolving 2026 particle canvas */}
        <div className="relative my-2 w-full max-w-4xl">
          <canvas
            ref={canvasRef}
            aria-label="2026 dissolving into golden particles"
            className="mx-auto block h-[190px] w-full sm:h-[260px] md:h-[310px]"
          />
          <span className="sr-only">2026 dissolves into golden particles toward the center.</span>
        </div>

        <div ref={copyRef} className="mt-4 flex flex-col items-center">
          <motion.h2
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="text-metallic-gold font-display text-[clamp(2.4rem,6.8vw,5.4rem)] leading-[1.06] font-medium tracking-[0.06em]"
          >
            THANK YOU, 2026.
          </motion.h2>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
            className="mt-7 max-w-2xl font-sans text-[clamp(1rem,1.8vw,1.22rem)] leading-relaxed font-light text-[#e5e2db]/88"
          >
            For the lessons, memories, challenges, victories and moments that made us stronger.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="gold-hairline my-10 w-40 sm:w-56"
          />

          <motion.blockquote
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.26 }}
            className="max-w-3xl font-editorial text-[clamp(1.35rem,2.8vw,2.2rem)] leading-snug font-light text-[#f5e6be]/92 italic"
          >
            “Every ending carries the beginning of something extraordinary.”
          </motion.blockquote>
        </div>
      </div>
    </section>
  );
}
