import { RegionAOI } from '../types/fire';
export { loadRealNasaHotspotsForRegion } from './realNasaDataService';

export function calculateDemographicExposure(
  region: RegionAOI,
  activeHotspotsCount: number,
  windSpeedKmh: number = 24,
  windDirectionDeg: number = 225
) {
  const totalPop = region.demographics.totalPop || 1;
  const seniorsPop = region.demographics.seniors65Plus || 1;
  const childrenPop = region.demographics.childrenUnder5 || 1;
  const outdoorTotal = region.demographics.outdoorWorkers.total || 1;

  const fractionInPath = Math.min(
    0.65,
    Math.max(0.08, 0.15 + (activeHotspotsCount / 8000) * 0.35 + (windSpeedKmh / 100) * 0.12)
  );

  const totalExposedPop = Math.round(totalPop * fractionInPath);
  const exposedSeniors = Math.round(seniorsPop * fractionInPath);
  const exposedChildren = Math.round(childrenPop * fractionInPath);
  const exposedOutdoorWorkers = Math.round(outdoorTotal * fractionInPath);

  const fireIntensityFactor = Math.min(activeHotspotsCount / 3000, 1.0) * 45;
  const windFactor = Math.min(windSpeedKmh / 60, 1.0) * 25;
  const vulnerabilityFactor = (exposedSeniors / seniorsPop) * 30;

  const riskIndex = Math.min(
    100,
    Math.max(12, Math.round(fireIntensityFactor + windFactor + vulnerabilityFactor))
  );

  return {
    windSpeedKmh,
    windDirectionDeg,
    exposedTotalPopulation: totalExposedPop,
    exposedSeniors65Plus: exposedSeniors,
    exposedChildrenUnder5: exposedChildren,
    exposedOutdoorWorkers,
    riskIndex,
    recommendedActions: [
      riskIndex > 70 
        ? 'Mandatory work stoppage for outdoor agricultural & construction labor' 
        : 'Voluntary outdoor work shift rescheduling to low-smoke morning windows',
      exposedSeniors > 50000 
        ? 'Emergency N95 mask distribution at senior community centers & clinics' 
        : 'Advisory to seal HVAC intake filters in vulnerable residential zones',
      'Deploy localized air quality sensors (PM2.5) along downwind transport corridor'
    ]
  };
}
