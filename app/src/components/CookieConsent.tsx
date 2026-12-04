import { useEffect, useState } from 'react';
import { COOKIE_CONSENT_STORAGE_KEY, type CookieConsentChoice } from '../lib/consent';

declare global {
  interface Window {
    __smgEnableTracking?: () => void;
  }
}

function storeChoice(choice: CookieConsentChoice) {
  try {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable — the banner still closes, tracking just won't
    // persist the choice across visits.
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (stored !== 'accepted' && stored !== 'declined') {
        setVisible(true);
      }
    } catch {
      // Storage unavailable — default to not showing the banner rather
      // than risking it re-appearing on every page view.
    }
  }, []);

  if (!visible) return null;

  function handleAccept() {
    storeChoice('accepted');
    window.__smgEnableTracking?.();
    setVisible(false);
  }

  function handleDecline() {
    storeChoice('declined');
    setVisible(false);
  }

  // Layout notes (fixes from testing on an Android phone at 360px):
  // - Solid backgrounds only. The old dark-mode class used an opacity step
  //   (`/97`) that Tailwind 3 doesn't generate, so dark mode kept the white
  //   background under light-gray text (about 1.4:1 contrast).
  // - Bottom padding adds env(safe-area-inset-bottom), so the buttons clear
  //   the gesture bar / home indicator on phones that draw under it, and
  //   the banner can never be taller than the visible screen (100dvh tracks
  //   the browser's own toolbars); if it ever is, it scrolls instead of
  //   pushing the buttons off-screen.
  // - z-[55]: above the chat bubble (z-50), below the signup popup (z-60).
  // All text/button pairs pass WCAG AA (4.5:1) in both themes.
  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[55] max-h-[100dvh] overflow-y-auto border-t border-black/10 bg-white pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-4px_20px_rgba(0,0,0,0.12)] dark:border-white/15 dark:bg-[#0A1419]"
    >
      <div className="shell mx-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm leading-snug text-[#334155] dark:text-[#d5dde4]">
          We use cookies for analytics and advertising (Google Analytics, Meta Pixel) to see what's working. See our{' '}
          <a
            href="/privacy"
            className="font-semibold text-[#0A6470] underline underline-offset-4 dark:text-[#56AA51]"
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex">
          <button
            type="button"
            onClick={handleDecline}
            className="min-h-12 rounded-full border border-[#121212]/30 px-6 text-base font-semibold text-[#121212] transition hover:bg-[#121212]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6470] dark:border-white/40 dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-[#56AA51]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="min-h-12 rounded-full bg-[#56AA51] px-6 text-base font-semibold text-[#03253B] transition hover:bg-[#4E9C49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#03253B] dark:focus-visible:outline-[#56AA51]"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
