import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectValidators } from './api/validators.js';
test('preserves overlapping validator statuses', async () => {
  const c={ getActiveValidators:async()=>['0xA'],getJoinedValidators:async()=>['0xa','0xb'],getQuarantinedValidators:async()=>['0xB'],getBannedValidators:async()=>[{validator:'0xb',untilEpoch:22n,permanentlyBanned:false}] };
  const r=await collectValidators(c, async()=>({ok:true,json:async()=>({network:'clarke',identities:{'0xa':{moniker:'Example Validator',updatedAt:'2026-12-14T00:00:00Z'}}})}));
  assert.equal(r.validators[0].moniker,'Example Validator');
  assert.equal(r.network,'clarke');
  assert.equal(r.validators.length,2);
  assert.equal(r.validators[1].quarantined,true);
  assert.deepEqual(r.validators[1].ban,{untilEpoch:'22',permanent:false});
});
