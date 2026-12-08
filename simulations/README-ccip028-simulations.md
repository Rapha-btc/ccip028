# CCIP-028 mainnet-fork simulations (stxer)

Every run forks the Stacks mainnet tip on [stxer](https://stxer.xyz), deploys the repository's
book, vault and proposal (checked against [`tests/source-hashes.json`](../tests/source-hashes.json):
book `8982d30e…`, vault `0a56ce1f…`, proposal `8826bc5d…`) and moves no real funds. The vault
runs against the LIVE Jing stack it binds: `markets-sbtc-stx-jing-v6-5` and
`swap-router-sbtc-stx-jing-v6-1` (deployed bytes pinned; nothing of Jing is redeployed).

```sh
npm ci
npm run sim                                   # all 21 runs, 2 at a time; logs in simulations/.logs/
node simulations/run.mjs zest sweep           # only the scripts whose name matches
```

Needs only network access: Hiro's public API (`STACKS_API_URL` overrides) and signed Pyth Lazer
updates from the public faktory-dao route (`PYTH_API_KEY` uses Pyth directly). Shared code:
`_env.mjs` (node, pins, Lazer), `_router-v6.mjs` (live router v6-1), `_ccip028-fork.mjs` (CCIP-028
executed through the real DAO), `_vault-live-v6-5.mjs` / `_jing-live-v6-5.mjs` (vault harnesses).

## Results (2026-12-07, current sources)

**1,566/1,566 checks** in 21 runs.

| Flow | Checks | Mainnet fork | Report |
| --- | --- | --- | --- |
| **CCIP-028 activation and full cycle**: 3 real approvers execute the proposal; 100k sats rest on Jing, the window elapses, reclaim, router-swap (221.59 STX), fuel the book, a 100k MIA offer crosses for 100 STX and burns from the real supply | 49/49 | [stxer](https://stxer.xyz/simulations/mainnet/f3480f21273472861986f22137fdc428) | [result.json](results/ccip028-activation/result.json) |
| CCIP-028 DAO recall of the vault's sBTC (bounty mw4761) | 40/40 | [stxer](https://stxer.xyz/simulations/mainnet/1f00ae1a73fd6cfbd8087b1b7159cdab) | [result.json](results/ccip028-recall-fix/result.json) |
| Book par check: 2,042.49 STX per 1M MIA from independent reads | 25/25 | [stxer](https://stxer.xyz/simulations/mainnet/7172ed2706319eb776a22254bf077103) | [stx-par-check.json](results/ccd015/stx-par-check.json) |
| Book coverage: offer lifecycle, par gates, crossing, burn, pause, DAO setters; 50-offer book, eviction, cheapest-first fill | 270/270 | [phase 1](https://stxer.xyz/simulations/mainnet/52117a876868c874d197aa312388bbf0), [phase 2](https://stxer.xyz/simulations/mainnet/80f9082cc90cadf4e8005fd1861fc926) | [stx-coverage.json](results/ccd015/stx-coverage.json) |
| Book and proposal negative paths (exact error codes, nothing moves) | 52/52 | [stxer](https://stxer.xyz/simulations/mainnet/6c0294e65224e26d93d1c86ffbba8757) | [ccd015-ccip028-negatives.json](results/coverage-negatives/ccd015-ccip028-negatives.json) |
| Book: changing a partly filled offer (bounty mw4761) | 30/30 | [stxer](https://stxer.xyz/simulations/mainnet/9750082474753626c7471cce22aa316f) | [result.json](results/ccd015-change-offer-partial/result.json) |
| Book: DAO recall of its STX to the mining treasury | 34/34 | [stxer](https://stxer.xyz/simulations/mainnet/5938b1a2f3488d153710c6e1639d6833) | [result.json](results/ccd015-dao-recall-stx/result.json) |
| Vault: when funding restarts the window (bounty mw4761 H2), 4 forks | 104/104 | [A](https://stxer.xyz/simulations/mainnet/0be4d4a2f37b82b74b5eba74f36d7596), [B](https://stxer.xyz/simulations/mainnet/22ce026a513024a03684fa59578f98b0), [C](https://stxer.xyz/simulations/mainnet/06ead5b7d4990a0e633d3152b898bceb), [D](https://stxer.xyz/simulations/mainnet/9d783eb771433778e9a03c07d4cff97d) | [result.json](results/ccd016-window-restart/result.json) |
| Vault: stale or high-rebate Lazer updates refused by router-swap | 28/28 | [stxer](https://stxer.xyz/simulations/mainnet/ecf34365ecd5b8c0bbc06143ef056c3b) | [result.json](results/ccd016-router-stale/result.json) |
| **Vault: DAO `sweep`** of sBTC and STX to the rewards treasury; refused for non-DAO callers; empty sweep | 41/41 | [stxer](https://stxer.xyz/simulations/mainnet/4d455cf3dc7acf819d2ad09a77cb6818) | [result.json](results/ccd016-sweep/result.json) |
| **Vault: Zest leg on router v6-1** (pool u3): empty pool behaviour, then a seeded bin fills the vault's Zest slice and a Zest + DLMM split | 32/32 | [stxer](https://stxer.xyz/simulations/mainnet/a0a8b6f8ac11b405416114079cfd667e) | [zest-leg.json](results/ccd016-v2/zest-leg.json) |
| Vault coverage (every entry point and guard) | 113/113 | [stxer](https://stxer.xyz/simulations/mainnet/50142e76f5fba189c78cbed3bab75bcd) | [coverage.json](results/ccd016-v2/coverage.json) |
| Vault happy path: three windows (sold out by a taker; reclaimed and router-swapped; rests again) | 55/55 | [stxer](https://stxer.xyz/simulations/mainnet/12e47d6645fd95bff0359b37c37f2bac) | [happy-path.json](results/ccd016-v2/happy-path.json) |
| Vault parked on a full book, DAO reclaim, readmit, reclaim and sale | 174/174 | [stxer](https://stxer.xyz/simulations/mainnet/abd3ffdfa0b6cc8e4b2adad785f5b2cb) | [parked.json](results/ccd016-v2/parked.json) |
| Vault clock without keys, DIA escape hatch, dust line | 96/96 | [stxer](https://stxer.xyz/simulations/mainnet/e4f0e93fb4afda5f083ded412651484d) | [clock-keyless.json](results/ccd016-v2/clock-keyless.json) |
| Vault fixes: partial router sale and u16047, market dust at close-batch, router allowance | 93/93 | [stxer](https://stxer.xyz/simulations/mainnet/6300e680e0072352b35625d4175c1b2e) | [fixes.json](results/ccd016-v2/fixes.json) |
| Vault Pyth fee budget | 65/65 | [stxer](https://stxer.xyz/simulations/mainnet/9c19b95fd6c61cab024ab7ff1575f709) | [pyth-fee.json](results/ccd016-v2/pyth-fee.json) |
| Vault maker spread (rests at mid + 1 bp ahead of a 20 bp maker) | 59/59 | [stxer](https://stxer.xyz/simulations/mainnet/22a0b5a10eac8524db21c23cc5f96e06) | [maker-spread.json](results/ccd016-v2/maker-spread.json) |
| Vault negative paths (exact error codes, nothing moves) | 123/123 | [stxer](https://stxer.xyz/simulations/mainnet/0907a9cf383a1d3dc114eaacf041ebb7) | [ccd016-v2-negatives.json](results/coverage-negatives/ccd016-v2-negatives.json) |
| Vault emergency sale on DIA (incl. a split that sells nothing: u16050) | 42/42 | [stxer](https://stxer.xyz/simulations/mainnet/2475c5958a50a2afdc1004fa8e9ea0ce) | [emergency-dia.json](results/ccd016-v2/emergency-dia.json) |
| Vault emergency sale on the native RFQ price | 41/41 | [stxer](https://stxer.xyz/simulations/mainnet/1d08724c3f5715f7e74da6c0e66ffb5b) | [emergency-native.json](results/ccd016-v2/emergency-native.json) |

## Fixtures

Each script lists its fixtures in its header and report. In short:

- **Senders** are unsigned simulated senders, including the real DAO approvers and token holders.
- **DAO.** The CCIP-028 flows (`_ccip028-fork.mjs`, the book sims, the vault negatives) run the
  proposal and every test proposal through the real `ccd001-direct-execute` with 3 real
  approvers: no patch, no `var-set`. The vault harnesses (`stxer-ccd016-v2-*`, zest-leg) patch
  `base-dao` (SetContractCode) so `is-extension` is true for the vault and a proxy that plays a
  passed proposal.
- **Funding.** Real sBTC and STX holders transfer into the treasury, the vault or the pool.
- **Prices.** Real signed Pyth Lazer updates, newer than the fork clock; DIA is pushed from its
  real updater with the same prices. After the fork advances blocks, keeper settles fetch a fresh
  update (a settle needs a price newer than the order, `u1032`).
- **Live book.** When a scenario needs a counterparty the live book lacks today, a real holder
  places it: maker-spread adds the 20 bp pegged ask when `jing-buy-stx-20-v2` is empty; parked
  sends one newcomer per live maker whose limit is off the price (the market parks those first).
- **Zest pool u3** holds no liquidity on mainnet. zest-leg adds 5,000 STX to the bin at the mid
  (or the bin above when the mid's bin would pay under the vault's floor after Zest's 0.3% fee).
- **clock-keyless** uses the DIA band-off proposal from citycoins/protocol `628f949`
  (not part of CCIP-028), inlined in the script.

## Findings on today's mainnet

- **Zest pool u3 is not usable yet.** It exists (x = sBTC, y = wstx) but holds only dust. A Zest
  slice with the mid's tick partly fills at a junk price (a quote of 20,000 sats returns 2 sats in
  for 4 uSTX out), so the router's min-out refuses the leg (`u3002`) and the whole split reverts,
  even with a fallback venue. No funds move. Until the pool has liquidity, a keeper should pass
  `zest u0`, or a Zest slice with an empty tick list (then the fallback venue sells it; without a
  fallback the split fails with `u16050` and keeps the cooldown).
- **Pool 3 ticks are mirrored.** Its bin price is sats per uSTX, so the bin holding the mid is
  `-(zest-tick mid) - 1` (−775 at ~2,230 uSTX/sat), and a vault sale walks the ticks upward.
- **Live book state moves.** The rung `jing-buy-stx-20-v2` was empty and a live maker's limit
  was off the price; the scripts now handle both instead of assuming them.

## Trace coverage

`trace-coverage.mjs` reads the stxer debug trace of every transaction in these runs and reports
expression, line and branch coverage of each contract, counting only deployments of the exact
pinned bytes:

| Contract | Expressions | Function-body lines | Branches (full / partial / never reached) | Report |
| --- | --- | --- | --- | --- |
| ccd016-swap-vault-mia-v2 | 621/750 (82.8%) | 482/482 (100.0%) | 84 / 35 / 0 | [TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md](TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md) |
| ccd015-redemption-book-mia-stx | 330/450 (73.3%) | 174/192 (90.6%) | 35 / 18 / 1 | [TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md](TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md) |
| ccip028-activate-mia-fair-redemption | 39/46 (84.8%) | 23/23 (100.0%) | 2 / 14 / 0 | [TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md](TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md) |

A partial branch is mostly a guard whose fail arm no fork run reaches; each report lists them by
line. The local suites (`npm test`, `npm run coverage`) exercise those arms.

The review history (earlier vault revisions, Jing versions and their runs, bounty findings) is in
[citycoins/protocol#92](https://github.com/citycoins/protocol/pull/92).
