# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

The proposal's fail arms (wrong caller, par already set, a refused DAO call) are covered by `npm run test:activation` (Clarinet SDK, not traced).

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
| `03a1973e` | 22 | 0 | 0 |
| `0f28b264` | 18 | 0 | 64 |
| `21c28a0e` | 74 | 64 | 64 |
| `5686c3aa` | 80 | 64 | 64 |
| `58ea6f23` | 78 | 64 | 64 |
| `64c52763` | 110 | 64 | 64 |
| `666fabf4` | 49 | 64 | 64 |
| `6bf1de44` | 20 | 64 | 64 |
| `71ccfec9` | 13 | 64 | 64 |
| `757118f7` | 21 | 64 | 64 |
| `7caa49f1` | 10 | 64 | 64 |
| `82626661` | 29 | 64 | 64 |
| `8cc128d2` | 49 | 64 | 64 |
| `900969e1` | 6 | 64 | 64 |
| `9234d431` | 14 | 64 | 64 |
| `9b0e07f6` | 15 | 64 | 64 |
| `9ccb455d` | 10 | 64 | 64 |
| `b24188ef` | 15 | 64 | 64 |
| `cadfa9e2` | 29 | 64 | 66 |
| `d08e7b4b` | 150 | 66 | 66 |
| `d601ca0f` | 34 | 66 | 66 |
| `d80e3e66` | 10 | 66 | 66 |
| `eb2da712` | 31 | 66 | 66 |
| `f0fb58ff` | 14 | 66 | 66 |
| `ffe53e46` | 26 | 66 | 66 |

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
| `03a1973e` | none |
| `0f28b264` | ccip028-activate-mia-fair-redemption |
| `21c28a0e` | none |
| `5686c3aa` | none |
| `58ea6f23` | ccip028-activate-mia-fair-redemption |
| `64c52763` | none |
| `666fabf4` | none |
| `6bf1de44` | ccip028-activate-mia-fair-redemption |
| `71ccfec9` | ccip028-activate-mia-fair-redemption |
| `757118f7` | ccip028-activate-mia-fair-redemption |
| `7caa49f1` | ccip028-activate-mia-fair-redemption |
| `82626661` | none |
| `8cc128d2` | none |
| `900969e1` | none |
| `9234d431` | ccip028-activate-mia-fair-redemption |
| `9b0e07f6` | none |
| `9ccb455d` | ccip028-activate-mia-fair-redemption |
| `b24188ef` | ccip028-activate-mia-fair-redemption |
| `cadfa9e2` | ccip028-activate-mia-fair-redemption |
| `d08e7b4b` | none |
| `d601ca0f` | none |
| `d80e3e66` | ccip028-activate-mia-fair-redemption |
| `eb2da712` | none |
| `f0fb58ff` | ccip028-activate-mia-fair-redemption |
| `ffe53e46` | none |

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
| sim-neg-v-1@c359ce306296 | 1 |
| sim-neg-v-2@86ce0d250b87 | 1 |
| sim-neg-v-3@95db7a85c116 | 1 |
| sim-neg-v-4@f75d7d8b0e0f | 1 |
| sim-neg-v-5@b2f4e03fc054 | 1 |
| sim-neg-v-6@59c8546bdcb6 | 1 |
| sim-neg-v-7@e9b0bd9b999d | 1 |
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

