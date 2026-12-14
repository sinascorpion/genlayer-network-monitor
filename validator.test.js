import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectValidator, validAddress } from './api/validator.js';
const addr='0x0000000000000000000000000000000000000001';
test('validates input and returns only a registered validator with live status',async()=>{
  assert.equal(validAddress('invalid'),false);
  const client={getValidatorInfo:async()=>({identity:{moniker:'Example'},owner:addr,operator:addr,vStake:'42 GEN',dStake:'1 GEN',currentEpoch:5n,belowMin:false})};
  const getSet=async()=>({updatedAt:'2026-12-14T00:00:00Z',validators:[{address:addr,active:true,quarantined:false,ban:null}]});
  const v=await collectValidator(addr,client,getSet);assert.equal(v.info.moniker,'Example');assert.equal(v.info.currentEpoch,'5');assert.equal(v.active,true);
  assert.equal(await collectValidator('0x0000000000000000000000000000000000000002',client,getSet),null);
  await assert.rejects(collectValidator('bad',client,getSet),TypeError);
});
test('retains status if validator details fail',async()=>{const v=await collectValidator(addr,{getValidatorInfo:async()=>{throw Error('offline')}},async()=>({validators:[{address:addr,active:false,ban:{untilEpoch:'8'}}]}));assert.equal(v.info,null);assert.equal(v.ban.untilEpoch,'8');});
