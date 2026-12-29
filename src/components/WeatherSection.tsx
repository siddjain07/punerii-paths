import React from 'react';
import {
  AlertTriangle,
  CloudRain,
  Droplets,
  Flame,
  RefreshCw,
  ShieldCheck,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
} from 'lucide-react';
import { WeatherCondition, WeatherData } from '../types/transit';
import { GlidingPillGroup } from './MotionControls';

interface WeatherSectionProps {
  weather: WeatherData;
  isLoading: boolean;
  onRefreshLive: () => void;
  onSelectScenario: (scenario: WeatherCondition) => void;
  onOpenCompare?: () => void;
}

export const WeatherSection: React.FC<WeatherSectionProps> = ({
  weather,
  isLoading,
  onRefreshLive,
  onSelectScenario,
  onOpenCompare,
}) => {
  const isRain =
    weather.condition === 'rain' || weather.condition === 'heavy-rain';
  const isHeat = weather.condition === 'extreme-heat';

  return (
    <section
      id="weather"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-purple-700 dark:text-purple-400">
            Live Weather Integration
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Pune Weather &amp; Smart Travel Advisory
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Real-time weather automatically adjusts route recommendations for walking, two-wheelers, Metro &amp; AC cabs.
          </p>
        </div>

        {/* Weather Refresh & Scenario Tester — Tap Pill Glide */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefreshLive}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-purple-500"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
            />
            <span>Sync Live Pune</span>
          </button>
          <GlidingPillGroup
            options={[
              { key: 'rain', label: 'Preview Rain', value: 'rain' as WeatherCondition },
              {
                key: 'extreme-heat',
                label: 'Preview 39°C Heat',
                value: 'extreme-heat' as WeatherCondition,
              },
              { key: 'clear', label: 'Clear Sky', value: 'clear' as WeatherCondition },
            ]}
            activeKey={
              weather.source === 'simulated' ? weather.condition : ''
            }
            onSelect={(opt) => onSelectScenario(opt.value)}
            containerClassName="relative flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
            pillClassName="bg-purple-700 shadow-xs"
            buttonClassName="rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap"
            activeTextClassName="text-white"
            inactiveTextClassName="text-slate-700 hover:text-purple-700 dark:text-slate-300 dark:hover:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Weather Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-6 text-white shadow-xl lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-orange-500/20 blur-2xl" />

          <div className="relative flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-300">
                Pune, Maharashtra • {weather.source}
              </span>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-5xl font-extrabold">
                  {weather.temperatureC}°C
                </span>
                <span className="text-sm font-medium text-slate-300">
                  Feels like {weather.feelsLikeC}°C
                </span>
              </div>
              <p className="mt-1 text-base font-semibold text-purple-200">
                {weather.conditionLabel}
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              {isRain ? (
                <CloudRain className="h-9 w-9 text-sky-300" />
              ) : isHeat ? (
                <Flame className="h-9 w-9 text-orange-400" />
              ) : (
                <Sun className="h-9 w-9 text-amber-300" />
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
            <div>
              <div className="flex items-center gap-1 text-[11px] text-slate-300">
                <Umbrella className="h-3.5 w-3.5 text-sky-300" />
                <span>Rain Prob.</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.rainProbability}%
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] text-slate-300">
                <Wind className="h-3.5 w-3.5 text-purple-300" />
                <span>Wind Speed</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.windSpeedKmh} km/h
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] text-slate-300">
                <Droplets className="h-3.5 w-3.5 text-emerald-300" />
                <span>Humidity</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.humidity}%
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-slate-400">
            Last updated at {weather.updatedAt} IST
          </p>
        </div>

        {/* Weather Alert + Smart Travel Suggestions */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          {/* Weather Alert */}
          <div
            className={`rounded-3xl border p-5 ${
              weather.alertSeverity === 'danger'
                ? 'border-red-200 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200'
                : weather.alertSeverity === 'warning'
                ? 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                : 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {weather.alertSeverity === 'info' ? (
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              <div>
                <h3 className="font-display text-base font-extrabold">
                  {weather.alertTitle}
                </h3>
                <p className="mt-1 text-sm opacity-90">
                  {weather.alertMessage}
                </p>
              </div>
            </div>
          </div>

          {/* Smart Travel Suggestions Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              className={`rounded-2xl border p-4 ${
                isRain
                  ? 'border-purple-300 bg-purple-50/70 dark:border-purple-700 dark:bg-purple-950/40'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-purple-800 dark:text-purple-300">
                <CloudRain className="h-4 w-4" />
                <span>Rain Strategy</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isRain
                  ? 'Active now: Minimizing walking legs & boosting covered Pune Metro and AC Cab scores.'
                  : 'During rain, PuneriPaths shifts away from bikes & long walks toward covered Metro.'}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isHeat
                  ? 'border-orange-300 bg-orange-50/70 dark:border-orange-700 dark:bg-orange-950/40'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-orange-800 dark:text-orange-300">
                <Thermometer className="h-4 w-4" />
                <span>Extreme Heat Strategy</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isHeat
                  ? 'Active now: Prioritizing air-conditioned Metro coaches & shaded indoor stations.'
                  : 'Above 35°C, shaded AC Metro and Cab options are highlighted over open autos.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Current Guidance</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {weather.smartSuggestion}
              </p>
              {onOpenCompare && (
                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="mt-3 inline-flex items-center rounded-xl bg-purple-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-purple-600"
                >
                  Compare Weather-Smart Routes →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
