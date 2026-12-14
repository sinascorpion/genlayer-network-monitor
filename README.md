# GenLayer Network Monitor

A live Bradbury testnet dashboard. It reads chain ID 4221 and the most recent 20 blocks from the GenLayer Chain RPC, and reads active, joined, quarantined and banned validator sets from the staking contract using the official GenLayer SDK. Deploy on Vercel with this directory as the project root.

Throughput is the number of transactions in all but the first block, divided by the time between the first and last blocks. Latency measures parallel chain ID and head requests, not transaction finality. The joined registry is append-only; validator status sets can overlap. Block history is a rolling 20-block sample, not a persistent historical dataset.

Historical uptime is not implemented. RPC failure is not proof of network-wide downtime. Data can be unavailable independently for the chain and staking views. No private key or wallet connection is needed for these read-only measurements.

Run `npm ci` and `npm test` for deterministic collector tests. A Vercel-compatible development server is needed to serve the API locally. Sources: https://docs.genlayer.com/developers/networks and https://docs.genlayer.com/api-references/genlayer-js/staking
