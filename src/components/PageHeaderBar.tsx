import React from 'react';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { PageId } from '../types/transit';
import { GlidingPillGroup, SquashToggleButton } from './MotionControls';

interface PageHeaderBarProps {
  activePage: PageId;
  title: string;
  subtitle: string;
  onNavigate: (page: PageId) => void;
}

const SUBPAGE_TABS: Array<{ key: PageId; label: string }> = [
  { key: 'compare', label: 'Compare Routes' },
  { key: 'navigation', label: 'Live Map' },
  { key: 'weather', label: 'Weather' },
  { key: 'darshan', label: 'Pune Darshan' },
];

export const PageHeaderBar: React.FC<PageHeaderBarProps> = ({
  activePage,
  title,
  subtitle,
  onNavigate,
}) => {
  return (
    <div className="border-b border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/70 dark:bg-[#071c14]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <SquashToggleButton
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 shadow-xs transition-colors hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-[#0a261c] dark:text-emerald-200 dark:hover:border-emerald-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </SquashToggleButton>

          <div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-emerald-200/70">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                <Home className="h-3 w-3" />
                <span>Home</span>
              </button>
              <ChevronRight className="h-3 w-3" />
              <span className="text-emerald-700 dark:text-emerald-400">
                {title}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600 dark:text-emerald-100/80">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Quick Layer Switcher — Tap Pill Glide */}
        <GlidingPillGroup
          options={SUBPAGE_TABS.map((t) => ({
            key: t.key,
            value: t.key,
            label: t.label,
          }))}
          activeKey={activePage}
          onSelect={(opt) => onNavigate(opt.value)}
          containerClassName="relative flex flex-wrap items-center gap-1 rounded-xl border border-emerald-200 bg-white p-1 dark:border-emerald-800 dark:bg-[#04120d]"
          pillClassName="bg-emerald-700 shadow-xs dark:bg-emerald-600"
          buttonClassName="rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap"
          activeTextClassName="text-white"
          inactiveTextClassName="text-slate-600 hover:text-emerald-700 dark:text-emerald-200/80 dark:hover:text-white"
        />
      </div>
    </div>
  );
};
