import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Compass,
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { Monument } from '../data/heritageData';
import { MonumentMedia } from './MonumentPlate';
import { useReveal } from '../hooks/useReveal';

interface NearbyHeritageSectionProps {
  monuments: Monument[];
  onSelectMonument: (monument: Monument) => void;
  tripIds: string[];
  onToggleTrip: (id: string) => void;
}

interface Coordinates {
  lat: number;
  lng: number;
}

interface MonumentWithGeo {
  monument: Monument;
  coords: Coordinates | null;
  distanceKm: number | null;
}

type GeoStatus = 'idle' | 'loading' | 'active' | 'denied' | 'unavailable' | 'timeout' | 'unsupported';

const DISTANCE_FILTERS: { label: string; maxKm: number | null }[] = [
  { label: 'All Distances', maxKm: null },
  { label: 'Within 100 km', maxKm: 100 },
  { label: 'Within 300 km', maxKm: 300 },
  { label: 'Within 600 km', maxKm: 600 },
  { label: 'Within 1,000 km', maxKm: 1000 },
];

const QUICK_SEARCHES = [
  'Agra',
  'Delhi',
  'Jaipur',
  'Chhatrapati Sambhajinagar',
  'Madurai',
  'Rajasthan',
  'Maharashtra',
  'Karnataka',
];

function parseCoordinates(coord: string): Coordinates | null {
  const match = coord.match(/([0-9.]+)\s*°\s*([NS]),\s*([0-9.]+)\s*°\s*([EW])/i);
  if (!match) return null;
  const lat = parseFloat(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1);
  const lng = parseFloat(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}

/** Great-circle Haversine distance in kilometres between two verified WGS84 points. */
function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(h)));
}

function formatDistance(km: number): string {
  if (km < 1) return '< 1 km away';
  if (km < 100) return `${km.toFixed(1)} km away`;
  return `${Math.round(km).toLocaleString()} km away`;
}

function buildGoogleMapsDirectionsUrl(
  monument: Monument,
  coords: Coordinates | null,
  origin: Coordinates | null
): string {
  const destination = coords
    ? `${coords.lat},${coords.lng}`
    : `${monument.name}, ${monument.location}, ${monument.state}, India`;
  const params = new URLSearchParams({
    api: '1',
    destination,
  });
  if (origin) {
    params.set('origin', `${origin.lat},${origin.lng}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export const NearbyHeritageSection: React.FC<NearbyHeritageSectionProps> = ({
  monuments,
  onSelectMonument,
  tripIds,
  onToggleTrip,
}) => {
  const [query, setQuery] = useState('');
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>('idle');
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null>(null);
  const [showAllResults, setShowAllResults] = useState(false);
  const { ref, visible } = useReveal<HTMLElement>(0.05);

  const tripIdSet = useMemo(() => new Set(tripIds), [tripIds]);

  const parsedMonuments = useMemo<MonumentWithGeo[]>(() => {
    return monuments.map((monument) => {
      const coords = parseCoordinates(monument.coordinates);
      const distanceKm = userCoords && coords ? haversineKm(userCoords, coords) : null;
      return { monument, coords, distanceKm };
    });
  }, [monuments, userCoords]);

  const filteredResults = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    const matches = parsedMonuments.filter(({ monument, distanceKm }) => {
      if (maxDistanceKm !== null && userCoords) {
        if (distanceKm === null || distanceKm > maxDistanceKm) return false;
      }
      if (tokens.length === 0) return true;
      const haystack = [
        monument.location,
        monument.state,
        monument.region,
        monument.name,
        monument.style,
        ...monument.explorerCategories,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });

    if (userCoords) {
      return [...matches].sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    return matches;
  }, [parsedMonuments, query, maxDistanceKm, userCoords]);

  const displayedResults = useMemo(() => {
    if (showAllResults || query.trim().length > 0 || userCoords !== null) {
      return filteredResults;
    }
    return filteredResults.slice(0, 8);
  }, [filteredResults, showAllResults, query, userCoords]);

  const handleRequestLocation = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGeoStatus('unsupported');
      setGeoMessage(
        'Your browser does not support location services. Please search by Indian city, district, or state instead.'
      );
      return;
    }

    setGeoStatus('loading');
    setGeoMessage('Requesting your location permission…');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserCoords(coords);
        setGeoStatus('active');
        setMaxDistanceKm(null);
        setGeoMessage(
          `Location active (${coords.lat.toFixed(2)}° N, ${coords.lng.toFixed(
            2
          )}° E). Monuments are now sorted nearest-first by straight-line distance.`
        );
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setGeoStatus('denied');
          setGeoMessage(
            'Location permission was denied. No problem—search by any Indian city, district, or state below to find monuments.'
          );
        } else if (error.code === error.TIMEOUT) {
          setGeoStatus('timeout');
          setGeoMessage(
            'Location request timed out. Try again or search by city, district, or state below.'
          );
        } else {
          setGeoStatus('unavailable');
          setGeoMessage(
            'Unable to determine your location right now. You can still search all 42 monuments by city, district, or state.'
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  };

  const handleClearLocation = () => {
    setUserCoords(null);
    setMaxDistanceKm(null);
    setGeoStatus('idle');
    setGeoMessage(null);
  };

  const handleResetFilters = () => {
    setQuery('');
    setMaxDistanceKm(null);
  };

  const hasActiveSearch = query.trim().length > 0 || maxDistanceKm !== null;

  return (
    <section
      id="nearby"
      ref={ref}
      className="border-b border-[#D6CEBE] bg-[#EFE9DD] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div
          className={`flex flex-col gap-6 border-b border-[#D6CEBE] pb-8 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              Location &amp; Route Discovery
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Nearby Heritage Finder
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#5E6572]">
              Search by Indian city, district, or state—or optionally share your location with
              explicit permission to sort all 42 verified monuments nearest to you with direct
              Google Maps directions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRequestLocation}
              disabled={geoStatus === 'loading'}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#0E1A2B] bg-[#0E1A2B] px-5 text-[12px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#16263E] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A2B]"
            >
              {geoStatus === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DFC389]" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5 text-[#DFC389]" aria-hidden="true" />
              )}
              <span>
                {geoStatus === 'loading'
                  ? 'Locating…'
                  : userCoords
                    ? 'Update My Location'
                    : 'Use My Location'}
              </span>
            </button>

            {userCoords && (
              <button
                type="button"
                onClick={handleClearLocation}
                className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#9F4A32]/45 bg-transparent px-4 text-[12px] font-semibold tracking-[0.08em] text-[#9F4A32] uppercase transition-colors hover:bg-[#9F4A32] hover:text-[#F8F4EC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Location</span>
              </button>
            )}
          </div>
        </div>

        {/* Search + Optional Distance Controls */}
        <div
          className={`mt-8 border border-[#D6CEBE] bg-[#F8F4EC] p-5 sm:p-6 reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <label htmlFor="nearby-search-input" className="sr-only">
                Search heritage monuments by Indian city, district, or state
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6572]"
              />
              <input
                id="nearby-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by city, district, state, or monument (e.g. Agra, Madurai, Maharashtra)…"
                className="h-12 w-full border border-[#D6CEBE] bg-[#FDFBF7] pl-10 pr-10 text-[14px] text-[#1D222B] placeholder:text-[#5E6572]/75 focus:border-[#0E1A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88E44]/40"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear nearby heritage search"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#5E6572] hover:text-[#0E1A2B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 lg:justify-end">
              <p className="text-[12.5px] font-medium text-[#5E6572] tabular-nums whitespace-nowrap">
                <span className="font-semibold text-[#0E1A2B]">{filteredResults.length}</span>{' '}
                {filteredResults.length === 1 ? 'destination' : 'destinations'} found
              </p>

              {hasActiveSearch && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-[38px] items-center gap-1 border border-[#0E1A2B] px-3.5 text-[11px] font-semibold tracking-[0.08em] text-[#0E1A2B] uppercase hover:bg-[#0E1A2B] hover:text-[#F8F4EC] whitespace-nowrap cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick city / district / state buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-[#5E6572] uppercase mr-1">
              Popular:
            </span>
            {QUICK_SEARCHES.map((place) => {
              const active = query.trim().toLowerCase() === place.toLowerCase();
              return (
                <button
                  key={place}
                  type="button"
                  onClick={() => setQuery(active ? '' : place)}
                  className={`border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#DFC389]'
                      : 'border-[#D6CEBE] bg-[#EFE9DD] text-[#1D222B] hover:border-[#B88E44]'
                  }`}
                >
                  {place}
                </button>
              );
            })}
          </div>

          {/* Geolocation status feedback strip */}
          {geoMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 flex flex-wrap items-start gap-2.5 border px-4 py-3 text-[13px] ${
                geoStatus === 'active'
                  ? 'border-[#B88E44]/60 bg-[#0E1A2B] text-[#F8F4EC]'
                  : geoStatus === 'loading'
                    ? 'border-[#D6CEBE] bg-[#EFE9DD] text-[#0E1A2B]'
                    : 'border-[#9F4A32]/40 bg-[#9F4A32]/10 text-[#823925]'
              }`}
            >
              {geoStatus === 'active' ? (
                <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-[#DFC389]" aria-hidden="true" />
              ) : geoStatus === 'loading' ? (
                <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#9F4A32]" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9F4A32]" aria-hidden="true" />
              )}
              <span className="leading-relaxed">{geoMessage}</span>
            </div>
          )}

          {/* Distance radius filter chips (only when user location is active) */}
          {userCoords && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DFD6C5] pt-4">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#5E6572] uppercase mr-1">
                Distance:
              </span>
              {DISTANCE_FILTERS.map((opt) => {
                const active = maxDistanceKm === opt.maxKm;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setMaxDistanceKm(opt.maxKm)}
                    className={`border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#9F4A32] bg-[#9F4A32] text-[#F8F4EC]'
                        : 'border-[#D6CEBE] bg-[#FDFBF7] text-[#1D222B] hover:border-[#B88E44]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
              <span className="ml-auto text-[11px] italic text-[#5E6572]">
                Straight-line estimates from verified coordinates
              </span>
            </div>
          )}
        </div>

        {/* Results Grid OR Empty State */}
        {displayedResults.length > 0 ? (
          <>
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-4">
              {displayedResults.map(({ monument, coords, distanceKm }) => {
                const inTrip = tripIdSet.has(monument.id);
                const directionsUrl = buildGoogleMapsDirectionsUrl(
                  monument,
                  coords,
                  userCoords
                );

                return (
                  <article
                    key={monument.id}
                    className="group flex h-full flex-col border border-[#D6CEBE] bg-[#F8F4EC] transition-colors duration-200 hover:border-[#B88E44]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectMonument(monument)}
                      aria-label={`View details for ${monument.name}`}
                      className="relative block w-full overflow-hidden border-b border-[#D6CEBE] bg-[#0E1A2B] text-left cursor-pointer"
                    >
                      <MonumentMedia
                        visualType={monument.visualType}
                        image={monument.image}
                        fallbackUrl={monument.imageSourceUrl}
                        alt={monument.imageAlt}
                        title={monument.name}
                        aspectClass="aspect-[4/3]"
                        objectPositionClass={monument.imagePosition ?? 'object-center'}
                      />
                      {distanceKm !== null && (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 border border-[#C9A45C]/70 bg-[#0A1422]/90 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.06em] text-[#DFC389] tabular-nums">
                          <Navigation className="h-2.5 w-2.5" aria-hidden="true" />
                          {formatDistance(distanceKm)}
                        </span>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9F4A32]">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {monument.location}, {monument.state}
                        </span>
                      </p>

                      <h3 className="mt-2 font-serif text-[1.48rem] font-medium leading-[1.15] text-[#0E1A2B] transition-colors group-hover:text-[#9F4A32]">
                        {monument.name}
                      </h3>

                      <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-[#3E4552]">
                        {monument.summary}
                      </p>

                      <div className="mt-5 space-y-2 border-t border-[#DFD6C5] pt-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectMonument(monument)}
                            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 border border-[#0E1A2B] bg-[#0E1A2B] px-3 text-[11px] font-semibold tracking-[0.07em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#16263E] cursor-pointer"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleTrip(monument.id)}
                            aria-pressed={inTrip}
                            aria-label={
                              inTrip
                                ? `Remove ${monument.name} from trip planner`
                                : `Add ${monument.name} to trip planner`
                            }
                            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 border px-3 text-[11px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                              inTrip
                                ? 'border-[#B88E44] bg-[#B88E44] text-[#0A1422] hover:bg-[#9F4A32] hover:border-[#9F4A32] hover:text-[#F8F4EC]'
                                : 'border-[#B88E44] bg-transparent text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-[#F8F4EC] hover:border-[#0E1A2B]'
                            }`}
                          >
                            {inTrip ? (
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
                        </div>

                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 border border-[#D6CEBE] bg-[#EFE9DD] px-3 text-[11px] font-semibold tracking-[0.06em] text-[#0E1A2B] uppercase transition-colors hover:border-[#9F4A32] hover:text-[#9F4A32]"
                        >
                          <Navigation className="h-3 w-3" aria-hidden="true" />
                          <span>Google Maps Directions</span>
                          <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {!userCoords && query.trim().length === 0 && filteredResults.length > 8 && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllResults((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#0E1A2B] bg-transparent px-7 text-[12px] font-semibold tracking-[0.1em] text-[#0E1A2B] uppercase transition-colors hover:bg-[#0E1A2B] hover:text-[#F8F4EC] cursor-pointer"
                >
                  <span>
                    {showAllResults
                      ? 'Show Fewer Destinations'
                      : `Browse All ${filteredResults.length} Destinations`}
                  </span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-10 border border-dashed border-[#B88E44]/60 bg-[#F8F4EC] p-10 text-center sm:p-14">
            <Compass className="mx-auto h-7 w-7 text-[#9F4A32]" aria-hidden="true" />
            <h3 className="mt-3 font-serif text-[1.9rem] font-medium text-[#0E1A2B]">
              No matching heritage destinations found
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-[14px] leading-relaxed text-[#5E6572]">
              {maxDistanceKm !== null && userCoords
                ? `No catalogued monuments lie within ${maxDistanceKm.toLocaleString()} km of your current location${
                    query.trim() ? ` matching “${query.trim()}”` : ''
                  }. Try expanding the distance range or searching another Indian city or state.`
                : `We could not find any monuments matching “${query.trim()}” across our 42-monument archive. Try searching a major Indian city, district, or state such as Agra, Jaipur, Madurai, or Maharashtra.`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#0E1A2B] bg-[#0E1A2B] px-5 text-[11.5px] font-semibold tracking-[0.08em] text-[#F8F4EC] uppercase hover:bg-[#16263E] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Search</span>
              </button>
              {maxDistanceKm !== null && (
                <button
                  type="button"
                  onClick={() => setMaxDistanceKm(null)}
                  className="inline-flex min-h-[40px] items-center border border-[#B88E44] px-5 text-[11.5px] font-semibold tracking-[0.08em] text-[#0E1A2B] uppercase hover:bg-[#B88E44] hover:text-[#0A1422] cursor-pointer"
                >
                  Show All Distances
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
