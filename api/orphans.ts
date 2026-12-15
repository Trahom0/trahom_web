// Returns only the public part of the orphan profiles (code, short descriptions, photo).
// The source sheet is read on the server, so its address and its private columns
// (parents, siblings, age, health…) never reach the visitor's browser.
// Set ORPHANS_CSV_URL in Vercel → Settings → Environment Variables.
import { deliveryStatsHandler } from './_lib/delivery-stats.js';
const ORPHANS_CSV_URL = process.env.ORPHANS_CSV_URL;

type OrphanProfile = {
  code: string;
  descriptionEn: string;
  descriptionAr: string;
  descriptionTr: string;
  image: string;
};

const parseCsv = (text: string) => {
  const rows: string[][] = [];
  let current = '';
  let row: string[] = [];
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (char === '"') {
      if (inQuotes && text[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(current);
      current = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && text[index + 1] === '\n') {
        index += 1;
      }
      row.push(current);
      if (row.some((cell) => cell.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      current = '';
      continue;
    }

    current += char;
  }

  if (current.length || row.length) {
    row.push(current);
    if (row.some((cell) => cell.trim() !== '')) {
      rows.push(row);
    }
  }

  return rows;
};

// Codes the team marked as sponsored in the website admin (/admin). They are hidden from this page.
// The file holds codes only. If it cannot be read, the page still works and simply shows everyone.
const sponsoredCodes = async (): Promise<Set<string>> => {
  const fromEnv = process.env.BLOB_STORE_ID ?? '';
  const fromToken = (process.env.BLOB_READ_WRITE_TOKEN ?? '').split('_')[3] ?? '';
  const storeId = (fromEnv || fromToken).replace(/^store_/, '');
  if (!/^[A-Za-z0-9]+$/.test(storeId)) {
    return new Set();
  }
  try {
    const response = await fetch(`https://${storeId}.public.blob.vercel-storage.com/orphans/sponsored.json`, {
      signal: AbortSignal.timeout(4_000)
    });
    if (!response.ok) {
      return new Set();
    }
    const data = await response.json();
    return new Set(Array.isArray(data?.codes) ? data.codes.map((code: unknown) => String(code)) : []);
  } catch (error) {
    console.error('Sponsored list could not be read', error);
    return new Set();
  }
};

const normalize = (value: string) => value.trim().toLowerCase().replace(/[_\s]+/g, ' ');

// Returns null when the text is not the expected sheet (e.g. a Google sign-in page).
const buildProfiles = (text: string): OrphanProfile[] | null => {
  const rows = parseCsv(text);
  if (!rows.length) {
    return null;
  }

  const headers = rows[0].map(normalize);
  const find = (candidates: string[]) => headers.findIndex((header) => candidates.includes(header));

  const codeIndex = find(['code', 'id', 'orphan code']);
  const enIndex = find(['description en', 'discription en']);
  const arIndex = find(['description ar', 'discription ar']);
  const trIndex = find(['description tr', 'discription tr']);
  const fallbackIndex = enIndex < 0 && arIndex < 0 && trIndex < 0 ? find(['description', 'discription']) : -1;
  const imageIndex = find(['image', 'image url', 'link', 'photo']);

  if (codeIndex < 0) {
    return null;
  }

  const cell = (row: string[], index: number) => (index >= 0 ? (row[index] ?? '').trim() : '');
  const safeImage = (url: string) => (/^https:\/\//i.test(url) ? url : '');

  return rows
    .slice(1)
    .map((row) => {
      const fallback = cell(row, fallbackIndex);
      return {
        code: cell(row, codeIndex).slice(0, 40),
        descriptionEn: (cell(row, enIndex) || fallback).slice(0, 1000),
        descriptionAr: (cell(row, arIndex) || fallback).slice(0, 1000),
        descriptionTr: (cell(row, trIndex) || fallback).slice(0, 1000),
        image: safeImage(cell(row, imageIndex))
      };
    })
    .filter((profile) => profile.code && (profile.descriptionEn || profile.descriptionAr || profile.descriptionTr))
    // Keep only the first row for each code, so a repeated code in the sheet cannot show twice.
    .filter((profile, index, all) => all.findIndex((other) => other.code === profile.code) === index);
};

export default async function handler(req: any, res: any) {
  // /api/delivery-stats is rewritten here (vercel.json), to stay within the plan's 12 server functions.
  if (req.query?.a === 'stats') {
    await deliveryStatsHandler(req, res);
    return;
  }
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!ORPHANS_CSV_URL) {
    res.status(503).json({ error: 'Orphan profiles are not configured' });
    return;
  }

  try {
    const response = await fetch(ORPHANS_CSV_URL, { signal: AbortSignal.timeout(8_000) });
    if (!response.ok) {
      console.error('Orphan sheet fetch failed', response.status);
      res.status(502).json({ error: 'Unable to load profiles' });
      return;
    }

    const [built, sponsored] = await Promise.all([response.text().then(buildProfiles), sponsoredCodes()]);
    const profiles = built ? built.filter((profile) => !sponsored.has(profile.code)) : null;
    if (!profiles) {
      console.error('Orphan sheet did not contain the expected columns');
      res.status(502).json({ error: 'Unable to load profiles' });
      return;
    }
    // ?sample=6 returns a few children picked at random, for the sponsorship landing page: a small answer
    // that loads fast on phones instead of the whole list.
    // ?code=ABC123 returns that one child (a link from a child's card on the homepage opens its request).
    const wanted = String(req.query?.code ?? '').trim().toUpperCase().slice(0, 20);
    if (wanted) {
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
      res.status(200).json({ profiles: profiles.filter((profile) => profile.code.toUpperCase() === wanted), total: profiles.length });
      return;
    }
    const sample = Math.min(Math.max(Number.parseInt(String(req.query?.sample ?? ''), 10) || 0, 0), 12);
    const answer = sample
      ? [...profiles]
          .map((profile) => ({ profile, order: Math.random() }))
          .sort((a, b) => a.order - b.order)
          .slice(0, sample)
          .map(({ profile }) => profile)
      : profiles;
    // Cache on Vercel's edge for 1 minute: an orphan marked as sponsored disappears within about a minute.
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json({ profiles: answer, total: profiles.length });
  } catch (error) {
    console.error('Orphan profiles failed', error);
    res.status(500).json({ error: 'Unable to load profiles' });
  }
}
