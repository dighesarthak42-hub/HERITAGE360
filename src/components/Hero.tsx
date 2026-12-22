import React, { useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { Monument } from '../data/heritageData';

interface HeroProps {
  featuredMonuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

export const Hero: React.FC<HeroProps> = ({ featuredMonuments, onSelectMonument }) => {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'failed'>('primary');
  const taj = featuredMonuments.find((m) => m.id === 'taj-mahal');
  const heroSrc =
    imgStage === 'primary'
      ? '/src/assets/monuments/taj-mahal.jpg'
      : imgStage === 'fallback'
        ? taj?.imageSourceUrl
        : undefined;

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0E1A2B] text-[#F8F4EC]"
    >
      {/* Full-bleed authentic Taj Mahal backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {heroSrc && imgStage !== 'failed' ? (
          <img
            src={heroSrc}
            alt="Taj Mahal mausoleum in Agra bathed in daylight reflected along the central charbagh pool"
            referrerPolicy="no-referrer"
            loading="eager"
            onError={() =>
              setImgStage((prev) =>
                prev === 'primary' && taj?.imageSourceUrl ? 'fallback' : 'failed'
              )
            }
            className="hero-drift h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0A1422] via-[#16263E] to-[#3B261E]" />
        )}
        {/* Measured contrast scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A1422]/75 via-[#0E1A2B]/42 to-[#0A1422]/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A1422]/78 via-[#0E1A2B]/32 to-transparent" />
      </div>

      {/* Top breathing space below fixed navbar */}
      <div className="h-24 shrink-0" aria-hidden="true" />

      {/* Main focal hero copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <div className="max-w-3xl">
          <p className="mb-5 text-[12px] font-medium tracking-[0.24em] text-[#DFC389] uppercase">
            Digital Archive of Indian Architecture
          </p>

          <h1 className="font-serif text-[clamp(2.85rem,6vw,5.25rem)] font-medium leading-[1.04] tracking-[-0.01em] text-[#F8F4EC]">
            Explore History.
            <span className="mt-1 block italic font-normal text-[#DFC389]">
              Experience Heritage.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-[#F8F4EC]/85 lg:text-[17px]">
            Journey across two millennia of carved basalt sanctuaries, soaring Nagara spires,
            granite temple capitals, and imperial marble gardens that shaped the Indian subcontinent.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('#monuments')}
              className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#B88E44] px-7 py-3 text-[13px] font-semibold tracking-[0.08em] text-[#0A1422] uppercase transition-colors duration-200 hover:bg-[#DFC389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Monuments</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('#timeline')}
              className="group inline-flex min-h-[44px] items-center gap-2 border-b border-[#F8F4EC]/40 pb-1 text-[13px] font-medium tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors duration-200 hover:border-[#DFC389] hover:text-[#DFC389] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Walk the Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom editorial monument index ribbon */}
      <div className="relative z-10 border-t border-[#C9A45C]/25 bg-[#0A1422]/65 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p className="text-[12px] tracking-[0.18em] text-[#DFC389]/90 uppercase whitespace-nowrap shrink-0">
            Featured Collection
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#F8F4EC]/85">
            {featuredMonuments.map((site, idx) => (
              <React.Fragment key={site.id}>
                <button
                  type="button"
                  onClick={() => onSelectMonument(site)}
                  className="transition-colors hover:text-[#DFC389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {site.name}
                </button>
                {idx < featuredMonuments.length - 1 && (
                  <span aria-hidden="true" className="text-[#C9A45C]/50">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
