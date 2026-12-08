# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd016-swap-vault-mia-v2.clar --contract ccd016-swap-vault-mia-v2 --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md
```

| metric | value |
|---|---|
| expressions executed / total | 621 / 750 (82.8%) |
| code lines touched / total | 482 / 540 (89.3%) |
| function body lines touched / total (top-level definitions excluded) | 482 / 482 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 119: 84 full, 35 partial, 0 never reached |

## Branches with one arm never taken (35)

| line | function | kind | state |
|---|---|---|---|
| 346 | dao-recall-sbtc | unwrap-panic | one arm (pass only, fail never) |
| 349 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 350 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 364 | dao-reclaim | try! | one arm (pass only, fail never) |
| 378 | fund-from-treasury | unwrap! | one arm (pass only, fail never) |
| 470 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 471 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 509 | jing-place | try! | one arm (pass only, fail never) |
| 544 | jing-refloor | try! | one arm (pass only, fail never) |
| 545 | jing-refloor | try! | one arm (pass only, fail never) |
| 576 | jing-take | try! | one arm (pass only, fail never) |
| 630 | router-swap | try! | one arm (pass only, fail never) |
| 637 | router-swap | try! | one arm (pass only, fail never) |
| 645 | router-swap | asserts! | one arm (pass only, fail never) |
| 714 | router-swap-split | try! | one arm (pass only, fail never) |
| 739 | router-swap-split | asserts! | one arm (pass only, fail never) |
| 794 | router-swap-split-dia | try! | one arm (pass only, fail never) |
| 807 | router-swap-split-dia | asserts! | one arm (pass only, fail never) |
| 897 | get-status | unwrap-panic | one arm (pass only, fail never) |
| 941 | get-no-pyth-price | asserts! | one arm (pass only, fail never) |
| 950 | get-no-pyth-price | try! | one arm (pass only, fail never) |
| 969 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 976 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 993 | get-dia-price | try! | one arm (pass only, fail never) |
| 996 | get-dia-price | asserts! | one arm (pass only, fail never) |
| 1067 | sweep | try! | one arm (pass only, fail never) |
| 1068 | sweep | try! | one arm (pass only, fail never) |
| 1073 | sweep | try! | one arm (pass only, fail never) |
| 1074 | sweep | try! | one arm (pass only, fail never) |
| 1089 | sbtc-balance | unwrap-panic | one arm (pass only, fail never) |
| 1116 | current-mid | asserts! | one arm (pass only, fail never) |
| 1118 | current-mid | try! | one arm (pass only, fail never) |
| 1122 | current-mid | asserts! | one arm (pass only, fail never) |
| 1206 | reclaim-core | try! | one arm (pass only, fail never) |
| 1207 | reclaim-core | try! | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 98, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 129, 131, 132, 135, 137, 139, 140, 141, 143, 144, 147, 152, 157, 158, 159, 160, 163, 164, 165, 166, 167, 169, 171, 173, 177, 179, 191, 192, 195, 201, 204, 206, 208, 211, 213, 219, 220, 229 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 129 |

## Per simulation (cumulative executed expressions of ccd016-swap-vault-mia-v2)

| sim | txs | before | after |
|---|---|---|---|
| `03a1973e` | 22 | 0 | 302 |
| `0f28b264` | 18 | 302 | 408 |
| `21c28a0e` | 74 | 408 | 978 |
| `5686c3aa` | 80 | 978 | 978 |
| `58ea6f23` | 78 | 978 | 1011 |
| `64c52763` | 110 | 1011 | 1011 |
| `666fabf4` | 49 | 1011 | 1025 |
| `6bf1de44` | 20 | 1025 | 1025 |
| `71ccfec9` | 13 | 1025 | 1025 |
| `757118f7` | 21 | 1025 | 1066 |
| `7caa49f1` | 10 | 1066 | 1071 |
| `82626661` | 29 | 1071 | 1071 |
| `8cc128d2` | 49 | 1071 | 1087 |
| `900969e1` | 6 | 1087 | 1087 |
| `9234d431` | 14 | 1087 | 1087 |
| `9b0e07f6` | 15 | 1087 | 1088 |
| `9ccb455d` | 10 | 1088 | 1088 |
| `b24188ef` | 15 | 1088 | 1088 |
| `cadfa9e2` | 29 | 1088 | 1088 |
| `d08e7b4b` | 150 | 1088 | 1092 |
| `d601ca0f` | 34 | 1092 | 1093 |
| `d80e3e66` | 10 | 1093 | 1093 |
| `eb2da712` | 31 | 1093 | 1093 |
| `f0fb58ff` | 14 | 1093 | 1093 |
| `ffe53e46` | 26 | 1093 | 1094 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar at 1d9fc01, sha256 `0a56ce1f2b0f2a1e2578c0cf5019659a31c5a84c6b59314157d83a616d3f1c7a`. Only deployments with that exact code are counted.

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
| `03a1973e` | ccd016-swap-vault-mia-v2 |
| `0f28b264` | ccd016-swap-vault-mia-v2 |
| `21c28a0e` | ccd016-swap-vault-mia-v2 |
| `5686c3aa` | none |
| `58ea6f23` | ccd016-swap-vault-mia-v2 |
| `64c52763` | none |
| `666fabf4` | ccd016-swap-vault-mia-v2 |
| `6bf1de44` | ccd016-swap-vault-mia-v2 |
| `71ccfec9` | ccd016-swap-vault-mia-v2 |
| `757118f7` | ccd016-swap-vault-mia-v2 |
| `7caa49f1` | ccd016-swap-vault-mia-v2 |
| `82626661` | none |
| `8cc128d2` | ccd016-swap-vault-mia-v2 |
| `900969e1` | none |
| `9234d431` | ccd016-swap-vault-mia-v2 |
| `9b0e07f6` | ccd016-swap-vault-mia-v2 |
| `9ccb455d` | ccd016-swap-vault-mia-v2 |
| `b24188ef` | ccd016-swap-vault-mia-v2 |
| `cadfa9e2` | ccd016-swap-vault-mia-v2 |
| `d08e7b4b` | ccd016-swap-vault-mia-v2 |
| `d601ca0f` | ccd016-swap-vault-mia-v2 |
| `d80e3e66` | ccd016-swap-vault-mia-v2 |
| `eb2da712` | ccd016-swap-vault-mia-v2 |
| `f0fb58ff` | ccd016-swap-vault-mia-v2 |
| `ffe53e46` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@8982d30e17db | 24 |
| ccd015-redemption-book-mia-stx@b73604e285d9 | 1 |
| ccd016-swap-vault-mia-v2@7f26ee7c13e0 | 1 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| ccip028-activate-mia-fair-redemption@8826bc5d6abe | 12 |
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

