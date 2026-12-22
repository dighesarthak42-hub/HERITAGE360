import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  MapPin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { Monument } from '../data/heritageData';
import {
  INDIA_MAP_PROJECTION,
  INDIA_REGION_SHAPES,
  projectGeoPoint,
} from '../data/indiaMapPaths';
import { INDIA_STATES_META } from '../data/indiaStatesMeta';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface IndiaHeritageMapSectionProps {
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
  tripIds: string[];
  onToggleTrip: (id: string) => void;
}

interface ParsedMonumentPoint {
  monument: Monument;
  x: number;
  y: number;
}

function parseCoordinates(coord: string): [number, number] | null {
  const match = coord.match(/([0-9.]+)\s*°\s*([NS]),\s*([0-9.]+)\s*°\s*([EW])/i);
  if (!match) return null;
  const lat = parseFloat(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1);
  const lng = parseFloat(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return [lat, lng];
}

export const IndiaHeritageMapSection: React.FC<IndiaHeritageMapSectionProps> = ({
  monuments,
  onSelectMonument,
  tripIds,
  onToggleTrip,
}) => {
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [hoveredMonument, setHoveredMonument] = useState<ParsedMonumentPoint | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState<'with-monuments' | 'all'>('with-monuments');
  const [showMarkers, setShowMarkers] = useState(true);
  const { ref, visible } = useReveal<HTMLElement>(0.05);

  const tripIdSet = useMemo(() => new Set(tripIds), [tripIds]);

  const monumentsByState = useMemo(() => {
    const map = new Map<string, Monument[]>();
    for (const m of monuments) {
      const list = map.get(m.state) ?? [];
      list.push(m);
      map.set(m.state, list);
    }
    return map;
  }, [monuments]);

  const monumentPoints = useMemo<ParsedMonumentPoint[]>(() => {
    const pts: ParsedMonumentPoint[] = [];
    for (const m of monuments) {
      const coords = parseCoordinates(m.coordinates);
      if (!coords) continue;
      const [x, y] = projectGeoPoint(coords[0], coords[1]);
      pts.push({ monument: m, x, y });
    }
    return pts;
  }, [monuments]);

  const regionsWithCounts = useMemo(() => {
    return INDIA_REGION_SHAPES.map((shape) => {
      const meta = INDIA_STATES_META[shape.name];
      const stateMonuments = monumentsByState.get(shape.name) ?? [];
      return {
        ...shape,
        meta,
        count: stateMonuments.length,
        monuments: stateMonuments,
      };
    });
  }, [monumentsByState]);

  const statesWithMonumentsCount = useMemo(
    () => regionsWithCounts.filter((r) => r.count > 0).length,
    [regionsWithCounts]
  );

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      q.length > 0
        ? regionsWithCounts.filter((r) => {
            const hay = `${r.name} ${r.meta?.capital ?? ''} ${r.meta?.region ?? ''} ${
              r.meta?.type ?? ''
            }`.toLowerCase();
            return hay.includes(q);
          })
        : listFilter === 'with-monuments'
          ? regionsWithCounts.filter((r) => r.count > 0)
          : regionsWithCounts;

    return [...base].sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  }, [regionsWithCounts, searchQuery, listFilter]);

  const activeRegion = useMemo(
    () =>
      selectedState
        ? regionsWithCounts.find((r) => r.name === selectedState) ?? null
        : null,
    [regionsWithCounts, selectedState]
  );

  const hoveredRegion = useMemo(
    () =>
      hoveredState
        ? regionsWithCounts.find((r) => r.name === hoveredState) ?? null
        : null,
    [regionsWithCounts, hoveredState]
  );

  const handleSelectRegion = (name: string) => {
    setSelectedState((prev) => (prev === name ? null : name));
    setHoveredMonument(null);
  };

  const handleClearSelection = () => {
    setSelectedState(null);
    setSearchQuery('');
    setHoveredMonument(null);
  };

  const getRegionFill = (name: string, count: number) => {
    if (selectedState === name) return '#C9A45C';
    if (hoveredState === name) return '#DFC389';
    if (count >= 4) return '#2F507A';
    if (count >= 2) return '#254166';
    if (count === 1) return '#1E3554';
    return '#15253B';
  };

  const getRegionStroke = (name: string, count: number) => {
    if (selectedState === name) return '#F8F4EC';
    if (hoveredState === name) return '#F8F4EC';
    if (count > 0) return 'rgba(223, 195, 137, 0.52)';
    return 'rgba(201, 164, 92, 0.28)';
  };

  const tinyMarkers = useMemo(
    () => regionsWithCounts.filter((r) => r.isTiny),
    [regionsWithCounts]
  );

  return (
    <section
      id="heritage-map"
      ref={ref}
      className="bg-[#0E1A2B] py-24 text-[#F8F4EC] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div
          className={`flex flex-col gap-6 border-b border-[#C9A45C]/25 pb-8 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#DFC389] uppercase">
              Interactive Cartographic Atlas
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,3.8vw,3.3rem)] font-medium leading-[1.08] text-[#F8F4EC]">
              India Heritage Map
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#F8F4EC]/75">
              Explore all 28 Indian states and 8 Union Territories. Select any region or monument
              marker to discover regional heritage, inspect real monument dossiers, and add stops
              directly to your Smart Heritage Travel Planner.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowMarkers((prev) => !prev)}
              aria-pressed={showMarkers}
              className={`inline-flex min-h-[40px] items-center gap-2 border px-4 text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                showMarkers
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFC389] hover:bg-[#C9A45C]/25'
                  : 'border-[#C9A45C]/30 bg-transparent text-[#F8F4EC]/75 hover:border-[#C9A45C] hover:text-[#F8F4EC]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showMarkers ? 'Markers Visible' : 'Show Markers'}</span>
            </button>

            {(selectedState || searchQuery.trim().length > 0) && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFC389]/60 bg-[#9F4A32] px-4 text-[11px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#B55B41] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Selection</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Split Layout: Map Left, Interactive Explorer / State Details Right */}
        <div
          className={`mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* Left: Interactive SVG Map Plate */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-[#C9A45C]/30 bg-[#0A1422] p-3 sm:p-5">
              {/* Top floating hover readout */}
              <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[260px] border border-[#C9A45C]/35 bg-[#0A1422]/92 px-3.5 py-2 backdrop-blur-sm">
                {hoveredMonument ? (
                  <>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
                      {hoveredMonument.monument.state}
                    </p>
                    <p className="font-serif text-[1.15rem] font-medium leading-tight text-[#F8F4EC]">
                      {hoveredMonument.monument.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F8F4EC]/70">
                      Click marker to open dossier
                    </p>
                  </>
                ) : hoveredRegion ? (
                  <>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
                      {hoveredRegion.meta?.type ?? 'Region'}
                    </p>
                    <p className="font-serif text-[1.15rem] font-medium leading-tight text-[#F8F4EC]">
                      {hoveredRegion.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F8F4EC]/70 tabular-nums">
                      {hoveredRegion.count}{' '}
                      {hoveredRegion.count === 1 ? 'catalogued monument' : 'catalogued monuments'}
                    </p>
                  </>
                ) : activeRegion ? (
                  <>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
                      Selected {activeRegion.meta?.type ?? 'Region'}
                    </p>
                    <p className="font-serif text-[1.15rem] font-medium leading-tight text-[#F8F4EC]">
                      {activeRegion.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F8F4EC]/70 tabular-nums">
                      {activeRegion.count}{' '}
                      {activeRegion.count === 1 ? 'monument in archive' : 'monuments in archive'}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase">
                      Bharat · 28 States &amp; 8 UTs
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#F8F4EC]/75">
                      Hover or click any state or terracotta marker
                    </p>
                  </>
                )}
              </div>

              <svg
                viewBox={`0 0 ${INDIA_MAP_PROJECTION.width} ${INDIA_MAP_PROJECTION.height}`}
                role="img"
                aria-label="Interactive geographical map of India displaying all 28 states, 8 Union Territories, and 42 documented heritage monuments"
                className="mx-auto block h-auto w-full max-w-[660px] select-none"
              >
                {/* Subtle cartographic graticule lines */}
                <g aria-hidden="true" stroke="#C9A45C" strokeOpacity="0.08" strokeWidth="1">
                  <line x1="0" y1="210" x2="760" y2="210" />
                  <line x1="0" y1="420" x2="760" y2="420" />
                  <line x1="0" y1="630" x2="760" y2="630" />
                  <line x1="190" y1="0" x2="190" y2="840" />
                  <line x1="380" y1="0" x2="380" y2="840" />
                  <line x1="570" y1="0" x2="570" y2="840" />
                </g>

                {/* All 28 States & 8 Union Territories */}
                <g>
                  {regionsWithCounts.map((region) => {
                    const isSelected = selectedState === region.name;
                    return (
                      <path
                        key={region.code}
                        d={region.path}
                        fill={getRegionFill(region.name, region.count)}
                        stroke={getRegionStroke(region.name, region.count)}
                        strokeWidth={isSelected ? 1.8 : 0.9}
                        strokeLinejoin="round"
                        role="button"
                        tabIndex={0}
                        aria-label={`${region.name} (${region.count} ${
                          region.count === 1 ? 'monument' : 'monuments'
                        })`}
                        aria-pressed={isSelected}
                        onMouseEnter={() => {
                          setHoveredState(region.name);
                          setHoveredMonument(null);
                        }}
                        onMouseLeave={() => setHoveredState(null)}
                        onFocus={() => setHoveredState(region.name)}
                        onBlur={() => setHoveredState(null)}
                        onClick={() => handleSelectRegion(region.name)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectRegion(region.name);
                          }
                        }}
                        className="cursor-pointer transition-[fill,stroke] duration-200 focus:outline-none"
                      />
                    );
                  })}
                </g>

                {/* Clickable indicator dots for tiny Union Territories so they stay effortless to tap */}
                <g aria-label="Union Territory markers">
                  {tinyMarkers.map((ut) => {
                    const isSelected = selectedState === ut.name;
                    const isHovered = hoveredState === ut.name;
                    return (
                      <g
                        key={`ut-dot-${ut.code}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Select Union Territory ${ut.name}`}
                        onMouseEnter={() => {
                          setHoveredState(ut.name);
                          setHoveredMonument(null);
                        }}
                        onMouseLeave={() => setHoveredState(null)}
                        onClick={() => handleSelectRegion(ut.name)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectRegion(ut.name);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle
                          cx={ut.center[0]}
                          cy={ut.center[1]}
                          r={isSelected || isHovered ? 11 : 9}
                          fill="transparent"
                        />
                        <circle
                          cx={ut.center[0]}
                          cy={ut.center[1]}
                          r={isSelected || isHovered ? 5.2 : 3.8}
                          fill={isSelected ? '#C9A45C' : ut.count > 0 ? '#DFC389' : '#223552'}
                          stroke="#F8F4EC"
                          strokeWidth="1.2"
                          className="transition-all duration-200"
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Exact WGS84 Monument Markers */}
                {showMarkers && (
                  <g aria-label="Monument location markers">
                    {monumentPoints.map((pt) => {
                      const inSelectedState =
                        selectedState !== null && pt.monument.state === selectedState;
                      const isHovered = hoveredMonument?.monument.id === pt.monument.id;
                      const isDimmed = selectedState !== null && !inSelectedState && !isHovered;
                      const radius = isHovered ? 7.2 : inSelectedState ? 6 : 4.2;

                      return (
                        <g
                          key={pt.monument.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Open ${pt.monument.name} (${pt.monument.state})`}
                          onMouseEnter={() => {
                            setHoveredMonument(pt);
                            setHoveredState(pt.monument.state);
                          }}
                          onMouseLeave={() => {
                            setHoveredMonument(null);
                            setHoveredState(null);
                          }}
                          onFocus={() => {
                            setHoveredMonument(pt);
                            setHoveredState(pt.monument.state);
                          }}
                          onBlur={() => {
                            setHoveredMonument(null);
                            setHoveredState(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedState(pt.monument.state);
                            onSelectMonument(pt.monument);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedState(pt.monument.state);
                              onSelectMonument(pt.monument);
                            }
                          }}
                          className="cursor-pointer focus:outline-none"
                          style={{ opacity: isDimmed ? 0.38 : 1 }}
                        >
                          {(inSelectedState || isHovered) && (
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={radius + 4}
                              fill="rgba(223, 195, 137, 0.28)"
                            />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={radius}
                            fill={inSelectedState || isHovered ? '#B55B41' : '#9F4A32'}
                            stroke="#F8F4EC"
                            strokeWidth={inSelectedState || isHovered ? 1.7 : 1.1}
                            className="transition-all duration-200"
                          />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Subtle Compass Rose in Arabian Sea */}
                <g
                  aria-hidden="true"
                  transform="translate(76, 650)"
                  stroke="#C9A45C"
                  strokeOpacity="0.45"
                  fill="none"
                >
                  <circle cx="0" cy="0" r="24" strokeWidth="0.9" />
                  <circle cx="0" cy="0" r="19" strokeWidth="0.5" strokeDasharray="2 3" />
                  <line x1="0" y1="-29" x2="0" y2="29" strokeWidth="0.9" />
                  <line x1="-29" y1="0" x2="29" y2="0" strokeWidth="0.9" />
                  <polygon points="0,-18 3,-4 -3,-4" fill="#C9A45C" fillOpacity="0.65" />
                  <text
                    x="0"
                    y="-34"
                    textAnchor="middle"
                    fill="#DFC389"
                    fillOpacity="0.7"
                    stroke="none"
                    fontSize="10"
                    letterSpacing="2"
                  >
                    N
                  </text>
                </g>
              </svg>

              {/* Compact Cartographic Legend */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#C9A45C]/20 pt-3.5 text-[11px] text-[#F8F4EC]/75">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 border border-[#F8F4EC] bg-[#C9A45C]" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 border border-[#DFC389]/60 bg-[#254166]" />
                    Has Monuments
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 border border-[#C9A45C]/30 bg-[#15253B]" />
                    Other State / UT
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#F8F4EC] bg-[#9F4A32]" />
                    Monument Marker
                  </span>
                </div>
                <span className="text-[10.5px] tracking-[0.06em] text-[#DFC389]/80 tabular-nums">
                  {statesWithMonumentsCount} of 36 regions populated
                </span>
              </div>
            </div>
          </div>

          {/* Right: State Search Box + Details Panel or State Directory */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Search Box */}
            <div className="border border-[#C9A45C]/25 bg-[#16263E] p-5">
              <label
                htmlFor="heritage-map-search"
                className="block text-[11px] font-semibold tracking-[0.16em] text-[#DFC389] uppercase"
              >
                Find a State or Union Territory
              </label>
              <div className="relative mt-2.5">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DFC389]/70"
                />
                <input
                  id="heritage-map-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search state, UT, capital, or region…"
                  className="h-11 w-full border border-[#C9A45C]/35 bg-[#0A1422] pl-9 pr-9 text-[13.5px] text-[#F8F4EC] placeholder:text-[#F8F4EC]/45 focus:border-[#DFC389] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]/40"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear state search"
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F8F4EC]/65 hover:text-[#DFC389] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Instant search suggestion strip when typing */}
              {searchQuery.trim().length > 0 && (
                <div className="mt-3 max-h-56 divide-y divide-[#C9A45C]/15 overflow-y-auto border border-[#C9A45C]/25 bg-[#0A1422]">
                  {filteredDirectory.length > 0 ? (
                    filteredDirectory.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        onClick={() => {
                          setSelectedState(r.name);
                          setSearchQuery('');
                        }}
                        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          selectedState === r.name
                            ? 'bg-[#C9A45C]/20 text-[#DFC389]'
                            : 'hover:bg-[#16263E] text-[#F8F4EC]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-medium">{r.name}</p>
                          <p className="truncate text-[11px] text-[#F8F4EC]/55">
                            {r.meta?.type} · {r.meta?.capital}
                          </p>
                        </div>
                        <span className="shrink-0 border border-[#C9A45C]/35 px-2 py-0.5 text-[11px] font-semibold text-[#DFC389] tabular-nums">
                          {r.count}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-4 py-4 text-[13px] text-[#F8F4EC]/65">
                      No state or Union Territory matches “{searchQuery}”.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Active State Details OR State-wise Index */}
            {activeRegion ? (
              <div
                key={activeRegion.name}
                className="modal-panel border border-[#C9A45C]/40 bg-[#F8F4EC] text-[#1D222B]"
              >
                {/* Header */}
                <div className="border-b border-[#D6CEBE] bg-[#EFE9DD] p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#9F4A32] uppercase">
                        {activeRegion.meta?.type ?? 'Region'}
                        <span aria-hidden="true" className="mx-1.5 text-[#B88E44]">
                          ·
                        </span>
                        {activeRegion.meta?.region}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[2rem] font-medium leading-[1.08] text-[#0E1A2B]">
                        {activeRegion.name}
                      </h3>
                      {activeRegion.meta?.capital && (
                        <p className="mt-1 text-[12px] text-[#5E6572]">
                          Capital: {activeRegion.meta.capital}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 border border-[#B88E44] bg-[#0E1A2B] px-3 py-2 text-center">
                      <p className="font-serif text-[1.5rem] font-medium leading-none text-[#DFC389] tabular-nums">
                        {activeRegion.count}
                      </p>
                      <p className="mt-0.5 text-[9.5px] tracking-[0.12em] text-[#F8F4EC]/75 uppercase">
                        {activeRegion.count === 1 ? 'Site' : 'Sites'}
                      </p>
                    </div>
                  </div>

                  {activeRegion.meta && (
                    <>
                      <p className="mt-4 text-[13.5px] leading-relaxed text-[#1D222B]">
                        {activeRegion.meta.intro}
                      </p>
                      <div className="mt-3 border-l-2 border-[#B88E44] pl-3">
                        <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#9F4A32] uppercase">
                          Historical Significance
                        </p>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#3E4552]">
                          {activeRegion.meta.significance}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Monuments in Selected State */}
                <div className="max-h-[520px] overflow-y-auto p-5">
                  {activeRegion.monuments.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5E6572] uppercase">
                        Documented Monuments in {activeRegion.name} ({activeRegion.count})
                      </p>
                      {activeRegion.monuments.map((monument) => {
                        const inTrip = tripIdSet.has(monument.id);
                        return (
                          <article
                            key={monument.id}
                            className="group overflow-hidden border border-[#D6CEBE] bg-[#FDFBF7] transition-colors hover:border-[#B88E44]"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-12">
                              <button
                                type="button"
                                onClick={() => onSelectMonument(monument)}
                                aria-label={`Inspect ${monument.name}`}
                                className="block overflow-hidden bg-[#0E1A2B] sm:col-span-5 cursor-pointer"
                              >
                                <MonumentMedia
                                  visualType={monument.visualType}
                                  image={monument.image}
                                  fallbackUrl={monument.imageSourceUrl}
                                  alt={monument.imageAlt}
                                  title={monument.name}
                                  aspectClass="aspect-[4/3] sm:h-full"
                                  objectPositionClass={monument.imagePosition ?? 'object-center'}
                                />
                              </button>

                              <div className="flex flex-col justify-between p-4 sm:col-span-7">
                                <div>
                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#9F4A32] uppercase">
                                    <span>{monument.explorerCategories.join(' · ')}</span>
                                  </div>
                                  <h4 className="mt-1 font-serif text-[1.4rem] font-medium leading-tight text-[#0E1A2B]">
                                    {monument.name}
                                  </h4>
                                  <p className="mt-0.5 text-[11.5px] text-[#5E6572]">
                                    {monument.location} ·{' '}
                                    <span className="tabular-nums">{monument.period}</span>
                                  </p>
                                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#3E4552]">
                                    {monument.summary}
                                  </p>
                                </div>

                                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onSelectMonument(monument)}
                                    className="inline-flex min-h-[34px] items-center gap-1 border border-[#0E1A2B] bg-[#0E1A2B] px-3 text-[10.5px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#16263E] cursor-pointer"
                                  >
                                    <span>View Details</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onToggleTrip(monument.id)}
                                    aria-pressed={inTrip}
                                    className={`inline-flex min-h-[34px] items-center gap-1 border px-3 text-[10.5px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                                      inTrip
                                        ? 'border-[#B88E44] bg-[#B88E44] text-[#0A1422] hover:bg-[#9F4A32] hover:border-[#9F4A32] hover:text-[#F8F4EC]'
                                        : 'border-[#B88E44] bg-transparent text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] hover:border-[#0E1A2B]'
                                    }`}
                                  >
                                    {inTrip ? (
                                      <>
                                        <Check className="h-3 w-3" aria-hidden="true" />
                                        <span>In Trip</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="h-3 w-3" aria-hidden="true" />
                                        <span>Add to Trip</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="border border-dashed border-[#D6CEBE] bg-[#EFE9DD] p-6 text-center">
                      <Compass
                        className="mx-auto h-6 w-6 text-[#B88E44]"
                        aria-hidden="true"
                      />
                      <p className="mt-2 font-serif text-[1.35rem] font-medium text-[#0E1A2B]">
                        No catalogued monuments yet
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5E6572]">
                        {activeRegion.name} currently has 0 entries in our 42-monument archive.
                        Explore neighboring states on the map to discover documented destinations.
                      </p>
                    </div>
                  )}
                </div>

                {/* Panel Footer */}
                <div className="flex items-center justify-between border-t border-[#D6CEBE] bg-[#EFE9DD] px-5 py-3">
                  <span className="text-[11px] text-[#5E6572]">
                    {activeRegion.count === 0
                      ? '0 sites in database'
                      : `Showing all ${activeRegion.count} ${
                          activeRegion.count === 1 ? 'site' : 'sites'
                        }`}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.08em] text-[#9F4A32] uppercase hover:text-[#0E1A2B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear Selection</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Atlas Summary + State-wise Monument Count Directory */
              <div className="border border-[#C9A45C]/25 bg-[#16263E]">
                {/* Quick Metrics */}
                <div className="grid grid-cols-3 divide-x divide-[#C9A45C]/20 border-b border-[#C9A45C]/25 bg-[#0A1422] py-4 text-center">
                  <div>
                    <p className="font-serif text-[1.75rem] font-medium leading-none text-[#DFC389] tabular-nums">
                      36
                    </p>
                    <p className="mt-1 text-[10px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                      28 States · 8 UTs
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-[1.75rem] font-medium leading-none text-[#DFC389] tabular-nums">
                      {monuments.length}
                    </p>
                    <p className="mt-1 text-[10px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                      Monuments
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-[1.75rem] font-medium leading-none text-[#DFC389] tabular-nums">
                      {statesWithMonumentsCount}
                    </p>
                    <p className="mt-1 text-[10px] tracking-[0.12em] text-[#F8F4EC]/65 uppercase">
                      Active Regions
                    </p>
                  </div>
                </div>

                {/* Filter tabs */}
                <div className="flex items-center justify-between gap-2 border-b border-[#C9A45C]/20 px-4 py-3">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#DFC389] uppercase">
                    State-Wise Monument Count
                  </p>
                  <div className="inline-flex border border-[#C9A45C]/30 bg-[#0A1422] p-0.5 text-[10.5px]">
                    <button
                      type="button"
                      onClick={() => setListFilter('with-monuments')}
                      className={`px-2.5 py-1 font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                        listFilter === 'with-monuments'
                          ? 'bg-[#B88E44] text-[#0A1422]'
                          : 'text-[#F8F4EC]/75 hover:text-[#DFC389]'
                      }`}
                    >
                      Populated ({statesWithMonumentsCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setListFilter('all')}
                      className={`px-2.5 py-1 font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                        listFilter === 'all'
                          ? 'bg-[#B88E44] text-[#0A1422]'
                          : 'text-[#F8F4EC]/75 hover:text-[#DFC389]'
                      }`}
                    >
                      All (36)
                    </button>
                  </div>
                </div>

                {/* Scrollable real database count list */}
                <div className="max-h-[430px] divide-y divide-[#C9A45C]/15 overflow-y-auto">
                  {filteredDirectory.map((region) => (
                    <button
                      key={region.code}
                      type="button"
                      onClick={() => setSelectedState(region.name)}
                      onMouseEnter={() => setHoveredState(region.name)}
                      onMouseLeave={() => setHoveredState(null)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[#0A1422]/75 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-[#F8F4EC]">
                          {region.name}
                        </p>
                        <p className="truncate text-[11px] text-[#F8F4EC]/55">
                          {region.meta?.type} · {region.meta?.region}
                        </p>
                      </div>
                      <span
                        className={`inline-flex min-w-[30px] shrink-0 items-center justify-center border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                          region.count > 0
                            ? 'border-[#C9A45C]/60 bg-[#C9A45C]/15 text-[#DFC389]'
                            : 'border-white/15 bg-white/5 text-[#F8F4EC]/45'
                        }`}
                      >
                        {region.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
