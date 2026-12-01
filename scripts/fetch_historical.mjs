import { writeFileSync, existsSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';

const MAP_KEY = '2101a6fad81866a4346061d17d8e711d';
const FIRMS_BASE = 'https://firms.modaps.eosdis.nasa.gov/api/area/csv';

const REGIONS = [
  { id: 'pantanal',   bbox: '-60.5,-22.0,-54.0,-15.0', harmonizationFactor: 4.15 },
  { id: 'australia',  bbox: '145.0,-38.0,152.0,-31.0',  harmonizationFactor: 4.40 },
  { id: 'congo',      bbox: '16.5,-11.5,25.5,-3.5',     harmonizationFactor: 3.90 },
  { id: 'california', bbox: '-124.5,32.5,-114.1,42.0',  harmonizationFactor: 4.25 },
];

const PEAK_DAY = 15;
const MODIS_START_YEAR = 2001;
const VIIRS_START_YEAR = 2012;
const END_YEAR = 2024;

const outPath = fileURLToPath(new URL('../src/data/historical_monthly.json', import.meta.url));

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function buildUrl(source, bbox, startDate) {
  return `${FIRMS_BASE}/${MAP_KEY}/${source}/${bbox}/5/${startDate}`;
}

function parseCount(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length <= 1) return 0;
  return lines.length - 1;
}

function padMonth(m) {
  return String(m).padStart(2, '0');
}

function getStartDate(year, month) {
  return `${year}-${padMonth(month)}-${String(PEAK_DAY).padStart(2, '0')}`;
}

async function fetchCount(source, bbox, startDate) {
  const url = buildUrl(source, bbox, startDate);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) {
        if (res.status === 429) {
          await sleep(2000);
          continue;
        }
        return null;
      }
      const text = await res.text();
      if (text.includes('Invalid') || text.includes('Error') || text.includes('error')) {
        return null;
      }
      return parseCount(text);
    } catch (err) {
      if (attempt === 2) return null;
      await sleep(1000);
    }
  }
  return null;
}

let output = {
  pantanal: [],
  australia: [],
  congo: [],
  california: []
};

if (existsSync(outPath)) {
  try {
    const existing = JSON.parse(readFileSync(outPath, 'utf-8'));
    output = { ...output, ...existing };
  } catch {}
}

function saveOutput() {
  writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf-8');
}

async function fetchMonthRecord(region, year, month) {
  const startDate = getStartDate(year, month);
  const modisPromise = fetchCount('MODIS_SP', region.bbox, startDate);
  const viirsPromise = year >= VIIRS_START_YEAR
    ? fetchCount('VIIRS_SNPP_SP', region.bbox, startDate)
    : Promise.resolve(null);

  const [modisCount, viirsCount] = await Promise.all([modisPromise, viirsPromise]);

  let harmonizedCount = null;
  const K = region.harmonizationFactor;
  if (modisCount !== null) {
    if (viirsCount !== null) {
      harmonizedCount = Math.round(0.82 * viirsCount + 0.18 * (modisCount * K));
    } else {
      harmonizedCount = Math.round(modisCount * K);
    }
  } else if (viirsCount !== null) {
    harmonizedCount = Math.round(viirsCount);
  }

  return {
    year,
    month,
    monthLabel: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month - 1],
    modisCount,
    viirsCount,
    harmonizedCount,
    anomalyPct: null,
  };
}

async function fetchRegion(region) {
  console.log(`\n=== Processing ${region.id} ===`);
  const existingMap = new Map();
  (output[region.id] || []).forEach((r) => {
    existingMap.set(`${r.year}-${r.month}`, r);
  });

  const records = [];

  for (let year = MODIS_START_YEAR; year <= END_YEAR; year++) {
    // Process 4 months at a time concurrently
    for (let mChunk = 1; mChunk <= 12; mChunk += 4) {
      const monthBatch = [mChunk, mChunk + 1, mChunk + 2, mChunk + 3];
      const promises = monthBatch.map(async (month) => {
        const key = `${year}-${month}`;
        const existingRecord = existingMap.get(key);
        if (existingRecord && existingRecord.harmonizedCount !== null && (year < VIIRS_START_YEAR || existingRecord.viirsCount !== null)) {
          return existingRecord;
        }
        return await fetchMonthRecord(region, year, month);
      });

      const batchResults = await Promise.all(promises);
      records.push(...batchResults);
      await sleep(150); // courteous pacing between 4-month batches
    }

    console.log(`  ${region.id} ${year} done (${records.length} records)`);
    output[region.id] = records;
    saveOutput();
  }

  // Compute anomaly % relative to per-month median across all years
  for (let month = 1; month <= 12; month++) {
    const monthRecords = records.filter((r) => r.month === month && r.harmonizedCount !== null);
    const values = monthRecords.map((r) => r.harmonizedCount).sort((a, b) => a - b);
    if (values.length === 0) continue;
    const mid = Math.floor(values.length / 2);
    const median = values.length % 2 === 0
      ? (values[mid - 1] + values[mid]) / 2
      : values[mid];

    for (const r of monthRecords) {
      r.anomalyPct = median > 0
        ? Math.round(((r.harmonizedCount - median) / median) * 100)
        : 0;
    }
  }

  output[region.id] = records;
  saveOutput();
  console.log(`Completed ${region.id}: ${records.length} records.`);
  return records;
}

async function main() {
  for (const region of REGIONS) {
    await fetchRegion(region);
  }
  console.log(`\nAll historical data successfully compiled to: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
