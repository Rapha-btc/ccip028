# Trace coverage: ccd015-dev-pay-mia

From `simulations/trace-coverage.mjs` on 2026-12-22, source at contracts/extensions/ccd015-dev-pay-mia.clar at aac722a: 41 simulations, 2020 transactions (78 without a trace), every evaluated expression read from the stxer debug traces.

The 41 simulations are every stxer fork id in `simulations/results/` (the book, proposal and vault runs; the dev pay, book and proposal are deployed by all of them). A sim counts only where it deployed the exact pinned bytes. The forks start after Bitcoin block 979,500 (Epoch 4.1), so the sources ran as Clarity 7. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(git ls-files simulations/results | xargs grep -hoE 'mainnet/[0-9a-f]{32}' | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd015-dev-pay-mia.clar --contract ccd015-dev-pay-mia --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd015-dev-pay-mia.md
```

| metric | value |
|---|---|
| expressions executed / total | 22 / 34 (64.7%) |
| code lines touched / total | 20 / 27 (74.1%) |
| function body lines touched / total (top-level definitions excluded) | 20 / 20 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 7: 2 full, 5 partial, 0 never reached |

## Branches with one arm never taken (5)

| line | function | kind | state |
|---|---|---|---|
| 27 | pay-devs | unwrap! | one arm (pass only, fail never) |
| 36 | pay-devs | try! | one arm (pass only, fail never) |
| 37 | pay-devs | try! | one arm (pass only, fail never) |
| 38 | pay-devs | try! | one arm (pass only, fail never) |
| 56 | get-info | unwrap-panic | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 11, 14, 15, 18, 20, 21, 22 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 12 |

## Per simulation (cumulative executed expressions of ccd015-dev-pay-mia)

| sim | txs | before | after |
|---|---|---|---|
| `00c6d529` | 34 | 0 | 0 |
| `0c474a1f` | 28 | 0 | 0 |
| `2db2b2b4` | 49 | 0 | 0 |
| `2f337db8` | 6 | 0 | 0 |
| `35044256` | 51 | 0 | 16 |
| `39d9b249` | 73 | 16 | 16 |
| `3a0556a8` | 18 | 16 | 16 |
| `42fc5c8f` | 27 | 16 | 45 |
| `47388d5f` | 43 | 45 | 45 |
| `58192ad3` | 26 | 45 | 45 |
| `64f8f5df` | 74 | 45 | 45 |
| `662ca6b2` | 33 | 45 | 45 |
| `677eca26` | 27 | 45 | 45 |
| `6e07796a` | 19 | 45 | 45 |
| `6ecb3579` | 180 | 45 | 45 |
| `8276b65e` | 23 | 45 | 50 |
| `8374029f` | 21 | 50 | 50 |
| `8935d725` | 48 | 50 | 50 |
| `8b3fda5a` | 40 | 50 | 50 |
| `965d76e6` | 58 | 50 | 50 |
| `97ce899f` | 11 | 50 | 50 |
| `9b7846ff` | 49 | 50 | 50 |
| `b0cf50f2` | 20 | 50 | 50 |
| `b2379af7` | 22 | 50 | 50 |
| `b69ddc97` | 15 | 50 | 50 |
| `b7685099` | 24 | 50 | 50 |
| `b800cce1` | 213 | 50 | 50 |
| `bd78cd6e` | 15 | 50 | 50 |
| `bdfe530a` | 11 | 50 | 50 |
| `c4c44198` | 35 | 50 | 50 |
| `c63dfadd` | 267 | 50 | 50 |
| `c832705b` | 29 | 50 | 50 |
| `c93a20f2` | 150 | 50 | 50 |
| `ce5bb430` | 15 | 50 | 50 |
| `d59251a3` | 22 | 50 | 50 |
| `d61b34a2` | 21 | 50 | 50 |
| `dbbf94f6` | 88 | 50 | 50 |
| `e16970d9` | 15 | 50 | 50 |
| `ecfb57d3` | 31 | 50 | 50 |
| `f0f4ca8e` | 78 | 50 | 50 |
| `fa72adfc` | 11 | 50 | 50 |

## Provenance and trace diagnostics

source contracts/extensions/ccd015-dev-pay-mia.clar at aac722a, sha256 `bf7bd7f6cbfd43af4c0f30e89a68be8ba9910e427aacd0ae84af8d7aa401b396`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 2020 |
| no trace returned by stxer | 78 |
| trace decode errors | 0 |
| calls to a counted market instance | 38 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `00c6d529` | none |
| `0c474a1f` | none |
| `2db2b2b4` | none |
| `2f337db8` | none |
| `35044256` | ccd015-dev-pay-mia |
| `39d9b249` | ccd015-dev-pay-mia |
| `3a0556a8` | ccd015-dev-pay-mia |
| `42fc5c8f` | ccd015-dev-pay-mia |
| `47388d5f` | ccd015-dev-pay-mia |
| `58192ad3` | none |
| `64f8f5df` | none |
| `662ca6b2` | ccd015-dev-pay-mia |
| `677eca26` | ccd015-dev-pay-mia |
| `6e07796a` | ccd015-dev-pay-mia |
| `6ecb3579` | ccd015-dev-pay-mia |
| `8276b65e` | ccd015-dev-pay-mia |
| `8374029f` | ccd015-dev-pay-mia |
| `8935d725` | ccd015-dev-pay-mia |
| `8b3fda5a` | ccd015-dev-pay-mia |
| `965d76e6` | ccd015-dev-pay-mia |
| `97ce899f` | ccd015-dev-pay-mia |
| `9b7846ff` | none |
| `b0cf50f2` | ccd015-dev-pay-mia |
| `b2379af7` | none |
| `b69ddc97` | none |
| `b7685099` | ccd015-dev-pay-mia |
| `b800cce1` | ccd015-dev-pay-mia |
| `bd78cd6e` | ccd015-dev-pay-mia |
| `bdfe530a` | ccd015-dev-pay-mia |
| `c4c44198` | ccd015-dev-pay-mia |
| `c63dfadd` | ccd015-dev-pay-mia |
| `c832705b` | none |
| `c93a20f2` | none |
| `ce5bb430` | ccd015-dev-pay-mia |
| `d59251a3` | ccd015-dev-pay-mia |
| `d61b34a2` | ccd015-dev-pay-mia |
| `dbbf94f6` | ccd015-dev-pay-mia |
| `e16970d9` | ccd015-dev-pay-mia |
| `ecfb57d3` | none |
| `f0f4ca8e` | none |
| `fa72adfc` | ccd015-dev-pay-mia |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@0eaeeaf6c4ab | 40 |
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
