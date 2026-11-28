export type MealTime = 'breakfast' | 'lunch' | 'teatime' | 'dinner' | 'late_night';

export interface MenuItem {
  id: string;
  name: string;
  price?: number;
  category?: string;
  isSignature?: boolean;
}

export interface Store {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  phone?: string;
  source: 'google' | 'osm' | 'manual' | 'ubereats' | 'delivery' | 'aggregated' | 'opendata';
  rating: number;
  ratingCount?: number;
  priceLevel?: number; // 1~4
  mealTimes: MealTime[];
  cuisineTypes: string[];
  openingHours?: string[];
  menuItems: MenuItem[];
  menuImages?: string[];
  photos?: string[];
  isFavorite: boolean;
  isBlacklisted: boolean;
  isVisited?: boolean;
  visitedAt?: number;
  userPersonalRating?: number;
  userNote?: string;
  userTags?: string[];
  verificationStatus?: 'verified' | 'unverified';
  distanceMeters?: number;
  createdAt: number;
  updatedAt: number;
}

export interface LocationPreset {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  radiusMeters: number;
  lastScannedAt?: number;
}

export interface CorridorModeConfig {
  enabled: boolean;
  fromLocId: string;
  toLocId: string;
}

export interface RecommendationLog {
  id: string;
  timestamp: number;
  locationId: string;
  recommendedStoreIds: string[];
  selectedStoreId?: string;
  chosenStoreName?: string;
  chosenCuisines?: string[];
}

export interface WeatherContext {
  temperatureC: number;
  precipitationMm: number;
  weatherCode: number;
  isRainy: boolean;
  isHot: boolean;
  isCold: boolean;
  label: string;
  fetchedAt: number;
}

export type ColorSchemePref = 'auto' | 'light' | 'dark';

export interface WorldPalette {
  primary: string;
  secondary: string;
  glow: string;
}

export interface HotspotCoord {
  top: string;
  left: string;
}

export interface WorldThemeSkin {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  headerTitle: string;
  headerSubtitle: string;
  headerColor: string;
  subtitleColor: string;
  ambientType: 'sparkles' | 'bubbles' | 'leaves' | 'lanterns' | 'osmanthus';
  palette: WorldPalette;
  images: {
    portal: string;
    coffee: string;
    nightlife: string;
    date: string;
    citywalk: string;
  };
  buttons: {
    eatwhat: { label: string; icon: string };
    nightlife: { label: string; icon: string };
    cafe: { label: string; icon: string };
    date: { label: string; icon: string };
    citywalk: { label: string; icon: string };
  };
  modals: {
    cafe: { title: string; subtitle: string; randomBtn?: string; guideBtn?: string };
    nightlife: { title: string; subtitle: string; randomBtn?: string; guideBtn?: string };
    date: { title: string; subtitle: string; randomBtn?: string; guideBtn?: string };
    citywalk: { title: string; subtitle: string; randomBtn?: string; fortuneBtn?: string };
  };
  hotspotCoords: {
    eatwhat: HotspotCoord;
    nightlife: HotspotCoord;
    cafe: HotspotCoord;
    date: HotspotCoord;
    citywalk: HotspotCoord;
  };
  startAt?: string;
  endAt?: string;
}

export interface SeasonThemeConfig {
  defaultWorld: string;
  schedules: Array<Partial<WorldThemeSkin> & { id: string; baseWorld?: string; startAt: string; endAt: string }>;
}
