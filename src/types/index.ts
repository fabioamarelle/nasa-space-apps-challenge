export interface FireHotspot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  brightness: number;
  frp: number;
  confidence: 'low' | 'nominal' | 'high';
  satellite: 'VIIRS (Suomi NPP/NOAA-20)' | 'MODIS (Terra/Aqua)';
  acquisitionTime: string;
  activeStatus: 'Active Rapid Spread' | 'Active Moderate' | 'Contained Containment Boundary';
}

export interface WindVector {
  speedKmh: number;
  directionDeg: number;
  compassHeading: string;
  gustKmh: number;
  plumeLengthKm: number;
}

export interface DemographicZone {
  id: string;
  name: string;
  county: string;
  state: string;
  lat: number;
  lon: number;
  totalPopulation: number;
  seniorsOver65: number;
  childrenUnder5: number;
  outdoorWorkers: {
    total: number;
    agriculture: number;
    construction: number;
    utilityLogistics: number;
  };
  communityHealthIndex: number;
  vulnerabilityScore?: number;
  inPlumeCone?: boolean;
}

export interface PlumeCone {
  origin: [number, number];
  bearing: number;
  angleSpreadDeg: number;
  reachKm: number;
  projectedPolygon: [number, number][];
}
