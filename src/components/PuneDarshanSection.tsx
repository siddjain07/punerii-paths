import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Bus,
  CheckCircle2,
  Clock,
  Crosshair,
  IndianRupee,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Ticket,
  TrainFront,
} from 'lucide-react';
import { PUNE_DARSHAN_TOURS } from '../data/puneDarshanData';
import { Coordinates, DarshanStop } from '../types/transit';
import { haversineKm } from '../utils/routingEngine';
import { ButtonToProgress, SquashToggleButton } from './MotionControls';

interface PuneDarshanSectionProps {
  userPosition: Coordinates;
  onSelectStopAsDestination: (locationId: string) => void;
}

export const PuneDarshanSection: React.FC<PuneDarshanSectionProps> = ({
  userPosition,
  onSelectStopAsDestination,
}) => {
  const [selectedTourId, setSelectedTourId] = useState<string>(
    PUNE_DARSHAN_TOURS[0].id
  );
  const selectedTour = useMemo(
    () =>
      PUNE_DARSHAN_TOURS.find((t) => t.id === selectedTourId) ??
      PUNE_DARSHAN_TOURS[0],
    [selectedTourId]
  );

  // Individual stop focus + live bus simulation index along stops
  const [focusedStopId, setFocusedStopId] = useState<string>(
    selectedTour.stops[0].id
  );
  const [liveBusStopIndex, setLiveBusStopIndex] = useState<number>(2);
  const [isBusTrackingActive, setIsBusTrackingActive] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    routeLine: L.LayerGroup;
    stopMarkers: L.LayerGroup;
    busAndUser: L.LayerGroup;
  }>({
    routeLine: L.layerGroup(),
    stopMarkers: L.layerGroup(),
    busAndUser: L.layerGroup(),
  });
  const markerByStopIdRef = useRef<Record<string, L.Marker>>({});
  const shouldOpenPopupRef = useRef<boolean>(false);

  // Reset stop selection when tour switches
  useEffect(() => {
    setFocusedStopId(selectedTour.stops[0].id);
    setLiveBusStopIndex(Math.min(2, selectedTour.stops.length - 1));
    setIsBusTrackingActive(false);
  }, [selectedTour]);

  // Live bus movement ticker when tracking is active
  useEffect(() => {
    if (!isBusTrackingActive) return;
    const timer = window.setInterval(() => {
      setLiveBusStopIndex((prev) =>
        prev >= selectedTour.stops.length - 1 ? 0 : prev + 1
      );
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isBusTrackingActive, selectedTour.stops.length]);

  const focusedStop: DarshanStop = useMemo(
    () =>
      selectedTour.stops.find((s) => s.id === focusedStopId) ??
      selectedTour.stops[0],
    [selectedTour, focusedStopId]
  );

  const liveBusStop: DarshanStop =
    selectedTour.stops[liveBusStopIndex] ?? selectedTour.stops[0];

  // Initialize Darshan Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [18.5165, 73.8561],
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    layersRef.current.routeLine.addTo(map);
    layersRef.current.stopMarkers.addTo(map);
    layersRef.current.busAndUser.addTo(map);

    mapRef.current = map;
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 100);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw Darshan circuit polyline & individual stop pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const lineGroup = layersRef.current.routeLine;
    const stopsGroup = layersRef.current.stopMarkers;
    lineGroup.clearLayers();
    stopsGroup.clearLayers();
    markerByStopIdRef.current = {};

    const coords: [number, number][] = selectedTour.stops.map((s) => [
      s.coordinates.lat,
      s.coordinates.lng,
    ]);

    L.polyline(coords, {
      color: '#047857',
      weight: 4,
      opacity: 0.75,
      dashArray: '8, 6',
    }).addTo(lineGroup);

    selectedTour.stops.forEach((stop, idx) => {
      const isFocused = stop.id === focusedStopId;
      const isBusHere = idx === liveBusStopIndex;
      const bg = isBusHere
        ? '#10B981'
        : isFocused
        ? '#F97316'
        : '#047857';

      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:${
          isFocused || isBusHere ? 30 : 24
        }px;height:${
          isFocused || isBusHere ? 30 : 24
        }px;border-radius:9999px;background:${bg};color:#fff;font-weight:800;font-size:11px;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(15,23,42,0.35);">${
          stop.stopNumber
        }</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([stop.coordinates.lat, stop.coordinates.lng], {
        icon,
      })
        .bindPopup(
          `<div style="font-size:12px;min-width:190px;">
            <strong>#${stop.stopNumber} ${stop.name}</strong><br/>
            <span style="color:#047857;font-weight:700;">${stop.arrivalTime} – ${stop.departureTime} (${stop.haltMinutes} min)</span><br/>
            <span>Rate: <strong>${stop.entryRate}</strong></span><br/>
            <span style="color:#475569;">Live GPS: ${stop.coordinates.lat.toFixed(
              4
            )}, ${stop.coordinates.lng.toFixed(4)}</span>
          </div>`
        )
        .on('click', () => setFocusedStopId(stop.id))
        .addTo(stopsGroup);

      markerByStopIdRef.current[stop.id] = marker;
    });

    if (shouldOpenPopupRef.current) {
      shouldOpenPopupRef.current = false;
      const focusedMarker = markerByStopIdRef.current[focusedStopId];
      if (focusedMarker) {
        focusedMarker.openPopup();
      }
    }
  }, [selectedTour, focusedStopId, liveBusStopIndex]);

  // Draw pulsing live Darshan bus & user GPS marker
  useEffect(() => {
    const group = layersRef.current.busAndUser;
    group.clearLayers();

    const busIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
        <span class="gps-pulse-ring" style="position:absolute;width:32px;height:32px;border-radius:9999px;background:#10B981;opacity:0.45;"></span>
        <span style="position:relative;display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:9999px;background:#0F172A;color:#fff;font-size:10px;font-weight:800;border:2px solid #10B981;box-shadow:0 2px 8px rgba(0,0,0,0.45);">BUS</span>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    L.marker(
      [liveBusStop.coordinates.lat, liveBusStop.coordinates.lng],
      { icon: busIcon, zIndexOffset: 600 }
    )
      .bindPopup(
        `<strong>Live Pune Darshan Bus</strong><br/>Currently at Stop #${liveBusStop.stopNumber}: ${liveBusStop.name}<br/>Halt: ${liveBusStop.arrivalTime} – ${liveBusStop.departureTime}`
      )
      .addTo(group);

    const userIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="width:14px;height:14px;border-radius:9999px;background:#0284C7;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });

    L.marker([userPosition.lat, userPosition.lng], { icon: userIcon })
      .bindPopup('<strong>Your Current GPS Location</strong>')
      .addTo(group);
  }, [liveBusStop, userPosition]);

  // Fit bounds when tour changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(
      selectedTour.stops.map((s) => [s.coordinates.lat, s.coordinates.lng])
    );
    map.fitBounds(bounds.pad(0.18), { animate: true });
  }, [selectedTour]);

  const handleLocateIndividualStop = (stop: DarshanStop) => {
    shouldOpenPopupRef.current = true;
    setFocusedStopId(stop.id);
    const map = mapRef.current;
    if (map) {
      map.flyTo([stop.coordinates.lat, stop.coordinates.lng], 15, {
        duration: 0.7,
      });
      const marker = markerByStopIdRef.current[stop.id];
      if (marker && stop.id === focusedStopId) {
        shouldOpenPopupRef.current = false;
        marker.openPopup();
      }
    }
  };

  return (
    <section
      id="darshan"
      className="border-t border-slate-200 bg-gradient-to-b from-white via-emerald-50/35 to-white py-16 dark:border-emerald-800/60 dark:from-slate-950 dark:via-emerald-950/20 dark:to-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              <Bus className="h-4 w-4" />
              Official Guided City Circuits
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Pune Darshan — Timings, Rates, Stops &amp; Live Locations
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Track PMPML &amp; Heritage Pune Darshan bus circuits with complete tour schedules, ticket rates, individual stop timings, entry fees, and live GPS locations.
            </p>
          </div>
        </div>

        {/* Tour Circuit Selector Tabs */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {PUNE_DARSHAN_TOURS.map((tour) => {
            const active = tour.id === selectedTour.id;
            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => setSelectedTourId(tour.id)}
                className={`rounded-3xl border p-4 text-left transition-all ${
                  active
                    ? 'border-emerald-600 bg-white shadow-lg ring-2 ring-emerald-600/20 dark:border-emerald-500 dark:bg-[#071c14]'
                    : 'border-slate-200 bg-white/80 hover:border-emerald-300 dark:border-emerald-800/60 dark:bg-[#071c14]/70 dark:hover:border-emerald-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300'
                    }`}
                  >
                    {tour.badge}
                  </span>
                  <span className="font-display text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    ₹{tour.adultRateInr}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  {tour.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-orange-500" />
                    {tour.departureTime} – {tour.returnTime}
                  </span>
                  <span>•</span>
                  <span>{tour.stops.length} Stops</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Tour Timing & Rates Overview Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14] lg:grid-cols-12">
          {/* Timings */}
          <div className="rounded-2xl bg-emerald-50/70 p-4 dark:bg-emerald-950/40 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <Clock className="h-4 w-4" />
              <span>Darshan Schedule &amp; Timings</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Reporting</span>
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedTour.reportingTime}
                </div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Departure</span>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">
                  {selectedTour.departureTime}
                </div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Return</span>
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedTour.returnTime}
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
              <strong>Operating:</strong> {selectedTour.frequency} ({selectedTour.totalDuration})
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              <strong>Boarding:</strong> {selectedTour.boardingPoints.join(' • ')}
            </p>
          </div>

          {/* Rates */}
          <div className="rounded-2xl bg-orange-50/70 p-4 dark:bg-orange-950/40 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-800 dark:text-orange-300">
              <Ticket className="h-4 w-4" />
              <span>Ticket Rates ({selectedTour.busType})</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Adult</span>
                <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  ₹{selectedTour.adultRateInr}
                </div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Child (3–12)</span>
                <div className="font-display text-lg font-extrabold text-orange-700 dark:text-orange-400">
                  ₹{selectedTour.childRateInr}
                </div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Senior</span>
                <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  ₹{selectedTour.seniorRateInr}
                </div>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedTour.rateIncludes}
            </p>
          </div>

          {/* Live Bus Telemetry */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-900 p-4 text-white lg:col-span-3">
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  Live Darshan Bus GPS
                </span>
                <span>
                  Stop {liveBusStop.stopNumber}/{selectedTour.stops.length}
                </span>
              </div>
              <div className="mt-2 text-sm font-bold text-white">
                {liveBusStop.name}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                {liveBusStop.liveBeaconLabel} • {liveBusStop.arrivalTime} –{' '}
                {liveBusStop.departureTime}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <SquashToggleButton
                type="button"
                onClick={() => setIsBusTrackingActive((v) => !v)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                {isBusTrackingActive ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause Bus</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Track Live Bus</span>
                  </>
                )}
              </SquashToggleButton>
              <button
                type="button"
                onClick={() =>
                  setLiveBusStopIndex((prev) =>
                    prev >= selectedTour.stops.length - 1 ? 0 : prev + 1
                  )
                }
                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
                title="Advance bus to next stop"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => setLiveBusStopIndex(0)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
                title="Reset bus to Stop 1"
                aria-label="Reset bus position"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Split: Individual Stops List + Live Darshan Map */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Individual Stops (Timing, Rate, Live Location Individually) */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Individual Stops, Timings, Rates &amp; Live Locations ({selectedTour.stops.length})
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Click any stop to locate it individually on the map
              </span>
            </div>

            <div className="space-y-3">
              {selectedTour.stops.map((stop, idx) => {
                const isFocused = stop.id === focusedStopId;
                const isBusHere = idx === liveBusStopIndex;
                const isCompleted = idx < liveBusStopIndex;
                const distFromUserKm = Number(
                  haversineKm(userPosition, stop.coordinates).toFixed(2)
                );

                return (
                  <div
                    key={stop.id}
                    onClick={() => handleLocateIndividualStop(stop)}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                      isFocused
                        ? 'border-orange-400 bg-orange-50/40 shadow-md ring-1 ring-orange-400/30 dark:border-orange-500 dark:bg-orange-950/30'
                        : isBusHere
                        ? 'border-emerald-400 bg-emerald-50/40 shadow-sm dark:border-emerald-600 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-white hover:border-emerald-300 dark:border-emerald-800/60 dark:bg-[#071c14] dark:hover:border-emerald-600'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white ${
                            isBusHere
                              ? 'bg-emerald-600'
                              : isFocused
                              ? 'bg-orange-500'
                              : isCompleted
                              ? 'bg-slate-400 dark:bg-slate-600'
                              : 'bg-emerald-700'
                          }`}
                        >
                          {stop.stopNumber}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {stop.name}
                            </h4>
                            {isBusHere && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Radio className="h-3 w-3 animate-pulse" />
                                Bus Live Here
                              </span>
                            )}
                            {!isBusHere && isCompleted && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-[#0b261c] dark:text-slate-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Covered
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {stop.area} • {stop.highlights}
                          </p>
                        </div>
                      </div>

                      {/* Individual Timing Pill */}
                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                          <Clock className="h-3.5 w-3.5" />
                          {stop.arrivalTime} – {stop.departureTime}
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Halt: {stop.haltMinutes} min
                        </div>
                      </div>
                    </div>

                    {/* Individual Rate + Live Location Details Grid */}
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-slate-50/90 p-3 text-xs dark:bg-[#0b261c]/70 sm:grid-cols-3">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <IndianRupee className="h-3 w-3 text-orange-500" />
                          Stop Rate / Entry
                        </span>
                        <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                          {stop.entryRate}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {stop.busIncludedNote}
                        </div>
                      </div>

                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <LocateFixed className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Individual Live Location
                        </span>
                        <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900 dark:text-white">
                          {stop.coordinates.lat.toFixed(4)}° N,{' '}
                          {stop.coordinates.lng.toFixed(4)}° E
                        </div>
                        <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {distFromUserKm} km from your GPS • {stop.liveBeaconLabel}
                        </div>
                      </div>

                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <TrainFront className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Nearest Metro
                        </span>
                        <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                          {stop.nearestMetro}
                        </div>
                      </div>
                    </div>

                    {/* Stop Individual Actions */}
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLocateIndividualStop(stop);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          isFocused
                            ? 'border-orange-500 bg-orange-500 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-emerald-800/80 dark:bg-[#0b261c] dark:text-slate-200 dark:hover:border-emerald-500'
                        }`}
                      >
                        <Crosshair className="h-3.5 w-3.5" />
                        <span>Pin Live Stop</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStopAsDestination(stop.locationId);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Plan Route to Stop</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Live Pune Darshan Circuit Map & Focused Stop Inspector */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 space-y-4">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-md dark:border-emerald-800/60 dark:bg-[#071c14]">
                <div
                  ref={mapContainerRef}
                  className="h-[420px] w-full rounded-2xl border border-slate-100 dark:border-emerald-800/60"
                  aria-label="Pune Darshan Live Stop Map"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
                      Darshan Stop
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                      Selected Stop
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                      Live Bus
                    </span>
                  </div>
                  <span className="text-slate-400">
                    Live GPS pins per stop
                  </span>
                </div>
              </div>

              {/* Individual Focused Stop Inspector Card */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-emerald-800/60 dark:bg-[#071c14]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      Selected Stop Live Beacon (#{focusedStop.stopNumber})
                    </span>
                    <h4 className="mt-0.5 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                      {focusedStop.name}
                    </h4>
                  </div>
                  <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {focusedStop.arrivalTime}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0b261c]/80">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-orange-500" />
                      Exact Live Coordinates
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {focusedStop.coordinates.lat.toFixed(4)},{' '}
                      {focusedStop.coordinates.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0b261c]/80">
                    <span className="font-semibold">Distance from Your GPS</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {haversineKm(userPosition, focusedStop.coordinates).toFixed(2)} km
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0b261c]/80">
                    <span className="font-semibold">Stop Entry / Rate</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {focusedStop.entryRate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0b261c]/80">
                    <span className="font-semibold">Darshan Halt Window</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {focusedStop.arrivalTime} – {focusedStop.departureTime} (
                      {focusedStop.haltMinutes} min)
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <ButtonToProgress
                    label="Compare Multimodal Routes to This Stop"
                    progressLabel="Confirming Stop Destination..."
                    icon={<Navigation className="h-4 w-4" />}
                    onConfirmAction={() =>
                      onSelectStopAsDestination(focusedStop.locationId)
                    }
                    className="rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 hover:opacity-95"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
