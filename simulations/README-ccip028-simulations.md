# CCIP-028 mainnet-fork simulations (stxer)

> **Branch `feat/book-pools`:** the book is the pool-book prototype
> ([spec](../SPEC-ccd015-pool-book.md)). The book sims run deposits, the weekly clear and claims;
> `stxer-ccd015-pool-bots.mjs` runs both bots (`bots/redeem-arb.mjs`, `bots/claim-bot.mjs`);
> `stxer-ccd015-pool-costs.mjs` measures the execution cost of `clear` and `claim-many` with all
> 50 pools non-empty.

Every run forks the Stacks mainnet tip on [stxer](https://stxer.xyz), deploys the repository's
developer pay, book, vault and proposal (checked against [`tests/source-hashes.json`](../tests/source-hashes.json):
developer pay `bf7bd7f6…`, book `0eaeeaf6…`, vault `c300ab4a…`, proposal `a6adb9a7…`) and moves no real funds. The vault
runs against the LIVE Jing stack it binds: `markets-sbtc-stx-jing-v6-5` and
`swap-router-sbtc-stx-jing-v6-1` (deployed bytes pinned; nothing of Jing is redeployed).

```sh
npm ci
npm run sim                                   # all 23 runs, 2 at a time; logs in simulations/.logs/
node simulations/run.mjs zest sweep           # only the scripts whose name matches
```

Deploys carry no Clarity version (stxer 0.13): a fork of an Epoch 4.0 block deploys the sources
as Clarity 6, a fork from Bitcoin block 979,500 on as Clarity 7, as the chain itself would. A
stxer session stays in the epoch of its starting block, so the Clarity 7 runs need a 4.1 tip.

Needs only network access: Hiro's public API (`STACKS_API_URL` overrides) and signed Pyth Lazer
updates from the public faktory-dao route (`PYTH_API_KEY` uses Pyth directly). Shared code:
`_env.mjs` (node, pins, Lazer), `_router-v6.mjs` (live router v6-1), `_ccip028-fork.mjs` (CCIP-028
executed through the real DAO), `_vault-live-v6-5.mjs` / `_jing-live-v6-5.mjs` (vault harnesses).

## Results (all sims 2026-12-21; current sources)

**1,799/1,802 checks** in 23 runs; 22 runs pass. The Zest leg fails on live mainnet liquidity (below), not on the sources.

| Flow | Checks | Mainnet fork | Report |
| --- | --- | --- | --- |
| **CCIP-028 activation, a vault cycle and the first weekly clear**: 3 real approvers execute the proposal (ccd013 turned off); 100k sats rest on Jing, the window elapses, reclaim, router-swap, fuel the book; a 100k MIA deposit in pool 49 waits through the freeze, the clear buys it at 51% of par and sends it to the developer-pay contract (`pay-devs` refused before vesting), a stranger's `claim-for` pays the seller | 71/71 | [stxer](https://stxer.xyz/simulations/mainnet/53cf991a099f85a3dbe6de06b5f6b6aa) | [result.json](results/ccip028-activation/result.json) |
| CCIP-028 DAO recall of the vault's sBTC (bounty mw4761) | 43/43 | [stxer](https://stxer.xyz/simulations/mainnet/183ec6bbef27c64d0d72e02f9264839c) | [result.json](results/ccip028-recall-fix/result.json) |
| Book par check: 2,042.49 STX per 1M MIA from independent reads; pool prices at par | 26/26 | [stxer](https://stxer.xyz/simulations/mainnet/22d025f1d713eae36a086d68c08bc436) | [stx-par-check.json](results/ccd015/stx-par-check.json) |
| **Book: one week, five sellers in five pools**: exact refusals, a bait contract's `move` aborted by deny-mode post-conditions (a move sends the MIA out and back), moves with the seller's MIA post-conditions, the freeze, a late deposit, one uniform price (pool 20) matching the bots' local clearing rule, a pro-rata marginal pool, the MIA sent to the developer-pay contract, a recall that leaves sellers' STX, one `claim-many` for everyone, a withdrawal in epoch 2 | 103/103 | [stxer](https://stxer.xyz/simulations/mainnet/19c6944bab613c53dcea2476a8e3f4ec) | [result.json](results/ccd015-pool-book/result.json) |
| **Low-P attack** (found in the PR 15 audit bounty), on two books side by side: five weeks of clears that each leave 1 micro-MIA in pool 0, then a 1M MIA sale. Without the fix P falls to 146 and the seller is paid 0 STX; with it P stays above 1e9 and they are paid 2,042.49 STX. The attack costs about 5.78 STX | 106/106 | [stxer](https://stxer.xyz/simulations/mainnet/c2aae930f4cec568fa3d95d1458eb649) | [result.json](results/ccd015-pool-low-p/result.json) |
| **Bots**: `redeem-arb` waits for the freeze, buys MIA on ALEX and deposits one pool under a rival (pool 6 vs 5), taking the whole 3,000 STX; `claim-bot` clears and pays with `claim-many`; the arbitrage gain equals the plan | 40/40 | [stxer](https://stxer.xyz/simulations/mainnet/412e6e7ff7b2356cb0980ac4cd885b58) | [result.json](results/ccd015-pool-bots/result.json) |
| **Book costs at the worst case**: 50 fresh sellers with real MIA, one in every pool. A clear that fills all 50 pools costs 277 reads and 107 writes (runtime 872k), 0.92% of the tenure's read limit and its largest share; `claim-many` for 50 sellers 356 reads and 151 writes, 1.19%; an empty clear 71 reads, 0.24%; a deposit 0.05%. Matches simnet (`tests/book/costs.test.ts`) within 1 read | 239/239 | [stxer](https://stxer.xyz/simulations/mainnet/0af0775dc0587d34b2db092412dbe537) | [result.json](results/ccd015-pool-costs/result.json) |
| Book and proposal negative paths (exact error codes, nothing moves) | 51/51 | [stxer](https://stxer.xyz/simulations/mainnet/c99ed113448cd1dbdf829827935b08f3) | [ccd015-ccip028-negatives.json](results/coverage-negatives/ccd015-ccip028-negatives.json) |
| Book: DAO recall of its STX to the rewards treasury (mining treasury unchanged) | 38/38 | [stxer](https://stxer.xyz/simulations/mainnet/74e47aec07c651ddc5d3e193a24cef35) | [result.json](results/ccd015-dao-recall-stx/result.json) |
| Vault: when funding restarts the window (bounty mw4761 H2), 4 forks | 116/116 | [A](https://stxer.xyz/simulations/mainnet/bd78cd6e83d02c6ffdad3289aa0e9b97), [B](https://stxer.xyz/simulations/mainnet/bdfe530a06fab5e2d170aed351468a5a), [C](https://stxer.xyz/simulations/mainnet/e16970d9a52362609f8345badce3769c), [D](https://stxer.xyz/simulations/mainnet/fa72adfc6628e2256219d5fd82762c88) | [result.json](results/ccd016-window-restart/result.json) |
| Vault: stale or high-rebate Lazer updates refused by router-swap | 31/31 | [stxer](https://stxer.xyz/simulations/mainnet/97ce899f2731531e1ca0ccb4b37fd38e) | [result.json](results/ccd016-router-stale/result.json) |
| **Vault: DAO `sweep`** of sBTC and STX to the rewards treasury; refused for non-DAO callers; empty sweep | 44/44 | [stxer](https://stxer.xyz/simulations/mainnet/d59251a31b300dd4a27ffbfa5656035e) | [result.json](results/ccd016-sweep/result.json) |
| **Vault: Zest leg on router v6-1** (pool u3). **Fails on today's mainnet:** it assumes pool u3 holds no sBTC and that bin -784 holds the mid; the live pool has moved. Live state, not the book or the vault | 30/33 | [stxer](https://stxer.xyz/simulations/mainnet/b69ddc97d66d3f43e8e9504173e8885d) | [zest-leg.json](results/ccd016-v2/zest-leg.json) |
| Vault coverage (every entry point and guard) | 113/113 | [stxer](https://stxer.xyz/simulations/mainnet/64f8f5df020411e48d3d011c889c7331) | [coverage.json](results/ccd016-v2/coverage.json) |
| Vault happy path: three windows (sold out by a taker; reclaimed and router-swapped; rests again) | 55/55 | [stxer](https://stxer.xyz/simulations/mainnet/ecfb57d3b18a861dde42156e2e2b6632) | [happy-path.json](results/ccd016-v2/happy-path.json) |
| Vault parked on a full book, DAO reclaim, readmit, reclaim and sale | 174/174 | [stxer](https://stxer.xyz/simulations/mainnet/c93a20f2d4191d16da3e0ad99c36b80a) | [parked.json](results/ccd016-v2/parked.json) |
| Vault clock without keys, DIA escape hatch, dust line | 96/96 | [stxer](https://stxer.xyz/simulations/mainnet/2db2b2b4af1e514c812cf4092c40e740) | [clock-keyless.json](results/ccd016-v2/clock-keyless.json) |
| Vault fixes: partial router sale and u16047, market dust at close-batch, router allowance (the L-1 partial sale needs the live pools exhausted by the whale fixture; on some days they absorb the whole sale inside the floor and the check cannot run) | 93/93 | [stxer](https://stxer.xyz/simulations/mainnet/9b7846ff1c5835e7574be5d47bbd98d4) | [fixes.json](results/ccd016-v2/fixes.json) |
| Vault Pyth fee budget | 65/65 | [stxer](https://stxer.xyz/simulations/mainnet/00c6d529be9860d6f6054f2683d6eb95) | [pyth-fee.json](results/ccd016-v2/pyth-fee.json) |
| Vault maker spread (rests at mid + 1 bp ahead of a 20 bp maker) | 59/59 | [stxer](https://stxer.xyz/simulations/mainnet/c832705b518763ee5be809c3b74c1710) | [maker-spread.json](results/ccd016-v2/maker-spread.json) |
| Vault negative paths (exact error codes, nothing moves) | 123/123 | [stxer](https://stxer.xyz/simulations/mainnet/f0f4ca8efbbb872e8a0d8bf1400123bf) | [ccd016-v2-negatives.json](results/coverage-negatives/ccd016-v2-negatives.json) |
| Vault emergency sale on DIA (incl. a split that sells nothing: u16050) | 42/42 | [stxer](https://stxer.xyz/simulations/mainnet/58192ad312603b11970b4a1f2d3fc34e) | [emergency-dia.json](results/ccd016-v2/emergency-dia.json) |
| Vault emergency sale on the native RFQ price | 41/41 | [stxer](https://stxer.xyz/simulations/mainnet/b2379af7a782f77c9c848edb7f6fe487) | [emergency-native.json](results/ccd016-v2/emergency-native.json) |

## Green sims on the current sources

The book and proposal runs below deployed the pinned (comment-stripped) sources; every one is green.
The vault runs in the table above ran on the same vault logic before the strip.
`_book-model.mjs` is the independent JS model the **new** sims compare against, to the micro-unit.

| File | What it proves | Checks | stxer |
| --- | --- | --- | --- |
| `stxer-ccip028-activation.mjs` | CCIP-028 by 3 real approvers, a vault cycle on live Jing, the first weekly clear, `pay-devs` refused before vesting | 71/71 | [7759bfb2](https://stxer.xyz/simulations/mainnet/7759bfb2c92e606380d482821264ab12) |
| `stxer-ccip028-recall-fix.mjs` | DAO recall of the vault's sBTC (bounty mw4761) | 43/43 | [46c8aeec](https://stxer.xyz/simulations/mainnet/46c8aeec18e007028b4c50dcf8abe750) |
| `stxer-ccd015-stx-par-check.mjs` | par from independent reads; pool prices relative to par | 26/26 | [ea586881](https://stxer.xyz/simulations/mainnet/ea5868811863993fa3efc5c546a1e3d8) |
| `stxer-ccd015-pool-book.mjs` | one week, five sellers: refusals, bait `move` aborted, freeze, uniform price, recall, `claim-many` | 103/103 | [8a66fd83](https://stxer.xyz/simulations/mainnet/8a66fd83ceae9dc23bf844762585ae8e) |
| `stxer-ccd015-pool-low-p.mjs` | low-P attack on two books: without the fix the seller is paid 0, with it in full | 106/106 | [bc41d263](https://stxer.xyz/simulations/mainnet/bc41d263de76a015044f465cbafcba2f) |
| `stxer-ccd015-pool-bots.mjs` | `redeem-arb` and `claim-bot` with their own plans and post-conditions | 40/40 | [59569b4c](https://stxer.xyz/simulations/mainnet/59569b4ca78cc4a317314fb9b2dc8ed3) |
| `stxer-ccd015-pool-costs.mjs` | worst-case costs: 50 pools filled, `claim-many` for 50 sellers | 239/239 | [82b76721](https://stxer.xyz/simulations/mainnet/82b76721b1730a01bbb3698bcde6ba15) |
| `stxer-ccd015-ccip028-negatives.mjs` | book and proposal negative paths, nothing moves | 51/51 | [d892de13](https://stxer.xyz/simulations/mainnet/d892de1356baa90ca60d9dc79762a1fb) |
| `stxer-ccd015-dao-recall-stx.mjs` | DAO recall of the book's budget to the rewards treasury | 38/38 | [af9eafbb](https://stxer.xyz/simulations/mainnet/af9eafbb91f2be11dc3312207731bfe2) |
| `stxer-ccd015-dev-pay-vesting.mjs` | **new** `pay-devs` before, one block before and at 1,006,600; odd split (friedger +1); twice -> `u15017`; 1 micro-MIA cannot be split; book sales after vesting | 72/72 | [3f2de409](https://stxer.xyz/simulations/mainnet/3f2de4094a2028061de65b186b2e5ac1) |
| `stxer-ccd015-dev-cap-boundary.mjs` | **new** 10M per-deposit ceiling; 12M to dev, then a two-pool sale crossing 20M (8M dev, 1M burned, supply -1M), then all burned | 65/65 | [b30d5a37](https://stxer.xyz/simulations/mainnet/b30d5a37e42aa02be6cdb978904140d1) |
| `stxer-ccd015-pool-edges.mjs` | **new** admin guards for every caller kind, `set-min-deposit u0` reverts, min / min-1 deposits, every `move` refusal and post-condition, pause in the freeze, unpause notice, sold-out and partly-sold exits, crumbs | 148/148 | [5125960f](https://stxer.xyz/simulations/mainnet/5125960f77656b75df51d7ab396b2d41) |
| `stxer-ccd015-pool-rounding.mjs` | **new** 7 odd sellers, 3 partial weeks, claims after 3 weeks, pools of 0.999999 and 1 MIA, dust re-sold; exact vs a JS model | 124/124 | [f4598683](https://stxer.xyz/simulations/mainnet/f4598683f89f8697826c232165bb0439) |
| `stxer-ccd015-pre-activation-probe.mjs` | **new** the book before CCIP-028 (`u15011`, `u15002`, `u28000`); every read-only function evaluated in a transaction | 34/34 | [3ee9ca56](https://stxer.xyz/simulations/mainnet/3ee9ca56f87fd675af1c93e6b302d028) |
| `stxer-ccd015-two-rescales.mjs` | **new** two rescales in one generation: a position two scales behind counts 0 MIA and is still paid; exact vs the model | 52/52 | [26484dcc](https://stxer.xyz/simulations/mainnet/26484dcc6b3a4e567e044b17b0a0fb2b) |
| `stxer-ccd015-weekly-flow.mjs` | **new** 4 weeks with deposits, withdrawals, moves, claims; a partly-sold `move` needs 3 post-conditions; deny-mode bait deposit / withdraw / claim abort; mixed `claim-many`; balance = budget + owed at every step | 169/169 | [4e262335](https://stxer.xyz/simulations/mainnet/4e262335a4ebe9fe231699736e583e50) |
| `stxer-ccd015-zero-pay-fill.mjs` | **new** rounding: 1 uSTX of budget buys floor(1e8 / price) micro-MIA (960 at pool 49) for 0 uSTX, every week until the budget changes; one clear per epoch (`u15032`); worst case 49,920 micro-MIA a year, worth ~101 uSTX at par: dust | 48/48 | [00733260](https://stxer.xyz/simulations/mainnet/00733260eb5f9dd20c473551eea1e753) |
| `stxer-ccd015-real-holders.mjs` | **new** the top MIA holder (1.64B) sells 20M in steps and moves down a pool in the freeze to sell first; 20 real 5M-10M holders share its pool; one `claim-many` for 21; exact vs the model | 284/284 | [734e60d6](https://stxer.xyz/simulations/mainnet/734e60d66be833d305bf5d0064f89f53) |
| `stxer-ccd015-front-run.mjs` | **new** a front-runner moving to pool 49 and a sandwich deposit in pool 48 in the freeze take the whole budget at pool 48's price; the honest sellers (pools 20, 30) sell nothing; everyone is paid the one price, never more | 55/55 | [229b40f0](https://stxer.xyz/simulations/mainnet/229b40f014aa83cef1e227cb32e81bb6) |
| `stxer-ccd015-dao-midweek.mjs` | **new** mid-week pause (deposit / move refuse, withdraw / claim work), recall of exactly the budget, unpause that keeps the close; `update-par` after the treasury grows reprices every pool, leaves positions and the epoch alone | 115/115 | [c68931bd](https://stxer.xyz/simulations/mainnet/c68931bd4c42e11873e029798c41a5d4) |
| `stxer-ccd015-grief-costs.mjs` | **new** 100 positions (50 of them 1 micro-MIA dust) in all 50 pools: a sell-out clear still costs 277 reads / 107 writes; `claim-many` of 50 last sellers (crumbs released) costs 503 reads / 200 writes, above the 380 / 160 simnet gate, 1.68% of the tenure limit | 286/286 | [cf0df709](https://stxer.xyz/simulations/mainnet/cf0df709389708361405d062f45a386a) |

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
| ccd015-redemption-book-mia-stx | 627/744 (84.3%) | 458/458 (100.0%) | 56 / 22 / 0 | [TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md](TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md) |
| ccd015-dev-pay-mia | 22/34 (64.7%) | 20/20 (100.0%) | 2 / 5 / 0 | [TRACE-COVERAGE-ccd015-dev-pay-mia.md](TRACE-COVERAGE-ccd015-dev-pay-mia.md) |
| ccip028-activate-mia-fair-redemption | 41/48 (85.4%) | 32/32 (100.0%) | 2 / 15 / 0 | [TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md](TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md) |

The ccd015 and ccip028 rows include the seven new sims (book before: 574/744, 40 / 34 / 4; dev pay
before: 7/34, 0 / 2 / 5); the per-contract reports linked here are from the earlier run. Every
expression the book and the dev pay do not reach is a top-level definition (run at deploy, which
has no trace).

A partial branch is mostly a guard whose fail arm no fork run reaches; each report lists them by
line. The local suites (`npm test`, `npm run coverage`) exercise those arms. The developer pay
vests at Bitcoin block 1,006,600; stxer advances the fork there in one step (about 25k blocks in a
second), so `stxer-ccd015-dev-pay-vesting.mjs` runs the payout on the fork as well as in simnet
(`tests/book/book.test.ts`).

Partial arms no fork can reach: the fail arms of the MIA and STX transfers (`try!` in
`dao-recall-stx`, `withdraw`, `move`, `clear`, `settle`, `pay-devs`, and every `settle` call),
which only fail if the book or the dev pay held less than it owes; `update-par`'s
par-calculation errors and `calculate-par`'s `none` arm (the treasury's ~10.2M STX is locked in
PoX until burn 1,163,750); `unwrap-panic` / `unwrap!` on the MIA token's `get-total-supply` and
`get-balance`, which always return `ok`; the proposal's `try!` fail arms (each DAO and vault
setter succeeds with the proposal's constants).

The review history (earlier vault revisions, Jing versions and their runs, bounty findings) is in
[citycoins/protocol#92](https://github.com/citycoins/protocol/pull/92).
