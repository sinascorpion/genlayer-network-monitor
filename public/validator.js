import { createAvatar } from './logo.js';
const $ = id => document.getElementById(id);
const address = new URLSearchParams(location.search).get('address');
const valid = /^0x[0-9a-f]{40}$/i.test(address || '');
function fail(message) { $('error').hidden = false; $('error').textContent = message; $('status').textContent = 'Unavailable'; $('status').className = 'status error'; }
function displayStake(value) { if (!value) return '—'; const match = /^([0-9]+)(?:\.([0-9]+))?\s*(.*)$/.exec(value); if (!match) return value; const whole = BigInt(match[1]).toLocaleString(); const fraction = (match[2] || '').slice(0, 2).replace(/0+$/, ''); return `${whole}${fraction ? '.' + fraction : ''} ${match[3]}`.trim(); }
async function loadValidator() {
 if (!valid) { fail('Invalid validator address. Return to the validator list and choose a validator.'); return; }
 try {
  const response = await fetch(`/api/validator?address=${encodeURIComponent(address)}`, {cache:'no-store'});
  if (response.status === 404) { fail('Validator not found in the Clarke registry.'); return; }
  if (!response.ok) throw new Error();
  const v=await response.json(); $('error').hidden=true; $('name').textContent=v.info?.moniker || v.moniker || 'Validator'; $('validator-avatar').replaceChildren(createAvatar(v.info?.logoUri || v.logoUri, v.info?.moniker || v.moniker || v.address, true)); $('address').textContent=v.address; $('wallet').textContent=v.address;
  $('explorer').href=`https://scan.testnet-chain.genlayer.com/address/${encodeURIComponent(v.address)}`; $('explorer').hidden=false;
  const labels=[v.active?'Active':'Not active',v.quarantined?'Quarantined':'',v.ban?(v.ban.permanent?'Permanently banned':`Banned until epoch ${v.ban.untilEpoch}`):''].filter(Boolean);
  $('validator-status').textContent=v.active?'Active':'Not active'; $('status-detail').textContent=labels.join(' · '); $('status').textContent=labels.join(' · '); $('status').className=v.active&&!v.ban&&!v.quarantined?'status live':'status';
  $('self-stake').textContent=displayStake(v.info?.selfStake); $('delegated-stake').textContent=displayStake(v.info?.delegatedStake); $('epoch').textContent=v.info?.currentEpoch || '—'; $('owner').textContent=v.info?.owner || 'Unavailable'; $('operator').textContent=v.info?.operator || 'Unavailable'; $('status-updated').textContent=new Date(v.updatedAt).toLocaleString();
  $('details-note').textContent=v.info?'Live status and stake details come from the Clarke staking contract.':'Status is available; stake and identity details could not be loaded.';
 } catch { fail('Validator data is temporarily unavailable.'); }
}
async function loadNetwork() { try { const r=await fetch('/api/network',{cache:'no-store'}); if(!r.ok) throw new Error(); const d=await r.json(); $('height').textContent=d.height.toLocaleString(); $('tps').textContent=d.throughput == null?'—':d.throughput.toFixed(2); $('latency').textContent=`${d.latencyMs} ms`; $('network-updated').textContent=`Updated ${new Date(d.updatedAt).toLocaleTimeString()}`; } catch { $('network-updated').textContent='Network data unavailable'; } }
async function loadHistory() { try { const r=await fetch(`/api/history?days=${$('history-range').value}`,{cache:'no-store'}); if(!r.ok)throw new Error();const d=await r.json();$('availability').textContent=d.availability==null?'—':`${d.availability.toFixed(1)}%`;$('coverage').textContent=`${d.coverage.toFixed(1)}%`;$('sample-count').textContent=`${d.successful} / ${d.samples}`;$('history-status').textContent=d.lastObservedAt?`Last observation: ${new Date(d.lastObservedAt).toLocaleString()}`:'No observations yet.';const points=d.points.filter(p=>p.ok&&Number.isFinite(p.throughput)),max=Math.max(.01,...points.map(p=>p.throughput));$('history-chart').replaceChildren(...points.map(p=>{const col=document.createElement('div'),bar=document.createElement('div');col.className='column';col.title=`${new Date(p.at).toLocaleString()} · ${p.throughput.toFixed(3)} TPS · ${p.latencyMs} ms`;bar.className='bar';bar.style.height=`${Math.max(3,p.throughput/max*100)}%`;col.append(bar);return col;})); }catch{$('history-status').textContent='History is unavailable.';} }
$('history-range').addEventListener('change',loadHistory); loadValidator(); loadNetwork(); loadHistory(); setInterval(loadValidator,60000); setInterval(loadNetwork,15000); setInterval(loadHistory,60000);
