import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Sparkles } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { TARGET_TIMEZONE, padTwo, type CountdownSnapshot } from '../utils/date';

interface CountdownProps {
  countdown: CountdownSnapshot;
  isCelebrationMode: boolean;
  onTriggerTransition: () => void;
}

interface TiltTileProps {
  label: string;
  value: string;
  reducedMotion: boolean;
  testId: string;
}

function CountdownTile({ label, value, reducedMotion, testId }: TiltTileProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 10,
      rotateY: x * 12,
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  return (
    <div
      className="perspective-[900px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <motion.div
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 22, mass: 0.6 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="glass-obsidian group relative flex h-[126px] flex-col items-center justify-center overflow-hidden rounded-2xl px-3 py-5 sm:h-[168px] sm:rounded-3xl sm:px-5 md:h-[196px]"
      >
        {/* Inner golden corner ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#f5e6be]/50 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_50%_0%,rgba(212,175,55,0.12),transparent_62%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Animated numeral slot */}
        <div
          data-testid={testId}
          className="relative flex h-[56px] w-full items-center justify-center overflow-hidden sm:h-[84px] md:h-[104px]"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              initial={reducedMotion ? false : { y: '48%', opacity: 0, filter: 'blur(4px)' }}
              animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
              exit={reducedMotion ? undefined : { y: '-48%', opacity: 0, filter: 'blur(4px)' }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="text-metallic-gold tabular-nums absolute font-display text-[clamp(2.35rem,6.5vw,5.15rem)] leading-none font-medium tracking-[0.04em]"
            >
              {value}
            </motion.span>
          </AnimatePresence>
        </div>

        <span className="mt-2 font-sans text-[10px] font-medium tracking-[0.3em] text-[#a7a7a7] uppercase sm:mt-3 sm:text-[11px]">
          {label}
        </span>
      </motion.div>
    </div>
  );
}

export function Countdown({
  countdown,
  isCelebrationMode,
  onTriggerTransition,
}: CountdownProps) {
  const reducedMotion = useReducedMotion();
  const showWelcomeState = countdown.isComplete || isCelebrationMode;

  const units = [
    { label: 'Days', value: padTwo(countdown.days), testId: 'countdown-days' },
    { label: 'Hours', value: padTwo(countdown.hours), testId: 'countdown-hours' },
    { label: 'Minutes', value: padTwo(countdown.minutes), testId: 'countdown-minutes' },
    { label: 'Seconds', value: padTwo(countdown.seconds), testId: 'countdown-seconds' },
  ];

  return (
    <section
      id="countdown"
      aria-label="Countdown to New Year 2027"
      className="relative z-10 flex min-h-[96svh] w-full flex-col items-center justify-center overflow-hidden px-5 py-28 text-center sm:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(11,16,32,0.8)_0%,rgba(5,5,5,0.92)_74%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase"
        >
          Chapter II · {showWelcomeState ? 'The Moment Has Arrived' : 'The Final Countdown'}
        </motion.p>

        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(2rem,5vw,3.9rem)] leading-[1.12] font-medium tracking-[0.06em] text-white"
        >
          {showWelcomeState ? '2027 IS HERE' : 'COUNTING DOWN TO 2027'}
        </motion.h2>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-[#d4af37]/25 bg-[#0b1020]/55 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-[#f5e6be]/85 uppercase"
        >
          <Clock className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>
            {countdown.istDate} · {countdown.istClock} IST ({TARGET_TIMEZONE})
          </span>
        </motion.div>

        <AnimatePresence mode="wait">
          {!showWelcomeState ? (
            <motion.div
              key="countdown-grid"
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 sm:mt-14"
            >
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5 md:gap-6">
                {units.map((unit) => (
                  <CountdownTile
                    key={unit.label}
                    label={unit.label}
                    value={unit.value}
                    reducedMotion={reducedMotion}
                    testId={unit.testId}
                  />
                ))}
              </div>

              <p className="mt-8 font-sans text-xs font-light tracking-[0.18em] text-[#a7a7a7] uppercase">
                Target · January 1, 2027 · 00:00:00 Asia/Kolkata
              </p>

              <div className="mt-9 flex justify-center">
                <button
                  id="preview-midnight-btn"
                  type="button"
                  onClick={onTriggerTransition}
                  className="btn-gold-ghost inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-sans text-[11px] font-medium tracking-[0.26em] uppercase"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Preview Midnight Transition</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="celebration-state"
              data-testid="post-midnight-banner"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="glass-obsidian mx-auto mt-12 flex max-w-3xl flex-col items-center rounded-3xl px-6 py-12 sm:px-12 sm:py-14"
            >
              <span className="font-sans text-[11px] font-medium tracking-[0.38em] text-[#d4af37] uppercase">
                Midnight Crossed · Asia/Kolkata
              </span>
              <div className="mt-4 flex items-center justify-center gap-4 sm:gap-6">
                <span className="font-display text-[clamp(1.6rem,4vw,2.6rem)] text-[#a7a7a7]/65 line-through decoration-[#d4af37]/50">
                  2026
                </span>
                <span className="text-[#d4af37]" aria-hidden="true">
                  →
                </span>
                <span className="text-champagne-sweep font-display text-[clamp(2.8rem,7vw,5.2rem)] leading-none font-semibold tracking-[0.06em]">
                  2027
                </span>
              </div>
              <p className="mt-5 max-w-xl font-editorial text-[clamp(1.2rem,2.4vw,1.65rem)] font-light text-[#f5e6be]/92 italic">
                Welcome to a brand-new chapter of hope, clarity and endless possibilities.
              </p>
              <button
                id="replay-midnight-btn"
                type="button"
                onClick={onTriggerTransition}
                className="btn-gold-primary mt-8 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-[11px] font-semibold tracking-[0.24em] uppercase"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Play Grand Transition</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
