export type MonumentCategory =
  | 'All Sites'
  | 'Rock-Cut & Temple'
  | 'Indo-Islamic & Mughal'
  | 'Southern & Eastern';

export type GeographicalRegion =
  | 'All Regions'
  | 'North India'
  | 'South India'
  | 'East India'
  | 'Northeast India'
  | 'West India'
  | 'Central India';

export type ExplorerCategory =
  | 'All Categories'
  | 'Forts'
  | 'Temples'
  | 'Caves'
  | 'Palaces'
  | 'Monuments';

export type HistoricalPeriodBucket =
  | 'All Periods'
  | 'Prehistoric & Ancient (BCE – 600 CE)'
  | 'Early Medieval (600 – 1200 CE)'
  | 'Late Medieval (1200 – 1550 CE)'
  | 'Mughal & Early Modern (1550 – 1800 CE)'
  | 'Colonial Era (1800 – 1947 CE)';

export type SortOption =
  | 'featured'
  | 'name-asc'
  | 'name-desc'
  | 'year-asc'
  | 'year-desc'
  | 'state-asc'
  | 'region-asc';

export type MonumentVisualType = 'photo';

export interface VisitorInfo {
  openingHours: string;
  closedOn: string;
  bestSeason: string;
  nearestAccess: string;
  recommendedDuration: string;
  visitorTip: string;
}

export interface Monument {
  id: string;
  plate: string;
  name: string;
  subtitle: string;
  location: string;
  state: string;
  region: Exclude<GeographicalRegion, 'All Regions'>;
  coordinates: string;
  period: string;
  periodBucket: Exclude<HistoricalPeriodBucket, 'All Periods'>;
  sortYear: number;
  dynasty: string;
  style: string;
  styleId: string;
  material: string;
  dimensions: string;
  unescoYear: string;
  category: Exclude<MonumentCategory, 'All Sites'>;
  explorerCategories: Exclude<ExplorerCategory, 'All Categories'>[];
  visualType: MonumentVisualType;
  image: string;
  imageSourceUrl: string;
  imageAlt: string;
  imagePosition?: string;
  summary: string;
  history: string;
  architecturalImportance: string;
  highlights: string[];
  interestingFacts: string[];
  visitorInfo: VisitorInfo;
  figureCaption: string;
}

export interface TimelineEra {
  id: string;
  dateRange: string;
  title: string;
  dynasty: string;
  monumentId: string;
  monumentName: string;
  location: string;
  description: string;
  architecturalShift: string;
}

export interface ArchitecturalStyle {
  id: string;
  index: string;
  name: string;
  region: string;
  era: string;
  description: string;
  hallmarks: string[];
  monumentIds: string[];
  motif: 'rock-cut' | 'nagara' | 'kalinga' | 'dravidian' | 'mughal';
}

export interface GalleryItem {
  id: string;
  fig: string;
  title: string;
  location: string;
  category: 'All Plates' | 'Palaces & Forts' | 'Sacred Stone' | 'Chariots & Reliefs';
  monumentId: string;
  visualType: MonumentVisualType;
  image: string;
  imageSourceUrl?: string;
  imageAlt: string;
  imagePosition?: string;
  caption: string;
  span?: 'wide' | 'standard';
}
