import React from 'react';
import { Flame, Download, Info, ChevronDown } from 'lucide-react';
import { RegionAOI } from '../types/fire';
import { PRESET_REGIONS } from '../data/regions';

interface HeaderProps {
  selectedRegion: RegionAOI;
  onSelectRegion: (region: RegionAOI) => void;
  onOpenScienceModal: () => void;
  onExportCsv: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedRegion,
  onSelectRegion,
  onOpenScienceModal,
  onExportCsv,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#141416]/95 backdrop-blur-md border-b border-white/[0.08] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#e95420] to-[#77216f] flex items-center justify-center text-white shadow-md">
            <Flame className="w-4 h-4 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white tracking-tight text-base font-['Ubuntu']">
                FireLookout
              </span>
            </div>
            <p className="text-[11px] text-[#aea79f] hidden sm:block">
              NASA FIRMS Active Thermal Anomaly &amp; Harmonization Engine
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              aria-label="Select Area of Interest"
              value={selectedRegion.id}
              onChange={(e) => {
                const reg = PRESET_REGIONS.find((r) => r.id === e.target.value);
                if (reg) onSelectRegion(reg);
              }}
              className="appearance-none bg-[#1e1e21] hover:bg-[#27272b] text-white text-xs font-medium pl-3 pr-8 py-2 rounded-lg border border-white/[0.1] focus:outline-none focus:ring-1 focus:ring-[#e95420] cursor-pointer shadow-inner transition-colors"
            >
              {PRESET_REGIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-[#1e1e21] text-white">
                  {r.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#aea79f] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            onClick={onOpenScienceModal}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#dfdbd2] hover:text-white bg-[#1e1e21] hover:bg-[#27272b] rounded-lg border border-white/[0.08] transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-[#aea79f]" />
            <span>Methodology</span>
          </button>

          <button
            onClick={onExportCsv}
            className="btn-ubuntu-primary flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg shadow-md transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
};
