# Trace coverage: ccd015-redemption-book-mia-stx

From `simulations/trace-coverage.mjs` on 2026-12-22, source at contracts/extensions/ccd015-redemption-book-mia-stx.clar at 35b5d38: 41 simulations, 2020 transactions (78 without a trace), every evaluated expression read from the stxer debug traces.

The 41 simulations are every stxer fork id in `simulations/results/` (the book, proposal and vault runs; the dev pay, book and proposal are deployed by all of them). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-redemption-book-mia-stx.clar --contract ccd015-redemption-book-mia-stx --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md
```

| metric | value |
|---|---|
| expressions executed / total | 627 / 744 (84.3%) |
| code lines touched / total | 458 / 534 (85.8%) |
| function body lines touched / total (top-level definitions excluded) | 458 / 458 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 78: 56 full, 22 partial, 0 never reached |

## Branches with one arm never taken (22)

| line | function | kind | state |
|---|---|---|---|
| 232 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 233 | dao-recall-stx | try! | one arm (pass only, fail never) |
| 260 | update-par | unwrap! | one arm (pass only, fail never) |
| 263 | update-par | asserts! | one arm (pass only, fail never) |
| 302 | deposit | try! | one arm (pass only, fail never) |
| 334 | withdraw | try! | one arm (pass only, fail never) |
| 341 | withdraw | try! | one arm (pass only, fail never) |
| 342 | withdraw | try! | one arm (pass only, fail never) |
| 371 | move | try! | one arm (pass only, fail never) |
| 382 | move | try! | one arm (pass only, fail never) |
| 383 | move | try! | one arm (pass only, fail never) |
| 385 | move | try! | one arm (pass only, fail never) |
| 429 | claim-one | try! | one arm (pass only, fail never) |
| 485 | clear | try! | one arm (pass only, fail never) |
| 486 | clear | try! | one arm (pass only, fail never) |
| 494 | clear | try! | one arm (pass only, fail never) |
| 495 | clear | try! | one arm (pass only, fail never) |
| 616 | calculate-par | if | one arm (else only) |
| 642 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 646 | get-mia-total-supply | unwrap-panic | one arm (pass only, fail never) |
| 815 | settle | try! | one arm (pass only, fail never) |
| 816 | settle | try! | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 40, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 62, 66, 69, 71, 75, 80, 83, 84, 85, 87, 88, 89, 90, 93, 94, 97, 98, 99, 100, 101, 102, 103, 104, 108, 109, 111, 118, 119, 123, 124, 126, 129, 130, 134, 136, 137, 144, 145, 146, 147, 148, 149, 150, 151, 152, 157, 158, 159, 160, 161, 163, 167, 168, 169, 170, 171, 172, 173, 174, 175 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 117 |

## Per simulation (cumulative executed expressions of ccd015-redemption-book-mia-stx)

| sim | txs | before | after |
|---|---|---|---|
| `00c6d529` | 34 | 0 | 0 |
| `0c474a1f` | 28 | 0 | 538 |
| `2db2b2b4` | 49 | 538 | 538 |
| `2f337db8` | 6 | 538 | 538 |
| `35044256` | 51 | 538 | 1023 |
| `39d9b249` | 73 | 1023 | 1094 |
| `3a0556a8` | 18 | 1094 | 1095 |
| `42fc5c8f` | 27 | 1095 | 1095 |
| `47388d5f` | 43 | 1095 | 1102 |
| `58192ad3` | 26 | 1102 | 1102 |
| `64f8f5df` | 74 | 1102 | 1102 |
| `662ca6b2` | 33 | 1102 | 1108 |
| `677eca26` | 27 | 1108 | 1118 |
| `6e07796a` | 19 | 1118 | 1118 |
| `6ecb3579` | 180 | 1118 | 1118 |
| `8276b65e` | 23 | 1118 | 1193 |
| `8374029f` | 21 | 1193 | 1193 |
| `8935d725` | 48 | 1193 | 1193 |
| `8b3fda5a` | 40 | 1193 | 1193 |
| `965d76e6` | 58 | 1193 | 1193 |
| `97ce899f` | 11 | 1193 | 1193 |
| `9b7846ff` | 49 | 1193 | 1193 |
| `b0cf50f2` | 20 | 1193 | 1193 |
| `b2379af7` | 22 | 1193 | 1193 |
| `b69ddc97` | 15 | 1193 | 1193 |
| `b7685099` | 24 | 1193 | 1193 |
| `b800cce1` | 213 | 1193 | 1193 |
| `bd78cd6e` | 15 | 1193 | 1193 |
| `bdfe530a` | 11 | 1193 | 1193 |
| `c4c44198` | 35 | 1193 | 1194 |
| `c63dfadd` | 267 | 1194 | 1194 |
| `c832705b` | 29 | 1194 | 1194 |
| `c93a20f2` | 150 | 1194 | 1194 |
| `ce5bb430` | 15 | 1194 | 1194 |
| `d59251a3` | 22 | 1194 | 1194 |
| `d61b34a2` | 21 | 1194 | 1195 |
| `dbbf94f6` | 88 | 1195 | 1203 |
| `e16970d9` | 15 | 1203 | 1203 |
| `ecfb57d3` | 31 | 1203 | 1203 |
| `f0f4ca8e` | 78 | 1203 | 1203 |
| `fa72adfc` | 11 | 1203 | 1203 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-redemption-book-mia-stx.clar at 35b5d38, sha256 `0eaeeaf6c4ab57d53ab068bd036f155d1cafcf40a6ecc64f7d3f393f9ddc31cd`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 2020 |
| no trace returned by stxer | 78 |
| trace decode errors | 0 |
| calls to a counted market instance | 756 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `00c6d529` | ccd015-redemption-book-mia-stx |
| `0c474a1f` | ccd015-redemption-book-mia-stx |
| `2db2b2b4` | ccd015-redemption-book-mia-stx |
| `2f337db8` | ccd015-redemption-book-mia-stx |
| `35044256` | ccd015-redemption-book-mia-stx |
| `39d9b249` | ccd015-redemption-book-mia-stx |
| `3a0556a8` | ccd015-redemption-book-mia-stx |
| `42fc5c8f` | ccd015-redemption-book-mia-stx |
| `47388d5f` | ccd015-redemption-book-mia-stx |
| `58192ad3` | ccd015-redemption-book-mia-stx |
| `64f8f5df` | ccd015-redemption-book-mia-stx |
| `662ca6b2` | ccd015-redemption-book-mia-stx |
| `677eca26` | ccd015-redemption-book-mia-stx |
| `6e07796a` | ccd015-redemption-book-mia-stx |
| `6ecb3579` | ccd015-redemption-book-mia-stx |
| `8276b65e` | ccd015-redemption-book-mia-stx |
| `8374029f` | ccd015-redemption-book-mia-stx |
| `8935d725` | ccd015-redemption-book-mia-stx |
| `8b3fda5a` | ccd015-redemption-book-mia-stx |
| `965d76e6` | ccd015-redemption-book-mia-stx |
| `97ce899f` | ccd015-redemption-book-mia-stx |
| `9b7846ff` | ccd015-redemption-book-mia-stx |
| `b0cf50f2` | ccd015-redemption-book-mia-stx |
| `b2379af7` | ccd015-redemption-book-mia-stx |
| `b69ddc97` | ccd015-redemption-book-mia-stx |
| `b7685099` | ccd015-redemption-book-mia-stx |
| `b800cce1` | ccd015-redemption-book-mia-stx |
| `bd78cd6e` | ccd015-redemption-book-mia-stx |
| `bdfe530a` | ccd015-redemption-book-mia-stx |
| `c4c44198` | ccd015-redemption-book-mia-stx |
| `c63dfadd` | ccd015-redemption-book-mia-stx |
| `c832705b` | none |
| `c93a20f2` | ccd015-redemption-book-mia-stx |
| `ce5bb430` | ccd015-redemption-book-mia-stx |
| `d59251a3` | ccd015-redemption-book-mia-stx |
| `d61b34a2` | ccd015-redemption-book-mia-stx |
| `dbbf94f6` | ccd015-redemption-book-mia-stx |
| `e16970d9` | ccd015-redemption-book-mia-stx |
| `ecfb57d3` | ccd015-redemption-book-mia-stx |
| `f0f4ca8e` | ccd015-redemption-book-mia-stx |
| `fa72adfc` | ccd015-redemption-book-mia-stx |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-dev-pay-mia@bf7bd7f6cbfd | 28 |
| ccd015-redemption-book-mia-stx@c0890d4bbee6 | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 39 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
| ccip028-activate-mia-fair-redemption@a6adb9a7e7fd | 30 |
| old-redemption-book@fedae9bdf7f3 | 1 |
| sim-bait-book@790d7d50d5a6 | 1 |
| sim-bait-move@ce84a9759271 | 1 |
| sim-book-probe@858a2718071f | 1 |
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
| sim-fake-admin@15ab17d1e791 | 1 |
| sim-neg-b-min-200k@7cd2a98aedfc | 1 |
| sim-neg-b-par-first@1c5bb282b8ff | 1 |
| sim-neg-v-1@ae6b050e9196 | 1 |
| sim-neg-v-2@369c712c363a | 1 |
| sim-neg-v-3@085a77556e93 | 1 |
| sim-neg-v-4@ca2252307436 | 1 |
| sim-neg-v-5@262d82a6f4f5 | 1 |
| sim-neg-v-6@dd4a8d6f53c6 | 1 |
| sim-neg-v-7@4186ab60472e | 1 |
| sim-neg-v-band-1@1cb6b8835b4f | 1 |
| sim-neg-v-dia-split@c568d1d37685 | 1 |
| sim-neg-v-recall-empty@bded9a96b1b4 | 1 |
| sim-neg-v-slippage-0@528a4e94970d | 1 |
| sim-neg-v-spread-51@cec8a8bebf8c | 1 |
| sim-neg-v-trim-500@68a6675e9d8f | 1 |
| sim-stx-send@ee7fd5652ae8 | 21 |
| sim-wallet@f2d030c45a1a | 1 |
| test-book-min-0@f719b862cf9f | 1 |
| test-book-pause-2@e13b818de8a3 | 1 |
| test-book-pause@e13b818de8a3 | 1 |
| test-book-unpause@5d6c9f92ad87 | 1 |
| test-boundary-p1@e13b818de8a3 | 1 |
| test-boundary-p2@e13b818de8a3 | 1 |
| test-boundary-u1@5d6c9f92ad87 | 1 |
| test-boundary-u2@5d6c9f92ad87 | 1 |
| test-mid-pause@e13b818de8a3 | 1 |
| test-mid-recall@70d483226f01 | 1 |
| test-mid-unpause@5d6c9f92ad87 | 1 |
| test-mid-update-par@781635ba95d7 | 1 |
| test-min-1-micro@f5500cc01a9f | 1 |
| test-open-old-book@3c681f0759cd | 1 |
| test-pool-recall-stx@70d483226f01 | 1 |
| test-recall-fixed@b139bb0e9554 | 1 |
| test-recall-plain@a4316bf7d4a0 | 1 |
| test-recall-stx-empty@70d483226f01 | 1 |
| test-recall-stx@70d483226f01 | 1 |
| test-sweep-empty@a524fda62337 | 1 |
| test-sweep@a524fda62337 | 1 |
| test-whale-update-par@781635ba95d7 | 1 |
| test-zero-pay-recall@70d483226f01 | 1 |
