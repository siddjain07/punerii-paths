import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  Coordinates,
  RouteOption,
  TransitStop,
} from '../types/transit';
import {
  AQUA_LINE_COORDS,
  PURPLE_LINE_COORDS,
} from '../data/puneTransitNetwork';

interface PuneMapProps {
  route: RouteOption | undefined;
  originCoords: Coordinates;
  originName: string;
  destinationCoords: Coordinates;
  destinationName: string;
  userPosition: Coordinates;
  nearbyStops: Array<{ stop: TransitStop; distanceKm: number }>;
  showMetroLines: boolean;
  isDeviated: boolean;
  mapboxToken?: string;
}

export const PuneMap: React.FC<PuneMapProps> = ({
  route,
  originCoords,
  originName,
  destinationCoords,
  destinationName,
  userPosition,
  nearbyStops,
  showMetroLines,
  isDeviated,
  mapboxToken,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    metroLines: L.LayerGroup;
    routeGroup: L.LayerGroup;
    stopsGroup: L.LayerGroup;
    markersGroup: L.LayerGroup;
    tileLayer: L.TileLayer | null;
  }>({
    metroLines: L.layerGroup(),
    routeGroup: L.layerGroup(),
    stopsGroup: L.layerGroup(),
    markersGroup: L.layerGroup(),
    tileLayer: null,
  });

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [18.5204, 73.8567],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    layersRef.current.metroLines.addTo(map);
    layersRef.current.routeGroup.addTo(map);
    layersRef.current.stopsGroup.addTo(map);
    layersRef.current.markersGroup.addTo(map);

    mapRef.current = map;
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 100);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update tile layer (Mapbox if provided, else Carto Voyager / OSM)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (layersRef.current.tileLayer) {
      map.removeLayer(layersRef.current.tileLayer);
    }

    const tileUrl =
      mapboxToken && mapboxToken.trim().length > 10
        ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${encodeURIComponent(
            mapboxToken.trim()
          )}`
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution:
        mapboxToken && mapboxToken.trim().length > 10
          ? '© Mapbox © OpenStreetMap'
          : '© OpenStreetMap contributors',
    });

    tileLayer.addTo(map);
    layersRef.current.tileLayer = tileLayer;
  }, [mapboxToken]);

  // Draw Pune Metro Purple & Aqua network lines
  useEffect(() => {
    const group = layersRef.current.metroLines;
    group.clearLayers();
    if (!showMetroLines) return;

    L.polyline(PURPLE_LINE_COORDS, {
      color: '#7C3AED',
      weight: 4,
      opacity: 0.38,
      dashArray: '6, 6',
    })
      .bindPopup('<strong>Pune Metro Purple Line</strong><br/>PCMC ↔ Swargate')
      .addTo(group);

    L.polyline(AQUA_LINE_COORDS, {
      color: '#0284C7',
      weight: 4,
      opacity: 0.38,
      dashArray: '6, 6',
    })
      .bindPopup('<strong>Pune Metro Aqua Line</strong><br/>Vanaz ↔ Ramwadi')
      .addTo(group);
  }, [showMetroLines]);

  // Draw active route legs
  useEffect(() => {
    const map = mapRef.current;
    const group = layersRef.current.routeGroup;
    group.clearLayers();
    if (!map) return;

    if (route && route.legs.length > 0) {
      route.legs.forEach((leg) => {
        L.polyline(leg.coordinates, {
          color: leg.color,
          weight: leg.mode === 'walk' ? 4 : 6,
          opacity: 0.92,
          dashArray: leg.mode === 'walk' ? '7, 8' : undefined,
          lineCap: 'round',
          lineJoin: 'round',
        })
          .bindPopup(
            `<div style="font-size:12px;">
              <strong>${leg.label}</strong><br/>
              ${leg.fromName} → ${leg.toName}<br/>
              <span>${leg.durationMinutes} min • ${leg.distanceKm} km • ${
              leg.fareInr > 0 ? `₹${leg.fareInr}` : 'Free'
            }</span>
            </div>`
          )
          .addTo(group);
      });

      const bounds = L.latLngBounds(route.polyline);
      bounds.extend([originCoords.lat, originCoords.lng]);
      bounds.extend([destinationCoords.lat, destinationCoords.lng]);
      map.fitBounds(bounds.pad(0.18), { animate: true });
    } else {
      const bounds = L.latLngBounds([
        [originCoords.lat, originCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
      ]);
      map.fitBounds(bounds.pad(0.25));
    }
  }, [route, originCoords, destinationCoords]);

  // Draw nearby Metro stations & PMPML Bus stops
  useEffect(() => {
    const group = layersRef.current.stopsGroup;
    group.clearLayers();

    nearbyStops.forEach(({ stop, distanceKm }) => {
      const isMetro = stop.type === 'metro';
      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:${
          isMetro ? '#6D28D9' : '#EA580C'
        };color:#fff;font-weight:800;font-size:11px;border:2px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,0.3);">${
          isMetro ? 'M' : 'B'
        }</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      L.marker([stop.coordinates.lat, stop.coordinates.lng], { icon })
        .bindPopup(
          `<div style="font-size:12px;">
            <strong>${stop.name}</strong><br/>
            <span style="color:${stop.lineColor};font-weight:700;">${stop.line}</span><br/>
            <span>${Math.round(distanceKm * 1000)}m from current GPS</span>
          </div>`
        )
        .addTo(group);
    });
  }, [nearbyStops]);

  // Draw Origin, Destination, and Live GPS Marker
  useEffect(() => {
    const group = layersRef.current.markersGroup;
    group.clearLayers();

    const originIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="width:16px;height:16px;border-radius:9999px;background:#6D28D9;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const destIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="width:20px;height:20px;border-radius:9999px;background:#F97316;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const gpsColor = isDeviated ? '#EF4444' : '#10B981';
    const gpsIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span class="gps-pulse-ring" style="position:absolute;width:24px;height:24px;border-radius:9999px;background:${gpsColor};opacity:0.45;"></span>
        <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:${gpsColor};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></span>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker([originCoords.lat, originCoords.lng], { icon: originIcon })
      .bindPopup(`<strong>Start:</strong> ${originName}`)
      .addTo(group);

    L.marker([destinationCoords.lat, destinationCoords.lng], { icon: destIcon })
      .bindPopup(`<strong>Destination:</strong> ${destinationName}`)
      .addTo(group);

    L.marker([userPosition.lat, userPosition.lng], { icon: gpsIcon, zIndexOffset: 500 })
      .bindPopup(
        isDeviated
          ? '<strong>GPS Signal (Off-Route!)</strong><br/>Deviation detected from planned path.'
          : '<strong>Your Live GPS Location</strong>'
      )
      .addTo(group);
  }, [
    originCoords,
    originName,
    destinationCoords,
    destinationName,
    userPosition,
    isDeviated,
  ]);

  return (
    <div
      ref={containerRef}
      className="h-[430px] w-full rounded-3xl border border-slate-200 shadow-inner sm:h-[500px]"
      aria-label="Interactive Pune Transit Map"
    />
  );
};
