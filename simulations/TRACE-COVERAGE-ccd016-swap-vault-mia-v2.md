# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-09, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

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
| `00ae88ef` | 6 | 0 | 0 |
| `02be2517` | 29 | 0 | 0 |
| `0ed4f789` | 74 | 0 | 812 |
| `177cdf83` | 10 | 812 | 860 |
| `1847a06b` | 150 | 860 | 873 |
| `20a500e6` | 110 | 873 | 873 |
| `24cbd943` | 13 | 873 | 873 |
| `26f8e087` | 20 | 873 | 873 |
| `2a230cfa` | 22 | 873 | 1007 |
| `3cae8a08` | 80 | 1007 | 1007 |
| `5045640e` | 78 | 1007 | 1045 |
| `5366089a` | 15 | 1045 | 1046 |
| `59b96211` | 10 | 1046 | 1061 |
| `6927d51a` | 49 | 1061 | 1077 |
| `6c441649` | 34 | 1077 | 1078 |
| `804f6964` | 14 | 1078 | 1078 |
| `8adc9f79` | 14 | 1078 | 1078 |
| `9891db28` | 15 | 1078 | 1078 |
| `b839a8ce` | 31 | 1078 | 1078 |
| `c554d03d` | 18 | 1078 | 1078 |
| `ce210f51` | 10 | 1078 | 1078 |
| `d0d0fe88` | 21 | 1078 | 1119 |
| `e479d04f` | 29 | 1119 | 1119 |
| `e78479eb` | 26 | 1119 | 1120 |
| `fe4c6550` | 49 | 1120 | 1120 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar, sha256 `c300ab4a58395cb9564aaaa7c4388314154684d7c00a1b353a7dd23534074601`. Only deployments with that exact code are counted.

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
| `00ae88ef` | none |
| `02be2517` | none |
| `0ed4f789` | ccd016-swap-vault-mia-v2 |
| `177cdf83` | ccd016-swap-vault-mia-v2 |
| `1847a06b` | ccd016-swap-vault-mia-v2 |
| `20a500e6` | none |
| `24cbd943` | ccd016-swap-vault-mia-v2 |
| `26f8e087` | ccd016-swap-vault-mia-v2 |
| `2a230cfa` | ccd016-swap-vault-mia-v2 |
| `3cae8a08` | none |
| `5045640e` | ccd016-swap-vault-mia-v2 |
| `5366089a` | ccd016-swap-vault-mia-v2 |
| `59b96211` | ccd016-swap-vault-mia-v2 |
| `6927d51a` | ccd016-swap-vault-mia-v2 |
| `6c441649` | ccd016-swap-vault-mia-v2 |
| `804f6964` | ccd016-swap-vault-mia-v2 |
| `8adc9f79` | ccd016-swap-vault-mia-v2 |
| `9891db28` | ccd016-swap-vault-mia-v2 |
| `b839a8ce` | ccd016-swap-vault-mia-v2 |
| `c554d03d` | ccd016-swap-vault-mia-v2 |
| `ce210f51` | ccd016-swap-vault-mia-v2 |
| `d0d0fe88` | ccd016-swap-vault-mia-v2 |
| `e479d04f` | ccd016-swap-vault-mia-v2 |
| `e78479eb` | ccd016-swap-vault-mia-v2 |
| `fe4c6550` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@06d81b882c6b | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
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
