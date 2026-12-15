// Delivery figures for the transparency section of /sponsor, read from Trahom Core. Served at
// /api/delivery-stats, which vercel.json rewrites to /api/orphans?a=stats (12-function limit on Hobby). The site never shows a
// figure that does not come from Core: when TRAHOM_CORE_STATS_URL is not set, or Core does not answer,
// this returns { stats: null } and the page shows the section without figures.
//
// Expected answer from Core (GET, JSON):
//   { "active_sponsorships": 123, "confirmed_deliveries": 4567, "updated_at": "2026-12-10T08:00:00Z" }
// Any field may be missing; only whole, non-negative numbers are shown.
const STATS_URL = process.env.TRAHOM_CORE_STATS_URL ?? '';

const count = (value: unknown) => (Number.isInteger(value) && (value as number) >= 0 ? (value as number) : null);

export async function deliveryStatsHandler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'method-not-allowed' });
    return;
  }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  if (!/^https:\/\//.test(STATS_URL)) {
    res.status(200).json({ stats: null });
    return;
  }
  try {
    const response = await fetch(STATS_URL, { signal: AbortSignal.timeout(4_000) });
    if (!response.ok) {
      res.status(200).json({ stats: null });
      return;
    }
    const data = await response.json();
    const stats = {
      active_sponsorships: count(data?.active_sponsorships),
      confirmed_deliveries: count(data?.confirmed_deliveries),
      updated_at: typeof data?.updated_at === 'string' && !Number.isNaN(Date.parse(data.updated_at)) ? data.updated_at : null
    };
    res.status(200).json({ stats: stats.active_sponsorships === null && stats.confirmed_deliveries === null ? null : stats });
  } catch (error) {
    console.error('Delivery stats failed', error);
    res.status(200).json({ stats: null });
  }
}
