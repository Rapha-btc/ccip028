// Shared environment for every simulation: the Stacks node, the pinned
// sources and signed Pyth Lazer updates. No checkout outside this repo is
// needed.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Cl, cvToJSON, hexToCV, serializeCV } from '@stacks/transactions';

// Any Stacks API (the stxer builder and the read helpers use it).
export const NODE = process.env.STACKS_API_URL || 'https://api.hiro.so';
process.env.STACKS_API_URL ||= NODE;

// The same pins as the Clarinet suites (tests/source-hashes.json).
export const PINS = JSON.parse(readFileSync(new URL('../tests/source-hashes.json', import.meta.url), 'utf8'));
export const sha256 = (text) => createHash('sha256').update(text).digest('hex');
// Read a pinned contract; throws when the file no longer matches its pin.
export function pinnedSource(file) {
  const source = readFileSync(file, 'utf8');
  const want = PINS[file];
  if (!want) throw new Error(`${file} is not pinned in tests/source-hashes.json`);
  if (sha256(source) !== want) throw new Error(`${file} sha256 ${sha256(source)} != pinned ${want} (tests/source-hashes.json)`);
  return source;
}

export async function fetchJson(path, options) {
  const url = path.startsWith('http') ? path : `${NODE}${path}`;
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(url, options);
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && attempt < 6) { await new Promise((ok) => setTimeout(ok, 2000 * (attempt + 1))); continue; }
    throw new Error(`HTTP ${r.status}: ${url}: ${(await r.text()).slice(0, 200)}`);
  }
}

// ---- Pyth Lazer (BTC/USD = feed 1, STX/USD = feed 45) ----

// A signed update: with PYTH_API_KEY from Pyth directly, otherwise from the
// faktory-dao backend route the jingswap front end uses (its public key is
// shipped in the jingswap.com bundle; FAKTORY_API_KEY overrides it).
export async function fetchLazerUpdateAny(ids = [1, 45]) {
  if (process.env.PYTH_API_KEY) {
    const r = await fetch('https://pyth-lazer.dourolabs.app/v1/latest_price', { method: 'POST',
      headers: { Authorization: `Bearer ${process.env.PYTH_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ priceFeedIds: ids, properties: ['price', 'exponent', 'confidence', 'publisherCount', 'feedUpdateTimestamp'], formats: ['evm'], channel: 'fixed_rate@1000ms', jsonBinaryEncoding: 'hex' }) });
    if (!r.ok) throw new Error(`Lazer ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    const f = Object.fromEntries(j.parsed.priceFeeds.map((e) => [e.priceFeedId, e]));
    return { hex: j.evm.data.replace(/^0x/, ''), px: BigInt(f[ids[0]].price), py: BigInt(f[ids[1]].price), ts: Number(j.parsed.timestampUs) / 1e6, expo: f[ids[0]].exponent };
  }
  const key = process.env.FAKTORY_API_KEY || 'jc_e4d2e10396eef95215a7afd492f42d743a3325739d29200c2a28b256f778be01';
  const base = process.env.FAKTORY_API_URL || 'https://faktory-dao-backend.vercel.app';
  const r = await fetch(`${base}/api/auction/pyth-lazer-update?pair=sbtc-stx`, { headers: { 'x-api-key': key } });
  if (!r.ok) throw new Error(`backend lazer ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = (await r.json()).data;
  return { hex: d.hex.replace(/^0x/, ''), px: BigInt(d.priceX), py: BigInt(d.priceY), ts: Number(d.timestampUs) / 1e6, expo: d.exponent, timestampUs: d.timestampUs };
}

// Feed-update times of an EVM-format update (4 magic + 65 signature + 2 length
// + payload), decoded by the on-chain pyth-lazer-decoder-v1 that the market
// uses. `at` is the older feed in whole seconds: what the market judges
// freshness on. (Same as jing-contracts-v3 simulations/_lazer.js.)
export async function lazerFeedTimes(hex, ids = [1, 45]) {
  const buf = Buffer.from(hex.replace(/^0x/, ''), 'hex');
  const payload = buf.subarray(71, 71 + buf.readUInt16BE(69));
  const j = await fetchJson('/v2/contracts/call-read/SPMV5HDZ4EMB8XY7HAYT3XW0DF7DZ4E8XEG2J1T8/pyth-lazer-decoder-v1/decode-lazer-payload', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sender: 'SPMV5HDZ4EMB8XY7HAYT3XW0DF7DZ4E8XEG2J1T8', arguments: [`0x${serializeCV(Cl.buffer(payload))}`] }),
  });
  if (!j.okay) throw new Error(`decode-lazer-payload: ${JSON.stringify(j).slice(0, 200)}`);
  const v = cvToJSON(hexToCV(j.result)).value.value;
  const feeds = v['price-feeds'].value.map((f) => f.value);
  const at = (id) => {
    const t = feeds.find((f) => Number(f['feed-id'].value) === id)?.['feed-update-timestamp']?.value?.value;
    if (!t) throw new Error(`feed ${id}: no feed-update-timestamp`);
    return Number(t) / 1e6;
  };
  const x = at(ids[0]), y = at(ids[1]);
  return { x, y, at: Math.floor(Math.min(x, y)), envelope: Number(v.timestamp.value) / 1e6 };
}
