export type SensorType = 'MODIS' | 'VIIRS';

export interface RawHotspotRecord {
  id: string;
  latitude: number;
  longitude: number;
  brightness: number;
  scan: number;
  track: number;
  acqDate: string;
  acqTime: string;
  satellite: 'Terra' | 'Aqua' | 'Suomi-NPP' | 'NOAA-20';
  instrument: 'MODIS' | 'VIIRS';
  confidence: number | 'low' | 'nominal' | 'high';
  version: string;
  frp: number;
  daynight: 'D' | 'N';
}

export interface RegionAOI {
  id: string;
  name: string;
  country: string;
  biome: string;
  center: [number, number];
  zoom: number;
  bounds: [[number, number], [number, number]];
  description: string;
  harmonizationFactor: number;
  demographics: {
    totalPop: number;
    seniors65Plus: number;
    childrenUnder5: number;
    outdoorWorkers: {
      total: number;
      agriculture: number;
      construction: number;
      utilityLogistics: number;
    };
    dominantAgriSectors: string[];
  };
}
