import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ArchitecturalStyle, Monument } from '../data/heritageData';
import { useReveal } from '../hooks/useReveal';

interface StylesSectionProps {
  styles: ArchitecturalStyle[];
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

function StyleMotif({ motif }: { motif: ArchitecturalStyle['motif'] }) {
  const stroke = '#0E1A2B';
  const accent = '#9F4A32';
  const gold = '#B88E44';

  switch (motif) {
    case 'rock-cut':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M8 54 V22 Q32 4 56 22 V54" fill="none" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 54 V32 Q32 16 46 32 V54" fill="none" stroke={accent} strokeWidth="1.5" />
          <line x1="22" y1="36" x2="42" y2="36" stroke={gold} strokeWidth="1.2" />
          <line x1="32" y1="22" x2="32" y2="36" stroke={gold} strokeWidth="1.2" />
          <line x1="6" y1="54" x2="58" y2="54" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'nagara':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M16 54 Q20 28 32 10 Q44 28 48 54" fill="none" stroke={stroke} strokeWidth="1.5" />
          <path d="M24 54 Q26 34 32 16 Q38 34 40 54" fill="none" stroke={gold} strokeWidth="1.2" />
          <ellipse cx="32" cy="10" rx="6" ry="2.2" fill="none" stroke={accent} strokeWidth="1.4" />
          <line x1="32" y1="4" x2="32" y2="8" stroke={accent} strokeWidth="1.4" />
          <line x1="10" y1="54" x2="54" y2="54" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'kalinga':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="none" stroke={stroke} strokeWidth="1.5" />
          <circle cx="32" cy="32" r="5" fill="none" stroke={accent} strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1="32"
              y1="12"
              x2="32"
              y2="27"
              stroke={gold}
              strokeWidth="1.2"
              transform={`rotate(${angle} 32 32)`}
            />
          ))}
        </svg>
      );
    case 'dravidian':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <polygon points="10,54 54,54 48,40 16,40" fill="none" stroke={stroke} strokeWidth="1.5" />
          <polygon points="16,40 48,40 43,26 21,26" fill="none" stroke={stroke} strokeWidth="1.4" />
          <polygon points="21,26 43,26 38,14 26,14" fill="none" stroke={accent} strokeWidth="1.4" />
          <line x1="26" y1="14" x2="38" y2="14" stroke={gold} strokeWidth="2" />
          <rect x="28" y="42" width="8" height="12" fill="none" stroke={gold} strokeWidth="1.2" />
        </svg>
      );
    case 'mughal':
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path d="M18 32 C18 18 28 14 32 8 C36 14 46 18 46 32" fill="none" stroke={stroke} strokeWidth="1.5" />
          <rect x="14" y="32" width="36" height="22" fill="none" stroke={stroke} strokeWidth="1.5" />
          <path d="M25 54 V42 Q32 35 39 42 V54" fill="none" stroke={accent} strokeWidth="1.5" />
          <line x1="8" y1="54" x2="8" y2="24" stroke={gold} strokeWidth="1.4" />
          <line x1="56" y1="54" x2="56" y2="24" stroke={gold} strokeWidth="1.4" />
          <line x1="6" y1="54" x2="58" y2="54" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
  }
}

export const StylesSection: React.FC<StylesSectionProps> = ({
  styles,
  monuments,
  onSelectMonument,
}) => {
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  return (
    <section
      id="styles"
      ref={ref}
      className="bg-[#F8F4EC] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div
          className={`flex flex-col gap-6 border-b border-[#DFD6C5] pb-10 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              Grammar of Form
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Indian Architectural Styles
            </h2>
          </div>

          <p className="max-w-md text-[14px] leading-[1.7] text-[#5E6572]">
            Five regional schools trace how local stone, climate, geometry, and faith shaped
            distinct silhouettes across northern, eastern, central, and southern India.
          </p>
        </div>

        {/* Hairline-divided editorial index */}
        <div className="divide-y divide-[#DFD6C5]">
          {styles.map((style) => {
            const linked = monuments.filter((m) => style.monumentIds.includes(m.id));
            return (
              <div
                key={style.id}
                className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-start lg:gap-10"
              >
                {/* Index & Emblem */}
                <div className="flex items-center gap-5 md:col-span-3">
                  <span className="font-serif text-[1.6rem] font-medium text-[#B88E44] tabular-nums">
                    {style.index}.
                  </span>
                  <StyleMotif motif={style.motif} />
                </div>

                {/* Title & Meta */}
                <div className="md:col-span-4">
                  <h3 className="font-serif text-[1.85rem] font-medium leading-[1.15] text-[#0E1A2B]">
                    {style.name}
                  </h3>
                  <p className="mt-1.5 text-[12px] tracking-[0.04em] text-[#5E6572]">
                    {style.region}
                    <span aria-hidden="true" className="mx-2 text-[#B88E44]">
                      ·
                    </span>
                    <span className="tabular-nums">{style.era}</span>
                  </p>
                </div>

                {/* Description, Hallmarks & Linked Sites */}
                <div className="md:col-span-5">
                  <p className="text-[14px] leading-[1.75] text-[#3E4552]">
                    {style.description}
                  </p>

                  <p className="mt-4 text-[12px] text-[#5E6572]">
                    <span className="font-semibold text-[#0E1A2B]">Hallmarks: </span>
                    {style.hallmarks.join(' · ')}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    {linked.map((site) => (
                      <button
                        key={site.id}
                        type="button"
                        onClick={() => onSelectMonument(site)}
                        className="inline-flex items-center gap-1 border-b border-[#9F4A32]/40 pb-0.5 text-[12px] font-medium text-[#9F4A32] transition-colors hover:border-[#0E1A2B] hover:text-[#0E1A2B] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{site.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
