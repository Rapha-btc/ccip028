# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-19, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar at be68f7d: 25 simulations, 998 transactions (41 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 22 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from the tracked `results/`). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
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
| 1016 | current-mid | asserts! | one arm (pass only, fail never) |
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
| `0f1ca80f` | 34 | 0 | 401 |
| `161a0e6a` | 18 | 401 | 505 |
| `184b6cb1` | 14 | 505 | 543 |
| `1bc418aa` | 49 | 543 | 598 |
| `3e2076e0` | 10 | 598 | 599 |
| `43fa824d` | 22 | 599 | 738 |
| `4a6926ce` | 14 | 738 | 738 |
| `5bd45474` | 78 | 738 | 923 |
| `60cb3d34` | 10 | 923 | 923 |
| `683fcc38` | 26 | 923 | 925 |
| `6df0feee` | 15 | 925 | 970 |
| `790f9258` | 14 | 970 | 970 |
| `827027b8` | 18 | 970 | 983 |
| `88c74274` | 28 | 983 | 983 |
| `8abbff19` | 10 | 983 | 983 |
| `a57b51ee` | 150 | 983 | 987 |
| `a9f1a843` | 212 | 987 | 987 |
| `b2acaccb` | 31 | 987 | 995 |
| `b37d65e2` | 46 | 995 | 995 |
| `b3a95827` | 20 | 995 | 995 |
| `bfa8d4d6` | 29 | 995 | 995 |
| `c3624026` | 6 | 995 | 995 |
| `de822348` | 49 | 995 | 1003 |
| `ec62dc49` | 21 | 1003 | 1044 |
| `f72b599e` | 74 | 1044 | 1120 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar at be68f7d, sha256 `c300ab4a58395cb9564aaaa7c4388314154684d7c00a1b353a7dd23534074601`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 998 |
| no trace returned by stxer | 41 |
| trace decode errors | 0 |
| calls to a counted market instance | 176 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `0f1ca80f` | ccd016-swap-vault-mia-v2 |
| `161a0e6a` | ccd016-swap-vault-mia-v2 |
| `184b6cb1` | ccd016-swap-vault-mia-v2 |
| `1bc418aa` | ccd016-swap-vault-mia-v2 |
| `3e2076e0` | ccd016-swap-vault-mia-v2 |
| `43fa824d` | ccd016-swap-vault-mia-v2 |
| `4a6926ce` | ccd016-swap-vault-mia-v2 |
| `5bd45474` | ccd016-swap-vault-mia-v2 |
| `60cb3d34` | ccd016-swap-vault-mia-v2 |
| `683fcc38` | ccd016-swap-vault-mia-v2 |
| `6df0feee` | ccd016-swap-vault-mia-v2 |
| `790f9258` | ccd016-swap-vault-mia-v2 |
| `827027b8` | ccd016-swap-vault-mia-v2 |
| `88c74274` | ccd016-swap-vault-mia-v2 |
| `8abbff19` | ccd016-swap-vault-mia-v2 |
| `a57b51ee` | ccd016-swap-vault-mia-v2 |
| `a9f1a843` | ccd016-swap-vault-mia-v2 |
| `b2acaccb` | ccd016-swap-vault-mia-v2 |
| `b37d65e2` | ccd016-swap-vault-mia-v2 |
| `b3a95827` | ccd016-swap-vault-mia-v2 |
| `bfa8d4d6` | none |
| `c3624026` | none |
| `de822348` | ccd016-swap-vault-mia-v2 |
| `ec62dc49` | ccd016-swap-vault-mia-v2 |
| `f72b599e` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@b913115cd32e | 1 |
| ccd015-redemption-book-mia-stx@fd682c8853c9 | 24 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| ccip028-activate-mia-fair-redemption@df4e3bf741a6 | 14 |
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
| sim-neg-v-1@c1a8b1877fcf | 1 |
| sim-neg-v-2@c2bb4d3cf26f | 1 |
| sim-neg-v-3@acb52e736058 | 1 |
| sim-neg-v-4@c1aa4b74f0f9 | 1 |
| sim-neg-v-5@a918cbf59730 | 1 |
| sim-neg-v-6@fbe4f52f8239 | 1 |
| sim-neg-v-7@aa9c77a0d903 | 1 |
| sim-neg-v-band-1@1cb6b8835b4f | 1 |
| sim-neg-v-dia-split@c568d1d37685 | 1 |
| sim-neg-v-recall-empty@bded9a96b1b4 | 1 |
| sim-neg-v-slippage-0@528a4e94970d | 1 |
| sim-neg-v-spread-51@cec8a8bebf8c | 1 |
| sim-neg-v-trim-500@68a6675e9d8f | 1 |
| sim-stx-send@ee7fd5652ae8 | 5 |
| test-pool-recall-stx@70d483226f01 | 1 |
| test-recall-fixed@b139bb0e9554 | 1 |
| test-recall-plain@a4316bf7d4a0 | 1 |
| test-recall-stx-empty@70d483226f01 | 1 |
| test-recall-stx@70d483226f01 | 1 |
| test-sweep-empty@a524fda62337 | 1 |
| test-sweep@a524fda62337 | 1 |
