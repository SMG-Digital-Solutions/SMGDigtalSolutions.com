import { motion, MotionConfig } from 'framer-motion';
import { Sparkle } from '@phosphor-icons/react';

/**
 * Floating stat card shown alongside the hero headline. Wrapped in
 * `MotionConfig reducedMotion="user"` so the infinite float animation is
 * automatically disabled for visitors who have requested reduced motion at
 * the OS level (WCAG 2.3.3).
 */
export default function HeroFloatingCard() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: [0, -12, 0] }}
        transition={{
          opacity: { duration: 0.8 },
          y: { duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
        }}
        className="w-full max-w-sm rounded-2xl border border-black/10 bg-gradient-to-br from-white to-white p-6 shadow-xl backdrop-blur-md dark:border-white/10 dark:from-white/20 dark:to-white/15"
        style={{ position: 'relative', zIndex: 100 }}
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#56AA51]/30 to-[#0C7684]/20">
            <Sparkle size={24} weight="bold" className="text-[#56AA51]" />
          </div>

          <div className="flex-1">
            {/* Not a heading: it comes right after the page's h1, where an h3 would skip a level. */}
            <p className="text-sm font-bold text-[#121212] dark:text-white">AI-assisted, designer-finished</p>
            <p className="mt-1 text-xs leading-5 text-[#4b5563] dark:text-white/70">
              Built fast with AI, then refined and checked by hand.
            </p>

            {/* No numbers here unless they come from real, measured client
                results (SMG honesty rules). */}
            <div className="mt-4">
              <div className="text-lg font-black text-[#0C7684] dark:text-[#56AA51]">Mobile-first</div>
              <div className="text-xs text-[#4b5563] dark:text-white/60">Designed for phones first, then scaled up</div>
            </div>
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
