import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { NEW_YEAR_WISHES, getNextWish } from '../utils/wishes';

interface WishGeneratorProps {
  onWishReveal?: () => void;
}

export function WishGenerator({ onWishReveal }: WishGeneratorProps = {}) {
  const reducedMotion = useReducedMotion();
  const [wishState, setWishState] = useState<{ text: string; index: number; revealId: number } | null>(
    null
  );

  const revealWish = () => {
    const next = getNextWish(wishState?.index ?? null);
    setWishState({
      text: next.text,
      index: next.index,
      revealId: (wishState?.revealId ?? 0) + 1,
    });
    onWishReveal?.();
  };

  return (
    <section
      id="wish-generator"
      aria-label="Interactive Wish Generator"
      className="relative z-10 flex min-h-[82svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_50%,rgba(212,175,55,0.08)_0%,rgba(11,16,32,0.55)_42%,rgba(5,5,5,0.96)_80%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase"
        >
          Your Personal Note
        </motion.p>

        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(1.95rem,4.6vw,3.3rem)] leading-tight font-medium tracking-[0.06em] text-white"
        >
          MAKE A WISH FOR 2027
        </motion.h2>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="mx-auto mt-4 max-w-lg font-sans text-sm font-light leading-relaxed text-[#a7a7a7] sm:text-base"
        >
          Draw a quiet blessing crafted for the year ahead. Every reveal carries a different wish.
        </motion.p>

        {/* Interactive revealed wish card */}
        <div className="mt-12 min-h-[210px] w-full sm:min-h-[236px]">
          <AnimatePresence mode="wait">
            {wishState ? (
              <motion.div
                key={wishState.revealId}
                data-testid="generated-wish-card"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 20, scale: 0.94, rotateX: 16, filter: 'blur(6px)' }
                }
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0, filter: 'blur(0px)' }}
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, y: -16, scale: 0.96, filter: 'blur(5px)' }
                }
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="glass-obsidian relative flex min-h-[210px] flex-col items-center justify-center overflow-hidden rounded-3xl px-7 py-10 sm:min-h-[236px] sm:px-12"
              >
                {/* One-shot metallic light sheen sweeping across revealed wish */}
                {!reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    <div className="animate-wish-sheen h-full w-1/3 bg-gradient-to-r from-transparent via-[#f5e6be]/16 to-transparent" />
                  </div>
                )}

                {/* Delicate filigree corners */}
                <span aria-hidden="true" className="absolute left-5 top-5 h-4 w-4 border-l border-t border-[#d4af37]/50" />
                <span aria-hidden="true" className="absolute right-5 top-5 h-4 w-4 border-r border-t border-[#d4af37]/50" />
                <span aria-hidden="true" className="absolute bottom-5 left-5 h-4 w-4 border-b border-l border-[#d4af37]/50" />
                <span aria-hidden="true" className="absolute bottom-5 right-5 h-4 w-4 border-b border-r border-[#d4af37]/50" />

                <span className="mb-4 font-sans text-[10px] font-medium tracking-[0.34em] text-[#d4af37]/85 uppercase">
                  Wish {String(wishState.index + 1).padStart(2, '0')} / {NEW_YEAR_WISHES.length}
                </span>

                <p
                  data-testid="generated-wish-text"
                  className="font-editorial text-[clamp(1.45rem,3vw,2.15rem)] leading-snug font-normal text-[#f5e6be] italic"
                >
                  “{wishState.text}”
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="empty-wish-slot"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                className="flex min-h-[210px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#d4af37]/24 bg-[#0b1020]/30 px-6 py-10 sm:min-h-[236px]"
              >
                <Sparkles className="mb-4 h-7 w-7 text-[#d4af37]/65" />
                <p className="font-editorial text-xl font-light tracking-wide text-[#a7a7a7] italic sm:text-2xl">
                  Your 2027 wish is waiting to be unveiled.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            id="reveal-wish-btn"
            type="button"
            onClick={revealWish}
            className="btn-gold-primary inline-flex items-center gap-2.5 rounded-full px-8 py-4 font-sans text-xs font-semibold tracking-[0.24em] uppercase"
          >
            <Sparkles className="h-4 w-4" />
            <span>{wishState ? 'Reveal Another Wish ✨' : 'Reveal My Wish ✨'}</span>
          </button>

          {wishState && (
            <button
              id="reset-wish-btn"
              type="button"
              onClick={() => setWishState(null)}
              className="btn-gold-ghost inline-flex items-center gap-2 rounded-full px-5 py-4 font-sans text-[11px] font-medium tracking-[0.2em] uppercase"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>Replay Card</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
