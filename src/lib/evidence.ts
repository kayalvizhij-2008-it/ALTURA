/* Evidence readers for the Crisis Scanner.
   - Plain text files (.txt, .csv, .json, .md) are read in the browser.
   - Images and PDFs go to an optional OCR service if VITE_OCR_ENDPOINT is set.
   - Otherwise the staged simulation stays in use.
   No file is sent anywhere unless VITE_OCR_ENDPOINT is configured. */

export type FileReadResult = {
  name: string;
  mode: 'local-text' | 'ocr' | 'simulated' | 'failed';
  fields: {
    crisisType?: string;
    damagedEquipment?: string;
    lostResources?: string;
    affectedOps?: string;
    availableFunds?: string;
    incident?: string;
  };
  note: string;
};

const TEXT_EXT = /\.(txt|csv|json|md)$/i;
const OCR_ENDPOINT = (import.meta.env.VITE_OCR_ENDPOINT as string | undefined) || '';

const EQUIPMENT_WORDS = [
  'oven',
  'range',
  'stove',
  'refrigerator',
  'fridge',
  'freezer',
  'cold room',
  'fryer',
  'mixer',
  'grinder',
  'dishwasher',
  'pos terminal',
  'pos',
];

const OPS_WORDS = ['dine-in', 'dine in', 'takeaway', 'delivery', 'online orders', 'kitchen operations', 'catering'];

function parseMoney(text: string): string | undefined {
  const m = text.match(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]{3,})/i);
  if (!m) return undefined;
  const n = Number(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n) || n <= 0 || n > 500_000) return undefined;
  return String(n);
}

export function readTextEvidence(name: string, text: string): FileReadResult['fields'] {
  const lower = text.toLowerCase();
  const fields: FileReadResult['fields'] = {};

  const money = parseMoney(text);
  if (money) fields.availableFunds = money;

  const foundEquipment = EQUIPMENT_WORDS.filter((w) => lower.includes(w));
  if (foundEquipment.length) fields.damagedEquipment = foundEquipment.join(', ');

  const foundOps = OPS_WORDS.filter((w) => lower.includes(w));
  if (foundOps.length) fields.affectedOps = foundOps.join(', ');

  if (/flood|water enter|inundat/.test(lower)) fields.crisisType = 'Flood';
  else if (/fire|smoke/.test(lower)) fields.crisisType = 'Fire';
  else if (/cyclone|storm/.test(lower)) fields.crisisType = 'Cyclone';
  else if (/power|outage/.test(lower)) fields.crisisType = 'Power outage';

  if (/stock|inventory|produce|dairy|dry goods/.test(lower)) {
    const line = text
      .split(/\r?\n/)
      .find((l) => /stock|inventory|produce|dairy|dry goods/i.test(l));
    if (line) fields.lostResources = line.trim().slice(0, 180);
  }

  if (!Object.keys(fields).length) fields.incident = text.trim().slice(0, 280) || undefined;
  return fields;
}

export async function readEvidenceFile(file: File): Promise<FileReadResult> {
  if (TEXT_EXT.test(file.name) || file.type.startsWith('text/')) {
    try {
      const text = await file.text();
      const fields = readTextEvidence(file.name, text);
      const found = Object.keys(fields).length;
      return {
        name: file.name,
        mode: 'local-text',
        fields,
        note: found ? 'Read in the browser. Details filled from the file.' : 'Text file read. No known keywords found.',
      };
    } catch {
      return { name: file.name, mode: 'failed', fields: {}, note: 'Could not read this file.' };
    }
  }

  if (OCR_ENDPOINT) {
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch(OCR_ENDPOINT, { method: 'POST', body });
      if (!res.ok) throw new Error('OCR service error');
      const data = (await res.json()) as { fields?: FileReadResult['fields'] };
      return {
        name: file.name,
        mode: 'ocr',
        fields: data.fields ?? {},
        note: 'Read by the configured OCR service. Check every field.',
      };
    } catch {
      return {
        name: file.name,
        mode: 'failed',
        fields: {},
        note: 'OCR service did not answer. The staged simulation will use this file name.',
      };
    }
  }

  return {
    name: file.name,
    mode: 'simulated',
    fields: {},
    note: 'No OCR service is configured. The staged simulation will use this file name.',
  };
}

/* ---------------------- live weather (Open-Meteo) ---------------------- */

export const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  Chennai: { lat: 13.0827, lon: 80.2707 },
  Coimbatore: { lat: 11.0168, lon: 76.9558 },
  Madurai: { lat: 9.9252, lon: 78.1198 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Delhi: { lat: 28.6139, lon: 77.209 },
};

export type WeatherDay = { date: string; rainMm: number; chancePct: number };
export type WeatherInfo = { place: string; days: WeatherDay[]; heavy: boolean; source: string };

export async function fetchRainForecast(city: string): Promise<WeatherInfo> {
  const place = CITY_COORDS[city] ? city : 'Chennai';
  const { lat, lon } = CITY_COORDS[place];
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    '&daily=precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather request failed');
  const data = (await res.json()) as {
    daily?: { time?: string[]; precipitation_sum?: number[]; precipitation_probability_max?: number[] };
  };
  const days: WeatherDay[] = (data.daily?.time ?? []).map((date, i) => ({
    date,
    rainMm: Number(data.daily?.precipitation_sum?.[i] ?? 0),
    chancePct: Number(data.daily?.precipitation_probability_max?.[i] ?? 0),
  }));
  if (!days.length) throw new Error('Weather data was empty');
  const heavy = days.some((d) => d.rainMm >= 50 || d.chancePct >= 80);
  return { place, days, heavy, source: 'Open-Meteo' };
}
