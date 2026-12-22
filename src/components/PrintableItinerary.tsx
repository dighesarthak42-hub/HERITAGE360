import React, { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import type { Monument } from '../data/heritageData';

export interface PrintableDayPlan {
  day: number;
  stops: { monument: Monument; overallIndex: number; slot: string }[];
}

interface PrintableItineraryProps {
  id?: string;
  className?: string;
  selectedMonuments: Monument[];
  dayPlans: PrintableDayPlan[];
  durationDays: number;
  uniqueStates: string[];
  uniqueRegions: string[];
  paceLabel: string;
}

export function formatPrintDate(): string {
  return new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveAbsoluteUrl(src: string | undefined): string {
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src;
  try {
    return new URL(src, window.location.origin).href;
  } catch {
    return src;
  }
}

export function buildStandaloneItineraryHtml({
  selectedMonuments,
  dayPlans,
  durationDays,
  uniqueStates,
  uniqueRegions,
  paceLabel,
}: Omit<PrintableItineraryProps, 'id' | 'className'>): string {
  const preparedDate = formatPrintDate();
  const title = `HERITAGE360 — ${durationDays}-Day Indian Heritage Itinerary`;

  const daysHtml = dayPlans
    .map((plan) => {
      const stopCountLabel =
        plan.stops.length === 0
          ? 'Open Day'
          : `${plan.stops.length} ${plan.stops.length === 1 ? 'Stop' : 'Stops'}`;

      const bodyHtml =
        plan.stops.length === 0
          ? `<p class="buffer-note">Buffer day for inter-city travel, local markets, or revisiting favorite sites.</p>`
          : `<ol class="stop-list">
              ${plan.stops
                .map(({ monument, overallIndex, slot }) => {
                  const primaryUrl = resolveAbsoluteUrl(monument.image);
                  const fallbackUrl = resolveAbsoluteUrl(monument.imageSourceUrl);
                  const imgHtml = primaryUrl
                    ? `<div class="stop-photo-wrap"><img class="stop-photo" src="${escapeHtml(primaryUrl)}" alt="${escapeHtml(monument.imageAlt)}" onerror="if(this.dataset.fb && this.src!==this.dataset.fb){this.src=this.dataset.fb;}else{this.parentNode.style.display='none';}" data-fb="${escapeHtml(fallbackUrl)}" /></div>`
                    : '';

                  const tipHtml = monument.visitorInfo.visitorTip
                    ? `<p class="stop-tip">Tip: ${escapeHtml(monument.visitorInfo.visitorTip)}</p>`
                    : '';

                  return `<li class="stop">
                    <span class="stop-index">${overallIndex + 1}</span>
                    ${imgHtml}
                    <div class="stop-body">
                      <p class="stop-eyebrow">${escapeHtml(slot)} · ${escapeHtml(monument.style)}</p>
                      <h3 class="stop-name">${escapeHtml(monument.name)}</h3>
                      <p class="stop-location"><strong>Location:</strong> ${escapeHtml(monument.location)}, ${escapeHtml(monument.state)} (${escapeHtml(monument.region)})</p>
                      <p class="stop-details"><strong>Period:</strong> ${escapeHtml(monument.period)} · <strong>Suggested Time:</strong> ${escapeHtml(monument.visitorInfo.recommendedDuration)}</p>
                      <p class="stop-hours"><strong>Hours:</strong> ${escapeHtml(monument.visitorInfo.openingHours)} (Closed: ${escapeHtml(monument.visitorInfo.closedOn)}) · <strong>Best Season:</strong> ${escapeHtml(monument.visitorInfo.bestSeason)}</p>
                      ${tipHtml}
                    </div>
                  </li>`;
                })
                .join('')}
            </ol>`;

      return `<section class="day">
        <div class="day-header">
          <h2 class="day-title">Day ${plan.day}</h2>
          <span class="day-count">${escapeHtml(stopCountLabel)}</span>
        </div>
        ${bodyHtml}
      </section>`;
    })
    .join('');

  const regionsHtml =
    uniqueRegions.length > 0
      ? `<p class="regions"><strong>Regions:</strong> ${escapeHtml(uniqueRegions.join(' · '))}</p>`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm 14mm 16mm 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #f2eee6;
      color: #0e1a2b;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 16px auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #0e1a2b;
      color: #f8f4ec;
      padding: 12px 16px;
    }
    .toolbar p { margin: 0; font-size: 13px; }
    .print-btn {
      background: #b88e44;
      color: #0a1422;
      border: 0;
      padding: 9px 16px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      padding: 28px 32px;
      border: 1px solid #d6cebe;
    }
    .masthead {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      border-bottom: 2px solid #0e1a2b;
      padding-bottom: 12px;
      margin-bottom: 14px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .brand { margin: 0; font-size: 10px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: #9f4a32; }
    .title { margin: 6px 0 0 0; font-family: Georgia, "Times New Roman", serif; font-size: 28px; font-weight: 600; line-height: 1.1; color: #0e1a2b; }
    .meta { text-align: right; font-size: 11px; color: #5e6572; flex-shrink: 0; }
    .meta-title { margin: 0; font-weight: 600; color: #0e1a2b; }
    .meta-date { margin: 2px 0 0 0; }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      border: 1px solid #d6cebe;
      background: #f8f4ec;
      padding: 10px 14px;
      margin-bottom: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .summary-label { margin: 0; font-size: 9px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #5e6572; }
    .summary-value { margin: 3px 0 0 0; font-family: Georgia, "Times New Roman", serif; font-size: 18px; font-weight: 600; color: #0e1a2b; }
    .regions { margin: 0 0 16px 0; font-size: 11px; color: #3e4552; }
    .day { margin-bottom: 18px; break-inside: auto; page-break-inside: auto; }
    .day-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      border-bottom: 1.5px solid #b88e44;
      background: #f8f4ec;
      padding: 7px 12px;
      margin-bottom: 8px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .day-title { margin: 0; font-family: Georgia, "Times New Roman", serif; font-size: 20px; font-weight: 600; color: #0e1a2b; }
    .day-count { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #9f4a32; }
    .buffer-note { margin: 6px 0 4px 0; padding: 8px 12px; border: 1px dashed #d6cebe; font-size: 11.5px; font-style: italic; color: #5e6572; }
    .stop-list { list-style: none; margin: 0; padding: 0; }
    .stop {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      border: 1px solid #dfd6c5;
      padding: 10px 12px;
      margin-bottom: 8px;
      background: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .stop-index {
      flex: 0 0 24px; width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
      border: 1px solid #b88e44; background: #f8f4ec; color: #0e1a2b;
      font-family: Georgia, "Times New Roman", serif; font-size: 13px; font-weight: 700; margin-top: 2px;
    }
    .stop-photo-wrap { flex: 0 0 112px; width: 112px; height: 84px; overflow: hidden; border: 1px solid #d6cebe; background: #f2eee6; }
    .stop-photo { display: block; width: 112px; height: 84px; object-fit: cover; }
    .stop-body { flex: 1 1 auto; min-width: 0; }
    .stop-eyebrow { margin: 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #9f4a32; }
    .stop-name { margin: 2px 0 3px 0; font-family: Georgia, "Times New Roman", serif; font-size: 18px; font-weight: 600; line-height: 1.15; color: #0e1a2b; }
    .stop-location { margin: 0; font-size: 11.5px; color: #1d222b; }
    .stop-details, .stop-hours { margin: 2px 0 0 0; font-size: 10.5px; color: #3e4552; }
    .stop-hours { color: #5e6572; }
    .stop-tip { margin: 3px 0 0 0; font-size: 10px; font-style: italic; color: #3e4552; }
    .footer {
      display: flex; justify-content: space-between; gap: 12px;
      margin-top: 18px; padding-top: 10px; border-top: 1px solid #d6cebe;
      font-size: 10px; color: #5e6572;
      break-inside: avoid; page-break-inside: avoid;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { max-width: none; padding: 0; border: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <p>HERITAGE360 Printable Itinerary — Ready to print or save as PDF</p>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </div>
  <article class="sheet">
    <div class="masthead">
      <div>
        <p class="brand">HERITAGE360 · Explore History. Experience Heritage.</p>
        <h1 class="title">${durationDays}-Day Indian Heritage Itinerary</h1>
      </div>
      <div class="meta">
        <p class="meta-title">Smart Heritage Travel Planner</p>
        <p class="meta-date">Prepared ${escapeHtml(preparedDate)}</p>
      </div>
    </div>
    <div class="summary-grid">
      <div><p class="summary-label">Trip Duration</p><p class="summary-value">${durationDays} ${durationDays === 1 ? 'Day' : 'Days'}</p></div>
      <div><p class="summary-label">Total Destinations</p><p class="summary-value">${selectedMonuments.length} ${selectedMonuments.length === 1 ? 'Monument' : 'Monuments'}</p></div>
      <div><p class="summary-label">States Covered</p><p class="summary-value">${uniqueStates.length} ${uniqueStates.length === 1 ? 'State' : 'States'}</p></div>
      <div><p class="summary-label">Suggested Pace</p><p class="summary-value">${escapeHtml(paceLabel)}</p></div>
    </div>
    ${regionsHtml}
    ${daysHtml}
    <div class="footer">
      <span>HERITAGE360 — Explore History. Experience Heritage.</span>
      <span>${selectedMonuments.length} ${selectedMonuments.length === 1 ? 'destination' : 'destinations'} · ${durationDays}-day plan · Hours may vary on public holidays.</span>
    </div>
  </article>
</body>
</html>`;
}

const PrintStopImage: React.FC<{ monument: Monument }> = ({ monument }) => {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'hidden'>('primary');
  const activeSrc = stage === 'primary' ? monument.image : monument.imageSourceUrl;

  if (stage === 'hidden' || !activeSrc) {
    return null;
  }

  return (
    <div className="print-stop-photo-wrap">
      <img
        src={activeSrc}
        alt={monument.imageAlt}
        loading="eager"
        decoding="sync"
        onError={() => {
          if (
            stage === 'primary' &&
            monument.imageSourceUrl &&
            monument.imageSourceUrl !== monument.image
          ) {
            setStage('fallback');
          } else {
            setStage('hidden');
          }
        }}
        className={`print-stop-photo ${monument.imagePosition ?? 'object-center'}`}
      />
    </div>
  );
};

export const PrintableItineraryDocument: React.FC<PrintableItineraryProps> = ({
  id,
  className = '',
  selectedMonuments,
  dayPlans,
  durationDays,
  uniqueStates,
  uniqueRegions,
  paceLabel,
}) => (
  <article id={id} className={className}>
    <div className="print-masthead">
      <div>
        <p className="print-brand">HERITAGE360 · Explore History. Experience Heritage.</p>
        <h1 className="print-title">{durationDays}-Day Indian Heritage Itinerary</h1>
      </div>
      <div className="print-meta">
        <p className="print-meta-title">Smart Heritage Travel Planner</p>
        <p className="print-meta-date">Prepared {formatPrintDate()}</p>
      </div>
    </div>

    <div className="print-summary-grid">
      <div>
        <p className="print-summary-label">Trip Duration</p>
        <p className="print-summary-value">
          {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
        </p>
      </div>
      <div>
        <p className="print-summary-label">Total Destinations</p>
        <p className="print-summary-value">
          {selectedMonuments.length}{' '}
          {selectedMonuments.length === 1 ? 'Monument' : 'Monuments'}
        </p>
      </div>
      <div>
        <p className="print-summary-label">States Covered</p>
        <p className="print-summary-value">
          {uniqueStates.length} {uniqueStates.length === 1 ? 'State' : 'States'}
        </p>
      </div>
      <div>
        <p className="print-summary-label">Suggested Pace</p>
        <p className="print-summary-value">{paceLabel}</p>
      </div>
    </div>

    {uniqueRegions.length > 0 && (
      <p className="print-regions">
        <strong>Regions:</strong> {uniqueRegions.join(' · ')}
      </p>
    )}

    {dayPlans.map((plan) => (
      <div key={plan.day} className="print-day">
        <div className="print-day-header">
          <h2 className="print-day-title">Day {plan.day}</h2>
          <span className="print-day-count">
            {plan.stops.length === 0
              ? 'Open Day'
              : `${plan.stops.length} ${plan.stops.length === 1 ? 'Stop' : 'Stops'}`}
          </span>
        </div>

        {plan.stops.length === 0 ? (
          <p className="print-buffer-note">
            Buffer day for inter-city travel, local markets, or revisiting favorite sites.
          </p>
        ) : (
          <ol className="print-stop-list">
            {plan.stops.map(({ monument, overallIndex, slot }) => (
              <li key={monument.id} className="print-stop">
                <span className="print-stop-index">{overallIndex + 1}</span>
                <PrintStopImage monument={monument} />
                <div className="print-stop-body">
                  <p className="print-stop-eyebrow">
                    {slot} · {monument.style}
                  </p>
                  <h3 className="print-stop-name">{monument.name}</h3>
                  <p className="print-stop-location">
                    <strong>Location:</strong> {monument.location}, {monument.state} (
                    {monument.region})
                  </p>
                  <p className="print-stop-details">
                    <strong>Period:</strong> {monument.period} ·{' '}
                    <strong>Suggested Time:</strong> {monument.visitorInfo.recommendedDuration}
                  </p>
                  <p className="print-stop-hours">
                    <strong>Hours:</strong> {monument.visitorInfo.openingHours} (Closed:{' '}
                    {monument.visitorInfo.closedOn}) · <strong>Best Season:</strong>{' '}
                    {monument.visitorInfo.bestSeason}
                  </p>
                  {monument.visitorInfo.visitorTip && (
                    <p className="print-stop-tip">Tip: {monument.visitorInfo.visitorTip}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    ))}

    <div className="print-footer">
      <span>HERITAGE360 — Explore History. Experience Heritage.</span>
      <span>
        {selectedMonuments.length}{' '}
        {selectedMonuments.length === 1 ? 'destination' : 'destinations'} · {durationDays}-day
        plan · Hours may vary on public holidays.
      </span>
    </div>
  </article>
);

interface PrintPreviewModalProps extends Omit<PrintableItineraryProps, 'id' | 'className'> {
  isOpen: boolean;
  isEmbeddedPreview: boolean;
  onClose: () => void;
  onTriggerNativePrint: () => void;
  onDownloadHtml: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  isEmbeddedPreview,
  onClose,
  onTriggerNativePrint,
  onDownloadHtml,
  ...docProps
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Printable itinerary preview"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0A1422]/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="modal-panel flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-[#C9A45C]/40 bg-[#EFE9DD] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A45C]/30 bg-[#0E1A2B] px-5 py-3.5 text-[#F8F4EC]">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#DFC389] uppercase">
              Print Preview
            </p>
            <p className="truncate text-[13px] text-[#F8F4EC]/80">
              {docProps.durationDays}-Day Itinerary · {docProps.selectedMonuments.length}{' '}
              {docProps.selectedMonuments.length === 1 ? 'Destination' : 'Destinations'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTriggerNativePrint}
              className="inline-flex min-h-[38px] items-center gap-2 border border-[#B88E44] bg-[#B88E44] px-4 text-[11px] font-semibold tracking-[0.08em] text-[#0A1422] uppercase transition-colors hover:bg-[#DFC389] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              className="inline-flex min-h-[38px] items-center gap-2 border border-[#C9A45C]/50 bg-transparent px-3.5 text-[11px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors hover:border-[#DFC389] hover:text-[#DFC389] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download HTML</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="inline-flex h-9 w-9 items-center justify-center text-[#F8F4EC]/80 transition-colors hover:text-[#DFC389] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {isEmbeddedPreview && (
          <div className="border-b border-[#C9A45C]/30 bg-[#FDFBF7] px-5 py-2.5 text-[12px] text-[#3E4552]">
            Embedded preview windows often block browser print dialogs. Use{' '}
            <strong className="text-[#0E1A2B]">Download HTML</strong> to save and print your
            itinerary in Chrome or Edge, or press <strong className="text-[#0E1A2B]">Ctrl+P</strong>{' '}
            / <strong className="text-[#0E1A2B]">Cmd+P</strong> in a standalone tab.
          </div>
        )}

        {/* Scrollable paper preview */}
        <div className="flex-1 overflow-y-auto bg-[#DCD5C7] p-4 sm:p-6">
          <div className="mx-auto max-w-[780px] border border-[#D6CEBE] bg-white p-6 shadow-md sm:p-8">
            <PrintableItineraryDocument className="print-sheet-style" {...docProps} />
          </div>
        </div>
      </div>
    </div>
  );
};
