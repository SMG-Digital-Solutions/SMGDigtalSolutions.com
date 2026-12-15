import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, MotionConfig, type PanInfo } from 'framer-motion';
import { EnvelopeSimple, Phone, X } from '@phosphor-icons/react';
import { openBookingDrawer } from './BookingDrawer';
import { EMAIL, EMAIL_HREF, PHONE_DISPLAY, PHONE_HREF } from '../lib/site';

export interface MobileMenuLink {
  href: string;
  label: string;
}

interface MobileMenuProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
  links: MobileMenuLink[];
  /** The button that opens the menu; gets focus back when the menu closes. */
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])';

/**
 * "page" on the page a link points to, "true" on the section a page belongs
 * to (the Websites page sits under Services). Links to other homepage
 * sections are never marked, since the visitor may be anywhere on that page.
 */
function currentState(href: string, pathname: string): 'page' | 'true' | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  if (href === '/#top') return path === '/' ? 'page' : undefined;
  if (href === '/#services') return path.startsWith('/services/') ? 'true' : undefined;
  return href === path ? 'page' : undefined;
}

/**
 * Full-height phone menu that slides in from the right: the whole screen on
 * phones, a 480px panel over a dimmed page on tablets. Follows the ARIA
 * dialog pattern (focus moves in, is trapped, returns to the menu button)
 * and closes with the X, Escape, a link, a swipe right or a tap outside.
 *
 * Rendered into <body> so no header or section can clip it or sit on top.
 */
export default function MobileMenu({ id, isOpen, onClose, links, triggerRef }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openBookingAfterClose = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      // Runs after the cleanup below, so the booking drawer records the menu
      // button as its trigger and takes over the scroll lock cleanly.
      if (openBookingAfterClose.current) {
        openBookingAfterClose.current = false;
        openBookingDrawer({ context: 'Free website audit', isAuditRequest: true });
      }
      return;
    }

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = panelRef.current.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      // preventScroll: a link in the menu may be scrolling to its section.
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose, triggerRef]);

  if (typeof document === 'undefined') return null;

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (info.offset.x > 90 || info.velocity.x > 500) onClose();
  };

  const handleBookingClick = () => {
    openBookingAfterClose.current = true;
    onClose();
  };

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-black/60"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
        {isOpen && (
          <motion.div
            key="menu-panel"
            ref={panelRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 0.2, ease: 'easeIn' } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.8 }}
            onDragEnd={handleDragEnd}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-[480px] flex-col overflow-y-auto overscroll-contain bg-white text-[#121212] shadow-2xl dark:bg-[#0B1F2E] dark:text-[#F7F7F7]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-black/10 py-3 pl-6 pr-4 dark:border-white/15">
              <p className="text-base font-semibold text-[#4b5563] dark:text-[#d5dde4]">Menu</p>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={onClose}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-black/5 transition hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C7684] dark:bg-white/10 dark:hover:bg-white/15 dark:focus-visible:outline-[#56AA51]"
              >
                <X size={22} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Main menu">
              <ul className="divide-y divide-black/10 border-b border-black/10 dark:divide-white/15 dark:border-white/15">
                {links.map((link) => {
                  const current = currentState(link.href, window.location.pathname);
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        draggable={false}
                        aria-current={current}
                        onClick={onClose}
                        className={`flex min-h-14 items-center px-6 py-2 text-2xl tracking-tight transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0C7684] dark:focus-visible:outline-[#56AA51] ${
                          current
                            ? 'bg-[#0C7684]/10 font-bold text-[#0A6470] dark:bg-[#56AA51]/15 dark:text-[#7CC978]'
                            : 'font-semibold hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto shrink-0 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
              <button
                type="button"
                data-cta="mobile-menu-audit"
                onClick={handleBookingClick}
                className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#56AA51] px-6 text-base font-semibold text-[#03253B] transition hover:bg-[#4E9C49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0C7684] dark:focus-visible:outline-white"
              >
                Book a free audit
              </button>
              <a
                href={PHONE_HREF}
                draggable={false}
                className="mt-3 flex min-h-12 items-center gap-3 text-base font-medium text-[#0A6470] underline-offset-4 hover:underline dark:text-[#7CC978]"
              >
                <Phone size={20} weight="bold" aria-hidden="true" />
                {PHONE_DISPLAY}
              </a>
              <a
                href={EMAIL_HREF}
                draggable={false}
                className="flex min-h-12 items-center gap-3 text-base font-medium text-[#0A6470] underline-offset-4 hover:underline dark:text-[#7CC978]"
              >
                <EnvelopeSimple size={20} weight="bold" aria-hidden="true" />
                {EMAIL}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  );
}
