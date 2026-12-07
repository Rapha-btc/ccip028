// The Jing stack the ccd016 vault binds (fork only, nothing broadcast): the
// LIVE markets-sbtc-stx-jing-v6-5 and swap-router-sbtc-stx-jing-v6-1 at their
// real principals and state. Vault and book deploy from the repo bytes,
// checked against tests/source-hashes.json.
import { readFileSync } from 'node:fs';
import { ROUTER_V6, ROUTER_V6_SHA, ROUTER_V6_LIVE, routerV6LiveAt, routerV6Note } from './_router-v6.mjs';
import { PINS, pinnedSource, sha256, fetchJson, lazerFeedTimes } from './_env.mjs';
export { routerV6LiveAt, routerV6Note, lazerFeedTimes };

export const DEP = 'SPV9K21TBFAK4KNRJXF5DFP8N7W46G4V9RCJDC22';
export const MKT = 'markets-sbtc-stx-jing-v6-5', ROUTER = ROUTER_V6;
export const MKT_ID = `${DEP}.${MKT}`, ROUTER_ID = `${DEP}.${ROUTER}`;
export const STX_HOLDER = 'SP2XXSW2KPPTY7KJDYS9RQ868D7JH58QSZKK8KXAV';
export const SBTC_HOLDER = 'SP2C7BCAP2NH3EYWCCVHJ6K0DMZBXDFKQ56KR7QN2';
// Deployed bytes (GET /v2/contracts/source/<id>), checked at run time.
export const LIVE_SHA = {
  [MKT]: '2e838afd3bac2e3de72f9e512912231c57c1c1f2120d41a6772ebbb4ed18b96f',
};
// The router is live on every fork the vault can run on: nothing to deploy.
export function routerDeploy(height) { routerV6LiveAt(height); return null; }
export const VAULT_FILE = 'contracts/extensions/ccd016-swap-vault-mia-v2.clar';
export const BOOK_FILE = 'contracts/extensions/ccd015-redemption-book-mia-stx.clar';
export const VAULT_SHA = PINS[VAULT_FILE];
export const BOOK_SHA = PINS[BOOK_FILE];

export function exactSources() {
  const vault = pinnedSource(VAULT_FILE), book = pinnedSource(BOOK_FILE);
  if (!vault.includes(`'${MKT_ID})`) || !vault.includes(`'${ROUTER_ID})`)) throw new Error(`vault does not bind live ${MKT} / ${ROUTER}`);
  return { vault, book, vaultSha: VAULT_SHA, bookSha: BOOK_SHA };
}

export async function liveJingHashes() {
  const out = { [ROUTER]: `live ${ROUTER_V6_SHA} (block ${ROUTER_V6_LIVE.height})` };
  for (const name of [MKT]) {
    const h = sha256((await fetchJson(`/v2/contracts/source/${DEP}/${name}?proof=0`)).source);
    if (h !== LIVE_SHA[name]) throw new Error(`${name} deployed sha ${h} != ${LIVE_SHA[name]}`);
    out[name] = h;
  }
  return out;
}
