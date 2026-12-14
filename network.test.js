import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect } from './api/network.js';

test('calculates throughput from actual block interval', async () => {
  const fetcher = async (_url, options) => {
    const request = JSON.parse(options.body);
    let result;
    if (request.method === 'eth_chainId') result = '0x107d';
    if (request.method === 'eth_blockNumber') result = '0x2';
    if (request.method === 'eth_getBlockByNumber') { const n = parseInt(request.params[0], 16); result = { number: request.params[0], timestamp: `0x${(100 + n * 5).toString(16)}`, transactions: Array(n).fill('0x1') }; }
    return { ok: true, json: async () => ({ result }) };
  };
  const result = await collect(fetcher);
  assert.equal(result.height, 2);
  assert.equal(result.throughput, 0.3);
  assert.deepEqual(result.points.map(p => p.number), [0, 1, 2]);
});

test('rejects a different chain', async () => {
  const fetcher = async (_url, options) => ({ ok: true, json: async () => ({ result: JSON.parse(options.body).method === 'eth_chainId' ? '0x1' : '0x2' }) });
  await assert.rejects(collect(fetcher), /Unexpected chain ID/);
});
