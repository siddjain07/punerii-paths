import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { PUNE_LOCATIONS } from './data/puneLocations';
import {
  PMPML_BUS_STOPS,
  PUNE_METRO_STATIONS,
} from './data/puneTransitNetwork';
import {
  Coordinates,
  NavigationState,
  PageId,
  RouteFilters,
  ThemePaletteId,
  TravelPreference,
  WeatherCondition,
  WeatherData,
} from './types/transit';
import {
  distanceToPolylineMeters,
  filterRoutes,
  findNearbyStops,
  generateMultimodalRoutes,
  haversineKm,
  interpolateAlongPolyline,
} from './utils/routingEngine';
import {
  createScenarioWeather,
  fetchLivePuneWeather,
  getCachedPuneWeather,
} from './utils/weatherService';
import { Header } from './components/Header';
import { HeroPlanner } from './components/HeroPlanner';
import { HomeServicesHub } from './components/HomeServicesHub';
import { PageHeaderBar } from './components/PageHeaderBar';
import { Footer } from './components/Footer';

const RouteComparisonSection = lazy(() =>
  import('./components/RouteComparisonSection').then((m) => ({
    default: m.RouteComparisonSection,
  }))
);
const LiveNavigationSection = lazy(() =>
  import('./components/LiveNavigationSection').then((m) => ({
    default: m.LiveNavigationSection,
  }))
);
const WeatherSection = lazy(() =>
  import('./components/WeatherSection').then((m) => ({
    default: m.WeatherSection,
  }))
);
const PuneDarshanSection = lazy(() =>
  import('./components/PuneDarshanSection').then((m) => ({
    default: m.PuneDarshanSection,
  }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({
    default: m.SettingsModal,
  }))
);

function PageSectionLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-48 animate-pulse rounded-3xl border border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-[#071c14]" />
    </div>
  );
}

const VALID_PAGES: PageId[] = [
  'home',
  'compare',
  'navigation',
  'weather',
  'darshan',
];

function getPageFromHash(): PageId {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_PAGES.includes(raw as PageId)) {
    return raw as PageId;
  }
  return 'home';
}

const DEFAULT_FILTERS: RouteFilters = {
  maxBudget: 900,
  maxTime: 150,
  preferredModes: [],
  maxWalkingMeters: 5000,
  maxTransfers: null,
};

export function App() {
  const [activePage, setActivePage] = useState<PageId>(() => getPageFromHash());
  const [originId, setOriginId] = useState<string>('fc-road');
  const [destinationId, setDestinationId] = useState<string>('phoenix-marketcity');
  const [preference] = useState<TravelPreference>('balanced');
  const [filters, setFilters] = useState<RouteFilters>(DEFAULT_FILTERS);

  // Weather state
  const [openWeatherKey, setOpenWeatherKey] = useState<string>(() => {
    return localStorage.getItem('puneripaths_owm_key') ?? '';
  });
  const [mapboxToken, setMapboxToken] = useState<string>(() => {
    return localStorage.getItem('puneripaths_mapbox_token') ?? '';
  });
  const [weather, setWeather] = useState<WeatherData>(
    () => getCachedPuneWeather() ?? createScenarioWeather('partly-cloudy')
  );
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);

  // GPS, Theme & Settings modal state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('puneripaths_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  const [themePalette, setThemePalette] = useState<ThemePaletteId>(() => {
    const saved = localStorage.getItem('puneripaths_palette') as ThemePaletteId | null;
    if (saved && ['emerald', 'ocean', 'cobalt', 'sunset', 'rose'].includes(saved)) {
      return saved;
    }
    return 'emerald';
  });
  const [isLiveGps, setIsLiveGps] = useState(false);
  const [gpsLabel, setGpsLabel] = useState('Pune Central (Demo GPS)');
  const [showMetroLines, setShowMetroLines] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('puneripaths_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themePalette);
    localStorage.setItem('puneripaths_palette', themePalette);
  }, [themePalette]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId) => {
    setActivePage(page);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const origin = useMemo(
    () => PUNE_LOCATIONS.find((l) => l.id === originId) ?? PUNE_LOCATIONS[0],
    [originId]
  );
  const destination = useMemo(
    () =>
      PUNE_LOCATIONS.find((l) => l.id === destinationId) ?? PUNE_LOCATIONS[1],
    [destinationId]
  );

  // Fetch live Pune weather on mount or key update (uses 5-min session cache for fast reloads)
  const refreshLiveWeather = useCallback(
    async (force = false) => {
      if (!force) {
        const cached = getCachedPuneWeather();
        if (cached) {
          setWeather(cached);
          return;
        }
      }
      setIsWeatherLoading(true);
      const live = await fetchLivePuneWeather(openWeatherKey);
      setWeather(live);
      setIsWeatherLoading(false);
    },
    [openWeatherKey]
  );

  useEffect(() => {
    void refreshLiveWeather(false);
  }, [refreshLiveWeather]);

  // Compute routes
  const allRoutes = useMemo(
    () => generateMultimodalRoutes(origin, destination, weather),
    [origin, destination, weather]
  );

  const filteredRoutes = useMemo(
    () => filterRoutes(allRoutes, filters),
    [allRoutes, filters]
  );

  const [selectedRouteId, setSelectedRouteId] = useState<string>('');

  // Keep selectedRouteId aligned with preference when origin/destination/preference changes
  useEffect(() => {
    const preferred =
      allRoutes.find((r) => r.primaryTag === preference) ?? allRoutes[0];
    if (preferred) {
      setSelectedRouteId(preferred.id);
    }
  }, [allRoutes, preference]);

  const activeRoute = useMemo(
    () =>
      allRoutes.find((r) => r.id === selectedRouteId) ??
      allRoutes[0] ??
      undefined,
    [allRoutes, selectedRouteId]
  );

  const alternativeRoutes = useMemo(
    () => allRoutes.filter((r) => r.id !== activeRoute?.id),
    [allRoutes, activeRoute]
  );

  // Navigation state
  const [navState, setNavState] = useState<NavigationState>({
    isActive: false,
    isPaused: false,
    currentStepIndex: 0,
    progressRatio: 0,
    userPosition: origin.coordinates,
    distanceRemainingKm: activeRoute?.distanceKm ?? 0,
    etaMinutes: activeRoute?.totalTimeMinutes ?? 0,
    isDeviated: false,
    deviationMeters: 0,
  });

  // Reset navigation state when origin or activeRoute changes
  useEffect(() => {
    setNavState({
      isActive: false,
      isPaused: false,
      currentStepIndex: 0,
      progressRatio: 0,
      userPosition: origin.coordinates,
      distanceRemainingKm: activeRoute?.distanceKm ?? 0,
      etaMinutes: activeRoute?.totalTimeMinutes ?? 0,
      isDeviated: false,
      deviationMeters: 0,
    });
  }, [origin.coordinates, activeRoute?.id, activeRoute?.distanceKm, activeRoute?.totalTimeMinutes]);

  const updateProgressAlongRoute = useCallback(
    (nextRatio: number) => {
      if (!activeRoute) return;
      const clamped = Math.max(0, Math.min(1, nextRatio));
      const pos = interpolateAlongPolyline(activeRoute.polyline, clamped);
      const stepIdx = Math.min(
        activeRoute.legs.length - 1,
        Math.floor(clamped * activeRoute.legs.length)
      );

      setNavState((prev) => ({
        ...prev,
        progressRatio: clamped,
        userPosition: pos,
        currentStepIndex: stepIdx,
        distanceRemainingKm: Number(
          (activeRoute.distanceKm * (1 - clamped)).toFixed(1)
        ),
        etaMinutes: Math.max(
          0,
          Math.round(activeRoute.totalTimeMinutes * (1 - clamped))
        ),
        isDeviated: false,
        deviationMeters: 0,
        isActive: clamped >= 1 ? false : prev.isActive,
      }));
    },
    [activeRoute]
  );

  // Auto-advance simulated live route tracking when navigation is active
  useEffect(() => {
    if (!navState.isActive || navState.isPaused || navState.isDeviated || !activeRoute) {
      return;
    }

    const timer = window.setInterval(() => {
      setNavState((prev) => {
        if (!prev.isActive || prev.isPaused || prev.isDeviated) return prev;
        const nextRatio = Math.min(1, prev.progressRatio + 0.04);
        const pos = interpolateAlongPolyline(activeRoute.polyline, nextRatio);
        const stepIdx = Math.min(
          activeRoute.legs.length - 1,
          Math.floor(nextRatio * activeRoute.legs.length)
        );
        return {
          ...prev,
          progressRatio: nextRatio,
          userPosition: pos,
          currentStepIndex: stepIdx,
          distanceRemainingKm: Number(
            (activeRoute.distanceKm * (1 - nextRatio)).toFixed(1)
          ),
          etaMinutes: Math.max(
            0,
            Math.round(activeRoute.totalTimeMinutes * (1 - nextRatio))
          ),
          isActive: nextRatio < 1,
        };
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, [navState.isActive, navState.isPaused, navState.isDeviated, activeRoute]);

  const handleRequestGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsLabel(`${origin.area} (GPS Fallback)`);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: Coordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        // Check if within ~50km of Pune center; otherwise keep Pune coords & find nearest hub
        const distFromPune = haversineKm(coords, {
          lat: 18.5204,
          lng: 73.8567,
        });

        if (distFromPune <= 55) {
          let nearestLoc = PUNE_LOCATIONS[0];
          let minD = Infinity;
          for (const loc of PUNE_LOCATIONS) {
            const d = haversineKm(coords, loc.coordinates);
            if (d < minD) {
              minD = d;
              nearestLoc = loc;
            }
          }
          setOriginId(nearestLoc.id);
          setIsLiveGps(true);
          setGpsLabel(`Live GPS (${nearestLoc.area})`);
          setNavState((prev) => ({
            ...prev,
            userPosition: coords,
          }));
        } else {
          // User is outside Pune (e.g., remote browser): inform via label & use Pune origin
          setIsLiveGps(false);
          setGpsLabel(`Pune Preview (${origin.area})`);
          setNavState((prev) => ({
            ...prev,
            userPosition: origin.coordinates,
          }));
        }
      },
      () => {
        setIsLiveGps(false);
        setGpsLabel(`${origin.area} (Simulated)`);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleStartNavigation = (routeId?: string) => {
    if (routeId) {
      setSelectedRouteId(routeId);
    }
    const targetRoute =
      allRoutes.find((r) => r.id === (routeId ?? selectedRouteId)) ??
      activeRoute;
    if (!targetRoute) return;

    setNavState({
      isActive: true,
      isPaused: false,
      currentStepIndex: 0,
      progressRatio: 0.05,
      userPosition: interpolateAlongPolyline(targetRoute.polyline, 0.05),
      distanceRemainingKm: Number((targetRoute.distanceKm * 0.95).toFixed(1)),
      etaMinutes: Math.max(1, Math.round(targetRoute.totalTimeMinutes * 0.95)),
      isDeviated: false,
      deviationMeters: 0,
    });

    navigateTo('navigation');
  };

  const handleSimulateDeviation = () => {
    if (!activeRoute) return;
    const basePos = interpolateAlongPolyline(
      activeRoute.polyline,
      Math.max(0.2, navState.progressRatio)
    );
    const deviatedPos: Coordinates = {
      lat: basePos.lat + 0.0042,
      lng: basePos.lng - 0.0038,
    };
    const devMeters = distanceToPolylineMeters(
      deviatedPos,
      activeRoute.polyline
    );
    setNavState((prev) => ({
      ...prev,
      isActive: true,
      isPaused: false,
      userPosition: deviatedPos,
      isDeviated: devMeters > 150,
      deviationMeters: devMeters,
    }));
  };

  const handleSwitchAlternative = (routeId: string) => {
    setSelectedRouteId(routeId);
    const nextRoute = allRoutes.find((r) => r.id === routeId);
    if (!nextRoute) return;
    setNavState({
      isActive: true,
      isPaused: false,
      currentStepIndex: 0,
      progressRatio: 0.1,
      userPosition: interpolateAlongPolyline(nextRoute.polyline, 0.1),
      distanceRemainingKm: Number((nextRoute.distanceKm * 0.9).toFixed(1)),
      etaMinutes: Math.max(1, Math.round(nextRoute.totalTimeMinutes * 0.9)),
      isDeviated: false,
      deviationMeters: 0,
    });
  };

  const handleSelectDarshanDestination = (locationId: string) => {
    if (locationId === originId) {
      // Pick a different origin so route comparison works immediately
      const fallbackOrigin =
        PUNE_LOCATIONS.find((l) => l.id !== locationId)?.id ?? 'fc-road';
      setOriginId(fallbackOrigin);
    }
    setDestinationId(locationId);
    navigateTo('compare');
  };

  const handleTapDestinationPhoto = (locationId: string) => {
    // Route from Current Location / active starting point (still changeable!)
    // to the tapped landmark and open the live map directly on the default route.
    if (locationId === originId) {
      const altOrigin =
        PUNE_LOCATIONS.find((l) => l.id !== locationId)?.id ?? 'fc-road';
      setOriginId(altOrigin);
    }
    setDestinationId(locationId);

    const originLoc =
      PUNE_LOCATIONS.find(
        (l) =>
          l.id ===
          (locationId === originId
            ? PUNE_LOCATIONS.find((x) => x.id !== locationId)?.id ?? 'fc-road'
            : originId)
      ) ?? origin;
    const destLoc =
      PUNE_LOCATIONS.find((l) => l.id === locationId) ?? destination;

    const computed = generateMultimodalRoutes(originLoc, destLoc, weather);
    const defaultRoute =
      computed.find((r) => r.primaryTag === 'balanced') ??
      computed[0] ??
      undefined;

    if (defaultRoute) {
      setSelectedRouteId(defaultRoute.id);
      setNavState({
        isActive: false,
        isPaused: false,
        currentStepIndex: 0,
        progressRatio: 0,
        userPosition: originLoc.coordinates,
        distanceRemainingKm: defaultRoute.distanceKm,
        etaMinutes: defaultRoute.totalTimeMinutes,
        isDeviated: false,
        deviationMeters: 0,
      });
    }

    navigateTo('navigation');
  };

  const nearbyMetro = useMemo(
    () => findNearbyStops(navState.userPosition, PUNE_METRO_STATIONS, 4),
    [navState.userPosition]
  );
  const nearbyBus = useMemo(
    () => findNearbyStops(navState.userPosition, PMPML_BUS_STOPS, 4),
    [navState.userPosition]
  );

  const pageMeta: Record<Exclude<PageId, 'home'>, { title: string; subtitle: string }> = {
    compare: {
      title: 'Compare Routes',
      subtitle: `${origin.name} → ${destination.name} • Side-by-side multimodal options`,
    },
    navigation: {
      title: 'Live Navigation',
      subtitle: `Active map: ${origin.name} → ${destination.name}`,
    },
    weather: {
      title: 'Live Pune Weather',
      subtitle: `${weather.temperatureC}°C • ${weather.conditionLabel} — Smart travel impact`,
    },
    darshan: {
      title: 'Pune Darshan',
      subtitle: 'Guided AC E-Bus, Standard & Evening circuits with individual live stops',
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 transition-colors duration-200 dark:bg-[#04120d] dark:text-slate-100">
      <Header
        activePage={activePage}
        weather={weather}
        gpsLabel={gpsLabel}
        isLiveGps={isLiveGps}
        isDarkMode={isDarkMode}
        themePalette={themePalette}
        onNavigate={navigateTo}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onChangeThemePalette={setThemePalette}
        onRequestGps={handleRequestGps}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main key={activePage} className="page-layer-enter flex-1">
        {activePage === 'home' && (
          <>
            <HeroPlanner
              locations={PUNE_LOCATIONS}
              originId={originId}
              destinationId={destinationId}
              originCoords={origin.coordinates}
              destinationCoords={destination.coordinates}
              userPosition={navState.userPosition}
              activeRoute={activeRoute}
              weather={weather}
              mapboxToken={mapboxToken}
              onChangeOrigin={setOriginId}
              onChangeDestination={setDestinationId}
              onSwapLocations={() => {
                setOriginId(destinationId);
                setDestinationId(originId);
              }}
              onUseCurrentLocation={handleRequestGps}
              onPlanSubmit={() => navigateTo('compare')}
              onTapDestinationPhoto={handleTapDestinationPhoto}
              onNavigate={navigateTo}
            />

            <HomeServicesHub
              originName={origin.name}
              destinationName={destination.name}
              routesCount={allRoutes.length}
              activeRoute={activeRoute}
              weather={weather}
              onNavigate={navigateTo}
            />
          </>
        )}

        {activePage !== 'home' && (
          <PageHeaderBar
            activePage={activePage}
            title={pageMeta[activePage].title}
            subtitle={pageMeta[activePage].subtitle}
            onNavigate={navigateTo}
          />
        )}

        <Suspense fallback={<PageSectionLoader />}>
          {activePage === 'compare' && (
            <RouteComparisonSection
              originName={origin.name}
              destinationName={destination.name}
              allRoutes={allRoutes}
              filteredRoutes={filteredRoutes}
              selectedRouteId={activeRoute?.id ?? ''}
              preference={preference}
              filters={filters}
              onSelectRoute={setSelectedRouteId}
              onStartNavigation={(id) => handleStartNavigation(id)}
              onUpdateFilters={setFilters}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            />
          )}

          {activePage === 'navigation' && (
            <LiveNavigationSection
              route={activeRoute}
              allRoutes={allRoutes}
              alternativeRoutes={alternativeRoutes}
              locations={PUNE_LOCATIONS}
              originId={originId}
              destinationId={destinationId}
              originCoords={origin.coordinates}
              originName={origin.name}
              destinationCoords={destination.coordinates}
              destinationName={destination.name}
              navState={navState}
              nearbyMetro={nearbyMetro}
              nearbyBus={nearbyBus}
              showMetroLines={showMetroLines}
              mapboxToken={mapboxToken}
              onChangeOrigin={setOriginId}
              onChangeDestination={setDestinationId}
              onSelectRoute={setSelectedRouteId}
              onToggleMetroLines={() => setShowMetroLines((v) => !v)}
              onStartNavigation={() => handleStartNavigation()}
              onPauseResume={() =>
                setNavState((prev) => ({ ...prev, isPaused: !prev.isPaused }))
              }
              onStopNavigation={() =>
                setNavState((prev) => ({
                  ...prev,
                  isActive: false,
                  isPaused: false,
                  isDeviated: false,
                }))
              }
              onAdvanceStep={() =>
                updateProgressAlongRoute(
                  navState.progressRatio >= 0.95 ? 0 : navState.progressRatio + 0.25
                )
              }
              onSimulateDeviation={handleSimulateDeviation}
              onSwitchAlternative={handleSwitchAlternative}
              onDetectRealGps={handleRequestGps}
            />
          )}

          {activePage === 'weather' && (
            <WeatherSection
              weather={weather}
              isLoading={isWeatherLoading}
              onRefreshLive={() => void refreshLiveWeather(true)}
              onSelectScenario={(scenario: WeatherCondition) =>
                setWeather(createScenarioWeather(scenario))
              }
              onOpenCompare={() => navigateTo('compare')}
            />
          )}

          {activePage === 'darshan' && (
            <PuneDarshanSection
              userPosition={navState.userPosition}
              onSelectStopAsDestination={handleSelectDarshanDestination}
            />
          )}
        </Suspense>
      </main>

      <Footer onNavigate={navigateTo} />

      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            isOpen={isSettingsOpen}
            openWeatherKey={openWeatherKey}
            mapboxToken={mapboxToken}
            themePalette={themePalette}
            onChangeThemePalette={setThemePalette}
            onClose={() => setIsSettingsOpen(false)}
            onSave={(owm, mb) => {
              setOpenWeatherKey(owm);
              setMapboxToken(mb);
              localStorage.setItem('puneripaths_owm_key', owm);
              localStorage.setItem('puneripaths_mapbox_token', mb);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
