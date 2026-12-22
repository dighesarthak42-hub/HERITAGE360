import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Monument } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface FeaturedHeritageProps {
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

export const FeaturedHeritage: React.FC<FeaturedHeritageProps> = ({
  monuments,
  onSelectMonument,
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { ref, visible } = useReveal<HTMLElement>(0.1);

  useEffect(() => {
    if (monuments.length <= 1 || paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % monuments.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [monuments.length, paused]);

  if (monuments.length === 0) return null;
  const active = monuments[index % monuments.length];

  const handlePrev = () => {
    setIndex((curr) => (curr - 1 + monuments.length) % monuments.length);
  };

  const handleNext = () => {
    setIndex((curr) => (curr + 1) % monuments.length);
  };

  return (
    <section
      id="featured"
      ref={ref}
      aria-label="Featured Heritage rotating showcase"
      className="bg-[#0E1A2B] py-20 text-[#F8F4EC] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header bar */}
        <div
          className={`flex flex-col gap-5 border-b border-[#C9A45C]/25 pb-7 sm:flex-row sm:items-end sm:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div>
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#DFC389] uppercase">
              Featured Heritage · Rotating Spotlight
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.95rem,3.4vw,2.85rem)] font-medium leading-[1.1] text-[#F8F4EC]">
              Treasures Across Every Region
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="mr-2 text-[12px] text-[#DFC389]/80 tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(monuments.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#C9A45C]/35 text-[#DFC389] transition-colors hover:border-[#DFC389] hover:bg-[#16263E] cursor-pointer"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured destination"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#C9A45C]/35 text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured destination"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#C9A45C]/35 text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Spotlight Card */}
        <div
          key={active.id}
          className="modal-panel mt-8 grid items-stretch gap-8 border border-[#C9A45C]/25 bg-[#16263E] p-5 sm:p-8 lg:grid-cols-12 lg:gap-12"
        >
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => onSelectMonument(active)}
              className="group block h-full w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A45C] cursor-pointer"
            >
              <MonumentMedia
                visualType={active.visualType}
                image={active.image}
                fallbackUrl={active.imageSourceUrl}
                alt={active.imageAlt}
                title={active.name}
                plate={active.plate}
                coordinates={active.coordinates}
                aspectClass="aspect-[4/3] lg:h-full lg:min-h-[340px]"
                objectPositionClass={active.imagePosition ?? 'object-center'}
              />
            </button>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-[12px] tracking-[0.1em] text-[#DFC389] uppercase">
                {active.region}
                <span aria-hidden="true" className="mx-2 text-[#C9A45C]/45">
                  ·
                </span>
                {active.state}
                <span aria-hidden="true" className="mx-2 text-[#C9A45C]/45">
                  ·
                </span>
                <span className="tabular-nums">{active.period}</span>
              </p>

              <h3 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.08] text-[#F8F4EC]">
                {active.name}
              </h3>

              <p className="mt-1.5 font-serif text-[1.15rem] italic text-[#DFC389]/90">
                {active.subtitle}
              </p>

              <p className="mt-5 text-[14.5px] leading-[1.8] text-[#F8F4EC]/85">
                {active.summary}
              </p>

              <p className="mt-4 text-[13.5px] leading-[1.72] text-[#F8F4EC]/70">
                {active.architecturalImportance}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#C9A45C]/20 pt-5">
              <div className="text-[12px] text-[#F8F4EC]/70">
                <span>{active.explorerCategories.join(' · ')}</span>
                <span aria-hidden="true" className="mx-2 text-[#C9A45C]/45">
                  ·
                </span>
                <span>{active.unescoYear}</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectMonument(active)}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#B88E44] px-6 text-[12px] font-semibold tracking-[0.08em] text-[#0A1422] uppercase transition-colors hover:bg-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Details</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Selector rail */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {monuments.map((site, i) => {
            const isCurrent = i === index;
            return (
              <button
                key={site.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Spotlight ${site.name}`}
                aria-pressed={isCurrent}
                className={`h-1.5 transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? 'w-10 bg-[#DFC389]'
                    : 'w-4 bg-[#C9A45C]/30 hover:bg-[#C9A45C]/65'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
