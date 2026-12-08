# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). The regenerate command writes the tool output only, without this paragraph. A sim counts only where it deployed the exact pinned bytes. Regenerate after `npm run sim`:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-redemption-book-mia-stx.clar --contract ccd015-redemption-book-mia-stx --clarity 6 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md
```

| metric | value |
|---|---|
| expressions executed / total | 330 / 450 (73.3%) |
| code lines touched / total | 174 / 223 (78.0%) |
| function body lines touched / total (top-level definitions excluded) | 174 / 192 (90.6%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 54: 35 full, 18 partial, 1 never reached |

## Branches with one arm never taken (18)

| line | function | kind | state |
|---|---|---|---|
| 146 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 147 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 166 | update-par | unwrap! | one arm (pass only, fail never) |
| 168 | update-par | asserts! | one arm (pass only, fail never) |
| 197 | place-offer | unwrap-panic | one arm (pass only, fail never) |
| 202 | place-offer | try! | one arm (pass only, fail never) |
| 258 | cancel-offer | try! | one arm (pass only, fail never) |
| 258 | cancel-offer | unwrap-panic | one arm (pass only, fail never) |
| 284 | cross-book | try! | one arm (pass only, fail never) |
| 297 | cross-book | try! | one arm (pass only, fail never) |
| 298 | cross-book | try! | one arm (pass only, fail never) |
| 357 | calculate-par | if | one arm (else only) |
| 391 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 393 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 418 | push-rec | unwrap-panic | one arm (pass only, fail never) |
| 445 | refund-rec | try! | one arm (pass only, fail never) |
| 500 | settle-step | unwrap-panic | one arm (pass only, fail never) |
| 511 | settle-step | unwrap-panic | one arm (pass only, fail never) |

## Branch nodes never reached (1)

| line | function | kind |
|---|---|---|
| 430 | find-owner-step | if |

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 47, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 65, 66, 67, 68, 73, 78, 83, 85, 94, 98, 99, 102, 104, 105, 106, 108, 110, 111 |
| get-info | 399, 400, 401, 402, 403, 404, 406, 407, 408 |
| find-owner-step | 430, 431, 432 |
| callback | 125 |
| get-par-ustx | 327 |
| get-par-ustx-per-1m-mia | 332 |
| get-offer | 344 |
| sum-step | 440 |
| get-book-totals | 347 |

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
| `06ead5b7` | 14 | 0 | 91 |
| `0907a9cf` | 78 | 91 | 91 |
| `0be4d4a2` | 14 | 91 | 91 |
| `12e47d66` | 31 | 91 | 91 |
| `1d08724c` | 22 | 91 | 91 |
| `1f00ae1a` | 18 | 91 | 91 |
| `22a0b5a1` | 29 | 91 | 91 |
| `22ce026a` | 10 | 91 | 91 |
| `2475c595` | 26 | 91 | 91 |
| `4d455cf3` | 21 | 91 | 91 |
| `50142e76` | 74 | 91 | 91 |
| `52117a87` | 80 | 91 | 531 |
| `5938b1a2` | 20 | 531 | 556 |
| `6300e680` | 49 | 556 | 556 |
| `6c0294e6` | 29 | 556 | 561 |
| `7172ed27` | 6 | 561 | 561 |
| `80f9082c` | 110 | 561 | 588 |
| `97500824` | 13 | 588 | 588 |
| `9c19b95f` | 34 | 588 | 588 |
| `9d783eb7` | 10 | 588 | 588 |
| `a0a8b6f8` | 15 | 588 | 588 |
| `abd3ffdf` | 150 | 588 | 588 |
| `e4f0e93f` | 49 | 588 | 588 |
| `ecf34365` | 10 | 588 | 588 |
| `f3480f21` | 15 | 588 | 588 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at 1d9fc01, sha256 `8982d30e17db7f92cd8cdb902464d508aaa65ca389dac6bd0920a3e694c3f34a`. Only deployments with that exact code are counted.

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
| `06ead5b7` | ccd015-redemption-book-mia-stx |
| `0907a9cf` | ccd015-redemption-book-mia-stx |
| `0be4d4a2` | ccd015-redemption-book-mia-stx |
| `12e47d66` | ccd015-redemption-book-mia-stx |
| `1d08724c` | ccd015-redemption-book-mia-stx |
| `1f00ae1a` | ccd015-redemption-book-mia-stx |
| `22a0b5a1` | none |
| `22ce026a` | ccd015-redemption-book-mia-stx |
| `2475c595` | ccd015-redemption-book-mia-stx |
| `4d455cf3` | ccd015-redemption-book-mia-stx |
| `50142e76` | ccd015-redemption-book-mia-stx |
| `52117a87` | ccd015-redemption-book-mia-stx |
| `5938b1a2` | ccd015-redemption-book-mia-stx |
| `6300e680` | ccd015-redemption-book-mia-stx |
| `6c0294e6` | ccd015-redemption-book-mia-stx |
| `7172ed27` | ccd015-redemption-book-mia-stx |
| `80f9082c` | ccd015-redemption-book-mia-stx |
| `97500824` | ccd015-redemption-book-mia-stx |
| `9c19b95f` | ccd015-redemption-book-mia-stx |
| `9d783eb7` | ccd015-redemption-book-mia-stx |
| `a0a8b6f8` | ccd015-redemption-book-mia-stx |
| `abd3ffdf` | ccd015-redemption-book-mia-stx |
| `e4f0e93f` | ccd015-redemption-book-mia-stx |
| `ecf34365` | ccd015-redemption-book-mia-stx |
| `f3480f21` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@b73604e285d9 | 1 |
| ccd016-swap-vault-mia-v2@0a56ce1f2b0f | 21 |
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
| sim-neg-v-1@6705135d318e | 1 |
| sim-neg-v-2@68995ac77da1 | 1 |
| sim-neg-v-3@fad4a3f80029 | 1 |
| sim-neg-v-4@399e11ef5bb3 | 1 |
| sim-neg-v-5@cf1d4c176200 | 1 |
| sim-neg-v-6@0c205d4486fe | 1 |
| sim-neg-v-7@f93b9724d044 | 1 |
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

