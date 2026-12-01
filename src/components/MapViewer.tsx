import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { RawHotspotRecord, RegionAOI } from '../types/fire';
import { Flame, Wind, Activity, Globe } from 'lucide-react';
import 'leaflet.markercluster';
import { HeatLayer } from 'leaflet.heat';

interface MapViewerProps {
  region: RegionAOI;
  hotspots: RawHotspotRecord[];
  showSmokeCone: boolean;
  onToggleSmokeCone: () => void;
  windSpeedKmh: number;
  windDirectionDeg: number;
  liveNasaStats?: { modis: number; viirs: number; ratio: number; isLive: boolean } | null;
  onRefreshLive?: () => void;
  isLiveLoading?: boolean;
}
export const MapViewer: React.FC<MapViewerProps> = ({
  region,
  hotspots,
  showSmokeCone,
  onToggleSmokeCone,
  windSpeedKmh,
  windDirectionDeg,
  liveNasaStats = null,
  onRefreshLive,
  isLiveLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [displayMode, setDisplayMode] = useState<'cluster' | 'heat'>('cluster');

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: region.center,
      zoom: region.zoom,
      zoomControl: false,
      attributionControl: false,
    });

    const tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    L.tileLayer(tileUrl, {
      maxZoom: 16,
      subdomains: ['server', 'services'],
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView(region.center, region.zoom, { animate: true });
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [region.center, region.zoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;
    layerGroup.clearLayers();

    if (region.id !== 'world') {
      const boundsPolygon = L.rectangle(region.bounds, {
        color: '#e95420',
        weight: 2,
        dashArray: '5 5',
        fill: false,
        opacity: 0.8,
      });
      layerGroup.addLayer(boundsPolygon);
    }

    if (showSmokeCone && hotspots.length > 0 && region.id !== 'world') {
      const topHotspots = [...hotspots].sort((a, b) => b.frp - a.frp).slice(0, 15);
      const centerLat = topHotspots.reduce((sum, h) => sum + h.latitude, 0) / topHotspots.length;
      const centerLon = topHotspots.reduce((sum, h) => sum + h.longitude, 0) / topHotspots.length;
      const downwindAngle = (windDirectionDeg + 180) % 360;
      const halfSpread = 26;
      const coneReachDeg = 1.4 + (windSpeedKmh / 50) * 1.1;
      const angleRad = (downwindAngle * Math.PI) / 180;
      const leftRad = (((downwindAngle - halfSpread + 360) % 360) * Math.PI) / 180;
      const rightRad = (((downwindAngle + halfSpread) % 360) * Math.PI) / 180;
      const apex: [number, number] = [centerLat, centerLon];
      const leftPt: [number, number] = [centerLat + Math.cos(leftRad) * coneReachDeg, centerLon + Math.sin(leftRad) * coneReachDeg];
      const midPt: [number, number] = [centerLat + Math.cos(angleRad) * (coneReachDeg * 1.15), centerLon + Math.sin(angleRad) * (coneReachDeg * 1.15)];
      const rightPt: [number, number] = [centerLat + Math.cos(rightRad) * coneReachDeg, centerLon + Math.sin(rightRad) * coneReachDeg];

      const plumePolygon = L.polygon([apex, leftPt, midPt, rightPt], {
        color: '#f08519',
        weight: 1.5,
        dashArray: '4 4',
        fillColor: '#e95420',
        fillOpacity: 0.25,
      }).bindTooltip(
        `<div style="font-size: 11px; font-family: Ubuntu, sans-serif;">
          <strong style="color: #e95420;">Atmospheric Smoke &amp; PM2.5 Dispersion Plume</strong><br/>
          Wind Vector: ${windSpeedKmh} km/h toward ${downwindAngle}°<br/>
          NASA SEDAC community exposure modeled inside this boundary.
        </div>`,
        { sticky: true }
      );
      layerGroup.addLayer(plumePolygon);
    }

    if (displayMode === 'cluster') {
      const clusterGroup = (L as any).markerClusterGroup({
        maxClusterRadius: region.id === 'world' ? 60 : 40,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
      });

      hotspots.forEach((h) => {
        const isViirs = h.instrument === 'VIIRS';
        const markerColor = isViirs ? '#38bdf8' : '#e95420';
        const radius = isViirs ? 3.5 : 5.5;

        const circle = L.circleMarker([h.latitude, h.longitude], {
          radius,
          color: markerColor,
          weight: 1,
          fillColor: markerColor,
          fillOpacity: 0.85,
        });

        circle.bindPopup(`
          <div style="font-size: 11.5px; color: #dfdbd2; min-width: 190px; font-family: Ubuntu, sans-serif;">
            <div style="font-weight: 700; font-size: 12px; color: #e95420; margin-bottom: 5px; display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 3px;">
              <span>NASA Active Fire Detection</span>
              <span style="font-size: 10px; background: rgba(233, 84, 32, 0.2); color: #f08519; padding: 1px 5px; border-radius: 4px;">${h.instrument}</span>
            </div>
            <div style="line-height: 1.6; color: #dfdbd2;">
              <div><strong>Fire Radiative Power:</strong> ${h.frp} MW</div>
              <div><strong>Brightness:</strong> ${h.brightness} K</div>
              <div><strong>Acquisition:</strong> ${h.acqDate} ${h.acqTime} UTC</div>
              <div><strong>Platform:</strong> ${h.satellite} (${h.version || '2.0NRT'})</div>
              <div style="font-size: 10.5px; color: #aea79f; margin-top: 2px;">${h.latitude.toFixed(4)}°N, ${h.longitude.toFixed(4)}°E</div>
            </div>
          </div>
        `);
        clusterGroup.addLayer(circle);
      });
      layerGroup.addLayer(clusterGroup);
    } else {
      const points = hotspots.map((h) => [
        h.latitude,
        h.longitude,
        h.frp ? Math.min(h.frp / 60, 1.0) : 0.4
      ] as [number, number, number]);

      const heat = new HeatLayer(points as any, {
        radius: region.id === 'world' ? 14 : 22,
        blur: region.id === 'world' ? 10 : 14,
        maxZoom: 14,
        gradient: {
          0.2: '#2c001e',
          0.4: '#5e2750',
          0.6: '#e95420',
          0.8: '#f08519',
          1.0: '#ffffff'
        }
      });
      layerGroup.addLayer(heat as unknown as L.Layer);
    }
  }, [hotspots, region, showSmokeCone, windSpeedKmh, windDirectionDeg, displayMode]);

  return (
    <div className="surface-card rounded-xl p-5 sm:p-6 space-y-4 border-t-2 border-t-[#e95420]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#3e2723]/30">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Ubuntu']">
            <Flame className="w-4 h-4 text-[#e95420]" />
            <span>Map Viewer &amp; Smoke Dispersion</span>
          </h2>
          <p className="text-xs text-[#aea79f] mt-0.5">
            Active MODIS (1km) &amp; VIIRS (375m) fire detections for {region.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#1e1e1e] p-1 rounded-lg border border-[#3e2723]/40 text-xs">
            <button
              onClick={() => setDisplayMode('cluster')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                displayMode === 'cluster'
                  ? 'bg-[#e95420] text-white shadow-sm'
                  : 'text-[#aea79f] hover:text-white'
              }`}
            >
              Cluster View
            </button>
            <button
              onClick={() => setDisplayMode('heat')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                displayMode === 'heat'
                  ? 'bg-[#e95420] text-white shadow-sm'
                  : 'text-[#aea79f] hover:text-white'
              }`}
            >
              Density Heatmap
            </button>
          </div>

          {region.id !== 'world' && (
            <button
              onClick={onToggleSmokeCone}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                showSmokeCone
                  ? 'bg-[#e95420]/20 text-[#f08519] border-[#e95420]'
                  : 'bg-[#1e1e1e] text-[#aea79f] border-[#3e2723]/40 hover:text-white'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Plume Corridor</span>
            </button>
          )}

          {onRefreshLive && (
            <button
              onClick={onRefreshLive}
              disabled={isLiveLoading}
              className="live-sync-button flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5e2750] hover:bg-[#77216f] text-white border border-[#77216f] text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
            >
              <Activity className={`w-3.5 h-3.5 ${isLiveLoading ? 'animate-spin' : ''}`} />
              <span>{isLiveLoading ? 'Refreshing Data...' : 'Refresh Live Data'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="map-viewer relative w-full h-[500px] sm:h-[560px] rounded-xl overflow-hidden border border-[#3e2723]/50 shadow-inner">
        <div ref={mapContainerRef} className="h-full w-full" />

        <div className="absolute bottom-4 left-4 z-[400] bg-[#1e1e1e]/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#3e2723]/60 text-xs text-[#dfdbd2] shadow-2xl space-y-1.5 pointer-events-auto">
          <div className="font-bold text-white text-[11px] uppercase tracking-wider mb-1 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-1">
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-[#e95420]" />
              <span>FIRMS Layer</span>
            </span>
            <span className="text-[#e95420] font-mono font-bold">{hotspots.length} pts</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#e95420] border border-white/20 inline-block" />
            <span>MODIS 1km ({liveNasaStats?.modis ?? 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#38bdf8] border border-white/20 inline-block" />
            <span>VIIRS 375m ({liveNasaStats?.viirs ?? 0})</span>
          </div>
          {showSmokeCone && region.id !== 'world' && (
            <div className="flex items-center gap-2 pt-1 border-t border-white/[0.08]">
              <span className="w-3 h-2 rounded bg-[#e95420]/40 border border-[#f08519] inline-block" />
              <span>Atmospheric Dispersion ({windSpeedKmh} km/h)</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
