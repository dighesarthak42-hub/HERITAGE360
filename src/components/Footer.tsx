import React from 'react';
import type { Monument } from '../data/heritageData';

interface FooterProps {
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

const SECTION_LINKS = [
  { href: '#explore', label: 'Explore Heritage' },
  { href: '#monuments', label: 'Featured Monuments' },
  { href: '#timeline', label: 'Historical Timeline' },
  { href: '#styles', label: 'Architectural Styles' },
  { href: '#gallery', label: 'Heritage Gallery' },
  { href: '#about', label: 'About HERITAGE360' },
];

export const Footer: React.FC<FooterProps> = ({ monuments, onSelectMonument }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-[#C9A45C]/30 bg-[#0A1422] text-[#F8F4EC]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              onClick={(e) => handleLink(e, '#top')}
              className="font-serif text-2xl font-semibold tracking-[0.16em] text-[#F8F4EC] transition-colors hover:text-[#DFC389]"
            >
              HERITAGE360
            </a>
            <p className="mt-2 font-serif text-[1.15rem] italic text-[#DFC389]">
              Explore History. Experience Heritage.
            </p>
            <p className="mt-5 max-w-sm text-[13px] leading-[1.8] text-[#F8F4EC]/70">
              A digital archival tribute to India’s monumental stonecraft, rock-cut sanctuaries,
              temple cities, and imperial architecture across two millennia.
            </p>
          </div>

          {/* Navigation links */}
          <div className="lg:col-span-3">
            <h3 className="text-[12px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
              Sections
            </h3>
            <ul className="mt-5 space-y-2.5 text-[13px] text-[#F8F4EC]/75">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLink(e, link.href)}
                    className="transition-colors hover:text-[#DFC389]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Monument Index */}
          <div className="lg:col-span-4">
            <h3 className="text-[12px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
              Monuments Index
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] text-[#F8F4EC]/75">
              {monuments.map((site) => (
                <li key={site.id}>
                  <button
                    type="button"
                    onClick={() => onSelectMonument(site)}
                    className="text-left transition-colors hover:text-[#DFC389] cursor-pointer"
                  >
                    {site.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#C9A45C]/20 pt-8 text-[12px] text-[#F8F4EC]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} HERITAGE360. Open Cultural Archive of Indian Heritage.</p>
          <a
            href="#top"
            onClick={(e) => handleLink(e, '#top')}
            className="tracking-[0.08em] text-[#DFC389]/85 uppercase transition-colors hover:text-[#DFC389]"
          >
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
};
