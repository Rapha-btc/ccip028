// The router the vault binds: swap-router-sbtc-stx-jing-v6-1, LIVE at
// SPV9K21... since block 9589964. Every fork uses the live contract; its
// deployed bytes are pinned below (code-equal to jing-contracts-v3
// contracts/sbtc-stx/swap-router-sbtc-stx-jing-v6-1.clar @ 8101ca0). A fork
// older than the publish block is refused: the vault cannot run there.
//
// Zest CLMM pool u3 (x = sBTC, y = wstx) exists on mainnet, but at the time
// of writing it holds no liquidity: a Zest slice fills 0 unless a scenario
// seeds the pool first.
import { NODE, fetchJson, sha256 } from './_env.mjs';

export const ROUTER_DEP = 'SPV9K21TBFAK4KNRJXF5DFP8N7W46G4V9RCJDC22';
export const ROUTER_V6 = 'swap-router-sbtc-stx-jing-v6-1';
export const ROUTER_V6_ID = `${ROUTER_DEP}.${ROUTER_V6}`;
export const ROUTER_V6_SHA = process.env.ROUTER_SHA || '9a047f84ecede795beca93453b65474963ee25bb76d05b6d2ce69b13b8ebdb5c';
export const ROUTER_V6_FILE = `${ROUTER_V6_ID} (deployed bytes)`;
export const ZEST_POOL = 'SP2NK9P261ZN3ZG2M1DS68PCJCRDFZVFMPYA6ZEST.clmm-pool-v1';
export const ZEST_POOL_ID = 3n;

const meta = await fetchJson(`/extended/v1/contract/${ROUTER_V6_ID}`);
if (sha256(meta.source_code) !== ROUTER_V6_SHA) throw new Error(`${ROUTER_V6_ID} deployed sha ${sha256(meta.source_code)} != pinned ${ROUTER_V6_SHA}`);
export const ROUTER_V6_LIVE = { height: meta.block_height, txid: meta.tx_id, sha256: ROUTER_V6_SHA };

export function routerV6Source() { return { source: meta.source_code, sha: ROUTER_V6_SHA }; }
// Forks run at or after the router's publish block; older ones are refused.
export function routerV6LiveAt(height) {
  if (height !== undefined && Number(height) < ROUTER_V6_LIVE.height)
    throw new Error(`fork height ${height} is before ${ROUTER_V6} (block ${ROUTER_V6_LIVE.height}, ${NODE})`);
  return true;
}
export function routerV6Note(height) {
  routerV6LiveAt(height);
  return `${ROUTER_V6_ID} LIVE (block ${ROUTER_V6_LIVE.height}, tx ${ROUTER_V6_LIVE.txid}, sha ${ROUTER_V6_SHA}); not redeployed`;
}
