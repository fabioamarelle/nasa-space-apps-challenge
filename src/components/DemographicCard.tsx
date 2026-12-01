import React from 'react';
import { RegionAOI } from '../types/fire';
import { calculateDemographicExposure } from '../services/harmonization';
import { Users, HardHat, Heart, Shield, CheckCircle, Wind } from 'lucide-react';

interface DemographicCardProps {
  region: RegionAOI;
  windSpeedKmh: number;
  windDirectionDeg: number;
  activeHotspotsCount?: number;
}

export const DemographicCard: React.FC<DemographicCardProps> = ({
  region,
  windSpeedKmh,
  windDirectionDeg,
  activeHotspotsCount = 0,
}) => {
  const count = Math.max(activeHotspotsCount, 1);
  const exposure = calculateDemographicExposure(region, count, windSpeedKmh, windDirectionDeg);

  return (
    <div className="surface-card rounded-xl p-5 sm:p-6 space-y-5 border-t-2 border-t-[#e95420]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#3e2723]/30">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Ubuntu']">
            <Users className="w-4 h-4 text-[#e95420]" />
            <span>Downwind Population &amp; Labor Exposure</span>
          </h2>
          <p className="text-xs text-[#aea79f] mt-0.5">
            Estimated smoke exposure using NASA SEDAC Gridded Population (GPWv4) for {region.name}.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#20081c] text-[#f7f7f7] border border-[#77216f] flex items-center gap-1.5 font-mono">
            <Wind className="w-3 h-3 text-[#f08519]" />
            <span>{windSpeedKmh} km/h @ {windDirectionDeg}°</span>
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e95420]/15 text-[#e95420] border border-[#e95420]/30">
            NASA SEDAC GPWv4
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1e1e21] rounded-xl p-4 flex flex-col justify-between border border-white/[0.06] hover:border-[#e95420]/40 transition-all">
          <div className="flex items-center justify-between text-[#aea79f] text-xs">
            <span className="font-medium">Exposed Population</span>
            <Users className="w-4 h-4 text-[#e95420]" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight font-mono">
              {exposure.exposedTotalPopulation.toLocaleString()}
            </div>
            <div className="text-xs text-[#aea79f] mt-1">
              ~{Math.round((exposure.exposedTotalPopulation / (region.demographics.totalPop || 1)) * 100)}% of regional populace
            </div>
          </div>
        </div>

        <div className="bg-[#1e1e21] rounded-xl p-4 flex flex-col justify-between border border-white/[0.06] hover:border-[#f08519]/40 transition-all">
          <div className="flex items-center justify-between text-[#aea79f] text-xs">
            <span className="font-medium">Outdoor Labor Force</span>
            <HardHat className="w-4 h-4 text-[#f08519]" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-[#f08519] tracking-tight font-mono">
              {exposure.exposedOutdoorWorkers.toLocaleString()}
            </div>
            <div className="text-xs text-[#aea79f] mt-1 truncate" title={region.demographics.dominantAgriSectors.join(', ')}>
              {region.demographics.dominantAgriSectors.slice(0, 2).join(', ')}
            </div>
          </div>
        </div>

        <div className="bg-[#1e1e21] rounded-xl p-4 flex flex-col justify-between border border-white/[0.06] hover:border-[#ef2929]/40 transition-all">
          <div className="flex items-center justify-between text-[#aea79f] text-xs">
            <span className="font-medium">Seniors (Age 65+)</span>
            <Heart className="w-4 h-4 text-[#ef2929]" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-[#ef2929] tracking-tight font-mono">
              {exposure.exposedSeniors65Plus.toLocaleString()}
            </div>
            <div className="text-xs text-[#aea79f] mt-1">
              Elevated cardiovascular / respiratory threat
            </div>
          </div>
        </div>

        <div className="bg-[#1e1e21] rounded-xl p-4 flex flex-col justify-between border border-white/[0.06] hover:border-[#77216f]/40 transition-all">
          <div className="flex items-center justify-between text-[#aea79f] text-xs">
            <span className="font-medium">Children (&lt;5 yrs)</span>
            <Shield className="w-4 h-4 text-[#77216f]" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight font-mono">
              {exposure.exposedChildrenUnder5.toLocaleString()}
            </div>
            <div className="text-xs text-[#aea79f] mt-1">
              Developing pediatric pulmonary vulnerability
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
        <div className="lg:col-span-4 bg-[#1e1e21] rounded-xl p-4 flex flex-col justify-between space-y-3 border border-white/[0.06]">
          <div>
            <div className="text-xs text-[#aea79f] font-semibold uppercase tracking-wider">
              Public Health Impact Index (PHII)
            </div>
            <div className="text-2xl font-bold text-white mt-1.5 font-mono">
              {exposure.riskIndex} <span className="text-xs font-normal text-[#aea79f]">/ 100</span>
            </div>
            <div className="text-xs mt-1">
              Alert Level:{' '}
              <strong className={exposure.riskIndex > 70 ? 'text-[#ef2929]' : exposure.riskIndex > 40 ? 'text-[#f08519]' : 'text-[#38b44a]'}>
                {exposure.riskIndex > 70 ? 'Severe Alert' : exposure.riskIndex > 40 ? 'Elevated Advisory' : 'Moderate Baseline'}
              </strong>
            </div>
          </div>
          <div className="w-full bg-[#141416] rounded-full h-2.5 overflow-hidden border border-white/[0.05]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                exposure.riskIndex > 70 ? 'bg-[#ef2929]' : exposure.riskIndex > 40 ? 'bg-[#f08519]' : 'bg-[#38b44a]'
              }`}
              style={{ width: `${exposure.riskIndex}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-8 bg-[#1e1e21] rounded-xl p-4 space-y-2 border border-white/[0.06]">
          <div className="text-xs font-bold text-[#dfdbd2] flex items-center gap-1.5 uppercase tracking-wide">
            <CheckCircle className="w-4 h-4 text-[#e95420]" />
            <span>Recommended Public Health Actions:</span>
          </div>
          <div className="space-y-1.5">
            {exposure.recommendedActions.map((action, i) => (
              <div key={i} className="text-xs text-[#dfdbd2] flex items-start gap-2 bg-[#17171a] p-2.5 rounded-lg border border-white/[0.04]">
                <span className="w-2 h-2 rounded-full bg-[#e95420] mt-1 shrink-0" />
                <span>{action}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
