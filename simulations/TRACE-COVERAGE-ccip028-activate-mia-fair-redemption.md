# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-09, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 2044de0: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

| metric | value |
|---|---|
| expressions executed / total | 39 / 46 (84.8%) |
| code lines touched / total | 29 / 33 (87.9%) |
| function body lines touched / total (top-level definitions excluded) | 29 / 29 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 16: 2 full, 14 partial, 0 never reached |

## Branches with one arm never taken (14)

| line | function | kind | state |
|---|---|---|---|
| 26 | execute | try! | one arm (pass only, fail never) |
| 29 | execute | try! | one arm (pass only, fail never) |
| 36 | execute | try! | one arm (pass only, fail never) |
| 37 | execute | try! | one arm (pass only, fail never) |
| 38 | execute | try! | one arm (pass only, fail never) |
| 39 | execute | try! | one arm (pass only, fail never) |
| 40 | execute | try! | one arm (pass only, fail never) |
| 41 | execute | try! | one arm (pass only, fail never) |
| 42 | execute | try! | one arm (pass only, fail never) |
| 43 | execute | try! | one arm (pass only, fail never) |
| 44 | execute | try! | one arm (pass only, fail never) |
| 48 | execute | try! | one arm (pass only, fail never) |
| 49 | execute | try! | one arm (pass only, fail never) |
| 50 | execute | try! | one arm (pass only, fail never) |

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
| `00ae88ef` | 6 | 0 | 0 |
| `02be2517` | 29 | 0 | 0 |
| `0ed4f789` | 74 | 0 | 0 |
| `177cdf83` | 10 | 0 | 64 |
| `1847a06b` | 150 | 64 | 64 |
| `20a500e6` | 110 | 64 | 64 |
| `24cbd943` | 13 | 64 | 64 |
| `26f8e087` | 20 | 64 | 64 |
| `2a230cfa` | 22 | 64 | 64 |
| `3cae8a08` | 80 | 64 | 64 |
| `5045640e` | 78 | 64 | 64 |
| `5366089a` | 15 | 64 | 64 |
| `59b96211` | 10 | 64 | 64 |
| `6927d51a` | 49 | 64 | 64 |
| `6c441649` | 34 | 64 | 64 |
| `804f6964` | 14 | 64 | 64 |
| `8adc9f79` | 14 | 64 | 64 |
| `9891db28` | 15 | 64 | 64 |
| `b839a8ce` | 31 | 64 | 64 |
| `c554d03d` | 18 | 64 | 64 |
| `ce210f51` | 10 | 64 | 64 |
| `d0d0fe88` | 21 | 64 | 64 |
| `e479d04f` | 29 | 64 | 66 |
| `e78479eb` | 26 | 66 | 66 |
| `fe4c6550` | 49 | 66 | 66 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 2044de0, sha256 `3512c08bb918b29ccb06ed8610b042eb63219f0ce9e315a75750bf250b560a3a`. Only deployments with that exact code are counted.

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
| `00ae88ef` | none |
| `02be2517` | none |
| `0ed4f789` | none |
| `177cdf83` | ccip028-activate-mia-fair-redemption |
| `1847a06b` | none |
| `20a500e6` | none |
| `24cbd943` | ccip028-activate-mia-fair-redemption |
| `26f8e087` | ccip028-activate-mia-fair-redemption |
| `2a230cfa` | none |
| `3cae8a08` | none |
| `5045640e` | ccip028-activate-mia-fair-redemption |
| `5366089a` | none |
| `59b96211` | ccip028-activate-mia-fair-redemption |
| `6927d51a` | none |
| `6c441649` | none |
| `804f6964` | ccip028-activate-mia-fair-redemption |
| `8adc9f79` | ccip028-activate-mia-fair-redemption |
| `9891db28` | ccip028-activate-mia-fair-redemption |
| `b839a8ce` | none |
| `c554d03d` | ccip028-activate-mia-fair-redemption |
| `ce210f51` | ccip028-activate-mia-fair-redemption |
| `d0d0fe88` | ccip028-activate-mia-fair-redemption |
| `e479d04f` | ccip028-activate-mia-fair-redemption |
| `e78479eb` | none |
| `fe4c6550` | none |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@06d81b882c6b | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 21 |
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
| sim-neg-v-1@9611f3fbefad | 1 |
| sim-neg-v-2@386c4175ccce | 1 |
| sim-neg-v-3@9276331bd012 | 1 |
| sim-neg-v-4@a04503d507b1 | 1 |
| sim-neg-v-5@e57e672ac721 | 1 |
| sim-neg-v-6@f497a00d7878 | 1 |
| sim-neg-v-7@38c186554a04 | 1 |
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
