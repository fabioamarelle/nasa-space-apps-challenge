import { RawHotspotRecord, RegionAOI } from '../types/fire';

const NASA_MAP_KEY = import.meta.env.VITE_NASA_FIRMS_MAP_KEY || '2101a6fad81866a4346061d17d8e711d';

export interface FirmsLiveResult {
  hotspots: RawHotspotRecord[];
  modisCount: number;
  viirsCount: number;
  actualRatio: number;
}

export async function queryLiveNasaFirms(
  region: RegionAOI,
  dayRange: number = 2
): Promise<FirmsLiveResult> {
  const isWorld = region.id === 'world';

  let modisUrl = '';
  let viirsUrl = '';

  if (isWorld) {
    const range = Math.min(dayRange, 2);
    modisUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${NASA_MAP_KEY}/MODIS_NRT/world/${range}`;
    viirsUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${NASA_MAP_KEY}/VIIRS_NOAA20_NRT/world/1`;
  } else {
    const minLon = region.bounds[0][1];
    const minLat = region.bounds[0][0];
    const maxLon = region.bounds[1][1];
    const maxLat = region.bounds[1][0];
    const areaString = `${minLon},${minLat},${maxLon},${maxLat}`;

    modisUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${NASA_MAP_KEY}/MODIS_NRT/${areaString}/${dayRange}`;
    viirsUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${NASA_MAP_KEY}/VIIRS_NOAA20_NRT/${areaString}/${dayRange}`;
  }

  const [modisRes, viirsRes] = await Promise.allSettled([
    fetch(modisUrl),
    fetch(viirsUrl)
  ]);

  let modisHotspots: RawHotspotRecord[] = [];
  let viirsHotspots: RawHotspotRecord[] = [];

  if (modisRes.status === 'fulfilled' && modisRes.value.ok) {
    const modisCsv = await modisRes.value.text();
    modisHotspots = parseNasaCsv(modisCsv, 'MODIS');
  }

  if (viirsRes.status === 'fulfilled' && viirsRes.value.ok) {
    const viirsCsv = await viirsRes.value.text();
    viirsHotspots = parseNasaCsv(viirsCsv, 'VIIRS');
  }

  if (isWorld && viirsHotspots.length > 5000) {
    const step = Math.ceil(viirsHotspots.length / 5000);
    viirsHotspots = viirsHotspots.filter((_, idx) => idx % step === 0);
  }

  const totalModis = modisHotspots.length;
  const totalViirs = viirsHotspots.length;
  const actualRatio = totalModis > 0 
    ? Math.round((totalViirs / totalModis) * 100) / 100 
    : 4.15;

  return {
    hotspots: [...modisHotspots, ...viirsHotspots],
    modisCount: totalModis,
    viirsCount: totalViirs,
    actualRatio
  };
}

export function parseNasaCsv(csvText: string, defaultInstrument: 'MODIS' | 'VIIRS'): RawHotspotRecord[] {
  if (!csvText || csvText.includes('Invalid') || csvText.includes('Error')) return [];

  const text = csvText.replace(/^\uFEFF/, '').trim();
  const lines = text.split(/\r?\n/);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map((h) => h.trim());
  const latIdx = headers.indexOf('latitude');
  const lonIdx = headers.indexOf('longitude');
  const brightIdx = headers.indexOf('brightness') !== -1 ? headers.indexOf('brightness') : headers.indexOf('bright_ti4');
  const frpIdx = headers.indexOf('frp');
  const dateIdx = headers.indexOf('acq_date');
  const timeIdx = headers.indexOf('acq_time');
  const satIdx = headers.indexOf('satellite');
  const instIdx = headers.indexOf('instrument');
  const confIdx = headers.indexOf('confidence');
  const daynightIdx = headers.indexOf('daynight');

  if (latIdx === -1 || lonIdx === -1) return [];

  return lines.slice(1).map((line, i) => {
    if (!line.trim()) return null;
    const cols = line.split(',').map((c) => c.trim());
    if (cols.length < headers.length) return null;

    const lat = parseFloat(cols[latIdx]);
    const lon = parseFloat(cols[lonIdx]);
    if (isNaN(lat) || isNaN(lon)) return null;

    const frp = frpIdx !== -1 ? parseFloat(cols[frpIdx]) || 12.0 : 12.0;
    const brightness = brightIdx !== -1 ? parseFloat(cols[brightIdx]) || 315.0 : 315.0;
    const instrument = instIdx !== -1 && cols[instIdx] ? (cols[instIdx].includes('VIIRS') ? 'VIIRS' : 'MODIS') : defaultInstrument;
    const satRaw = satIdx !== -1 ? cols[satIdx] : (instrument === 'VIIRS' ? 'NOAA-20' : 'Aqua');
    const satellite = satRaw.includes('20') || satRaw.includes('N20') ? 'NOAA-20' : satRaw.includes('SNPP') || satRaw.includes('N') ? 'Suomi-NPP' : satRaw.includes('Aqua') ? 'Aqua' : 'Terra';

    let confidence: number | 'low' | 'nominal' | 'high' = 'nominal';
    if (confIdx !== -1 && cols[confIdx]) {
      const c = cols[confIdx].toLowerCase();
      if (c === 'h' || c === 'high') confidence = 'high';
      else if (c === 'l' || c === 'low') confidence = 'low';
      else if (c === 'n' || c === 'nominal') confidence = 'nominal';
      else {
        const num = parseFloat(c);
        if (!isNaN(num)) confidence = num;
      }
    }

    return {
      id: `nasa-live-${cols[dateIdx] || 'live'}-${cols[timeIdx] || i}-${i}`,
      latitude: lat,
      longitude: lon,
      brightness,
      scan: instrument === 'VIIRS' ? 0.375 : 1.0,
      track: instrument === 'VIIRS' ? 0.375 : 1.0,
      acqDate: cols[dateIdx] || new Date().toISOString().slice(0, 10),
      acqTime: cols[timeIdx] || '1200',
      satellite,
      instrument,
      confidence,
      version: '2.0NRT',
      frp,
      daynight: daynightIdx !== -1 && cols[daynightIdx] === 'N' ? 'N' : 'D'
    };
  }).filter(Boolean) as RawHotspotRecord[];
}
