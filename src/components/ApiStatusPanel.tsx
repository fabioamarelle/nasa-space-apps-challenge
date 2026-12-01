import React from 'react';
import { Activity, Radio, Wind, Database } from 'lucide-react';

interface ApiStatusProps {
  firmsLive: boolean;
  isLiveLoading: boolean;
  windLive: boolean;
}

export const ApiStatusPanel: React.FC<ApiStatusProps> = ({
  firmsLive,
  isLiveLoading,
  windLive,
}) => {
  return (
    <div className="surface-card rounded-xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white font-['Ubuntu'] uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5 text-[#e95420]" />
          <span>Services &amp; API Status</span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs font-mono">
        <div className="flex items-center justify-between p-2 rounded-lg bg-black/25 border border-white/[0.05]">
          <div className="flex items-center gap-2 text-[#dfdbd2]">
            <Radio className="w-3.5 h-3.5 text-[#e95420]" />
            <span className="text-[11px]">NASA FIRMS (NRT)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold">
            <span
              className={`w-2 h-2 rounded-full ${
                isLiveLoading
                  ? 'bg-[#f08519] animate-spin'
                  : firmsLive
                  ? 'bg-[#38b44a]'
                  : 'bg-[#aea79f]'
              }`}
            />
            <span className={isLiveLoading ? 'text-[#f08519]' : firmsLive ? 'text-[#38b44a]' : 'text-[#aea79f]'}>
              {isLiveLoading ? 'SYNCING' : firmsLive ? 'CONNECTED' : 'STANDBY'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-black/25 border border-white/[0.05]">
          <div className="flex items-center gap-2 text-[#dfdbd2]">
            <Wind className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span className="text-[11px]">Open-Meteo Wind</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold">
            <span className={`w-2 h-2 rounded-full ${windLive ? 'bg-[#38b44a]' : 'bg-[#aea79f]'}`} />
            <span className={windLive ? 'text-[#38b44a]' : 'text-[#aea79f]'}>
              {windLive ? 'CONNECTED' : 'STANDBY'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-black/25 border border-white/[0.05]">
          <div className="flex items-center gap-2 text-[#dfdbd2]">
            <Database className="w-3.5 h-3.5 text-[#77216f]" />
            <span className="text-[11px]">NASA SEDAC GPWv4</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#38b44a]">
            <span className="w-2 h-2 rounded-full bg-[#38b44a]" />
            <span>LOADED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
