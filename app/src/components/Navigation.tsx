import { List } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import MobileMenu from './MobileMenu';
import ThemeToggle from './ThemeToggle';

// Absolute `/#section` form (not a bare `#section`) so these links resolve
// correctly from any page on the site, not just `/`.
const links = [
  {
    href: '/#top',
    label: 'Home',
    ariaLabel: 'Scroll to top of page',
  },
  {
    href: '/about',
    label: 'About',
    ariaLabel: 'Learn about SMG Digital Solutions',
  },
  {
    href: '/#services',
    label: 'Services',
    ariaLabel: 'Explore service offerings',
  },
  {
    href: '/#projects',
    label: 'Projects',
    ariaLabel: 'Explore recent work',
  },
  {
    href: '/#packages',
    label: 'Plans',
    ariaLabel: 'View plans and packages',
  },
  {
    href: '/#contact',
    label: 'Contact',
    ariaLabel: 'Scroll to contact form',
  },
];

interface NavigationProps {
  /**
   * Collapse to the menu button below 860px instead of 768px. Used by the
   * Websites page, whose design switches to its phone layout at 860px.
   */
  collapseBelow860?: boolean;
}

export default function Navigation({ collapseBelow860 = false }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  // The menu renders into <body>, which only exists in the browser.
  const [isMounted, setIsMounted] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  const breakpoint = collapseBelow860 ? 860 : 768;
  // Literal class strings so Tailwind generates them.
  const desktopOnly = collapseBelow860 ? 'hidden min-[860px]:flex' : 'hidden md:flex';
  const mobileOnly = collapseBelow860 ? 'min-[860px]:hidden' : 'md:hidden';

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= breakpoint) {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return (
    <div className="relative flex items-center gap-6">
      <div className={`${desktopOnly} items-center gap-4`}>
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="rounded-full px-3 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10"
            aria-label={link.ariaLabel}
          >
            {link.label}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button
          ref={menuButtonRef}
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/10 bg-white/10 text-white shadow-sm transition hover:bg-white/12 ${mobileOnly}`}
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? 'mobile-navigation' : undefined}
          onClick={() => setIsOpen(true)}
        >
          <List size={20} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {isMounted && (
        <MobileMenu id="mobile-navigation" isOpen={isOpen} onClose={close} links={links} triggerRef={menuButtonRef} />
      )}
    </div>
  );
}
