import { describe, expect, it } from 'vitest';
import { PUNE_LOCATIONS } from '../data/puneLocations';
import { PUNE_DARSHAN_TOURS } from '../data/puneDarshanData';
import {
  distanceToPolylineMeters,
  filterRoutes,
  generateMultimodalRoutes,
} from './routingEngine';
import { createScenarioWeather } from './weatherService';

describe('PuneriPaths Multimodal Routing Engine', () => {
  const fcRoad = PUNE_LOCATIONS.find((l) => l.id === 'fc-road')!;
  const phoenix = PUNE_LOCATIONS.find((l) => l.id === 'phoenix-marketcity')!;
  const shaniwar = PUNE_LOCATIONS.find((l) => l.id === 'shaniwar-wada')!;
  const dagdusheth = PUNE_LOCATIONS.find((l) => l.id === 'dagdusheth')!;

  it('generates Fastest, Cheapest, and Balanced recommendations for FC Road to Phoenix Marketcity', () => {
    const clearWeather = createScenarioWeather('clear');
    const routes = generateMultimodalRoutes(fcRoad, phoenix, clearWeather);

    expect(routes.length).toBeGreaterThanOrEqual(5);
    expect(routes.some((r) => r.primaryTag === 'fastest')).toBe(true);
    expect(routes.some((r) => r.primaryTag === 'cheapest')).toBe(true);
    expect(routes.some((r) => r.primaryTag === 'balanced')).toBe(true);

    const metroRoute = routes.find((r) => r.modesUsed.includes('metro'));
    expect(metroRoute).toBeDefined();
    expect(metroRoute!.legs.length).toBeGreaterThanOrEqual(2);
    expect(metroRoute!.totalFareInr).toBeGreaterThan(0);
  });

  it('includes walking route for short Pune hops', () => {
    const clearWeather = createScenarioWeather('clear');
    const routes = generateMultimodalRoutes(shaniwar, dagdusheth, clearWeather);

    const walkRoute = routes.find(
      (r) => r.modesUsed.length === 1 && r.modesUsed[0] === 'walk'
    );
    expect(walkRoute).toBeDefined();
    expect(walkRoute!.totalFareInr).toBe(0);
  });

  it('penalizes two-wheeler convenience during heavy rain and favors covered Metro/Cab', () => {
    const clearWeather = createScenarioWeather('clear');
    const rainWeather = createScenarioWeather('heavy-rain');

    const clearRoutes = generateMultimodalRoutes(fcRoad, phoenix, clearWeather);
    const rainRoutes = generateMultimodalRoutes(fcRoad, phoenix, rainWeather);

    const bikeClear = clearRoutes.find((r) => r.id === 'route-bike-direct')!;
    const bikeRain = rainRoutes.find((r) => r.id === 'route-bike-direct')!;
    const cabRain = rainRoutes.find((r) => r.id === 'route-cab-direct')!;

    expect(bikeRain.convenienceScore).toBeLessThan(bikeClear.convenienceScore);
    expect(bikeRain.weatherSuitability).toBe('caution');
    expect(cabRain.weatherSuitability).toBe('ideal');
  });

  it('filters routes by budget, max time, preferred modes, walking, and transfers', () => {
    const clearWeather = createScenarioWeather('clear');
    const routes = generateMultimodalRoutes(fcRoad, phoenix, clearWeather);

    const filtered = filterRoutes(routes, {
      maxBudget: 50,
      maxTime: 90,
      preferredModes: ['metro', 'bus'],
      maxWalkingMeters: 2000,
      maxTransfers: 1,
    });

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((r) => {
      expect(r.totalFareInr).toBeLessThanOrEqual(50);
      expect(r.transfers).toBeLessThanOrEqual(1);
    });
  });

  it('detects off-route deviation distance accurately', () => {
    const polyline: [number, number][] = [
      [18.5228, 73.8414],
      [18.5400, 73.8800],
    ];
    const onRouteDist = distanceToPolylineMeters(
      { lat: 18.5228, lng: 73.8414 },
      polyline
    );
    const offRouteDist = distanceToPolylineMeters(
      { lat: 18.5270, lng: 73.8370 },
      polyline
    );

    expect(onRouteDist).toBe(0);
    expect(offRouteDist).toBeGreaterThan(300);
  });

  it('provides Pune Darshan tours with timings, rates, stops, and valid individual live locations', () => {
    expect(PUNE_DARSHAN_TOURS.length).toBeGreaterThanOrEqual(3);
    const locationIds = new Set(PUNE_LOCATIONS.map((l) => l.id));

    for (const tour of PUNE_DARSHAN_TOURS) {
      expect(tour.departureTime).toBeTruthy();
      expect(tour.returnTime).toBeTruthy();
      expect(tour.adultRateInr).toBeGreaterThan(0);
      expect(tour.stops.length).toBeGreaterThanOrEqual(5);

      for (const stop of tour.stops) {
        expect(stop.arrivalTime).toBeTruthy();
        expect(stop.departureTime).toBeTruthy();
        expect(stop.entryRate).toBeTruthy();
        expect(stop.coordinates.lat).toBeGreaterThan(18.3);
        expect(stop.coordinates.lng).toBeGreaterThan(73.7);
        expect(locationIds.has(stop.locationId)).toBe(true);
      }
    }
  });
});
