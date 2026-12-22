import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARCHITECTURAL_STYLES,
  FEATURED_ROTATION_IDS,
  GALLERY_ITEMS,
  MONUMENTS,
  TIMELINE_ERAS,
  type Monument,
} from './data/heritageData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExploreSection } from './components/ExploreSection';
import { FeaturedHeritage } from './components/FeaturedHeritage';
import { MonumentsSection } from './components/MonumentsSection';
import { TimelineSection } from './components/TimelineSection';
import { StylesSection } from './components/StylesSection';
import { GallerySection } from './components/GallerySection';
import { IndiaHeritageMapSection } from './components/IndiaHeritageMapSection';
import { NearbyHeritageSection } from './components/NearbyHeritageSection';
import {
  TravelPlannerSection,
  type TripDuration,
} from './components/TravelPlannerSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { MonumentModal } from './components/MonumentModal';

const OBSERVED_SECTIONS = [
  'explore',
  'monuments',
  'timeline',
  'styles',
  'gallery',
  'heritage-map',
  'nearby',
  'planner',
  'about',
];

const TRIP_STORAGE_KEY = 'heritage360_saved_trip_v1';
const VALID_DURATIONS: TripDuration[] = [1, 2, 3, 5];

interface SavedTripData {
  monumentIds: string[];
  durationDays: TripDuration;
  savedAt: string;
}

function readSavedTrip(): SavedTripData | null {
  try {
    const raw = window.localStorage.getItem(TRIP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedTripData>;
    const validIdSet = new Set(MONUMENTS.map((m) => m.id));
    const monumentIds = Array.isArray(parsed.monumentIds)
      ? Array.from(
          new Set(
            parsed.monumentIds.filter(
              (id): id is string => typeof id === 'string' && validIdSet.has(id)
            )
          )
        )
      : [];
    const durationDays: TripDuration = VALID_DURATIONS.includes(
      parsed.durationDays as TripDuration
    )
      ? (parsed.durationDays as TripDuration)
      : 3;
    const savedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString();
    return { monumentIds, durationDays, savedAt };
  } catch {
    return null;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState('explore');
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);

  const initialSaved = useMemo(() => (typeof window !== 'undefined' ? readSavedTrip() : null), []);
  const [tripIds, setTripIds] = useState<string[]>(() => initialSaved?.monumentIds ?? []);
  const [tripDuration, setTripDuration] = useState<TripDuration>(
    () => initialSaved?.durationDays ?? 3
  );
  const [savedSnapshot, setSavedSnapshot] = useState<SavedTripData | null>(() => initialSaved);
  const [clearedBackup, setClearedBackup] = useState<{
    ids: string[];
    duration: TripDuration;
    saved: SavedTripData | null;
  } | null>(null);
  const [plannerMessage, setPlannerMessage] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  const flashPlannerMessage = useCallback((msg: string, durationMs = 3600) => {
    setPlannerMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setPlannerMessage(null);
      statusTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const hasUnsavedChanges = useMemo(() => {
    if (!savedSnapshot) return tripIds.length > 0;
    if (savedSnapshot.durationDays !== tripDuration) return true;
    if (savedSnapshot.monumentIds.length !== tripIds.length) return true;
    return savedSnapshot.monumentIds.some((id, idx) => id !== tripIds[idx]);
  }, [savedSnapshot, tripDuration, tripIds]);

  const heroMonuments = useMemo(() => MONUMENTS.slice(0, 8), []);
  const rotatingFeatured = useMemo(
    () =>
      FEATURED_ROTATION_IDS.map((id) => MONUMENTS.find((m) => m.id === id)).filter(
        (m): m is Monument => m !== undefined
      ),
    []
  );

  useEffect(() => {
    const sections = OBSERVED_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0 || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleCycleMonument = (direction: -1 | 1) => {
    if (!selectedMonument) return;
    const idx = MONUMENTS.findIndex((m) => m.id === selectedMonument.id);
    if (idx === -1) return;
    const nextIdx = (idx + direction + MONUMENTS.length) % MONUMENTS.length;
    setSelectedMonument(MONUMENTS[nextIdx]);
  };

  const handleToggleTripMonument = useCallback((id: string) => {
    setClearedBackup(null);
    setTripIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleRemoveTripMonument = useCallback((id: string) => {
    setClearedBackup(null);
    setTripIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const handleMoveTripMonument = useCallback((index: number, direction: -1 | 1) => {
    setTripIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }, []);

  const handleReorderTripMonument = useCallback((fromIndex: number, toIndex: number) => {
    setTripIds((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const handleLoadTripPreset = useCallback(
    (ids: string[], days: TripDuration) => {
      const validIdSet = new Set(MONUMENTS.map((m) => m.id));
      const cleanIds = ids.filter((id) => validIdSet.has(id));
      setClearedBackup(null);
      setTripIds(cleanIds);
      setTripDuration(days);
      flashPlannerMessage(`Loaded ${cleanIds.length}-stop starter itinerary for ${days} days.`);
    },
    [flashPlannerMessage]
  );

  const handleSaveTrip = useCallback(() => {
    const payload: SavedTripData = {
      monumentIds: tripIds,
      durationDays: tripDuration,
      savedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(payload));
      setSavedSnapshot(payload);
      setClearedBackup(null);
      flashPlannerMessage(
        tripIds.length === 0
          ? 'Saved empty trip preferences to this browser.'
          : `Saved ${tripIds.length} ${tripIds.length === 1 ? 'destination' : 'destinations'} (${tripDuration}-day plan) to browser storage.`
      );
    } catch {
      flashPlannerMessage('Unable to save trip in browser storage.');
    }
  }, [tripIds, tripDuration, flashPlannerMessage]);

  const handleClearTrip = useCallback(() => {
    setClearedBackup({ ids: tripIds, duration: tripDuration, saved: savedSnapshot });
    setTripIds([]);
    setSavedSnapshot(null);
    try {
      window.localStorage.removeItem(TRIP_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors in restricted environments
    }
    flashPlannerMessage('Trip cleared from your itinerary and saved storage.', 6000);
  }, [tripIds, tripDuration, savedSnapshot, flashPlannerMessage]);

  const handleUndoClear = useCallback(() => {
    if (!clearedBackup) return;
    setTripIds(clearedBackup.ids);
    setTripDuration(clearedBackup.duration);
    if (clearedBackup.saved) {
      setSavedSnapshot(clearedBackup.saved);
      try {
        window.localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(clearedBackup.saved));
      } catch {
        // Ignore storage write errors
      }
    }
    setClearedBackup(null);
    flashPlannerMessage('Restored your previous itinerary.');
  }, [clearedBackup, flashPlannerMessage]);

  const handlePrintItinerary = useCallback(() => {
    if (tripIds.length === 0) {
      flashPlannerMessage('Add at least one destination before printing your itinerary.');
      return;
    }

    const prevTitle = document.title;
    const printTitle = `HERITAGE360 - ${tripDuration}-Day Itinerary`;
    let restored = false;

    const restoreTitle = () => {
      if (restored) return;
      restored = true;
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    document.title = printTitle;
    window.addEventListener('afterprint', restoreTitle, { once: true });

    try {
      window.print();
    } catch {
      restoreTitle();
      flashPlannerMessage('Your browser blocked printing. Please try Ctrl+P / Cmd+P.');
      return;
    }

    // Fallback in case a browser doesn't fire afterprint reliably
    window.setTimeout(restoreTitle, 1500);
  }, [tripIds.length, tripDuration, flashPlannerMessage]);

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#1D222B]">
      <Navbar activeSection={activeSection} tripCount={tripIds.length} />

      <main>
        <Hero
          featuredMonuments={heroMonuments}
          onSelectMonument={setSelectedMonument}
        />

        <ExploreSection
          spotlightMonument={MONUMENTS[2]}
          onSelectMonument={setSelectedMonument}
        />

        <FeaturedHeritage
          monuments={rotatingFeatured}
          onSelectMonument={setSelectedMonument}
        />

        <MonumentsSection
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
          tripIds={tripIds}
          onToggleTrip={handleToggleTripMonument}
        />

        <TimelineSection
          eras={TIMELINE_ERAS}
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
        />

        <StylesSection
          styles={ARCHITECTURAL_STYLES}
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
        />

        <GallerySection
          items={GALLERY_ITEMS}
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
        />

        <IndiaHeritageMapSection
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
          tripIds={tripIds}
          onToggleTrip={handleToggleTripMonument}
        />

        <NearbyHeritageSection
          monuments={MONUMENTS}
          onSelectMonument={setSelectedMonument}
          tripIds={tripIds}
          onToggleTrip={handleToggleTripMonument}
        />

        <TravelPlannerSection
          monuments={MONUMENTS}
          selectedIds={tripIds}
          durationDays={tripDuration}
          savedAt={savedSnapshot?.savedAt ?? null}
          hasUnsavedChanges={hasUnsavedChanges}
          statusMessage={plannerMessage}
          canUndoClear={clearedBackup !== null}
          onToggleMonument={handleToggleTripMonument}
          onRemoveMonument={handleRemoveTripMonument}
          onMoveMonument={handleMoveTripMonument}
          onReorderMonument={handleReorderTripMonument}
          onDurationChange={setTripDuration}
          onLoadPreset={handleLoadTripPreset}
          onSaveTrip={handleSaveTrip}
          onClearTrip={handleClearTrip}
          onUndoClear={handleUndoClear}
          onPrintItinerary={handlePrintItinerary}
          onInspectMonument={setSelectedMonument}
        />

        <AboutSection />
      </main>

      <Footer
        monuments={heroMonuments}
        onSelectMonument={setSelectedMonument}
      />

      <MonumentModal
        monument={selectedMonument}
        onClose={() => setSelectedMonument(null)}
        onPrev={() => handleCycleMonument(-1)}
        onNext={() => handleCycleMonument(1)}
        isInTrip={selectedMonument ? tripIds.includes(selectedMonument.id) : false}
        onToggleTrip={
          selectedMonument ? () => handleToggleTripMonument(selectedMonument.id) : undefined
        }
      />
    </div>
  );
}
