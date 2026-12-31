import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { copyToClipboard, shareNewYearGreeting } from '../utils/share';
import { SHARE_MESSAGE } from '../utils/wishes';

interface ShareSectionProps {
  onReplayExperience: () => void;
}

export function ShareSection({ onReplayExperience }: ShareSectionProps) {
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => {
      setFeedback((current) => (current === message ? null : current));
    }, 3200);
  };

  const handleShare = async () => {
    const outcome = await shareNewYearGreeting(SHARE_MESSAGE);
    if (outcome === 'shared') {
      showFeedback('Wishes shared successfully.');
    } else if (outcome === 'copied') {
      setCopied(true);
      showFeedback('Greeting copied to your clipboard — ready to share!');
      window.setTimeout(() => setCopied(false), 2600);
    } else if (outcome === 'failed') {
      showFeedback('Unable to access sharing here. Please copy the message manually.');
    }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(SHARE_MESSAGE);
    if (ok) {
      setCopied(true);
      showFeedback('New Year 2027 greeting copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      showFeedback('Clipboard access unavailable. Please select and copy the message above.');
    }
  };

  return (
    <section
      id="share"
      aria-label="Share New Year Wishes"
      className="relative z-10 flex w-full flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-28 text-center sm:pt-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_68%,rgba(11,16,32,0.84)_0%,rgba(5,5,5,0.98)_76%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase"
        >
          Final Chapter · Pass It On
        </motion.p>

        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="text-metallic-gold font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.1] font-medium tracking-[0.06em]"
        >
          SHARE THE HAPPINESS
        </motion.h2>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.95, delay: 0.1 }}
          className="glass-obsidian mt-10 w-full max-w-2xl rounded-3xl px-7 py-8 sm:px-10 sm:py-10"
        >
          <p className="font-editorial text-[clamp(1.2rem,2.4vw,1.65rem)] leading-relaxed font-light text-[#f5e6be]/94 italic">
            “{SHARE_MESSAGE}”
          </p>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.95, delay: 0.18 }}
          className="mt-10 flex w-full flex-col items-stretch justify-center gap-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
        >
          <button
            id="share-wishes-btn"
            type="button"
            onClick={handleShare}
            className="btn-gold-primary inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-4 font-sans text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            <Share2 className="h-4 w-4" />
            <span>Share New Year Wishes</span>
          </button>

          <button
            id="copy-greeting-btn"
            type="button"
            onClick={handleCopy}
            className="btn-gold-ghost inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-4 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#f5e6be]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#d4af37]" />
                <span>Copy Greeting</span>
              </>
            )}
          </button>

          <button
            id="replay-experience-btn"
            type="button"
            onClick={onReplayExperience}
            className="btn-gold-ghost inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-4 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
          >
            <RotateCcw className="h-4 w-4 text-[#d4af37]" />
            <span>Replay Experience</span>
          </button>
        </motion.div>

        {/* Live accessible toast feedback */}
        <div className="mt-6 flex h-8 items-center justify-center" aria-live="polite">
          <AnimatePresence>
            {feedback && (
              <motion.p
                data-testid="share-feedback"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="rounded-full border border-[#d4af37]/30 bg-[#0b1020]/80 px-4 py-1.5 font-sans text-xs font-light tracking-[0.06em] text-[#f5e6be]"
              >
                {feedback}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Minimal luxury colophon footer */}
        <footer className="mt-20 flex w-full flex-col items-center">
          <div className="gold-hairline mb-8 w-full max-w-md" />
          <p className="font-display text-sm tracking-[0.38em] text-[#f5e6be]/85 uppercase">
            2026 → 2027
          </p>
          <p className="mt-2.5 font-sans text-[11px] font-light tracking-[0.22em] text-[#a7a7a7]/75 uppercase">
            The Next Chapter · Crafted With Light &amp; Hope
          </p>
        </footer>
      </div>
    </section>
  );
}
