# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). The regenerate command writes the tool output only, without this paragraph. A sim counts only where it deployed the exact pinned bytes. Regenerate after `npm run sim`:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 6 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

The proposal's fail arms (wrong caller, par already set, a refused DAO call) are covered by `npm run test:activation` and the negatives run (Clarinet SDK, not traced).

| metric | value |
|---|---|
| expressions executed / total | 39 / 46 (84.8%) |
| code lines touched / total | 23 / 27 (85.2%) |
| function body lines touched / total (top-level definitions excluded) | 23 / 23 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 16: 2 full, 14 partial, 0 never reached |

## Branches with one arm never taken (14)

| line | function | kind | state |
|---|---|---|---|
| 22 | execute | try! | one arm (pass only, fail never) |
| 24 | execute | try! | one arm (pass only, fail never) |
| 29 | execute | try! | one arm (pass only, fail never) |
| 30 | execute | try! | one arm (pass only, fail never) |
| 31 | execute | try! | one arm (pass only, fail never) |
| 32 | execute | try! | one arm (pass only, fail never) |
| 33 | execute | try! | one arm (pass only, fail never) |
| 34 | execute | try! | one arm (pass only, fail never) |
| 35 | execute | try! | one arm (pass only, fail never) |
| 36 | execute | try! | one arm (pass only, fail never) |
| 37 | execute | try! | one arm (pass only, fail never) |
| 41 | execute | try! | one arm (pass only, fail never) |
| 42 | execute | try! | one arm (pass only, fail never) |
| 43 | execute | try! | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 5, 7, 8, 9 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 7 |

## Per simulation (cumulative executed expressions of ccip028-activate-mia-fair-redemption)

| sim | txs | before | after |
|---|---|---|---|
| `06ead5b7` | 14 | 0 | 64 |
| `0907a9cf` | 78 | 64 | 64 |
| `0be4d4a2` | 14 | 64 | 64 |
| `12e47d66` | 31 | 64 | 64 |
| `1d08724c` | 22 | 64 | 64 |
| `1f00ae1a` | 18 | 64 | 64 |
| `22a0b5a1` | 29 | 64 | 64 |
| `22ce026a` | 10 | 64 | 64 |
| `2475c595` | 26 | 64 | 64 |
| `4d455cf3` | 21 | 64 | 64 |
| `50142e76` | 74 | 64 | 64 |
| `52117a87` | 80 | 64 | 64 |
| `5938b1a2` | 20 | 64 | 64 |
| `6300e680` | 49 | 64 | 64 |
| `6c0294e6` | 29 | 64 | 66 |
| `7172ed27` | 6 | 66 | 66 |
| `80f9082c` | 110 | 66 | 66 |
| `97500824` | 13 | 66 | 66 |
| `9c19b95f` | 34 | 66 | 66 |
| `9d783eb7` | 10 | 66 | 66 |
| `a0a8b6f8` | 15 | 66 | 66 |
| `abd3ffdf` | 150 | 66 | 66 |
| `e4f0e93f` | 49 | 66 | 66 |
| `ecf34365` | 10 | 66 | 66 |
| `f3480f21` | 15 | 66 | 66 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 1d9fc01, sha256 `8826bc5d6abe38b7509a6693c1157b3479ecd357c646dddae733d2369dff6130`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 927 |
| no trace returned by stxer | 49 |
| trace decode errors | 0 |
| calls to a counted market instance | 15 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `06ead5b7` | ccip028-activate-mia-fair-redemption |
| `0907a9cf` | ccip028-activate-mia-fair-redemption |
| `0be4d4a2` | ccip028-activate-mia-fair-redemption |
| `12e47d66` | none |
| `1d08724c` | none |
| `1f00ae1a` | ccip028-activate-mia-fair-redemption |
| `22a0b5a1` | none |
| `22ce026a` | ccip028-activate-mia-fair-redemption |
| `2475c595` | none |
| `4d455cf3` | ccip028-activate-mia-fair-redemption |
| `50142e76` | none |
| `52117a87` | none |
| `5938b1a2` | ccip028-activate-mia-fair-redemption |
| `6300e680` | none |
| `6c0294e6` | ccip028-activate-mia-fair-redemption |
| `7172ed27` | none |
| `80f9082c` | none |
| `97500824` | ccip028-activate-mia-fair-redemption |
| `9c19b95f` | none |
| `9d783eb7` | ccip028-activate-mia-fair-redemption |
| `a0a8b6f8` | none |
| `abd3ffdf` | none |
| `e4f0e93f` | none |
| `ecf34365` | ccip028-activate-mia-fair-redemption |
| `f3480f21` | ccip028-activate-mia-fair-redemption |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@8982d30e17db | 24 |
| ccd015-redemption-book-mia-stx@b73604e285d9 | 1 |
| ccd016-swap-vault-mia-v2@0a56ce1f2b0f | 21 |
| ccd016-swap-vault-mia-v2@7f26ee7c13e0 | 1 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| sim-ccd015-update-par@1c5bb282b8ff | 1 |
| sim-dao-proxy@160bef279362 | 1 |
| sim-dao-proxy@1cc88a8bee4f | 1 |
| sim-dao-proxy@2efc1a6f5b1a | 1 |
| sim-dao-proxy@b2e163b1f4a0 | 1 |
| sim-dao-proxy@b2feebef6685 | 1 |
| sim-dao-proxy@b5060b6ab25a | 1 |
| sim-dao-proxy@d18facde311a | 1 |
| sim-dao-proxy@e23dd667a8d3 | 1 |
| sim-emergency-dao-proxy@e0a690594abf | 2 |
| sim-neg-b-min-200k@7cd2a98aedfc | 1 |
| sim-neg-b-par-first@1c5bb282b8ff | 1 |
| sim-neg-v-1@6705135d318e | 1 |
| sim-neg-v-2@68995ac77da1 | 1 |
| sim-neg-v-3@fad4a3f80029 | 1 |
| sim-neg-v-4@399e11ef5bb3 | 1 |
| sim-neg-v-5@cf1d4c176200 | 1 |
| sim-neg-v-6@0c205d4486fe | 1 |
| sim-neg-v-7@f93b9724d044 | 1 |
| sim-neg-v-band-1@1cb6b8835b4f | 1 |
| sim-neg-v-dia-split@c568d1d37685 | 1 |
| sim-neg-v-recall-empty@bded9a96b1b4 | 1 |
| sim-neg-v-slippage-0@528a4e94970d | 1 |
| sim-neg-v-spread-51@cec8a8bebf8c | 1 |
| sim-neg-v-trim-500@68a6675e9d8f | 1 |
| sim-p-min-100k@41548ba2174e | 1 |
| sim-p-min-200k@7cd2a98aedfc | 1 |
| sim-p-min-zero@46f422a84e3d | 1 |
| sim-p-par1@1c5bb282b8ff | 2 |
| sim-p-par2@1c5bb282b8ff | 1 |
| sim-p-pause@ab043a9c2a12 | 1 |
| sim-p-unpause@9a9084e8e297 | 1 |
| sim-p-withdraw-par3@39883a96e862 | 1 |
| sim-stx-send@312add0774bb | 2 |
| sim-stx-send@ee7fd5652ae8 | 3 |
| test-recall-fixed@b139bb0e9554 | 1 |
| test-recall-plain@a4316bf7d4a0 | 1 |
| test-recall-stx-empty@70d483226f01 | 1 |
| test-recall-stx@70d483226f01 | 1 |
| test-sweep-empty@a524fda62337 | 1 |
| test-sweep@a524fda62337 | 1 |

