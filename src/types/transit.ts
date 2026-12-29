export type PageId = 'home' | 'compare' | 'navigation' | 'weather' | 'darshan';

export type ThemePaletteId = 'emerald' | 'ocean' | 'cobalt' | 'sunset' | 'rose';

export type TravelPreference = 'fastest' | 'cheapest' | 'balanced';

export type TransportMode =
  | 'metro'
  | 'bus'
  | 'auto'
  | 'cab'
  | 'walk'
  | 'car'
  | 'bike';

export interface Coordinates {
  lat: number;
  lng: number;
}

export type PlaceCategory =
  | 'Tourist Attractions'
  | 'Food'
  | 'Shopping'
  | 'Education'
  | 'Hospitals'
  | 'Entertainment'
  | 'Transit Hub';

export interface PuneLocation {
  id: string;
  name: string;
  area: string;
  coordinates: Coordinates;
  category: PlaceCategory;
  isMetroAdjacent?: boolean;
  nearestMetroId?: string;
  nearestBusStopId?: string;
  description: string;
  bestTime?: string;
  popularFor?: string[];
  featuredInExplorer?: boolean;
}

export interface TransitStop {
  id: string;
  name: string;
  type: 'metro' | 'bus';
  line: string;
  lineColor: string;
  coordinates: Coordinates;
  facilities: string[];
}

export interface RouteLeg {
  id: string;
  mode: TransportMode;
  label: string;
  lineOrRoute?: string;
  fromName: string;
  toName: string;
  durationMinutes: number;
  distanceKm: number;
  fareInr: number;
  instructions: string;
  coordinates: [number, number][];
  stopsCount?: number;
  color: string;
  isCovered: boolean;
}

export interface RouteOption {
  id: string;
  title: string;
  subtitle: string;
  primaryTag: TravelPreference | null;
  modesUsed: TransportMode[];
  isMultimodal: boolean;
  totalTimeMinutes: number;
  totalFareInr: number;
  distanceKm: number;
  transfers: number;
  walkingDistanceMeters: number;
  convenienceScore: number;
  convenienceLabel: 'Very High' | 'High' | 'Moderate' | 'Effort-Heavy';
  convenienceNotes: string[];
  weatherSuitability: 'ideal' | 'good' | 'caution';
  weatherAdvice: string;
  legs: RouteLeg[];
  polyline: [number, number][];
}

export interface RouteFilters {
  maxBudget: number;
  maxTime: number;
  preferredModes: TransportMode[];
  maxWalkingMeters: number;
  maxTransfers: number | null; // null = any
}

export type WeatherCondition = 'clear' | 'partly-cloudy' | 'rain' | 'heavy-rain' | 'extreme-heat' | 'windy';

export interface WeatherData {
  temperatureC: number;
  feelsLikeC: number;
  condition: WeatherCondition;
  conditionLabel: string;
  rainProbability: number;
  windSpeedKmh: number;
  humidity: number;
  alertTitle?: string;
  alertMessage?: string;
  alertSeverity?: 'info' | 'warning' | 'danger';
  smartSuggestion: string;
  source: 'open-meteo' | 'openweathermap' | 'simulated';
  updatedAt: string;
}

export interface NavigationState {
  isActive: boolean;
  isPaused: boolean;
  currentStepIndex: number;
  progressRatio: number; // 0 to 1 along full route
  userPosition: Coordinates;
  distanceRemainingKm: number;
  etaMinutes: number;
  isDeviated: boolean;
  deviationMeters: number;
}

export interface DarshanStop {
  id: string;
  stopNumber: number;
  locationId: string;
  name: string;
  area: string;
  arrivalTime: string;
  departureTime: string;
  haltMinutes: number;
  entryRate: string;
  busIncludedNote: string;
  coordinates: Coordinates;
  nearestMetro: string;
  highlights: string;
  liveBeaconLabel: string;
}

export interface DarshanTour {
  id: string;
  title: string;
  badge: string;
  busType: 'AC Electric Bus' | 'Non-AC City Bus' | 'AC Mini E-Bus';
  operator: string;
  frequency: string;
  reportingTime: string;
  departureTime: string;
  returnTime: string;
  totalDuration: string;
  adultRateInr: number;
  childRateInr: number;
  seniorRateInr: number;
  rateIncludes: string;
  boardingPoints: string[];
  stops: DarshanStop[];
}
