# CCIP-028 mainnet-fork simulations (stxer)

> **Branch `feat/book-pools`:** the book is the pool-book prototype
> ([spec](../SPEC-ccd015-pool-book.md)). The book sims run deposits, the weekly clear and claims;
> `stxer-ccd015-pool-bots.mjs` runs both bots (`bots/redeem-arb.mjs`, `bots/claim-bot.mjs`);
> `stxer-ccd015-pool-costs.mjs` measures the execution cost of `clear` and `claim-many` with all
> 50 pools non-empty.

Every run forks the Stacks mainnet tip on [stxer](https://stxer.xyz), deploys the repository's
book, vault and proposal (checked against [`tests/source-hashes.json`](../tests/source-hashes.json):
book `fd682c88…`, vault `c300ab4a…`, proposal `df4e3bf7…`) and moves no real funds. The vault
runs against the LIVE Jing stack it binds: `markets-sbtc-stx-jing-v6-5` and
`swap-router-sbtc-stx-jing-v6-1` (deployed bytes pinned; nothing of Jing is redeployed).

```sh
npm ci
npm run sim                                   # all 22 runs, 2 at a time; logs in simulations/.logs/
node simulations/run.mjs zest sweep           # only the scripts whose name matches
```

Deploys carry no Clarity version (stxer 0.13): a fork of an Epoch 4.0 block deploys the sources
as Clarity 6, a fork from Bitcoin block 979,500 on as Clarity 7, as the chain itself would. A
stxer session stays in the epoch of its starting block, so the Clarity 7 runs need a 4.1 tip.

Needs only network access: Hiro's public API (`STACKS_API_URL` overrides) and signed Pyth Lazer
updates from the public faktory-dao route (`PYTH_API_KEY` uses Pyth directly). Shared code:
`_env.mjs` (node, pins, Lazer), `_router-v6.mjs` (live router v6-1), `_ccip028-fork.mjs` (CCIP-028
executed through the real DAO), `_vault-live-v6-5.mjs` / `_jing-live-v6-5.mjs` (vault harnesses).

## Results (2026-12-19, current sources)

**1,639/1,652 checks** in 22 runs; 20 runs pass. The Zest leg and the vault fixes fail on live mainnet liquidity (below), not on the sources.

| Flow | Checks | Mainnet fork | Report |
| --- | --- | --- | --- |
| **CCIP-028 activation, a vault cycle and the first weekly clear**: 3 real approvers execute the proposal (ccd013 turned off); 100k sats rest on Jing, the window elapses, reclaim, router-swap, fuel the book; a 100k MIA deposit in pool 49 waits through the freeze, the clear burns it from the real supply at 51% of par, a stranger's `claim-for` pays the seller | 64/64 | [stxer](https://stxer.xyz/simulations/mainnet/827027b8c6ebb775bcfb4f6908afd0ac) | [result.json](results/ccip028-activation/result.json) |
| CCIP-028 DAO recall of the vault's sBTC (bounty mw4761) | 41/41 | [stxer](https://stxer.xyz/simulations/mainnet/161a0e6a097225a282436831d322eadd) | [result.json](results/ccip028-recall-fix/result.json) |
| Book par check: 2,042.49 STX per 1M MIA from independent reads; pool prices at par | 26/26 | [stxer](https://stxer.xyz/simulations/mainnet/c3624026f56bda7a414b2f5a8ba68253) | [stx-par-check.json](results/ccd015/stx-par-check.json) |
| **Book: one week, five sellers in five pools**: exact refusals, the freeze, a late deposit, one uniform price (pool 20) matching the bots' local clearing rule, a pro-rata marginal pool, the burn, a recall that leaves sellers' STX, one `claim-many` for everyone, a withdrawal in epoch 2 | 89/89 | [stxer](https://stxer.xyz/simulations/mainnet/b37d65e249c7c97f1caf8c914c1a47df) | [result.json](results/ccd015-pool-book/result.json) |
| **Bots**: `redeem-arb` waits for the freeze, buys MIA on ALEX and deposits one pool under a rival (pool 6 vs 5), taking the whole 3,000 STX; `claim-bot` clears and pays with `claim-many`; the arbitrage gain equals the plan | 37/37 | [stxer](https://stxer.xyz/simulations/mainnet/4a6926ce8fdb8878776901d9d4901a62) | [result.json](results/ccd015-pool-bots/result.json) |
| **Book costs at the worst case**: 50 fresh sellers with real MIA, one in every pool. A clear that fills all 50 pools costs 376 reads and 107 writes (runtime 658k), 1.25% of the tenure's read limit and its largest share; `claim-many` for 50 sellers 1.52%; an empty clear 0.40%; a deposit 0.06%. Matches simnet (`tests/book/costs.test.ts`) within 2 reads | 236/236 | [stxer](https://stxer.xyz/simulations/mainnet/a9f1a843a64c7b5cb512f20bc5e76270) | [result.json](results/ccd015-pool-costs/result.json) |
| Book and proposal negative paths (exact error codes, nothing moves) | 51/51 | [stxer](https://stxer.xyz/simulations/mainnet/88c742740acd69d16d73e28d1f8455f7) | [ccd015-ccip028-negatives.json](results/coverage-negatives/ccd015-ccip028-negatives.json) |
| Book: DAO recall of its STX to the rewards treasury (mining treasury unchanged) | 36/36 | [stxer](https://stxer.xyz/simulations/mainnet/b3a95827e8f339da9ccd67e9de6f66ef) | [result.json](results/ccd015-dao-recall-stx/result.json) |
| Vault: when funding restarts the window (bounty mw4761 H2), 4 forks | 108/108 | [A](https://stxer.xyz/simulations/mainnet/60cb3d341804b1485553cb845b2670f0), [B](https://stxer.xyz/simulations/mainnet/184b6cb163fb51196d49ebd931557773), [C](https://stxer.xyz/simulations/mainnet/8abbff19fb195f54afaefb34949b24b8), [D](https://stxer.xyz/simulations/mainnet/790f92587c389c9529099c2b36e79f8e) | [result.json](results/ccd016-window-restart/result.json) |
| Vault: stale or high-rebate Lazer updates refused by router-swap | 29/29 | [stxer](https://stxer.xyz/simulations/mainnet/3e2076e0f58e01f3d77e0ef30fcd5bea) | [result.json](results/ccd016-router-stale/result.json) |
| **Vault: DAO `sweep`** of sBTC and STX to the rewards treasury; refused for non-DAO callers; empty sweep | 42/42 | [stxer](https://stxer.xyz/simulations/mainnet/ec62dc49b38a57f4687a352fa3253b24) | [result.json](results/ccd016-sweep/result.json) |
| **Vault: Zest leg on router v6-1** (pool u3). **Fails on today's mainnet:** it assumes pool u3 holds no sBTC and that bin -782 holds the mid; the live pool has moved. Live state, not the book or the vault | 30/32 | [stxer](https://stxer.xyz/simulations/mainnet/6df0feeef3a489f67b2f96ebfbed5773) | [zest-leg.json](results/ccd016-v2/zest-leg.json) |
| Vault coverage (every entry point and guard) | 113/113 | [stxer](https://stxer.xyz/simulations/mainnet/f72b599ebd29c64b1d9a09332c8c7608) | [coverage.json](results/ccd016-v2/coverage.json) |
| Vault happy path: three windows (sold out by a taker; reclaimed and router-swapped; rests again) | 55/55 | [stxer](https://stxer.xyz/simulations/mainnet/b2acaccb8e55c72edf6c696fe9dc772d) | [happy-path.json](results/ccd016-v2/happy-path.json) |
| Vault parked on a full book, DAO reclaim, readmit, reclaim and sale | 174/174 | [stxer](https://stxer.xyz/simulations/mainnet/a57b51eee3f8d1e5fd0e9873e07da4c1) | [parked.json](results/ccd016-v2/parked.json) |
| Vault clock without keys, DIA escape hatch, dust line | 96/96 | [stxer](https://stxer.xyz/simulations/mainnet/1bc418aab0fcc41143e314c92ab0a258) | [clock-keyless.json](results/ccd016-v2/clock-keyless.json) |
| Vault fixes: partial router sale and u16047, market dust at close-batch, router allowance. **Fails on today's mainnet:** the L-1 partial sale needs the live pools exhausted by the whale fixture; today they absorb the vault's whole 10,000,073 sats inside the floor, so there is no partial sale to check. It passed 93/93 earlier the same day | 82/93 | [stxer](https://stxer.xyz/simulations/mainnet/de822348586b94604d8455230fffa2cb) | [fixes.json](results/ccd016-v2/fixes.json) |
| Vault Pyth fee budget | 65/65 | [stxer](https://stxer.xyz/simulations/mainnet/0f1ca80fb05f96b409808de0d0af080b) | [pyth-fee.json](results/ccd016-v2/pyth-fee.json) |
| Vault maker spread (rests at mid + 1 bp ahead of a 20 bp maker) | 59/59 | [stxer](https://stxer.xyz/simulations/mainnet/bfa8d4d6b2bf10c85118ea4a7eca41fe) | [maker-spread.json](results/ccd016-v2/maker-spread.json) |
| Vault negative paths (exact error codes, nothing moves) | 123/123 | [stxer](https://stxer.xyz/simulations/mainnet/5bd454744b621702f07056dc317f5fd6) | [ccd016-v2-negatives.json](results/coverage-negatives/ccd016-v2-negatives.json) |
| Vault emergency sale on DIA (incl. a split that sells nothing: u16050) | 42/42 | [stxer](https://stxer.xyz/simulations/mainnet/683fcc387036247d3c86ff28941d10d4) | [emergency-dia.json](results/ccd016-v2/emergency-dia.json) |
| Vault emergency sale on the native RFQ price | 41/41 | [stxer](https://stxer.xyz/simulations/mainnet/43fa824d520c5c04f1c5b0263e1a3cfa) | [emergency-native.json](results/ccd016-v2/emergency-native.json) |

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
| ccd016-swap-vault-mia-v2 | 627/757 (82.8%) | 492/492 (100.0%) | 83 / 36 / 0 | [TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md](TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md) |
| ccd015-redemption-book-mia-stx | 330/450 (73.3%) | 214/241 (88.8%) | 35 / 18 / 1 | [TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md](TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md) |
| ccip028-activate-mia-fair-redemption | 39/46 (84.8%) | 29/29 (100.0%) | 2 / 14 / 0 | [TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md](TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md) |

A partial branch is mostly a guard whose fail arm no fork run reaches; each report lists them by
line. The local suites (`npm test`, `npm run coverage`) exercise those arms.

The review history (earlier vault revisions, Jing versions and their runs, bounty findings) is in
[citycoins/protocol#92](https://github.com/citycoins/protocol/pull/92).
