import React from 'react';
import {
  AlertOctagon,
  Bus,
  Clock,
  Layers,
  LocateFixed,
  Navigation,
  Pause,
  Play,
  Route,
  Square,
  TrainFront,
} from 'lucide-react';
import {
  Coordinates,
  NavigationState,
  PuneLocation,
  RouteOption,
  TransitStop,
} from '../types/transit';
import { PuneMap } from './PuneMap';
import { ModeIcon } from './ModeBadge';
import { HoldToConfirmButton, SquashToggleButton } from './MotionControls';

interface LiveNavigationSectionProps {
  route: RouteOption | undefined;
  allRoutes: RouteOption[];
  alternativeRoutes: RouteOption[];
  locations: PuneLocation[];
  originId: string;
  destinationId: string;
  originCoords: Coordinates;
  originName: string;
  destinationCoords: Coordinates;
  destinationName: string;
  navState: NavigationState;
  nearbyMetro: Array<{ stop: TransitStop; distanceKm: number }>;
  nearbyBus: Array<{ stop: TransitStop; distanceKm: number }>;
  showMetroLines: boolean;
  mapboxToken?: string;
  onChangeOrigin: (id: string) => void;
  onChangeDestination: (id: string) => void;
  onSelectRoute: (id: string) => void;
  onToggleMetroLines: () => void;
  onStartNavigation: () => void;
  onPauseResume: () => void;
  onStopNavigation: () => void;
  onAdvanceStep: () => void;
  onSimulateDeviation: () => void;
  onSwitchAlternative: (routeId: string) => void;
  onDetectRealGps: () => void;
}

export const LiveNavigationSection: React.FC<LiveNavigationSectionProps> = ({
  route,
  allRoutes,
  alternativeRoutes,
  locations,
  originId,
  destinationId,
  originCoords,
  originName,
  destinationCoords,
  destinationName,
  navState,
  nearbyMetro,
  nearbyBus,
  showMetroLines,
  mapboxToken,
  onChangeOrigin,
  onChangeDestination,
  onSelectRoute,
  onToggleMetroLines,
  onStartNavigation,
  onPauseResume,
  onStopNavigation,
  onAdvanceStep,
  onSimulateDeviation,
  onSwitchAlternative,
  onDetectRealGps,
}) => {
  const currentLeg =
    route?.legs[navState.currentStepIndex] ?? route?.legs[0];
  const nextLeg = route?.legs[navState.currentStepIndex + 1];

  const arrivalTimeStr = new Date(
    Date.now() + navState.etaMinutes * 60_000
  ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const combinedNearbyStops = [...nearbyMetro.slice(0, 4), ...nearbyBus.slice(0, 4)];

  return (
    <section
      id="navigation"
      className="border-y border-slate-200 bg-slate-50/70 py-14 dark:border-emerald-800/60 dark:bg-[#071c14]/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Live Navigation &amp; GPS Tracking
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Interactive Pune Transit Map
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Turn-by-turn guidance, nearby Metro &amp; PMPML stops, live ETA, and automatic off-route deviation alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SquashToggleButton
              type="button"
              onClick={onToggleMetroLines}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                showMetroLines
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-emerald-800/80 dark:bg-[#071c14] dark:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Metro Lines {showMetroLines ? 'On' : 'Off'}</span>
            </SquashToggleButton>

            <button
              type="button"
              onClick={onDetectRealGps}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-emerald-800/80 dark:bg-[#071c14] dark:text-slate-200 dark:hover:border-emerald-500"
            >
              <LocateFixed className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Sync Real GPS</span>
            </button>

            {!navState.isActive ? (
              <HoldToConfirmButton
                onConfirm={onStartNavigation}
                disabled={!route}
                label="Hold to Start Navigation"
                holdingLabel="Starting GPS..."
                confirmedLabel="Tracking Live!"
                icon={<Navigation className="h-4 w-4" />}
                className="inline-flex items-center rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-700/20 hover:opacity-95 disabled:opacity-50"
              />
            ) : (
              <div className="flex items-center gap-2">
                <SquashToggleButton
                  type="button"
                  onClick={onPauseResume}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {navState.isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  )}
                </SquashToggleButton>
                <HoldToConfirmButton
                  onConfirm={onStopNavigation}
                  label="Hold to End Trip"
                  holdingLabel="Ending trip..."
                  confirmedLabel="Trip Ended"
                  icon={<Square className="h-3.5 w-3.5" />}
                  fillClassName="bg-red-500/25"
                  className="inline-flex items-center rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
                />
              </div>
            )}
          </div>
        </div>

        {/* Route Deviation Alert Banner */}
        {navState.isDeviated && (
          <div className="mb-6 rounded-3xl border border-red-300 bg-red-50 p-4 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white">
                  <AlertOctagon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-red-900">
                    Route Deviation Detected ({navState.deviationMeters}m off planned path)
                  </h3>
                  <p className="text-xs text-red-800">
                    Your live GPS moved off the selected corridor. Switch to an alternative Pune route or reroute immediately.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {alternativeRoutes.slice(0, 2).map((alt) => (
                  <HoldToConfirmButton
                    key={alt.id}
                    onConfirm={() => onSwitchAlternative(alt.id)}
                    label={`Hold to Switch: ${alt.title} (${alt.totalTimeMinutes} min • ₹${alt.totalFareInr})`}
                    holdingLabel="Rerouting..."
                    confirmedLabel="Switched!"
                    className="rounded-xl bg-red-700 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-red-800"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Changeable Default Route Bar on Live Map */}
        <div className="mb-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-emerald-800/60 dark:bg-[#071c14] md:grid-cols-3">
          <div>
            <label
              htmlFor="nav-origin-select"
              className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              From (Current / Start — Changeable)
            </label>
            <select
              id="nav-origin-select"
              value={originId}
              onChange={(e) => onChangeOrigin(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-slate-100"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="nav-dest-select"
              className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              To (Destination — Changeable)
            </label>
            <select
              id="nav-dest-select"
              value={destinationId}
              onChange={(e) => onChangeDestination(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-slate-100"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="nav-route-select"
              className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Active Route Option (Changeable)
            </label>
            <select
              id="nav-route-select"
              value={route?.id ?? ''}
              onChange={(e) => onSelectRoute(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-emerald-700 focus:border-emerald-500 focus:outline-none dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-emerald-300"
            >
              {allRoutes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.totalTimeMinutes} min • ₹{r.totalFareInr})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Map + Live Turn-by-Turn Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Map */}
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden rounded-3xl bg-white p-2 shadow-md dark:border dark:border-emerald-800/60 dark:bg-[#071c14]">
              <PuneMap
                route={route}
                originCoords={originCoords}
                originName={originName}
                destinationCoords={destinationCoords}
                destinationName={destinationName}
                userPosition={navState.userPosition}
                nearbyStops={combinedNearbyStops}
                showMetroLines={showMetroLines}
                isDeviated={navState.isDeviated}
                mapboxToken={mapboxToken}
              />

              {/* Map Legend */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                    Metro Line 1 (PCMC–Swargate)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                    Metro Line 2 (Vanaz–Ramwadi)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                    PMPML Bus
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Live GPS
                  </span>
                </div>
                <span className="text-slate-400">
                  Click any route segment or stop marker for details
                </span>
              </div>
            </div>
          </div>

          {/* Right Live Navigation Drawer */}
          <div className="space-y-4 lg:col-span-4">
            {/* Live Telemetry Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    navState.isActive
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-[#0b261c] dark:text-slate-300'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      navState.isActive ? 'animate-pulse bg-emerald-600' : 'bg-slate-400'
                    }`}
                  />
                  {navState.isActive ? 'LIVE TRACKING ACTIVE' : 'READY TO NAVIGATE'}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {Math.round(navState.progressRatio * 100)}% complete
                </span>
              </div>

              {/* Distance Remaining & ETA */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-emerald-50/70 p-3 dark:bg-emerald-950/40">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <Route className="h-3.5 w-3.5" />
                    <span>Distance Left</span>
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    {navState.distanceRemainingKm} km
                  </div>
                </div>
                <div className="rounded-2xl bg-orange-50/80 p-3 dark:bg-orange-950/40">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Est. Arrival</span>
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    {arrivalTimeStr}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {navState.etaMinutes} min remaining
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0b261c]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, navState.progressRatio * 100)}%` }}
                />
              </div>

              {/* Current Turn-by-Turn Instruction */}
              {currentLeg && (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white dark:border-emerald-800/80 dark:bg-[#04120d]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-orange-400">
                    <span>
                      Current Leg ({navState.currentStepIndex + 1}/
                      {route?.legs.length ?? 1})
                    </span>
                    <span>{currentLeg.durationMinutes} min</span>
                  </div>
                  <div className="mt-2 flex items-start gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: currentLeg.color }}
                    >
                      <ModeIcon mode={currentLeg.mode} className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{currentLeg.label}</div>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {currentLeg.instructions}
                      </p>
                    </div>
                  </div>
                  {nextLeg && (
                    <div className="mt-3 border-t border-slate-700/80 pt-2 text-[11px] text-slate-300">
                      <span className="font-bold text-white">Next:</span>{' '}
                      {nextLeg.instructions}
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Controls for Testing Live Tracking & Deviation */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onAdvanceStep}
                  disabled={!route}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50 dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-slate-200 dark:hover:border-emerald-500"
                >
                  Advance GPS +25%
                </button>
                <button
                  type="button"
                  onClick={onSimulateDeviation}
                  disabled={!route}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60"
                >
                  Test Off-Route Alert
                </button>
              </div>
            </div>

            {/* Nearby Metro Stations & Bus Stops */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14]">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Nearby Metro &amp; PMPML Stops
              </h3>
              <div className="mt-3 space-y-2.5">
                {nearbyMetro.slice(0, 2).map(({ stop, distanceKm }) => (
                  <div
                    key={stop.id}
                    className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-3 py-2 text-xs dark:bg-emerald-950/40"
                  >
                    <div className="flex items-center gap-2">
                      <TrainFront className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {stop.name}
                        </div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          {stop.line}
                        </div>
                      </div>
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {distanceKm < 1
                        ? `${Math.round(distanceKm * 1000)}m`
                        : `${distanceKm.toFixed(1)} km`}
                    </span>
                  </div>
                ))}

                {nearbyBus.slice(0, 2).map(({ stop, distanceKm }) => (
                  <div
                    key={stop.id}
                    className="flex items-center justify-between rounded-xl bg-orange-50/70 px-3 py-2 text-xs dark:bg-orange-950/40"
                  >
                    <div className="flex items-center gap-2">
                      <Bus className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {stop.name}
                        </div>
                        <div className="max-w-[175px] truncate text-[11px] text-orange-700 dark:text-orange-300">
                          {stop.line}
                        </div>
                      </div>
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {distanceKm < 1
                        ? `${Math.round(distanceKm * 1000)}m`
                        : `${distanceKm.toFixed(1)} km`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
