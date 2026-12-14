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
async function refreshValidators() {
  try {
    const response = await fetch('/api/validators', { cache: 'no-store' });
    if (!response.ok) throw new Error('unavailable');
    const data = await response.json();
    $('validator-summary').textContent = `${data.active} active · ${data.quarantined} quarantined · ${data.banned} banned · ${data.joined} joined`;
    $('validators').replaceChildren(...data.validators.map(v => { const row=document.createElement('li'); const a=document.createElement('a'); a.href=`https://scan.bradbury.genlayer.com/address/${v.address}`; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent=v.address; const badge=document.createElement('span'); badge.className='badge'; badge.textContent=[v.active ? 'Active' : 'Not active',v.quarantined ? 'Quarantined' : '',v.ban ? (v.ban.permanent ? 'Permanently banned' : `Banned until epoch ${v.ban.untilEpoch}`) : ''].filter(Boolean).join(' · '); row.append(a,badge); return row; }));
  } catch { $('validator-summary').textContent='Validator data unavailable'; }
}
refresh(); refreshValidators(); setInterval(refresh, 15000); setInterval(refreshValidators, 60000);
