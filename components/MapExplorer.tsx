'use client';

import Link from 'next/link';
import { ArrowRight, Images, LocateFixed, Minus, Move, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GeoJSONSource, Map as MapLibreMap, Marker as MapLibreMarker } from 'maplibre-gl';
import { destinations } from '@/lib/data';
import { accessibilityMatch } from '@/lib/accessibility';
import { destinationCoordinates } from '@/lib/destinationMeta';
import { useRoamly } from '@/lib/store';
import { indiaPlaceImage, indiaPlaceMatch, indiaPlaces } from '@/lib/indiaPlaces';
import { speak } from '@/lib/speak';

const mapStyle = 'https://tiles.openfreemap.org/styles/liberty';

function isWebGlSupported() {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return false;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(context && typeof context.getParameter === 'function');
  } catch {
    return false;
  }
}

function fitDestinations(map: MapLibreMap, points: [number, number][], duration: number) {
  if (!points.length) return;
  const latitudes = points.map(([latitude]) => latitude);
  const longitudes = points.map(([, longitude]) => longitude);
  map.fitBounds(
    [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ],
    { duration, maxZoom: 2.25, padding: 42 },
  );
}

export default function MapExplorer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRefs = useRef<MapLibreMarker[]>([]);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedIndiaId, setSelectedIndiaId] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  const selected = destinations.find((destination) => destination.slug === selectedSlug);
  const selectedIndiaPlace = indiaPlaces.find((place) => place.id === selectedIndiaId);
  const visibleDestinations = useMemo(() => {
    if (!accessibilityMode || !accessNeeds.length) return destinations;
    const matches = destinations
      .filter((destination) => accessibilityMatch(destination.slug, accessNeeds) > 0)
      .sort(
        (a, b) =>
          accessibilityMatch(b.slug, accessNeeds) - accessibilityMatch(a.slug, accessNeeds),
      );
    return matches.length ? matches : destinations;
  }, [accessibilityMode, accessNeeds]);

  const destinationBounds = useMemo(
    () =>
      visibleDestinations
        .map((destination) => destinationCoordinates[destination.slug])
        .filter((point): point is [number, number] => Boolean(point)),
    [visibleDestinations],
  );

  useEffect(() => {
    let active = true;
    let mapReady = false;
    let resizeObserver: ResizeObserver | null = null;
    let loadTimeout: ReturnType<typeof setTimeout> | null = null;
    let resizeFrame = 0;

    const resizeMap = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => mapRef.current?.resize());
    };

    async function initialiseMap() {
      try {
        setSelectedSlug(null);
        setSelectedIndiaId(null);
        setLoadState('loading');

        const maplibre = await import('maplibre-gl');
        if (!active || !containerRef.current) return;
        if (!isWebGlSupported()) throw new Error('WebGL is not supported');

        maplibre.setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

        const map = new maplibre.Map({
          attributionControl: { compact: true },
          center: [20, 18],
          container: containerRef.current,
          dragRotate: false,
          fadeDuration: 150,
          maxPitch: 0,
          maxZoom: 17,
          minZoom: 0.7,
          pitchWithRotate: false,
          renderWorldCopies: true,
          scrollZoom: false,
          style: mapStyle,
          touchPitch: false,
          zoom: 1,
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();

        for (const destination of visibleDestinations) {
          const coordinates = destinationCoordinates[destination.slug];
          if (!coordinates) continue;
          const [latitude, longitude] = coordinates;

          const markerButton = document.createElement('button');
          markerButton.type = 'button';
          markerButton.className = 'roamly-photo-marker';
          markerButton.setAttribute(
            'aria-label',
            `Show ${destination.name}, ${destination.country}`,
          );

          const markerImage = document.createElement('img');
          markerImage.src = destination.image;
          markerImage.alt = '';
          markerImage.loading = 'lazy';
          markerImage.decoding = 'async';
          markerButton.append(markerImage);

          markerButton.addEventListener('click', (event) => {
            event.stopPropagation();
            if (!active) return;
            setSelectedIndiaId(null);
            setSelectedSlug(destination.slug);
            map.flyTo({
              center: [longitude, latitude],
              duration: 850,
              essential: true,
              zoom: Math.max(map.getZoom(), 4.6),
            });
          });

          const marker = new maplibre.Marker({
            anchor: 'bottom',
            element: markerButton,
          })
            .setLngLat([longitude, latitude])
            .addTo(map);
          markerRefs.current.push(marker);
        }

        map.on('load', () => {
          if (!active) return;
          mapReady = true;
          if (loadTimeout) clearTimeout(loadTimeout);

          map.addSource('india-places', {
            type: 'geojson',
            cluster: true,
            clusterMaxZoom: 12,
            clusterRadius: 45,
            data: {
              type: 'FeatureCollection',
              features: indiaPlaces.map((place) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [place.longitude, place.latitude] },
                properties: {
                  id: place.id,
                  match: accessNeeds.length ? indiaPlaceMatch(place, accessNeeds) : 50,
                },
              })),
            },
          });
          map.addLayer({
            id: 'india-place-clusters',
            type: 'circle',
            source: 'india-places',
            filter: ['has', 'point_count'],
            paint: {
              'circle-color': '#176b4d',
              'circle-radius': ['step', ['get', 'point_count'], 18, 30, 23, 100, 29],
              'circle-stroke-color': '#ffffff',
              'circle-stroke-width': 3,
            },
          });
          map.addLayer({
            id: 'india-place-cluster-count',
            type: 'symbol',
            source: 'india-places',
            filter: ['has', 'point_count'],
            layout: {
              'text-field': ['get', 'point_count_abbreviated'],
              'text-size': 12,
            },
            paint: { 'text-color': '#ffffff' },
          });
          map.addLayer({
            id: 'india-place-points',
            type: 'circle',
            source: 'india-places',
            filter: ['!', ['has', 'point_count']],
            paint: {
              'circle-color': accessibilityMode && accessNeeds.length
                ? ['interpolate', ['linear'], ['get', 'match'], 0, '#c98b25', 50, '#65a67e', 100, '#0e5139']
                : '#f1b84b',
              'circle-radius': 7,
              'circle-stroke-color': '#ffffff',
              'circle-stroke-width': 2,
            },
          });

          map.on('click', 'india-place-clusters', async (event) => {
            const feature = event.features?.[0];
            const clusterId = Number(feature?.properties?.cluster_id);
            const source = map.getSource('india-places') as GeoJSONSource | undefined;
            if (!feature || !source) return;
            const zoom = await source.getClusterExpansionZoom(clusterId);
            const coordinates = (feature.geometry as { coordinates: [number, number] }).coordinates;
            map.easeTo({ center: coordinates, zoom });
          });
          map.on('click', 'india-place-points', (event) => {
            const id = String(event.features?.[0]?.properties?.id ?? '');
            if (!id) return;
            setSelectedSlug(null);
            setSelectedIndiaId(id);
          });
          map.on('click', (event) => {
            const hits = map.queryRenderedFeatures(event.point, {
              layers: ['india-place-clusters', 'india-place-points'],
            });
            if (hits.length) return;
            setSelectedSlug(null);
            setSelectedIndiaId(null);
          });

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!active) return;
              map.resize();
              fitDestinations(map, destinationBounds, 0);
              setLoadState('ready');
            });
          });
        });
        map.on('error', () => {
          if (active && !mapReady) setLoadState('error');
        });

        loadTimeout = setTimeout(() => {
          if (active && !mapReady) setLoadState('error');
        }, 15000);

        resizeObserver = new ResizeObserver(resizeMap);
        resizeObserver.observe(containerRef.current);
        window.addEventListener('resize', resizeMap);
        window.addEventListener('orientationchange', resizeMap);
      } catch {
        if (active) setLoadState('error');
      }
    }

    void initialiseMap();
    return () => {
      active = false;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (loadTimeout) clearTimeout(loadTimeout);
      cancelAnimationFrame(resizeFrame);
      window.removeEventListener('resize', resizeMap);
      window.removeEventListener('orientationchange', resizeMap);
      resizeObserver?.disconnect();
      markerRefs.current.forEach((marker) => marker.remove());
      markerRefs.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [destinationBounds, visibleDestinations]);

  function changeZoom(direction: 1 | -1) {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ duration: 280, zoom: map.getZoom() + direction });
  }

  function resetMap() {
    const map = mapRef.current;
    if (!map) return;
    setSelectedSlug(null);
    setSelectedIndiaId(null);
    fitDestinations(map, destinationBounds, 650);
  }

  function cancelMapHold() {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    holdStartRef.current = null;
  }

  function startMapHold(event: React.PointerEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest('button, a, input')) return;
    cancelMapHold();
    holdStartRef.current = { x: event.clientX, y: event.clientY };
    holdTimerRef.current = setTimeout(() => {
      void speak('Map');
      holdTimerRef.current = null;
    }, 650);
  }

  function moveMapHold(event: React.PointerEvent<HTMLElement>) {
    const start = holdStartRef.current;
    if (!start) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) cancelMapHold();
  }

  return (
    <section
      aria-label="Map"
      role="region"
      tabIndex={0}
      onPointerDownCapture={startMapHold}
      onPointerMoveCapture={moveMapHold}
      onPointerUpCapture={cancelMapHold}
      onPointerCancelCapture={cancelMapHold}
      onPointerLeave={cancelMapHold}
      onContextMenu={(event) => event.preventDefault()}
      className="relative h-[clamp(430px,62dvh,560px)] w-full overflow-hidden rounded-[28px] bg-[#dfece6] shadow-[0_18px_45px_rgba(19,57,43,.2)]"
    >
      <div
        ref={containerRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full w-full"
        style={{ height: '100%', width: '100%' }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#102f27]/82 to-transparent" />
      <div className="pointer-events-none absolute left-4 top-4 z-20 text-white drop-shadow-sm">
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[.18em] text-[#c7e4d5]">
          <Images size={13} aria-hidden="true" />
          {accessibilityMode && accessNeeds.length ? 'Accessibility photo map' : 'Visual map'}
        </div>
        <div className="mt-0.5 text-xl font-black">
          {accessibilityMode && accessNeeds.length
            ? 'Matched places, visually.'
            : 'Tap a photo pin to look closer.'}
        </div>
      </div>

      <div className="absolute right-3 top-[76px] z-30 grid gap-2">
        <button type="button" onClick={() => changeZoom(1)} className="map-control" aria-label="Zoom in">
          <Plus size={19} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => changeZoom(-1)} className="map-control" aria-label="Zoom out">
          <Minus size={19} aria-hidden="true" />
        </button>
        <button type="button" onClick={resetMap} className="map-control" aria-label="Show all destinations">
          <LocateFixed size={18} aria-hidden="true" />
        </button>
      </div>

      {loadState === 'loading' && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-[#dfece6]">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#176b4d]/25 border-t-[#176b4d]" />
            <div className="mt-3 text-xs font-bold text-[#38594c]">Loading visual map...</div>
          </div>
        </div>
      )}

      {loadState === 'error' && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-[#e8f1ec] p-6 text-center">
          <div>
            <div className="text-lg font-black">The visual map could not load.</div>
            <p className="mt-1 text-xs muted">
              It needs WebGL and an internet connection. Your photo guide still works below.
            </p>
            <Link href="/discover" className="secondary mt-4 inline-flex items-center gap-2">
              Browse destinations <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {selectedIndiaPlace ? (
        <div className="absolute inset-x-3 bottom-7 z-30 flex items-center gap-3 rounded-[22px] border border-white/75 bg-white/95 p-3 shadow-2xl backdrop-blur float-in">
          <img src={indiaPlaceImage(selectedIndiaPlace)} alt="" className="h-20 w-24 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-[#176b4d]">India dataset · {selectedIndiaPlace.city}</div>
            <div className="truncate text-lg font-black">{selectedIndiaPlace.name}</div>
            <div className="mt-1 text-[11px] font-bold text-[#38594c]">
              {accessNeeds.length ? `${indiaPlaceMatch(selectedIndiaPlace, accessNeeds)}% access match` : 'Demo accessibility scores available'}
            </div>
          </div>
          <Link href={`/planner?destination=${encodeURIComponent(`india:${selectedIndiaPlace.id}`)}`} aria-label={`Plan a trip to ${selectedIndiaPlace.name}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#163d30] text-white">
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button type="button" onClick={() => setSelectedIndiaId(null)} aria-label="Close place preview" className="absolute -right-1 -top-11 grid h-9 w-9 place-items-center rounded-full bg-white text-[#163d30] shadow-md">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : selected ? (
        <div className="absolute inset-x-3 bottom-7 z-30 flex items-center gap-3 rounded-[22px] border border-white/75 bg-white/95 p-3 shadow-2xl backdrop-blur float-in">
          <img
            src={selected.image}
            alt={`${selected.name}, ${selected.country}`}
            className="h-20 w-24 shrink-0 rounded-2xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-[#176b4d]">
              {selected.country}
            </div>
            <div className="truncate text-lg font-black">{selected.name}</div>
            <div className="mt-0.5 truncate text-[11px] muted">
              {accessibilityMode && accessNeeds.length
                ? `${accessibilityMatch(selected.slug, accessNeeds)}% demo accessibility match`
                : selected.category}
            </div>
            <div className="mt-1 text-[11px] font-bold text-[#38594c]">Best {selected.bestTime}</div>
          </div>
          <Link
            href={`/destination/${selected.slug}`}
            aria-label={`Explore ${selected.name}`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#163d30] text-white"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setSelectedSlug(null)}
            aria-label="Close destination preview"
            className="absolute -right-1 -top-11 grid h-9 w-9 place-items-center rounded-full bg-white text-[#163d30] shadow-md"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : loadState === 'ready' ? (
        <div className="pointer-events-none absolute bottom-7 left-3 z-20 flex items-center gap-2 rounded-full bg-[#102f27]/84 px-3 py-2 text-[11px] font-bold text-white backdrop-blur">
          <Move size={14} aria-hidden="true" /> Drag or pinch · hold to hear “Map”
        </div>
      ) : null}
    </section>
  );
}
