'use client';

import { useEffect, useRef } from 'react';
import { Map as MLMapCtor, Marker, NavigationControl, Popup, setWorkerUrl, type GeoJSONSource, type Map as MLMap, type MapLayerMouseEvent, type StyleSpecification } from 'maplibre-gl';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { kabGeo, kecGeo } from '@/lib/wilayah';

setWorkerUrl('/vendor/maplibre-gl-worker.mjs');

export interface MapPin {
  id: string;
  lon: number;
  lat: number;
  color: string;
  r: number;
  label: string;
  sub?: string;
  /** cincin tipis (pelaku pangan) atau isi penuh (lapak) */
  hollow?: boolean;
  /** foto/ilustrasi komoditas: titik digambar sebagai lencana foto bulat */
  img?: string;
}
export type BaseMap = 'peta' | 'satelit';
export type Focus = { lon: number; lat: number; zoom: number } | null;

export interface AreaMapProps {
  /** peta kecamatan Indramayu, atau konteks 27 kabupaten/kota Jawa Barat */
  scope: 'kecamatan' | 'jabar';
  /** warna isi tiap wilayah menurut namanya; tanpa entri = warna dasar */
  fills?: Record<string, string>;
  /** teks label tiap wilayah (default: namanya), mis. nama + skor */
  labels?: Record<string, string>;
  selectedArea?: string | null;
  onSelectArea?: (name: string) => void;
  pins?: MapPin[];
  selectedPin?: string | null;
  onSelectPin?: (id: string) => void;
  base?: BaseMap;
  focus?: Focus;
  showLabels?: boolean;
  /** ruang di kiri yang tertutup panel, agar peta tidak tersembunyi di baliknya */
  padding?: { left?: number; right?: number; top?: number; bottom?: number };
  className?: string;
}

const STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
const GLYPHS = 'https://tiles.basemaps.cartocdn.com/fonts/{fontstack}/{range}.pbf';
const MINIMAL: StyleSpecification = { version: 8, glyphs: GLYPHS, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dff0f7' } }] };
const BASE_FILL = '#dcebc8';

const BOUNDS = {
  kecamatan: [[107.78, -6.78], [108.58, -6.17]] as [[number, number], [number, number]],
  jabar: [[106.35, -7.9], [108.85, -5.85]] as [[number, number], [number, number]],
};

type AreaProps = { name: string; label: string; fill: string; sel: number };
function areaCollection(scope: 'kecamatan' | 'jabar', fills: Record<string, string>, selected: string | null | undefined, labels: Record<string, string> = {}): FeatureCollection<Geometry, AreaProps> {
  const src = scope === 'kecamatan' ? kecGeo.features : kabGeo.features;
  return {
    type: 'FeatureCollection',
    features: src.map((f) => ({
      type: 'Feature',
      geometry: f.geometry,
      properties: { name: f.properties.name, label: labels[f.properties.name] ?? f.properties.name, fill: fills[f.properties.name] ?? BASE_FILL, sel: f.properties.name === selected ? 1 : 0 },
    })) as Feature<Geometry, AreaProps>[],
  };
}

function pinCollection(pins: MapPin[], selected: string | null | undefined): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: pins.map((p) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      properties: { id: p.id, color: p.color, r: p.r, label: p.label, sub: p.sub ?? '', hollow: p.hollow ? 1 : 0, sel: p.id === selected ? 1 : 0 },
    })),
  };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

/** Peta wilayah (MapLibre): poligon berwarna, titik lapak/pelaku, dan pilihan peta dasar atau citra satelit. */
export default function AreaMap({ scope, fills = {}, labels, selectedArea, onSelectArea, pins = [], selectedPin, onSelectPin, base = 'peta', focus, showLabels = true, padding, className = '' }: AreaMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const ready = useRef(false);
  const latest = useRef({ scope, fills, labels, selectedArea, pins, selectedPin, base, focus, showLabels, padding });
  const handlers = useRef({ onSelectArea, onSelectPin });

  useEffect(() => {
    handlers.current = { onSelectArea, onSelectPin };
    latest.current = { scope, fills, labels, selectedArea, pins, selectedPin, base, focus, showLabels, padding };
    (mapRef.current as unknown as { __sync?: () => void } | null)?.__sync?.();
  });

  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    let map: MLMap | null = null;
    let ro: ResizeObserver | null = null;
    const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 12, className: 'ps-popup' });

    (async () => {
      let style: StyleSpecification | string = MINIMAL;
      try {
        if (navigator.onLine) {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 4500);
          const res = await fetch(STYLE, { signal: ctrl.signal });
          clearTimeout(timer);
          if (res.ok) style = (await res.json()) as StyleSpecification;
        }
      } catch {
        /* peta dasar gagal dimuat: pakai latar polos, poligon tetap tampil */
      }
      if (cancelled || !ref.current) return;
      const L = latest.current;
      const m = new MLMapCtor({
        container: ref.current,
        style,
        bounds: BOUNDS[L.scope],
        fitBoundsOptions: { padding: 24 },
        minZoom: 6,
        maxZoom: 15,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
      map = m;
      mapRef.current = m;
      m.touchZoomRotate.disableRotation();
      m.addControl(new NavigationControl({ showCompass: false }), 'top-right');

      m.on('load', () => {
        m.addSource('ps-esri', {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 17,
          attribution: 'Citra © Esri',
        });
        m.addLayer({ id: 'ps-esri', type: 'raster', source: 'ps-esri', layout: { visibility: 'none' }, paint: { 'raster-opacity': 1 } });

        m.addSource('ps-area', { type: 'geojson', data: areaCollection(L.scope, L.fills, L.selectedArea, L.labels) });
        m.addLayer({ id: 'ps-area-fill', type: 'fill', source: 'ps-area', paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': ['case', ['==', ['get', 'sel'], 1], 0.92, 0.78] } });
        m.addLayer({ id: 'ps-area-line', type: 'line', source: 'ps-area', paint: { 'line-color': '#ffffff', 'line-width': ['case', ['==', ['get', 'sel'], 1], 0, 1.2], 'line-opacity': 0.95 } });
        m.addLayer({ id: 'ps-area-sel', type: 'line', source: 'ps-area', filter: ['==', ['get', 'sel'], 1], paint: { 'line-color': '#0a3d22', 'line-width': 2.8 } });
        m.addLayer({
          id: 'ps-area-label',
          type: 'symbol',
          source: 'ps-area',
          layout: { 'text-field': ['get', 'label'], 'text-size': 11, 'text-font': ['Open Sans Bold', 'Noto Sans Bold'], 'text-max-width': 7, visibility: L.showLabels ? 'visible' : 'none' },
          paint: { 'text-color': '#10261a', 'text-halo-color': 'rgba(255,255,255,0.9)', 'text-halo-width': 1.6 },
        });

        m.addSource('ps-pin', { type: 'geojson', data: pinCollection(L.pins.filter((x) => !x.img), L.selectedPin) });
        m.addLayer({
          id: 'ps-pin-halo',
          type: 'circle',
          source: 'ps-pin',
          filter: ['==', ['get', 'sel'], 1],
          paint: { 'circle-radius': ['+', ['get', 'r'], 8], 'circle-color': '#0a3d22', 'circle-opacity': 0.18 },
        });
        m.addLayer({
          id: 'ps-pin',
          type: 'circle',
          source: 'ps-pin',
          paint: {
            'circle-radius': ['get', 'r'],
            'circle-color': ['case', ['==', ['get', 'hollow'], 1], '#ffffff', ['get', 'color']],
            'circle-stroke-color': ['case', ['==', ['get', 'hollow'], 1], ['get', 'color'], '#ffffff'],
            'circle-stroke-width': ['case', ['==', ['get', 'sel'], 1], 3.2, 2.2],
          },
        });

        m.on('mousemove', 'ps-area-fill', (e: MapLayerMouseEvent) => {
          if (m.queryRenderedFeatures(e.point, { layers: ['ps-pin'] }).length) return;
          const f = e.features?.[0];
          if (!f) return;
          m.getCanvas().style.cursor = 'pointer';
          popup.setLngLat(e.lngLat).setHTML(`<b style="font-size:13px">${esc(String(f.properties.name))}</b>`).addTo(m);
        });
        m.on('mouseleave', 'ps-area-fill', () => {
          m.getCanvas().style.cursor = '';
          popup.remove();
        });
        m.on('click', 'ps-area-fill', (e: MapLayerMouseEvent) => {
          if (m.queryRenderedFeatures(e.point, { layers: ['ps-pin'] }).length) return;
          const n = e.features?.[0]?.properties.name;
          if (n) handlers.current.onSelectArea?.(String(n));
        });
        m.on('mouseenter', 'ps-pin', (e: MapLayerMouseEvent) => {
          m.getCanvas().style.cursor = 'pointer';
          const f = e.features?.[0];
          if (!f) return;
          popup
            .setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number])
            .setHTML(`<div style="font-weight:700;font-size:13px">${esc(String(f.properties.label))}</div>${f.properties.sub ? `<div style="color:#3b5245;font-size:12px;margin-top:2px">${esc(String(f.properties.sub))}</div>` : ''}`)
            .addTo(m);
        });
        m.on('mouseleave', 'ps-pin', () => {
          m.getCanvas().style.cursor = '';
          popup.remove();
        });
        m.on('click', 'ps-pin', (e: MapLayerMouseEvent) => {
          const id = e.features?.[0]?.properties.id;
          if (id) handlers.current.onSelectPin?.(String(id));
        });

        ready.current = true;
        sync();
      });

      let lastFocus: Focus = null;
      let lastArea: unknown[] = [];
      let lastPins: unknown[] = [];
      const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((v, i) => v === b[i]);
      const markers = new globalThis.Map<string, { mk: Marker; el: HTMLElement }>();
      function syncMarkers(list: MapPin[], selected: string | null | undefined) {
        const want = new Set(list.map((p) => p.id));
        for (const [id, v] of markers) {
          if (want.has(id)) continue;
          v.mk.remove();
          markers.delete(id);
        }
        for (const p of list) {
          let v = markers.get(p.id);
          if (!v) {
            const wrap = document.createElement('div');
            wrap.className = 'ps-pin-wrap';
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'ps-photo-pin';
            el.setAttribute('aria-label', p.label);
            wrap.appendChild(el);
            el.addEventListener('click', (e) => {
              e.stopPropagation();
              handlers.current.onSelectPin?.(p.id);
            });
            el.addEventListener('mouseenter', () => popup.setLngLat([p.lon, p.lat]).setHTML(`<b>${esc(p.label)}</b>${p.sub ? `<br><span>${esc(p.sub)}</span>` : ''}`).addTo(m));
            el.addEventListener('mouseleave', () => popup.remove());
            v = { mk: new Marker({ element: wrap, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(m), el };
            markers.set(p.id, v);
          }
          v.el.style.setProperty('--c', p.color);
          v.el.style.setProperty('--img', `url(${p.img})`);
          v.el.classList.toggle('is-sel', p.id === selected);
          v.mk.setLngLat([p.lon, p.lat]);
        }
      }
      let lastScope = L.scope;
      let lastBase: BaseMap = 'peta';
      function sync() {
        if (!ready.current || !map) return;
        const c = latest.current;
        const areaKey = [c.scope, c.fills, c.selectedArea, c.labels];
        if (!same(areaKey, lastArea)) {
          lastArea = areaKey;
          (map.getSource('ps-area') as GeoJSONSource | undefined)?.setData(areaCollection(c.scope, c.fills, c.selectedArea, c.labels));
        }
        const pinKey = [c.pins, c.selectedPin];
        if (!same(pinKey, lastPins)) {
          lastPins = pinKey;
          (map.getSource('ps-pin') as GeoJSONSource | undefined)?.setData(pinCollection(c.pins.filter((x) => !x.img), c.selectedPin));
          syncMarkers(c.pins.filter((x) => x.img), c.selectedPin);
        }
        if (map.getLayer('ps-area-label')) map.setLayoutProperty('ps-area-label', 'visibility', c.showLabels ? 'visible' : 'none');
        if (c.scope !== lastScope) {
          lastScope = c.scope;
          map.fitBounds(BOUNDS[c.scope], { padding: { top: 24, bottom: 24, left: 24 + (c.padding?.left ?? 0), right: 24 + (c.padding?.right ?? 0) }, duration: 700 });
        }
        if (c.base !== lastBase) {
          lastBase = c.base;
          const sat = c.base === 'satelit';
          for (const layer of map.getStyle().layers) {
            if (layer.id.startsWith('ps-')) continue;
            if (layer.type === 'fill' || layer.type === 'line' || layer.type === 'background' || layer.type === 'fill-extrusion') map.setLayoutProperty(layer.id, 'visibility', sat ? 'none' : 'visible');
          }
          map.setLayoutProperty('ps-esri', 'visibility', sat ? 'visible' : 'none');
          map.setPaintProperty('ps-area-fill', 'fill-opacity', sat ? ['case', ['==', ['get', 'sel'], 1], 0.6, 0.38] : ['case', ['==', ['get', 'sel'], 1], 0.92, 0.78]);
          map.setPaintProperty('ps-area-label', 'text-color', sat ? '#ffffff' : '#10261a');
          map.setPaintProperty('ps-area-label', 'text-halo-color', sat ? 'rgba(10,30,18,0.85)' : 'rgba(255,255,255,0.9)');
        }
        if (c.focus && (lastFocus?.lon !== c.focus.lon || lastFocus?.lat !== c.focus.lat || lastFocus?.zoom !== c.focus.zoom)) {
          lastFocus = c.focus;
          map.easeTo({ center: [c.focus.lon, c.focus.lat], zoom: c.focus.zoom, duration: 700, padding: { left: c.padding?.left ?? 0, right: c.padding?.right ?? 0, top: c.padding?.top ?? 0, bottom: c.padding?.bottom ?? 0 } });
        } else if (!c.focus) lastFocus = null;
      }
      (m as unknown as { __sync: () => void }).__sync = sync;
      ro = new ResizeObserver(() => m.resize());
      ro.observe(ref.current);
    })();

    return () => {
      cancelled = true;
      ro?.disconnect();
      popup.remove();
      map?.remove();
      mapRef.current = null;
      ready.current = false;
    };
  }, []);

  return <div ref={ref} className={`h-full w-full bg-sunken ${className}`} role="region" aria-label="Peta wilayah" />;
}


