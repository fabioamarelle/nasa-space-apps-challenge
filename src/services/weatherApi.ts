export interface LiveWindData {
  speedKmh: number;
  directionDeg: number;
  isLive: boolean;
}

export async function fetchLiveWind(lat: number, lon: number): Promise<LiveWindData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=wind_speed_10m,wind_direction_10m`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather fetch failed: ${res.statusText}`);
    const data = await res.json();
    return {
      speedKmh: Math.round(data.current.wind_speed_10m ?? 24),
      directionDeg: Math.round(data.current.wind_direction_10m ?? 215),
      isLive: true,
    };
  } catch {
    return {
      speedKmh: 24,
      directionDeg: 215,
      isLive: false,
    };
  }
}
