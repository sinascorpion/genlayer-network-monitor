import { createClient } from 'genlayer-js';
import { testnetClarke } from 'genlayer-js/chains';
import { createPublicClient, http, parseAbi } from 'viem';
import { readFile, writeFile } from 'node:fs/promises';
const path = 'monitor-data/identities.json';
let previous = {};
try { previous = JSON.parse(await readFile(path, 'utf8')).identities || {}; } catch (e) { if (e.code !== 'ENOENT') throw e; }
const staking = createClient({ chain: testnetClarke });
const publicClient = createPublicClient({chain:testnetClarke, transport:http('https://rpc.testnet-chain.genlayer.com', { retryCount: 2 })});
const abi = parseAbi(['function getIdentity() view returns ((string moniker,string logoUri,string website,string description,string email,string twitter,string telegram,string github,bytes extraCid))']);
const addresses = await staking.getJoinedValidators();
const identities = {};
for (const address of addresses) {
  try { const result = await publicClient.readContract({address, abi, functionName:'getIdentity'}); identities[address.toLowerCase()] = { moniker: result.moniker, logoUri: result.logoUri, updatedAt:new Date().toISOString() }; }
  catch { if (previous[address.toLowerCase()]) identities[address.toLowerCase()] = previous[address.toLowerCase()]; }
  await new Promise(resolve => setTimeout(resolve,250));
}
await writeFile(path, JSON.stringify({network:'clarke', identities})+'\n');
console.log(`Fetched or retained ${Object.keys(identities).length}/${addresses.length} identities.`);
