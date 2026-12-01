import React, { useState } from 'react';
import { Joyride, STATUS } from 'react-joyride';

interface TourProps {
  onClose?: () => void;
  isWorld?: boolean;
}

export const Tour: React.FC<TourProps> = ({ onClose, isWorld = false }) => {
  const [run, setRun] = useState(true);

  const steps = [
    {
      target: '.filters-panel',
      content: 'Fine-tune NASA FIRMS active fire hotspots by observation date, satellite sensor (MODIS vs VIIRS), detection confidence, and fire radiative power (MW).',
      disableBeacon: true,
    },
    {
      target: '.analytics-panel',
      content: 'Real-time aggregated metrics show total detections, estimated cumulative FRP, and a breakdown of fires recorded each day.',
    },
    {
      target: '#spatial-explorer',
      content: 'Interactive Leaflet Map with live NASA satellite hotspots. Switch between Cluster View and Density Heatmap, or inspect the downwind atmospheric smoke dispersion cone.',
    },
    ...(!isWorld
      ? [
          {
            target: '#burning-activity-calendar',
            content: 'Harmonized Burning Activity Calendar (2001–2024): 24 years of NASA MODIS & VIIRS observations calibrated into standard Harmonized Hotspot Units (HHU) to identify historical anomalies and megafire benchmarks.',
          },
          {
            target: '#demographics',
            content: 'Downwind Community & Workforce Exposure model driven by NASA SEDAC Gridded Population data (GPWv4), highlighting vulnerable seniors, children, and outdoor labor.',
          },
        ]
      : []),
  ];

  const handleJoyrideCallback = (data: any) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setRun(false);
      if (onClose) onClose();
    }
  };

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      scrollToFirstStep
      onEvent={handleJoyrideCallback}
      locale={{
        last: 'End',
      }}
      options={{
        arrowColor: '#1e1e21',
        backgroundColor: '#141416',
        overlayColor: 'rgba(0, 0, 0, 0.75)',
        primaryColor: '#e95420',
        textColor: '#dfdbd2',
        zIndex: 10000,
      }}
    />
  );
};
