import React from 'react';
import {
  ArrowRight,
  Bus,
  CloudSun,
  Navigation,
  Scale,
  Sparkles,
} from 'lucide-react';
import { PageId, RouteOption, WeatherData } from '../types/transit';

interface HomeServicesHubProps {
  originName: string;
  destinationName: string;
  routesCount: number;
  activeRoute: RouteOption | undefined;
  weather: WeatherData;
  onNavigate: (page: PageId) => void;
}

export const HomeServicesHub: React.FC<HomeServicesHubProps> = ({
  originName,
  destinationName,
  routesCount,
  activeRoute,
  weather,
  onNavigate,
}) => {
  const cards: Array<{
    page: PageId;
    badge: string;
    title: string;
    description: string;
    meta: string;
    cta: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      page: 'compare',
      badge: 'Route Matrix',
      title: 'Smart Route Comparison',
      description: `Compare ${routesCount} multimodal routes for ${originName} → ${destinationName} with Price/Time Velocity Tilt filters & side-by-side matrix.`,
      meta: activeRoute
        ? `Best balanced: ${activeRoute.totalTimeMinutes} min • ₹${activeRoute.totalFareInr}`
        : 'Fastest, Cheapest & Balanced',
      cta: 'Open Route Comparison',
      icon: <Scale className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />,
      accent:
        'hover:border-emerald-500 dark:hover:border-emerald-400 bg-emerald-50/70 dark:bg-[#082118]',
    },
    {
      page: 'navigation',
      badge: 'Live GPS',
      title: 'Live Map & Turn-by-Turn',
      description:
        'Open the interactive Pune Metro & PMPML transit map with Hold-to-Confirm GPS tracking, ETA, and off-route deviation alerts.',
      meta: 'Nearby Metro & PMPML stops',
      cta: 'Open Live Map Page',
      icon: <Navigation className="h-5 w-5 text-teal-700 dark:text-teal-300" />,
      accent:
        'hover:border-teal-500 dark:hover:border-teal-400 bg-teal-50/60 dark:bg-[#07201b]',
    },
    {
      page: 'darshan',
      badge: 'Guided Circuits',
      title: 'Pune Darshan Explorer',
      description:
        'Dedicated Pune Darshan page with AC E-Bus, Standard & Evening circuits, timings, ticket rates, and individual live stop locations.',
      meta: '3 Tours • Up to 11 Live Stops',
      cta: 'Open Pune Darshan',
      icon: <Bus className="h-5 w-5 text-green-700 dark:text-green-300" />,
      accent:
        'hover:border-green-500 dark:hover:border-green-400 bg-green-50/60 dark:bg-[#082215]',
    },
    {
      page: 'weather',
      badge: 'Live Forecast',
      title: 'Pune Weather Advisory',
      description:
        'Live Pune temperature, rain probability, wind alerts, and smart travel mode guidance with Rain & Heat simulation.',
      meta: `${weather.temperatureC}°C • ${weather.conditionLabel}`,
      cta: 'Open Weather Page',
      icon: <CloudSun className="h-5 w-5 text-amber-600 dark:text-amber-300" />,
      accent:
        'hover:border-emerald-500 dark:hover:border-emerald-400 bg-emerald-50/50 dark:bg-[#092117]',
    },
  ];

  return (
    <section className="bg-white py-14 dark:bg-[#04120d]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Dedicated Travel Pages
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Choose Where You Want to Go Next
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/75">
              Each PuneriPaths tool opens on its own clean, focused page—or jump directly from the navigation bar above.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <button
              key={card.page}
              type="button"
              onClick={() => onNavigate(card.page)}
              className={`group flex flex-col justify-between rounded-3xl border border-emerald-200/80 p-5 text-left shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-[0.98] dark:border-emerald-800/60 ${card.accent}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-100 bg-white shadow-xs dark:border-emerald-800/70 dark:bg-[#051610]">
                    {card.icon}
                  </div>
                  <span className="rounded-full border border-emerald-200/70 bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 shadow-2xs dark:border-emerald-800 dark:bg-[#051610] dark:text-emerald-300">
                    {card.badge}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-extrabold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-emerald-100/75">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 border-t border-emerald-200/60 pt-3 dark:border-emerald-800/60">
                <div className="text-[11px] font-bold text-slate-500 dark:text-emerald-200/70">
                  {card.meta}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 group-hover:gap-2.5 dark:text-emerald-300">
                  <span>{card.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
