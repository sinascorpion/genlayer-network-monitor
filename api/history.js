const source = 'https://raw.githubusercontent.com/sinascorpion/genlayer-network-monitor/refs/heads/monitor-data/history.json';
export function summarize(data, now = Date.now(), days = 1) {
  if (!Array.isArray(data.samples)) throw new Error('Invalid history');
  const start = now - days * 24 * 3600000;
  const points = data.samples.filter(p => Number.isFinite(Date.parse(p.at)) && Date.parse(p.at) >= start && Date.parse(p.at) <= now && typeof p.ok === 'boolean');
  const successes = points.filter(p => p.ok).length;
  const slots = new Set(points.map(p => Math.floor(Date.parse(p.at) / (15 * 60000))));
  return { samples: points.length, successful: successes, availability: points.length ? successes / points.length * 100 : null, coverage: Math.min(100, slots.size / (96 * days) * 100), points: points.filter((_, i) => i % Math.max(1, Math.ceil(points.length / 192)) === 0) };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
  try { const response = await fetch(source, { signal: AbortSignal.timeout(8000), cache: 'no-store' }); if (!response.ok) throw new Error('History unavailable'); const data = await response.json(); const days = [1, 7, 30, 90].includes(Number(req.query?.days)) ? Number(req.query.days) : 1; res.status(200).json({ ...summarize(data, Date.now(), days), days, retentionDays: data.retentionDays, lastObservedAt: data.samples.at(-1)?.at ?? null }); }
  catch { res.status(503).json({ error: 'History unavailable' }); }
}
