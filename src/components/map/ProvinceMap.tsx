'use client';

import { useEffect, useRef } from 'react';
import { Map as MLMapCtor, NavigationControl, Popup, setWorkerUrl, type GeoJSONSource, type Map as MLMap, type MapLayerMouseEvent } from 'maplibre-gl';

setWorkerUrl('/vendor/maplibre-gl-worker.mjs');

export interface MapPoint {
  id: number;
  lat: number;
  lon: number;
  color: string;
  radius: number;
  label: string;
  sub?: string;
}
export interface MapRoute {
  from: [number, number];
  to: [number, number];
  color?: string;
  width?: number;
}

const STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

/** Peta Indonesia (MapLibre) dengan titik provinsi berwarna dan rute opsional. */
export default function ProvinceMap({
  points,
  selected,
  onSelect,
  routes = [],
  height = 520,
}: {
  points: MapPoint[];
  selected?: number | null;
  onSelect?: (id: number) => void;
  routes?: MapRoute[];
  height?: number | string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const readyRef = useRef(false);
  const onSelectRef = useRef(onSelect);
  const latest = useRef({ points, selected, routes });

  useEffect(() => {
    if (!ref.current) return;
    const map = new MLMapCtor({
      container: ref.current,
      style: STYLE,
      center: [118, -2.4],
      zoom: 3.7,
      minZoom: 3,
      maxZoom: 9,
      attributionControl: { compact: true },
      dragRotate: false,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
    mapRef.current = map;
    const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 12 });

    map.on('load', () => {
      map.fitBounds([[94.5, -11.2], [141.2, 6.2]], { padding: 24, duration: 0 });
      map.addSource('routes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'routes',
        type: 'line',
        source: 'routes',
        paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'width'], 'line-opacity': 0.85, 'line-dasharray': [2, 1.5] },
        layout: { 'line-cap': 'round' },
      });
      map.addSource('pts', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'pts-halo',
        type: 'circle',
        source: 'pts',
        filter: ['==', ['get', 'sel'], 1],
        paint: { 'circle-radius': ['+', ['get', 'r'], 7], 'circle-color': '#10261a', 'circle-opacity': 0.12 },
      });
      map.addLayer({
        id: 'pts',
        type: 'circle',
        source: 'pts',
        paint: {
          'circle-radius': ['get', 'r'],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.88,
          'circle-stroke-color': ['case', ['==', ['get', 'sel'], 1], '#10261a', '#ffffff'],
          'circle-stroke-width': ['case', ['==', ['get', 'sel'], 1], 2.6, 1.4],
        },
      });
      map.on('mouseenter', 'pts', (e: MapLayerMouseEvent) => {
        map.getCanvas().style.cursor = 'pointer';
        const f = e.features?.[0];
        if (!f) return;
        const g = f.geometry as GeoJSON.Point;
        popup
          .setLngLat(g.coordinates as [number, number])
          .setHTML(`<div style="font-weight:700;color:#10261a;font-size:13px">${f.properties.label}</div>${f.properties.sub ? `<div style="color:#3b5245;font-size:12px;margin-top:2px">${f.properties.sub}</div>` : ''}`)
          .addTo(map);
      });
      map.on('mouseleave', 'pts', () => {
        map.getCanvas().style.cursor = '';
        popup.remove();
      });
      map.on('click', 'pts', (e: MapLayerMouseEvent) => {
        const id = Number(e.features?.[0]?.properties.id);
        if (!Number.isNaN(id)) onSelectRef.current?.(id);
      });
      readyRef.current = true;
      sync();
    });

    function sync() {
      if (!readyRef.current) return;
      const { points: P, selected: S, routes: R } = latest.current;
      (map.getSource('pts') as GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: [...P]
          .sort((a, b) => b.radius - a.radius)
          .map((p) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
            properties: { id: p.id, color: p.color, r: p.radius, label: p.label, sub: p.sub ?? '', sel: p.id === S ? 1 : 0 },
          })),
      });
      (map.getSource('routes') as GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: R.map((r) => ({
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: [r.from, r.to] },
          properties: { color: r.color ?? '#13753a', width: r.width ?? 2.5 },
        })),
      });
    }
    (map as unknown as { __sync: () => void }).__sync = sync;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(ref.current);
    return () => {
      ro.disconnect();
      popup.remove();
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
  }, []);

  useEffect(() => {
    onSelectRef.current = onSelect;
    latest.current = { points, selected, routes };
    const m = mapRef.current as unknown as { __sync?: () => void } | null;
    m?.__sync?.();
  }, [points, selected, routes, onSelect]);

  return <div ref={ref} style={{ height }} className="w-full overflow-hidden rounded-[16px] bg-sunken" role="region" aria-label="Peta provinsi Indonesia" />;
}
