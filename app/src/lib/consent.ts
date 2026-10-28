/**
 * Single source of truth for the cookie-consent localStorage key, shared
 * between the blocking inline script in Layout.astro (which decides whether
 * to fire GA4/the Meta Pixel on load) and CookieConsent.tsx (which writes
 * the visitor's choice after hydration) — same pairing pattern as theme.ts.
 */
export const COOKIE_CONSENT_STORAGE_KEY = 'smg-cookie-consent';

export type CookieConsentChoice = 'accepted' | 'declined';
