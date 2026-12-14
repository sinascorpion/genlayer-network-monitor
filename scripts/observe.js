import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { collect } from '../api/network.js';

const path = process.argv[2] || 'monitor-data/history.json';
let history = [];
try { const data = JSON.parse(await readFile(path, 'utf8')); if (!Array.isArray(data.samples)) throw new Error('Invalid history format'); history = data.samples; }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const at = new Date().toISOString();
let sample;
try { const result = await collect(); sample = { at, ok: true, height: result.height, latencyMs: result.latencyMs, throughput: result.throughput, blockAgeSec: Math.max(0, Math.round(Date.now()/1000-result.latestBlockTime)) }; }
catch { sample = { at, ok: false }; }
history.push(sample);
const cutoff = Date.now() - 90 * 86400000;
history = history.filter(point => Number.isFinite(Date.parse(point.at)) && Date.parse(point.at) >= cutoff).sort((a,b) => Date.parse(a.at)-Date.parse(b.at));
await mkdir(path.slice(0, Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))) || '.', { recursive: true });
await writeFile(path, JSON.stringify({ version: 1, intervalMinutes: 15, retentionDays: 90, samples: history }) + '\n');
console.log(`Saved ${sample.ok ? 'successful' : 'failed'} observation; ${history.length} retained.`);
