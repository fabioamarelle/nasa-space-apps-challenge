import React from 'react';
import { RegionAOI } from '../types/fire';
import { MapPin, Activity, Layers, Radio } from 'lucide-react';

interface HeroOverviewProps {
  region: RegionAOI;
  liveHotspotsCount?: number;
}

export const HeroOverview: React.FC<HeroOverviewProps> = ({
  region,
  liveHotspotsCount = 0,
}) => {
  return (
    <div className="border-b border-[#3e2723]/30 bg-transparent py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight font-['Ubuntu']">
              Active Fire Hotspots &amp; Sensor Calibration
            </h1>
            <p className="text-xs sm:text-sm text-[#dfdbd2] leading-relaxed max-w-2xl">
              NASA's 1km MODIS sensor monitored fires globally from 2000 onward. In 2012, the 375m VIIRS sensor launched, capturing smaller fires and increasing raw detection counts. FireLookout normalizes this sensor footprint difference, harmonizes 24 years of burning activity calendars, and maps downwind smoke dispersion using live NASA FIRMS data.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="surface-card rounded-xl p-3 flex flex-col justify-between border-l-4 border-l-[#e95420]">
              <div className="flex items-center gap-1.5 text-[#aea79f] text-xs font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#e95420]" />
                <span>Selected Region</span>
              </div>
              <div className="mt-1.5">
                <div className="text-sm font-bold text-white truncate" title={region.name}>
                  {region.name}
                </div>
                <div className="text-xs text-[#aea79f] mt-0.5 truncate">{region.biome}</div>
              </div>
            </div>

            <div className="surface-card rounded-xl p-3 flex flex-col justify-between border-l-4 border-l-[#38b44a]">
              <div className="flex items-center gap-1.5 text-[#aea79f] text-xs font-medium">
                <Activity className="w-3.5 h-3.5 text-[#38b44a]" />
                <span>Active Detections</span>
              </div>
              <div className="mt-1.5">
                <div className="text-base font-bold text-white font-mono">
                  {liveHotspotsCount.toLocaleString()}
                </div>
                <div className="text-xs text-[#aea79f] mt-0.5">
                  MODIS &amp; VIIRS Detections
                </div>
              </div>
            </div>

            <div className="surface-card rounded-xl p-3 flex flex-col justify-between border-l-4 border-l-[#77216f]">
              <div className="flex items-center gap-1.5 text-[#aea79f] text-xs font-medium">
                <Layers className="w-3.5 h-3.5 text-[#77216f]" />
                <span>Sensor Footprint</span>
              </div>
              <div className="mt-1.5">
                <div className="text-sm font-bold text-white">
                  {region.harmonizationFactor}× Ratio
                </div>
                <div className="text-xs text-[#aea79f] mt-0.5">VIIRS (375m) to MODIS (1km)</div>
              </div>
            </div>

            <div className="surface-card rounded-xl p-3 flex flex-col justify-between border-l-4 border-l-[#f08519]">
              <div className="flex items-center gap-1.5 text-[#aea79f] text-xs font-medium">
                <Radio className="w-3.5 h-3.5 text-[#f08519]" />
                <span>Satellites</span>
              </div>
              <div className="mt-1.5">
                <div className="text-sm font-bold text-white truncate">
                  Terra, Aqua, NOAA-20
                </div>
                <div className="text-xs text-[#aea79f] mt-0.5">MODIS &amp; VIIRS</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
