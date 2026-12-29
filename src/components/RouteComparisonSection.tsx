import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Footprints,
  IndianRupee,
  Navigation,
  Repeat,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Table2,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  RouteFilters,
  RouteOption,
  TransportMode,
  TravelPreference,
} from '../types/transit';
import { MODE_META, ModeBadge, ModeIcon } from './ModeBadge';
import {
  GlidingPillGroup,
  HoldToConfirmButton,
  SquashToggleButton,
  VelocityTiltSlider,
} from './MotionControls';

interface RouteComparisonSectionProps {
  originName: string;
  destinationName: string;
  allRoutes: RouteOption[];
  filteredRoutes: RouteOption[];
  selectedRouteId: string;
  preference: TravelPreference;
  filters: RouteFilters;
  onSelectRoute: (routeId: string) => void;
  onStartNavigation: (routeId: string) => void;
  onUpdateFilters: (next: RouteFilters) => void;
  onResetFilters: () => void;
}

const ALL_MODES: TransportMode[] = [
  'metro',
  'bus',
  'auto',
  'cab',
  'bike',
  'car',
  'walk',
];

export const RouteComparisonSection: React.FC<RouteComparisonSectionProps> = ({
  originName,
  destinationName,
  allRoutes,
  filteredRoutes,
  selectedRouteId,
  filters,
  onSelectRoute,
  onStartNavigation,
  onUpdateFilters,
  onResetFilters,
}) => {
  const [showFilters, setShowFilters] = useState(true);
  const [showMatrix, setShowMatrix] = useState(true);

  const fastestRoute =
    allRoutes.find((r) => r.primaryTag === 'fastest') ?? allRoutes[0];
  const cheapestRoute =
    allRoutes.find((r) => r.primaryTag === 'cheapest') ?? allRoutes[0];
  const balancedRoute =
    allRoutes.find((r) => r.primaryTag === 'balanced') ?? allRoutes[0];

  const featuredCards: Array<{
    key: TravelPreference;
    badge: string;
    subtitle: string;
    route: RouteOption | undefined;
    accentBorder: string;
    accentBg: string;
    badgeBg: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'fastest',
      badge: 'FASTEST',
      subtitle: 'Minimum estimated travel time',
      route: fastestRoute,
      accentBorder: 'border-orange-300 dark:border-orange-800/70',
      accentBg: 'from-orange-50/70 to-white dark:from-orange-950/30 dark:to-slate-900',
      badgeBg: 'bg-orange-500 text-white',
      icon: <Zap className="h-4 w-4" />,
    },
    {
      key: 'cheapest',
      badge: 'CHEAPEST',
      subtitle: 'Lowest fare • Public transit priority',
      route: cheapestRoute,
      accentBorder: 'border-emerald-300 dark:border-emerald-800/70',
      accentBg: 'from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-slate-900',
      badgeBg: 'bg-emerald-600 text-white',
      icon: <Wallet className="h-4 w-4" />,
    },
    {
      key: 'balanced',
      badge: 'BALANCED',
      subtitle: 'Best time, fare, walking & transfers',
      route: balancedRoute,
      accentBorder: 'border-emerald-400 dark:border-emerald-700/70',
      accentBg: 'from-emerald-50/80 to-white dark:from-emerald-950/35 dark:to-slate-900',
      badgeBg: 'bg-emerald-700 text-white',
      icon: <Scale className="h-4 w-4" />,
    },
  ];

  const togglePreferredMode = (mode: TransportMode) => {
    const exists = filters.preferredModes.includes(mode);
    const nextModes = exists
      ? filters.preferredModes.filter((m) => m !== mode)
      : [...filters.preferredModes, mode];
    onUpdateFilters({ ...filters, preferredModes: nextModes });
  };

  if (allRoutes.length === 0) {
    return (
      <section id="compare" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900">
          <p className="font-semibold">
            Starting point and destination are the same ({originName}). Choose a
            different Pune destination to compare routes.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="compare"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Smart Route Comparison
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {originName}{' '}
            <ArrowRight className="mx-1 inline h-5 w-5 text-orange-500" />{' '}
            {destinationName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Choose any travel option below—never locked into a single route.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SquashToggleButton
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              showFilters
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-emerald-800/80 dark:bg-[#071c14] dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </SquashToggleButton>
          <SquashToggleButton
            type="button"
            onClick={() => setShowMatrix((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              showMatrix
                ? 'border-slate-900 bg-slate-900 text-white dark:border-emerald-600 dark:bg-emerald-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-emerald-800/80 dark:bg-[#071c14] dark:text-slate-200'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Side-by-Side Matrix</span>
          </SquashToggleButton>
        </div>
      </div>

      {/* Three Recommendation Cards: FASTEST, CHEAPEST, BALANCED */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {featuredCards.map(({ key, badge, subtitle, route, accentBorder, accentBg, badgeBg, icon }) => {
          if (!route) return null;
          const isSelected = route.id === selectedRouteId;

          return (
            <div
              key={key}
              onClick={() => onSelectRoute(route.id)}
              className={`group relative cursor-pointer rounded-3xl border bg-gradient-to-b ${accentBg} p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                isSelected
                  ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-lg'
                  : `${accentBorder} shadow-sm`
              }`}
            >
              {/* Header Badge */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-wider ${badgeBg}`}
                    >
                      {icon}
                      {badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-500">
                    {subtitle}
                  </p>
                </div>

                {isSelected && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                )}
              </div>

              {/* Title */}
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                {route.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{route.subtitle}</p>

              {/* Key KPI Strip */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 text-center dark:border-emerald-800/60 dark:bg-[#0b261c]/80">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Time
                  </div>
                  <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {route.totalTimeMinutes} min
                  </div>
                </div>
                <div className="border-x border-slate-100 dark:border-emerald-800/80">
                  <div className="text-[11px] font-semibold text-slate-400">
                    Est. Fare
                  </div>
                  <div className="font-display text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    ₹{route.totalFareInr}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Distance
                  </div>
                  <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {route.distanceKm} km
                  </div>
                </div>
              </div>

              {/* Sub-metrics */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Repeat className="h-3.5 w-3.5 text-slate-400" />
                  {route.transfers === 0
                    ? 'Direct (0 transfers)'
                    : `${route.transfers} transfer${route.transfers > 1 ? 's' : ''}`}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Footprints className="h-3.5 w-3.5 text-slate-400" />
                  Walk {route.walkingDistanceMeters}m
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    route.convenienceScore >= 80
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : route.convenienceScore >= 65
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  Convenience: {route.convenienceLabel} ({route.convenienceScore}%)
                </span>
              </div>

              {/* Multimodal Chain */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {route.legs.map((leg, idx) => (
                  <React.Fragment key={leg.id}>
                    <ModeBadge mode={leg.mode} compact />
                    {idx < route.legs.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-slate-400" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Weather Note */}
              <div
                className={`mt-3 rounded-xl px-3 py-2 text-[11px] font-medium ${
                  route.weatherSuitability === 'caution'
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                    : route.weatherSuitability === 'ideal'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'bg-slate-50 text-slate-700 dark:bg-[#0b261c]/70 dark:text-slate-300'
                }`}
              >
                {route.weatherAdvice}
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRoute(route.id);
                  }}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {isSelected ? 'Selected on Map' : 'Inspect Breakdown'}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartNavigation(route.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-600"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Navigate</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50/70 p-5 dark:border-emerald-800/60 dark:bg-[#071c14]/70">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Refine Routes by Budget, Time, Mode, Walking &amp; Transfers
              </h3>
            </div>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* Max Budget (Price) — Velocity Tilt Slider */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <IndianRupee className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Max Budget
                </span>
                <span className="text-emerald-700 dark:text-emerald-400">₹{filters.maxBudget}</span>
              </div>
              <VelocityTiltSlider
                min={20}
                max={900}
                step={10}
                value={filters.maxBudget}
                formatValue={(v) => `₹${v}`}
                minLabel="₹20"
                maxLabel="₹900"
                badgeColorClass="bg-emerald-700 text-white"
                onChange={(nextBudget) =>
                  onUpdateFilters({
                    ...filters,
                    maxBudget: nextBudget,
                  })
                }
              />
            </div>

            {/* Max Travel Time — Velocity Tilt Slider */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-orange-500" />
                  Max Travel Time
                </span>
                <span className="text-orange-600 dark:text-orange-400">{filters.maxTime} min</span>
              </div>
              <VelocityTiltSlider
                min={15}
                max={150}
                step={5}
                value={filters.maxTime}
                formatValue={(v) => `${v}m`}
                minLabel="15 min"
                maxLabel="150 min"
                badgeColorClass="bg-orange-500 text-white"
                onChange={(nextTime) =>
                  onUpdateFilters({
                    ...filters,
                    maxTime: nextTime,
                  })
                }
              />
            </div>

            {/* Minimum Walking — Tap Pill Glide */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <Footprints className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  Max Walking
                </span>
                <span className="text-teal-700 dark:text-teal-400">
                  {filters.maxWalkingMeters >= 5000
                    ? 'Any'
                    : `≤ ${filters.maxWalkingMeters}m`}
                </span>
              </div>
              <div className="mt-2.5">
                <GlidingPillGroup
                  options={[
                    { key: '300', label: '≤ 300m', value: 300 },
                    { key: '800', label: '≤ 800m', value: 800 },
                    { key: '5000', label: 'Any', value: 5000 },
                  ]}
                  activeKey={String(filters.maxWalkingMeters)}
                  onSelect={(opt) =>
                    onUpdateFilters({ ...filters, maxWalkingMeters: opt.value })
                  }
                  pillClassName="bg-teal-600 shadow-xs"
                />
              </div>
            </div>

            {/* Minimum Transfers — Tap Pill Glide */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <Repeat className="h-3.5 w-3.5 text-slate-700 dark:text-slate-300" />
                  Transfers
                </span>
                <span className="text-slate-800 dark:text-slate-200">
                  {filters.maxTransfers === null
                    ? 'Any'
                    : filters.maxTransfers === 0
                    ? 'Direct (0)'
                    : `≤ ${filters.maxTransfers}`}
                </span>
              </div>
              <div className="mt-2.5">
                <GlidingPillGroup
                  options={[
                    { key: '0', label: 'Direct', value: 0 },
                    { key: '1', label: '≤ 1', value: 1 },
                    { key: 'null', label: 'Any', value: null },
                  ]}
                  activeKey={String(filters.maxTransfers)}
                  onSelect={(opt) =>
                    onUpdateFilters({ ...filters, maxTransfers: opt.value })
                  }
                  pillClassName="bg-slate-900 dark:bg-emerald-600 shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Preferred Transport Modes — Toggle Squash */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Preferred modes:
            </span>
            {ALL_MODES.map((mode) => {
              const active = filters.preferredModes.includes(mode);
              const meta = MODE_META[mode];
              return (
                <SquashToggleButton
                  key={mode}
                  type="button"
                  onClick={() => togglePreferredMode(mode)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-700 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-emerald-800/80 dark:bg-[#071c14] dark:text-slate-200 dark:hover:border-emerald-500'
                  }`}
                >
                  <ModeIcon mode={mode} className="h-3.5 w-3.5" />
                  <span>{meta.label}</span>
                </SquashToggleButton>
              );
            })}
            {filters.preferredModes.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters({ ...filters, preferredModes: [] })
                }
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Clear mode filter
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filtered Routes List & Detailed Breakdown */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: All Matching Routes */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              All Available Routes ({filteredRoutes.length} of {allRoutes.length})
            </h3>
          </div>

          {filteredRoutes.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-800 dark:bg-amber-950/50">
              <AlertTriangle className="mx-auto h-6 w-6 text-amber-600 dark:text-amber-400" />
              <p className="mt-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
                No routes match your current filter limits.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-3 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredRoutes.map((route) => {
              const isSelected = route.id === selectedRouteId;
              return (
                <div
                  key={route.id}
                  onClick={() => onSelectRoute(route.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-md ring-1 ring-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-950/30'
                      : 'border-slate-200 bg-white hover:border-emerald-300 dark:border-emerald-800/60 dark:bg-[#071c14] dark:hover:border-emerald-600'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {route.title}
                        </h4>
                        {route.primaryTag && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              route.primaryTag === 'fastest'
                                ? 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                                : route.primaryTag === 'cheapest'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {route.primaryTag}
                          </span>
                        )}
                        {route.isMultimodal && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-[#0b261c] dark:text-slate-300">
                            Multimodal
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {route.subtitle}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                        {route.totalTimeMinutes} min{' '}
                        <span className="text-emerald-700 dark:text-emerald-400">
                          • ₹{route.totalFareInr}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {route.distanceKm} km • Walk {route.walkingDistanceMeters}m •{' '}
                        {route.transfers} transfer{route.transfers !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {route.legs.map((leg, i) => (
                        <React.Fragment key={leg.id}>
                          <ModeBadge mode={leg.mode} compact />
                          {i < route.legs.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-slate-400" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartNavigation(route.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <Navigation className="h-3 w-3" />
                      <span>Start Navigation</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Step-by-step Transportation Breakdown of Selected Route */}
        <div className="lg:col-span-5">
          {(() => {
            const activeRoute =
              allRoutes.find((r) => r.id === selectedRouteId) ?? allRoutes[0];
            if (!activeRoute) return null;

            return (
              <div className="sticky top-20 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14]">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4 dark:border-emerald-800/60">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Transportation Breakdown
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                      {activeRoute.title}
                    </h3>
                  </div>
                  <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {activeRoute.convenienceScore}% Convenience
                  </span>
                </div>

                {/* Breakdown Metrics Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#0b261c]/80">
                    <span className="text-slate-500 dark:text-slate-400">Total Travel Time</span>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {activeRoute.totalTimeMinutes} minutes
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#0b261c]/80">
                    <span className="text-slate-500 dark:text-slate-400">Total Est. Fare</span>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      ₹{activeRoute.totalFareInr}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#0b261c]/80">
                    <span className="text-slate-500 dark:text-slate-400">Walking / Transfers</span>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {activeRoute.walkingDistanceMeters}m • {activeRoute.transfers}{' '}
                      transfer{activeRoute.transfers !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#0b261c]/80">
                    <span className="text-slate-500 dark:text-slate-400">Route Convenience</span>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      {activeRoute.convenienceLabel}
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Legs */}
                <div className="mt-5 space-y-3">
                  {activeRoute.legs.map((leg, idx) => (
                    <div
                      key={leg.id}
                      className="relative flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-emerald-800/60 dark:bg-[#0b261c]/60"
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: leg.color }}
                      >
                        <ModeIcon mode={leg.mode} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Step {idx + 1}: {leg.label}
                            {leg.lineOrRoute ? ` (${leg.lineOrRoute})` : ''}
                          </span>
                          <span className="shrink-0 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {leg.fareInr > 0 ? `₹${leg.fareInr}` : 'Free'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {leg.instructions}
                        </p>
                        <div className="mt-1.5 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                          <span>{leg.durationMinutes} min</span>
                          <span>•</span>
                          <span>{leg.distanceKm} km</span>
                          {leg.stopsCount && (
                            <>
                              <span>•</span>
                              <span>{leg.stopsCount} stops</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Convenience Notes */}
                <ul className="mt-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {activeRoute.convenienceNotes.map((note) => (
                    <li key={note} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>

                <HoldToConfirmButton
                  onConfirm={() => onStartNavigation(activeRoute.id)}
                  label="Hold to Confirm & Start Navigation"
                  holdingLabel="Keep holding to start..."
                  confirmedLabel="Navigation Started!"
                  icon={<Navigation className="h-4 w-4" />}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 hover:opacity-95"
                />
              </div>
            );
          })()}
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      {showMatrix && (
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14]">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-emerald-800/60 dark:bg-[#04120d]/60">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Side-by-Side Route Comparison Matrix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare every Pune transportation option across time, cost, distance, walking, transfers, and convenience.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-emerald-800/60 dark:bg-[#071c14] dark:text-slate-400">
                  <th className="px-4 py-3">Route &amp; Modes</th>
                  <th className="px-4 py-3">Travel Time</th>
                  <th className="px-4 py-3">Est. Fare</th>
                  <th className="px-4 py-3">Distance</th>
                  <th className="px-4 py-3">Transfers</th>
                  <th className="px-4 py-3">Walking</th>
                  <th className="px-4 py-3">Convenience</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/60">
                {allRoutes.map((route) => {
                  const isSelected = route.id === selectedRouteId;
                  return (
                    <tr
                      key={route.id}
                      onClick={() => onSelectRoute(route.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {route.title}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {route.modesUsed.map((m) => (
                            <ModeBadge key={m} mode={m} compact />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                        {route.totalTimeMinutes} min
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-emerald-700 dark:text-emerald-400">
                        ₹{route.totalFareInr}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                        {route.distanceKm} km
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                        {route.transfers}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                        {route.walkingDistanceMeters}m
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            route.convenienceScore >= 80
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : route.convenienceScore >= 65
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {route.convenienceLabel} ({route.convenienceScore}%)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartNavigation(route.id);
                          }}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-500 dark:bg-emerald-600 dark:hover:bg-orange-500"
                        >
                          Navigate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
