# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-19, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at d038b62: 25 simulations, 998 transactions (41 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 22 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from the tracked `results/`). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-redemption-book-mia-stx.clar --contract ccd015-redemption-book-mia-stx --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md
```

| metric | value |
|---|---|
| expressions executed / total | 467 / 635 (73.5%) |
| code lines touched / total | 336 / 441 (76.2%) |
| function body lines touched / total (top-level definitions excluded) | 336 / 385 (87.3%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 67: 31 full, 32 partial, 4 never reached |

## Branches with one arm never taken (32)

| line | function | kind | state |
|---|---|---|---|
| 192 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 193 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 208 | set-min-deposit | asserts! | one arm (pass only, fail never) |
| 220 | update-par | unwrap! | one arm (pass only, fail never) |
| 222 | update-par | asserts! | one arm (pass only, fail never) |
| 252 | deposit | asserts! | one arm (pass only, fail never) |
| 253 | deposit | asserts! | one arm (pass only, fail never) |
| 257 | deposit | try! | one arm (pass only, fail never) |
| 286 | withdraw | asserts! | one arm (pass only, fail never) |
| 290 | withdraw | try! | one arm (pass only, fail never) |
| 293 | withdraw | asserts! | one arm (pass only, fail never) |
| 294 | withdraw | try! | one arm (pass only, fail never) |
| 295 | withdraw | try! | one arm (pass only, fail never) |
| 318 | move | asserts! | one arm (pass only, fail never) |
| 319 | move | asserts! | one arm (pass only, fail never) |
| 320 | move | asserts! | one arm (pass only, fail never) |
| 322 | move | try! | one arm (pass only, fail never) |
| 326 | move | asserts! | one arm (pass only, fail never) |
| 358 | claim-for | try! | one arm (pass only, fail never) |
| 387 | clear | asserts! | one arm (pass only, fail never) |
| 388 | clear | asserts! | one arm (pass only, fail never) |
| 414 | clear | try! | one arm (pass only, fail never) |
| 415 | clear | try! | one arm (pass only, fail never) |
| 448 | pool-price | if | one arm (then only) |
| 537 | calculate-par | if | one arm (else only) |
| 563 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 567 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 596 | claim-step | match | one arm (then only) |
| 682 | compounded | if | one arm (then only) |
| 724 | settle | try! | one arm (pass only, fail never) |
| 725 | settle | try! | one arm (pass only, fail never) |
| 884 | apply-fill | if | one arm (then only) |

## Branch nodes never reached (4)

| line | function | kind |
|---|---|---|
| 502 | get-position | match |
| 522 | preview-clear | match |
| 684 | compounded | if |
| 892 | apply-fill | if |

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 39, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 58, 59, 61, 65, 68, 70, 74, 79, 82, 83, 84, 86, 88, 89, 92, 93, 95, 99, 100, 102, 105, 106, 110, 112, 113, 118, 119, 120, 121, 122, 126, 127, 128, 129, 130, 133, 134, 135, 136, 137, 138, 139 |
| apply-fill | 891, 892, 893, 894, 895, 896, 897, 901, 902, 903, 904, 905 |
| get-info | 574, 575, 576, 577, 578, 580, 581, 582, 583, 584, 585, 586 |
| preview-clear | 514, 515, 516, 518, 519, 520, 521, 522, 523, 524 |
| get-position | 502, 503, 504, 505, 506, 508 |
| compounded | 684, 685, 686 |
| get-pool | 490, 491 |
| callback | 160 |
| get-par-ustx | 456 |
| get-par-ustx-per-1m-mia | 461 |
| get-pools | 497 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 106 |
| apply-fill | 13 |
| get-info | 12 |
| preview-clear | 9 |
| compounded | 8 |
| get-position | 7 |
| get-pool | 5 |
| get-par-ustx | 3 |
| get-par-ustx-per-1m-mia | 3 |
| callback | 1 |
| get-pools | 1 |

## Per simulation (cumulative executed expressions of ccd015-redemption-book-mia-stx)

| sim | txs | before | after |
|---|---|---|---|
| `0f1ca80f` | 34 | 0 | 0 |
| `161a0e6a` | 18 | 0 | 122 |
| `184b6cb1` | 14 | 122 | 122 |
| `1bc418aa` | 49 | 122 | 122 |
| `3e2076e0` | 10 | 122 | 122 |
| `43fa824d` | 22 | 122 | 122 |
| `4a6926ce` | 14 | 122 | 611 |
| `5bd45474` | 78 | 611 | 611 |
| `60cb3d34` | 10 | 611 | 611 |
| `683fcc38` | 26 | 611 | 611 |
| `6df0feee` | 15 | 611 | 611 |
| `790f9258` | 14 | 611 | 611 |
| `827027b8` | 18 | 611 | 637 |
| `88c74274` | 28 | 637 | 789 |
| `8abbff19` | 10 | 789 | 789 |
| `a57b51ee` | 150 | 789 | 789 |
| `a9f1a843` | 212 | 789 | 831 |
| `b2acaccb` | 31 | 831 | 831 |
| `b37d65e2` | 46 | 831 | 865 |
| `b3a95827` | 20 | 865 | 866 |
| `bfa8d4d6` | 29 | 866 | 866 |
| `c3624026` | 6 | 866 | 866 |
| `de822348` | 49 | 866 | 866 |
| `ec62dc49` | 21 | 866 | 866 |
| `f72b599e` | 74 | 866 | 866 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at d038b62, sha256 `fd682c8853c9928dad52be88842a206efdfaa5d1fcea51545d4b2f930d60c8ad`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 998 |
| no trace returned by stxer | 41 |
| trace decode errors | 0 |
| calls to a counted market instance | 178 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `0f1ca80f` | ccd015-redemption-book-mia-stx |
| `161a0e6a` | ccd015-redemption-book-mia-stx |
| `184b6cb1` | ccd015-redemption-book-mia-stx |
| `1bc418aa` | ccd015-redemption-book-mia-stx |
| `3e2076e0` | ccd015-redemption-book-mia-stx |
| `43fa824d` | ccd015-redemption-book-mia-stx |
| `4a6926ce` | ccd015-redemption-book-mia-stx |
| `5bd45474` | ccd015-redemption-book-mia-stx |
| `60cb3d34` | ccd015-redemption-book-mia-stx |
| `683fcc38` | ccd015-redemption-book-mia-stx |
| `6df0feee` | ccd015-redemption-book-mia-stx |
| `790f9258` | ccd015-redemption-book-mia-stx |
| `827027b8` | ccd015-redemption-book-mia-stx |
| `88c74274` | ccd015-redemption-book-mia-stx |
| `8abbff19` | ccd015-redemption-book-mia-stx |
| `a57b51ee` | ccd015-redemption-book-mia-stx |
| `a9f1a843` | ccd015-redemption-book-mia-stx |
| `b2acaccb` | ccd015-redemption-book-mia-stx |
| `b37d65e2` | ccd015-redemption-book-mia-stx |
| `b3a95827` | ccd015-redemption-book-mia-stx |
| `bfa8d4d6` | none |
| `c3624026` | ccd015-redemption-book-mia-stx |
| `de822348` | ccd015-redemption-book-mia-stx |
| `ec62dc49` | ccd015-redemption-book-mia-stx |
| `f72b599e` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@b913115cd32e | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 23 |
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
