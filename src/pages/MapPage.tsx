import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  Marker,
  Tooltip as LeafletTooltip,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import type { PathOptions } from 'leaflet';
import type { Feature } from 'geojson';
import {
  Search,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sliders,
  Satellite,
  Moon,
  Mountain,
  Eye,
  EyeOff,
  Filter,
  X,
  Compass,
  Sun,
  ChevronDown,
  ListTree,
  FlaskConical,
} from 'lucide-react';
import { MapFocusTarget, useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import { marDataService } from '../services/marDataService';
import {
  BasemapType,
  CatZone,
  LayerVisibilityState,
  MarSiteComputed,
  MarStructureType,
  SuitabilityClass,
} from '../types/mar';
import {
  classifySuitability,
  getStructureColor,
  getStructureDotClass,
  getSuitabilityColor,
} from '../utils/scoring';
import { SiteDetailDrawer } from '../components/SiteDetailDrawer';

const PATI_CENTER: [number, number] = [-6.805, 111.085];
const PATI_DEFAULT_ZOOM = 11;

// Overlay-aware padding so the auto-fit never hides MAR markers beneath floating panels
const FIT_PAD_LEFT = 288; // left overlay column (264px) + gutters
const FIT_PAD_TOP = 72; // search / filter toolbar
const FIT_PAD_RIGHT = 56; // zoom control
const FIT_PAD_BOTTOM = 48; // attribution / hint pill

const STRUCTURE_LEGEND: { type: MarStructureType; label: string }[] = [
  { type: 'Infiltration Basin', label: 'Infiltration Basin' },
  { type: 'Sumur Resapan (Recharge Well)', label: 'Sumur Resapan' },
  { type: 'Check Dam', label: 'Check Dam' },
  { type: 'Embung Resapan', label: 'Embung Resapan' },
];

const OVERLAY_SURFACE =
  'bg-white/95 dark:bg-[#0F172A]/90 backdrop-blur-xl border border-slate-300/80 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40';

const SELECT_BASE =
  'h-8 px-2 rounded-xl text-xs font-medium border text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-colors cursor-pointer max-w-[10.5rem]';
const SELECT_IDLE =
  'bg-slate-100 dark:bg-slate-800/90 border-slate-300/80 dark:border-slate-700 hover:border-cyan-500/60';
const SELECT_ACTIVE =
  'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-500/70 text-cyan-800 dark:text-cyan-200 font-semibold';

const OSM_FALLBACK_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_FALLBACK_ATTRIBUTION = '&copy; OpenStreetMap contributors';

const BASEMAP_CONFIG: Record<
  BasemapType,
  {
    label: string;
    url: string;
    overlayUrl?: string;
    fallbackUrl: string;
    attribution: string;
    icon: React.ReactNode;
  }
> = {
  dark: {
    label: 'Gelap',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    overlayUrl:
      'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    fallbackUrl: OSM_FALLBACK_URL,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap',
    icon: <Moon className="w-3.5 h-3.5" />,
  },
  light: {
    label: 'Terang',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    overlayUrl:
      'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    fallbackUrl: OSM_FALLBACK_URL,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap',
    icon: <Sun className="w-3.5 h-3.5" />,
  },
  satellite: {
    label: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    overlayUrl:
      'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    fallbackUrl: OSM_FALLBACK_URL,
    attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics',
    icon: <Satellite className="w-3.5 h-3.5" />,
  },
  topo: {
    label: 'Topo',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    fallbackUrl: OSM_FALLBACK_URL,
    attribution: 'Map data: &copy; OpenStreetMap, SRTM | Style: &copy; OpenTopoMap',
    icon: <Mountain className="w-3.5 h-3.5" />,
  },
};

const INITIAL_LAYERS: LayerVisibilityState = {
  catZones: { visible: true, opacity: 0.35 },
  droughtDistricts: { visible: true, opacity: 0.45 },
  marSuitability: { visible: false, opacity: 0.5 },
  rivers: { visible: true, opacity: 0.85 },
  landsatLineament: { visible: false, opacity: 0.85 },
  landsatClay: { visible: false, opacity: 0.45 },
  landsatRunoff: { visible: false, opacity: 0.42 },
  marMarkers: { visible: true, opacity: 1 },
};

function createMarMarkerIcon(
  rank: number,
  suitabilityClass: SuitabilityClass,
  structureType: MarStructureType,
  isSelected: boolean
): L.DivIcon {
  const bg = getSuitabilityColor(suitabilityClass);
  const structDot = getStructureColor(structureType);
  const size = rank <= 5 ? 34 : rank <= 12 ? 28 : 24;
  const fontSize = rank <= 5 ? 11 : 10;

  const pulseRing =
    rank <= 5 || isSelected
      ? `<span class="mar-marker-pulse" style="position:absolute;inset:-6px;border-radius:9999px;border:2px solid ${
          isSelected ? '#ffffff' : bg
        };pointer-events:none;"></span>`
      : '';

  const html = `
    <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
      ${pulseRing}
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        border:${isSelected ? '3px solid #ffffff' : '2px solid #0B1120'};
        box-shadow:${
          isSelected
            ? '0 0 0 4px rgba(6,182,212,0.55), 0 8px 18px rgba(0,0,0,0.65)'
            : '0 4px 12px rgba(0,0,0,0.5)'
        };
        display:flex;
        align-items:center;
        justify-content:center;
        color:#06101F;
        font-family:'JetBrains Mono', monospace;
        font-weight:800;
        font-size:${fontSize}px;
        transition:transform 0.15s ease;
      ">
        ${rank}
      </div>
      <span style="
        position:absolute;
        bottom:-2px;
        right:-2px;
        width:10px;
        height:10px;
        border-radius:9999px;
        background:${structDot};
        border:2px solid #0B1120;
      "></span>
    </div>
  `;

  return L.divIcon({
    className: 'mar-custom-div-icon',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function getDistrictChoroplethColor(affectedVillages: number): string {
  if (affectedVillages >= 10) return '#EF4444'; // Crimson
  if (affectedVillages >= 8) return '#F97316'; // Orange
  return '#F59E0B'; // Amber
}

function attachSafeTooltip(layer: L.Layer, htmlContent: string) {
  layer.bindTooltip(htmlContent, { sticky: true, direction: 'top' });
  layer.on('remove', () => {
    layer.closeTooltip();
    layer.unbindTooltip();
  });
}

function computeDrawerAwareCenter(
  map: L.Map,
  lat: number,
  lng: number,
  targetZoom: number
): L.LatLngExpression {
  const container = map.getContainer();
  const containerWidth = container?.clientWidth ?? 0;
  const containerHeight = container?.clientHeight ?? 0;
  const isTabletOrUp = typeof window !== 'undefined' ? window.innerWidth >= 768 : containerWidth >= 700;

  if (isTabletOrUp && containerWidth >= 680) {
    const drawerWidth = containerWidth >= 1024 ? 440 : 400;
    const pixelOffsetX = Math.min(175, Math.round(drawerWidth * 0.36));
    const projected = map.project([lat, lng], targetZoom);
    return map.unproject(L.point(projected.x + pixelOffsetX, projected.y), targetZoom);
  }

  // On smartphone (<768px), SiteDetailDrawer is an 85dvh bottom sheet: shift center down so marker sits in top visible strip
  if (!isTabletOrUp && containerHeight >= 360) {
    const pixelOffsetY = Math.min(180, Math.round(containerHeight * 0.28));
    const projected = map.project([lat, lng], targetZoom);
    return map.unproject(L.point(projected.x, projected.y + pixelOffsetY), targetZoom);
  }

  return [lat, lng];
}

const MarSiteMarker: React.FC<{
  site: MarSiteComputed;
  isSelected: boolean;
  opacity: number;
  onSelect: (site: MarSiteComputed) => void;
}> = React.memo(({ site, isSelected, opacity, onSelect }) => {
  const position = useMemo<[number, number]>(() => [site.lat, site.lng], [site.lat, site.lng]);
  const icon = useMemo(
    () =>
      createMarMarkerIcon(
        site.rank,
        site.suitabilityClass,
        site.recommendation.type,
        isSelected
      ),
    [site.rank, site.suitabilityClass, site.recommendation.type, isSelected]
  );

  const eventHandlers = useMemo(
    () => ({
      click: (e: L.LeafletMouseEvent) => {
        e.target?.closeTooltip?.();
        onSelect(site);
      },
    }),
    [onSelect, site]
  );

  return (
    <Marker
      position={position}
      icon={icon}
      opacity={opacity}
      zIndexOffset={isSelected ? 1000 : 100 - site.rank}
      eventHandlers={eventHandlers}
    >
      <LeafletTooltip direction="top" offset={[0, -14]}>
        <div className="space-y-0.5">
          <div className="font-bold text-xs flex items-center gap-1.5">
            <span>#{site.rank}</span>
            <span>{site.id}</span>
            <span>— {site.village}</span>
          </div>
          <div className="text-[11px] opacity-90">
            Skor Prioritas: <b>{site.compositePriorityScore.toFixed(1)}</b> ({site.suitabilityClass})
          </div>
          <div className="text-[10px] text-cyan-400 font-semibold">
            {site.recommendation.type}
          </div>
        </div>
      </LeafletTooltip>
    </Marker>
  );
});

const MapController: React.FC<{
  focusTarget: MapFocusTarget | null;
  clearFocusTarget: () => void;
  resetSignal: number;
  selectedSite: MarSiteComputed | null;
  basemapAttribution: string;
  siteBounds: L.LatLngBounds;
  sidebarCollapsed: boolean;
}> = ({
  focusTarget,
  clearFocusTarget,
  resetSignal,
  selectedSite,
  basemapAttribution,
  siteBounds,
  sidebarCollapsed,
}) => {
  const map = useMap();
  const handledNonceRef = useRef<number | null>(null);
  const prevAttributionRef = useRef<string | null>(null);
  const didInitialFitRef = useRef(false);

  // Fit all MAR sites inside the free map canvas (outside floating overlays on lg+, full-bleed on <lg)
  const fitToSites = useCallback(
    (animate: boolean) => {
      const width = map.getContainer()?.clientWidth ?? 0;
      const isDesktopLayout = typeof window !== 'undefined' ? window.innerWidth >= 1024 : width >= 960;
      const opts: L.FitBoundsOptions = isDesktopLayout
        ? {
            paddingTopLeft: L.point(Math.min(FIT_PAD_LEFT, Math.round(width * 0.3)), FIT_PAD_TOP),
            paddingBottomRight: L.point(FIT_PAD_RIGHT, FIT_PAD_BOTTOM),
            maxZoom: 12,
          }
        : {
            paddingTopLeft: L.point(24, 68),
            paddingBottomRight: L.point(52, 64),
            maxZoom: 12,
          };
      if (animate) {
        map.flyToBounds(siteBounds, { ...opts, duration: 0.7 });
      } else {
        map.fitBounds(siteBounds, { ...opts, animate: false });
      }
    },
    [map, siteBounds]
  );

  useEffect(() => {
    if (didInitialFitRef.current) return;
    didInitialFitRef.current = true;
    if (focusTarget) return;
    try {
      map.invalidateSize({ pan: false, animate: false });
      fitToSites(false);
    } catch {
      // keep default center/zoom
    }
  }, [map, fitToSites, focusTarget]);

  // Sync attribution cleanly when switching basemaps without remounting TileLayer DOM
  useEffect(() => {
    const ctrl = map.attributionControl;
    if (!ctrl) return;
    if (prevAttributionRef.current && prevAttributionRef.current !== basemapAttribution) {
      ctrl.removeAttribution(prevAttributionRef.current);
    }
    ctrl.addAttribution(basemapAttribution);
    prevAttributionRef.current = basemapAttribution;
  }, [map, basemapAttribution]);

  // Invalidate Leaflet canvas on container ResizeObserver, window resize, orientation change & visualViewport shifts
  useEffect(() => {
    const container = map.getContainer();
    let lastW = container.clientWidth;
    let lastH = container.clientHeight;
    let rafId: number | null = null;
    const timers: number[] = [];

    const safeInvalidate = () => {
      try {
        map.invalidateSize({ pan: false, animate: false });
      } catch {
        // ignore if unmounted
      }
    };

    const observer = new ResizeObserver(() => {
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (nextW === lastW && nextH === lastH) return;
      lastW = nextW;
      lastH = nextH;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(safeInvalidate);
    });
    observer.observe(container);

    const onViewportChange = () => {
      safeInvalidate();
      timers.push(window.setTimeout(safeInvalidate, 120));
      timers.push(window.setTimeout(safeInvalidate, 300));
    };

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    window.visualViewport?.addEventListener('resize', onViewportChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      observer.disconnect();
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      window.visualViewport?.removeEventListener('resize', onViewportChange);
    };
  }, [map]);

  // Re-measure map immediately and after sidebar width transition completes
  useEffect(() => {
    const run = () => {
      try {
        map.invalidateSize({ pan: false, animate: false });
      } catch {
        // ignore
      }
    };
    run();
    const t1 = window.setTimeout(run, 120);
    const t2 = window.setTimeout(run, 250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [map, sidebarCollapsed]);

  useEffect(() => {
    if (!focusTarget || handledNonceRef.current === focusTarget.nonce) return;
    handledNonceRef.current = focusTarget.nonce;

    const timer = window.setTimeout(() => {
      try {
        map.invalidateSize({ pan: false, animate: false });
        map.stop();
        const targetLatLng = computeDrawerAwareCenter(
          map,
          focusTarget.lat,
          focusTarget.lng,
          focusTarget.zoom
        );
        map.flyTo(targetLatLng, focusTarget.zoom, {
          duration: 0.8,
        });
      } catch {
        map.setView([focusTarget.lat, focusTarget.lng], focusTarget.zoom);
      } finally {
        clearFocusTarget();
      }
    }, 40);

    return () => window.clearTimeout(timer);
  }, [focusTarget, clearFocusTarget, map]);

  // Gently pan if user clicks a marker that would otherwise sit underneath SiteDetailDrawer
  useEffect(() => {
    if (!selectedSite || focusTarget) return;
    const container = map.getContainer();
    const width = container?.clientWidth ?? 0;
    const height = container?.clientHeight ?? 0;
    const isTabletOrUp = typeof window !== 'undefined' ? window.innerWidth >= 768 : width >= 700;
    try {
      const pt = map.latLngToContainerPoint([selectedSite.lat, selectedSite.lng]);
      if (isTabletOrUp && width >= 680) {
        const drawerWidth = width >= 1024 ? 440 : 400;
        if (pt.x > width - drawerWidth - 24) {
          const panCenter = computeDrawerAwareCenter(
            map,
            selectedSite.lat,
            selectedSite.lng,
            map.getZoom()
          );
          map.panTo(panCenter, { animate: true, duration: 0.35 });
        }
      } else if (!isTabletOrUp && height >= 360) {
        if (pt.y > height * 0.34) {
          const panCenter = computeDrawerAwareCenter(
            map,
            selectedSite.lat,
            selectedSite.lng,
            map.getZoom()
          );
          map.panTo(panCenter, { animate: true, duration: 0.35 });
        }
      }
    } catch {
      // ignore
    }
  }, [selectedSite, focusTarget, map]);

  useEffect(() => {
    if (resetSignal > 0) {
      try {
        map.stop();
        fitToSites(true);
      } catch {
        map.setView(PATI_CENTER, PATI_DEFAULT_ZOOM);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal, map]);

  return null;
};

export const MapPage: React.FC = () => {
  const {
    sites,
    selectedSiteId,
    selectedSite,
    setSelectedSiteId,
    mapFocusTarget,
    clearMapFocusTarget,
    theme,
    resetWeights,
    setActivePage,
    sidebarCollapsed,
    user,
  } = useApp();
  const scenario = useScenarioStatus();

  const [basemap, setBasemap] = useState<BasemapType>(() => (theme === 'light' ? 'light' : 'dark'));
  const [useFallbackTiles, setUseFallbackTiles] = useState(false);
  const tileErrorCountRef = useRef(0);
  const [layers, setLayers] = useState<LayerVisibilityState>(INITIAL_LAYERS);

  // Reset tile fallback when user switches basemap
  useEffect(() => {
    setUseFallbackTiles(false);
    tileErrorCountRef.current = 0;
  }, [basemap]);

  const handlePrimaryTileError = useCallback(() => {
    tileErrorCountRef.current += 1;
    if (tileErrorCountRef.current >= 4) {
      setUseFallbackTiles(true);
    }
  }, []);
  // Desktop (>=1024px) floating panel state; Mobile/Tablet (<1024px) always starts closed via mobileSheet='none'
  const [layerPanelOpen, setLayerPanelOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerHeight >= 860 && window.innerWidth >= 1440
  );
  const [legendOpen, setLegendOpen] = useState(true);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'filter' | 'layers' | 'legend'>('none');
  const [resetSignal, setResetSignal] = useState(0);

  // Close mobile bottom sheet when a site detail drawer opens or Escape is pressed
  useEffect(() => {
    if (selectedSiteId) {
      setMobileSheet('none');
    }
  }, [selectedSiteId]);

  useEffect(() => {
    if (mobileSheet === 'none') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSheet('none');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileSheet]);

  // Keep the street basemap in sync with Dark / Light presentation mode (satellite & topo untouched)
  useEffect(() => {
    setBasemap((prev) =>
      prev === 'dark' || prev === 'light' ? (theme === 'light' ? 'light' : 'dark') : prev
    );
  }, [theme]);

  const siteBounds = useMemo(
    () =>
      L.latLngBounds(
        marDataService.getMarSitesRaw().map((s) => [s.lat, s.lng] as [number, number])
      ),
    []
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | CatZone>('ALL');
  const [suitabilityFilter, setSuitabilityFilter] = useState<'ALL' | SuitabilityClass>('ALL');
  const [structureFilter, setStructureFilter] = useState<'ALL' | MarStructureType>('ALL');

  const geoData = useMemo(() => marDataService.getGeoJsonLayers(), []);

  const handleSelectMarker = useCallback(
    (site: MarSiteComputed) => {
      setSelectedSiteId(site.id);
    },
    [setSelectedSiteId]
  );

  // Dynamically synchronize Weighted Overlay suitability zones with real-time MCDA site scores
  const dynamicSuitabilityLayer = useMemo(() => {
    const zoneDistrictMap: Record<string, string[]> = {
      'Koridor Aluvial Juwana–Jakenan–Gabus': ['MAR-PT-06', 'MAR-PT-09', 'MAR-PT-11', 'MAR-PT-16'],
      'Sabuk Karst & Kipas Aluvial Sukolilo–Kayen': ['MAR-PT-01', 'MAR-PT-02', 'MAR-PT-13', 'MAR-PT-14'],
      'Zona Transisi Kaki Kendeng Tambakromo–Winong–Pucakwangi': [
        'MAR-PT-03',
        'MAR-PT-04',
        'MAR-PT-05',
        'MAR-PT-07',
        'MAR-PT-08',
        'MAR-PT-10',
        'MAR-PT-12',
      ],
      'Zona Imbuhan Apron Muria Wedarijaksa': ['MAR-PT-18'],
      'Dataran Pesisir–Lempung Juwana–Batangan': ['MAR-PT-15', 'MAR-PT-17'],
    };

    const siteById = new Map(sites.map((s) => [s.id, s]));
    const sigParts: string[] = [];

    const features = geoData.marSuitability.features.map((feat) => {
      const p = feat.properties ?? {};
      const memberIds = zoneDistrictMap[p.zoneName as string] ?? [];
      const memberSites = memberIds
        .map((id) => siteById.get(id))
        .filter((s): s is MarSiteComputed => Boolean(s));

      if (memberSites.length === 0) return feat;

      const scores = memberSites.map((s) => s.compositePriorityScore);
      const avg = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
      const min = Math.min(...scores).toFixed(1);
      const max = Math.max(...scores).toFixed(1);
      const liveClass = classifySuitability(avg);
      const liveColor = getSuitabilityColor(liveClass);
      const indexRange = memberSites.length === 1 ? `${avg.toFixed(1)}` : `${min} – ${max}`;
      sigParts.push(`${p.zoneName}:${avg.toFixed(1)}:${liveClass}`);

      return {
        ...feat,
        properties: {
          ...p,
          suitabilityClass: liveClass,
          color: liveColor,
          indexRange,
          liveAvg: avg,
        },
      };
    });

    return {
      data: { ...geoData.marSuitability, features },
      signature: sigParts.join('|'),
    };
  }, [geoData.marSuitability, sites]);

  // Ensure focused site marker is always visible (unfiltered & marker layer ON) when Lihat di Peta triggers
  useEffect(() => {
    if (!mapFocusTarget) return;
    setLayers((prev) =>
      prev.marMarkers.visible
        ? prev
        : { ...prev, marMarkers: { ...prev.marMarkers, visible: true } }
    );
    setSearchQuery('');
    setCatFilter('ALL');
    setSuitabilityFilter('ALL');
    setStructureFilter('ALL');
  }, [mapFocusTarget]);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sites.filter((s) => {
      if (catFilter !== 'ALL' && s.catZone !== catFilter) return false;
      if (suitabilityFilter !== 'ALL' && s.suitabilityClass !== suitabilityFilter) return false;
      if (structureFilter !== 'ALL' && s.recommendation.type !== structureFilter) return false;
      if (q) {
        const hay = `${s.id} ${s.name} ${s.village} ${s.district} ${s.recommendation.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sites, searchQuery, catFilter, suitabilityFilter, structureFilter]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    catFilter !== 'ALL' ||
    suitabilityFilter !== 'ALL' ||
    structureFilter !== 'ALL';

  const clearFilters = () => {
    setSearchQuery('');
    setCatFilter('ALL');
    setSuitabilityFilter('ALL');
    setStructureFilter('ALL');
  };

  const toggleLayer = (key: keyof LayerVisibilityState) => {
    setLayers((prev) => ({
      ...prev,
      [key]: { ...prev[key], visible: !prev[key].visible },
    }));
  };

  const setLayerOpacity = (key: keyof LayerVisibilityState, opacity: number) => {
    setLayers((prev) => ({
      ...prev,
      [key]: { ...prev[key], opacity },
    }));
  };

  // Memoized GeoJSON style callbacks so React-Leaflet updates SVG path opacity smoothly in-place without remounting
  const catStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const color = feature?.properties?.color ?? '#06B6D4';
      return {
        color,
        weight: 2,
        dashArray: '6 4',
        fillColor: color,
        fillOpacity: layers.catZones.opacity * 0.45,
        opacity: Math.min(1, layers.catZones.opacity + 0.3),
      };
    },
    [layers.catZones.opacity]
  );

  const droughtStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const villages = feature?.properties?.affectedVillages ?? 4;
      const fill = getDistrictChoroplethColor(villages);
      return {
        color: theme === 'dark' ? '#F8FAFC' : '#7C2D12',
        weight: theme === 'dark' ? 1 : 1.2,
        fillColor: fill,
        fillOpacity: layers.droughtDistricts.opacity * 0.6,
        opacity: Math.min(1, layers.droughtDistricts.opacity + 0.15),
      };
    },
    [layers.droughtDistricts.opacity, theme]
  );

  const suitabilityStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const color = feature?.properties?.color ?? '#10B981';
      return {
        color,
        weight: 1.5,
        fillColor: color,
        fillOpacity: layers.marSuitability.opacity * 0.65,
        opacity: Math.min(1, layers.marSuitability.opacity + 0.35),
      };
    },
    [layers.marSuitability.opacity]
  );

  const clayStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const color = feature?.properties?.color ?? '#D97706';
      return {
        color,
        weight: 1.5,
        fillColor: color,
        fillOpacity: layers.landsatClay.opacity * 0.65,
        opacity: Math.min(1, layers.landsatClay.opacity + 0.4),
      };
    },
    [layers.landsatClay.opacity]
  );

  const runoffStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const color = feature?.properties?.color ?? '#A855F7';
      return {
        color,
        weight: 1.5,
        dashArray: '4 4',
        fillColor: color,
        fillOpacity: layers.landsatRunoff.opacity * 0.6,
        opacity: Math.min(1, layers.landsatRunoff.opacity + 0.4),
      };
    },
    [layers.landsatRunoff.opacity]
  );

  const riversStyle = useCallback(
    (feature?: Feature): PathOptions => {
      const isLightMap = basemap === 'light' || basemap === 'topo';
      const primaryColor = isLightMap ? '#0284C7' : '#38BDF8';
      const secondaryColor = isLightMap ? '#0369A1' : '#0EA5E9';
      return {
        color: feature?.properties?.order === 1 ? primaryColor : secondaryColor,
        weight: feature?.properties?.order === 1 ? 3.5 : 2.1,
        opacity: layers.rivers.opacity,
      };
    },
    [layers.rivers.opacity, basemap]
  );

  const lineamentStyle = useCallback(
    (): PathOptions => ({
      color: '#F43F5E',
      weight: 3,
      dashArray: '8 5',
      opacity: layers.landsatLineament.opacity,
    }),
    [layers.landsatLineament.opacity]
  );

  const onEachCatFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">${p.name}</div><div style="font-size:11px;opacity:0.85">Luas segmen Pati: ±${p.areaKm2} km²<br/>${p.aquiferPotential}</div>`
    );
  }, []);

  const onEachDroughtFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">Kec. ${p.name}</div><div style="font-size:11px">Terdampak: <b>${p.affectedVillages} Desa</b> (${p.severity})<br/>Zona: ${p.catZone}</div>`
    );
  }, []);

  const onEachSuitabilityFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">${p.zoneName}</div><div style="font-size:11px">Kelas Overlay: <b>${p.suitabilityClass}</b> (Indeks ${p.indexRange})</div>`
    );
  }, []);

  const onEachClayFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">Landsat 8 — Kandungan Lempung</div><div style="font-size:11px">${p.label}<br/>Rasio SWIR1/SWIR2: <b>${p.ratio}</b></div>`
    );
  }, []);

  const onEachRunoffFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">Landsat 8 — Potensi Limpasan</div><div style="font-size:11px">${p.label}<br/>Kelas: <b>${p.runoffClass}</b></div>`
    );
  }, []);

  const onEachRiverFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">${p.name}</div><div style="font-size:11px">Kategori: ${p.type}</div>`
    );
  }, []);

  const onEachLineamentFeature = useCallback((feature: Feature, layer: L.Layer) => {
    const p = feature.properties ?? {};
    attachSafeTooltip(
      layer,
      `<div style="font-weight:700">Landsat 8 — Zona Rekahan Batuan</div><div style="font-size:11px">${p.label}<br/>Kepadatan: <b>${p.density}</b></div>`
    );
  }, []);

  const drawerOpen = Boolean(selectedSiteId);
  const canEditWeights = Boolean(user?.permissions.canEditWeights);

  const activeDropdownFilterCount =
    (catFilter !== 'ALL' ? 1 : 0) +
    (suitabilityFilter !== 'ALL' ? 1 : 0) +
    (structureFilter !== 'ALL' ? 1 : 0);

  const layerItems = [
    { key: 'marMarkers' as const, label: 'Titik Rekomendasi MAR (18)', dotClass: 'bg-emerald-500' },
    { key: 'droughtDistricts' as const, label: '11 Kec. Rawan Kekeringan (85 Desa)', dotClass: 'bg-red-500' },
    { key: 'catZones' as const, label: 'Zona CAT Kudus & Pati-Rembang', dotClass: 'bg-cyan-500' },
    { key: 'marSuitability' as const, label: 'Zonasi Kesesuaian Overlay MAR', dotClass: 'bg-emerald-500' },
    { key: 'rivers' as const, label: 'Jaringan Sungai Juwana & Anak', dotClass: 'bg-sky-400' },
    { key: 'landsatLineament' as const, label: 'Landsat 8: Zona Rekahan Batuan', dotClass: 'bg-rose-500' },
    { key: 'landsatClay' as const, label: 'Landsat 8: Lempung (SWIR1/SWIR2)', dotClass: 'bg-amber-600' },
    { key: 'landsatRunoff' as const, label: 'Landsat 8: Potensi Limpasan', dotClass: 'bg-purple-500' },
  ];

  const activeLayerCount = layerItems.filter((item) => layers[item.key].visible).length;

  const anyLegendLayer = activeLayerCount > 0;

  const renderLayerControlsContent = (isTouchSheet: boolean) => (
    <div className="space-y-4">
      {/* Basemap Switcher */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Basemap (Tanpa API Key)
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(BASEMAP_CONFIG) as BasemapType[]).map((key) => {
            const cfg = BASEMAP_CONFIG[key];
            const active = basemap === key;
            return (
              <button
                type="button"
                key={key}
                onClick={() => setBasemap(key)}
                aria-pressed={active}
                className={`${
                  isTouchSheet ? 'min-h-[48px] py-2 px-1.5 text-[11px]' : 'py-1.5 px-1 text-[10px]'
                } rounded-xl font-semibold flex flex-col items-center justify-center gap-1 border transition-all duration-200 ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border-cyan-500/60 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/70 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                {cfg.icon}
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layer Toggles & Opacity Sliders */}
      <div className="space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sliders className="w-3 h-3" />
          Layer Tematik &amp; Landsat 8
        </div>

        {layerItems.map((item) => {
          const st = layers[item.key];
          return (
            <div
              key={item.key}
              className={`${
                isTouchSheet ? 'p-3' : 'px-2.5 py-2'
              } rounded-xl border transition-all duration-200 ${
                st.visible
                  ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                  : 'bg-transparent border-slate-200/60 dark:border-slate-800/70 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  className={`flex items-center gap-2.5 text-left min-w-0 flex-1 ${
                    isTouchSheet ? 'min-h-[40px]' : ''
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`} />
                  <span
                    className={`${
                      isTouchSheet ? 'text-xs' : 'text-[11px]'
                    } font-medium text-slate-800 dark:text-slate-200 truncate`}
                  >
                    {item.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  className={`${
                    isTouchSheet ? 'min-h-[40px] min-w-[40px]' : 'p-1'
                  } rounded-lg inline-flex items-center justify-center transition-colors ${
                    st.visible
                      ? 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/10'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  title={st.visible ? 'Sembunyikan layer' : 'Tampilkan layer'}
                  aria-label={st.visible ? `Sembunyikan ${item.label}` : `Tampilkan ${item.label}`}
                >
                  {st.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              {st.visible && (
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 w-12">Opasitas</span>
                  <input
                    type="range"
                    title="Atur opasitas layer"
                    aria-label={`Atur opasitas ${item.label}`}
                    min={0.15}
                    max={1}
                    step={0.05}
                    value={st.opacity}
                    onChange={(e) => setLayerOpacity(item.key, parseFloat(e.target.value))}
                    className="mar-slider flex-1 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"
                  />
                  <span className="text-[10px] font-mono tabular-nums text-slate-600 dark:text-slate-400 w-9 text-right">
                    {Math.round(st.opacity * 100)}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderLegendItemsContent = (isTouchSheet: boolean) => (
    <div
      className={`space-y-3 ${
        isTouchSheet ? 'text-xs' : 'text-[10px]'
      } text-slate-700 dark:text-slate-300`}
    >
      {!anyLegendLayer && (
        <div className="text-slate-500 dark:text-slate-400">Tidak ada layer aktif.</div>
      )}

      {layers.marMarkers.visible && (
        <div className="space-y-1.5">
          <div
            className={`${
              isTouchSheet ? 'text-xs' : 'text-[11px]'
            } font-semibold text-slate-900 dark:text-slate-100`}
          >
            Titik MAR{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              (angka = peringkat)
            </span>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] ring-1 ring-black/10" /> Sangat
              Sesuai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] ring-1 ring-black/10" /> Sesuai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] ring-1 ring-black/10" /> Cukup
              Sesuai
            </span>
          </div>
          <div className="text-slate-500 dark:text-slate-400">
            Titik sudut marker = jenis struktur:
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {STRUCTURE_LEGEND.map((s) => (
              <span key={s.type} className="inline-flex items-center gap-1.5 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-slate-900/70 ${getStructureDotClass(
                    s.type
                  )}`}
                />
                <span className="truncate">{s.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {layers.marSuitability.visible && (
        <div className="space-y-1">
          <div
            className={`${
              isTouchSheet ? 'text-xs' : 'text-[11px]'
            } font-semibold text-slate-900 dark:text-slate-100`}
          >
            Zonasi Overlay MAR (live)
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#10B981]/70 border border-[#10B981]" /> Sangat
              Sesuai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#06B6D4]/70 border border-[#06B6D4]" /> Sesuai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#F59E0B]/70 border border-[#F59E0B]" /> Cukup
            </span>
          </div>
        </div>
      )}

      {layers.droughtDistricts.visible && (
        <div className="space-y-1">
          <div
            className={`${
              isTouchSheet ? 'text-xs' : 'text-[11px]'
            } font-semibold text-slate-900 dark:text-slate-100`}
          >
            Kekeringan per Kecamatan
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#EF4444]" /> ≥10 Desa
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#F97316]" /> 8–9 Desa
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[#F59E0B]" /> 3–6 Desa
            </span>
          </div>
        </div>
      )}

      {layers.catZones.visible && (
        <div className="space-y-1">
          <div
            className={`${
              isTouchSheet ? 'text-xs' : 'text-[11px]'
            } font-semibold text-slate-900 dark:text-slate-100`}
          >
            Cekungan Air Tanah (CAT)
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm border border-dashed border-cyan-500 bg-cyan-500/30" />{' '}
              CAT Kudus
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm border border-dashed border-blue-500 bg-blue-500/30" />{' '}
              CAT Pati-Rembang
            </span>
          </div>
        </div>
      )}

      {(layers.rivers.visible ||
        layers.landsatLineament.visible ||
        layers.landsatRunoff.visible ||
        layers.landsatClay.visible) && (
        <div className="space-y-1">
          <div
            className={`${
              isTouchSheet ? 'text-xs' : 'text-[11px]'
            } font-semibold text-slate-900 dark:text-slate-100`}
          >
            Hidrologi &amp; Landsat 8
          </div>
          <div className="grid grid-cols-1 gap-y-1">
            {layers.rivers.visible && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-[3px] rounded bg-sky-500" /> Sungai Juwana &amp; anak sungai
              </span>
            )}
            {layers.landsatLineament.visible && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0 border-t-2 border-dashed border-rose-500" /> Kelurusan zona
                rekahan batuan
              </span>
            )}
            {layers.landsatRunoff.visible && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-fuchsia-500/60 border border-fuchsia-400" />{' '}
                Koridor potensi limpasan tinggi
              </span>
            )}
            {layers.landsatClay.visible && (
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Lempung SWIR:</span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#2DD4BF]" /> Rendah
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" /> Sedang
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#D97706]" /> Tinggi
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={`relative h-full w-full overflow-hidden ${drawerOpen ? 'mar-drawer-open' : ''}`}>
      {/* ====================================================================
          MOBILE & TABLET (< lg): Compact Search + Filter Pill & Bottom FABs
          Default closed so >=85% of viewport stays open map canvas
      ==================================================================== */}
      <div
        className={`no-print lg:hidden absolute top-2.5 left-2.5 z-[800] flex flex-col gap-1.5 pointer-events-none transition-[right] duration-300 ease-out ${
          drawerOpen ? 'right-2.5 md:right-[412px]' : 'right-2.5'
        }`}
      >
        <div
          className={`pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-2xl ${OVERLAY_SURFACE}`}
        >
          {/* Full-width Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              title="Cari lokasi MAR"
              aria-label="Cari lokasi MAR"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari desa, kec., atau kode..."
              className="w-full min-h-[40px] pl-9 pr-9 rounded-xl text-xs bg-slate-100 dark:bg-slate-800/90 border border-slate-300/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                title="Hapus kata kunci pencarian"
                aria-label="Hapus kata kunci pencarian"
                className="min-h-[40px] min-w-[40px] absolute right-0 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Combined Filter Pill Button */}
          <button
            type="button"
            onClick={() => setMobileSheet((cur) => (cur === 'filter' ? 'none' : 'filter'))}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 shrink-0 transition-colors ${
              activeDropdownFilterCount > 0 || mobileSheet === 'filter'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border-slate-300/80 dark:border-slate-700'
            }`}
            title="Saring lokasi berdasarkan Zona CAT, Kelas, atau Struktur"
            aria-label="Buka filter peta"
          >
            <Filter className="w-3.5 h-3.5 shrink-0" />
            <span>Filter</span>
            {activeDropdownFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-extrabold bg-slate-950 text-cyan-300 leading-none">
                {activeDropdownFilterCount}
              </span>
            )}
          </button>

          {/* Recenter Button */}
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center bg-slate-100 dark:bg-slate-800/90 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 shrink-0 transition-colors"
            title="Pusatkan ulang peta ke Kabupaten Pati"
            aria-label="Pusatkan ulang peta"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Active filter summary / Empty state strip on Mobile & Tablet */}
        {(hasActiveFilter || filteredSites.length === 0) && (
          <div className="pointer-events-auto self-start flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-300 dark:border-slate-700 shadow-lg text-[11px]">
            <span className="font-mono tabular-nums font-bold text-cyan-800 dark:text-cyan-300">
              {filteredSites.length}/{sites.length} Titik
            </span>
            {filteredSites.length === 0 && (
              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                • Tidak ada yang cocok
              </span>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Mobile & Tablet Floating Action Buttons (FABs) for Layer & Legend (< lg) */}
      {mobileSheet === 'none' && (
        <div className="no-print lg:hidden absolute bottom-3 left-2.5 sm:left-3 z-[800] flex items-center gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => setMobileSheet('layers')}
            className={`pointer-events-auto min-h-[44px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-2 active:scale-95 transition-all ${OVERLAY_SURFACE}`}
            aria-label="Buka kontrol layer dan basemap"
          >
            <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Layer</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 leading-none">
              {activeLayerCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileSheet('legend')}
            className={`pointer-events-auto min-h-[44px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-2 active:scale-95 transition-all ${OVERLAY_SURFACE}`}
            aria-label="Buka legenda peta"
          >
            <ListTree className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Legenda</span>
          </button>
        </div>
      )}

      {/* Mobile & Tablet Bottom Sheet for Filter / Layers / Legend (< lg) */}
      {mobileSheet !== 'none' && (
        <div className="no-print lg:hidden fixed inset-0 z-[1250] flex items-end justify-center">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setMobileSheet('none')}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-lg max-h-[82dvh] flex flex-col rounded-t-2xl bg-white dark:bg-[#0F172A] border-t border-x border-slate-300 dark:border-slate-700 shadow-2xl animate-slide-in-up">
            {/* Drag handle */}
            <div
              className="pt-2.5 pb-1 flex justify-center shrink-0 cursor-pointer"
              onClick={() => setMobileSheet('none')}
            >
              <span className="w-11 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            {/* Sheet Header */}
            <div className="px-4 pb-3 pt-1 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                {mobileSheet === 'filter' && (
                  <>
                    <Filter className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Filter Titik Rekomendasi MAR
                    </h3>
                  </>
                )}
                {mobileSheet === 'layers' && (
                  <>
                    <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Kontrol Layer &amp; Basemap
                    </h3>
                  </>
                )}
                {mobileSheet === 'legend' && (
                  <>
                    <ListTree className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Legenda Peta Dinamis
                    </h3>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 transition-colors"
                aria-label="Tutup panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sheet Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {mobileSheet === 'filter' && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="mobile-cat-filter"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Zona Cekungan Air Tanah (CAT)
                    </label>
                    <select
                      id="mobile-cat-filter"
                      title="Filter Zona CAT"
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value as 'ALL' | CatZone)}
                      className="w-full min-h-[44px] px-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="ALL">Semua Zona CAT</option>
                      <option value="CAT Kudus">CAT Kudus</option>
                      <option value="CAT Pati-Rembang">CAT Pati-Rembang</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mobile-class-filter"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Kelas Kelayakan Prioritas
                    </label>
                    <select
                      id="mobile-class-filter"
                      title="Filter Kelas Kelayakan"
                      value={suitabilityFilter}
                      onChange={(e) =>
                        setSuitabilityFilter(e.target.value as 'ALL' | SuitabilityClass)
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="ALL">Semua Kelas Kelayakan</option>
                      <option value="Sangat Sesuai">Sangat Sesuai</option>
                      <option value="Sesuai">Sesuai</option>
                      <option value="Cukup Sesuai">Cukup Sesuai</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mobile-struct-filter"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Jenis Struktur Resapan MAR
                    </label>
                    <select
                      id="mobile-struct-filter"
                      title="Filter Struktur MAR"
                      value={structureFilter}
                      onChange={(e) =>
                        setStructureFilter(e.target.value as 'ALL' | MarStructureType)
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="ALL">Semua Jenis Struktur</option>
                      <option value="Infiltration Basin">Infiltration Basin</option>
                      <option value="Sumur Resapan (Recharge Well)">
                        Sumur Resapan (Recharge Well)
                      </option>
                      <option value="Check Dam">Check Dam</option>
                      <option value="Embung Resapan">Embung Resapan</option>
                    </select>
                  </div>

                  <div className="pt-2 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Reset Filter
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileSheet('none')}
                      className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 text-xs font-bold shadow-sm"
                    >
                      Tampilkan ({filteredSites.length}/{sites.length} Titik)
                    </button>
                  </div>
                </div>
              )}

              {mobileSheet === 'layers' && renderLayerControlsContent(true)}
              {mobileSheet === 'legend' && renderLegendItemsContent(true)}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          DESKTOP (lg+): Inline Search/Filter Bar + Collapsible Floating Panels
      ==================================================================== */}
      <div
        className={`no-print hidden lg:flex absolute top-3 bottom-3 left-3 z-[800] flex-col items-start gap-2 pointer-events-none transition-[right] duration-300 ease-out ${
          drawerOpen ? 'right-[452px]' : 'right-3'
        }`}
      >
        {/* Row 1: Search & Filter toolbar + Simulation badge */}
        <div className="self-stretch shrink-0 flex flex-wrap items-start gap-2">
          <div
            className={`pointer-events-auto flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl max-w-full ${OVERLAY_SURFACE}`}
          >
            {/* Search Input */}
            <div className="relative w-52 xl:w-60">
              <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                title="Cari lokasi MAR"
                aria-label="Cari lokasi MAR"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari desa, kecamatan, kode..."
                className="w-full h-8 pl-8 pr-7 rounded-xl text-xs bg-slate-100 dark:bg-slate-800/90 border border-slate-300/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="Hapus kata kunci pencarian"
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <Filter className="w-3.5 h-3.5 mx-0.5 text-slate-500 dark:text-slate-400" />

            {/* Filter CAT */}
            <select
              title="Filter Zona CAT"
              aria-label="Filter Zona CAT"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'ALL' | CatZone)}
              className={`${SELECT_BASE} ${catFilter !== 'ALL' ? SELECT_ACTIVE : SELECT_IDLE}`}
            >
              <option value="ALL">Semua CAT</option>
              <option value="CAT Kudus">CAT Kudus</option>
              <option value="CAT Pati-Rembang">CAT Pati-Rembang</option>
            </select>

            {/* Filter Suitability */}
            <select
              title="Filter Kelas Kelayakan"
              aria-label="Filter Kelas Kelayakan"
              value={suitabilityFilter}
              onChange={(e) => setSuitabilityFilter(e.target.value as 'ALL' | SuitabilityClass)}
              className={`${SELECT_BASE} ${
                suitabilityFilter !== 'ALL' ? SELECT_ACTIVE : SELECT_IDLE
              }`}
            >
              <option value="ALL">Semua Kelas</option>
              <option value="Sangat Sesuai">Sangat Sesuai</option>
              <option value="Sesuai">Sesuai</option>
              <option value="Cukup Sesuai">Cukup Sesuai</option>
            </select>

            {/* Filter Structure */}
            <select
              title="Filter Struktur MAR"
              aria-label="Filter Struktur MAR"
              value={structureFilter}
              onChange={(e) => setStructureFilter(e.target.value as 'ALL' | MarStructureType)}
              className={`${SELECT_BASE} ${
                structureFilter !== 'ALL' ? SELECT_ACTIVE : SELECT_IDLE
              }`}
            >
              <option value="ALL">Semua Struktur</option>
              <option value="Infiltration Basin">Infiltration Basin</option>
              <option value="Sumur Resapan (Recharge Well)">Sumur Resapan (Recharge Well)</option>
              <option value="Check Dam">Check Dam</option>
              <option value="Embung Resapan">Embung Resapan</option>
            </select>

            {/* Result Counter & Reset */}
            <div className="flex items-center gap-1 pl-0.5">
              <span className="h-8 inline-flex items-center px-2.5 rounded-xl text-[11px] font-mono tabular-nums font-bold bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/30 whitespace-nowrap">
                {filteredSites.length}/{sites.length} Titik
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-8 px-2 rounded-xl text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 transition-colors animate-fade-in"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Pusatkan ulang peta ke seluruh titik MAR Kabupaten Pati"
                aria-label="Pusatkan ulang peta"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Simulation Active badge */}
          {scenario.isModified && (
            <div
              className="pointer-events-auto ml-auto animate-scale-in flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 rounded-2xl bg-amber-50/95 dark:bg-amber-500/15 backdrop-blur-xl border border-amber-400 dark:border-amber-400/50 shadow-xl shadow-amber-900/10 dark:shadow-black/40"
              role="status"
              aria-live="polite"
            >
              <span className="relative flex w-2.5 h-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-amber-500" />
              </span>
              <div className="leading-tight min-w-0">
                <div className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                  <FlaskConical className="w-3 h-3" />
                  Simulasi Aktif
                </div>
                <div className="text-[10px] font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-300/90 truncate max-w-[13rem]">
                  {scenario.label} • {scenario.ratioLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('simulator')}
                className="h-7 px-2 rounded-lg text-[11px] font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 transition-colors"
                title="Buka Simulator Bobot MCDA"
              >
                Ubah
              </button>
              {canEditWeights && (
                <button
                  type="button"
                  onClick={resetWeights}
                  className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 transition-colors"
                  title="Kembalikan ke skenario Default Seimbang (60:40)"
                  aria-label="Kembalikan ke skenario default"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Empty Filter Banner */}
        {filteredSites.length === 0 && (
          <div className="pointer-events-auto shrink-0 animate-fade-in px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-semibold shadow-xl flex items-center gap-3 border border-amber-500">
            <span>Tidak ada titik MAR yang cocok dengan kombinasi filter saat ini.</span>
            <button
              type="button"
              onClick={clearFilters}
              className="px-2.5 py-1 rounded-lg bg-slate-950 text-white text-[11px] font-bold hover:bg-slate-800 transition-colors"
            >
              Tampilkan Semua
            </button>
          </div>
        )}

        {/* Collapsible Layer Control Panel */}
        {layerPanelOpen ? (
          <div
            className={`pointer-events-auto w-[264px] max-w-full min-h-0 shrink flex flex-col rounded-2xl overflow-hidden animate-fade-in ${OVERLAY_SURFACE}`}
          >
            <div className="shrink-0 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  Kontrol Layer &amp; Basemap
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLayerPanelOpen(false)}
                className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Sembunyikan panel layer"
                aria-label="Sembunyikan panel layer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {renderLayerControlsContent(false)}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setLayerPanelOpen(true);
              if (typeof window !== 'undefined' && window.innerHeight < 780) {
                setLegendOpen(false);
              }
            }}
            className={`pointer-events-auto shrink-0 flex items-center gap-2 h-9 px-3 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-cyan-500 transition-colors ${OVERLAY_SURFACE}`}
            title="Tampilkan panel kontrol layer & basemap"
          >
            <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Layer &amp; Basemap</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Compact Dynamic Legend */}
        <div
          className={`mt-auto pointer-events-auto w-[264px] max-w-full shrink-0 rounded-2xl overflow-hidden ${OVERLAY_SURFACE}`}
        >
          <button
            type="button"
            onClick={() => setLegendOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            aria-expanded={legendOpen}
          >
            <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              <ListTree className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              Legenda Peta
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                legendOpen ? '' : 'rotate-180'
              }`}
            />
          </button>

          {legendOpen && (
            <div className="px-3.5 pb-3 pt-0.5 max-h-[34vh] overflow-y-auto animate-fade-in">
              {renderLegendItemsContent(false)}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Tip Pill (Desktop only) */}
      {!drawerOpen && (
        <div className="no-print hidden lg:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-[790] items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-slate-300/80 dark:border-slate-700/80 backdrop-blur-md text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-lg pointer-events-none animate-fade-in whitespace-nowrap">
          <Compass className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          Klik marker untuk melihat skor &amp; rekomendasi struktur
        </div>
      )}

      {/* Main Leaflet Map */}
      <MapContainer
        center={PATI_CENTER}
        zoom={PATI_DEFAULT_ZOOM}
        className="h-full w-full z-10"
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        <MapController
          focusTarget={mapFocusTarget}
          clearFocusTarget={clearMapFocusTarget}
          resetSignal={resetSignal}
          selectedSite={selectedSite}
          basemapAttribution={
            useFallbackTiles ? OSM_FALLBACK_ATTRIBUTION : BASEMAP_CONFIG[basemap].attribution
          }
          siteBounds={siteBounds}
          sidebarCollapsed={sidebarCollapsed}
        />

        <TileLayer
          key={`${basemap}-${useFallbackTiles ? 'fallback' : 'primary'}`}
          url={useFallbackTiles ? BASEMAP_CONFIG[basemap].fallbackUrl : BASEMAP_CONFIG[basemap].url}
          opacity={basemap === 'dark' && !useFallbackTiles ? 0.92 : 1}
          eventHandlers={
            useFallbackTiles
              ? undefined
              : {
                  tileerror: handlePrimaryTileError,
                }
          }
        />
        {!useFallbackTiles && BASEMAP_CONFIG[basemap].overlayUrl && (
          <TileLayer
            key={`${basemap}-overlay`}
            url={BASEMAP_CONFIG[basemap].overlayUrl!}
            opacity={basemap === 'dark' ? 0.9 : 0.85}
          />
        )}

        {/* Layer 1: Zona CAT Kudus & CAT Pati-Rembang */}
        {layers.catZones.visible && (
          <GeoJSON
            key="layer-cat-zones"
            data={geoData.catZones}
            style={catStyle}
            onEachFeature={onEachCatFeature}
          />
        )}

        {/* Layer 2: 11 Kecamatan Rawan Kekeringan (Choropleth) */}
        {layers.droughtDistricts.visible && (
          <GeoJSON
            key="layer-drought-districts"
            data={geoData.droughtDistricts}
            style={droughtStyle}
            onEachFeature={onEachDroughtFeature}
          />
        )}

        {/* Layer 3: Zonasi Kesesuaian Weighted Overlay MAR (Real-Time MCDA) */}
        {layers.marSuitability.visible && (
          <GeoJSON
            key={`layer-mar-suitability-${dynamicSuitabilityLayer.signature}`}
            data={dynamicSuitabilityLayer.data}
            style={suitabilityStyle}
            onEachFeature={onEachSuitabilityFeature}
          />
        )}

        {/* Layer 4A: Landsat 8 Clay Mineral Ratio */}
        {layers.landsatClay.visible && (
          <GeoJSON
            key="layer-landsat-clay"
            data={geoData.landsatClay}
            style={clayStyle}
            onEachFeature={onEachClayFeature}
          />
        )}

        {/* Layer 4B: Landsat 8 Runoff Potential */}
        {layers.landsatRunoff.visible && (
          <GeoJSON
            key="layer-landsat-runoff"
            data={geoData.landsatRunoff}
            style={runoffStyle}
            onEachFeature={onEachRunoffFeature}
          />
        )}

        {/* Layer 5: Jaringan Sungai Utama */}
        {layers.rivers.visible && (
          <GeoJSON
            key="layer-rivers"
            data={geoData.rivers}
            style={riversStyle}
            onEachFeature={onEachRiverFeature}
          />
        )}

        {/* Layer 6: Landsat 8 Lineament Density (Zona Rekahan Batuan) */}
        {layers.landsatLineament.visible && (
          <GeoJSON
            key="layer-landsat-lineament"
            data={geoData.landsatLineament}
            style={lineamentStyle}
            onEachFeature={onEachLineamentFeature}
          />
        )}

        {/* Layer 7: Memoized Custom DivIcon MAR Priority Markers */}
        {layers.marMarkers.visible &&
          filteredSites.map((site) => (
            <MarSiteMarker
              key={site.id}
              site={site}
              isSelected={site.id === selectedSiteId}
              opacity={layers.marMarkers.opacity}
              onSelect={handleSelectMarker}
            />
          ))}
      </MapContainer>

      {/* Right Slide-Over Detail Drawer */}
      <SiteDetailDrawer />
    </div>
  );
};
