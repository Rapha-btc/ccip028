# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-10, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar at be68f7d: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd016-swap-vault-mia-v2.clar --contract ccd016-swap-vault-mia-v2 --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md
```

| metric | value |
|---|---|
| expressions executed / total | 627 / 757 (82.8%) |
| code lines touched / total | 492 / 550 (89.5%) |
| function body lines touched / total (top-level definitions excluded) | 492 / 492 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 119: 83 full, 36 partial, 0 never reached |

## Branches with one arm never taken (36)

| line | function | kind | state |
|---|---|---|---|
| 268 | dao-recall-sbtc | unwrap-panic | one arm (pass only, fail never) |
| 271 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 272 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 286 | dao-reclaim | try! | one arm (pass only, fail never) |
| 298 | fund-from-treasury | unwrap! | one arm (pass only, fail never) |
| 399 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 400 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 429 | jing-place | try! | one arm (pass only, fail never) |
| 457 | jing-refloor | try! | one arm (pass only, fail never) |
| 458 | jing-refloor | try! | one arm (pass only, fail never) |
| 488 | jing-take | try! | one arm (pass only, fail never) |
| 540 | router-swap | try! | one arm (pass only, fail never) |
| 548 | router-swap | try! | one arm (pass only, fail never) |
| 556 | router-swap | asserts! | one arm (pass only, fail never) |
| 613 | router-swap-split | try! | one arm (pass only, fail never) |
| 624 | router-swap-split | try! | one arm (pass only, fail never) |
| 648 | router-swap-split | asserts! | one arm (pass only, fail never) |
| 704 | router-swap-split-dia | try! | one arm (pass only, fail never) |
| 717 | router-swap-split-dia | asserts! | one arm (pass only, fail never) |
| 807 | get-status | unwrap-panic | one arm (pass only, fail never) |
| 854 | get-no-pyth-price | asserts! | one arm (pass only, fail never) |
| 863 | get-no-pyth-price | try! | one arm (pass only, fail never) |
| 882 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 889 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 906 | get-dia-price | try! | one arm (pass only, fail never) |
| 909 | get-dia-price | asserts! | one arm (pass only, fail never) |
| 967 | sweep | try! | one arm (pass only, fail never) |
| 968 | sweep | try! | one arm (pass only, fail never) |
| 975 | sweep | try! | one arm (pass only, fail never) |
| 976 | sweep | try! | one arm (pass only, fail never) |
| 991 | sbtc-balance | unwrap-panic | one arm (pass only, fail never) |
| 1013 | current-mid | asserts! | one arm (pass only, fail never) |
| 1015 | current-mid | try! | one arm (pass only, fail never) |
| 1019 | current-mid | asserts! | one arm (pass only, fail never) |
| 1104 | reclaim-core | try! | one arm (pass only, fail never) |
| 1105 | reclaim-core | try! | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 35, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 66, 68, 69, 72, 74, 76, 77, 78, 80, 81, 84, 89, 93, 94, 95, 96, 99, 100, 101, 102, 103, 105, 107, 109, 113, 115, 122, 123, 126, 130, 133, 135, 137, 140, 142, 146, 147, 151 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 130 |

## Per simulation (cumulative executed expressions of ccd016-swap-vault-mia-v2)

| sim | txs | before | after |
|---|---|---|---|
| `04d6785a` | 14 | 0 | 217 |
| `0ad24189` | 80 | 217 | 217 |
| `16c74c7a` | 15 | 217 | 484 |
| `18b69382` | 13 | 484 | 484 |
| `2a6ff42c` | 10 | 484 | 485 |
| `40dbf05f` | 34 | 485 | 656 |
| `42a918e5` | 49 | 656 | 736 |
| `5116c7b3` | 18 | 736 | 736 |
| `55076bc9` | 22 | 736 | 872 |
| `5fdca965` | 29 | 872 | 872 |
| `5fdce0b3` | 29 | 872 | 872 |
| `6a8f9c45` | 49 | 872 | 949 |
| `7a8a111b` | 26 | 949 | 968 |
| `86cdcbc5` | 31 | 968 | 968 |
| `870edb89` | 20 | 968 | 968 |
| `8e119c29` | 14 | 968 | 968 |
| `8e9aa4f7` | 15 | 968 | 968 |
| `96bf0318` | 21 | 968 | 1009 |
| `d5e6d4a4` | 150 | 1009 | 1013 |
| `dea122dc` | 10 | 1013 | 1013 |
| `eb0dc9f4` | 6 | 1013 | 1013 |
| `eddfcf22` | 10 | 1013 | 1014 |
| `f3127bec` | 110 | 1014 | 1014 |
| `f8bc55bc` | 74 | 1014 | 1113 |
| `fc4d0bee` | 78 | 1113 | 1120 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar at be68f7d, sha256 `c300ab4a58395cb9564aaaa7c4388314154684d7c00a1b353a7dd23534074601`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 927 |
| no trace returned by stxer | 49 |
| trace decode errors | 0 |
| calls to a counted market instance | 172 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `04d6785a` | ccd016-swap-vault-mia-v2 |
| `0ad24189` | none |
| `16c74c7a` | ccd016-swap-vault-mia-v2 |
| `18b69382` | ccd016-swap-vault-mia-v2 |
| `2a6ff42c` | ccd016-swap-vault-mia-v2 |
| `40dbf05f` | ccd016-swap-vault-mia-v2 |
| `42a918e5` | ccd016-swap-vault-mia-v2 |
| `5116c7b3` | ccd016-swap-vault-mia-v2 |
| `55076bc9` | ccd016-swap-vault-mia-v2 |
| `5fdca965` | none |
| `5fdce0b3` | ccd016-swap-vault-mia-v2 |
| `6a8f9c45` | ccd016-swap-vault-mia-v2 |
| `7a8a111b` | ccd016-swap-vault-mia-v2 |
| `86cdcbc5` | ccd016-swap-vault-mia-v2 |
| `870edb89` | ccd016-swap-vault-mia-v2 |
| `8e119c29` | ccd016-swap-vault-mia-v2 |
| `8e9aa4f7` | ccd016-swap-vault-mia-v2 |
| `96bf0318` | ccd016-swap-vault-mia-v2 |
| `d5e6d4a4` | ccd016-swap-vault-mia-v2 |
| `dea122dc` | ccd016-swap-vault-mia-v2 |
| `eb0dc9f4` | none |
| `eddfcf22` | ccd016-swap-vault-mia-v2 |
| `f3127bec` | none |
| `f8bc55bc` | ccd016-swap-vault-mia-v2 |
| `fc4d0bee` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@06d81b882c6b | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| ccip028-activate-mia-fair-redemption@bd21cc2ce734 | 12 |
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
