import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Monument, TimelineEra } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface TimelineSectionProps {
  eras: TimelineEra[];
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({
  eras,
  monuments,
  onSelectMonument,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { ref, visible } = useReveal<HTMLElement>(0.1);

  const activeEra = eras[activeIndex];
  const linkedMonument = monuments.find((m) => m.id === activeEra.monumentId) ?? monuments[0];

  return (
    <section
      id="timeline"
      ref={ref}
      className="relative bg-[#0E1A2B] py-24 text-[#F8F4EC] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Heading */}
        <div
          className={`flex flex-col gap-6 border-b border-[#C9A45C]/25 pb-10 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#DFC389] uppercase">
              Chronological Journey
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#F8F4EC]">
              Two Millennia of Indian Architecture
            </h2>
          </div>

          <p className="max-w-sm text-[14px] leading-[1.7] text-[#F8F4EC]/75">
            Select any epoch along the timeline below to examine how patronage, stonecraft, and
            structural ideals evolved from 2nd century BCE to 1648 CE.
          </p>
        </div>

        {/* Horizontal Era Rail */}
        <div className="relative mt-10 overflow-x-auto pb-4">
          <div className="relative min-w-[760px]">
            {/* Antique gold horizontal hairline */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-[19px] h-px bg-[#C9A45C]/30"
            />
            <div className="grid grid-cols-7 gap-4">
              {eras.map((era, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="group flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A45C] cursor-pointer"
                  >
                    {/* Node marker */}
                    <span
                      aria-hidden="true"
                      className={`relative z-10 mb-4 flex h-[38px] w-[38px] items-center justify-center border font-serif text-[14px] transition-colors duration-200 tabular-nums ${
                        isActive
                          ? 'border-[#DFC389] bg-[#9F4A32] text-[#F8F4EC]'
                          : 'border-[#C9A45C]/45 bg-[#0E1A2B] text-[#DFC389]/80 group-hover:border-[#DFC389]'
                      }`}
                    >
                      0{idx + 1}
                    </span>

                    <span
                      className={`text-[12px] font-medium tabular-nums transition-colors ${
                        isActive ? 'text-[#DFC389]' : 'text-[#F8F4EC]/60 group-hover:text-[#F8F4EC]/90'
                      }`}
                    >
                      {era.dateRange}
                    </span>
                    <span
                      className={`mt-1 text-[13px] font-medium leading-snug transition-colors ${
                        isActive ? 'text-[#F8F4EC]' : 'text-[#F8F4EC]/65 group-hover:text-[#F8F4EC]'
                      }`}
                    >
                      {era.monumentName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Epoch Reading Panel */}
        <div
          key={activeEra.id}
          className="modal-panel mt-10 grid items-stretch gap-10 border border-[#C9A45C]/25 bg-[#16263E] p-6 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10"
        >
          <div className="group lg:col-span-6">
            <MonumentMedia
              visualType={linkedMonument.visualType}
              image={linkedMonument.image}
              fallbackUrl={linkedMonument.imageSourceUrl}
              alt={linkedMonument.imageAlt}
              title={linkedMonument.name}
              plate={linkedMonument.plate}
              coordinates={linkedMonument.coordinates}
              aspectClass="aspect-[4/3] lg:h-full lg:min-h-[320px]"
              objectPositionClass={linkedMonument.imagePosition ?? 'object-center'}
            />
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] tracking-[0.06em] text-[#DFC389]">
                <span className="tabular-nums">{activeEra.dateRange}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEra.dynasty}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEra.location}</span>
              </div>

              <h3 className="mt-4 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.12] text-[#F8F4EC]">
                {activeEra.title}
              </h3>

              <p className="mt-4 text-[15px] leading-[1.8] text-[#F8F4EC]/85">
                {activeEra.description}
              </p>

              <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-[#C9A45C]/20 pt-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] font-medium tracking-[0.08em] text-[#DFC389]/80 uppercase">
                    Key Innovation
                  </dt>
                  <dd className="mt-1.5 text-[14px] leading-relaxed text-[#F8F4EC]/85">
                    {activeEra.architecturalShift}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium tracking-[0.08em] text-[#DFC389]/80 uppercase">
                    Anchor Monument
                  </dt>
                  <dd className="mt-1.5 text-[14px] leading-relaxed text-[#F8F4EC]/85">
                    {linkedMonument.name}, {linkedMonument.state}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#C9A45C]/20 pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + eras.length) % eras.length)
                  }
                  className="min-h-[40px] border border-[#C9A45C]/35 px-4 text-[12px] font-medium text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Previous Era
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % eras.length)}
                  className="min-h-[40px] border border-[#C9A45C]/35 px-4 text-[12px] font-medium text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next Era
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectMonument(linkedMonument)}
                className="inline-flex min-h-[40px] items-center gap-2 bg-[#B88E44] px-5 text-[12px] font-semibold tracking-[0.06em] text-[#0A1422] uppercase transition-colors hover:bg-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Inspect {linkedMonument.name}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
