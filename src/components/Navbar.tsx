import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  tripCount?: number;
}

const NAV_LINKS = [
  { href: '#explore', label: 'Explore' },
  { href: '#monuments', label: 'Monuments' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#styles', label: 'Styles' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#heritage-map', label: 'Heritage Map' },
  { href: '#nearby', label: 'Nearby Heritage' },
  { href: '#planner', label: 'Planner' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, tripCount = 0 }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-[#C9A45C]/25 bg-[#0E1A2B]/95 backdrop-blur-md'
          : 'border-b border-white/10 bg-[#0E1A2B]/35 backdrop-blur-[2px]'
      }`}
    >
      {/* Strict 3-zone Top Bar Contract */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:h-[72px] lg:gap-6 lg:px-10">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, '#top')}
          className="font-serif text-xl font-semibold tracking-[0.16em] text-[#F8F4EC] transition-colors hover:text-[#DFC389] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0 lg:text-[22px]"
        >
          HERITAGE360
        </a>

        {/* Zone 2: single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-3.5 lg:gap-5 xl:gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            const showCount = link.href === '#planner' && tripCount > 0;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`group relative py-1 text-[12px] lg:text-[13px] font-medium tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#DFC389]' : 'text-[#F8F4EC]/85 hover:text-[#F8F4EC]'
                }`}
              >
                {link.label}
                {showCount && (
                  <span className="ml-1 text-[11px] font-semibold text-[#DFC389] tabular-nums">
                    ({tripCount})
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#C9A45C] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#about"
            onClick={(e) => handleNavClick(e, '#about')}
            className="hidden border border-[#C9A45C]/80 bg-[#C9A45C]/12 px-4 py-2 text-[12.5px] lg:text-[13px] font-medium tracking-[0.06em] text-[#F8F4EC] transition-colors duration-200 hover:bg-[#C9A45C] hover:text-[#0E1A2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0 lg:inline-flex"
          >
            About
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center text-[#F8F4EC] transition-colors hover:text-[#DFC389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A45C] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#C9A45C]/20 bg-[#0E1A2B] px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-white/10">
            {[...NAV_LINKS, { href: '#about', label: 'About' }].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="flex min-h-[44px] items-center justify-between py-2.5 text-[15px] font-medium tracking-[0.04em] text-[#F8F4EC]/90 transition-colors hover:text-[#DFC389]"
                >
                  <span>
                    {link.label}
                    {link.href === '#planner' && tripCount > 0 && (
                      <span className="ml-1.5 text-[12px] font-semibold text-[#DFC389] tabular-nums">
                        ({tripCount})
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true" className="text-xs text-[#C9A45C]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};
