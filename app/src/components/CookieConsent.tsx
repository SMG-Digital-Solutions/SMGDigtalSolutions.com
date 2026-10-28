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

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur dark:border-white/10 dark:bg-[#0A1419]/97"
    >
      <div className="shell mx-auto flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <p className="text-sm leading-6 text-[#334155] dark:text-[#d5dde4]">
          We use cookies for analytics and advertising (Google Analytics, Meta Pixel) to see what's working. See our{' '}
          <a href="/privacy" className="font-semibold text-[#008C9E] underline-offset-4 hover:underline dark:text-[#4CAF50]">
            Privacy Policy
          </a>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={handleDecline}
            className="rounded-full border border-[#121212]/20 px-5 py-2 text-sm font-semibold text-[#121212] transition hover:bg-[#121212]/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="rounded-full bg-[#008C9E] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#006a73] dark:bg-[#4CAF50] dark:hover:bg-[#379d55]"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
