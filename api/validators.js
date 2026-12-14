import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

export async function collectValidators(client = createClient({ chain: testnetBradbury })) {
  const [active, joined, quarantined, banned] = await Promise.all([client.getActiveValidators(), client.getJoinedValidators(), client.getQuarantinedValidators(), client.getBannedValidators()]);
  const key = value => value.toLowerCase();
  const activeSet = new Set(active.map(key));
  const quarantineSet = new Set(quarantined.map(key));
  const bannedMap = new Map(banned.map(value => [key(value.validator), value]));
  const addresses = [...new Map([...joined, ...active, ...quarantined, ...banned.map(value => value.validator)].map(address => [key(address), address])).values()];
  return { updatedAt: new Date().toISOString(), active: active.length, joined: joined.length, quarantined: quarantined.length, banned: banned.length, validators: addresses.map(address => ({ address, active: activeSet.has(key(address)), quarantined: quarantineSet.has(key(address)), ban: bannedMap.has(key(address)) ? { untilEpoch: String(bannedMap.get(key(address)).untilEpoch), permanent: bannedMap.get(key(address)).permanentlyBanned } : null })) };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try { res.status(200).json(await collectValidators()); }
  catch { res.status(503).json({ error: 'Validator data unavailable.' }); }
}
