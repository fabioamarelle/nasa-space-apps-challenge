import React from 'react';
import { Line } from 'react-chartjs-2';
import type { RawHotspotRecord } from '../types/fire';
import { BarChart3, Flame, Zap, Radio } from 'lucide-react';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

interface Props {
  hotspots: RawHotspotRecord[];
}

export const AnalyticsPanel: React.FC<Props> = ({ hotspots }) => {
  const countsByDay: Record<string, number> = {};
  hotspots.forEach((h) => {
    const day = h.acqDate;
    countsByDay[day] = (countsByDay[day] || 0) + 1;
  });

  const sortedDays = Object.keys(countsByDay).sort();
  const chartData = {
    labels: sortedDays.map((d) => d.slice(5)),
    datasets: [
      {
        label: 'Active Detections',
        data: sortedDays.map((d) => countsByDay[d]),
        borderColor: '#e95420',
        backgroundColor: 'rgba(233, 84, 32, 0.25)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointBackgroundColor: '#e95420',
        pointRadius: 3,
      },
    ],
  };

  const totalFires = hotspots.length;
  const totalFrp = hotspots.reduce((sum, h) => sum + (h.frp ?? 0), 0);
  const modisCount = hotspots.filter((h) => h.instrument === 'MODIS').length;
  const viirsCount = hotspots.filter((h) => h.instrument === 'VIIRS').length;

  return (
    <div className="analytics-panel surface-card rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#3e2723]/30">
        <h2 className="text-xs font-bold text-[#f7f7f7] uppercase tracking-wider flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#e95420]" />
          <span>Fire Detection Summary</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-[#1e1e1e] p-2.5 rounded-lg border border-[#3e2723]/40">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1">
            <Flame className="w-3 h-3 text-[#e95420]" />
            <span>Visible Hotspots</span>
          </div>
          <div className="font-mono text-base font-bold text-white mt-1">
            {totalFires.toLocaleString()}
          </div>
        </div>

        <div className="bg-[#1e1e1e] p-2.5 rounded-lg border border-[#3e2723]/40">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#f08519]" />
            <span>Total FRP</span>
          </div>
          <div className="font-mono text-base font-bold text-[#f08519] mt-1">
            {Math.round(totalFrp).toLocaleString()} <span className="text-[10px] font-normal text-[#aea79f]">MW</span>
          </div>
        </div>

        <div className="bg-[#1e1e1e] p-2.5 rounded-lg border border-[#3e2723]/40">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1">
            <Radio className="w-3 h-3 text-[#e95420]" />
            <span>MODIS (1km)</span>
          </div>
          <div className="font-mono text-base font-bold text-[#e95420] mt-1">
            {modisCount.toLocaleString()}
          </div>
        </div>

        <div className="bg-[#1e1e1e] p-2.5 rounded-lg border border-[#3e2723]/40">
          <div className="text-[11px] text-[#aea79f] flex items-center gap-1">
            <Radio className="w-3 h-3 text-[#77216f]" />
            <span>VIIRS (375m)</span>
          </div>
          <div className="font-mono text-base font-bold text-[#f7f7f7] mt-1">
            {viirsCount.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <div className="text-[11px] text-[#aea79f] mb-1.5 flex items-center justify-between font-medium">
          <span>Temporal Distribution</span>
          <span className="font-mono text-[10px] text-[#aea79f]">{sortedDays.length} days captured</span>
        </div>
        <div className="h-28 w-full bg-[#1e1e1e] p-2 rounded-lg border border-[#3e2723]/40">
          {sortedDays.length > 0 ? (
            <Line
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#2c001e',
                    borderColor: '#e95420',
                    borderWidth: 1,
                    titleColor: '#fff',
                    bodyColor: '#dfdbd2',
                  },
                },
                scales: {
                  x: {
                    ticks: { color: '#aea79f', font: { size: 9 }, maxTicksLimit: 5 },
                    grid: { display: false },
                  },
                  y: {
                    ticks: { color: '#aea79f', font: { size: 9 }, precision: 0 },
                    grid: { color: 'rgba(255,255,255,0.05)' },
                  },
                },
              }}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#aea79f]">
              No active detections in selected window
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
