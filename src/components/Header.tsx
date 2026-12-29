import React, { useState } from 'react';
import {
  CloudRain,
  Compass,
  LocateFixed,
  Menu,
  Moon,
  Route,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { PageId, WeatherData } from '../types/transit';
import { GlidingPillGroup, SquashToggleButton } from './MotionControls';

interface HeaderProps {
  activePage: PageId;
  weather: WeatherData;
  gpsLabel: string;
  isLiveGps: boolean;
  isDarkMode: boolean;
  onNavigate: (page: PageId) => void;
  onToggleDarkMode: () => void;
  onRequestGps: () => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{ label: string; page: PageId }> = [
  { label: 'Home', page: 'home' },
  { label: 'Compare Routes', page: 'compare' },
  { label: 'Live Navigation', page: 'navigation' },
  { label: 'Weather', page: 'weather' },
  { label: 'Pune Darshan', page: 'darshan' },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  weather,
  gpsLabel,
  isLiveGps,
  isDarkMode,
  onNavigate,
  onToggleDarkMode,
  onRequestGps,
  onOpenSettings,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRain =
    weather.condition === 'rain' || weather.condition === 'heavy-rain';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left group"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 via-purple-600 to-orange-500 text-white shadow-md shadow-purple-700/20 transition-transform group-hover:scale-105">
            <Route className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-orange-500 dark:border-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Puneri<span className="text-purple-700 dark:text-purple-400">Paths</span>
              </span>
              <span className="hidden rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:bg-orange-950/80 dark:text-orange-300 sm:inline-block">
                Pune
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Smart Multimodal Transit &amp; Navigation
            </p>
          </div>
        </button>

        {/* Desktop Nav — Tap Pill Glide */}
        <nav className="hidden lg:block">
          <GlidingPillGroup
            options={NAV_ITEMS.map((item) => ({
              key: item.page,
              value: item.page,
              label: item.label,
            }))}
            activeKey={activePage}
            onSelect={(opt) => onNavigate(opt.value)}
            containerClassName="relative flex items-center gap-0.5 rounded-2xl bg-slate-100/80 p-1 dark:bg-slate-900"
            pillClassName="bg-white shadow-sm dark:bg-purple-600"
            buttonClassName="rounded-xl px-3 py-1.5 text-sm font-semibold whitespace-nowrap"
            activeTextClassName="text-purple-700 dark:text-white"
            inactiveTextClassName="text-slate-600 hover:text-purple-700 dark:text-slate-300 dark:hover:text-purple-300"
          />
        </nav>

        {/* Right Status Pills */}
        <div className="flex items-center gap-2">
          {/* Weather Pill */}
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
              isRain
                ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
            title={weather.smartSuggestion}
          >
            {isRain ? (
              <CloudRain className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-orange-500" />
            )}
            <span>{weather.temperatureC}°C</span>
            <span className="text-slate-400">•</span>
            <span className="max-w-[110px] truncate">{weather.conditionLabel}</span>
          </button>

          {/* GPS Pill */}
          <button
            type="button"
            onClick={onRequestGps}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all md:inline-flex ${
              isLiveGps
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300 dark:hover:bg-purple-900/60'
            }`}
            title="Click to detect current browser GPS location"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span className="max-w-[125px] truncate">{gpsLabel}</span>
          </button>

          {/* Night Mode Toggle — Toggle Squash */}
          <SquashToggleButton
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-purple-500 dark:hover:bg-slate-800"
            aria-label={isDarkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            title={isDarkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          >
            {isDarkMode ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden xl:inline">Day</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-purple-700" />
                <span className="hidden xl:inline">Night</span>
              </>
            )}
          </SquashToggleButton>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-purple-500 dark:hover:bg-slate-800"
            aria-label="API and map preferences"
            title="API Keys & Map Preferences"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* Pune Darshan Quick CTA */}
          <button
            type="button"
            onClick={() => onNavigate('darshan')}
            className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-500 sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5 text-orange-400 dark:text-orange-300" />
            <span>Pune Darshan</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  onNavigate(item.page);
                  setMobileOpen(false);
                }}
                className={`rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                  activePage === item.page
                    ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                    : 'text-slate-700 hover:bg-purple-50 hover:text-purple-700 dark:text-slate-200 dark:hover:bg-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onRequestGps();
                  setMobileOpen(false);
                }}
                className="flex flex-1 items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-left text-xs font-semibold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
              >
                <LocateFixed className="h-4 w-4" />
                <span>GPS: {gpsLabel}</span>
              </button>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-amber-300"
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{isDarkMode ? 'Day' : 'Night'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
