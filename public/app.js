import { createAvatar } from './logo.js';
const $ = id => document.getElementById(id);
async function refresh() {
  try {
    const response = await fetch('/api/network', { cache: 'no-store' });
    if (!response.ok) throw new Error('unavailable');
    const data = await response.json();
    $('status').textContent = '● Live'; $('status').className = 'status live';
    $('height').textContent = data.height.toLocaleString(); $('chain').textContent = data.chainId;
    $('tps').textContent = data.throughput == null ? '—' : data.throughput.toFixed(2);
    $('latency').textContent = `${data.latencyMs} ms`;
    $('block-age').textContent = `Latest block ${Math.max(0, Math.round(Date.now()/1000-data.latestBlockTime))}s ago`;
    $('updated').textContent = `Updated ${new Date(data.updatedAt).toLocaleTimeString()}`;
    const max = Math.max(1, ...data.points.map(p => p.transactions));
    $('chart').replaceChildren(...data.points.map(p => { const column = document.createElement('div'); column.className='column'; column.title=`Block ${p.number}: ${p.transactions} transactions`; const bar=document.createElement('div'); bar.className='bar'; bar.style.height=`${Math.max(3, p.transactions/max*100)}%`; column.append(bar); return column; }));
  } catch { $('status').textContent = '● Data unavailable'; $('status').className = 'status error'; $('updated').textContent = 'Last refresh failed'; }
}
let validatorData = [];
function renderValidators() {
  const query = $('validator-search').value.trim().toLowerCase();
  const visible = validatorData.filter(v => [v.moniker, v.address, v.active ? 'active' : 'not active', v.quarantined ? 'quarantined' : '', v.ban ? 'banned' : ''].join(' ').toLowerCase().includes(query));
  $('search-empty').hidden = visible.length > 0 || !query;
  $('validators').replaceChildren(...visible.map(v => { const row=document.createElement('li'); const a=document.createElement('a'); a.href=`/validator.html?address=${encodeURIComponent(v.address)}`; a.className='validator-link'; const label=document.createElement('span'); label.textContent=v.moniker ? `${v.moniker} · ${v.address}` : v.address; a.append(createAvatar(v.logoUri,v.moniker || v.address),label); const badge=document.createElement('span'); badge.className='badge'; badge.textContent=[v.active ? 'Active' : 'Not active',v.quarantined ? 'Quarantined' : '',v.ban ? (v.ban.permanent ? 'Permanently banned' : `Banned until epoch ${v.ban.untilEpoch}`) : ''].filter(Boolean).join(' · '); row.append(a,badge); return row; }));
}
$('validator-search').addEventListener('input', renderValidators);
async function refreshValidators() {
  try {
    const response = await fetch('/api/validators', { cache: 'no-store' });
    if (!response.ok) throw new Error('unavailable');
    const data = await response.json();
    $('validator-summary').textContent = `${data.active} active · ${data.quarantined} quarantined · ${data.banned} banned · ${data.joined} joined`;
    validatorData = data.validators; renderValidators();
  } catch { $('validator-summary').textContent='Validator data unavailable'; }
}
async function refreshHistory() {
  try {
    const response = await fetch(`/api/history?days=${$('history-range').value}`, {cache:'no-store'}); if (!response.ok) throw new Error();
    const data = await response.json();
    $('availability').textContent = data.availability == null ? '—' : `${data.availability.toFixed(1)}%`;
    $('coverage').textContent = `${data.coverage.toFixed(1)}%`;
    $('sample-count').textContent = `${data.successful} / ${data.samples}`;
    $('history-status').textContent = data.lastObservedAt ? `Last observation: ${new Date(data.lastObservedAt).toLocaleString()}` : 'No observations yet.';
    const points = data.points.filter(p => p.ok && Number.isFinite(p.throughput));
    const max = Math.max(0.01,...points.map(p => p.throughput));
    $('history-chart').replaceChildren(...points.map(p => {const col=document.createElement('div');col.className='column'; col.title=`${new Date(p.at).toLocaleString()} · ${p.throughput.toFixed(3)} TPS · ${p.latencyMs} ms`;const bar=document.createElement('div');bar.className='bar';bar.style.height=`${Math.max(3, p.throughput/max*100)}%`;col.append(bar);return col;}));
  } catch { $('history-status').textContent='History is unavailable.'; }
}
$('history-range').addEventListener('change', refreshHistory);
refresh(); refreshValidators(); refreshHistory(); setInterval(refresh, 15000); setInterval(refreshValidators, 60000); setInterval(refreshHistory, 60000);
