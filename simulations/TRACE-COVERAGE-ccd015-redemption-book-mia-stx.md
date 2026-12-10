# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-10, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at ea212c9: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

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
| `04d6785a` | 14 | 0 | 91 |
| `0ad24189` | 80 | 91 | 531 |
| `16c74c7a` | 15 | 531 | 531 |
| `18b69382` | 13 | 531 | 536 |
| `2a6ff42c` | 10 | 536 | 536 |
| `40dbf05f` | 34 | 536 | 536 |
| `42a918e5` | 49 | 536 | 536 |
| `5116c7b3` | 18 | 536 | 536 |
| `55076bc9` | 22 | 536 | 536 |
| `5fdca965` | 29 | 536 | 536 |
| `5fdce0b3` | 29 | 536 | 541 |
| `6a8f9c45` | 49 | 541 | 541 |
| `7a8a111b` | 26 | 541 | 541 |
| `86cdcbc5` | 31 | 541 | 541 |
| `870edb89` | 20 | 541 | 561 |
| `8e119c29` | 14 | 561 | 561 |
| `8e9aa4f7` | 15 | 561 | 561 |
| `96bf0318` | 21 | 561 | 561 |
| `d5e6d4a4` | 150 | 561 | 561 |
| `dea122dc` | 10 | 561 | 561 |
| `eb0dc9f4` | 6 | 561 | 561 |
| `eddfcf22` | 10 | 561 | 561 |
| `f3127bec` | 110 | 561 | 588 |
| `f8bc55bc` | 74 | 588 | 588 |
| `fc4d0bee` | 78 | 588 | 588 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at ea212c9, sha256 `06d81b882c6b07a73564978e07d6f65151e80300af38f49ae7b9090a55306a79`. Only deployments with that exact code are counted.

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
| `04d6785a` | ccd015-redemption-book-mia-stx |
| `0ad24189` | ccd015-redemption-book-mia-stx |
| `16c74c7a` | ccd015-redemption-book-mia-stx |
| `18b69382` | ccd015-redemption-book-mia-stx |
| `2a6ff42c` | ccd015-redemption-book-mia-stx |
| `40dbf05f` | ccd015-redemption-book-mia-stx |
| `42a918e5` | ccd015-redemption-book-mia-stx |
| `5116c7b3` | ccd015-redemption-book-mia-stx |
| `55076bc9` | ccd015-redemption-book-mia-stx |
| `5fdca965` | none |
| `5fdce0b3` | ccd015-redemption-book-mia-stx |
| `6a8f9c45` | ccd015-redemption-book-mia-stx |
| `7a8a111b` | ccd015-redemption-book-mia-stx |
| `86cdcbc5` | ccd015-redemption-book-mia-stx |
| `870edb89` | ccd015-redemption-book-mia-stx |
| `8e119c29` | ccd015-redemption-book-mia-stx |
| `8e9aa4f7` | ccd015-redemption-book-mia-stx |
| `96bf0318` | ccd015-redemption-book-mia-stx |
| `d5e6d4a4` | ccd015-redemption-book-mia-stx |
| `dea122dc` | ccd015-redemption-book-mia-stx |
| `eb0dc9f4` | ccd015-redemption-book-mia-stx |
| `eddfcf22` | ccd015-redemption-book-mia-stx |
| `f3127bec` | ccd015-redemption-book-mia-stx |
| `f8bc55bc` | ccd015-redemption-book-mia-stx |
| `fc4d0bee` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 21 |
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
