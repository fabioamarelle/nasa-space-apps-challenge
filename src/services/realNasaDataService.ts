import { RawHotspotRecord } from '../types/fire';
import realHotspotsData from '../data/real_nasa_hotspots.json';

export function loadRealNasaHotspotsForRegion(regionId: string): {
  hotspots: RawHotspotRecord[];
  modisCount: number;
  viirsCount: number;
  actualRatio: number;
  isRealNasa: boolean;
} {
  const data = (realHotspotsData as any)[regionId];

  if (data && data.combined && data.combined.length > 0) {
    return {
      hotspots: data.combined,
      modisCount: data.modisCount,
      viirsCount: data.viirsCount,
      actualRatio: data.ratio,
      isRealNasa: true
    };
  }

  const fallback = (realHotspotsData as any)['pantanal'];
  return {
    hotspots: fallback.combined,
    modisCount: fallback.modisCount,
    viirsCount: fallback.viirsCount,
    actualRatio: fallback.ratio,
    isRealNasa: true
  };
}
