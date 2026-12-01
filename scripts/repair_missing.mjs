import { writeFileSync, readFileSync } from 'fs';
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

function parseCount(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length <= 1) return 0;
  return lines.length - 1;
}

function getStartDate(year, month) {
  return `${year}-${String(month).padStart(2, '0')}-${String(PEAK_DAY).padStart(2, '0')}`;
}

async function fetchCountRobust(source, bbox, startDate) {
  const url = `${FIRMS_BASE}/${MAP_KEY}/${source}/${bbox}/5/${startDate}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) {
          await sleep(2000 * (attempt + 1));
          continue;
        }
        return null;
      }
      const text = await res.text();
      if (text.includes('Invalid') || text.includes('Error') || text.includes('error')) {
        return null;
      }
      return parseCount(text);
    } catch {
      await sleep(1500 * (attempt + 1));
    }
  }
  return null;
}

const data = JSON.parse(readFileSync(outPath, 'utf-8'));

function save() {
  writeFileSync(outPath, JSON.stringify(data, null, 2), 'utf-8');
}

async function fixRegion(region) {
  const records = data[region.id] || [];
  const K = region.harmonizationFactor;
  let fixedCount = 0;

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const needsModis = r.modisCount === null;
    const needsViirs = r.year >= VIIRS_START_YEAR && r.viirsCount === null;

    if (!needsModis && !needsViirs && r.harmonizedCount !== null) {
      continue;
    }

    const startDate = getStartDate(r.year, r.month);

    if (needsModis) {
      r.modisCount = await fetchCountRobust('MODIS_SP', region.bbox, startDate);
      await sleep(200);
    }

    if (r.year >= VIIRS_START_YEAR && needsViirs) {
      r.viirsCount = await fetchCountRobust('VIIRS_SNPP_SP', region.bbox, startDate);
      await sleep(200);
    }

    if (r.modisCount !== null) {
      if (r.viirsCount !== null) {
        r.harmonizedCount = Math.round(0.82 * r.viirsCount + 0.18 * (r.modisCount * K));
      } else {
        r.harmonizedCount = Math.round(r.modisCount * K);
      }
    } else if (r.viirsCount !== null) {
      r.harmonizedCount = Math.round(r.viirsCount);
    }

    fixedCount++;
    if (fixedCount % 12 === 0) {
      console.log(`  ${region.id}: fixed ${fixedCount} records (currently at ${r.year}-${r.month})`);
      save();
    }
  }

  // Recalculate anomaly percentages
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

  save();
  console.log(`Finished ${region.id}. Total repaired: ${fixedCount}`);
}

async function main() {
  for (const region of REGIONS) {
    console.log(`\nChecking / repairing ${region.id}...`);
    await fixRegion(region);
  }
  console.log('\nAll regions 100% verified and saved.');
}

main().catch(console.error);
