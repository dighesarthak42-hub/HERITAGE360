import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  EXPLORER_CATEGORIES,
  GEOGRAPHICAL_REGIONS,
  HISTORICAL_PERIOD_BUCKETS,
  type ExplorerCategory,
  type GeographicalRegion,
  type HistoricalPeriodBucket,
  type Monument,
  type SortOption,
} from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface MonumentsSectionProps {
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
  tripIds?: string[];
  onToggleTrip?: (id: string) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured Order (Plate I–XLII)' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'year-asc', label: 'Historical Period (Oldest First)' },
  { value: 'year-desc', label: 'Historical Period (Newest First)' },
  { value: 'state-asc', label: 'State (A–Z)' },
  { value: 'region-asc', label: 'Region (A–Z)' },
];

const INITIAL_VISIBLE_COUNT = 12;

export const MonumentsSection: React.FC<MonumentsSectionProps> = ({
  monuments,
  onSelectMonument,
  tripIds = [],
  onToggleTrip,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<GeographicalRegion>('All Regions');
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedCategory, setSelectedCategory] = useState<ExplorerCategory>('All Categories');
  const [selectedPeriod, setSelectedPeriod] = useState<HistoricalPeriodBucket>('All Periods');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showAll, setShowAll] = useState(false);
  const { ref, visible } = useReveal<HTMLElement>(0.04);

  // Dynamically compute available states (scoped to selected region when one is chosen)
  const availableStates = useMemo(() => {
    const source =
      selectedRegion === 'All Regions'
        ? monuments
        : monuments.filter((m) => m.region === selectedRegion);
    const unique = Array.from(new Set(source.map((m) => m.state))).sort((a, b) =>
      a.localeCompare(b)
    );
    return ['All States', ...unique];
  }, [monuments, selectedRegion]);

  const regionCounts = useMemo(() => {
    const map: Record<string, number> = { 'All Regions': monuments.length };
    for (const m of monuments) {
      map[m.region] = (map[m.region] ?? 0) + 1;
    }
    return map;
  }, [monuments]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedRegion !== 'All Regions' ||
    selectedState !== 'All States' ||
    selectedCategory !== 'All Categories' ||
    selectedPeriod !== 'All Periods' ||
    sortBy !== 'featured';

  const handleRegionChange = (region: GeographicalRegion) => {
    setSelectedRegion(region);
    // Reset state if it doesn't belong to the newly chosen region
    if (region !== 'All Regions' && selectedState !== 'All States') {
      const stillValid = monuments.some(
        (m) => m.region === region && m.state === selectedState
      );
      if (!stillValid) setSelectedState('All States');
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedRegion('All Regions');
    setSelectedState('All States');
    setSelectedCategory('All Categories');
    setSelectedPeriod('All Periods');
    setSortBy('featured');
    setShowAll(false);
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = monuments.filter((monument) => {
      if (selectedRegion !== 'All Regions' && monument.region !== selectedRegion) {
        return false;
      }
      if (selectedState !== 'All States' && monument.state !== selectedState) {
        return false;
      }
      if (
        selectedCategory !== 'All Categories' &&
        !monument.explorerCategories.includes(selectedCategory)
      ) {
        return false;
      }
      if (selectedPeriod !== 'All Periods' && monument.periodBucket !== selectedPeriod) {
        return false;
      }
      if (q.length > 0) {
        const searchableText = [
          monument.name,
          monument.subtitle,
          monument.location,
          monument.state,
          monument.region,
          monument.period,
          monument.periodBucket,
          monument.dynasty,
          monument.style,
          monument.material,
          monument.summary,
          monument.history,
          ...monument.explorerCategories,
          ...monument.highlights,
          ...monument.interestingFacts,
        ]
          .join(' ')
          .toLowerCase();

        const tokens = q.split(/\s+/).filter(Boolean);
        return tokens.every((token) => searchableText.includes(token));
      }
      return true;
    });

    const sorted = [...matches];
    switch (sortBy) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'year-asc':
        sorted.sort((a, b) => a.sortYear - b.sortYear);
        break;
      case 'year-desc':
        sorted.sort((a, b) => b.sortYear - a.sortYear);
        break;
      case 'state-asc':
        sorted.sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
        break;
      case 'region-asc':
        sorted.sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        break;
    }

    return sorted;
  }, [monuments, searchQuery, selectedRegion, selectedState, selectedCategory, selectedPeriod, sortBy]);

  // Show all matches immediately when filtering/searching; otherwise paginate gracefully from 12 -> all
  const effectiveShowAll = showAll || hasActiveFilters;
  const displayed = effectiveShowAll
    ? filteredAndSorted
    : filteredAndSorted.slice(0, INITIAL_VISIBLE_COUNT);

  const hasMore = !effectiveShowAll && filteredAndSorted.length > INITIAL_VISIBLE_COUNT;

  return (
    <section
      id="monuments"
      ref={ref}
      className="bg-[#EFE9DD] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section header */}
        <div
          className={`flex flex-col gap-6 border-b border-[#D6CEBE] pb-8 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              Heritage Explorer · Regional Archive
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Destinations Across India
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#5E6572]">
              Explore 42 documented heritage destinations across North, South, East, Northeast,
              West, and Central India. Search or filter by region, state, category, and era.
            </p>
          </div>

          <p className="text-[13px] text-[#5E6572] whitespace-nowrap shrink-0">
            Showing{' '}
            <span className="font-semibold text-[#0E1A2B] tabular-nums">
              {displayed.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#0E1A2B] tabular-nums">
              {filteredAndSorted.length}
            </span>{' '}
            matching ({monuments.length} total)
          </p>
        </div>

        {/* Regional Browsing Strip */}
        <div
          aria-label="Browse by geographical region"
          className={`mt-8 flex flex-wrap gap-2 reveal-item ${visible ? 'is-visible' : ''}`}
        >
          {GEOGRAPHICAL_REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => handleRegionChange(region)}
                aria-pressed={active}
                className={`min-h-[40px] border px-4 py-2 text-[12px] font-semibold tracking-[0.04em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B] ${
                  active
                    ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#F8F4EC]'
                    : 'border-[#D6CEBE] bg-[#F8F4EC] text-[#3E4552] hover:border-[#B88E44] hover:text-[#0E1A2B]'
                }`}
              >
                {region}{' '}
                <span className={`ml-1 tabular-nums ${active ? 'text-[#DFC389]' : 'text-[#5E6572]'}`}>
                  ({regionCounts[region] ?? 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Advanced Heritage Explorer Control Panel */}
        <div
          className={`mt-5 border border-[#D6CEBE] bg-[#F8F4EC] p-5 sm:p-6 reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* Search input + Reset */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <label htmlFor="heritage-search" className="sr-only">
                Search monuments by name, region, state, city, dynasty, style, or material
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6572]"
              />
              <input
                id="heritage-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 42 destinations by name, state, region, city, dynasty, or style…"
                className="h-11 w-full border border-[#D6CEBE] bg-[#FDFBF7] pl-10 pr-10 text-[14px] text-[#1D222B] placeholder:text-[#5E6572]/75 transition-colors focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#5E6572] transition-colors hover:text-[#0E1A2B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex h-11 items-center justify-center gap-2 border border-[#9F4A32]/40 bg-transparent px-4 text-[12px] font-semibold tracking-[0.06em] text-[#9F4A32] uppercase transition-colors hover:bg-[#9F4A32] hover:text-[#F8F4EC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* 4-column filter & sort grid */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Indian State */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="filter-state"
                className="text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase"
              >
                Indian State ({availableStates.length - 1})
              </label>
              <select
                id="filter-state"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="h-10 w-full border border-[#D6CEBE] bg-[#FDFBF7] px-3 text-[13px] font-medium text-[#0E1A2B] transition-colors focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40 cursor-pointer"
              >
                {availableStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="filter-category"
                className="text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase"
              >
                Monument Category
              </label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as ExplorerCategory)}
                className="h-10 w-full border border-[#D6CEBE] bg-[#FDFBF7] px-3 text-[13px] font-medium text-[#0E1A2B] transition-colors focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40 cursor-pointer"
              >
                {EXPLORER_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Historical Period */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="filter-period"
                className="text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase"
              >
                Historical Period
              </label>
              <select
                id="filter-period"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as HistoricalPeriodBucket)}
                className="h-10 w-full border border-[#D6CEBE] bg-[#FDFBF7] px-3 text-[13px] font-medium text-[#0E1A2B] transition-colors focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40 cursor-pointer"
              >
                {HISTORICAL_PERIOD_BUCKETS.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sort-monuments"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>Sort By</span>
              </label>
              <select
                id="sort-monuments"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 w-full border border-[#D6CEBE] bg-[#FDFBF7] px-3 text-[13px] font-medium text-[#0E1A2B] transition-colors focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40 cursor-pointer"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Category Row */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[#DFD6C5] pt-4">
            <span className="mr-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase whitespace-nowrap shrink-0">
              Category:
            </span>
            {EXPLORER_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const scoped =
                selectedRegion === 'All Regions'
                  ? monuments
                  : monuments.filter((m) => m.region === selectedRegion);
              const count =
                category === 'All Categories'
                  ? scoped.length
                  : scoped.filter((m) => m.explorerCategories.includes(category)).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B] ${
                    active
                      ? 'bg-[#0E1A2B] text-[#F8F4EC]'
                      : 'text-[#5E6572] hover:bg-[#EFE9DD] hover:text-[#0E1A2B]'
                  }`}
                >
                  {category === 'All Categories' ? 'All' : category}{' '}
                  <span className={`tabular-nums ${active ? 'text-[#DFC389]' : 'text-[#5E6572]/75'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Monuments Grid */}
        {displayed.length > 0 ? (
          <>
            <div className="mt-12 grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
              {displayed.map((monument) => (
                <article
                  key={monument.id}
                  className="group flex h-full flex-col border border-[#D6CEBE] bg-[#F8F4EC] transition-colors duration-200 hover:border-[#B88E44]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectMonument(monument)}
                    aria-label={`Open image dossier for ${monument.name}`}
                    className="block w-full overflow-hidden border-b border-[#D6CEBE] bg-[#0E1A2B] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B] cursor-pointer"
                  >
                    <MonumentMedia
                      visualType={monument.visualType}
                      image={monument.image}
                      fallbackUrl={monument.imageSourceUrl}
                      alt={monument.imageAlt}
                      title={monument.name}
                      plate={monument.plate}
                      coordinates={monument.coordinates}
                      aspectClass="aspect-[4/3]"
                      objectPositionClass={monument.imagePosition ?? 'object-center'}
                    />
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#5E6572]">
                      <span className="text-[#9F4A32]">{monument.state}</span>
                      <span aria-hidden="true">·</span>
                      <span>{monument.region}</span>
                    </div>

                    <h3 className="mt-2 font-serif text-[1.5rem] font-medium leading-[1.16] text-[#0E1A2B] transition-colors group-hover:text-[#9F4A32]">
                      {monument.name}
                    </h3>

                    <p className="mt-1 text-[12px] text-[#5E6572]">
                      {monument.explorerCategories.join(' · ')}
                      <span aria-hidden="true" className="mx-1.5 text-[#B88E44]">
                        ·
                      </span>
                      <span className="tabular-nums">{monument.period}</span>
                    </p>

                    <p className="mt-3 line-clamp-3 text-[13.5px] leading-[1.66] text-[#3E4552]">
                      {monument.summary}
                    </p>

                    <div className="mt-auto flex gap-2 pt-5">
                      <button
                        type="button"
                        onClick={() => onSelectMonument(monument)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 border border-[#0E1A2B] bg-transparent px-3 text-[11.5px] font-semibold tracking-[0.07em] text-[#0E1A2B] uppercase transition-colors duration-200 hover:bg-[#0E1A2B] hover:text-[#F8F4EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88E44] cursor-pointer whitespace-nowrap"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </button>

                      {onToggleTrip && (
                        <button
                          type="button"
                          onClick={() => onToggleTrip(monument.id)}
                          aria-pressed={tripIds.includes(monument.id)}
                          aria-label={
                            tripIds.includes(monument.id)
                              ? `Remove ${monument.name} from trip planner`
                              : `Add ${monument.name} to trip planner`
                          }
                          title={
                            tripIds.includes(monument.id)
                              ? 'In Trip — Click to remove'
                              : 'Add to Travel Planner'
                          }
                          className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1 border px-3 text-[11px] font-semibold tracking-[0.06em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88E44] ${
                            tripIds.includes(monument.id)
                              ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#DFC389] hover:bg-[#9F4A32] hover:border-[#9F4A32] hover:text-[#F8F4EC]'
                              : 'border-[#B88E44] bg-[#FDFBF7] text-[#0E1A2B] hover:bg-[#B88E44] hover:text-[#0A1422]'
                          }`}
                        >
                          {tripIds.includes(monument.id) ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>In Trip</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Trip</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Expand / Collapse all destinations button */}
            {!hasActiveFilters && filteredAndSorted.length > INITIAL_VISIBLE_COUNT && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#0E1A2B] bg-[#0E1A2B] px-8 text-[12px] font-semibold tracking-[0.1em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#9F4A32] hover:border-[#9F4A32] cursor-pointer"
                >
                  {hasMore
                    ? `Explore All ${filteredAndSorted.length} Destinations`
                    : `Show Featured ${INITIAL_VISIBLE_COUNT} Only`}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-12 border border-[#D6CEBE] bg-[#F8F4EC] px-6 py-16 text-center">
            <h3 className="font-serif text-[1.85rem] font-medium text-[#0E1A2B]">
              No matching heritage sites found
            </h3>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#5E6572]">
              No destinations matched your current combination of search terms and filters. Adjust
              your region, state, category, or period selection—or reset to view all{' '}
              {monuments.length} destinations.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 bg-[#0E1A2B] px-6 text-[12px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#9F4A32] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Search &amp; Filters</span>
            </button>
          </div>
        )}

        <p className="mt-10 text-center text-[12px] text-[#5E6572]">
          All 42 destinations feature verified real photographs sourced from Wikimedia Commons ·
          Click any destination for its complete historical dossier
        </p>
      </div>
    </section>
  );
};
