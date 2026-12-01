import React, { useState, useMemo, useEffect } from 'react';
import { PRESET_REGIONS } from './data/regions';
import { RegionAOI, RawHotspotRecord } from './types/fire';
import { loadRealNasaHotspotsForRegion } from './services/harmonization';
import { queryLiveNasaFirms } from './services/firmsApi';
import { fetchLiveWind, LiveWindData } from './services/weatherApi';
import { exportHarmonizedCsv } from './utils/exportCsv';
import { Header } from './components/Header';
import { FiltersPanel, HotspotFilters } from './components/FiltersPanel';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { HeroOverview } from './components/HeroOverview';
import { MapViewer } from './components/MapViewer';
import { DemographicCard } from './components/DemographicCard';
import { HarmonizationModal } from './components/HarmonizationModal';
import { ApiStatusPanel } from './components/ApiStatusPanel';
import { Tour } from './components/Tour';
import { DataSources } from './components/DataSources';
import { BurningActivityCalendar } from './components/BurningActivityCalendar';
import { ChevronDown, ChevronUp, Users, Info } from 'lucide-react';

export const App: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<RegionAOI>(PRESET_REGIONS[0]);
  const [showSmokeCone, setShowSmokeCone] = useState<boolean>(true);
  const [isScienceModalOpen, setIsScienceModalOpen] = useState<boolean>(false);
  const [isLiveLoading, setIsLiveLoading] = useState<boolean>(false);
  const [showDataSources, setShowDataSources] = useState<boolean>(false);
  const [showTour, setShowTour] = useState<boolean>(false);

  const [isCommunityCollapsed, setIsCommunityCollapsed] = useState<boolean>(false);

  const [windData, setWindData] = useState<LiveWindData>({
    speedKmh: 24,
    directionDeg: 215,
    isLive: false,
  });

  const [rawHotspots, setRawHotspots] = useState<RawHotspotRecord[]>([]);
  const [liveNasaStats, setLiveNasaStats] = useState<{ modis: number; viirs: number; ratio: number; isLive: boolean } | null>(null);

  const [filters, setFilters] = useState<HotspotFilters>({
    startDate: '',
    endDate: '',
    sensors: new Set(['MODIS', 'VIIRS']),
    minConfidence: 0,
    maxConfidence: 100,
    minArea: 0,
    maxArea: 1000,
  });

  useEffect(() => {
    let isCancelled = false;
    setIsLiveLoading(true);

    const fetchLive = async () => {
      if (selectedRegion.id !== 'world') {
        fetchLiveWind(selectedRegion.center[0], selectedRegion.center[1]).then((res) => {
          if (!isCancelled) setWindData(res);
        });
      }

      try {
        const liveResult = await queryLiveNasaFirms(selectedRegion, 2);
        if (!isCancelled && liveResult.hotspots.length > 0) {
          setRawHotspots(liveResult.hotspots);
          setLiveNasaStats({
            modis: liveResult.modisCount,
            viirs: liveResult.viirsCount,
            ratio: liveResult.actualRatio,
            isLive: true,
          });

          const dates = liveResult.hotspots.map((h) => new Date(h.acqDate).getTime()).filter((t) => !isNaN(t));
          if (dates.length > 0) {
            const minStr = new Date(Math.min(...dates)).toISOString().slice(0, 10);
            const maxStr = new Date(Math.max(...dates)).toISOString().slice(0, 10);
            setFilters((prev) => ({
              ...prev,
              startDate: minStr,
              endDate: maxStr,
            }));
          }
          return;
        }
      } catch (err) {
        console.warn('Live NASA FIRMS fetch error, falling back to cached NASA data:', err);
      }

      if (!isCancelled) {
        const backupData = loadRealNasaHotspotsForRegion(selectedRegion.id);
        setRawHotspots(backupData.hotspots);
        setLiveNasaStats({
          modis: backupData.modisCount,
          viirs: backupData.viirsCount,
          ratio: backupData.actualRatio,
          isLive: false,
        });

        const dates = backupData.hotspots.map((h) => new Date(h.acqDate).getTime()).filter((t) => !isNaN(t));
        if (dates.length > 0) {
          const minStr = new Date(Math.min(...dates)).toISOString().slice(0, 10);
          const maxStr = new Date(Math.max(...dates)).toISOString().slice(0, 10);
          setFilters((prev) => ({
            ...prev,
            startDate: minStr,
            endDate: maxStr,
          }));
        }
      }
    };

    fetchLive().finally(() => {
      if (!isCancelled) setIsLiveLoading(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [selectedRegion]);

  const filteredHotspots = useMemo(() => {
    return rawHotspots.filter((h) => {
      if (filters.startDate && h.acqDate < filters.startDate) return false;
      if (filters.endDate && h.acqDate > filters.endDate) return false;

      if (filters.sensors && filters.sensors.size > 0 && !filters.sensors.has(h.instrument)) {
        return false;
      }

      const confNum = typeof h.confidence === 'number'
        ? h.confidence
        : h.confidence === 'high' ? 90 : h.confidence === 'nominal' ? 60 : 30;
      if (confNum < filters.minConfidence || confNum > filters.maxConfidence) {
        return false;
      }

      const frpVal = h.frp || 0;
      if (frpVal < filters.minArea || frpVal > filters.maxArea) {
        return false;
      }

      return true;
    });
  }, [rawHotspots, filters]);

  const handleManualRefreshLive = async () => {
    setIsLiveLoading(true);
    if (selectedRegion.id !== 'world') {
      fetchLiveWind(selectedRegion.center[0], selectedRegion.center[1]).then(setWindData);
    }
    try {
      const liveResult = await queryLiveNasaFirms(selectedRegion, 2);
      if (liveResult.hotspots.length > 0) {
        setRawHotspots(liveResult.hotspots);
        setLiveNasaStats({
          modis: liveResult.modisCount,
          viirs: liveResult.viirsCount,
          ratio: liveResult.actualRatio,
          isLive: true,
        });
      }
    } catch (err) {
      console.warn('Manual refresh warning:', err);
    } finally {
      setIsLiveLoading(false);
    }
  };

  const handleExportCsv = () => exportHarmonizedCsv(selectedRegion, filteredHotspots);

  const isWorld = selectedRegion.id === 'world';

  return (
    <div className="min-h-screen text-[#dfdbd2] flex flex-col font-['Ubuntu']">
      <Header
        selectedRegion={selectedRegion}
        onSelectRegion={(reg) => {
          setSelectedRegion(reg);
        }}
        onOpenScienceModal={() => setIsScienceModalOpen(true)}
        onExportCsv={handleExportCsv}
      />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-full md:w-80 lg:w-96 bg-[#161619]/90 backdrop-blur-md border-r border-white/[0.08] p-4 overflow-y-auto flex flex-col gap-4 shadow-2xl">
          <FiltersPanel
            allHotspots={rawHotspots}
            filters={filters}
            onChange={setFilters}
            filteredCount={filteredHotspots.length}
          />
          <ApiStatusPanel
            firmsLive={liveNasaStats?.isLive ?? false}
            isLiveLoading={isLiveLoading}
            windLive={windData.isLive}
          />
          <AnalyticsPanel hotspots={filteredHotspots} />
          <div className="flex flex-col gap-2 pt-2">
            <button
              className="btn-ubuntu-primary w-full text-xs py-2.5 rounded-lg shadow-md"
              onClick={() => setShowTour(true)}
            >
              Start Guided Tour
            </button>
            <button
              className="data-sources-link btn-ubuntu-subtle w-full text-xs py-2.5 rounded-lg text-center"
              onClick={() => setShowDataSources(true)}
            >
              NASA FIRMS &amp; SEDAC Attribution
            </button>
          </div>
        </aside>

        <div className="flex-1 overflow-y-auto">
          <HeroOverview
            region={selectedRegion}
            liveHotspotsCount={rawHotspots.length}
          />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-6 flex-1">
            <section id="spatial-explorer" className="scroll-mt-20">
              <MapViewer
                region={selectedRegion}
                hotspots={filteredHotspots}
                showSmokeCone={showSmokeCone}
                onToggleSmokeCone={() => setShowSmokeCone((prev) => !prev)}
                windSpeedKmh={windData.speedKmh}
                windDirectionDeg={windData.directionDeg}
                liveNasaStats={liveNasaStats}
                onRefreshLive={handleManualRefreshLive}
                isLiveLoading={isLiveLoading}
              />
            </section>

            <section id="burning-activity-calendar" className="scroll-mt-20">
              <BurningActivityCalendar region={selectedRegion} />
            </section>

            {isWorld ? (
              <section id="demographics" className="scroll-mt-20">
                <div className="surface-card rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-l-4 border-l-[#e95420]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#e95420]/15 border border-[#e95420]/30 flex items-center justify-center text-[#e95420] shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white font-['Ubuntu'] flex items-center gap-2">
                        <span>Community Demographic Exposure</span>
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-white/[0.06] text-[#aea79f]">
                          Area of Interest
                        </span>
                      </div>
                      <p className="text-xs text-[#aea79f] mt-0.5">
                        Global view aggregates all planetary detections. Select a regional Area of Interest (AOI) from the top bar dropdown or zoom into a regional corridor to view localized NASA SEDAC population and workforce exposure data.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#e95420] font-medium shrink-0">
                    <Info className="w-4 h-4" />
                    <span>Select AOI above</span>
                  </div>
                </div>
              </section>
            ) : (
              <section id="demographics" className="scroll-mt-20">
                <div className="surface-card rounded-xl overflow-hidden border border-white/[0.08] shadow-md">
                  <div className="flex items-center justify-between px-5 py-3.5 bg-[#19191d] border-b border-white/[0.08]">
                    <span className="text-sm font-bold text-white uppercase tracking-wider font-['Ubuntu']">
                      Community &amp; Downwind Exposure
                    </span>
                    <button
                      onClick={() => setIsCommunityCollapsed((prev) => !prev)}
                      className="p-1.5 rounded-lg bg-[#232328] hover:bg-[#2c2c32] text-[#dfdbd2] transition-colors flex items-center gap-1.5 text-xs font-semibold border border-white/[0.08]"
                      aria-label="Toggle Community Panel"
                    >
                      <span>{isCommunityCollapsed ? 'Expand' : 'Collapse'}</span>
                      {isCommunityCollapsed ? <ChevronDown className="w-4 h-4 text-[#e95420]" /> : <ChevronUp className="w-4 h-4 text-[#e95420]" />}
                    </button>
                  </div>
                  {!isCommunityCollapsed && (
                    <DemographicCard
                      region={selectedRegion}
                      windSpeedKmh={windData.speedKmh}
                      windDirectionDeg={windData.directionDeg}
                      activeHotspotsCount={filteredHotspots.length}
                    />
                  )}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      <footer className="border-t border-white/[0.08] bg-[#141416]/95 backdrop-blur-md py-6 px-4 sm:px-6 lg:px-8 text-xs text-[#aea79f]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">FireLookout</span> — NASA Space Apps Challenge
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span>NASA Earthdata FIRMS API (MODIS &amp; VIIRS NRT)</span>
            <span>NASA SEDAC (GPWv4)</span>
            <span>Open-Meteo Meteorological API (NOAA GFS &amp; ECMWF)</span>
          </div>
        </div>
      </footer>

      <HarmonizationModal isOpen={isScienceModalOpen} onClose={() => setIsScienceModalOpen(false)} />
      {showTour && <Tour onClose={() => setShowTour(false)} isWorld={isWorld} />}
      {showDataSources && <DataSources onClose={() => setShowDataSources(false)} />}
    </div>
  );
};

export default App;
