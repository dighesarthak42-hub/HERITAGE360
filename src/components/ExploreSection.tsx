import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Monument } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface ExploreSectionProps {
  spotlightMonument: Monument;
  onSelectMonument: (monument: Monument) => void;
}

const ARCHIVE_FIGURES = [
  { value: '42', label: 'Heritage Destinations', detail: 'Curated across India’s iconic sites' },
  { value: '18', label: 'States & Territories', detail: 'From Arunachal Pradesh to Kerala' },
  { value: '6', label: 'Geographical Regions', detail: 'North, South, East, Northeast, West & Central' },
  { value: '30,000+', label: 'Years of Stone Memory', detail: 'From Bhimbetka art to modern landmarks' },
];

export const ExploreSection: React.FC<ExploreSectionProps> = ({
  spotlightMonument,
  onSelectMonument,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="explore"
      ref={ref}
      className="relative bg-[#F8F4EC] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Asymmetric Editorial Introduction */}
        <div
          className={`grid items-stretch gap-12 lg:grid-cols-12 lg:gap-16 reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* Left editorial prose column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
                Curatorial Introduction
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#0E1A2B]">
                Explore India’s Heritage in Stone &amp; Symmetry
              </h2>

              <div className="my-7 h-px w-24 bg-[#B88E44]" aria-hidden="true" />

              <p className="max-w-[60ch] text-[16px] leading-[1.82] text-[#3E4552] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[3.4rem] first-letter:font-semibold first-letter:leading-[0.82] first-letter:text-[#0E1A2B]">
                Every monument in India records a conversation between geology, devotion, astronomy,
                and royal craft. Carved out of volcanic Deccan basalt, stacked without mortar in
                golden sandstone, or inlaid with lapis across translucent marble, these eight sites
                reveal how generations turned raw earth into enduring cultural memory.
              </p>

              <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.8] text-[#5E6572]">
                HERITAGE360 gathers measured historical notes, stylistic lineages, and curated
                archival plates into a single quiet reading room—built for curious travelers,
                students of history, and admirers of timeless architecture.
              </p>
            </div>

            <div className="mt-10 flex items-center gap-6 border-t border-[#DFD6C5] pt-6">
              <div className="text-[13px] text-[#5E6572]">
                <span className="font-medium text-[#0E1A2B]">Featured Study</span>
                <span aria-hidden="true" className="mx-2 text-[#B88E44]">
                  ·
                </span>
                <span>{spotlightMonument.name} ({spotlightMonument.period})</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectMonument(spotlightMonument)}
                className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-[#9F4A32] transition-colors hover:text-[#0E1A2B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Plate</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right visual monograph plate */}
          <div className="flex flex-col lg:col-span-6">
            <button
              type="button"
              onClick={() => onSelectMonument(spotlightMonument)}
              className="group relative flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88E44] cursor-pointer"
            >
              <MonumentMedia
                visualType={spotlightMonument.visualType}
                image={spotlightMonument.image}
                fallbackUrl={spotlightMonument.imageSourceUrl}
                alt={spotlightMonument.imageAlt}
                title={spotlightMonument.name}
                aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]"
                objectPositionClass={spotlightMonument.imagePosition ?? 'object-center'}
              />
              <p className="mt-3 font-serif text-[14px] italic text-[#5E6572]">
                {spotlightMonument.figureCaption}
              </p>
            </button>
          </div>
        </div>

        {/* Full-width archival figures strip below the split */}
        <div
          className={`mt-20 grid grid-cols-1 gap-8 border-y border-[#DFD6C5] py-10 sm:grid-cols-2 lg:grid-cols-4 reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          {ARCHIVE_FIGURES.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="font-serif text-[2.5rem] font-medium leading-none text-[#0E1A2B] tabular-nums">
                {stat.value}
              </span>
              <span className="mt-2.5 text-[13px] font-semibold tracking-[0.04em] text-[#9F4A32]">
                {stat.label}
              </span>
              <span className="mt-1 text-[13px] leading-relaxed text-[#5E6572]">
                {stat.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
