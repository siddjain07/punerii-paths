import React, { useState } from 'react';
import {
  CloudRain,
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
    <header className="sticky top-0 z-40 border-b border-emerald-200/70 bg-white/95 backdrop-blur-md transition-colors dark:border-emerald-900/70 dark:bg-[#051610]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 via-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-700/25 transition-transform group-hover:scale-105">
            <Route className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-amber-400 dark:border-[#051610]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Puneri<span className="text-emerald-700 dark:text-emerald-400">Paths</span>
              </span>
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/90 dark:text-emerald-300 2xl:inline-block">
                Pune
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 dark:text-emerald-200/70 2xl:block">
              Smart Multimodal Transit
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
            containerClassName="relative flex items-center gap-0.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-1 dark:border-emerald-800/70 dark:bg-[#082118]"
            pillClassName="bg-white shadow-sm ring-1 ring-emerald-200/70 dark:bg-emerald-600 dark:ring-0"
            buttonClassName="rounded-xl px-2.5 py-1.5 text-xs xl:px-3 xl:text-sm font-semibold whitespace-nowrap"
            activeTextClassName="text-emerald-800 dark:text-white"
            inactiveTextClassName="text-slate-600 hover:text-emerald-700 dark:text-emerald-100/80 dark:hover:text-emerald-300"
          />
        </nav>

        {/* Right Status Pills — Clean aligned borders without duplicate Pune Darshan CTA */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Weather Pill */}
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className={`hidden h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors sm:inline-flex ${
              isRain
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/80 dark:border-emerald-800/70 dark:bg-[#0a261c] dark:text-emerald-100 dark:hover:bg-emerald-900/60'
            }`}
            title={weather.smartSuggestion}
          >
            {isRain ? (
              <CloudRain className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 shrink-0 text-amber-500 dark:text-amber-400" />
            )}
            <span className="whitespace-nowrap">{weather.temperatureC}°C</span>
            <span className="hidden text-emerald-400 dark:text-emerald-700 2xl:inline">•</span>
            <span className="hidden max-w-[100px] truncate 2xl:inline">{weather.conditionLabel}</span>
          </button>

          {/* GPS Pill */}
          <button
            type="button"
            onClick={onRequestGps}
            className={`hidden h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-all md:inline-flex ${
              isLiveGps
                ? 'border-emerald-400 bg-emerald-100 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-900/70 dark:text-emerald-200'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-[#0a261c] dark:text-emerald-300 dark:hover:border-emerald-600'
            }`}
            title="Click to detect current browser GPS location"
          >
            <LocateFixed className="h-3.5 w-3.5 shrink-0" />
            <span className="max-w-[90px] truncate xl:max-w-[110px]">{gpsLabel}</span>
          </button>

          {/* Night Mode Toggle — Toggle Squash */}
          <SquashToggleButton
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-2.5 text-xs font-bold text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-700/70 dark:bg-[#0a261c] dark:text-amber-300 dark:hover:border-emerald-500 dark:hover:bg-emerald-900/60"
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
                <Moon className="h-4 w-4 text-emerald-700" />
                <span className="hidden xl:inline">Night</span>
              </>
            )}
          </SquashToggleButton>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-700/70 dark:bg-[#0a261c] dark:text-emerald-200 dark:hover:border-emerald-500 dark:hover:bg-emerald-900/60"
            aria-label="API and map preferences"
            title="API Keys & Map Preferences"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 text-emerald-800 dark:border-emerald-800 dark:text-emerald-200 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-3 dark:border-emerald-900 dark:bg-[#051610] lg:hidden">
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
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-100/80 dark:hover:bg-emerald-950'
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
                className="flex flex-1 items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-left text-xs font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
              >
                <LocateFixed className="h-4 w-4" />
                <span>GPS: {gpsLabel}</span>
              </button>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:text-amber-300"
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
