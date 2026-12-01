import React, { useState, useMemo } from 'react';
import { RegionAOI } from '../types/fire';
import { HistoricalMonthlyRecord } from '../types/historical';
import historicalDataRaw from '../data/historical_monthly.json';
import { Flame, Calendar, TrendingUp, AlertTriangle, Info, Sparkles, Filter } from 'lucide-react';

const historicalData = historicalDataRaw as Record<string, HistoricalMonthlyRecord[]>;

interface BurningActivityCalendarProps {
  region: RegionAOI;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Noteworthy recorded megafire benchmarks
const KNOWN_EVENTS: Record<string, { year: number; month: number; label: string; desc: string }> = {
  'pantanal-2020-9': {
    year: 2020,
    month: 9,
    label: '2020 Pantanal Megafires',
    desc: 'Catastrophic dry-season crisis burning over 28% of the Pantanal wetland biome.',
  },
  'australia-2020-1': {
    year: 2020,
    month: 1,
    label: 'Black Summer Peak',
    desc: 'Unprecedented megafire crisis across NSW and Victoria generating active pyrocumulonimbus clouds.',
  },
  'australia-2019-12': {
    year: 2019,
    month: 12,
    label: 'Black Summer Onset',
    desc: 'Widespread record-breaking heatwaves igniting southeastern sclerophyll forests.',
  },
  'california-2020-8': {
    year: 2020,
    month: 8,
    label: 'August Complex Siege',
    desc: 'Over 12,000 dry lightning strikes across Northern California sparking record-setting gigafires.',
  },
  'california-2020-9': {
    year: 2020,
    month: 9,
    label: 'Orange Skies Event',
    desc: 'Extreme Diablo foehn winds driving smoke blanket that turned West Coast skies orange.',
  },
  'california-2018-11': {
    year: 2018,
    month: 11,
    label: 'Camp Fire Disaster',
    desc: 'Deadliest wildfire in California history driven by fierce Jarbo winds.',
  },
  'congo-2019-8': {
    year: 2019,
    month: 8,
    label: 'Sub-Saharan Fire Peak',
    desc: 'Peak seasonal slash-and-burn agricultural clearing detected by MODIS and VIIRS.',
  },
};

export const BurningActivityCalendar: React.FC<BurningActivityCalendarProps> = ({ region }) => {
  const [selectedCell, setSelectedCell] = useState<HistoricalMonthlyRecord | null>(null);
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState<boolean>(false);

  const records = useMemo(() => {
    return historicalData[region.id] || [];
  }, [region.id]);

  // Group by year
  const years = useMemo(() => {
    const ySet = new Set<number>();
    records.forEach((r) => ySet.add(r.year));
    return Array.from(ySet).sort((a, b) => b - a); // newest to oldest
  }, [records]);

  // Max harmonized count for color scaling
  const maxCount = useMemo(() => {
    let m = 1;
    records.forEach((r) => {
      if (r.harmonizedCount && r.harmonizedCount > m) {
        m = r.harmonizedCount;
      }
    });
    return m;
  }, [records]);

  // Summary statistics
  const stats = useMemo(() => {
    if (records.length === 0) return { totalRecorded: 0, peakRecord: null, highAnomalyCount: 0 };
    let total = 0;
    let peak: HistoricalMonthlyRecord | null = null;
    let highAnomalies = 0;

    records.forEach((r) => {
      if (r.harmonizedCount) {
        total += r.harmonizedCount;
        if (!peak || r.harmonizedCount > (peak.harmonizedCount || 0)) {
          peak = r;
        }
      }
      if (r.anomalyPct && r.anomalyPct > 50) {
        highAnomalies++;
      }
    });

    return { totalRecorded: total, peakRecord: peak, highAnomalyCount: highAnomalies };
  }, [records]);

  // Color interpolation for heatmap cell
  const getCellBg = (count: number | null, anomalyPct: number | null) => {
    if (count === null || count === 0) return 'bg-[#1b1b20] border-white/[0.04] text-neutral-600';
    const intensity = Math.min(1, count / (maxCount * 0.75));

    if (showAnomaliesOnly && anomalyPct !== null && anomalyPct <= 30) {
      return 'bg-[#18181c] opacity-30 border-transparent text-neutral-600';
    }

    // Color gradient: Dark purple -> warm orange -> bright fiery red
    if (intensity < 0.1) return 'bg-[#291726] border-white/[0.06] text-neutral-400 hover:border-[#e95420]/50';
    if (intensity < 0.25) return 'bg-[#4a1c38] border-white/[0.08] text-rose-200 hover:border-[#e95420]';
    if (intensity < 0.5) return 'bg-[#77216f] border-purple-400/30 text-white font-medium hover:border-[#e95420] shadow-sm';
    if (intensity < 0.75) return 'bg-[#c74418] border-orange-400/40 text-white font-bold hover:scale-105 transition-transform';
    return 'bg-[#e95420] border-amber-300 text-white font-extrabold shadow-md shadow-[#e95420]/30 hover:scale-105 transition-transform';
  };

  if (region.id === 'world') {
    return (
      <div className="surface-card rounded-xl p-6 border border-white/[0.08] text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-[#e95420]/15 border border-[#e95420]/30 flex items-center justify-center text-[#e95420] mx-auto">
          <Calendar className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-white">Select a Regional Area of Interest (AOI)</h3>
        <p className="text-xs text-[#aea79f] max-w-xl mx-auto">
          Historical harmonization calculations are calibrated per biome (Pantanal, Australia Bushfire Belt, Congo Basin, California). Select a regional AOI from the header dropdown to explore 20+ years of satellite burning activity calendars, critical seasonal periods, and statistical fire anomalies.
        </p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="surface-card rounded-xl p-8 border border-white/[0.08] text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto animate-pulse">
          <Flame className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-semibold text-white">Loading NASA Historical Harmonized Archive...</h4>
        <p className="text-xs text-[#aea79f]">
          Synthesizing MODIS Standard Processing (2001–2024) and VIIRS SNPP (2012–2024) calibrated observations.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card rounded-xl border border-white/[0.08] p-5 sm:p-6 space-y-5 shadow-2xl">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#e95420]/20 text-[#e95420] border border-[#e95420]/30">
              <Calendar className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white font-['Ubuntu']">
              Harmonized Burning Activity Calendar (2001 – 2024)
            </h3>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              NASA SP Archive
            </span>
          </div>
          <p className="text-xs text-[#aea79f] mt-1">
            24-year harmonized active fire record integrating NASA Terra/Aqua MODIS &amp; Suomi-NPP VIIRS observations calibrated with biome factor <span className="font-mono text-white">K = {region.harmonizationFactor}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowAnomaliesOnly((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showAnomaliesOnly
                ? 'bg-[#e95420] text-white border-[#e95420]'
                : 'bg-[#232328] text-[#dfdbd2] border-white/[0.08] hover:bg-[#2c2c32]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Highlight Anomalies (&gt;+30%)</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#1b1b20] border border-white/[0.06] rounded-lg p-3">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#e95420]" />
            <span>Historical Peak Fire Month</span>
          </div>
          <div className="text-base font-bold text-white mt-1">
            {stats.peakRecord ? `${(stats.peakRecord as HistoricalMonthlyRecord).monthLabel} ${(stats.peakRecord as HistoricalMonthlyRecord).year}` : 'N/A'}
          </div>
          <div className="text-[11px] text-[#aea79f] font-mono mt-0.5">
            {stats.peakRecord ? `${((stats.peakRecord as HistoricalMonthlyRecord).harmonizedCount || 0).toLocaleString()} HHU (Harmonized Units)` : ''}
          </div>
        </div>

        <div className="bg-[#1b1b20] border border-white/[0.06] rounded-lg p-3">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Extreme Anomaly Months (&gt;+50%)</span>
          </div>
          <div className="text-base font-bold text-amber-400 mt-1">
            {stats.highAnomalyCount} months
          </div>
          <div className="text-[11px] text-[#aea79f] mt-0.5">
            Exceeding historical monthly baseline by over 50%
          </div>
        </div>

        <div className="bg-[#1b1b20] border border-white/[0.06] rounded-lg p-3">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Harmonization Regime</span>
          </div>
          <div className="text-xs font-semibold text-white mt-1">
            Pre-2012: MODIS calibrated (<span className="text-[#e95420]">1000m</span>)
          </div>
          <div className="text-[11px] text-[#aea79f] mt-0.5">
            2012+: Dual-sensor VIIRS (<span className="text-emerald-400">375m</span>) + MODIS blend
          </div>
        </div>
      </div>

      {/* 2D Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Month Column Headers */}
          <div className="grid grid-cols-[64px_repeat(12,1fr)] gap-1 text-[11px] font-semibold text-[#aea79f] uppercase mb-1.5 text-center">
            <div className="text-left pl-1">Year</div>
            {MONTHS.map((m) => (
              <div key={m} className="py-1">
                {m}
              </div>
            ))}
          </div>

          {/* Rows by Year */}
          <div className="space-y-1">
            {years.map((year) => {
              const yearRecords = records.filter((r) => r.year === year);
              const isDualEra = year >= 2012;

              return (
                <div key={year} className="grid grid-cols-[64px_repeat(12,1fr)] gap-1 items-center">
                  <div className="text-xs font-mono font-medium text-[#aea79f] flex items-center gap-1 pl-1">
                    <span>{year}</span>
                    <span
                      className={`text-[8px] font-bold px-1 rounded ${
                        isDualEra ? 'bg-emerald-500/20 text-emerald-300' : 'bg-purple-500/20 text-purple-300'
                      }`}
                      title={isDualEra ? 'Dual-sensor era (VIIRS + MODIS)' : 'Single sensor era (MODIS only)'}
                    >
                      {isDualEra ? 'D' : 'M'}
                    </span>
                  </div>

                  {MONTHS.map((_, idx) => {
                    const monthNum = idx + 1;
                    const rec = yearRecords.find((r) => r.month === monthNum);
                    const count = rec?.harmonizedCount ?? null;
                    const anomaly = rec?.anomalyPct ?? null;
                    const eventKey = `${region.id}-${year}-${monthNum}`;
                    const knownEvent = KNOWN_EVENTS[eventKey];
                    const isSelected = selectedCell?.year === year && selectedCell?.month === monthNum;

                    return (
                      <button
                        key={monthNum}
                        onClick={() => setSelectedCell(rec || null)}
                        className={`h-8 sm:h-9 rounded-md border text-[10px] font-mono transition-all relative flex items-center justify-center cursor-pointer ${getCellBg(
                          count,
                          anomaly
                        )} ${isSelected ? 'ring-2 ring-white scale-105 z-10' : ''}`}
                        title={`${MONTHS[idx]} ${year}: ${count !== null ? count.toLocaleString() + ' HHU' : 'No data'}${
                          anomaly !== null ? ` (${anomaly >= 0 ? '+' : ''}${anomaly}% vs median)` : ''
                        }`}
                      >
                        {count !== null && count > 0 && (
                          <span className="truncate px-0.5">{count > 999 ? `${(count / 1000).toFixed(1)}k` : count}</span>
                        )}

                        {knownEvent && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#161619] animate-pulse" />
                        )}

                        {anomaly !== null && anomaly >= 100 && (
                          <span className="absolute bottom-0.5 right-0.5 text-[8px] text-amber-200 font-bold leading-none">
                            *
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend & Footnotes */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06] text-[11px] text-[#aea79f]">
        <div className="flex items-center gap-2">
          <span>Burning Activity:</span>
          <div className="flex items-center gap-1">
            <span className="w-3.5 h-3.5 rounded bg-[#1b1b20] border border-white/[0.04]" title="0 / Minimal" />
            <span className="w-3.5 h-3.5 rounded bg-[#291726] border border-white/[0.06]" title="Low" />
            <span className="w-3.5 h-3.5 rounded bg-[#4a1c38]" title="Moderate" />
            <span className="w-3.5 h-3.5 rounded bg-[#77216f]" title="Elevated" />
            <span className="w-3.5 h-3.5 rounded bg-[#c74418]" title="High" />
            <span className="w-3.5 h-3.5 rounded bg-[#e95420]" title="Extreme" />
          </div>
          <span className="text-white font-medium">Low &rarr; Extreme</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>Historical Megafire Benchmark</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1 rounded bg-purple-500/20 text-purple-300">M</span>
            <span>MODIS (2001-2011)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1 rounded bg-emerald-500/20 text-emerald-300">D</span>
            <span>Dual-Sensor (2012-2024)</span>
          </div>
        </div>
      </div>

      {/* Selected Cell Detail Drawer */}
      {selectedCell && (
        <div className="bg-[#1b1b20] border border-white/[0.1] rounded-xl p-4 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#e95420]" />
              <h4 className="text-sm font-bold text-white">
                Detailed Record: {selectedCell.monthLabel} {selectedCell.year}
              </h4>
              {selectedCell.anomalyPct !== null && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    selectedCell.anomalyPct >= 50
                      ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                      : selectedCell.anomalyPct >= 0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                  }`}
                >
                  {selectedCell.anomalyPct >= 0 ? `+${selectedCell.anomalyPct}%` : `${selectedCell.anomalyPct}%`} vs Monthly Median
                </span>
              )}
            </div>
            <button
              onClick={() => setSelectedCell(null)}
              className="text-xs text-[#aea79f] hover:text-white px-2 py-1 rounded bg-white/[0.04]"
            >
              Close
            </button>
          </div>

          {KNOWN_EVENTS[`${region.id}-${selectedCell.year}-${selectedCell.month}`] && (
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-amber-300">
                  {KNOWN_EVENTS[`${region.id}-${selectedCell.year}-${selectedCell.month}`].label}
                </div>
                <div className="text-[11px] text-amber-200/90 mt-0.5">
                  {KNOWN_EVENTS[`${region.id}-${selectedCell.year}-${selectedCell.month}`].desc}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#141416] p-2.5 rounded-lg border border-white/[0.04]">
              <div className="text-[#aea79f] text-[10px]">Harmonized Hotspots (HHU)</div>
              <div className="text-base font-bold text-[#e95420] mt-0.5 font-mono">
                {selectedCell.harmonizedCount?.toLocaleString() ?? 'N/A'}
              </div>
            </div>
            <div className="bg-[#141416] p-2.5 rounded-lg border border-white/[0.04]">
              <div className="text-[#aea79f] text-[10px]">Raw MODIS Hotspots (1km)</div>
              <div className="text-base font-bold text-white mt-0.5 font-mono">
                {selectedCell.modisCount !== null ? selectedCell.modisCount.toLocaleString() : 'N/A'}
              </div>
            </div>
            <div className="bg-[#141416] p-2.5 rounded-lg border border-white/[0.04]">
              <div className="text-[#aea79f] text-[10px]">Raw VIIRS Hotspots (375m)</div>
              <div className="text-base font-bold text-white mt-0.5 font-mono">
                {selectedCell.viirsCount !== null ? selectedCell.viirsCount.toLocaleString() : 'Pre-launch (N/A)'}
              </div>
            </div>
            <div className="bg-[#141416] p-2.5 rounded-lg border border-white/[0.04]">
              <div className="text-[#aea79f] text-[10px]">Applied Biome Calibration K</div>
              <div className="text-base font-bold text-purple-300 mt-0.5 font-mono">
                {region.harmonizationFactor.toFixed(2)} &times;
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[#aea79f] flex items-center gap-1.5 pt-1">
            <Info className="w-3.5 h-3.5 text-[#e95420] shrink-0" />
            <span>
              Pre-2012 record harmonized via <code className="text-neutral-200">MODIS &times; {region.harmonizationFactor}</code>. Post-2012 dual-sensor records harmonized via weighted dual-instrument formulation: <code className="text-neutral-200">0.82 &times; VIIRS + 0.18 &times; (MODIS &times; {region.harmonizationFactor})</code>.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
