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
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Live Weather Integration
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Pune Weather &amp; Smart Travel Advisory
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/75">
            Real-time weather automatically adjusts route recommendations for walking, two-wheelers, Metro &amp; AC cabs.
          </p>
        </div>

        {/* Weather Refresh & Scenario Tester — Tap Pill Glide */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefreshLive}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-[#0a261c] dark:text-emerald-200 dark:hover:border-emerald-500"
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
            containerClassName="relative flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 p-1 dark:border-emerald-800 dark:bg-[#071c14]"
            pillClassName="bg-emerald-700 shadow-xs dark:bg-emerald-600"
            buttonClassName="rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap"
            activeTextClassName="text-white"
            inactiveTextClassName="text-slate-700 hover:text-emerald-800 dark:text-emerald-100/80 dark:hover:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Weather Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#042117] via-emerald-950 to-[#062b1e] p-6 text-white shadow-xl lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-400/20 blur-2xl" />

          <div className="relative flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Pune, Maharashtra • {weather.source}
              </span>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-5xl font-extrabold">
                  {weather.temperatureC}°C
                </span>
                <span className="text-sm font-medium text-emerald-100/80">
                  Feels like {weather.feelsLikeC}°C
                </span>
              </div>
              <p className="mt-1 text-base font-semibold text-emerald-200">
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
              <div className="flex items-center gap-1 text-[11px] text-emerald-100/80">
                <Umbrella className="h-3.5 w-3.5 text-sky-300" />
                <span>Rain Prob.</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.rainProbability}%
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-100/80">
                <Wind className="h-3.5 w-3.5 text-emerald-300" />
                <span>Wind Speed</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.windSpeedKmh} km/h
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-100/80">
                <Droplets className="h-3.5 w-3.5 text-teal-300" />
                <span>Humidity</span>
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {weather.humidity}%
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-emerald-200/60">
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
                : 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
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
                  ? 'border-emerald-400 bg-emerald-50/80 dark:border-emerald-600 dark:bg-[#082118]'
                  : 'border-emerald-200/70 bg-white dark:border-emerald-800/60 dark:bg-[#071c14]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <CloudRain className="h-4 w-4" />
                <span>Rain Strategy</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-emerald-100/75">
                {isRain
                  ? 'Active now: Minimizing walking legs & boosting covered Pune Metro and AC Cab scores.'
                  : 'During rain, PuneriPaths shifts away from bikes & long walks toward covered Metro.'}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isHeat
                  ? 'border-amber-400 bg-amber-50/80 dark:border-amber-600 dark:bg-amber-950/40'
                  : 'border-emerald-200/70 bg-white dark:border-emerald-800/60 dark:bg-[#071c14]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                <Thermometer className="h-4 w-4" />
                <span>Extreme Heat Strategy</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-emerald-100/75">
                {isHeat
                  ? 'Active now: Prioritizing air-conditioned Metro coaches & shaded indoor stations.'
                  : 'Above 35°C, shaded AC Metro and Cab options are highlighted over open autos.'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200/70 bg-white p-4 dark:border-emerald-800/60 dark:bg-[#071c14]">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Current Guidance</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-emerald-100/75">
                {weather.smartSuggestion}
              </p>
              {onOpenCompare && (
                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="mt-3 inline-flex items-center rounded-xl bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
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
