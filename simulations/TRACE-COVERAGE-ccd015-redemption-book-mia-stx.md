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
| code lines touched / total | 214 / 274 (78.1%) |
| function body lines touched / total (top-level definitions excluded) | 214 / 241 (88.8%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 54: 35 full, 18 partial, 1 never reached |

## Branches with one arm never taken (18)

| line | function | kind | state |
|---|---|---|---|
| 156 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 157 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 185 | update-par | unwrap! | one arm (pass only, fail never) |
| 187 | update-par | asserts! | one arm (pass only, fail never) |
| 226 | place-offer | unwrap-panic | one arm (pass only, fail never) |
| 232 | place-offer | try! | one arm (pass only, fail never) |
| 319 | cancel-offer | try! | one arm (pass only, fail never) |
| 319 | cancel-offer | unwrap-panic | one arm (pass only, fail never) |
| 348 | cross-book | try! | one arm (pass only, fail never) |
| 362 | cross-book | try! | one arm (pass only, fail never) |
| 363 | cross-book | try! | one arm (pass only, fail never) |
| 445 | calculate-par | if | one arm (else only) |
| 477 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 481 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 515 | push-rec | unwrap-panic | one arm (pass only, fail never) |
| 577 | refund-rec | try! | one arm (pass only, fail never) |
| 658 | settle-step | unwrap-panic | one arm (pass only, fail never) |
| 669 | settle-step | unwrap-panic | one arm (pass only, fail never) |

## Branch nodes never reached (1)

| line | function | kind |
|---|---|---|
| 548 | find-owner-step | if |

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 47, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 65, 66, 67, 68, 73, 78, 83, 85, 94, 98, 99, 102, 104, 105, 106, 107, 108, 109, 111, 112 |
| get-info | 488, 489, 490, 491, 492, 493, 495, 496, 497 |
| get-offer | 423, 424, 425, 426 |
| find-owner-step | 548, 549, 550 |
| sum-step | 565, 566, 567 |
| get-book-totals | 432, 433, 434 |
| callback | 132 |
| get-par-ustx | 402 |
| get-par-ustx-per-1m-mia | 407 |
| get-offer-book | 415 |
| get-offer-count | 419 |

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
| `071d27b4` | 20 | 0 | 119 |
| `131731b5` | 10 | 119 | 119 |
| `21e9ffcf` | 150 | 119 | 119 |
| `244e4e20` | 31 | 119 | 119 |
| `2ba53f85` | 34 | 119 | 119 |
| `2dbd33c3` | 6 | 119 | 119 |
| `38df784f` | 21 | 119 | 119 |
| `3e6fcfba` | 14 | 119 | 119 |
| `67242b06` | 14 | 119 | 119 |
| `6d993b98` | 49 | 119 | 119 |
| `7439b2e9` | 22 | 119 | 119 |
| `7ddc524c` | 15 | 119 | 310 |
| `834335d6` | 29 | 310 | 445 |
| `8ae5fff9` | 18 | 445 | 445 |
| `8cdc958f` | 10 | 445 | 445 |
| `9c6aa5d6` | 78 | 445 | 445 |
| `b4675499` | 10 | 445 | 445 |
| `b7f02929` | 49 | 445 | 445 |
| `c9293e19` | 29 | 445 | 445 |
| `ca263ab2` | 110 | 445 | 562 |
| `ccfbb69e` | 15 | 562 | 562 |
| `d526f852` | 13 | 562 | 562 |
| `e254fc4b` | 80 | 562 | 588 |
| `fc8e759d` | 26 | 588 | 588 |
| `fd28c3f7` | 74 | 588 | 588 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at 1d9fc01, sha256 `602cbbb70150cc607b772f14a85cdac3dd6e1bfd97ccf733bd4399b8119c40f4`. Only deployments with that exact code are counted.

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
| `071d27b4` | ccd015-redemption-book-mia-stx |
| `131731b5` | ccd015-redemption-book-mia-stx |
| `21e9ffcf` | ccd015-redemption-book-mia-stx |
| `244e4e20` | ccd015-redemption-book-mia-stx |
| `2ba53f85` | ccd015-redemption-book-mia-stx |
| `2dbd33c3` | ccd015-redemption-book-mia-stx |
| `38df784f` | ccd015-redemption-book-mia-stx |
| `3e6fcfba` | ccd015-redemption-book-mia-stx |
| `67242b06` | ccd015-redemption-book-mia-stx |
| `6d993b98` | ccd015-redemption-book-mia-stx |
| `7439b2e9` | ccd015-redemption-book-mia-stx |
| `7ddc524c` | ccd015-redemption-book-mia-stx |
| `834335d6` | ccd015-redemption-book-mia-stx |
| `8ae5fff9` | ccd015-redemption-book-mia-stx |
| `8cdc958f` | ccd015-redemption-book-mia-stx |
| `9c6aa5d6` | ccd015-redemption-book-mia-stx |
| `b4675499` | ccd015-redemption-book-mia-stx |
| `b7f02929` | ccd015-redemption-book-mia-stx |
| `c9293e19` | none |
| `ca263ab2` | ccd015-redemption-book-mia-stx |
| `ccfbb69e` | ccd015-redemption-book-mia-stx |
| `d526f852` | ccd015-redemption-book-mia-stx |
| `e254fc4b` | ccd015-redemption-book-mia-stx |
| `fc8e759d` | ccd015-redemption-book-mia-stx |
| `fd28c3f7` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@8a4f73b68fc6 | 21 |
| ccd016-swap-vault-mia-v2@e31883533dc9 | 1 |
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
| sim-neg-v-1@b0b2979b79bc | 1 |
| sim-neg-v-2@7bacf342ef50 | 1 |
| sim-neg-v-3@02a6297e4d3c | 1 |
| sim-neg-v-4@36d1b7b8ea08 | 1 |
| sim-neg-v-5@80eb57279e27 | 1 |
| sim-neg-v-6@726d2dd550f2 | 1 |
| sim-neg-v-7@b6ef84ab9148 | 1 |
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

