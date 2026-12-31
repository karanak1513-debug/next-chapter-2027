import { motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

function GoldWord({ children }: { children: string }) {
  return <span className="font-medium text-[#f5e6be]">{children}</span>;
}

export function WishesSection() {
  const reducedMotion = useReducedMotion();

  const lineVariants = {
    hidden: reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.0,
        delay: reducedMotion ? 0 : index * 0.14,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  return (
    <section
      id="wishes"
      aria-label="New Year Wishes"
      className="relative z-10 flex min-h-[92svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center sm:py-36"
    >
      {/* Soft luminous midnight navy backing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_64%_at_50%_50%,rgba(11,16,32,0.88)_0%,rgba(5,5,5,0.96)_76%)]"
      />

      {/* Delicate floating decorative star rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-[18%] h-40 w-40 rounded-full border border-[#d4af37]/10 blur-[0.5px] sm:h-60 sm:w-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14%] left-[6%] h-32 w-32 rounded-full border border-[#f5e6be]/10 sm:h-48 sm:w-48"
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-sans text-[11px] font-medium tracking-[0.42em] text-[#d4af37]/90 uppercase"
        >
          Chapter IV · For Everyone
        </motion.p>

        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="text-metallic-gold font-display text-[clamp(2rem,4.8vw,3.5rem)] leading-[1.14] font-medium tracking-[0.06em]"
        >
          A LITTLE WISH FOR EVERYONE
        </motion.h2>

        <div className="gold-hairline mx-auto my-10 w-36 sm:w-52" />

        <div className="space-y-8 font-editorial text-[clamp(1.38rem,2.6vw,2rem)] leading-[1.6] font-light text-white/92">
          <motion.p
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={lineVariants}
            className="text-[clamp(1.55rem,3vw,2.35rem)] text-[#f5e6be]"
          >
            Wishing you a very Happy New Year 2027!
          </motion.p>

          <motion.p
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={lineVariants}
          >
            May this new year bring <GoldWord>new opportunities</GoldWord>,{' '}
            <GoldWord>endless happiness</GoldWord>, <GoldWord>good health</GoldWord>,{' '}
            <GoldWord>peace</GoldWord> and <GoldWord>success</GoldWord>.
          </motion.p>

          <motion.p
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={lineVariants}
          >
            May your hard work turn into <GoldWord>achievements</GoldWord>, your dreams turn into{' '}
            <GoldWord>reality</GoldWord>, and every new day bring something{' '}
            <GoldWord>beautiful</GoldWord>.
          </motion.p>

          <motion.p
            custom={3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={lineVariants}
            className="italic text-[#e8e3d5]/90"
          >
            Here&apos;s to <GoldWord>new beginnings</GoldWord>,{' '}
            <GoldWord>unforgettable moments</GoldWord> and a wonderful year ahead!
          </motion.p>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mt-14 flex items-center justify-center gap-4 text-[#d4af37]/75"
          aria-hidden="true"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#d4af37]/50" />
          <span className="font-display text-sm tracking-[0.35em]">✦ 2027 ✦</span>
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d4af37]/50" />
        </motion.div>
      </div>
    </section>
  );
}
