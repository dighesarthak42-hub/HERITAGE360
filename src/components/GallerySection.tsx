import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem, Monument } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface GallerySectionProps {
  items: GalleryItem[];
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
}

const GALLERY_FILTERS: GalleryItem['category'][] = [
  'All Plates',
  'Palaces & Forts',
  'Sacred Stone',
  'Chariots & Reliefs',
];

export const GallerySection: React.FC<GallerySectionProps> = ({
  items,
  monuments,
  onSelectMonument,
}) => {
  const [filter, setFilter] = useState<GalleryItem['category']>('All Plates');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  const filtered = useMemo(() => {
    if (filter === 'All Plates') return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  useEffect(() => {
    if (lightboxIdx === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((curr) => (curr === null ? null : (curr + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((curr) =>
          curr === null ? null : (curr - 1 + filtered.length) % filtered.length
        );
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section
      id="gallery"
      ref={ref}
      className="bg-[#EFE9DD] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Heading + Filter */}
        <div
          className={`flex flex-col gap-8 border-b border-[#D6CEBE] pb-10 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              Visual Monograph
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Heritage Gallery
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery plates"
            className="flex flex-wrap gap-1 border border-[#D6CEBE] bg-[#F8F4EC] p-1"
          >
            {GALLERY_FILTERS.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(cat);
                    setLightboxIdx(null);
                  }}
                  className={`min-h-[38px] px-3.5 py-2 text-[12px] font-medium tracking-[0.03em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0E1A2B] text-[#F8F4EC]'
                      : 'text-[#5E6572] hover:text-[#0E1A2B]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item, idx) => {
            const isWide = filter === 'All Plates' && item.span === 'wide';
            return (
              <figure
                key={item.id}
                className={`group flex flex-col ${isWide ? 'md:col-span-2' : 'col-span-1'}`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="block w-full overflow-hidden border border-[#D6CEBE] bg-[#0E1A2B] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E1A2B] cursor-pointer"
                >
                  <MonumentMedia
                    visualType={item.visualType}
                    image={item.image}
                    fallbackUrl={item.imageSourceUrl}
                    alt={item.imageAlt}
                    title={item.title}
                    aspectClass={isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                    objectPositionClass={item.imagePosition ?? 'object-center'}
                  />
                </button>
                <figcaption className="mt-3 flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-[1.2rem] font-medium text-[#0E1A2B]">
                      {item.title}
                    </span>
                    <span className="text-[11px] font-medium tracking-[0.1em] text-[#9F4A32] uppercase whitespace-nowrap shrink-0">
                      {item.fig}
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[#5E6572]">
                    {item.location}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Gallery plate: ${activeItem.title}`}
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0A1422]/94 p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="modal-panel relative flex w-full max-w-5xl flex-col overflow-hidden border border-[#C9A45C]/30 bg-[#0E1A2B] text-[#F8F4EC]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox top bar */}
            <div className="flex items-center justify-between border-b border-[#C9A45C]/20 px-5 py-3.5 sm:px-7">
              <div className="text-[12px] tracking-[0.12em] text-[#DFC389] uppercase">
                {activeItem.fig}
                <span aria-hidden="true" className="mx-2 text-[#C9A45C]/50">
                  ·
                </span>
                <span className="tabular-nums">
                  {lightboxIdx + 1} / {filtered.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center text-[#F8F4EC]/80 transition-colors hover:text-[#DFC389] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Plate viewer */}
            <div className="relative bg-[#0A1422]">
              <MonumentMedia
                visualType={activeItem.visualType}
                image={activeItem.image}
                fallbackUrl={activeItem.imageSourceUrl}
                alt={activeItem.imageAlt}
                title={activeItem.title}
                aspectClass="aspect-[16/10] max-h-[65vh]"
                objectPositionClass={activeItem.imagePosition ?? 'object-center'}
                hoverZoom={false}
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
                }
                aria-label="Previous plate"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#C9A45C]/40 bg-[#0A1422]/80 text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                aria-label="Next plate"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#C9A45C]/40 bg-[#0A1422]/80 text-[#F8F4EC] transition-colors hover:border-[#DFC389] hover:text-[#DFC389] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Caption footer */}
            <div className="flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <h3 className="font-serif text-[1.6rem] font-medium leading-tight text-[#F8F4EC]">
                  {activeItem.title}
                </h3>
                <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#F8F4EC]/75">
                  {activeItem.caption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const found = monuments.find((m) => m.id === activeItem.monumentId);
                  setLightboxIdx(null);
                  if (found) onSelectMonument(found);
                }}
                className="min-h-[42px] bg-[#B88E44] px-5 text-[12px] font-semibold tracking-[0.06em] text-[#0A1422] uppercase transition-colors hover:bg-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
