import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { infrastructureProjects } from '../../data/infrastructureProjects';
import { clustersData, getClusterById } from '../../data/clustersData';
import { zonesData } from '../../data/zonesData';
import { AssetCategory, ClusterId, IncidentReport } from '../../types';
import { Layers, Shield, Truck, Flame, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { escapeHtml } from '../../utils/mediaAndGeo';

interface GISMapProps {
  onSelectProject?: (id: string) => void;
  selectedProjectId?: string | null;
  filterCat?: AssetCategory | 'all';
  filterCluster?: ClusterId | 'all';
  onInspectIncident?: (ticketNumber: string) => void;
}

const TILE_LAYERS = {
  osm: {
    name: 'Standard OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: '',
  },
  dark: {
    name: 'Dark Tactical Canvas',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-osm-tiles',
  },
  satellite: {
    name: 'Esri Satellite Imagery',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri & GIS Community',
    className: '',
  },
};

const HUB_COORDS: Record<string, [number, number]> = {
  'hub-adama': [8.54, 39.27],
  'hub-jimma': [7.67, 36.83],
  'hub-nekemte': [9.08, 36.55],
  'hub-chiro': [9.07, 40.87],
  'hub-robe': [7.12, 40.0],
  'hub-yabelo': [4.88, 38.08],
};

const PROJECT_GEOCOORDS: Record<string, [number, number]> = {
  'proj-001': [4.83, 37.8],
  'proj-002': [8.58, 39.22],
  'proj-003': [7.14, 40.7],
  'proj-004': [9.05, 36.85],
  'proj-005': [8.38, 39.02],
  'proj-006': [7.96, 39.13],
  'proj-007': [7.72, 36.88],
  'proj-008': [9.22, 42.33],
};

const CONVOY_ROUTES: {
  id: string;
  clusterId: ClusterId;
  from: [number, number];
  to: [number, number];
  name: string;
  cargo: string;
}[] = [
  {
    id: 'conv-central',
    clusterId: 'central_oromia',
    from: [9.03, 38.74],
    to: [8.54, 39.27],
    name: 'Finfinnee HQ ↔ Shaggar & Adama Corridor',
    cargo: 'Flood Defense & Grain Reserve',
  },
  {
    id: 'conv-south',
    clusterId: 'south_oromia',
    from: [8.54, 39.27],
    to: [4.88, 38.08],
    name: 'Central ↔ South Cluster (Yabelo/Nageelle) Water Convoy',
    cargo: '28 Water Tankers & Fodder',
  },
  {
    id: 'conv-east',
    clusterId: 'east_oromia',
    from: [8.54, 39.27],
    to: [9.07, 40.87],
    name: 'Central ↔ East Cluster (Harar/Chiro) Grain Route',
    cargo: 'Mana Kuusaa Grain & RUTF',
  },
  {
    id: 'conv-southeast',
    clusterId: 'southeast_oromia',
    from: [8.54, 39.27],
    to: [7.12, 40.0],
    name: 'Central ↔ Southeast Cluster (Robe/Shashemene) Agro Route',
    cargo: 'Mechanized Seed & Wheat',
  },
  {
    id: 'conv-west',
    clusterId: 'west_oromia',
    from: [9.03, 38.74],
    to: [9.08, 36.55],
    name: 'Central ↔ West Cluster (Nekemte/Gimbi) IDP Route',
    cargo: 'IDP Shelter & Medical Kits',
  },
  {
    id: 'conv-southwest',
    clusterId: 'southwest_oromia',
    from: [9.03, 38.74],
    to: [7.67, 36.83],
    name: 'Central ↔ Southwest Cluster (Jimma/Bedele) Reserve Route',
    cargo: 'Emergency Nutrition & Water',
  },
];

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

const RISK_HEAT_COLORS: Record<string, string> = {
  critical: '#ef4444',
  severe: '#f97316',
  watch: '#eab308',
  normal: '#22c55e',
};

const SEVERITY_PIN_COLORS: Record<IncidentReport['severity'], string> = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#eab308',
  low: '#3b82f6',
};

function getIncidentLatLng(inc: IncidentReport, index: number): [number, number] {
  if (inc.coordinates && Number.isFinite(inc.coordinates.lat) && Number.isFinite(inc.coordinates.lng)) {
    return [inc.coordinates.lat, inc.coordinates.lng];
  }
  const zone = zonesData.find((z) => z.legacy_zone_id === inc.legacy_zone_id || z.id === inc.zoneId);
  if (zone) {
    const jitterLat = ((index % 5) - 2) * 0.06;
    const jitterLng = (((index * 3) % 5) - 2) * 0.06;
    const lat = 10.4 - (zone.coordinates.y / 100) * 6.3 + jitterLat;
    const lng = 34.4 + (zone.coordinates.x / 100) * 8.4 + jitterLng;
    return [lat, lng];
  }
  const cl = getClusterById(inc.clusterId);
  return [cl.coordinates.lat, cl.coordinates.lng];
}

const InteractiveGISMap: React.FC<GISMapProps> = ({
  onSelectProject,
  selectedProjectId,
  filterCat = 'all',
  filterCluster = 'all',
  onInspectIncident,
}) => {
  const { getLocalized, L: tr } = useLanguage();
  const {
    warehouseHubs,
    incidents,
    rebalanceTransfers,
    setActiveTab,
    setDeepLinkTicket,
  } = useAppState();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const convoyLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeLayer, setActiveLayer] = useState<'osm' | 'dark' | 'satellite'>('dark');
  const [showConvoys, setShowConvoys] = useState(true);
  const [showHeatmaps, setShowHeatmaps] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [7.8, 39.0],
      zoom: 6,
      minZoom: 5,
      maxZoom: 16,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tile = L.tileLayer(TILE_LAYERS[activeLayer].url, {
      attribution: TILE_LAYERS[activeLayer].attribution,
      maxZoom: 18,
      className: TILE_LAYERS[activeLayer].className,
    }).addTo(map);

    tileLayerRef.current = tile;
    markersLayerRef.current = L.layerGroup().addTo(map);
    convoyLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    mapInstanceRef.current.removeLayer(tileLayerRef.current);
    const newTile = L.tileLayer(TILE_LAYERS[activeLayer].url, {
      attribution: TILE_LAYERS[activeLayer].attribution,
      maxZoom: 18,
      className: TILE_LAYERS[activeLayer].className,
    }).addTo(mapInstanceRef.current);
    tileLayerRef.current = newTile;
  }, [activeLayer]);

  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    // 0. Plot 6 Administrative Cluster Coverage Rings
    clustersData
      .filter((c) => filterCluster === 'all' || c.id === filterCluster)
      .forEach((cluster) => {
        const ring = L.circle([cluster.coordinates.lat, cluster.coordinates.lng], {
          color: cluster.color,
          fillColor: cluster.color,
          fillOpacity: 0.1,
          weight: 2,
          dashArray: '5, 5',
          radius: 120000,
        });
        ring.bindTooltip(
          `${cluster.code} · ${getLocalized(cluster.name)} (${cluster.primaryHubs.join(' & ')})`,
          { sticky: true }
        );
        markersLayerRef.current?.addLayer(ring);
      });

    // 0.5. Hazard Impact Heatmaps across 21 Legacy Zones
    if (showHeatmaps) {
      zonesData
        .filter((z) => filterCluster === 'all' || z.clusterId === filterCluster)
        .forEach((z) => {
          const lat = 10.4 - (z.coordinates.y / 100) * 6.3;
          const lng = 34.4 + (z.coordinates.x / 100) * 8.4;
          const color = RISK_HEAT_COLORS[z.riskLevel] || '#eab308';
          const baseRadius = Math.max(22000, Math.min(72000, Math.sqrt(z.populationAtRisk) * 105));

          const outerGlow = L.circle([lat, lng], {
            color,
            fillColor: color,
            fillOpacity: z.riskLevel === 'critical' ? 0.24 : 0.15,
            weight: 1,
            opacity: 0.5,
            radius: baseRadius,
          });
          outerGlow.bindPopup(`
            <div style="font-family: sans-serif; min-width: 195px;">
              <div style="font-size: 10px; font-weight: 800; color: ${color}; text-transform: uppercase;">${z.riskLevel} HEATMAP · ${z.primaryRisk.replace('_', ' ')}</div>
              <h4 style="font-weight: 800; margin: 2px 0 4px 0; font-size: 13px;">${getLocalized(z.name)}</h4>
              <div style="font-size: 11px;"><strong>Pop. at Risk:</strong> ${z.populationAtRisk.toLocaleString()}</div>
              <div style="font-size: 11px;"><strong>Active Convoys:</strong> ${z.activeDispatches}</div>
              <div style="font-size: 11px;"><strong>Woredas:</strong> ${z.woredasAtRisk.slice(0, 4).join(', ')}</div>
            </div>
          `);
          markersLayerRef.current?.addLayer(outerGlow);
        });
    }

    // 1. Plot All 6 Cluster Warehouse Hubs
    warehouseHubs
      .filter((h) => filterCluster === 'all' || h.clusterId === filterCluster)
      .forEach((hub) => {
        const coords = HUB_COORDS[hub.id] || [8.54, 39.27];
        const cluster = getClusterById(hub.clusterId);
        const hubIcon = L.divIcon({
          className: 'custom-hub-icon',
          html: `
            <div style="background: linear-gradient(135deg, #0d6b3e, #6b21a8); border: 2px solid #e6a117; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.55); cursor: pointer;">
              <span style="font-size: 16px;">🏛️</span>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker(coords, { icon: hubIcon });
        marker.bindPopup(`
          <div style="font-family: sans-serif; min-width: 210px;">
            <span style="font-size: 10px; font-weight: 800; color: #6b21a8;">${cluster.code} · ${cluster.primaryHubs.join(' & ')}</span>
            <h4 style="font-weight: 800; margin: 2px 0 4px 0; color: #0d6b3e; font-size: 13px;">${getLocalized(hub.name)}</h4>
            <p style="margin: 0 0 6px 0; font-size: 11px; color: #555;">${hub.location}</p>
            <div style="background: #f4fbf7; padding: 6px; border-radius: 6px; font-size: 11px;">
              <div><strong>Capacity:</strong> ${hub.capacityTons.toLocaleString()} Tons (${hub.qaGrade})</div>
              <div><strong>Grain Reserve:</strong> ${hub.grainStockQtl.toLocaleString()} Qtl</div>
              <div><strong>Kebeles Served:</strong> ${hub.kebeleDistributionCount}</div>
              <div><strong>legacy_zone_id:</strong> <code>${hub.legacy_zone_id}</code></div>
            </div>
            <div style="margin-top: 6px; font-size: 10px; color: #666;">Chief: ${hub.chiefCoordinator}</div>
          </div>
        `);
        markersLayerRef.current?.addLayer(marker);
      });

    // 2. Plot Infrastructure Projects
    const filtered = infrastructureProjects.filter(
      (p) =>
        (filterCat === 'all' || p.category === filterCat) &&
        (filterCluster === 'all' || p.clusterId === filterCluster)
    );

    filtered.forEach((proj) => {
      const coords =
        PROJECT_GEOCOORDS[proj.id] || [
          8.5 + (proj.coordinates.y - 50) * 0.08,
          39.0 + (proj.coordinates.x - 50) * 0.08,
        ];
      const isSelected = selectedProjectId === proj.id;
      const cluster = getClusterById(proj.clusterId);

      const projIcon = L.divIcon({
        className: 'custom-proj-icon',
        html: `
          <div style="background-color: ${isSelected ? '#e6a117' : '#c91c22'}; border: 2px solid white; width: ${isSelected ? '32px' : '26px'}; height: ${isSelected ? '32px' : '26px'}; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.4); cursor: pointer;">
            <span style="font-size: ${isSelected ? '14px' : '11px'}; color: white;">📍</span>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(coords, { icon: projIcon });
      marker.on('click', () => {
        if (onSelectProject) onSelectProject(proj.id);
      });

      marker.bindPopup(`
        <div style="font-family: sans-serif; min-width: 215px;">
          <span style="font-size: 10px; font-weight: bold; background: #f3e8ff; color: #6b21a8; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;">${cluster.code} · ${proj.category.replace('_', ' ')}</span>
          <h4 style="font-weight: 800; margin: 6px 0 2px 0; font-size: 13px; color: #111;">${getLocalized(proj.name)}</h4>
          <p style="margin: 0 0 6px 0; font-size: 11px; color: #666;">${proj.zoneName} · <code>${proj.legacy_zone_id}</code></p>
          <div style="margin: 6px 0; font-size: 11px;">
            <div><strong>Execution Progress:</strong> ${proj.completionPercentage}%</div>
            <div style="background: #e2e8f0; height: 6px; border-radius: 3px; overflow: hidden; margin-top: 2px;">
              <div style="background: #0d6b3e; width: ${proj.completionPercentage}%; height: 100%;"></div>
            </div>
          </div>
          <div style="font-size: 11px; color: #333;"><strong>Beneficiaries:</strong> ${proj.beneficiariesCount.toLocaleString()}</div>
          <div style="font-size: 11px; color: #0d6b3e; font-weight: bold;">ETB ${(proj.budgetETB / 1000000).toFixed(1)}M Budget</div>
        </div>
      `);

      markersLayerRef.current?.addLayer(marker);
    });

    // 3. Draw Logistics Corridor Polylines & Inter-Cluster Rebalance Transfers
    if (showConvoys) {
      CONVOY_ROUTES.filter((r) => filterCluster === 'all' || r.clusterId === filterCluster).forEach((r) => {
        const distKm = haversineKm(r.from, r.to);
        const etaH = Math.max(1, Math.round((distKm / 52) * 10) / 10);
        const polyline = L.polyline([r.from, r.to], {
          color: '#e6a117',
          weight: 3,
          opacity: 0.85,
          dashArray: '8, 8',
        });
        polyline.bindTooltip(`${r.name} · ${distKm} km (~${etaH}h ETA)`, { sticky: true });
        markersLayerRef.current?.addLayer(polyline);
      });

      rebalanceTransfers
        .filter((tr) => filterCluster === 'all' || tr.fromClusterId === filterCluster || tr.toClusterId === filterCluster)
        .forEach((tr) => {
          const from = HUB_COORDS[tr.fromHubId];
          const to = HUB_COORDS[tr.toHubId];
          if (!from || !to) return;
          const line = L.polyline([from, to], {
            color: '#a855f7',
            weight: 3.5,
            opacity: 0.9,
            dashArray: '4, 6',
          });
          line.bindTooltip(
            `Rebalance ${tr.transferCode}: ${tr.grainQtl.toLocaleString()} Qtl (${tr.fromHubId} → ${tr.toHubId})`,
            { sticky: true }
          );
          markersLayerRef.current?.addLayer(line);
        });
    }

    // 4. Plot Live Field & USSD *8181# Incidents
    if (showIncidents) {
      incidents
        .filter((inc) => filterCluster === 'all' || inc.clusterId === filterCluster)
        .forEach((inc, idx) => {
          const coords = getIncidentLatLng(inc, idx);
          const color = SEVERITY_PIN_COLORS[inc.severity] || '#ea580c';
          const cluster = getClusterById(inc.clusterId);
          const isPulse = inc.status !== 'resolved' && (inc.severity === 'critical' || inc.severity === 'high');
          const safeTicket = escapeHtml(inc.ticketNumber);
          const safeWoreda = escapeHtml(inc.woreda);
          const safeKebele = escapeHtml(inc.kebele);
          const safeDesc = escapeHtml(inc.description.slice(0, 140));
          const safeCat = escapeHtml(inc.category.replace('_', ' '));
          const safeStatus = escapeHtml(inc.status);

          const incIcon = L.divIcon({
            className: 'custom-incident-icon',
            html: `
              <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
                ${
                  isPulse
                    ? `<span style="position:absolute;inset:-4px;border-radius:9999px;background:${color};opacity:0.38;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>`
                    : ''
                }
                <div style="position:relative;background:${color};border:2px solid #ffffff;width:24px;height:24px;border-radius:9999px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,0.55);color:#fff;font-size:11px;font-weight:900;">!</div>
              </div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          const marker = L.marker(coords, { icon: incIcon });
          const popupHtml = `
            <div style="font-family:sans-serif;min-width:220px;max-width:260px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
                <span style="font-size:10px;font-weight:800;color:${color};text-transform:uppercase;">${escapeHtml(inc.severity)} · ${safeCat}</span>
                <span style="font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:#f1f5f9;color:#334155;text-transform:uppercase;">${safeStatus}</span>
              </div>
              <div style="font-family:monospace;font-weight:900;font-size:12px;color:#0d6b3e;">${safeTicket}</div>
              <div style="font-weight:700;font-size:12px;margin:2px 0;">${safeWoreda} (${safeKebele})</div>
              <div style="font-size:10px;color:#6b21a8;font-weight:700;margin-bottom:4px;">${escapeHtml(cluster.code)} · ${escapeHtml(inc.legacy_zone_id)}</div>
              <div style="font-size:11px;color:#334155;margin-bottom:6px;">${safeDesc}</div>
              <div style="font-size:11px;margin-bottom:6px;"><strong>Affected:</strong> ${inc.affectedPeopleEstimated.toLocaleString()} citizens</div>
              <button data-track-ticket="${safeTicket}" style="width:100%;background:#0d6b3e;color:#fff;border:none;border-radius:6px;padding:6px 8px;font-size:11px;font-weight:700;cursor:pointer;">
                ${onInspectIncident ? 'Inspect & Dispatch in Command →' : 'Track Ticket in Crisis Center →'}
              </button>
            </div>
          `;
          marker.bindPopup(popupHtml);
          marker.on('popupopen', (e) => {
            const btn = e.popup.getElement()?.querySelector('[data-track-ticket]');
            if (btn) {
              btn.addEventListener('click', () => {
                if (onInspectIncident) {
                  onInspectIncident(inc.ticketNumber);
                } else {
                  setDeepLinkTicket(inc.ticketNumber);
                  setActiveTab('crisis-center');
                }
              });
            }
          });
          markersLayerRef.current?.addLayer(marker);
        });
    }
  }, [
    filterCat,
    filterCluster,
    selectedProjectId,
    activeLayer,
    showConvoys,
    showHeatmaps,
    showIncidents,
    warehouseHubs,
    incidents,
    rebalanceTransfers,
    getLocalized,
    onSelectProject,
    onInspectIncident,
    setActiveTab,
    setDeepLinkTicket,
  ]);

  // 4. Animate Moving Convoy Telemetry Markers along active routes
  useEffect(() => {
    if (!convoyLayerRef.current) return;
    convoyLayerRef.current.clearLayers();
    if (!showConvoys) return;

    const activeRoutes = CONVOY_ROUTES.filter((r) => filterCluster === 'all' || r.clusterId === filterCluster);
    const truckMarkers = activeRoutes.map((route, idx) => {
      const distKm = haversineKm(route.from, route.to);
      const etaH = Math.max(1, Math.round((distKm / 52) * 10) / 10);
      const truckIcon = L.divIcon({
        className: 'custom-convoy-truck',
        html: `<div style="background:#0d6b3e;border:2px solid #e6a117;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.6);font-size:12px;">🚛</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker(route.from, { icon: truckIcon });
      marker.bindTooltip(`Active Convoy: ${route.cargo} · ${distKm} km (~${etaH}h ETA)`);
      convoyLayerRef.current?.addLayer(marker);
      return { marker, route, phase: (idx * 0.19) % 1 };
    });

    let progress = 0;
    const timer = window.setInterval(() => {
      progress = (progress + 0.015) % 1;
      truckMarkers.forEach(({ marker, route, phase }) => {
        const t = (progress + phase) % 1;
        const lat = route.from[0] + (route.to[0] - route.from[0]) * t;
        const lng = route.from[1] + (route.to[1] - route.from[1]) * t;
        marker.setLatLng([lat, lng]);
      });
    }, 120);

    return () => {
      window.clearInterval(timer);
      convoyLayerRef.current?.clearLayers();
    };
  }, [showConvoys, filterCluster]);

  const activeRouteCount = CONVOY_ROUTES.filter(
    (r) => filterCluster === 'all' || r.clusterId === filterCluster
  ).length;
  const activeIncidentCount = incidents.filter(
    (i) => filterCluster === 'all' || i.clusterId === filterCluster
  ).length;

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-gadaa-purple/30 bg-slate-900"
      style={{ height: '540px' }}
    >
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700 shadow-lg text-xs text-white pointer-events-auto">
          <div className="flex items-center gap-1 text-slate-300 font-bold px-1.5">
            <Layers className="w-4 h-4 text-gadaa-gold" />
            <span className="hidden sm:inline">{tr('Baqqaana:', 'Layer:', 'ንብርብር:')}</span>
          </div>
          {(['dark', 'osm', 'satellite'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setActiveLayer(mode)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                activeLayer === mode
                  ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {mode === 'dark'
                ? tr('Dukkana', 'Dark', 'ጨለማ')
                : mode === 'osm'
                ? tr('Daandii', 'Street', 'መንገድ')
                : tr('Saatalaayitii', 'Satellite', 'ሳተላይት')}
            </button>
          ))}
        </div>

        {/* Live Telemetry & Heatmap Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700 shadow-lg text-xs text-white pointer-events-auto">
          <button
            type="button"
            onClick={() => setShowConvoys((v) => !v)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              showConvoys ? 'bg-gadaa-green text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-gadaa-gold" />
            <span>{tr('Konvooyii', 'Convoys', 'ኮንቮዮች')} ({activeRouteCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowHeatmaps((v) => !v)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              showHeatmaps ? 'bg-gadaa-red text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{tr('Kaartaa Balaa', 'Hazard Heatmaps', 'የአደጋ ካርታ')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowIncidents((v) => !v)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              showIncidents ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{tr('Balaa Live', 'Incidents', 'አደጋዎች')} ({activeIncidentCount})</span>
          </button>
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-white text-xs space-y-1.5 shadow-lg hidden sm:block">
        <div className="font-bold text-slate-300 border-b border-slate-700 pb-1 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-gadaa-gold" />{' '}
          {tr('Ibsituu Kaartaa GIS Kilaastaroota 6', '6-Cluster GIS Telemetry Key', 'የ6ቱ ክላስተሮች GIS ካርታ መግለጫ')}
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-r from-gadaa-green to-gadaa-purple border border-gadaa-gold inline-block" />
          <span>{tr('Wiirtuu Kilaastaraa (6 Hubs)', 'Cluster Strategic Hub (6 Hubs)', 'የክላስተር ስትራቴጂክ ማዕከል (6 ማዕከላት)')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-white text-[9px] font-black inline-flex items-center justify-center">!</span>
          <span>{tr('Gabaasa Live / USSD *8181#', 'Live Field / USSD *8181# Incident', 'የቀጥታ / USSD *8181# አደጋ')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs">🚛</span>
          <span>{tr('Konvooyii Birmannaa & ETA Live', 'Live Animated Relief Convoy & ETA', 'ቀጥታ የእርዳታ ኮንቮይ እና ETA')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-red-500/60 border border-red-400 inline-block" />
          <span>{tr('Sodaa Balaa Ummata Godinaa', 'Zone Population Risk Heatmap', 'የዞን ህዝብ አደጋ ሽፋን')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-0.5 border-t-2 border-dashed border-gadaa-gold inline-block" />
          <span>{tr('Sarara Konvooyii / Wal-jijjiirraa', 'Inter-Cluster Convoy / Rebalance', 'በክላስተሮች መካከል የእቃ ዝውውር')}</span>
        </div>
      </div>
    </div>
  );
};

export default InteractiveGISMap;
