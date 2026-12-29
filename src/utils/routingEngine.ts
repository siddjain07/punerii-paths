import {
  Coordinates,
  PuneLocation,
  RouteFilters,
  RouteLeg,
  RouteOption,
  TransitStop,
  WeatherData,
} from '../types/transit';
import {
  PMPML_BUS_STOPS,
  PUNE_METRO_STATIONS,
} from '../data/puneTransitNetwork';

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Road factor approximates Pune street network winding vs straight-line distance */
export function roadDistanceKm(a: Coordinates, b: Coordinates): number {
  const straight = haversineKm(a, b);
  return Math.max(0.2, Number((straight * 1.24).toFixed(2)));
}

export function findNearestStop(
  point: Coordinates,
  stops: TransitStop[]
): { stop: TransitStop; distanceKm: number } {
  let best = stops[0];
  let minKm = haversineKm(point, best.coordinates);
  for (let i = 1; i < stops.length; i++) {
    const d = haversineKm(point, stops[i].coordinates);
    if (d < minKm) {
      minKm = d;
      best = stops[i];
    }
  }
  return { stop: best, distanceKm: minKm };
}

export function findNearbyStops(
  point: Coordinates,
  stops: TransitStop[],
  limit = 5
): Array<{ stop: TransitStop; distanceKm: number }> {
  return stops
    .map((stop) => ({ stop, distanceKm: haversineKm(point, stop.coordinates) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

/** Build curved road-like waypoint path between two coordinates for realistic map polylines */
function buildSegmentCoords(
  a: Coordinates,
  b: Coordinates,
  archOffset = 0.0012
): [number, number][] {
  const midLat = (a.lat + b.lat) / 2 + archOffset;
  const midLng = (a.lng + b.lng) / 2 - archOffset * 0.7;
  return [
    [a.lat, a.lng],
    [midLat, midLng],
    [b.lat, b.lng],
  ];
}

function getMetroSequence(
  fromStation: TransitStop,
  toStation: TransitStop
): { coords: [number, number][]; stopsCount: number; usedInterchange: boolean } {
  const purple = PUNE_METRO_STATIONS.filter((s) =>
    s.line.includes('Purple')
  );
  const aqua = PUNE_METRO_STATIONS.filter((s) => s.line.includes('Aqua'));
  const civilCourt = PUNE_METRO_STATIONS.find(
    (s) => s.id === 'metro-civil-court'
  )!;

  const pFrom = purple.findIndex((s) => s.id === fromStation.id);
  const pTo = purple.findIndex((s) => s.id === toStation.id);
  if (pFrom !== -1 && pTo !== -1) {
    const step = pFrom <= pTo ? 1 : -1;
    const coords: [number, number][] = [];
    for (let i = pFrom; step > 0 ? i <= pTo : i >= pTo; i += step) {
      coords.push([purple[i].coordinates.lat, purple[i].coordinates.lng]);
    }
    return {
      coords,
      stopsCount: Math.abs(pTo - pFrom),
      usedInterchange: false,
    };
  }

  const aFrom = aqua.findIndex((s) => s.id === fromStation.id);
  const aTo = aqua.findIndex((s) => s.id === toStation.id);
  if (aFrom !== -1 && aTo !== -1) {
    const step = aFrom <= aTo ? 1 : -1;
    const coords: [number, number][] = [];
    for (let i = aFrom; step > 0 ? i <= aTo : i >= aTo; i += step) {
      coords.push([aqua[i].coordinates.lat, aqua[i].coordinates.lng]);
    }
    return {
      coords,
      stopsCount: Math.abs(aTo - aFrom),
      usedInterchange: false,
    };
  }

  // Interchange at Civil Court
  const coords: [number, number][] = [];
  let stopsCount = 0;

  if (pFrom !== -1) {
    const pCivil = purple.findIndex((s) => s.id === civilCourt.id);
    const step1 = pFrom <= pCivil ? 1 : -1;
    for (let i = pFrom; step1 > 0 ? i <= pCivil : i >= pCivil; i += step1) {
      coords.push([purple[i].coordinates.lat, purple[i].coordinates.lng]);
    }
    stopsCount += Math.abs(pCivil - pFrom);
  } else if (aFrom !== -1) {
    const aCivil = aqua.findIndex((s) => s.id === civilCourt.id);
    const step1 = aFrom <= aCivil ? 1 : -1;
    for (let i = aFrom; step1 > 0 ? i <= aCivil : i >= aCivil; i += step1) {
      coords.push([aqua[i].coordinates.lat, aqua[i].coordinates.lng]);
    }
    stopsCount += Math.abs(aCivil - aFrom);
  }

  if (pTo !== -1) {
    const pCivil = purple.findIndex((s) => s.id === civilCourt.id);
    const step2 = pCivil <= pTo ? 1 : -1;
    for (let i = pCivil + step2; step2 > 0 ? i <= pTo : i >= pTo; i += step2) {
      coords.push([purple[i].coordinates.lat, purple[i].coordinates.lng]);
    }
    stopsCount += Math.abs(pTo - pCivil);
  } else if (aTo !== -1) {
    const aCivil = aqua.findIndex((s) => s.id === civilCourt.id);
    const step2 = aCivil <= aTo ? 1 : -1;
    for (let i = aCivil + step2; step2 > 0 ? i <= aTo : i >= aTo; i += step2) {
      coords.push([aqua[i].coordinates.lat, aqua[i].coordinates.lng]);
    }
    stopsCount += Math.abs(aTo - aCivil);
  }

  return { coords, stopsCount: Math.max(1, stopsCount), usedInterchange: true };
}

function calcAutoFare(km: number): number {
  if (km <= 1.5) return 25;
  return Math.round(25 + (km - 1.5) * 17);
}

function calcCabFare(km: number): number {
  if (km <= 2) return 65;
  return Math.round(65 + (km - 2) * 19);
}

function calcMetroFare(stopsCount: number): number {
  if (stopsCount <= 2) return 10;
  if (stopsCount <= 5) return 20;
  if (stopsCount <= 9) return 25;
  return 35;
}

function calcBusFare(km: number): number {
  if (km <= 2) return 5;
  if (km <= 6) return 15;
  if (km <= 12) return 20;
  return 30;
}

function evaluateWeatherForRoute(
  legs: RouteLeg[],
  walkingMeters: number,
  weather: WeatherData
): { suitability: 'ideal' | 'good' | 'caution'; advice: string; penalty: number } {
  const hasOpenVehicle = legs.some((l) => l.mode === 'bike' || l.mode === 'auto');
  const hasBike = legs.some((l) => l.mode === 'bike');
  const isAllCovered = legs.every((l) => l.isCovered || l.mode === 'walk') && walkingMeters <= 500;

  if (weather.condition === 'rain' || weather.condition === 'heavy-rain') {
    if (hasBike) {
      return {
        suitability: 'caution',
        advice: 'Heavy rain alert: Two-wheeler rides face slippery roads & rain exposure.',
        penalty: 28,
      };
    }
    if (walkingMeters > 900) {
      return {
        suitability: 'caution',
        advice: `Rainy conditions (${weather.rainProbability}% chance): Longer ${walkingMeters}m walk exposed to rain.`,
        penalty: 18,
      };
    }
    if (isAllCovered) {
      return {
        suitability: 'ideal',
        advice: 'Rain-smart pick: Covered AC travel with minimal outdoor walking.',
        penalty: -8,
      };
    }
    return {
      suitability: 'good',
      advice: 'Manageable in rain; carry an umbrella for short station transfers.',
      penalty: 6,
    };
  }

  if (weather.condition === 'extreme-heat' || weather.temperatureC >= 35) {
    if (walkingMeters > 800 || hasBike) {
      return {
        suitability: 'caution',
        advice: `Peak heat (${weather.temperatureC}°C): High sun exposure; shaded AC Metro or Cab recommended.`,
        penalty: 20,
      };
    }
    if (!hasOpenVehicle && walkingMeters <= 500) {
      return {
        suitability: 'ideal',
        advice: `Heat-smart pick: Air-conditioned & shaded commute during ${weather.temperatureC}°C heat.`,
        penalty: -6,
      };
    }
  }

  return {
    suitability: walkingMeters <= 700 ? 'ideal' : 'good',
    advice:
      weather.condition === 'clear'
        ? 'Pleasant Pune weather — all transit modes operating smoothly.'
        : 'Comfortable travel conditions along this corridor.',
    penalty: 0,
  };
}

function buildRouteOption(
  id: string,
  title: string,
  subtitle: string,
  legs: RouteLeg[],
  transfers: number,
  convenienceNotes: string[],
  weather: WeatherData
): RouteOption {
  const totalTimeMinutes = Math.max(
    4,
    Math.round(legs.reduce((acc, l) => acc + l.durationMinutes, 0))
  );
  const totalFareInr = Math.round(legs.reduce((acc, l) => acc + l.fareInr, 0));
  const distanceKm = Number(
    legs.reduce((acc, l) => acc + l.distanceKm, 0).toFixed(1)
  );
  const walkingDistanceMeters = Math.round(
    legs
      .filter((l) => l.mode === 'walk')
      .reduce((acc, l) => acc + l.distanceKm * 1000, 0)
  );

  const modesUsed = Array.from(new Set(legs.map((l) => l.mode)));
  const polyline: [number, number][] = [];
  legs.forEach((leg, idx) => {
    leg.coordinates.forEach((pt, pIdx) => {
      if (idx > 0 && pIdx === 0) return;
      polyline.push(pt);
    });
  });

  const weatherEval = evaluateWeatherForRoute(legs, walkingDistanceMeters, weather);

  // Convenience score 0..100
  let score = 90;
  score -= transfers * 9;
  score -= Math.min(25, Math.round(walkingDistanceMeters / 100));
  if (modesUsed.includes('cab') || modesUsed.includes('car')) score += 6;
  if (modesUsed.includes('metro')) score += 5;
  if (modesUsed.includes('bus') && transfers > 0) score -= 4;
  score -= weatherEval.penalty;
  const convenienceScore = Math.max(28, Math.min(99, score));

  const convenienceLabel =
    convenienceScore >= 85
      ? 'Very High'
      : convenienceScore >= 70
      ? 'High'
      : convenienceScore >= 52
      ? 'Moderate'
      : 'Effort-Heavy';

  return {
    id,
    title,
    subtitle,
    primaryTag: null,
    modesUsed,
    isMultimodal: modesUsed.filter((m) => m !== 'walk').length > 1 || transfers > 0,
    totalTimeMinutes,
    totalFareInr,
    distanceKm,
    transfers,
    walkingDistanceMeters,
    convenienceScore,
    convenienceLabel,
    convenienceNotes,
    weatherSuitability: weatherEval.suitability,
    weatherAdvice: weatherEval.advice,
    legs,
    polyline,
  };
}

export function generateMultimodalRoutes(
  origin: PuneLocation,
  destination: PuneLocation,
  weather: WeatherData
): RouteOption[] {
  if (origin.id === destination.id) return [];

  const directRoadKm = roadDistanceKm(origin.coordinates, destination.coordinates);
  const originMetro = findNearestStop(origin.coordinates, PUNE_METRO_STATIONS);
  const destMetro = findNearestStop(destination.coordinates, PUNE_METRO_STATIONS);
  const originBus = findNearestStop(origin.coordinates, PMPML_BUS_STOPS);
  const destBus = findNearestStop(destination.coordinates, PMPML_BUS_STOPS);

  const candidates: RouteOption[] = [];

  // 1. Pune Metro Multimodal (Walk/Auto -> Metro -> Walk/Auto)
  if (originMetro.stop.id !== destMetro.stop.id && directRoadKm >= 1.5) {
    const legs: RouteLeg[] = [];
    const firstMileKm = Number((originMetro.distanceKm * 1.2).toFixed(2));
    const lastMileKm = Number((destMetro.distanceKm * 1.2).toFixed(2));

    // First mile
    if (firstMileKm <= 0.85) {
      legs.push({
        id: 'metro-leg-1',
        mode: 'walk',
        label: 'Walk to Metro',
        fromName: origin.name,
        toName: originMetro.stop.name,
        durationMinutes: Math.max(2, Math.round(firstMileKm * 13)),
        distanceKm: firstMileKm,
        fareInr: 0,
        instructions: `Walk ${Math.round(firstMileKm * 1000)}m to ${originMetro.stop.name}`,
        coordinates: buildSegmentCoords(origin.coordinates, originMetro.stop.coordinates, 0.0005),
        color: '#64748B',
        isCovered: false,
      });
    } else {
      legs.push({
        id: 'metro-leg-1',
        mode: 'auto',
        label: 'Feeder Auto',
        lineOrRoute: 'Metro Feeder Auto',
        fromName: origin.name,
        toName: originMetro.stop.name,
        durationMinutes: Math.max(4, Math.round((firstMileKm / 21) * 60)),
        distanceKm: firstMileKm,
        fareInr: calcAutoFare(firstMileKm),
        instructions: `Take a quick feeder auto (${firstMileKm} km) to ${originMetro.stop.name}`,
        coordinates: buildSegmentCoords(origin.coordinates, originMetro.stop.coordinates, 0.0008),
        color: '#F59E0B',
        isCovered: true,
      });
    }

    // Metro segment
    const metroSeq = getMetroSequence(originMetro.stop, destMetro.stop);
    const metroDistKm = Number(
      (haversineKm(originMetro.stop.coordinates, destMetro.stop.coordinates) * 1.15).toFixed(2)
    );
    const metroDuration = Math.max(
      5,
      Math.round((metroDistKm / 34) * 60) + (metroSeq.usedInterchange ? 5 : 3)
    );

    legs.push({
      id: 'metro-leg-2',
      mode: 'metro',
      label: 'Pune Metro',
      lineOrRoute: metroSeq.usedInterchange
        ? `${originMetro.stop.line} → Civil Court → ${destMetro.stop.line}`
        : originMetro.stop.line,
      fromName: originMetro.stop.name,
      toName: destMetro.stop.name,
      durationMinutes: metroDuration,
      distanceKm: metroDistKm,
      fareInr: calcMetroFare(metroSeq.stopsCount),
      stopsCount: metroSeq.stopsCount,
      instructions: metroSeq.usedInterchange
        ? `Board ${originMetro.stop.line} at ${originMetro.stop.name}, interchange at Civil Court to ${destMetro.stop.line}, exit at ${destMetro.stop.name}`
        : `Board ${originMetro.stop.line} at ${originMetro.stop.name} for ${metroSeq.stopsCount} stops to ${destMetro.stop.name}`,
      coordinates: metroSeq.coords,
      color: '#6D28D9',
      isCovered: true,
    });

    // Last mile
    if (lastMileKm <= 0.85) {
      legs.push({
        id: 'metro-leg-3',
        mode: 'walk',
        label: 'Walk to Destination',
        fromName: destMetro.stop.name,
        toName: destination.name,
        durationMinutes: Math.max(2, Math.round(lastMileKm * 13)),
        distanceKm: lastMileKm,
        fareInr: 0,
        instructions: `Exit ${destMetro.stop.name} & walk ${Math.round(lastMileKm * 1000)}m to ${destination.name}`,
        coordinates: buildSegmentCoords(destMetro.stop.coordinates, destination.coordinates, -0.0005),
        color: '#64748B',
        isCovered: false,
      });
    } else {
      legs.push({
        id: 'metro-leg-3',
        mode: 'bus',
        label: 'PMPML Feeder Bus',
        lineOrRoute: 'Metro Feeder E-Bus',
        fromName: destMetro.stop.name,
        toName: destination.name,
        durationMinutes: Math.max(5, Math.round((lastMileKm / 18) * 60) + 3),
        distanceKm: lastMileKm,
        fareInr: 10,
        instructions: `Take PMPML Metro Feeder bus from ${destMetro.stop.name} to ${destination.name}`,
        coordinates: buildSegmentCoords(destMetro.stop.coordinates, destination.coordinates, -0.0009),
        color: '#EA580C',
        isCovered: true,
      });
    }

    const nonWalkTransfers =
      legs.filter((l) => l.mode !== 'walk').length - 1 + (metroSeq.usedInterchange ? 1 : 0);

    candidates.push(
      buildRouteOption(
        'route-metro-multimodal',
        'Pune Metro Smart Link',
        `${originMetro.stop.name} → ${destMetro.stop.name}`,
        legs,
        Math.max(0, nonWalkTransfers),
        [
          'Traffic-free elevated & underground rail',
          'Air-conditioned stations & coaches',
          metroSeq.usedInterchange ? 'Smooth interchange at Civil Court' : 'Direct single-line Metro ride',
        ],
        weather
      )
    );
  }

  // 2. PMPML City Bus + Walk (Cheapest Public Transit)
  const busWalk1Km = Math.min(0.75, Number((originBus.distanceKm * 1.15).toFixed(2)));
  const busWalk2Km = Math.min(0.75, Number((destBus.distanceKm * 1.15).toFixed(2)));
  const busRideKm = Math.max(1.2, Number((directRoadKm - busWalk1Km - busWalk2Km).toFixed(2)));
  const busRouteLabel =
    destination.id === 'sinhagad-fort'
      ? 'PMPML Route 50 (Sinhagad Express)'
      : destination.id === 'pune-airport' || origin.id === 'pune-airport'
      ? 'PMPML Airport AC Shuttle'
      : 'PMPML Rainbow BRTS / City Bus';

  const busLegs: RouteLeg[] = [
    {
      id: 'bus-leg-1',
      mode: 'walk',
      label: 'Walk to Bus Stop',
      fromName: origin.name,
      toName: originBus.stop.name,
      durationMinutes: Math.max(2, Math.round(busWalk1Km * 13)),
      distanceKm: busWalk1Km,
      fareInr: 0,
      instructions: `Walk ${Math.round(busWalk1Km * 1000)}m to ${originBus.stop.name}`,
      coordinates: buildSegmentCoords(origin.coordinates, originBus.stop.coordinates, 0.0006),
      color: '#64748B',
      isCovered: false,
    },
    {
      id: 'bus-leg-2',
      mode: 'bus',
      label: 'PMPML City Bus',
      lineOrRoute: busRouteLabel,
      fromName: originBus.stop.name,
      toName: destBus.stop.name,
      durationMinutes: Math.max(8, Math.round((busRideKm / 17.5) * 60) + 6),
      distanceKm: busRideKm,
      fareInr: calcBusFare(busRideKm),
      stopsCount: Math.max(3, Math.round(busRideKm * 1.6)),
      instructions: `Board ${busRouteLabel} from ${originBus.stop.name} towards ${destBus.stop.name}`,
      coordinates: buildSegmentCoords(originBus.stop.coordinates, destBus.stop.coordinates, 0.0018),
      color: '#EA580C',
      isCovered: true,
    },
    {
      id: 'bus-leg-3',
      mode: 'walk',
      label: 'Walk to Destination',
      fromName: destBus.stop.name,
      toName: destination.name,
      durationMinutes: Math.max(2, Math.round(busWalk2Km * 13)),
      distanceKm: busWalk2Km,
      fareInr: 0,
      instructions: `Alight at ${destBus.stop.name} & walk ${Math.round(busWalk2Km * 1000)}m to ${destination.name}`,
      coordinates: buildSegmentCoords(destBus.stop.coordinates, destination.coordinates, -0.0006),
      color: '#64748B',
      isCovered: false,
    },
  ];

  candidates.push(
    buildRouteOption(
      'route-pmpml-bus',
      'PMPML Economical Express',
      `${busRouteLabel} • Budget friendly`,
      busLegs,
      0,
      ['Lowest transit fare in Pune', 'Dedicated BRTS lanes on major corridors', 'Zero surge pricing'],
      weather
    )
  );

  // 3. Auto Rickshaw (Direct Metered)
  const autoDuration = Math.max(6, Math.round((directRoadKm / 22.5) * 60) + 3);
  const autoLegs: RouteLeg[] = [
    {
      id: 'auto-leg-1',
      mode: 'auto',
      label: 'Auto Rickshaw',
      lineOrRoute: 'Pune Metered Auto',
      fromName: origin.name,
      toName: destination.name,
      durationMinutes: autoDuration,
      distanceKm: directRoadKm,
      fareInr: calcAutoFare(directRoadKm),
      instructions: `Take a metered Pune Auto Rickshaw directly from ${origin.name} to ${destination.name}`,
      coordinates: buildSegmentCoords(origin.coordinates, destination.coordinates, -0.0014),
      color: '#F59E0B',
      isCovered: true,
    },
  ];

  candidates.push(
    buildRouteOption(
      'route-auto-direct',
      'Direct Auto Rickshaw',
      'Door-to-door Pune meter fare • Zero transfers',
      autoLegs,
      0,
      ['Doorstep pickup & drop', 'No transfers or long walks', 'Weaves smoothly through Peth & arterial roads'],
      weather
    )
  );

  // 4. Bike / Two-Wheeler (Quickest in Pune peak traffic)
  const bikeDuration = Math.max(5, Math.round((directRoadKm / 30) * 60) + 1);
  const bikeFare = Math.max(10, Math.round(directRoadKm * 2.8) + 10);
  const bikeLegs: RouteLeg[] = [
    {
      id: 'bike-leg-1',
      mode: 'bike',
      label: 'Bike / Two-Wheeler',
      lineOrRoute: 'Scooter / Motorcycle',
      fromName: origin.name,
      toName: destination.name,
      durationMinutes: bikeDuration,
      distanceKm: directRoadKm,
      fareInr: bikeFare,
      instructions: `Ride via quickest Pune arterial route (${directRoadKm} km) to ${destination.name}`,
      coordinates: buildSegmentCoords(origin.coordinates, destination.coordinates, 0.0011),
      color: '#10B981',
      isCovered: false,
    },
  ];

  candidates.push(
    buildRouteOption(
      'route-bike-direct',
      'Two-Wheeler Express',
      'Fastest through Pune junctions • Low fuel cost',
      bikeLegs,
      0,
      ['Beats signal bottlenecks in Pune traffic', 'Easy two-wheeler parking near destination', 'Includes estimated fuel + ₹10 parking'],
      weather
    )
  );

  // 5. Taxi / Cab (AC Comfort)
  const cabDuration = Math.max(6, Math.round((directRoadKm / 24) * 60) + 3);
  const cabLegs: RouteLeg[] = [
    {
      id: 'cab-leg-1',
      mode: 'cab',
      label: 'Taxi / AC Cab',
      lineOrRoute: 'AC Sedan / Mini Cab',
      fromName: origin.name,
      toName: destination.name,
      durationMinutes: cabDuration,
      distanceKm: directRoadKm,
      fareInr: calcCabFare(directRoadKm),
      instructions: `Board AC Cab from ${origin.name} directly to ${destination.name}`,
      coordinates: buildSegmentCoords(origin.coordinates, destination.coordinates, 0.0021),
      color: '#0F172A',
      isCovered: true,
    },
  ];

  candidates.push(
    buildRouteOption(
      'route-cab-direct',
      'AC Cab Direct',
      'Weather-proof comfort • Door-to-door',
      cabLegs,
      0,
      ['Full AC protection from heat & monsoon rain', 'Zero walking & zero transfers', 'Luggage-friendly'],
      weather
    )
  );

  // 6. Personal Vehicle (Car)
  const carDuration = Math.max(7, Math.round((directRoadKm / 22) * 60) + 4);
  const carCost = Math.round(directRoadKm * 8.5 + 30);
  const carLegs: RouteLeg[] = [
    {
      id: 'car-leg-1',
      mode: 'car',
      label: 'Personal Vehicle',
      lineOrRoute: 'Private Car',
      fromName: origin.name,
      toName: destination.name,
      durationMinutes: carDuration,
      distanceKm: directRoadKm,
      fareInr: carCost,
      instructions: `Drive personal car via main corridor (${directRoadKm} km) to ${destination.name}`,
      coordinates: buildSegmentCoords(origin.coordinates, destination.coordinates, -0.002),
      color: '#334155',
      isCovered: true,
    },
  ];

  candidates.push(
    buildRouteOption(
      'route-personal-car',
      'Personal Car',
      'Private drive • Includes fuel & parking estimate',
      carLegs,
      0,
      ['Complete schedule flexibility', 'Includes estimated ₹30 Pune parking fee'],
      weather
    )
  );

  // 7. Walking (when within 3.8 km)
  if (directRoadKm <= 3.8) {
    const walkDuration = Math.max(4, Math.round(directRoadKm * 12.5));
    const walkLegs: RouteLeg[] = [
      {
        id: 'walk-leg-1',
        mode: 'walk',
        label: 'Walking',
        lineOrRoute: 'Pedestrian Path',
        fromName: origin.name,
        toName: destination.name,
        durationMinutes: walkDuration,
        distanceKm: directRoadKm,
        fareInr: 0,
        instructions: `Walk ${directRoadKm} km via shaded sidewalks to ${destination.name}`,
        coordinates: buildSegmentCoords(origin.coordinates, destination.coordinates, 0.0004),
        color: '#0D9488',
        isCovered: false,
      },
    ];

    candidates.push(
      buildRouteOption(
        'route-walk-direct',
        'Pedestrian Walk',
        'Zero fare • Eco-friendly Pune stroll',
        walkLegs,
        0,
        ['₹0 travel cost', 'Zero traffic waiting', 'Healthy & emission-free'],
        weather
      )
    );
  }

  // Assign FASTEST, CHEAPEST, BALANCED tags
  const byTime = [...candidates].sort((a, b) => a.totalTimeMinutes - b.totalTimeMinutes);
  const fastest = byTime[0];
  fastest.primaryTag = 'fastest';

  // For Cheapest, prefer lowest fare (prefer public transit over walk if walk isn't viable for long trips, or lowest overall)
  const byFare = [...candidates].sort((a, b) => {
    if (a.totalFareInr !== b.totalFareInr) return a.totalFareInr - b.totalFareInr;
    return a.totalTimeMinutes - b.totalTimeMinutes;
  });
  const cheapest =
    byFare.find((r) => r.id !== fastest.id) ?? byFare[0];
  if (!cheapest.primaryTag) cheapest.primaryTag = 'cheapest';

  // Balanced: optimize normalized time + cost + convenience + weather
  const maxT = Math.max(...candidates.map((c) => c.totalTimeMinutes), 1);
  const maxF = Math.max(...candidates.map((c) => c.totalFareInr), 1);
  const byBalanced = [...candidates].sort((a, b) => {
    const scoreA =
      (a.totalTimeMinutes / maxT) * 0.36 +
      (a.totalFareInr / maxF) * 0.28 +
      (1 - a.convenienceScore / 100) * 0.26 +
      a.transfers * 0.1;
    const scoreB =
      (b.totalTimeMinutes / maxT) * 0.36 +
      (b.totalFareInr / maxF) * 0.28 +
      (1 - b.convenienceScore / 100) * 0.26 +
      b.transfers * 0.1;
    return scoreA - scoreB;
  });

  const balanced =
    byBalanced.find((r) => r.primaryTag === null) ?? byBalanced[0];
  if (!balanced.primaryTag) balanced.primaryTag = 'balanced';

  return candidates;
}

export function filterRoutes(
  routes: RouteOption[],
  filters: RouteFilters
): RouteOption[] {
  return routes.filter((route) => {
    if (route.totalFareInr > filters.maxBudget) return false;
    if (route.totalTimeMinutes > filters.maxTime) return false;
    if (route.walkingDistanceMeters > filters.maxWalkingMeters) return false;
    if (filters.maxTransfers !== null && route.transfers > filters.maxTransfers) {
      return false;
    }
    if (filters.preferredModes.length > 0) {
      const matchesMode = route.modesUsed.some((m) =>
        filters.preferredModes.includes(m)
      );
      if (!matchesMode) return false;
    }
    return true;
  });
}

export function getQuickExplorerEstimate(
  fromCoords: Coordinates,
  dest: PuneLocation,
  weather: WeatherData
): {
  distanceKm: number;
  bestModeSummary: string;
  timeMinutes: number;
  fareRangeInr: string;
} {
  const distanceKm = roadDistanceKm(fromCoords, dest.coordinates);
  const isRainOrHeat =
    weather.condition === 'rain' ||
    weather.condition === 'heavy-rain' ||
    weather.condition === 'extreme-heat';

  if (dest.isMetroAdjacent && distanceKm >= 2.2) {
    const time = Math.max(12, Math.round((distanceKm / 26) * 60) + 6);
    return {
      distanceKm,
      bestModeSummary: isRainOrHeat
        ? 'Pune Metro (Covered AC)'
        : 'Pune Metro + Walk',
      timeMinutes: time,
      fareRangeInr: '₹20 – ₹45',
    };
  }

  if (distanceKm <= 1.2) {
    return {
      distanceKm,
      bestModeSummary: isRainOrHeat ? 'Auto Rickshaw' : 'Walk / Auto',
      timeMinutes: Math.max(5, Math.round(distanceKm * 10)),
      fareRangeInr: '₹0 – ₹25',
    };
  }

  const busFare = calcBusFare(distanceKm);
  const autoFare = calcAutoFare(distanceKm);
  const time = Math.max(12, Math.round((distanceKm / 22) * 60) + 4);
  return {
    distanceKm,
    bestModeSummary: isRainOrHeat ? 'PMPML AC / Auto' : 'PMPML Bus / Auto',
    timeMinutes: time,
    fareRangeInr: `₹${busFare} – ₹${autoFare}`,
  };
}

/** Interpolate coordinate along a polyline given progress 0..1 */
export function interpolateAlongPolyline(
  polyline: [number, number][],
  ratio: number
): Coordinates {
  if (polyline.length === 0) return { lat: 18.5204, lng: 73.8567 };
  if (polyline.length === 1 || ratio <= 0) {
    return { lat: polyline[0][0], lng: polyline[0][1] };
  }
  if (ratio >= 1) {
    const last = polyline[polyline.length - 1];
    return { lat: last[0], lng: last[1] };
  }

  const segmentLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = haversineKm(
      { lat: polyline[i][0], lng: polyline[i][1] },
      { lat: polyline[i + 1][0], lng: polyline[i + 1][1] }
    );
    segmentLengths.push(d);
    total += d;
  }

  if (total === 0) return { lat: polyline[0][0], lng: polyline[0][1] };
  const target = total * ratio;
  let accumulated = 0;

  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (accumulated + segLen >= target) {
      const localRatio = segLen === 0 ? 0 : (target - accumulated) / segLen;
      const lat =
        polyline[i][0] + (polyline[i + 1][0] - polyline[i][0]) * localRatio;
      const lng =
        polyline[i][1] + (polyline[i + 1][1] - polyline[i][1]) * localRatio;
      return { lat, lng };
    }
    accumulated += segLen;
  }

  const last = polyline[polyline.length - 1];
  return { lat: last[0], lng: last[1] };
}

/** Compute minimum distance in meters from user point to any segment of polyline */
export function distanceToPolylineMeters(
  point: Coordinates,
  polyline: [number, number][]
): number {
  if (polyline.length === 0) return 0;
  let minKm = Infinity;
  for (let i = 0; i < polyline.length; i++) {
    const d = haversineKm(point, { lat: polyline[i][0], lng: polyline[i][1] });
    if (d < minKm) minKm = d;
    if (i < polyline.length - 1) {
      const mid: Coordinates = {
        lat: (polyline[i][0] + polyline[i + 1][0]) / 2,
        lng: (polyline[i][1] + polyline[i + 1][1]) / 2,
      };
      const dMid = haversineKm(point, mid);
      if (dMid < minKm) minKm = dMid;
    }
  }
  return Math.round(minKm * 1000);
}
