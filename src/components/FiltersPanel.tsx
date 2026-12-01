import React from 'react';
import type { RawHotspotRecord } from '../types/fire';
import { Filter, Calendar, Satellite, Sliders, Zap } from 'lucide-react';

export interface HotspotFilters {
  startDate: string;
  endDate: string;
  sensors: Set<string>;
  minConfidence: number;
  maxConfidence: number;
  minArea: number;
  maxArea: number;
}

interface Props {
  allHotspots: RawHotspotRecord[];
  filters: HotspotFilters;
  onChange: (filters: HotspotFilters) => void;
  filteredCount: number;
}

export const FiltersPanel: React.FC<Props> = ({ allHotspots, filters, onChange, filteredCount }) => {
  const toggleSensor = (sensor: string) => {
    const newSet = new Set(filters.sensors);
    if (newSet.has(sensor)) {
      if (newSet.size > 1) newSet.delete(sensor);
    } else {
      newSet.add(sensor);
    }
    onChange({ ...filters, sensors: newSet });
  };

  return (
    <div className="filters-panel surface-card rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#3e2723]/30">
        <h2 className="text-xs font-bold text-[#f7f7f7] uppercase tracking-wider flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#e95420]" />
          <span>Active Fire Filters</span>
        </h2>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#e95420]/15 text-[#e95420] font-bold border border-[#e95420]/30">
          {filteredCount} / {allHotspots.length}
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#dfdbd2] flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#e95420]" />
          <span>Observation Window</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] text-[#aea79f] block mb-0.5">From</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
              className="w-full bg-[#1e1e1e] hover:bg-[#252525] text-white text-xs rounded-md p-1.5 border border-[#3e2723]/40 focus:outline-none focus:ring-1 focus:ring-[#e95420]"
            />
          </div>
          <div>
            <span className="text-[10px] text-[#aea79f] block mb-0.5">To</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
              className="w-full bg-[#1e1e1e] hover:bg-[#252525] text-white text-xs rounded-md p-1.5 border border-[#3e2723]/40 focus:outline-none focus:ring-1 focus:ring-[#e95420]"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#dfdbd2] flex items-center gap-1.5">
          <Satellite className="w-3.5 h-3.5 text-[#e95420]" />
          <span>Satellite Constellations</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'MODIS', name: 'MODIS (1km)', color: '#e95420' },
            { id: 'VIIRS', name: 'VIIRS (375m)', color: '#2c001e' }
          ].map((sensor) => {
            const active = filters.sensors.has(sensor.id);
            return (
              <button
                key={sensor.id}
                type="button"
                onClick={() => toggleSensor(sensor.id)}
                className={`flex items-center justify-between p-2 rounded-md border text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#e95420]/20 border-[#e95420] text-white shadow-sm'
                    : 'bg-[#1e1e1e] border-[#3e2723]/40 text-[#aea79f] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/20"
                    style={{ backgroundColor: active ? (sensor.id === 'MODIS' ? '#e95420' : '#77216f') : '#5e2750' }}
                  />
                  <span>{sensor.name}</span>
                </div>
                <span className="text-[10px] font-bold">
                  {active ? '✓' : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#dfdbd2] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#e95420]" />
            <span>Detection Confidence</span>
          </label>
          <span className="text-xs font-mono font-bold text-[#e95420]">
            {filters.minConfidence}% – {filters.maxConfidence}%
          </span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#aea79f] w-8">Min</span>
            <input
              type="range"
              min={0}
              max={100}
              value={filters.minConfidence}
              onChange={(e) => onChange({ ...filters, minConfidence: Number(e.target.value) })}
              className="flex-1 accent-[#e95420] cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#aea79f] w-8">Max</span>
            <input
              type="range"
              min={0}
              max={100}
              value={filters.maxConfidence}
              onChange={(e) => onChange({ ...filters, maxConfidence: Number(e.target.value) })}
              className="flex-1 accent-[#e95420] cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#dfdbd2] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#e95420]" />
            <span>FRP Range (MW)</span>
          </label>
          <span className="text-xs font-mono text-[#aea79f]">
            {filters.minArea} – {filters.maxArea} MW
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={filters.minArea}
            onChange={(e) => onChange({ ...filters, minArea: Math.max(0, Number(e.target.value)) })}
            className="w-full bg-[#1e1e1e] hover:bg-[#252525] text-white text-xs rounded-md p-1.5 border border-[#3e2723]/40 focus:outline-none focus:ring-1 focus:ring-[#e95420] font-mono"
            placeholder="Min MW"
          />
          <span className="text-[#aea79f] text-xs">–</span>
          <input
            type="number"
            min={0}
            value={filters.maxArea}
            onChange={(e) => onChange({ ...filters, maxArea: Math.max(0, Number(e.target.value)) })}
            className="w-full bg-[#1e1e1e] hover:bg-[#252525] text-white text-xs rounded-md p-1.5 border border-[#3e2723]/40 focus:outline-none focus:ring-1 focus:ring-[#e95420] font-mono"
            placeholder="Max MW"
          />
        </div>
      </div>
    </div>
  );
};
