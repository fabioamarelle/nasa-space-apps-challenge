import { RegionAOI } from '../types/fire';

export const PRESET_REGIONS: RegionAOI[] = [
  {
    id: 'world',
    name: 'Global Earth (All Fire Hotspots)',
    country: 'Global Coverage',
    biome: 'Planetary Biosphere',
    center: [20.0, 0.0],
    zoom: 2,
    bounds: [[-65.0, -180.0], [75.0, 180.0]],
    description: 'Real-time global thermal anomalies from NASA Terra, Aqua, Suomi-NPP, and NOAA-20 satellite constellations.',
    harmonizationFactor: 4.15,
    demographics: {
      totalPop: 8100000000,
      seniors65Plus: 790000000,
      childrenUnder5: 650000000,
      outdoorWorkers: {
        total: 1050000000,
        agriculture: 850000000,
        construction: 120000000,
        utilityLogistics: 80000000
      },
      dominantAgriSectors: ['Global Crop Belt', 'Tropical Agroforestry', 'Pastoralism & Ranching']
    }
  },
  {
    id: 'pantanal',
    name: 'Pantanal Wetland Biome',
    country: 'Brazil / Bolivia / Paraguay',
    biome: 'Tropical Wetland & Savanna',
    center: [-17.5, -57.0],
    zoom: 7,
    bounds: [[-22.0, -60.5], [-15.0, -54.0]],
    description: 'The world’s largest tropical wetland area, subject to catastrophic dry-season wildfire surges and massive biodiversity threat.',
    harmonizationFactor: 4.15,
    demographics: {
      totalPop: 1850000,
      seniors65Plus: 198000,
      childrenUnder5: 142000,
      outdoorWorkers: {
        total: 420000,
        agriculture: 285000,
        construction: 85000,
        utilityLogistics: 50000
      },
      dominantAgriSectors: ['Cattle Ranching', 'Soybean Cultivation', 'Ecotourism & Riverine Fishing']
    }
  },
  {
    id: 'australia',
    name: 'Southeast Australia Bushfire Belt',
    country: 'Australia (NSW & Victoria)',
    biome: 'Temperate Sclerophyll Forests',
    center: [-34.5, 149.0],
    zoom: 6,
    bounds: [[-38.0, 145.0], [-31.0, 152.0]],
    description: 'Temperate eucalyptus forests prone to extreme pyrocumulonimbus and mega-bushfires during Austral summer heatwaves.',
    harmonizationFactor: 4.40,
    demographics: {
      totalPop: 8200000,
      seniors65Plus: 1350000,
      childrenUnder5: 510000,
      outdoorWorkers: {
        total: 1120000,
        agriculture: 340000,
        construction: 480000,
        utilityLogistics: 300000
      },
      dominantAgriSectors: ['Viticulture', 'Dairy & Livestock Grazing', 'Forestry & Silviculture']
    }
  },
  {
    id: 'congo',
    name: 'Congo Basin Agricultural Fire Arc',
    country: 'DR Congo / Angola',
    biome: 'Tropical Rainforest & Forest-Savanna Mosaic',
    center: [-6.5, 21.0],
    zoom: 6,
    bounds: [[-11.5, 16.5], [-3.5, 25.5]],
    description: 'Extensive seasonal slash-and-burn agricultural clearing and grassland burning creating dense regional smoke and aerosol blankets.',
    harmonizationFactor: 3.90,
    demographics: {
      totalPop: 12400000,
      seniors65Plus: 420000,
      childrenUnder5: 2280000,
      outdoorWorkers: {
        total: 4850000,
        agriculture: 4100000,
        construction: 380000,
        utilityLogistics: 370000
      },
      dominantAgriSectors: ['Cassava & Maize Shifting Cultivation', 'Oil Palm Farming', 'Artisanal Mining']
    }
  },
  {
    id: 'california',
    name: 'California Mediterranean Wildfire Zone',
    country: 'United States',
    biome: 'Chaparral, Oak Savanna & Montane Conifer',
    center: [37.5, -120.5],
    zoom: 6,
    bounds: [[32.5, -124.5], [42.0, -114.1]],
    description: 'Fire-adapted Mediterranean ecosystem experiencing prolonged megafires driven by seasonal Diablo and Santa Ana foehn wind events.',
    harmonizationFactor: 4.25,
    demographics: {
      totalPop: 39000000,
      seniors65Plus: 5950000,
      childrenUnder5: 2340000,
      outdoorWorkers: {
        total: 3650000,
        agriculture: 820000,
        construction: 1580000,
        utilityLogistics: 1250000
      },
      dominantAgriSectors: ['Central Valley Orchard & Nut Crops', 'Viticulture (Napa/Sonoma)', 'Horticulture & Logistics']
    }
  }
];
