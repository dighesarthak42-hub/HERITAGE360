import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  Calendar,
  Check,
  Clock,
  Compass,
  GripVertical,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  GEOGRAPHICAL_REGIONS,
  type GeographicalRegion,
  type Monument,
} from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import {
  buildStandaloneItineraryHtml,
  PrintableItineraryDocument,
  PrintPreviewModal,
} from './PrintableItinerary';
import { useReveal } from '../hooks/useReveal';

export type TripDuration = 1 | 2 | 3 | 5;

const DURATION_OPTIONS: TripDuration[] = [1, 2, 3, 5];

const DAY_SLOTS = ['Morning', 'Late Morning', 'Afternoon', 'Late Afternoon', 'Evening'];

interface StarterCircuit {
  id: string;
  title: string;
  subtitle: string;
  duration: TripDuration;
  monumentIds: string[];
}

const STARTER_CIRCUITS: StarterCircuit[] = [
  {
    id: 'golden-triangle',
    title: 'Golden Heritage Triangle',
    subtitle: 'Delhi, Agra & Jaipur icons',
    duration: 3,
    monumentIds: ['red-fort', 'qutub-minar', 'taj-mahal', 'agra-fort', 'amer-fort', 'hawa-mahal'],
  },
  {
    id: 'deccan-caves',
    title: 'Deccan Rock-Cut Trail',
    subtitle: 'Ancient basalt sanctuaries',
    duration: 2,
    monumentIds: ['ajanta-caves', 'ellora-caves', 'elephanta-caves'],
  },
  {
    id: 'southern-temples',
    title: 'Southern Temple Circuit',
    subtitle: 'Dravidian gopurams & granite craft',
    duration: 5,
    monumentIds: ['hampi', 'brihadeeswarar-temple', 'meenakshi-temple', 'mahabalipuram', 'mysore-palace'],
  },
];

interface TravelPlannerSectionProps {
  monuments: Monument[];
  selectedIds: string[];
  durationDays: TripDuration;
  savedAt: string | null;
  hasUnsavedChanges: boolean;
  statusMessage: string | null;
  canUndoClear: boolean;
  onToggleMonument: (id: string) => void;
  onRemoveMonument: (id: string) => void;
  onMoveMonument: (index: number, direction: -1 | 1) => void;
  onReorderMonument: (fromIndex: number, toIndex: number) => void;
  onDurationChange: (days: TripDuration) => void;
  onLoadPreset: (ids: string[], days: TripDuration) => void;
  onSaveTrip: () => void;
  onClearTrip: () => void;
  onUndoClear: () => void;
  onPrintItinerary: () => void;
  onInspectMonument: (monument: Monument) => void;
}

interface DayPlan {
  day: number;
  stops: { monument: Monument; overallIndex: number; slot: string }[];
}

function buildDayPlans(selectedMonuments: Monument[], durationDays: TripDuration): DayPlan[] {
  const plans: DayPlan[] = Array.from({ length: durationDays }, (_, i) => ({
    day: i + 1,
    stops: [],
  }));

  if (selectedMonuments.length === 0) return plans;

  const total = selectedMonuments.length;
  if (total <= durationDays) {
    selectedMonuments.forEach((monument, idx) => {
      plans[idx].stops.push({
        monument,
        overallIndex: idx,
        slot: 'Morning – Afternoon',
      });
    });
    return plans;
  }

  const baseCount = Math.floor(total / durationDays);
  const extra = total % durationDays;
  let cursor = 0;

  for (let d = 0; d < durationDays; d++) {
    const countForDay = baseCount + (d < extra ? 1 : 0);
    for (let s = 0; s < countForDay; s++) {
      const monument = selectedMonuments[cursor];
      const slot = DAY_SLOTS[s] ?? `Stop ${s + 1}`;
      plans[d].stops.push({ monument, overallIndex: cursor, slot });
      cursor++;
    }
  }

  return plans;
}

function getPaceLabel(stops: number, days: TripDuration): string {
  if (stops === 0) return 'No stops selected';
  const ratio = stops / days;
  if (ratio <= 1.2) return 'Relaxed pace';
  if (ratio <= 2.2) return 'Balanced pace';
  if (ratio <= 3.2) return 'Active pace';
  return 'Brisk schedule';
}

function formatSavedTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}


export const TravelPlannerSection: React.FC<TravelPlannerSectionProps> = ({
  monuments,
  selectedIds,
  durationDays,
  savedAt,
  hasUnsavedChanges,
  statusMessage,
  canUndoClear,
  onToggleMonument,
  onRemoveMonument,
  onMoveMonument,
  onReorderMonument,
  onDurationChange,
  onLoadPreset,
  onSaveTrip,
  onClearTrip,
  onUndoClear,
  onPrintItinerary,
  onInspectMonument,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<GeographicalRegion>('All Regions');
  const [viewMode, setViewMode] = useState<'plan' | 'order'>('plan');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const { ref, visible } = useReveal<HTMLElement>(0.05);

  const isEmbeddedPreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  useEffect(() => {
    if (!printPreviewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrintPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [printPreviewOpen]);

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedMonuments = useMemo(() => {
    const byId = new Map(monuments.map((m) => [m.id, m]));
    return selectedIds
      .map((id) => byId.get(id))
      .filter((m): m is Monument => m !== undefined);
  }, [monuments, selectedIds]);

  const uniqueStates = useMemo(
    () => Array.from(new Set(selectedMonuments.map((m) => m.state))),
    [selectedMonuments]
  );

  const uniqueRegions = useMemo(
    () => Array.from(new Set(selectedMonuments.map((m) => m.region))),
    [selectedMonuments]
  );

  const filteredCatalog = useMemo(() => {
    const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return monuments.filter((m) => {
      if (regionFilter !== 'All Regions' && m.region !== regionFilter) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        m.name,
        m.state,
        m.location,
        m.region,
        m.style,
        m.period,
        ...m.explorerCategories,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [monuments, searchQuery, regionFilter]);

  const dayPlans = useMemo(
    () => buildDayPlans(selectedMonuments, durationDays),
    [selectedMonuments, durationDays]
  );

  const formattedSavedAt = formatSavedTime(savedAt);

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      onReorderMonument(dragIndex, index);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const paceLabel = getPaceLabel(selectedMonuments.length, durationDays);

  const handlePrintClick = () => {
    if (selectedMonuments.length === 0) {
      onPrintItinerary();
      return;
    }
    setPrintPreviewOpen(true);
    // Call window.print() directly inside the user click gesture for Chrome & Edge
    onPrintItinerary();
  };

  const handleDownloadHtml = () => {
    if (selectedMonuments.length === 0) return;
    const html = buildStandaloneItineraryHtml({
      selectedMonuments,
      dayPlans,
      durationDays,
      uniqueStates,
      uniqueRegions,
      paceLabel,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HERITAGE360-${durationDays}-Day-Itinerary.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section
      id="planner"
      ref={ref}
      className="bg-[#F8F4EC] py-24 text-[#1D222B] lg:py-32"
    >
      {/* Dedicated print-only itinerary document */}
      {selectedMonuments.length > 0 && (
        <PrintableItineraryDocument
          id="heritage360-print-sheet"
          className="heritage-print-sheet print-sheet-style"
          selectedMonuments={selectedMonuments}
          dayPlans={dayPlans}
          durationDays={durationDays}
          uniqueStates={uniqueStates}
          uniqueRegions={uniqueRegions}
          paceLabel={paceLabel}
        />
      )}

      <div className="heritage-planner-screen mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section header */}
        <div
          className={`flex flex-col gap-6 border-b border-[#D6CEBE] pb-8 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              Curated Journey Builder
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Smart Heritage Travel Planner
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#5E6572]">
              Select destinations from all 42 documented monuments, reorder your travel stops,
              choose your trip length, and save or print your personalized heritage itinerary.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onSaveTrip}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#B88E44] bg-[#B88E44] px-5 text-[12px] font-semibold tracking-[0.08em] text-[#0A1422] uppercase transition-colors hover:bg-[#DFC389] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B]"
            >
              {savedAt && !hasUnsavedChanges ? (
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Save My Trip</span>
            </button>

            <button
              type="button"
              onClick={handlePrintClick}
              title={
                selectedMonuments.length === 0
                  ? 'Add at least one destination to print your itinerary'
                  : 'Open print preview and print your HERITAGE360 itinerary'
              }
              aria-label={
                selectedMonuments.length === 0
                  ? 'Print itinerary (add at least one destination first)'
                  : `Print ${durationDays}-day itinerary with ${selectedMonuments.length} destinations`
              }
              className={`inline-flex min-h-[42px] items-center gap-2 border border-[#0E1A2B] bg-transparent px-4 text-[12px] font-semibold tracking-[0.08em] text-[#0E1A2B] uppercase transition-colors hover:bg-[#0E1A2B] hover:text-[#F8F4EC] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B] ${
                selectedMonuments.length === 0 ? 'opacity-60' : ''
              }`}
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Itinerary</span>
            </button>

            <button
              type="button"
              onClick={onClearTrip}
              disabled={selectedMonuments.length === 0 && !savedAt}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#9F4A32]/40 bg-transparent px-4 text-[12px] font-semibold tracking-[0.08em] text-[#9F4A32] uppercase transition-colors hover:bg-[#9F4A32] hover:text-[#F8F4EC] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A32]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Trip</span>
            </button>
          </div>
        </div>

        {/* Status / Undo feedback strip */}
        {(statusMessage || canUndoClear) && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#C9A45C]/50 bg-[#EFE9DD] px-4 py-3 text-[13px] text-[#0E1A2B] print:hidden"
          >
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#9F4A32] shrink-0" aria-hidden="true" />
              <span>{statusMessage ?? 'Trip cleared from your itinerary.'}</span>
            </div>
            {canUndoClear && (
              <button
                type="button"
                onClick={onUndoClear}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] text-[#9F4A32] uppercase hover:text-[#0E1A2B] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Undo Clear</span>
              </button>
            )}
          </div>
        )}

        {/* Main 2-column responsive workspace */}
        <div
          className={`mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start reveal-item print:mt-0 print:block ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* Left: Searchable Monument Selector */}
          <div className="border border-[#D6CEBE] bg-[#EFE9DD] lg:col-span-5 print:hidden">
            <div className="border-b border-[#D6CEBE] bg-[#FDFBF7] p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-[1.5rem] font-medium text-[#0E1A2B]">
                  Choose Monuments
                </h3>
                <span className="text-[12px] text-[#5E6572] tabular-nums">
                  {filteredCatalog.length} / {monuments.length}
                </span>
              </div>

              {/* Search input */}
              <div className="relative mt-4">
                <label htmlFor="planner-search" className="sr-only">
                  Search destinations to add to your itinerary
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6572]"
                />
                <input
                  id="planner-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by monument, state, city, or era…"
                  className="h-10 w-full border border-[#D6CEBE] bg-[#F8F4EC] pl-9 pr-9 text-[13.5px] text-[#1D222B] placeholder:text-[#5E6572]/75 focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear monument search"
                    className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#5E6572] hover:text-[#0E1A2B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Region filter */}
              <div className="mt-3">
                <label htmlFor="planner-region" className="sr-only">
                  Filter monument picker by geographical region
                </label>
                <select
                  id="planner-region"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as GeographicalRegion)}
                  className="h-9 w-full border border-[#D6CEBE] bg-[#F8F4EC] px-3 text-[12.5px] font-medium text-[#0E1A2B] focus:border-[#0E1A2B] focus:outline-none cursor-pointer"
                >
                  {GEOGRAPHICAL_REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scrollable destination list */}
            <div className="max-h-[600px] overflow-y-auto divide-y divide-[#D6CEBE]">
              {filteredCatalog.length > 0 ? (
                filteredCatalog.map((monument) => {
                  const isSelected = selectedIdSet.has(monument.id);
                  return (
                    <div
                      key={monument.id}
                      className={`flex items-center gap-3.5 p-3.5 transition-colors ${
                        isSelected ? 'bg-[#0E1A2B]/[0.06]' : 'bg-[#EFE9DD] hover:bg-[#F8F4EC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onInspectMonument(monument)}
                        aria-label={`View details for ${monument.name}`}
                        className="h-14 w-18 shrink-0 overflow-hidden border border-[#D6CEBE] bg-[#0E1A2B] cursor-pointer"
                      >
                        <MonumentMedia
                          visualType={monument.visualType}
                          image={monument.image}
                          fallbackUrl={monument.imageSourceUrl}
                          alt={monument.imageAlt}
                          title={monument.name}
                          aspectClass="h-full w-full"
                          objectPositionClass={monument.imagePosition ?? 'object-center'}
                          hoverZoom={false}
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onInspectMonument(monument)}
                          className="block w-full truncate text-left font-serif text-[1.15rem] font-medium leading-tight text-[#0E1A2B] hover:text-[#9F4A32] cursor-pointer"
                        >
                          {monument.name}
                        </button>
                        <p className="mt-0.5 truncate text-[12px] text-[#5E6572]">
                          <span className="text-[#9F4A32]">{monument.state}</span>
                          <span aria-hidden="true" className="mx-1.5 text-[#B88E44]">
                            ·
                          </span>
                          <span>{monument.region}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleMonument(monument.id)}
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Remove ${monument.name} from trip`
                            : `Add ${monument.name} to trip`
                        }
                        className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 border px-3 text-[11px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#DFC389] hover:bg-[#9F4A32] hover:border-[#9F4A32] hover:text-[#F8F4EC]'
                            : 'border-[#B88E44] bg-[#FDFBF7] text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] hover:border-[#0E1A2B]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="px-5 py-12 text-center">
                  <p className="font-serif text-[1.35rem] text-[#0E1A2B]">No destinations match</p>
                  <p className="mt-1 text-[13px] text-[#5E6572]">
                    Try another monument name, state, or reset the region filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setRegionFilter('All Regions');
                    }}
                    className="mt-4 border border-[#0E1A2B] px-4 py-2 text-[11px] font-semibold tracking-[0.08em] text-[#0E1A2B] uppercase hover:bg-[#0E1A2B] hover:text-[#F8F4EC] cursor-pointer"
                  >
                    Reset Picker
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Trip Summary + Duration + Itinerary */}
          <div className="space-y-6 lg:col-span-7 print:space-y-4">
            {/* Attractive Trip Summary Card */}
            <div className="border border-[#C9A45C]/35 bg-[#0E1A2B] p-6 text-[#F8F4EC] sm:p-7 print:hidden">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#DFC389] uppercase">
                    Trip Summary
                  </p>
                  <h3 className="mt-1.5 font-serif text-[2rem] font-medium leading-[1.08]">
                    {selectedMonuments.length}{' '}
                    {selectedMonuments.length === 1 ? 'Destination' : 'Destinations'} Selected
                  </h3>
                  <p className="mt-1 text-[13px] text-[#F8F4EC]/70">
                    {getPaceLabel(selectedMonuments.length, durationDays)}
                    {formattedSavedAt ? (
                      <>
                        <span aria-hidden="true" className="mx-2 text-[#C9A45C]/50">
                          ·
                        </span>
                        <span>
                          {hasUnsavedChanges
                            ? 'Unsaved changes'
                            : `Saved ${formattedSavedAt}`}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>

                {/* Duration selector */}
                <div className="shrink-0">
                  <p className="text-[11px] font-medium tracking-[0.14em] text-[#DFC389] uppercase">
                    Estimated Duration
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Estimated trip duration"
                    className="mt-2 inline-flex border border-[#C9A45C]/40 bg-[#0A1422] p-0.5"
                  >
                    {DURATION_OPTIONS.map((days) => {
                      const active = durationDays === days;
                      return (
                        <button
                          key={days}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => onDurationChange(days)}
                          className={`min-h-[34px] px-3 text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                            active
                              ? 'bg-[#B88E44] text-[#0A1422]'
                              : 'text-[#F8F4EC]/80 hover:text-[#DFC389]'
                          }`}
                        >
                          {days} {days === 1 ? 'Day' : 'Days'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#C9A45C]/20 pt-5">
                <div>
                  <p className="font-serif text-[1.85rem] font-medium leading-none text-[#DFC389] tabular-nums">
                    {selectedMonuments.length}
                  </p>
                  <p className="mt-1 text-[11px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                    Stops
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[1.85rem] font-medium leading-none text-[#DFC389] tabular-nums">
                    {uniqueStates.length}
                  </p>
                  <p className="mt-1 text-[11px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                    {uniqueStates.length === 1 ? 'State' : 'States'}
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[1.85rem] font-medium leading-none text-[#DFC389] tabular-nums">
                    {durationDays}
                  </p>
                  <p className="mt-1 text-[11px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                    {durationDays === 1 ? 'Day' : 'Days'}
                  </p>
                </div>
              </div>

              {uniqueRegions.length > 0 && (
                <p className="mt-4 text-[12px] text-[#F8F4EC]/75">
                  Regions: <span className="text-[#DFC389]">{uniqueRegions.join(' · ')}</span>
                </p>
              )}
            </div>

            {/* Itinerary Content or Empty State */}
            {selectedMonuments.length === 0 ? (
              <div className="border border-[#D6CEBE] bg-[#EFE9DD] p-7 sm:p-9 print:hidden">
                <div className="flex items-start gap-3">
                  <Compass className="mt-1 h-5 w-5 shrink-0 text-[#9F4A32]" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-[1.75rem] font-medium leading-tight text-[#0E1A2B]">
                      Your itinerary is empty
                    </h3>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[#5E6572]">
                      Add any monuments from the searchable list on the left—or click{' '}
                      <span className="font-medium text-[#0E1A2B]">Add to Trip</span> while
                      exploring cards above. You can also start with a curated circuit below:
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {STARTER_CIRCUITS.map((circuit) => (
                    <button
                      key={circuit.id}
                      type="button"
                      onClick={() => onLoadPreset(circuit.monumentIds, circuit.duration)}
                      className="group flex flex-col justify-between border border-[#D6CEBE] bg-[#F8F4EC] p-4 text-left transition-colors hover:border-[#B88E44] cursor-pointer"
                    >
                      <div>
                        <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] text-[#9F4A32] uppercase">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>{circuit.duration} Days</span>
                        </p>
                        <h4 className="mt-2 font-serif text-[1.25rem] font-medium leading-snug text-[#0E1A2B] group-hover:text-[#9F4A32]">
                          {circuit.title}
                        </h4>
                        <p className="mt-1 text-[12px] text-[#5E6572]">{circuit.subtitle}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.08em] text-[#0E1A2B] uppercase">
                        <span>Load {circuit.monumentIds.length} stops</span>
                        <span aria-hidden="true" className="text-[#B88E44]">
                          →
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* View switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6CEBE] pb-3 print:hidden">
                  <div
                    role="tablist"
                    aria-label="Itinerary view mode"
                    className="inline-flex gap-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'plan'}
                      onClick={() => setViewMode('plan')}
                      className={`border px-3.5 py-2 text-[12px] font-semibold tracking-[0.05em] uppercase transition-colors cursor-pointer ${
                        viewMode === 'plan'
                          ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#F8F4EC]'
                          : 'border-[#D6CEBE] bg-[#EFE9DD] text-[#3E4552] hover:border-[#B88E44]'
                      }`}
                    >
                      Day-by-Day Plan
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'order'}
                      onClick={() => setViewMode('order')}
                      className={`border px-3.5 py-2 text-[12px] font-semibold tracking-[0.05em] uppercase transition-colors cursor-pointer ${
                        viewMode === 'order'
                          ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#F8F4EC]'
                          : 'border-[#D6CEBE] bg-[#EFE9DD] text-[#3E4552] hover:border-[#B88E44]'
                      }`}
                    >
                      Reorder Stops ({selectedMonuments.length})
                    </button>
                  </div>

                  <p className="text-[12px] text-[#5E6572]">
                    {viewMode === 'order'
                      ? 'Drag rows or use arrows to reorder'
                      : 'Stop order updates your daily schedule'}
                  </p>
                </div>

                {/* Day-by-Day Schedule (always printed in print view) */}
                <div
                  className={
                    viewMode === 'plan'
                      ? 'space-y-5 print:space-y-6'
                      : 'hidden print:block print:space-y-6'
                  }
                >
                  {dayPlans.map((plan) => (
                    <div
                      key={plan.day}
                      className="border border-[#D6CEBE] bg-[#FDFBF7] print:break-inside-avoid print:border-[#C7BFA9]"
                    >
                      <div className="flex items-center justify-between border-b border-[#D6CEBE] bg-[#EFE9DD] px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Calendar
                            className="h-4 w-4 text-[#9F4A32] print:text-[#0E1A2B]"
                            aria-hidden="true"
                          />
                          <h4 className="font-serif text-[1.45rem] font-medium leading-none text-[#0E1A2B]">
                            Day {plan.day}
                          </h4>
                        </div>
                        <span className="text-[11px] font-semibold tracking-[0.12em] text-[#5E6572] uppercase tabular-nums">
                          {plan.stops.length === 0
                            ? 'Open Day'
                            : `${plan.stops.length} ${plan.stops.length === 1 ? 'Stop' : 'Stops'}`}
                        </span>
                      </div>

                      {plan.stops.length === 0 ? (
                        <p className="px-5 py-5 text-[13.5px] italic text-[#5E6572]">
                          Buffer day for inter-city travel, local markets, or revisit favorites.
                        </p>
                      ) : (
                        <ol className="divide-y divide-[#DFD6C5]">
                          {plan.stops.map(({ monument, overallIndex, slot }) => (
                            <li
                              key={monument.id}
                              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5 print:break-inside-avoid"
                            >
                              <div className="flex items-center gap-3.5 sm:flex-1 sm:min-w-0">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#B88E44] bg-[#F8F4EC] font-serif text-[15px] font-semibold text-[#0E1A2B] tabular-nums">
                                  {overallIndex + 1}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => onInspectMonument(monument)}
                                  className="h-16 w-22 shrink-0 overflow-hidden border border-[#D6CEBE] bg-[#0E1A2B] cursor-pointer print:h-14 print:w-20"
                                >
                                  <MonumentMedia
                                    visualType={monument.visualType}
                                    image={monument.image}
                                    fallbackUrl={monument.imageSourceUrl}
                                    alt={monument.imageAlt}
                                    title={monument.name}
                                    aspectClass="h-full w-full"
                                    objectPositionClass={monument.imagePosition ?? 'object-center'}
                                    hoverZoom={false}
                                  />
                                </button>

                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#9F4A32] uppercase">
                                    {slot}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => onInspectMonument(monument)}
                                    className="block w-full truncate text-left font-serif text-[1.35rem] font-medium leading-tight text-[#0E1A2B] hover:text-[#9F4A32] cursor-pointer"
                                  >
                                    {monument.name}
                                  </button>
                                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-[#5E6572]">
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="h-3 w-3 text-[#B88E44]" aria-hidden="true" />
                                      {monument.location}, {monument.state}
                                    </span>
                                    <span aria-hidden="true" className="text-[#C9A45C]">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="h-3 w-3 text-[#B88E44]" aria-hidden="true" />
                                      {monument.visitorInfo.recommendedDuration}
                                    </span>
                                  </p>
                                  <p className="mt-1 hidden text-[11px] text-[#5E6572] print:block">
                                    Hours: {monument.visitorInfo.openingHours} · Best Season:{' '}
                                    {monument.visitorInfo.bestSeason}
                                  </p>
                                </div>
                              </div>

                              {/* Reorder & Remove controls */}
                              <div className="flex items-center gap-1.5 self-end sm:self-center print:hidden">
                                <button
                                  type="button"
                                  onClick={() => onMoveMonument(overallIndex, -1)}
                                  disabled={overallIndex === 0}
                                  aria-label={`Move ${monument.name} earlier`}
                                  className="inline-flex h-9 w-9 items-center justify-center border border-[#D6CEBE] bg-[#F8F4EC] text-[#0E1A2B] transition-colors hover:border-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onMoveMonument(overallIndex, 1)}
                                  disabled={overallIndex === selectedMonuments.length - 1}
                                  aria-label={`Move ${monument.name} later`}
                                  className="inline-flex h-9 w-9 items-center justify-center border border-[#D6CEBE] bg-[#F8F4EC] text-[#0E1A2B] transition-colors hover:border-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRemoveMonument(monument.id)}
                                  aria-label={`Remove ${monument.name} from itinerary`}
                                  className="inline-flex h-9 w-9 items-center justify-center border border-[#9F4A32]/35 bg-[#F8F4EC] text-[#9F4A32] transition-colors hover:bg-[#9F4A32] hover:text-[#F8F4EC] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}
                </div>

                {/* Drag-and-drop Reorder List (screen only) */}
                {viewMode === 'order' && (
                  <ol className="divide-y divide-[#D6CEBE] border border-[#D6CEBE] bg-[#FDFBF7] print:hidden">
                    {selectedMonuments.map((monument, index) => {
                      const isDragging = dragIndex === index;
                      const isOver = dragOverIndex === index;
                      return (
                        <li
                          key={monument.id}
                          draggable
                          onDragStart={() => handleDragStart(index)}
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDrop={(e) => handleDrop(e, index)}
                          onDragEnd={handleDragEnd}
                          className={`flex items-center gap-3 p-3.5 transition-colors sm:gap-4 sm:p-4 ${
                            isDragging
                              ? 'opacity-50 bg-[#EFE9DD]'
                              : isOver
                                ? 'bg-[#B88E44]/15'
                                : 'hover:bg-[#F8F4EC]'
                          }`}
                        >
                          <span
                            title="Drag to reorder"
                            className="hidden cursor-grab text-[#5E6572] active:cursor-grabbing sm:inline-flex"
                          >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                          </span>

                          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#B88E44] bg-[#EFE9DD] font-serif text-[15px] font-semibold text-[#0E1A2B] tabular-nums">
                            {index + 1}
                          </span>

                          <div className="h-12 w-16 shrink-0 overflow-hidden border border-[#D6CEBE] bg-[#0E1A2B]">
                            <MonumentMedia
                              visualType={monument.visualType}
                              image={monument.image}
                              fallbackUrl={monument.imageSourceUrl}
                              alt={monument.imageAlt}
                              title={monument.name}
                              aspectClass="h-full w-full"
                              objectPositionClass={monument.imagePosition ?? 'object-center'}
                              hoverZoom={false}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-[1.2rem] font-medium leading-tight text-[#0E1A2B]">
                              {monument.name}
                            </p>
                            <p className="truncate text-[12px] text-[#5E6572]">
                              {monument.state} · {monument.region}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onMoveMonument(index, -1)}
                              disabled={index === 0}
                              aria-label={`Move ${monument.name} up`}
                              className="inline-flex h-8 w-8 items-center justify-center border border-[#D6CEBE] bg-[#F8F4EC] text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveMonument(index, 1)}
                              disabled={index === selectedMonuments.length - 1}
                              aria-label={`Move ${monument.name} down`}
                              className="inline-flex h-8 w-8 items-center justify-center border border-[#D6CEBE] bg-[#F8F4EC] text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveMonument(monument.id)}
                              aria-label={`Remove ${monument.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center border border-[#9F4A32]/35 bg-[#F8F4EC] text-[#9F4A32] hover:bg-[#9F4A32] hover:text-[#F8F4EC] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <PrintPreviewModal
        isOpen={printPreviewOpen && selectedMonuments.length > 0}
        isEmbeddedPreview={isEmbeddedPreview}
        onClose={() => setPrintPreviewOpen(false)}
        onTriggerNativePrint={onPrintItinerary}
        onDownloadHtml={handleDownloadHtml}
        selectedMonuments={selectedMonuments}
        dayPlans={dayPlans}
        durationDays={durationDays}
        uniqueStates={uniqueStates}
        uniqueRegions={uniqueRegions}
        paceLabel={paceLabel}
      />
    </section>
  );
};
