import React, { useState } from 'react';
import { KeyRound, Map, CloudSun, X } from 'lucide-react';
import { HoldToConfirmButton } from './MotionControls';

interface SettingsModalProps {
  isOpen: boolean;
  openWeatherKey: string;
  mapboxToken: string;
  onClose: () => void;
  onSave: (openWeatherKey: string, mapboxToken: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  openWeatherKey,
  mapboxToken,
  onClose,
  onSave,
}) => {
  const [owm, setOwm] = useState(openWeatherKey);
  const [mb, setMb] = useState(mapboxToken);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs dark:bg-black/70">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-purple-700 dark:text-purple-400" />
            <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              API &amp; Map Settings (Optional)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          PuneriPaths works live out of the box using{' '}
          <strong>Open-Meteo Weather</strong> and{' '}
          <strong>OpenStreetMap</strong> tiles. Optionally add your own
          keys below to switch to OpenWeatherMap or Mapbox vector tiles.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <CloudSun className="h-4 w-4 text-orange-500" />
              OpenWeatherMap API Key
            </label>
            <input
              type="password"
              value={owm}
              onChange={(e) => setOwm(e.target.value)}
              placeholder="Leave blank for live Open-Meteo"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Map className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              Mapbox Access Token
            </label>
            <input
              type="password"
              value={mb}
              onChange={(e) => setMb(e.target.value)}
              placeholder="Leave blank for OpenStreetMap"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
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
            className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-800"
          />
        </div>
      </div>
    </div>
  );
};
