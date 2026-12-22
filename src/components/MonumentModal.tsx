import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar,
  MapPin,
  Plus,
  Sun,
  Compass,
  X,
} from 'lucide-react';
import type { Monument } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';

interface MonumentModalProps {
  monument: Monument | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  isInTrip?: boolean;
  onToggleTrip?: () => void;
}

type DetailTab = 'overview' | 'facts' | 'visitor';

export const MonumentModal: React.FC<MonumentModalProps> = ({
  monument,
  onClose,
  onPrev,
  onNext,
  isInTrip = false,
  onToggleTrip,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [monument?.id]);

  useEffect(() => {
    if (!monument) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [monument, onClose, onPrev, onNext]);

  if (!monument) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="monument-dossier-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0A1422]/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="modal-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#C9A45C]/35 bg-[#F8F4EC] text-[#1D222B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#DFD6C5] bg-[#0E1A2B] px-5 py-3.5 text-[#F8F4EC] sm:px-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] tracking-[0.12em] text-[#DFC389] uppercase">
            <span>{monument.plate}</span>
            <span aria-hidden="true" className="text-[#C9A45C]/45">
              ·
            </span>
            <span>{monument.explorerCategories.join(' / ')}</span>
            <span aria-hidden="true" className="hidden text-[#C9A45C]/45 sm:inline">
              ·
            </span>
            <span className="hidden sm:inline">{monument.unescoYear}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close monument details"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F8F4EC]/85 transition-colors hover:text-[#DFC389] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable dossier body */}
        <div className="overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left image / architectural plate */}
            <div className="flex flex-col bg-[#EFE9DD] lg:col-span-5">
              <MonumentMedia
                visualType={monument.visualType}
                image={monument.image}
                fallbackUrl={monument.imageSourceUrl}
                alt={monument.imageAlt}
                title={monument.name}
                plate={monument.plate}
                coordinates={monument.coordinates}
                aspectClass="aspect-[4/3] lg:h-[340px]"
                objectPositionClass={monument.imagePosition ?? 'object-center'}
                hoverZoom={false}
              />

              {/* Quiet caption + core location & period card */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <p className="font-serif text-[13px] italic leading-relaxed text-[#5E6572]">
                  {monument.figureCaption}
                </p>

                <dl className="mt-5 divide-y divide-[#D6CEBE] border-t border-[#D6CEBE] text-[13px]">
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Region</dt>
                    <dd className="col-span-2 text-[#0E1A2B]">{monument.region}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Location</dt>
                    <dd className="col-span-2 text-[#0E1A2B]">
                      {monument.location}, {monument.state}
                    </dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Period</dt>
                    <dd className="col-span-2 text-[#0E1A2B] tabular-nums">{monument.period}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Era</dt>
                    <dd className="col-span-2 text-[#0E1A2B]">{monument.periodBucket}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Patronage</dt>
                    <dd className="col-span-2 text-[#0E1A2B]">{monument.dynasty}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Material</dt>
                    <dd className="col-span-2 text-[#0E1A2B]">{monument.material}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Scale</dt>
                    <dd className="col-span-2 text-[#0E1A2B] tabular-nums">{monument.dimensions}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-2.5">
                    <dt className="font-medium text-[#5E6572]">Photo Source</dt>
                    <dd className="col-span-2 text-[#5E6572]">Wikimedia Commons</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right comprehensive information view */}
            <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
              <p className="text-[12px] font-medium tracking-[0.14em] text-[#9F4A32] uppercase">
                {monument.location}, {monument.state} · {monument.unescoYear}
              </p>
              <h2
                id="monument-dossier-title"
                className="mt-2 font-serif text-[clamp(2rem,3vw,2.65rem)] font-medium leading-[1.08] text-[#0E1A2B]"
              >
                {monument.name}
              </h2>
              <p className="mt-1 font-serif text-[1.12rem] italic text-[#5E6572]">
                {monument.subtitle}
              </p>

              {/* Section navigation tabs */}
              <div
                role="tablist"
                aria-label="Monument detail sections"
                className="mt-6 flex flex-wrap gap-1 border-b border-[#DFD6C5]"
              >
                {(
                  [
                    { id: 'overview', label: 'History & Architecture' },
                    { id: 'facts', label: 'Interesting Facts' },
                    { id: 'visitor', label: 'Visitor Information' },
                  ] as { id: DetailTab; label: string }[]
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`-mb-px border-b-2 px-3.5 py-2.5 text-[12px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#9F4A32] text-[#0E1A2B]'
                          : 'border-transparent text-[#5E6572] hover:text-[#0E1A2B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div className="mt-6 flex-1">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                        Historical Background
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-[1.8] text-[#3E4552]">
                        {monument.history}
                      </p>
                    </div>

                    <div className="border-t border-[#DFD6C5] pt-5">
                      <h3 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                        Architectural Importance · {monument.style}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-[1.8] text-[#3E4552]">
                        {monument.architecturalImportance}
                      </p>
                    </div>

                    <div className="border-t border-[#DFD6C5] pt-5">
                      <h3 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                        Key Architectural Highlights
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed text-[#3E4552]">
                        {monument.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#9F4A32]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'facts' && (
                  <div>
                    <h3 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                      Interesting Historical Facts
                    </h3>
                    <ol className="mt-4 divide-y divide-[#DFD6C5]">
                      {monument.interestingFacts.map((fact, idx) => (
                        <li key={fact} className="flex gap-4 py-4">
                          <span className="font-serif text-[1.6rem] font-medium leading-none text-[#B88E44] tabular-nums">
                            0{idx + 1}.
                          </span>
                          <p className="text-[14px] leading-[1.78] text-[#3E4552]">{fact}</p>
                        </li>
                      ))}
                    </ol>

                    <div className="mt-4 border-t border-[#DFD6C5] pt-5">
                      <h4 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                        Classification
                      </h4>
                      <p className="mt-2 text-[13.5px] text-[#5E6572]">
                        Category: <span className="text-[#0E1A2B]">{monument.explorerCategories.join(', ')}</span>
                        <span aria-hidden="true" className="mx-2 text-[#B88E44]">·</span>
                        Style: <span className="text-[#0E1A2B]">{monument.style}</span>
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'visitor' && (
                  <div className="space-y-6">
                    <h3 className="text-[12px] font-semibold tracking-[0.12em] text-[#0E1A2B] uppercase">
                      Visitor Information &amp; Planning Guide
                    </h3>

                    <dl className="divide-y divide-[#DFD6C5] border-y border-[#DFD6C5] text-[13.5px]">
                      <div className="flex items-start gap-3 py-3.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                        <div className="grid flex-1 grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3">
                          <dt className="font-medium text-[#5E6572]">Opening Hours</dt>
                          <dd className="text-[#0E1A2B] sm:col-span-2">
                            {monument.visitorInfo.openingHours}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 py-3.5">
                        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                        <div className="grid flex-1 grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3">
                          <dt className="font-medium text-[#5E6572]">Weekly Closure</dt>
                          <dd className="text-[#0E1A2B] sm:col-span-2">
                            {monument.visitorInfo.closedOn}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 py-3.5">
                        <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                        <div className="grid flex-1 grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3">
                          <dt className="font-medium text-[#5E6572]">Best Season</dt>
                          <dd className="text-[#0E1A2B] sm:col-span-2">
                            {monument.visitorInfo.bestSeason}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 py-3.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                        <div className="grid flex-1 grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3">
                          <dt className="font-medium text-[#5E6572]">Nearest Access</dt>
                          <dd className="text-[#0E1A2B] sm:col-span-2">
                            {monument.visitorInfo.nearestAccess}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 py-3.5">
                        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                        <div className="grid flex-1 grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3">
                          <dt className="font-medium text-[#5E6572]">Suggested Time</dt>
                          <dd className="text-[#0E1A2B] sm:col-span-2">
                            {monument.visitorInfo.recommendedDuration}
                          </dd>
                        </div>
                      </div>
                    </dl>

                    <div className="border border-[#DFD6C5] bg-[#EFE9DD] p-4">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#9F4A32] uppercase">
                        Helpful Visitor Tip
                      </p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#3E4552]">
                        {monument.visitorInfo.visitorTip}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Prev / Trip / Next traversal */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD6C5] bg-[#EFE9DD] px-5 py-3 sm:px-8">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-[#0E1A2B] transition-colors hover:text-[#9F4A32] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous Monument</span>
          </button>

          {onToggleTrip && (
            <button
              type="button"
              onClick={onToggleTrip}
              aria-pressed={isInTrip}
              className={`inline-flex min-h-[40px] items-center gap-2 border px-4 text-[12px] font-semibold tracking-[0.07em] uppercase transition-colors cursor-pointer ${
                isInTrip
                  ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#DFC389] hover:bg-[#9F4A32] hover:border-[#9F4A32] hover:text-[#F8F4EC]'
                  : 'border-[#B88E44] bg-[#B88E44] text-[#0A1422] hover:bg-[#DFC389]'
              }`}
            >
              {isInTrip ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Added to Trip</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add to Trip</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-[#0E1A2B] transition-colors hover:text-[#9F4A32] cursor-pointer"
          >
            <span>Next Monument</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
