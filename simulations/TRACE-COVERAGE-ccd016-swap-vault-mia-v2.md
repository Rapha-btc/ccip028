# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar at 2044de0: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd016-swap-vault-mia-v2.clar --contract ccd016-swap-vault-mia-v2 --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md
```

| metric | value |
|---|---|
| expressions executed / total | 637 / 769 (82.8%) |
| code lines touched / total | 500 / 558 (89.6%) |
| function body lines touched / total (top-level definitions excluded) | 500 / 500 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 121: 83 full, 38 partial, 0 never reached |

## Branches with one arm never taken (38)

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
| 615 | router-swap-split | try! | one arm (pass only, fail never) |
| 626 | router-swap-split | try! | one arm (pass only, fail never) |
| 650 | router-swap-split | asserts! | one arm (pass only, fail never) |
| 708 | router-swap-split-dia | try! | one arm (pass only, fail never) |
| 721 | router-swap-split-dia | asserts! | one arm (pass only, fail never) |
| 811 | get-status | unwrap-panic | one arm (pass only, fail never) |
| 858 | get-no-pyth-price | asserts! | one arm (pass only, fail never) |
| 867 | get-no-pyth-price | try! | one arm (pass only, fail never) |
| 886 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 893 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 910 | get-dia-price | try! | one arm (pass only, fail never) |
| 913 | get-dia-price | asserts! | one arm (pass only, fail never) |
| 971 | sweep | try! | one arm (pass only, fail never) |
| 972 | sweep | try! | one arm (pass only, fail never) |
| 979 | sweep | try! | one arm (pass only, fail never) |
| 980 | sweep | try! | one arm (pass only, fail never) |
| 995 | sbtc-balance | unwrap-panic | one arm (pass only, fail never) |
| 1017 | current-mid | asserts! | one arm (pass only, fail never) |
| 1019 | current-mid | try! | one arm (pass only, fail never) |
| 1020 | current-mid | asserts! | one arm (pass only, fail never) |
| 1070 | add-leg | match | one arm (then only) |
| 1071 | add-leg | if | one arm (then only) |
| 1130 | reclaim-core | try! | one arm (pass only, fail never) |
| 1131 | reclaim-core | try! | one arm (pass only, fail never) |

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
| (top) | 132 |

## Per simulation (cumulative executed expressions of ccd016-swap-vault-mia-v2)

| sim | txs | before | after |
|---|---|---|---|
| `00c2dd49` | 21 | 0 | 214 |
| `0102325a` | 29 | 214 | 214 |
| `03090f9b` | 74 | 214 | 920 |
| `09e8a034` | 10 | 920 | 945 |
| `0de8d763` | 49 | 945 | 964 |
| `30f5cdcd` | 150 | 964 | 977 |
| `406fe670` | 15 | 977 | 978 |
| `489fc28a` | 26 | 978 | 1111 |
| `4b9ca601` | 34 | 1111 | 1112 |
| `4cb68fc7` | 14 | 1112 | 1112 |
| `4ffc7545` | 10 | 1112 | 1112 |
| `643c9bfa` | 18 | 1112 | 1112 |
| `6e9f7cd0` | 29 | 1112 | 1112 |
| `7f979057` | 13 | 1112 | 1112 |
| `8125e718` | 31 | 1112 | 1112 |
| `92789369` | 78 | 1112 | 1119 |
| `9385c068` | 49 | 1119 | 1119 |
| `9d08a95a` | 15 | 1119 | 1119 |
| `a690b8ca` | 110 | 1119 | 1119 |
| `bb075db9` | 80 | 1119 | 1119 |
| `c57cc7ff` | 14 | 1119 | 1119 |
| `c85ed805` | 20 | 1119 | 1119 |
| `cf9682a5` | 6 | 1119 | 1119 |
| `e4612e98` | 10 | 1119 | 1119 |
| `e9b4d724` | 22 | 1119 | 1139 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar at 2044de0, sha256 `9ad9cb18b416d9fbecaa507a54332dcfcc5a27f24216fd2a7a3ec46e36db0c79`. Only deployments with that exact code are counted.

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
| `00c2dd49` | ccd016-swap-vault-mia-v2 |
| `0102325a` | none |
| `03090f9b` | ccd016-swap-vault-mia-v2 |
| `09e8a034` | ccd016-swap-vault-mia-v2 |
| `0de8d763` | ccd016-swap-vault-mia-v2 |
| `30f5cdcd` | ccd016-swap-vault-mia-v2 |
| `406fe670` | ccd016-swap-vault-mia-v2 |
| `489fc28a` | ccd016-swap-vault-mia-v2 |
| `4b9ca601` | ccd016-swap-vault-mia-v2 |
| `4cb68fc7` | ccd016-swap-vault-mia-v2 |
| `4ffc7545` | ccd016-swap-vault-mia-v2 |
| `643c9bfa` | ccd016-swap-vault-mia-v2 |
| `6e9f7cd0` | ccd016-swap-vault-mia-v2 |
| `7f979057` | ccd016-swap-vault-mia-v2 |
| `8125e718` | ccd016-swap-vault-mia-v2 |
| `92789369` | ccd016-swap-vault-mia-v2 |
| `9385c068` | ccd016-swap-vault-mia-v2 |
| `9d08a95a` | ccd016-swap-vault-mia-v2 |
| `a690b8ca` | none |
| `bb075db9` | none |
| `c57cc7ff` | ccd016-swap-vault-mia-v2 |
| `c85ed805` | ccd016-swap-vault-mia-v2 |
| `cf9682a5` | none |
| `e4612e98` | ccd016-swap-vault-mia-v2 |
| `e9b4d724` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@06d81b882c6b | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@4eac2e8c121f | 1 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| ccip028-activate-mia-fair-redemption@3512c08bb918 | 12 |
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
| sim-neg-v-1@288280a5dbca | 1 |
| sim-neg-v-2@eb5542420766 | 1 |
| sim-neg-v-3@6d951558d4db | 1 |
| sim-neg-v-4@fcdc8126c03f | 1 |
| sim-neg-v-5@33e89b321bcd | 1 |
| sim-neg-v-6@fd827c854eba | 1 |
| sim-neg-v-7@04792656b907 | 1 |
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

