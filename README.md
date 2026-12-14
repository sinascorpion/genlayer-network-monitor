# GenLayer Network Monitor

A live Clarke testnet dashboard. It reads chain ID 4221 and the latest 20 blocks from the GenLayer Chain RPC, and reads active, joined, quarantined and banned validator sets using the official GenLayer SDK and the Clarke deployment. Clarke and Bradbury share the same underlying chain, so chain-wide metrics and historical observations are shared; validator contract sets are deployment-specific. Search filters validator monikers, addresses and statuses.

Every 15 minutes a GitHub Actions workflow refreshes cached on-chain validator monikers and records an independent RPC observation on the `monitor-data` branch, retaining 90 days. The dashboard displays sampled RPC availability for 1, 7, 30 or 90 days (successful checks divided by recorded checks), sample count and coverage (observed 15-minute slots divided by the expected number of slots). Missing or delayed jobs are unknown, not failures, so this is not network-wide uptime or a continuous availability guarantee. The chart displays measured throughput from successful samples. Historical records begin when the monitor starts, not before. GitHub Actions schedules can be delayed or skipped.

Throughput is the number of transactions in all but the first of 20 blocks divided by elapsed block time. Latency measures parallel chain ID and head requests, not transaction finality. The joined validator registry is append-only; status sets can overlap. No private key or wallet connection is needed for monitoring.

Run `npm ci` and `npm test`. Deploy on Vercel with this directory as the project root. Sources: https://docs.genlayer.com/developers/networks and https://docs.genlayer.com/api-references/genlayer-js/staking
