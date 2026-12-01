import { RawHotspotRecord, RegionAOI } from '../types/fire';

export function exportHarmonizedCsv(region: RegionAOI, hotspots: RawHotspotRecord[]) {
  const headers = [
    'hotspot_id',
    'region_id',
    'region_name',
    'latitude',
    'longitude',
    'brightness_kelvin',
    'frp_mw',
    'instrument',
    'satellite',
    'confidence',
    'acquisition_date',
    'acquisition_time_utc',
    'day_night',
    'data_source'
  ];

  const rows = hotspots.map((h) => [
    h.id,
    region.id,
    `"${region.name}"`,
    h.latitude,
    h.longitude,
    h.brightness,
    h.frp,
    h.instrument,
    h.satellite,
    h.confidence,
    h.acqDate,
    h.acqTime,
    h.daynight,
    '"NASA Earthdata FIRMS Live API (NRT)"'
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `NASA_FIRMS_Live_${region.id}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
