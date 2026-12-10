# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-10, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at e451adc: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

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
| 50 | execute | try! | one arm (pass only, fail never) |
| 51 | execute | try! | one arm (pass only, fail never) |
| 52 | execute | try! | one arm (pass only, fail never) |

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
| `04d6785a` | 14 | 0 | 64 |
| `0ad24189` | 80 | 64 | 64 |
| `16c74c7a` | 15 | 64 | 64 |
| `18b69382` | 13 | 64 | 64 |
| `2a6ff42c` | 10 | 64 | 64 |
| `40dbf05f` | 34 | 64 | 64 |
| `42a918e5` | 49 | 64 | 64 |
| `5116c7b3` | 18 | 64 | 64 |
| `55076bc9` | 22 | 64 | 64 |
| `5fdca965` | 29 | 64 | 64 |
| `5fdce0b3` | 29 | 64 | 66 |
| `6a8f9c45` | 49 | 66 | 66 |
| `7a8a111b` | 26 | 66 | 66 |
| `86cdcbc5` | 31 | 66 | 66 |
| `870edb89` | 20 | 66 | 66 |
| `8e119c29` | 14 | 66 | 66 |
| `8e9aa4f7` | 15 | 66 | 66 |
| `96bf0318` | 21 | 66 | 66 |
| `d5e6d4a4` | 150 | 66 | 66 |
| `dea122dc` | 10 | 66 | 66 |
| `eb0dc9f4` | 6 | 66 | 66 |
| `eddfcf22` | 10 | 66 | 66 |
| `f3127bec` | 110 | 66 | 66 |
| `f8bc55bc` | 74 | 66 | 66 |
| `fc4d0bee` | 78 | 66 | 66 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at e451adc, sha256 `bd21cc2ce734ac20ec010141d50d48b468ecde9184c029b86bb682f28da93f16`. Only deployments with that exact code are counted.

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
| `04d6785a` | ccip028-activate-mia-fair-redemption |
| `0ad24189` | none |
| `16c74c7a` | none |
| `18b69382` | ccip028-activate-mia-fair-redemption |
| `2a6ff42c` | ccip028-activate-mia-fair-redemption |
| `40dbf05f` | none |
| `42a918e5` | none |
| `5116c7b3` | ccip028-activate-mia-fair-redemption |
| `55076bc9` | none |
| `5fdca965` | none |
| `5fdce0b3` | ccip028-activate-mia-fair-redemption |
| `6a8f9c45` | none |
| `7a8a111b` | none |
| `86cdcbc5` | none |
| `870edb89` | ccip028-activate-mia-fair-redemption |
| `8e119c29` | ccip028-activate-mia-fair-redemption |
| `8e9aa4f7` | ccip028-activate-mia-fair-redemption |
| `96bf0318` | ccip028-activate-mia-fair-redemption |
| `d5e6d4a4` | none |
| `dea122dc` | ccip028-activate-mia-fair-redemption |
| `eb0dc9f4` | none |
| `eddfcf22` | ccip028-activate-mia-fair-redemption |
| `f3127bec` | none |
| `f8bc55bc` | none |
| `fc4d0bee` | ccip028-activate-mia-fair-redemption |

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
| sim-neg-v-1@86973772349b | 1 |
| sim-neg-v-2@73a74c249618 | 1 |
| sim-neg-v-3@67f6504c8b72 | 1 |
| sim-neg-v-4@5acfc04b0279 | 1 |
| sim-neg-v-5@cd51b6bab91d | 1 |
| sim-neg-v-6@462dfe16527e | 1 |
| sim-neg-v-7@b9188aaace91 | 1 |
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
