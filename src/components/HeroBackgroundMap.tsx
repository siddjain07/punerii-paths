import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Coordinates, RouteOption } from '../types/transit';
import {
  AQUA_LINE_COORDS,
  PURPLE_LINE_COORDS,
} from '../data/puneTransitNetwork';

interface HeroBackgroundMapProps {
  originCoords: Coordinates;
  destinationCoords: Coordinates;
  activeRoute: RouteOption | undefined;
  mapboxToken?: string;
}

/**
 * Full-bleed atmospheric Pune map rendered behind the Hero section,
 * inspired by the template's scenic map/route backdrop.
 */
export const HeroBackgroundMap: React.FC<HeroBackgroundMapProps> = ({
  originCoords,
  destinationCoords,
  activeRoute,
  mapboxToken,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.LayerGroup>(L.layerGroup());
  const tileRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [18.524, 73.862],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });

    overlayRef.current.addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);

    const tileUrl =
      mapboxToken && mapboxToken.trim().length > 10
        ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${encodeURIComponent(
            mapboxToken.trim()
          )}`
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const layer = L.tileLayer(tileUrl, { maxZoom: 18 }).addTo(map);
    tileRef.current = layer;
  }, [mapboxToken]);

  useEffect(() => {
    const map = mapRef.current;
    const group = overlayRef.current;
    if (!map) return;
    group.clearLayers();

    // Subtle Pune Metro backbone lines
    L.polyline(PURPLE_LINE_COORDS, {
      color: '#10B981',
      weight: 3,
      opacity: 0.45,
      dashArray: '5, 7',
    }).addTo(group);

    L.polyline(AQUA_LINE_COORDS, {
      color: '#14B8A6',
      weight: 3,
      opacity: 0.45,
      dashArray: '5, 7',
    }).addTo(group);

    // Highlight active route path cleanly in the backdrop
    const pathCoords: [number, number][] =
      activeRoute && activeRoute.polyline.length > 1
        ? activeRoute.polyline
        : [
            [originCoords.lat, originCoords.lng],
            [destinationCoords.lat, destinationCoords.lng],
          ];

    L.polyline(pathCoords, {
      color: '#F97316',
      weight: 4.5,
      opacity: 0.9,
      dashArray: '8, 8',
      lineCap: 'round',
    }).addTo(group);

    const startIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="position:relative;width:18px;height:18px;display:flex;align-items:center;justify-content:center;">
        <span class="gps-pulse-ring" style="position:absolute;width:20px;height:20px;border-radius:9999px;background:#34D399;opacity:0.55;"></span>
        <span style="position:relative;width:11px;height:11px;border-radius:9999px;background:#10B981;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></span>
      </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const destIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="width:16px;height:16px;border-radius:9999px;background:#F97316;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,0.45);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    L.marker([originCoords.lat, originCoords.lng], { icon: startIcon }).addTo(group);
    L.marker([destinationCoords.lat, destinationCoords.lng], { icon: destIcon }).addTo(group);

    const bounds = L.latLngBounds(pathCoords);
    bounds.extend([originCoords.lat, originCoords.lng]);
    bounds.extend([destinationCoords.lat, destinationCoords.lng]);
    map.fitBounds(bounds.pad(0.35), { animate: true });
  }, [originCoords, destinationCoords, activeRoute]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full select-none"
    />
  );
};
