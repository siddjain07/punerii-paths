import React, { useState } from 'react';
import { Check, KeyRound, Map, CloudSun, Palette, X } from 'lucide-react';
import { THEME_PALETTES } from '../data/themePalettes';
import { ThemePaletteId } from '../types/transit';
import { HoldToConfirmButton } from './MotionControls';

interface SettingsModalProps {
  isOpen: boolean;
  openWeatherKey: string;
  mapboxToken: string;
  themePalette: ThemePaletteId;
  onChangeThemePalette: (palette: ThemePaletteId) => void;
  onClose: () => void;
  onSave: (openWeatherKey: string, mapboxToken: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  openWeatherKey,
  mapboxToken,
  themePalette,
  onChangeThemePalette,
  onClose,
  onSave,
}) => {
  const [owm, setOwm] = useState(openWeatherKey);
  const [mb, setMb] = useState(mapboxToken);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs dark:bg-black/75">
      <div className="w-full max-w-md rounded-3xl border border-emerald-200 bg-white p-6 shadow-2xl dark:border-emerald-800 dark:bg-[#071c14]">
        <div className="flex items-center justify-between border-b border-emerald-100 pb-4 dark:border-emerald-900">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              API &amp; Map Settings (Optional)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/60 dark:hover:text-emerald-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-emerald-100/80">
          PuneriPaths works live out of the box using{' '}
          <strong>Open-Meteo Weather</strong> and{' '}
          <strong>OpenStreetMap</strong> tiles. Optionally add your own
          keys below to switch to OpenWeatherMap or Mapbox vector tiles.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-emerald-100">
              <Palette className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Trending Color Shade (Light &amp; Night)
            </label>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {THEME_PALETTES.map((palette) => {
                const isSelected = palette.id === themePalette;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => onChangeThemePalette(palette.id)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-900/60 dark:text-white'
                        : 'border-emerald-200/80 bg-white text-slate-700 hover:bg-emerald-50/50 dark:border-emerald-800/70 dark:bg-[#05140e] dark:text-slate-200'
                    }`}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white shadow-xs"
                      style={{
                        background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                      }}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                    <span className="truncate text-xs font-bold">{palette.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-emerald-100">
              <CloudSun className="h-4 w-4 text-amber-500" />
              OpenWeatherMap API Key
            </label>
            <input
              type="password"
              value={owm}
              onChange={(e) => setOwm(e.target.value)}
              placeholder="Leave blank for live Open-Meteo"
              className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#05140e] dark:text-emerald-50"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-emerald-100">
              <Map className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Mapbox Access Token
            </label>
            <input
              type="password"
              value={mb}
              onChange={(e) => setMb(e.target.value)}
              placeholder="Leave blank for OpenStreetMap"
              className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#05140e] dark:text-emerald-50"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-emerald-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
          >
            Cancel
          </button>
          <HoldToConfirmButton
            onConfirm={() => {
              onSave(owm, mb);
              onClose();
            }}
            label="Hold to Save Preferences"
            holdingLabel="Saving..."
            confirmedLabel="Saved!"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          />
        </div>
      </div>
    </div>
  );
};
