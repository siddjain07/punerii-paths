import React, { Suspense, lazy } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bus,
  ChevronRight,
  CloudRain,
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  TrainFront,
} from 'lucide-react';
import {
  Coordinates,
  PageId,
  PuneLocation,
  RouteOption,
  WeatherData,
} from '../types/transit';
import { haversineKm } from '../utils/routingEngine';
import { ButtonToProgress, SquashToggleButton } from './MotionControls';

const HeroBackgroundMap = lazy(() =>
  import('./HeroBackgroundMap').then((m) => ({
    default: m.HeroBackgroundMap,
  }))
);

import shaniwarWadaImg from '../assets/places/shaniwar-wada.jpg';
import sarasBaugImg from '../assets/places/saras-baug.jpg';
import phoenixMallImg from '../assets/places/phoenix-mall.jpg';
import dagdushethImg from '../assets/places/dagdusheth.jpg';
import agaKhanPalaceImg from '../assets/places/aga-khan-palace.jpg';

interface HeroPlannerProps {
  locations: PuneLocation[];
  originId: string;
  destinationId: string;
  originCoords: Coordinates;
  destinationCoords: Coordinates;
  userPosition: Coordinates;
  activeRoute: RouteOption | undefined;
  weather: WeatherData;
  mapboxToken?: string;
  onChangeOrigin: (id: string) => void;
  onChangeDestination: (id: string) => void;
  onSwapLocations: () => void;
  onUseCurrentLocation: () => void;
  onPlanSubmit: () => void;
  onTapDestinationPhoto: (locationId: string) => void;
  onNavigate: (page: PageId) => void;
}

const QUICK_CORRIDORS = [
  {
    label: 'FC Road → Phoenix Mall',
    from: 'fc-road',
    to: 'phoenix-marketcity',
  },
  {
    label: 'Swargate → Airport',
    from: 'swargate-hub',
    to: 'pune-airport',
  },
  {
    label: 'Hinjewadi → Shaniwar Wada',
    from: 'hinjewadi-phase1',
    to: 'shaniwar-wada',
  },
];

const FEATURED_PLACE_CARDS = [
  {
    id: 'saras-baug',
    title: 'Saras Baug',
    subtitle: 'Garden & Temple',
    image: sarasBaugImg,
    lat: 18.5015,
    lng: 73.8531,
  },
  {
    id: 'shaniwar-wada',
    title: 'Shaniwar Wada',
    subtitle: 'Peshwa Heritage',
    image: shaniwarWadaImg,
    lat: 18.5196,
    lng: 73.8553,
  },
  {
    id: 'phoenix-marketcity',
    title: 'Phoenix Marketcity',
    subtitle: 'Viman Nagar Mall',
    image: phoenixMallImg,
    lat: 18.5622,
    lng: 73.9167,
  },
  {
    id: 'dagdusheth',
    title: 'Dagdusheth Ganpati',
    subtitle: 'Budhwar Peth',
    image: dagdushethImg,
    lat: 18.5165,
    lng: 73.8561,
  },
  {
    id: 'aga-khan-palace',
    title: 'Aga Khan Palace',
    subtitle: 'Kalyani Nagar',
    image: agaKhanPalaceImg,
    lat: 18.5525,
    lng: 73.9015,
  },
];

export const HeroPlanner: React.FC<HeroPlannerProps> = ({
  locations,
  originId,
  destinationId,
  originCoords,
  destinationCoords,
  userPosition,
  activeRoute,
  weather,
  mapboxToken,
  onChangeOrigin,
  onChangeDestination,
  onSwapLocations,
  onUseCurrentLocation,
  onPlanSubmit,
  onTapDestinationPhoto,
  onNavigate,
}) => {
  const isRain =
    weather.condition === 'rain' || weather.condition === 'heavy-rain';

  return (
    <section
      id="planner"
      className="relative overflow-hidden border-b border-emerald-900/30 bg-[#04140e] text-white"
    >
      {/* Live Atmospheric Pune Map in the Background */}
      <div className="absolute inset-0 z-0 opacity-60">
        <Suspense fallback={null}>
          <HeroBackgroundMap
            originCoords={originCoords}
            destinationCoords={destinationCoords}
            activeRoute={activeRoute}
            mapboxToken={mapboxToken}
          />
        </Suspense>
      </div>

      {/* Rich Forest-Green Scenic Editorial Scrim over Pune Map */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#03120c]/92 via-[#041c13]/70 to-[#052318]/78" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#03120c] via-transparent to-[#03120c]/45" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Top Split: Left Editorial Hero + Right Floating "Where to next?" Planner Card */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>PUNE&apos;S SMART MULTIMODAL TRANSIT</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Journeys Across{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-green-200 to-teal-300 bg-clip-text text-transparent">
                Pune
              </span>{' '}
              That Move With You
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/85 sm:text-base">
              Compare Pune Metro, PMPML buses, autos, cabs, two-wheelers &amp;
              walking side by side. Tap any iconic Pune destination below to
              open a live default route directly from your current location.
            </p>

            {/* Primary & Secondary Hero Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('compare')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition-transform hover:scale-[1.02] active:scale-95"
              >
                <span>Compare Routes</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('darshan')}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-950/50 px-5 py-2.5 text-sm font-semibold text-emerald-100 backdrop-blur-md transition-colors hover:border-emerald-300/60 hover:bg-emerald-900/60 active:scale-95"
              >
                <Compass className="h-4 w-4 text-emerald-300" />
                <span>Pune Darshan</span>
              </button>
            </div>

            {/* Live Weather Impact Strip */}
            <button
              type="button"
              onClick={() => onNavigate('weather')}
              className={`mt-6 inline-flex max-w-xl items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left text-xs backdrop-blur-md transition-colors hover:border-emerald-400/60 ${
                isRain
                  ? 'border-amber-400/40 bg-amber-950/60 text-amber-100'
                  : 'border-emerald-400/25 bg-emerald-950/55 text-emerald-50'
              }`}
            >
              {isRain ? (
                <CloudRain className="h-4 w-4 shrink-0 text-amber-300" />
              ) : (
                <Sun className="h-4 w-4 shrink-0 text-amber-300" />
              )}
              <span>
                <strong className="font-bold">
                  Pune {weather.temperatureC}°C ({weather.conditionLabel}):
                </strong>{' '}
                {weather.smartSuggestion}
              </span>
            </button>
          </div>

          {/* Right Column: Floating Glassmorphic "Where to next?" Planner Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-emerald-400/25 bg-[#051a12]/80 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-emerald-400/15 pb-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    Where to next?
                  </h2>
                  <p className="text-xs text-emerald-200/80">
                    Plan your Pune multimodal route
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onUseCurrentLocation}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                >
                  <LocateFixed className="h-3 w-3" />
                  <span>Use GPS</span>
                </button>
              </div>

              <div className="space-y-3">
                {/* Starting Point */}
                <div>
                  <label
                    htmlFor="origin-select"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-emerald-200/70"
                  >
                    From (Current / Start)
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400" />
                    <select
                      id="origin-select"
                      value={originId}
                      onChange={(e) => onChangeOrigin(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-emerald-400/20 bg-emerald-950/50 py-2.5 pl-10 pr-4 text-xs font-semibold text-white transition-colors focus:border-emerald-400 focus:bg-[#051a12] focus:outline-none sm:text-sm"
                    >
                      {locations.map((loc) => (
                        <option
                          key={loc.id}
                          value={loc.id}
                          className="bg-[#051a12] text-white"
                        >
                          {loc.name} — {loc.area}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Swap Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="h-px flex-1 bg-emerald-400/15" />
                  <SquashToggleButton
                    type="button"
                    onClick={onSwapLocations}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-950/60 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-700/50 hover:text-white"
                    title="Swap starting point and destination"
                    aria-label="Swap starting point and destination"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </SquashToggleButton>
                  <div className="h-px flex-1 bg-emerald-400/15" />
                </div>

                {/* Destination */}
                <div>
                  <label
                    htmlFor="destination-select"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-emerald-200/70"
                  >
                    To (Destination in Pune)
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
                    <select
                      id="destination-select"
                      value={destinationId}
                      onChange={(e) => onChangeDestination(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-emerald-400/20 bg-emerald-950/50 py-2.5 pl-10 pr-4 text-xs font-semibold text-white transition-colors focus:border-emerald-400 focus:bg-[#051a12] focus:outline-none sm:text-sm"
                    >
                      {locations.map((loc) => (
                        <option
                          key={loc.id}
                          value={loc.id}
                          className="bg-[#051a12] text-white"
                        >
                          {loc.name} — {loc.area}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Button-to-Progress CTA */}
                <div className="pt-1">
                  <ButtonToProgress
                    label="Compare"
                    progressLabel="Confirming..."
                    icon={<Search className="h-4 w-4" />}
                    onConfirmAction={onPlanSubmit}
                    className="rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:opacity-95"
                  />
                </div>
              </div>

              {/* Quick Corridor Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-emerald-400/15 pt-3">
                <span className="text-[11px] font-semibold text-emerald-200/65">
                  Quick:
                </span>
                {QUICK_CORRIDORS.map((corridor) => (
                  <button
                    key={corridor.label}
                    type="button"
                    onClick={() => {
                      onChangeOrigin(corridor.from);
                      onChangeDestination(corridor.to);
                    }}
                    className="rounded-full border border-emerald-400/25 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-medium text-emerald-100 transition-colors hover:border-emerald-400 hover:bg-emerald-700/40"
                  >
                    {corridor.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Template Row: Famous Pune Place Photo Cards + 4-Feature Trust Glass Strip */}
        <div className="mt-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          {/* Famous Places Photos (Tap any image -> routes from Current Location on Live Map) */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Popular Pune Destinations
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                  Tap photo for Live Map route
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('darshan')}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-300 hover:text-white"
              >
                <span>View Darshan</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {FEATURED_PLACE_CARDS.map((place) => {
                const isActive = destinationId === place.id;
                const distKm = Number(
                  haversineKm(userPosition, {
                    lat: place.lat,
                    lng: place.lng,
                  }).toFixed(1)
                );

                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => onTapDestinationPhoto(place.id)}
                    className={`group relative h-36 overflow-hidden rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-95 ${
                      isActive
                        ? 'border-emerald-400 ring-2 ring-emerald-400/50'
                        : 'border-emerald-300/20 hover:border-emerald-400'
                    }`}
                    title={`Tap to open live route from current location to ${place.title}`}
                  >
                    <img
                      src={place.image}
                      alt={place.title}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#03120c]/95 via-[#03120c]/35 to-transparent" />

                    {/* Top Distance Badge */}
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#04140e]/80 px-2 py-0.5 text-[10px] font-bold text-emerald-300 backdrop-blur-xs">
                      <Navigation className="h-2.5 w-2.5" />
                      {distKm} km
                    </span>

                    {/* Bottom Place Title */}
                    <div className="absolute inset-x-0 bottom-0 p-2.5">
                      <div className="truncate font-display text-xs font-extrabold text-white">
                        {place.title}
                      </div>
                      <div className="truncate text-[10px] font-medium text-emerald-100/80">
                        {place.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom-Right Glass Highlights Strip */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 rounded-3xl border border-emerald-400/20 bg-[#051a12]/70 p-4 backdrop-blur-xl sm:grid-cols-4">
              <div className="text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <TrainFront className="h-4 w-4" />
                </div>
                <div className="mt-2 text-xs font-bold text-white">
                  Pune Metro
                </div>
                <div className="text-[10px] text-emerald-200/70">
                  Rapid Corridors
                </div>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                  <Bus className="h-4 w-4" />
                </div>
                <div className="mt-2 text-xs font-bold text-white">
                  PMPML &amp; Auto
                </div>
                <div className="text-[10px] text-emerald-200/70">
                  Lowest Fares
                </div>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-green-500/20 text-green-300">
                  <Route className="h-4 w-4" />
                </div>
                <div className="mt-2 text-xs font-bold text-white">
                  Live GPS Map
                </div>
                <div className="text-[10px] text-emerald-200/70">
                  Off-Route Alerts
                </div>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="mt-2 text-xs font-bold text-white">
                  Weather-Smart
                </div>
                <div className="text-[10px] text-emerald-200/70">
                  Rain &amp; Heat Sync
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-emerald-400/15 pt-5 text-center sm:grid-cols-4 sm:text-left">
          <div>
            <div className="font-display text-xl font-extrabold text-white">
              20+
            </div>
            <div className="text-xs text-emerald-200/70">Pune Metro Stations</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold text-white">
              7 Modes
            </div>
            <div className="text-xs text-emerald-200/70">Multimodal Comparison</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold text-white">
              3 Circuits
            </div>
            <div className="text-xs text-emerald-200/70">Pune Darshan Live Stops</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold text-emerald-300">
              Live GPS
            </div>
            <div className="text-xs text-emerald-200/70">Real-Time Pune Routing</div>
          </div>
        </div>
      </div>
    </section>
  );
};
