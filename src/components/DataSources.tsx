import React from 'react';
import { Database, ShieldCheck, ExternalLink, X } from 'lucide-react';

export const DataSources: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[2000] p-4">
      <div className="surface-card text-[#dfdbd2] p-6 rounded-2xl w-full max-w-2xl overflow-y-auto max-h-[85vh] border border-[#e95420]/30 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#3e2723]/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#e95420]/20 flex items-center justify-center text-[#e95420]">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-['Ubuntu']">NASA Data Attribution &amp; Live API</h2>
              <p className="text-xs text-[#aea79f]">Authentic Open Data Sources from NASA Earthdata</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#aea79f] hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs text-[#dfdbd2] leading-relaxed">
          <div className="bg-[#1e1e1e] p-3.5 rounded-xl border border-[#3e2723]/40 space-y-2">
            <div className="flex items-center gap-2 font-bold text-white text-sm">
              <ShieldCheck className="w-4 h-4 text-[#38b44a]" />
              <span>100% Live NASA Earthdata FIRMS API Integration</span>
            </div>
            <p>
              On page load and region selection, FireLookout automatically queries the official NASA Earthdata FIRMS API (Fire Information for Resource Management System) using your authorized NASA MAP KEY.
            </p>
            <div className="text-[11px] font-mono bg-[#252525] p-2 rounded text-[#aea79f] space-y-1">
              <div>• MODIS Collection 6.1 (1km Near Real-Time)</div>
              <div>• VIIRS NOAA-20 / Suomi-NPP (375m Active Fire Detections)</div>
              <div>• Global World Coverage + Bounded AOI Coordinates</div>
            </div>
          </div>

          <div className="bg-[#1e1e1e] p-3.5 rounded-xl border border-[#3e2723]/40 space-y-2">
            <div className="flex items-center gap-2 font-bold text-white text-sm">
              <ExternalLink className="w-4 h-4 text-[#e95420]" />
              <span>NASA SEDAC Gridded Population of the World (GPWv4) &amp; Open-Meteo</span>
            </div>
            <p>
              Downwind community metrics are calculated from NASA SEDAC (Socioeconomic Data and Applications Center) GPWv4 datasets paired with live surface wind vectors queried dynamically from the Open-Meteo meteorological models (NOAA GFS &amp; ECMWF). Atmospheric plume boundaries intersect regional age-stratified populations, outdoor agricultural workforces, and children under 5 to derive the Public Health Impact Index (PHII).
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#3e2723]/40 flex justify-end">
          <button
            onClick={onClose}
            className="btn-ubuntu-primary px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Close Dialog
          </button>
        </div>
      </div>
    </div>
  );
};
