import { motion, MotionConfig } from 'framer-motion';
import { openBookingDrawer } from './BookingDrawer';

/** The homepage's main "Book a free audit" button. Opens the in-app booking drawer. */
export default function AuditButton() {
  const handleClick = () => {
    openBookingDrawer({ context: 'Free website audit', isAuditRequest: true });
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        type="button"
        onClick={handleClick}
        whileTap={{ scale: 0.98 }}
        whileHover={{
          y: -4,
          scale: 1.02,
          boxShadow: '0 30px 70px rgba(0, 200, 220, 0.45), 0 0 50px rgba(0, 200, 220, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        style={{ willChange: 'transform, box-shadow' }}
        className="inline-flex min-w-[252px] items-center justify-center gap-2 rounded-full bg-[#56AA51] px-6 py-3.5 text-sm font-semibold text-[#03253B] shadow-[0_16px_36px_rgba(86,170,81,0.24)] transition hover:bg-[#4E9C49] dark:bg-[#56AA51]"
        data-cta="homepage-audit"
      >
        Book a free audit
      </motion.button>
    </MotionConfig>
  );
}
