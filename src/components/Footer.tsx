import React from 'react';
import { Route } from 'lucide-react';
import { PageId } from '../types/transit';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-emerald-900/50 bg-[#04120d] text-emerald-100/80">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white">
              <Route className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold text-white">
                Puneri<span className="text-emerald-400">Paths</span>
              </div>
              <p className="text-xs text-emerald-200/70">
                Smart Multimodal Transportation &amp; Navigation Platform for Pune
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-emerald-200/75">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-emerald-300"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="hover:text-emerald-300"
            >
              Compare Routes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('navigation')}
              className="hover:text-emerald-300"
            >
              Live Navigation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('weather')}
              className="hover:text-emerald-300"
            >
              Live Weather
            </button>
            <button
              type="button"
              onClick={() => onNavigate('darshan')}
              className="hover:text-emerald-300"
            >
              Pune Darshan
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-emerald-900/60 pt-6 text-[11px] text-emerald-200/55 sm:flex-row">
          <p>
            Covers Pune Metro (Purple &amp; Aqua Lines), PMPML City Buses &amp; BRTS, Metered Auto Rickshaw, Cab, Two-Wheeler, Car &amp; Walking.
          </p>
          <p>Built for Pune Commuters &amp; Explorers</p>
        </div>
      </div>
    </footer>
  );
};
