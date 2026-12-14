const RPC = 'https://rpc.testnet-chain.genlayer.com';

export async function collect(fetcher = fetch) {
  let id = 0;
  async function rpc(method, params = []) {
    const response = await fetcher(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }), signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`RPC HTTP ${response.status}`);
    const data = await response.json();
    if (data.error || data.result == null) throw new Error(data.error?.message || 'Empty RPC response');
    return data.result;
  }
  const start = Date.now();
  const [chain, head] = await Promise.all([rpc('eth_chainId'), rpc('eth_blockNumber')]);
  if (parseInt(chain, 16) !== 4221) throw new Error('Unexpected chain ID');
  const height = parseInt(head, 16);
  const heights = Array.from({ length: Math.min(20, height + 1) }, (_, i) => height - i);
  const blocks = await Promise.all(heights.map(n => rpc('eth_getBlockByNumber', [`0x${n.toString(16)}`, false])));
  const points = blocks.map(b => ({ number: parseInt(b.number, 16), time: parseInt(b.timestamp, 16), transactions: b.transactions.length })).reverse();
  const elapsed = points.at(-1).time - points[0].time;
  return { updatedAt: new Date().toISOString(), chainId: 4221, height, latencyMs: Date.now() - start, latestBlockTime: points.at(-1).time, throughput: elapsed > 0 ? points.slice(1).reduce((sum, p) => sum + p.transactions, 0) / elapsed : null, points };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try { res.status(200).json(await collect()); }
  catch { res.status(503).json({ error: 'Chain data unavailable. Try again shortly.' }); }
}
