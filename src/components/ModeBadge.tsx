import React from 'react';
import {
  Bike,
  Bus,
  Car,
  CarTaxiFront,
  Footprints,
  TrainFront,
  Navigation,
} from 'lucide-react';
import { TransportMode } from '../types/transit';

export const MODE_META: Record<
  TransportMode,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    hex: string;
  }
> = {
  metro: {
    label: 'Pune Metro',
    shortLabel: 'Metro',
    bgClass: 'bg-purple-50 dark:bg-purple-950/60',
    textClass: 'text-purple-700 dark:text-purple-300',
    borderClass: 'border-purple-200 dark:border-purple-800',
    hex: '#6D28D9',
  },
  bus: {
    label: 'PMPML Bus',
    shortLabel: 'PMPML',
    bgClass: 'bg-orange-50 dark:bg-orange-950/60',
    textClass: 'text-orange-700 dark:text-orange-300',
    borderClass: 'border-orange-200 dark:border-orange-800',
    hex: '#EA580C',
  },
  auto: {
    label: 'Auto Rickshaw',
    shortLabel: 'Auto',
    bgClass: 'bg-amber-50 dark:bg-amber-950/60',
    textClass: 'text-amber-800 dark:text-amber-300',
    borderClass: 'border-amber-200 dark:border-amber-800',
    hex: '#D97706',
  },
  cab: {
    label: 'Taxi / Cab',
    shortLabel: 'Cab',
    bgClass: 'bg-slate-100 dark:bg-slate-800',
    textClass: 'text-slate-900 dark:text-slate-100',
    borderClass: 'border-slate-300 dark:border-slate-700',
    hex: '#0F172A',
  },
  walk: {
    label: 'Walking',
    shortLabel: 'Walk',
    bgClass: 'bg-teal-50 dark:bg-teal-950/60',
    textClass: 'text-teal-700 dark:text-teal-300',
    borderClass: 'border-teal-200 dark:border-teal-800',
    hex: '#0D9488',
  },
  car: {
    label: 'Personal Vehicle',
    shortLabel: 'Car',
    bgClass: 'bg-indigo-50 dark:bg-indigo-950/60',
    textClass: 'text-indigo-800 dark:text-indigo-300',
    borderClass: 'border-indigo-200 dark:border-indigo-800',
    hex: '#3730A3',
  },
  bike: {
    label: 'Bike / Two-Wheeler',
    shortLabel: 'Bike',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/60',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-200 dark:border-emerald-800',
    hex: '#059669',
  },
};

export const ModeIcon: React.FC<{
  mode: TransportMode;
  className?: string;
}> = ({ mode, className = 'w-4 h-4' }) => {
  switch (mode) {
    case 'metro':
      return <TrainFront className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'auto':
      return <Navigation className={className} />;
    case 'cab':
      return <CarTaxiFront className={className} />;
    case 'walk':
      return <Footprints className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'bike':
      return <Bike className={className} />;
  }
};

export const ModeBadge: React.FC<{
  mode: TransportMode;
  compact?: boolean;
}> = ({ mode, compact = false }) => {
  const meta = MODE_META[mode];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      <ModeIcon mode={mode} className="w-3.5 h-3.5 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};
