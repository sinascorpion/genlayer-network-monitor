import { createClient } from 'genlayer-js';
import { testnetClarke } from 'genlayer-js/chains';
import { collectValidators } from './validators.js';

export const validAddress = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value);
export async function collectValidator(address, client = createClient({ chain: testnetClarke }), getSet = collectValidators) {
  if (!validAddress(address)) throw new TypeError('Invalid validator address');
  const [set, detail] = await Promise.all([getSet(client), client.getValidatorInfo(address).catch(() => null)]);
  const validator = set.validators.find(item => item.address.toLowerCase() === address.toLowerCase());
  if (!validator) return null;
  let info = null;
  if (detail) info = { moniker: detail.identity?.moniker || validator.moniker, logoUri: detail.identity?.logoUri || validator.logoUri || '', owner: detail.owner, operator: detail.operator, selfStake: detail.vStake, delegatedStake: detail.dStake, currentEpoch: String(detail.currentEpoch), belowMin: detail.belowMin };
  return { ...validator, info, updatedAt: set.updatedAt, network: 'clarke' };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const address = req.query?.address;
  if (!validAddress(address)) return res.status(400).json({error:'Invalid validator address'});
  try { const result = await collectValidator(address); return result ? res.status(200).json(result) : res.status(404).json({error:'Validator not found'}); }
  catch { return res.status(503).json({error:'Validator data unavailable'}); }
}
