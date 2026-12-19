# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-19, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at d038b62: 25 simulations, 998 transactions (41 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 22 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from the tracked `results/`). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

| metric | value |
|---|---|
| expressions executed / total | 41 / 48 (85.4%) |
| code lines touched / total | 31 / 35 (88.6%) |
| function body lines touched / total (top-level definitions excluded) | 31 / 31 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 17: 2 full, 15 partial, 0 never reached |

## Branches with one arm never taken (15)

| line | function | kind | state |
|---|---|---|---|
| 26 | execute | try! | one arm (pass only, fail never) |
| 32 | execute | try! | one arm (pass only, fail never) |
| 35 | execute | try! | one arm (pass only, fail never) |
| 42 | execute | try! | one arm (pass only, fail never) |
| 43 | execute | try! | one arm (pass only, fail never) |
| 44 | execute | try! | one arm (pass only, fail never) |
| 45 | execute | try! | one arm (pass only, fail never) |
| 46 | execute | try! | one arm (pass only, fail never) |
| 47 | execute | try! | one arm (pass only, fail never) |
| 48 | execute | try! | one arm (pass only, fail never) |
| 49 | execute | try! | one arm (pass only, fail never) |
| 50 | execute | try! | one arm (pass only, fail never) |
| 56 | execute | try! | one arm (pass only, fail never) |
| 57 | execute | try! | one arm (pass only, fail never) |
| 58 | execute | try! | one arm (pass only, fail never) |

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
| `0f1ca80f` | 34 | 0 | 0 |
| `161a0e6a` | 18 | 0 | 68 |
| `184b6cb1` | 14 | 68 | 68 |
| `1bc418aa` | 49 | 68 | 68 |
| `3e2076e0` | 10 | 68 | 68 |
| `43fa824d` | 22 | 68 | 68 |
| `4a6926ce` | 14 | 68 | 68 |
| `5bd45474` | 78 | 68 | 68 |
| `60cb3d34` | 10 | 68 | 68 |
| `683fcc38` | 26 | 68 | 68 |
| `6df0feee` | 15 | 68 | 68 |
| `790f9258` | 14 | 68 | 68 |
| `827027b8` | 18 | 68 | 68 |
| `88c74274` | 28 | 68 | 70 |
| `8abbff19` | 10 | 70 | 70 |
| `a57b51ee` | 150 | 70 | 70 |
| `a9f1a843` | 212 | 70 | 70 |
| `b2acaccb` | 31 | 70 | 70 |
| `b37d65e2` | 46 | 70 | 70 |
| `b3a95827` | 20 | 70 | 70 |
| `bfa8d4d6` | 29 | 70 | 70 |
| `c3624026` | 6 | 70 | 70 |
| `de822348` | 49 | 70 | 70 |
| `ec62dc49` | 21 | 70 | 70 |
| `f72b599e` | 74 | 70 | 70 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at d038b62, sha256 `df4e3bf741a64c674fc57bb8e3d109e050cfa78679b3c701df9338e1f88bf7d0`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 998 |
| no trace returned by stxer | 41 |
| trace decode errors | 0 |
| calls to a counted market instance | 17 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `0f1ca80f` | none |
| `161a0e6a` | ccip028-activate-mia-fair-redemption |
| `184b6cb1` | ccip028-activate-mia-fair-redemption |
| `1bc418aa` | none |
| `3e2076e0` | ccip028-activate-mia-fair-redemption |
| `43fa824d` | none |
| `4a6926ce` | ccip028-activate-mia-fair-redemption |
| `5bd45474` | ccip028-activate-mia-fair-redemption |
| `60cb3d34` | ccip028-activate-mia-fair-redemption |
| `683fcc38` | none |
| `6df0feee` | none |
| `790f9258` | ccip028-activate-mia-fair-redemption |
| `827027b8` | ccip028-activate-mia-fair-redemption |
| `88c74274` | ccip028-activate-mia-fair-redemption |
| `8abbff19` | ccip028-activate-mia-fair-redemption |
| `a57b51ee` | none |
| `a9f1a843` | ccip028-activate-mia-fair-redemption |
| `b2acaccb` | none |
| `b37d65e2` | ccip028-activate-mia-fair-redemption |
| `b3a95827` | ccip028-activate-mia-fair-redemption |
| `bfa8d4d6` | none |
| `c3624026` | none |
| `de822348` | none |
| `ec62dc49` | ccip028-activate-mia-fair-redemption |
| `f72b599e` | none |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@b913115cd32e | 1 |
| ccd015-redemption-book-mia-stx@fd682c8853c9 | 24 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 23 |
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
