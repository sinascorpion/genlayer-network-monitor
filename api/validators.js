import { createClient } from 'genlayer-js';
import { testnetClarke } from 'genlayer-js/chains';

const identityUrl = process.env.OBSERVATION_DATA_URL ? `${process.env.OBSERVATION_DATA_URL.replace(/\/$/, '')}/identities.json` : '';
export async function collectValidators(client = createClient({ chain: testnetClarke }), fetcher = fetch) {
  const [active, joined, quarantined, banned] = await Promise.all([client.getActiveValidators(), client.getJoinedValidators(), client.getQuarantinedValidators(), client.getBannedValidators()]);
  let identities = {};
  try { const response = await fetcher(`${identityUrl}?v=${Math.floor(Date.now() / 60000)}`, {signal: AbortSignal.timeout(6000)}); if (response.ok) { const data = await response.json(); if (data.network === 'clarke') identities = data.identities || {}; } } catch { /* Status remains available when identity cache is unavailable. */ }
  const key = value => value.toLowerCase();
  const activeSet = new Set(active.map(key));
  const quarantineSet = new Set(quarantined.map(key));
  const bannedMap = new Map(banned.map(value => [key(value.validator), value]));
  const addresses = [...new Map([...joined, ...active, ...quarantined, ...banned.map(value => value.validator)].map(address => [key(address), address])).values()];
  return { updatedAt: new Date().toISOString(), network:'clarke', active: active.length, joined: joined.length, quarantined: quarantined.length, banned: banned.length, validators: addresses.map(address => ({ address, moniker: typeof identities[key(address)]?.moniker === 'string' ? identities[key(address)].moniker : '', logoUri: typeof identities[key(address)]?.logoUri === 'string' ? identities[key(address)].logoUri : '', identityUpdatedAt: identities[key(address)]?.updatedAt || null, active: activeSet.has(key(address)), quarantined: quarantineSet.has(key(address)), ban: bannedMap.has(key(address)) ? { untilEpoch: String(bannedMap.get(key(address)).untilEpoch), permanent: bannedMap.get(key(address)).permanentlyBanned } : null })) };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try { res.status(200).json(await collectValidators()); }
  catch { res.status(503).json({ error: 'Validator data unavailable.' }); }
}



