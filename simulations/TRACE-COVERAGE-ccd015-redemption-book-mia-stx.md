# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at 2044de0: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-redemption-book-mia-stx.clar --contract ccd015-redemption-book-mia-stx --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md
```

| metric | value |
|---|---|
| expressions executed / total | 330 / 450 (73.3%) |
| code lines touched / total | 214 / 274 (78.1%) |
| function body lines touched / total (top-level definitions excluded) | 214 / 241 (88.8%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 54: 35 full, 18 partial, 1 never reached |

## Branches with one arm never taken (18)

| line | function | kind | state |
|---|---|---|---|
| 122 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 123 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 149 | update-par | unwrap! | one arm (pass only, fail never) |
| 151 | update-par | asserts! | one arm (pass only, fail never) |
| 190 | place-offer | unwrap-panic | one arm (pass only, fail never) |
| 196 | place-offer | try! | one arm (pass only, fail never) |
| 283 | cancel-offer | try! | one arm (pass only, fail never) |
| 283 | cancel-offer | unwrap-panic | one arm (pass only, fail never) |
| 306 | cross-book | try! | one arm (pass only, fail never) |
| 320 | cross-book | try! | one arm (pass only, fail never) |
| 321 | cross-book | try! | one arm (pass only, fail never) |
| 397 | calculate-par | if | one arm (else only) |
| 423 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 427 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 461 | push-rec | unwrap-panic | one arm (pass only, fail never) |
| 523 | refund-rec | try! | one arm (pass only, fail never) |
| 599 | settle-step | unwrap-panic | one arm (pass only, fail never) |
| 610 | settle-step | unwrap-panic | one arm (pass only, fail never) |

## Branch nodes never reached (1)

| line | function | kind |
|---|---|---|
| 494 | find-owner-step | if |

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 26, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47, 49, 53, 56, 58, 63, 67, 68, 70, 72, 73, 74, 75, 76, 77, 79, 80 |
| get-info | 434, 435, 436, 437, 438, 439, 441, 442, 443 |
| get-offer | 375, 376, 377, 378 |
| find-owner-step | 494, 495, 496 |
| sum-step | 511, 512, 513 |
| get-book-totals | 384, 385, 386 |
| callback | 100 |
| get-par-ustx | 354 |
| get-par-ustx-per-1m-mia | 359 |
| get-offer-book | 367 |
| get-offer-count | 371 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 79 |
| get-info | 10 |
| find-owner-step | 7 |
| sum-step | 7 |
| get-offer | 4 |
| get-par-ustx | 3 |
| get-par-ustx-per-1m-mia | 3 |
| get-book-totals | 3 |
| get-offer-count | 2 |
| callback | 1 |
| get-offer-book | 1 |

## Per simulation (cumulative executed expressions of ccd015-redemption-book-mia-stx)

| sim | txs | before | after |
|---|---|---|---|
| `00c2dd49` | 21 | 0 | 91 |
| `0102325a` | 29 | 91 | 91 |
| `03090f9b` | 74 | 91 | 91 |
| `09e8a034` | 10 | 91 | 91 |
| `0de8d763` | 49 | 91 | 91 |
| `30f5cdcd` | 150 | 91 | 91 |
| `406fe670` | 15 | 91 | 91 |
| `489fc28a` | 26 | 91 | 91 |
| `4b9ca601` | 34 | 91 | 91 |
| `4cb68fc7` | 14 | 91 | 91 |
| `4ffc7545` | 10 | 91 | 91 |
| `643c9bfa` | 18 | 91 | 91 |
| `6e9f7cd0` | 29 | 91 | 321 |
| `7f979057` | 13 | 321 | 445 |
| `8125e718` | 31 | 445 | 445 |
| `92789369` | 78 | 445 | 445 |
| `9385c068` | 49 | 445 | 445 |
| `9d08a95a` | 15 | 445 | 466 |
| `a690b8ca` | 110 | 466 | 542 |
| `bb075db9` | 80 | 542 | 568 |
| `c57cc7ff` | 14 | 568 | 568 |
| `c85ed805` | 20 | 568 | 588 |
| `cf9682a5` | 6 | 588 | 588 |
| `e4612e98` | 10 | 588 | 588 |
| `e9b4d724` | 22 | 588 | 588 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at 2044de0, sha256 `06d81b882c6b07a73564978e07d6f65151e80300af38f49ae7b9090a55306a79`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 927 |
| no trace returned by stxer | 49 |
| trace decode errors | 0 |
| calls to a counted market instance | 141 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `00c2dd49` | ccd015-redemption-book-mia-stx |
| `0102325a` | none |
| `03090f9b` | ccd015-redemption-book-mia-stx |
| `09e8a034` | ccd015-redemption-book-mia-stx |
| `0de8d763` | ccd015-redemption-book-mia-stx |
| `30f5cdcd` | ccd015-redemption-book-mia-stx |
| `406fe670` | ccd015-redemption-book-mia-stx |
| `489fc28a` | ccd015-redemption-book-mia-stx |
| `4b9ca601` | ccd015-redemption-book-mia-stx |
| `4cb68fc7` | ccd015-redemption-book-mia-stx |
| `4ffc7545` | ccd015-redemption-book-mia-stx |
| `643c9bfa` | ccd015-redemption-book-mia-stx |
| `6e9f7cd0` | ccd015-redemption-book-mia-stx |
| `7f979057` | ccd015-redemption-book-mia-stx |
| `8125e718` | ccd015-redemption-book-mia-stx |
| `92789369` | ccd015-redemption-book-mia-stx |
| `9385c068` | ccd015-redemption-book-mia-stx |
| `9d08a95a` | ccd015-redemption-book-mia-stx |
| `a690b8ca` | ccd015-redemption-book-mia-stx |
| `bb075db9` | ccd015-redemption-book-mia-stx |
| `c57cc7ff` | ccd015-redemption-book-mia-stx |
| `c85ed805` | ccd015-redemption-book-mia-stx |
| `cf9682a5` | ccd015-redemption-book-mia-stx |
| `e4612e98` | ccd015-redemption-book-mia-stx |
| `e9b4d724` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@4eac2e8c121f | 1 |
| ccd016-swap-vault-mia-v2@9ad9cb18b416 | 21 |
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

