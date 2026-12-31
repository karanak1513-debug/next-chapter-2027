import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, Play, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FireworksCanvas, type FireworksHandle } from './FireworksCanvas';

interface ConfettiRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  color: string;
  alpha: number;
}

function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const colors = ['#D4AF37', '#F5E6BE', '#FFFFFF', '#E6C667', '#CBD5E1'];
    let ribbons: ConfettiRibbon[] = [];

    const createRibbon = (randomY: boolean): ConfettiRibbon => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.05 + Math.random() * 1.9,
      width: 5 + Math.random() * 6,
      height: 2.5 + Math.random() * 3.5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.08,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.04 + Math.random() * 0.06,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.55 + Math.random() * 0.4,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 768 ? 55 : 115;
      ribbons = Array.from({ length: count }, () => createRibbon(true));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < ribbons.length; i++) {
        const r = ribbons[i];
        r.tilt += r.tiltSpeed;
        r.rotation += r.rotationSpeed;
        r.x += r.vx + Math.sin(r.tilt) * 0.55;
        r.y += r.vy;

        if (r.y > height + 30) {
          ribbons[i] = createRibbon(false);
          continue;
        }

        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(r.tilt))));
        ctx.globalAlpha = r.alpha;
        ctx.fillStyle = r.color;
        ctx.fillRect(-r.width / 2, -r.height / 2, r.width, r.height);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function VortexCanvas({ phase }: { phase: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const count = 160;
    const particles = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 18 + Math.random() * 260,
      speed: 0.014 + Math.random() * 0.036,
      size: 0.8 + Math.random() * 2.1,
      alpha: 0.35 + Math.random() * 0.65,
      gold: Math.random() > 0.25,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      const swirlScale = phase >= 4 ? 1.55 : phase === 3 ? 1.0 : 0.42;
      const opacityMult = phase >= 6 ? 0.32 : phase >= 2 ? 0.95 : 0.15;

      for (const p of particles) {
        p.angle += p.speed * (phase === 3 ? 1.9 : 1.0);
        const r = p.radius * swirlScale;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r * 0.68;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(212, 175, 55, ${p.alpha * opacityMult})`
          : `rgba(245, 230, 190, ${p.alpha * opacityMult})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

interface CinematicTransitionOverlayProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen 8-step grand New Year transition overlay.
 * Phases:
 * 1: Near-black stillness
 * 2: Single golden light ignites at center
 * 3: Golden particles spiral around the light
 * 4: Circular energy wave expands outward
 * 5: Large glowing 3D numerals 2027 emerge
 * 6: Multiple fireworks burst in the background
 * 7: Golden confetti descends naturally
 * 8: Cinematic light sweep reveals final title
 */
export function CinematicTransitionOverlay({ open, onClose }: CinematicTransitionOverlayProps) {
  const [phase, setPhase] = useState(1);
  const fireworksRef = useRef<FireworksHandle>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      setPhase(1);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (reducedMotion) {
      setPhase(8);
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    setPhase(1);
    const schedule: Array<{ delay: number; action: () => void }> = [
      { delay: 450, action: () => setPhase(2) },
      { delay: 1150, action: () => setPhase(3) },
      { delay: 2200, action: () => setPhase(4) },
      {
        delay: 2950,
        action: () => {
          setPhase(5);
        },
      },
      {
        delay: 3650,
        action: () => {
          setPhase(6);
          fireworksRef.current?.launchVolley(4);
        },
      },
      {
        delay: 4450,
        action: () => {
          setPhase(7);
          fireworksRef.current?.launchVolley(3);
        },
      },
      {
        delay: 5150,
        action: () => {
          setPhase(8);
          fireworksRef.current?.launchVolley(4);
        },
      },
    ];

    const ids = schedule.map((step) => window.setTimeout(step.action, step.delay));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, reducedMotion]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="grand-transition-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Grand New Year 2027 Transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#020203]"
        >
          {/* Layer 1: Orbital particle vortex */}
          <VortexCanvas phase={phase} />

          {/* Layer 2: Fireworks bursts from step 6 onward */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{ opacity: phase >= 6 ? 1 : 0 }}
          >
            <FireworksCanvas
              ref={fireworksRef}
              variant="overlay"
              autoLaunch={phase >= 6}
              launchIntervalMs={1650}
            />
          </div>

          {/* Layer 3: Natural tumbling golden confetti from step 7 onward */}
          <ConfettiCanvas active={phase >= 7} />

          {/* Step 2: Single golden singularity */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: phase === 1 ? 0 : phase === 2 ? 1 : phase === 3 ? 1.9 : phase >= 5 ? 0.6 : 2.8,
              opacity: phase === 1 ? 0 : phase >= 5 ? 0.25 : 0.96,
            }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-8 w-8 rounded-full bg-[#fffaf0]"
            style={{
              boxShadow:
                '0 0 36px 14px rgba(245, 230, 190, 0.72), 0 0 96px 36px rgba(212, 175, 55, 0.42)',
            }}
          />

          {/* Step 4: Expanding circular energy waves */}
          {phase >= 4 && !reducedMotion && (
            <>
              <div
                aria-hidden="true"
                className="animate-ring-expand pointer-events-none absolute h-[240px] w-[240px] rounded-full border border-[#f5e6be]/70 shadow-[0_0_45px_rgba(212,175,55,0.45)] sm:h-[320px] sm:w-[320px]"
              />
              <div
                aria-hidden="true"
                className="animate-ring-expand pointer-events-none absolute h-[180px] w-[180px] rounded-full border border-[#d4af37]/50 sm:h-[260px] sm:w-[260px]"
                style={{ animationDelay: '0.28s' }}
              />
            </>
          )}

          {/* Close / skip control */}
          <button
            id="close-transition-btn"
            type="button"
            onClick={onClose}
            aria-label="Close transition and continue"
            className="btn-gold-ghost absolute top-6 right-6 z-20 inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-[10px] font-medium tracking-[0.26em] uppercase sm:top-8 sm:right-8"
          >
            <span>{phase >= 8 ? 'Continue' : 'Skip'}</span>
            <X className="h-3.5 w-3.5" />
          </button>

          {/* Step 5 & 8: Emergent 3D 2027 monument & final title */}
          <div className="relative z-10 flex max-w-4xl flex-col items-center px-6 text-center">
            <AnimatePresence>
              {phase >= 8 && (
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 18, letterSpacing: '0.5em' }}
                  animate={{ opacity: 1, y: 0, letterSpacing: '0.38em' }}
                  transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-3 font-sans text-[clamp(0.85rem,2vw,1.15rem)] font-medium text-[#f5e6be] uppercase"
                >
                  Happy New Year
                </motion.p>
              )}
            </AnimatePresence>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.72, y: 18, filter: 'blur(14px)' }}
              animate={
                phase >= 5
                  ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, scale: 0.72, y: 18, filter: 'blur(14px)' }
              }
              transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative select-none"
            >
              <span className="numeral-3d-2027 block text-[clamp(4.6rem,20vw,14rem)] leading-[0.9] font-semibold tracking-[0.06em]">
                2027
              </span>
              {phase >= 8 && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="animate-light-sweep-bar h-full w-1/3 bg-gradient-to-r from-transparent via-[#fffdf5]/30 to-transparent blur-md" />
                </div>
              )}
            </motion.div>

            <AnimatePresence>
              {phase >= 8 && (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                  className="mt-7 flex flex-col items-center"
                >
                  <div className="gold-hairline mb-6 w-48 sm:w-72" />
                  <p className="font-editorial text-[clamp(1.25rem,2.8vw,2rem)] font-light text-[#f5e6be]/94 italic">
                    A New Year. A New Beginning. Endless Possibilities.
                  </p>
                  <button
                    id="enter-2027-btn"
                    type="button"
                    onClick={onClose}
                    className="btn-gold-primary mt-9 inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 font-sans text-[11px] font-semibold tracking-[0.26em] uppercase"
                  >
                    <span>Explore 2027</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Minimal sequence progress indicator */}
          <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
              <span
                key={step}
                className="h-1 rounded-full transition-all duration-500"
                style={{
                  width: phase === step ? 24 : 7,
                  backgroundColor:
                    phase >= step ? 'rgba(245, 230, 190, 0.85)' : 'rgba(212, 175, 55, 0.22)',
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface NewYearTransitionProps {
  onPlayCinema: () => void;
  onPlaySoundtrackShow?: () => void;
}

/**
 * Editorial inline reveal section for the Grand 2027 Arrival.
 */
export function NewYearTransition({ onPlayCinema, onPlaySoundtrackShow }: NewYearTransitionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="transition"
      aria-label="Welcome 2027"
      className="relative z-10 flex min-h-[104svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center"
    >
      {/* Dramatic near-black radial spotlight revealing the sculpted 2027 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(212,175,55,0.16)_0%,rgba(11,16,32,0.52)_34%,rgba(5,5,5,0.98)_76%)]"
      />

      {/* Celebratory ambient confetti falling subtly in the background */}
      <ConfettiCanvas active={true} />

      {/* Delicate celestial concentric rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4af37]/14 sm:h-[520px] sm:w-[520px] md:h-[640px] md:w-[640px]"
      />
      <div
        aria-hidden="true"
        className="animate-soft-glow pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f5e6be]/18 sm:h-[360px] sm:w-[360px]"
      />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 flex items-center gap-3.5"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
          <p className="font-sans text-[11px] font-medium tracking-[0.42em] text-[#f5e6be]/90 uppercase">
            Chapter III · The Grand Arrival
          </p>
          <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 26, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center select-none"
        >
          <h2 className="flex flex-col items-center">
            <span className="font-display text-[clamp(1.7rem,4.5vw,3.4rem)] leading-[1.08] font-normal tracking-[0.28em] text-[#f5e6be]">
              HAPPY
            </span>
            <span className="mt-1 font-display text-[clamp(2.2rem,5.8vw,4.5rem)] leading-[1.05] font-medium tracking-[0.18em] text-white">
              NEW YEAR
            </span>
            <span className="numeral-3d-2027 relative mt-2 block text-[clamp(4.6rem,18vw,13.5rem)] leading-[0.88] font-semibold tracking-[0.05em]">
              2027
            </span>
          </h2>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="gold-hairline my-8 w-44 sm:w-64"
        />

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1], delay: 0.22 }}
          className="max-w-2xl font-editorial text-[clamp(1.35rem,2.8vw,2.2rem)] leading-snug font-light text-[#f5e6be]/94 italic"
        >
          A New Year. A New Beginning. Endless Possibilities.
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.32 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            id="play-cinema-sequence-btn"
            type="button"
            onClick={onPlayCinema}
            className="btn-gold-ghost inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-[11px] font-medium tracking-[0.24em] uppercase"
          >
            <Play className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />
            <span>Watch Transition Sequence</span>
          </button>

          {onPlaySoundtrackShow && (
            <button
              id="play-soundtrack-show-btn"
              type="button"
              onClick={onPlaySoundtrackShow}
              className="btn-gold-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-[11px] font-semibold tracking-[0.24em] uppercase"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>6-Scene Soundtrack Show</span>
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
}
