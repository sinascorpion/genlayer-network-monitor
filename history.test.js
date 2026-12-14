import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './api/history.js';
test('availability counts failed samples and reports missing coverage separately', () => {
  const now=Date.parse('2026-12-14T12:00:00Z');
  const r=summarize({samples:[{at:'2026-12-14T11:00:00Z',ok:true},{at:'2026-12-14T11:15:00Z',ok:false},{at:'2026-12-13T10:00:00Z',ok:true}]},now);
  assert.equal(r.availability,50); assert.equal(r.samples,2); assert.equal(r.coverage,2/96*100);
});
test('no observations are unknown, not 100 percent uptime', () => { const r=summarize({samples:[]}); assert.equal(r.availability,null); assert.equal(r.coverage,0); });
