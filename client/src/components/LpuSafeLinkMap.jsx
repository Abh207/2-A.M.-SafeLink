import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Clock,
  Copy,
  LocateFixed,
  Navigation,
  Search,
  Siren,
} from 'lucide-react';
import {
  ALL_CAMPUS_PLACES,
  BUILDINGS,
  buildStepByStepDirections,
  formatBuildingTitle,
  formatDistance,
  formatShortPlaceName,
  getNearestOpenGate,
  getPlaceCoords,
  MAP_HEIGHT,
  MAP_WIDTH,
  measureRoute,
  QUICK_PICK_DESTINATIONS,
} from '../data/lpuCampusMapData';
import { LPU_CAMPUS_MAP_IMAGE_SRC } from '../data/lpuCampusMapImage';

function computeRouteChevrons(pts) {
  if (!pts || pts.length < 2) return [];
  const chevrons = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const segLen = Math.hypot(x2 - x1, y2 - y1);
    if (segLen < 28) continue;
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    chevrons.push({
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2,
      angle,
    });
  }
  // Keep up to 8 balanced directional chevrons along the route
  if (chevrons.length <= 8) return chevrons;
  const step = Math.ceil(chevrons.length / 8);
  return chevrons.filter((_, idx) => idx % step === 0);
}

export function LpuSafeLinkMap({
  dark = false,
  myHostelBlockId = '52',
  initialToId = '8',
  onUseLocationForHelp,
  onCopyLocation,
}) {
  const defaultFromId = String(myHostelBlockId || '52');
  const [fromId, setFromId] = useState(defaultFromId);
  const [toId, setToId] = useState(String(initialToId || '8'));

  const [fromQuery, setFromQuery] = useState(() => formatShortPlaceName(defaultFromId));
  const [toQuery, setToQuery] = useState(() => formatShortPlaceName(String(initialToId || '8')));
  const [activeDropdown, setActiveDropdown] = useState(null); // 'from' | 'to' | null
  const [locStatusNote, setLocStatusNote] = useState(null);
  const [detectingGps, setDetectingGps] = useState(false);

  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 120, w: 680 });

  // Sync From label if saved profile hostel block changes externally
  useEffect(() => {
    const nextFrom = String(myHostelBlockId || '52');
    setFromId(nextFrom);
    setFromQuery(formatShortPlaceName(nextFrom));
  }, [myHostelBlockId]);

  const svgRatio = 320 / 390;

  const clampAndSetView = useCallback(
    (cx, cy, w) => {
      const svg = svgRef.current;
      const cw = svg && svg.clientWidth ? svg.clientWidth : 390;
      const ch = svg && svg.clientHeight ? svg.clientHeight : 320;
      const ratio = ch / cw;
      const clampedW = Math.max(170, Math.min(MAP_WIDTH, w));
      const vh = clampedW * ratio;
      const nextX = Math.max(-45, Math.min(MAP_WIDTH - clampedW + 45, cx - clampedW / 2));
      const nextY = Math.max(-45, Math.min(MAP_HEIGHT - vh + 45, cy - vh / 2));
      setView({ x: nextX, y: nextY, w: clampedW });
    },
    []
  );

  const fitPoints = useCallback(
    (pts) => {
      if (!pts || pts.length === 0) return;
      const svg = svgRef.current;
      const cw = svg && svg.clientWidth ? svg.clientWidth : 390;
      const ch = svg && svg.clientHeight ? svg.clientHeight : 320;
      const ratio = ch / cw;
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const bw = Math.max(...xs) - Math.min(...xs) + 150;
      const bh = Math.max(...ys) - Math.min(...ys) + 170;
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      clampAndSetView(cx, cy, Math.max(220, bw, bh / ratio));
    },
    [clampAndSetView]
  );

  const routeInfo = useMemo(() => {
    const measured = measureRoute(fromId, toId);
    const steps = buildStepByStepDirections(fromId, toId, measured.keys);
    const chevrons = computeRouteChevrons(measured.pts);
    return {
      ...measured,
      steps,
      chevrons,
    };
  }, [fromId, toId]);

  const fromCoords = useMemo(() => getPlaceCoords(fromId), [fromId]);
  const toCoords = useMemo(() => getPlaceCoords(toId), [toId]);
  const nearestGateInfo = useMemo(() => getNearestOpenGate(fromId), [fromId]);

  useEffect(() => {
    if (routeInfo.pts.length > 0) {
      fitPoints(routeInfo.pts);
    }
  }, [routeInfo.pts, fitPoints]);

  const selectFromPlace = (id) => {
    const strId = String(id);
    setFromId(strId);
    setFromQuery(formatShortPlaceName(strId));
    setActiveDropdown(null);
    setLocStatusNote(null);
  };

  const selectToPlace = (id) => {
    const strId = String(id);
    setToId(strId);
    setToQuery(formatShortPlaceName(strId));
    setActiveDropdown(null);
  };

  const handleSwap = () => {
    const prevFrom = fromId;
    const prevTo = toId;
    setFromId(prevTo);
    setToId(prevFrom);
    setFromQuery(formatShortPlaceName(prevTo));
    setToQuery(formatShortPlaceName(prevFrom));
    setActiveDropdown(null);
  };

  const handleUseMyLocation = () => {
    setLocStatusNote(null);
    const applyProfileOrigin = (note) => {
      setFromId(defaultFromId);
      setFromQuery(formatShortPlaceName(defaultFromId));
      setLocStatusNote(note);
    };

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      applyProfileOrigin(`Centered on saved location: ${formatShortPlaceName(defaultFromId)}`);
      return;
    }

    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setDetectingGps(false);
        applyProfileOrigin(`Location synced: ${formatShortPlaceName(defaultFromId)}`);
      },
      () => {
        setDetectingGps(false);
        applyProfileOrigin(`Centered on saved location: ${formatShortPlaceName(defaultFromId)}`);
      },
      { timeout: 5000 }
    );
  };

  const filterPlaces = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_CAMPUS_PLACES.slice(0, 18);
    return ALL_CAMPUS_PLACES.filter((p) => p.searchText.includes(q)).slice(0, 18);
  };

  const fromResults = useMemo(() => filterPlaces(fromQuery), [fromQuery]);
  const toResults = useMemo(() => filterPlaces(toQuery), [toQuery]);

  const buildActiveLocationPayload = () => {
    const fromTitle = formatBuildingTitle(fromId);
    const toTitle = formatShortPlaceName(toId);
    const gateLabel = nearestGateInfo.gate.shortLabel;
    return {
      fromId,
      toId,
      fromTitle,
      toTitle,
      nearestGate: gateLabel,
      distanceText: formatDistance(routeInfo.meters),
      walkMins: routeInfo.walkMins,
      responderMins: routeInfo.responderMins,
      fullText: `${fromTitle} • ${gateLabel} (24/7 Open)`,
    };
  };

  const pinScale = Math.max(0.48, Math.min(1.2, view.w / 390));
  const polylinePoints = routeInfo.pts.map((p) => p.join(',')).join(' ');
  const fromShort = formatShortPlaceName(fromId);
  const toShort = formatShortPlaceName(toId);

  const handlePointerDown = (e) => {
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      vx: view.x,
      vy: view.y,
      moved: 0,
    };
    setActiveDropdown(null);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const svg = svgRef.current;
    const cw = svg && svg.clientWidth ? svg.clientWidth : 390;
    const k = view.w / cw;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx) + Math.abs(dy));
    if (dragRef.current.moved > 6) {
      setView((prev) => ({
        ...prev,
        x: Math.max(-45, Math.min(MAP_WIDTH - prev.w + 45, dragRef.current.vx - dx * k)),
        y: Math.max(-45, Math.min(MAP_HEIGHT - prev.w * svgRatio + 45, dragRef.current.vy - dy * k)),
      }));
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.15 : 0.87;
    clampAndSetView(view.x + view.w / 2, view.y + (view.w * svgRatio) / 2, view.w * factor);
  };

  const cardSurface = dark
    ? 'border-[#2C3238] bg-[#1B1F23] text-white'
    : 'border-[#E2E8E5] bg-white text-[#111315] shadow-[0_2px_10px_rgba(17,19,21,0.04)]';

  const inputSurface = dark
    ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
    : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]';

  return (
    <div data-testid="lpu-safelink-map" className="space-y-3.5 text-xs">
      {/* Top Card: Simple "From -> To" Location & Path Finder */}
      <section aria-label="Campus Route Finder" className={`rounded-2xl border p-3.5 space-y-2.5 ${cardSurface}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-sm flex items-center gap-1.5">
            <Navigation
              className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
              aria-hidden="true"
            />
            Campus Route Finder
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={detectingGps}
            data-testid="map-use-my-location-btn"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80] hover:bg-[#16A34A]/25'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315] hover:bg-[#BBF7D0]'
            }`}
          >
            <LocateFixed className="h-3 w-3" aria-hidden="true" />
            {detectingGps ? 'Locating…' : 'Use My Location'}
          </button>
        </div>

        <div className="relative space-y-2">
          {/* FROM Field */}
          <div className="relative">
            <label htmlFor="map-from-field" className="sr-only">
              From location
            </label>
            <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${inputSurface}`}>
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#111315] ring-2 ring-[#4ADE80]"
                aria-hidden="true"
              />
              <span className={`text-[10px] font-bold uppercase ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                From
              </span>
              <input
                id="map-from-field"
                data-testid="map-from-input"
                type="text"
                value={fromQuery}
                onFocus={() => {
                  setFromQuery('');
                  setActiveDropdown('from');
                }}
                onChange={(e) => {
                  setFromQuery(e.target.value);
                  setActiveDropdown('from');
                }}
                placeholder="Search starting block or gate..."
                className="w-full min-w-0 bg-transparent text-xs font-semibold outline-none"
              />
              <Search className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
            </div>

            {activeDropdown === 'from' && (
              <div
                data-testid="map-from-dropdown"
                className={`absolute left-0 right-0 top-10 z-30 max-h-44 overflow-y-auto rounded-xl border shadow-lg ${
                  dark ? 'border-[#2C3238] bg-[#1B1F23] text-white' : 'border-[#E2E8E5] bg-white text-[#111315]'
                }`}
              >
                {fromResults.map((place) => (
                  <button
                    key={`from-${place.id}`}
                    type="button"
                    onClick={() => selectFromPlace(place.id)}
                    className={`flex w-full items-center justify-between gap-2 border-b px-3 py-2 text-left text-xs last:border-b-0 ${
                      dark ? 'border-[#2C3238] hover:bg-[#14171A]' : 'border-slate-100 hover:bg-[#F2F4F3]'
                    }`}
                  >
                    <span className="font-semibold truncate">{place.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-end -my-1 pr-2">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap From and To locations"
              data-testid="map-swap-btn"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-slate-200 hover:border-slate-500'
                  : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
              }`}
            >
              <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
              Swap
            </button>
          </div>

          {/* TO Field */}
          <div className="relative">
            <label htmlFor="map-to-field" className="sr-only">
              To destination
            </label>
            <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${inputSurface}`}>
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#16A34A]"
                aria-hidden="true"
              />
              <span className={`text-[10px] font-bold uppercase ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                To
              </span>
              <input
                id="map-to-field"
                data-testid="map-to-input"
                type="text"
                value={toQuery}
                onFocus={() => {
                  setToQuery('');
                  setActiveDropdown('to');
                }}
                onChange={(e) => {
                  setToQuery(e.target.value);
                  setActiveDropdown('to');
                }}
                placeholder="Search destination or tap map..."
                className="w-full min-w-0 bg-transparent text-xs font-semibold outline-none"
              />
              <Search className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
            </div>

            {activeDropdown === 'to' && (
              <div
                data-testid="map-to-dropdown"
                className={`absolute left-0 right-0 top-10 z-30 max-h-44 overflow-y-auto rounded-xl border shadow-lg ${
                  dark ? 'border-[#2C3238] bg-[#1B1F23] text-white' : 'border-[#E2E8E5] bg-white text-[#111315]'
                }`}
              >
                {toResults.map((place) => (
                  <button
                    key={`to-${place.id}`}
                    type="button"
                    onClick={() => selectToPlace(place.id)}
                    className={`flex w-full items-center justify-between gap-2 border-b px-3 py-2 text-left text-xs last:border-b-0 ${
                      dark ? 'border-[#2C3238] hover:bg-[#14171A]' : 'border-slate-100 hover:bg-[#F2F4F3]'
                    }`}
                  >
                    <span className="font-semibold truncate">{place.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Quick-Pick Destination Pills */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {QUICK_PICK_DESTINATIONS.map((dest) => {
            const active = String(toId) === String(dest.id);
            return (
              <button
                key={dest.id}
                type="button"
                data-testid={`quick-dest-${dest.id}`}
                onClick={() => selectToPlace(dest.id)}
                className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition ${
                  active
                    ? dark
                      ? 'border-[#4ADE80] bg-[#16A34A]/20 text-[#4ADE80]'
                      : 'border-[#16A34A] bg-[#DCFCE7] text-[#111315]'
                    : dark
                      ? 'border-[#2C3238] bg-[#14171A] text-slate-300 hover:border-slate-500'
                      : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] hover:border-[#16A34A]'
                }`}
              >
                {dest.label}
              </button>
            );
          })}
        </div>

        {locStatusNote && (
          <p className={`text-[11px] font-semibold ${dark ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}>
            {locStatusNote}
          </p>
        )}
      </section>

      {/* Clean Redesigned LPU Map Canvas */}
      <div
        className={`relative h-[320px] w-full overflow-hidden rounded-2xl border ${
          dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-white'
        }`}
      >
        {/* Minimal White/Black + / - / ◎ Zoom Controls */}
        <div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label="Zoom in map"
            data-testid="map-zoom-in"
            onClick={() =>
              clampAndSetView(
                view.x + view.w / 2,
                view.y + (view.w * svgRatio) / 2,
                view.w * 0.72
              )
            }
            className={`flex h-8 w-8 items-center justify-center rounded-xl border text-base font-bold shadow-sm ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                : 'border-[#E2E8E5] bg-white text-[#111315]'
            }`}
          >
            +
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            data-testid="map-zoom-out"
            onClick={() =>
              clampAndSetView(
                view.x + view.w / 2,
                view.y + (view.w * svgRatio) / 2,
                view.w * 1.35
              )
            }
            className={`flex h-8 w-8 items-center justify-center rounded-xl border text-base font-bold shadow-sm ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                : 'border-[#E2E8E5] bg-white text-[#111315]'
            }`}
          >
            −
          </button>
          <button
            type="button"
            aria-label="Recenter campus map"
            data-testid="map-recenter"
            onClick={() => fitPoints(routeInfo.pts)}
            title="Recenter route"
            className={`flex h-8 w-8 items-center justify-center rounded-xl border text-sm font-bold shadow-sm ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                : 'border-[#E2E8E5] bg-white text-[#111315]'
            }`}
          >
            ◎
          </button>
        </div>

        <svg
          ref={svgRef}
          viewBox={`${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${(view.w * svgRatio).toFixed(1)}`}
          className="block h-full w-full touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          role="img"
          aria-label="LPU Campus Map"
        >
          <image
            href={LPU_CAMPUS_MAP_IMAGE_SRC}
            x={0}
            y={0}
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            style={{
              filter: dark ? 'brightness(0.62) contrast(1.08)' : 'brightness(0.99) contrast(1.02)',
            }}
          />

          {/* Subtle clean tint for contrast */}
          <rect
            x={0}
            y={0}
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            fill={dark ? 'rgba(17, 19, 21, 0.28)' : 'rgba(242, 244, 243, 0.12)'}
            style={{ pointerEvents: 'none' }}
          />

          {/* Clean Tappable Building Targets (No Oversized Rings) */}
          <g>
            {Object.values(BUILDINGS).map((b) => {
              const isTo = String(b.id) === String(toId);
              const isFrom = String(b.id) === String(fromId);
              const radius = b.id >= 100 ? 26 : 21;
              return (
                <g
                  key={b.id}
                  data-testid={`map-building-${b.id}`}
                  role="button"
                  tabIndex={0}
                  aria-label={formatBuildingTitle(b.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectToPlace(b.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectToPlace(b.id);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={b.x}
                    cy={b.y}
                    r={radius}
                    fill={
                      isTo
                        ? 'rgba(22, 163, 74, 0.18)'
                        : isFrom
                          ? 'rgba(17, 19, 21, 0.14)'
                          : 'rgba(0, 0, 0, 0)'
                    }
                    stroke={isTo ? '#16A34A' : isFrom ? '#111315' : 'transparent'}
                    strokeWidth={isTo || isFrom ? 2.5 : 0}
                  />
                </g>
              );
            })}
          </g>

          {/* Clean Solid Emerald Green Direction Path with Directional Chevrons */}
          {routeInfo.pts.length > 1 && (
            <g style={{ pointerEvents: 'none' }}>
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#ffffff"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#16A34A"
                strokeWidth="4.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {routeInfo.chevrons.map((ch, idx) => (
                <g
                  key={idx}
                  transform={`translate(${ch.x}, ${ch.y}) rotate(${ch.angle}) scale(${pinScale})`}
                >
                  <path
                    d="M-3 -3.5 L2.5 0 L-3 3.5"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Minimal FROM Pin: Black Pin with Light-Green Dot */}
          <g
            transform={`translate(${fromCoords[0]}, ${fromCoords[1]}) scale(${pinScale})`}
            style={{ pointerEvents: 'none' }}
          >
            <g transform="translate(0, -34)">
              <rect
                x={-Math.max(48, fromShort.length * 3.4 + 14)}
                y={-20}
                width={Math.max(96, fromShort.length * 6.8 + 28)}
                height={20}
                rx={7}
                fill="#111315"
                stroke="#ffffff"
                strokeWidth={1.4}
              />
              <text
                y={-10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontWeight="800"
                fill="#ffffff"
              >
                {fromShort}
              </text>
            </g>
            <path
              d="M0 0 C-12 -15 -12 -30 0 -30 C12 -30 12 -15 0 0 Z"
              fill="#111315"
              stroke="#ffffff"
              strokeWidth={2}
            />
            <circle cy={-19} r={4.8} fill="#4ADE80" />
          </g>

          {/* Minimal TO Pin: Solid Emerald Green Pin */}
          {String(toId) !== String(fromId) && (
            <g
              transform={`translate(${toCoords[0]}, ${toCoords[1]}) scale(${pinScale})`}
              style={{ pointerEvents: 'none' }}
            >
              <g transform="translate(0, -34)">
                <rect
                  x={-Math.max(48, toShort.length * 3.4 + 14)}
                  y={-20}
                  width={Math.max(96, toShort.length * 6.8 + 28)}
                  height={20}
                  rx={7}
                  fill="#16A34A"
                  stroke="#ffffff"
                  strokeWidth={1.4}
                />
                <text
                  y={-10}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {toShort}
                </text>
              </g>
              <path
                d="M0 0 C-12 -15 -12 -30 0 -30 C12 -30 12 -15 0 0 Z"
                fill="#16A34A"
                stroke="#ffffff"
                strokeWidth={2}
              />
              <circle cy={-19} r={4.5} fill="#ffffff" />
            </g>
          )}
        </svg>
      </div>

      {/* Clear Structured Route & Directions Card (Below the Map) */}
      <section
        aria-label="Route and Step-by-Step Directions"
        data-testid="map-directions-card"
        className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div
              className={`text-[10px] font-bold uppercase tracking-wider ${
                dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
              }`}
            >
              Route &amp; Directions
            </div>
            <h3 className="text-sm font-extrabold" data-testid="map-selected-title">
              {fromShort} → {toShort}
            </h3>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
            }`}
          >
            {nearestGateInfo.gate.shortLabel}
          </span>
        </div>

        {/* Summary Row: Distance • Walk Time • Responder ETA */}
        <div
          data-testid="route-summary-row"
          className={`grid grid-cols-3 gap-2 rounded-xl border p-2.5 text-center ${
            dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
          }`}
        >
          <div>
            <div className={`text-[10px] font-semibold ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
              Distance
            </div>
            <div className="text-sm font-extrabold">{formatDistance(routeInfo.meters)}</div>
          </div>
          <div>
            <div className={`text-[10px] font-semibold ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
              Walk Time
            </div>
            <div className="text-sm font-extrabold">~{routeInfo.walkMins} min walk</div>
          </div>
          <div>
            <div className={`text-[10px] font-semibold ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
              Responder ETA
            </div>
            <div className={`text-sm font-extrabold ${dark ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}>
              ~{routeInfo.responderMins} min
            </div>
          </div>
        </div>

        {/* Numbered Landmark Step-by-Step Directions */}
        <ol data-testid="step-by-step-directions" className="space-y-2">
          {routeInfo.steps.map((step, idx) => (
            <li key={`${idx}-${step}`} className="flex items-start gap-2.5">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10.5px] font-extrabold ${
                  dark
                    ? 'bg-[#16A34A]/20 text-[#4ADE80]'
                    : 'bg-[#DCFCE7] text-[#15803D]'
                }`}
              >
                {idx + 1}
              </span>
              <span className="text-xs font-medium leading-snug pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        {/* Bottom Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            data-testid="map-use-location-for-help-btn"
            onClick={() =>
              onUseLocationForHelp && onUseLocationForHelp(buildActiveLocationPayload())
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111315] px-3 py-2.5 text-xs font-bold text-white hover:bg-black transition"
          >
            <Siren className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
            <span>Use This Location for Help</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="copy-exact-location-btn"
            onClick={() =>
              onCopyLocation && onCopyLocation(buildActiveLocationPayload())
            }
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              dark
                ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
            }`}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Location
          </button>
        </div>

        <div className={`flex items-center gap-1.5 text-[10.5px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Tip: Tap any building directly on the map to update your destination.</span>
        </div>
      </section>
    </div>
  );
}
