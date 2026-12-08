# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-redemption-book-mia-stx.clar --contract ccd015-redemption-book-mia-stx --clarity 7 --by-source --md --sims $IDS \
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
| `03a1973e` | 22 | 0 | 0 |
| `0f28b264` | 18 | 0 | 91 |
| `21c28a0e` | 74 | 91 | 91 |
| `5686c3aa` | 80 | 91 | 531 |
| `58ea6f23` | 78 | 531 | 531 |
| `64c52763` | 110 | 531 | 558 |
| `666fabf4` | 49 | 558 | 558 |
| `6bf1de44` | 20 | 558 | 583 |
| `71ccfec9` | 13 | 583 | 588 |
| `757118f7` | 21 | 588 | 588 |
| `7caa49f1` | 10 | 588 | 588 |
| `82626661` | 29 | 588 | 588 |
| `8cc128d2` | 49 | 588 | 588 |
| `900969e1` | 6 | 588 | 588 |
| `9234d431` | 14 | 588 | 588 |
| `9b0e07f6` | 15 | 588 | 588 |
| `9ccb455d` | 10 | 588 | 588 |
| `b24188ef` | 15 | 588 | 588 |
| `cadfa9e2` | 29 | 588 | 588 |
| `d08e7b4b` | 150 | 588 | 588 |
| `d601ca0f` | 34 | 588 | 588 |
| `d80e3e66` | 10 | 588 | 588 |
| `eb2da712` | 31 | 588 | 588 |
| `f0fb58ff` | 14 | 588 | 588 |
| `ffe53e46` | 26 | 588 | 588 |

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
| `03a1973e` | ccd015-redemption-book-mia-stx |
| `0f28b264` | ccd015-redemption-book-mia-stx |
| `21c28a0e` | ccd015-redemption-book-mia-stx |
| `5686c3aa` | ccd015-redemption-book-mia-stx |
| `58ea6f23` | ccd015-redemption-book-mia-stx |
| `64c52763` | ccd015-redemption-book-mia-stx |
| `666fabf4` | ccd015-redemption-book-mia-stx |
| `6bf1de44` | ccd015-redemption-book-mia-stx |
| `71ccfec9` | ccd015-redemption-book-mia-stx |
| `757118f7` | ccd015-redemption-book-mia-stx |
| `7caa49f1` | ccd015-redemption-book-mia-stx |
| `82626661` | none |
| `8cc128d2` | ccd015-redemption-book-mia-stx |
| `900969e1` | ccd015-redemption-book-mia-stx |
| `9234d431` | ccd015-redemption-book-mia-stx |
| `9b0e07f6` | ccd015-redemption-book-mia-stx |
| `9ccb455d` | ccd015-redemption-book-mia-stx |
| `b24188ef` | ccd015-redemption-book-mia-stx |
| `cadfa9e2` | ccd015-redemption-book-mia-stx |
| `d08e7b4b` | ccd015-redemption-book-mia-stx |
| `d601ca0f` | ccd015-redemption-book-mia-stx |
| `d80e3e66` | ccd015-redemption-book-mia-stx |
| `eb2da712` | ccd015-redemption-book-mia-stx |
| `f0fb58ff` | ccd015-redemption-book-mia-stx |
| `ffe53e46` | ccd015-redemption-book-mia-stx |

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

