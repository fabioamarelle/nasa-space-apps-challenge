import React from 'react';
import { X, Layers } from 'lucide-react';

interface HarmonizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HarmonizationModal: React.FC<HarmonizationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="surface-card rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-white/[0.12]">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between bg-[#0e1017]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-600/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Scientific Methodology</h2>
              <p className="text-xs text-slate-400">Harmonizing MODIS (1km) & VIIRS (375m) Fire Observations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-white">1. Sensor Resolution &amp; Discontinuity</h3>
            <p>
              NASA satellites monitor active thermal anomalies globally, but observations originate from two sensors with different spatial resolutions:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="surface-subtle p-3 rounded-xl border border-white/[0.06]">
                <strong className="text-orange-400 block text-xs mb-1">MODIS (Terra &amp; Aqua)</strong>
                <ul className="space-y-1 text-slate-400 text-xs">
                  <li>• Resolution: 1,000 meters (1 km pixel footprint)</li>
                  <li>• Broad coverage, lower sensitivity to small burns</li>
                </ul>
              </div>
              <div className="surface-subtle p-3 rounded-xl border border-white/[0.06]">
                <strong className="text-cyan-400 block text-xs mb-1">VIIRS (S-NPP &amp; NOAA-20)</strong>
                <ul className="space-y-1 text-slate-400 text-xs">
                  <li>• Resolution: 375 meters (I-Band pixel footprint)</li>
                  <li>• ~7× smaller area per pixel; detects smaller, cooler burns</li>
                </ul>
              </div>
            </div>
            <p className="text-slate-400 mt-2">
              Because VIIRS resolves multiple individual pixels inside what MODIS records as a single detection, raw uncalibrated VIIRS counts typically register 3× to 5× higher over the same fire event.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-white">2. Dual-Sensor Calibration Ratio</h3>
            <p>
              FireLookout ingests concurrent near-real-time observations from both constellations across the selected region to track the empirical sensor footprint ratio:
            </p>
            <div className="bg-[#090a0f] p-3.5 rounded-xl border border-white/[0.08] font-mono text-[11px] text-slate-300 space-y-1.5">
              <div className="text-slate-400">K_ratio = (VIIRS Active Hotspots) / (MODIS Active Hotspots)</div>
              <div className="text-orange-300">Typical Biome Footprint: ≈ 3.8× to 4.5×</div>
            </div>
            <p className="text-slate-400">
              Tracking this ratio per region allows analysts to compare MODIS and VIIRS counts directly without mistaking higher VIIRS resolution for an actual increase in wildfire activity.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-white">3. Harmonized Burning Activity Calendar &amp; Anomaly Detection</h3>
            <p>
              To construct a continuous 24-year historical baseline (2001–2024), observations from the pre-2012 MODIS-only era are harmonized into standardized Harmonized Hotspot Units (HHU) using biome footprint calibration factors:
            </p>
            <div className="bg-[#090a0f] p-3 rounded-xl border border-white/[0.08] font-mono text-[11px] text-slate-300 space-y-1">
              <div>Pre-2012 Era: <span className="text-purple-300">HHU = MODIS &times; K_biome</span></div>
              <div>2012+ Era: <span className="text-emerald-300">HHU = 0.82 &times; VIIRS + 0.18 &times; (MODIS &times; K_biome)</span></div>
            </div>
            <p className="text-slate-400">
              Each month is benchmarked against its multi-decadal historical median to calculate anomaly percentages (+30% to +100%+), pinpointing unprecedented fire seasons like the 2019–20 Australian Black Summer and 2020 Pantanal megafires.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-white">4. Atmospheric Plume &amp; Demographic Exposure</h3>
            <p>
              Hotspot coordinates and Fire Radiative Power (MW) are paired with live surface wind vectors from Open-Meteo (NOAA GFS / ECMWF models) to model the downwind smoke dispersion corridor.
            </p>
            <p className="text-slate-400">
              The dispersion polygon is intersected with NASA SEDAC Gridded Population of the World (GPWv4) data to estimate exposed regional populations, vulnerable seniors (65+), pediatric cohorts (&lt;5 yrs), and outdoor agricultural workforces.
            </p>
          </section>

          <section className="space-y-1.5 text-slate-400 pt-1 border-t border-white/[0.08]">
            <span className="text-white font-medium block text-xs">Official Data Sources:</span>
            <p>• <strong>NASA Earthdata FIRMS:</strong> MODIS C6.1 (1km) &amp; VIIRS (375m) Near Real-Time.</p>
            <p>• <strong>NASA SEDAC:</strong> Socioeconomic Data and Applications Center, GPWv4 demographics.</p>
            <p>• <strong>Open-Meteo:</strong> Live 10m surface wind vectors from NOAA GFS &amp; ECMWF.</p>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-white/[0.08] bg-[#0e1017] flex items-center justify-between">
          <span className="text-xs text-slate-400">NASA Space Apps Challenge 2026</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-orange-600 hover:bg-orange-500 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
