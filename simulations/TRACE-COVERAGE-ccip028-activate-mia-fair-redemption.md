# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-22, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at aac722a: 41 simulations, 2020 transactions (78 without a trace), every evaluated expression read from the stxer debug traces.

The 41 simulations are every stxer fork id in `simulations/results/` (the book, proposal and vault runs; the dev pay, book and proposal are deployed by all of them). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

| metric | value |
|---|---|
| expressions executed / total | 41 / 48 (85.4%) |
| code lines touched / total | 32 / 36 (88.9%) |
| function body lines touched / total (top-level definitions excluded) | 32 / 32 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 17: 2 full, 15 partial, 0 never reached |

## Branches with one arm never taken (15)

| line | function | kind | state |
|---|---|---|---|
| 26 | execute | try! | one arm (pass only, fail never) |
| 32 | execute | try! | one arm (pass only, fail never) |
| 36 | execute | try! | one arm (pass only, fail never) |
| 43 | execute | try! | one arm (pass only, fail never) |
| 44 | execute | try! | one arm (pass only, fail never) |
| 45 | execute | try! | one arm (pass only, fail never) |
| 46 | execute | try! | one arm (pass only, fail never) |
| 47 | execute | try! | one arm (pass only, fail never) |
| 48 | execute | try! | one arm (pass only, fail never) |
| 49 | execute | try! | one arm (pass only, fail never) |
| 50 | execute | try! | one arm (pass only, fail never) |
| 51 | execute | try! | one arm (pass only, fail never) |
| 57 | execute | try! | one arm (pass only, fail never) |
| 58 | execute | try! | one arm (pass only, fail never) |
| 59 | execute | try! | one arm (pass only, fail never) |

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
| `00c6d529` | 34 | 0 | 0 |
| `0c474a1f` | 28 | 0 | 15 |
| `2db2b2b4` | 49 | 15 | 15 |
| `2f337db8` | 6 | 15 | 15 |
| `35044256` | 51 | 15 | 70 |
| `39d9b249` | 73 | 70 | 70 |
| `3a0556a8` | 18 | 70 | 70 |
| `42fc5c8f` | 27 | 70 | 70 |
| `47388d5f` | 43 | 70 | 70 |
| `58192ad3` | 26 | 70 | 70 |
| `64f8f5df` | 74 | 70 | 70 |
| `662ca6b2` | 33 | 70 | 70 |
| `677eca26` | 27 | 70 | 70 |
| `6e07796a` | 19 | 70 | 70 |
| `6ecb3579` | 180 | 70 | 70 |
| `8276b65e` | 23 | 70 | 70 |
| `8374029f` | 21 | 70 | 70 |
| `8935d725` | 48 | 70 | 70 |
| `8b3fda5a` | 40 | 70 | 70 |
| `965d76e6` | 58 | 70 | 70 |
| `97ce899f` | 11 | 70 | 70 |
| `9b7846ff` | 49 | 70 | 70 |
| `b0cf50f2` | 20 | 70 | 70 |
| `b2379af7` | 22 | 70 | 70 |
| `b69ddc97` | 15 | 70 | 70 |
| `b7685099` | 24 | 70 | 70 |
| `b800cce1` | 213 | 70 | 70 |
| `bd78cd6e` | 15 | 70 | 70 |
| `bdfe530a` | 11 | 70 | 70 |
| `c4c44198` | 35 | 70 | 70 |
| `c63dfadd` | 267 | 70 | 70 |
| `c832705b` | 29 | 70 | 70 |
| `c93a20f2` | 150 | 70 | 70 |
| `ce5bb430` | 15 | 70 | 70 |
| `d59251a3` | 22 | 70 | 70 |
| `d61b34a2` | 21 | 70 | 70 |
| `dbbf94f6` | 88 | 70 | 70 |
| `e16970d9` | 15 | 70 | 70 |
| `ecfb57d3` | 31 | 70 | 70 |
| `f0f4ca8e` | 78 | 70 | 70 |
| `fa72adfc` | 11 | 70 | 70 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at aac722a, sha256 `a6adb9a7e7fda118d2e9e558b3345a5afae524c5755109409ecd3286686e2377`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 2020 |
| no trace returned by stxer | 78 |
| trace decode errors | 0 |
| calls to a counted market instance | 34 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `00c6d529` | none |
| `0c474a1f` | ccip028-activate-mia-fair-redemption |
| `2db2b2b4` | none |
| `2f337db8` | none |
| `35044256` | ccip028-activate-mia-fair-redemption |
| `39d9b249` | ccip028-activate-mia-fair-redemption |
| `3a0556a8` | ccip028-activate-mia-fair-redemption |
| `42fc5c8f` | ccip028-activate-mia-fair-redemption |
| `47388d5f` | ccip028-activate-mia-fair-redemption |
| `58192ad3` | none |
| `64f8f5df` | none |
| `662ca6b2` | ccip028-activate-mia-fair-redemption |
| `677eca26` | ccip028-activate-mia-fair-redemption |
| `6e07796a` | ccip028-activate-mia-fair-redemption |
| `6ecb3579` | ccip028-activate-mia-fair-redemption |
| `8276b65e` | ccip028-activate-mia-fair-redemption |
| `8374029f` | ccip028-activate-mia-fair-redemption |
| `8935d725` | ccip028-activate-mia-fair-redemption |
| `8b3fda5a` | ccip028-activate-mia-fair-redemption |
| `965d76e6` | ccip028-activate-mia-fair-redemption |
| `97ce899f` | ccip028-activate-mia-fair-redemption |
| `9b7846ff` | none |
| `b0cf50f2` | ccip028-activate-mia-fair-redemption |
| `b2379af7` | none |
| `b69ddc97` | none |
| `b7685099` | ccip028-activate-mia-fair-redemption |
| `b800cce1` | ccip028-activate-mia-fair-redemption |
| `bd78cd6e` | ccip028-activate-mia-fair-redemption |
| `bdfe530a` | ccip028-activate-mia-fair-redemption |
| `c4c44198` | ccip028-activate-mia-fair-redemption |
| `c63dfadd` | ccip028-activate-mia-fair-redemption |
| `c832705b` | none |
| `c93a20f2` | none |
| `ce5bb430` | ccip028-activate-mia-fair-redemption |
| `d59251a3` | ccip028-activate-mia-fair-redemption |
| `d61b34a2` | ccip028-activate-mia-fair-redemption |
| `dbbf94f6` | ccip028-activate-mia-fair-redemption |
| `e16970d9` | ccip028-activate-mia-fair-redemption |
| `ecfb57d3` | none |
| `f0f4ca8e` | ccip028-activate-mia-fair-redemption |
| `fa72adfc` | ccip028-activate-mia-fair-redemption |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-dev-pay-mia@bf7bd7f6cbfd | 28 |
| ccd015-redemption-book-mia-stx@0eaeeaf6c4ab | 40 |
| ccd015-redemption-book-mia-stx@c0890d4bbee6 | 1 |
| ccd016-swap-vault-mia-v2@5fea62878567 | 1 |
| ccd016-swap-vault-mia-v2@c300ab4a5839 | 39 |
| ccip-ccd016-dia-band-restore@b64ffa43801f | 1 |
| ccip027-ccd016-dia-band-off@0c6f63f09035 | 1 |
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
