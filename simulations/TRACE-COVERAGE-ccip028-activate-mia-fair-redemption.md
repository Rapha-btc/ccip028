# Trace coverage: ccip028-activate-mia-fair-redemption

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/proposals/ccip028-activate-mia-fair-redemption.clar --contract ccip028-activate-mia-fair-redemption --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccip028-activate-mia-fair-redemption.md
```

The proposal's fail arms (wrong caller, par already set, a refused DAO call) are covered by `npm run test:activation` (Clarinet SDK, not traced).

| metric | value |
|---|---|
| expressions executed / total | 39 / 46 (84.8%) |
| code lines touched / total | 29 / 33 (87.9%) |
| function body lines touched / total (top-level definitions excluded) | 29 / 29 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 16: 2 full, 14 partial, 0 never reached |

## Branches with one arm never taken (14)

| line | function | kind | state |
|---|---|---|---|
| 26 | execute | try! | one arm (pass only, fail never) |
| 29 | execute | try! | one arm (pass only, fail never) |
| 36 | execute | try! | one arm (pass only, fail never) |
| 37 | execute | try! | one arm (pass only, fail never) |
| 38 | execute | try! | one arm (pass only, fail never) |
| 39 | execute | try! | one arm (pass only, fail never) |
| 40 | execute | try! | one arm (pass only, fail never) |
| 41 | execute | try! | one arm (pass only, fail never) |
| 42 | execute | try! | one arm (pass only, fail never) |
| 43 | execute | try! | one arm (pass only, fail never) |
| 44 | execute | try! | one arm (pass only, fail never) |
| 48 | execute | try! | one arm (pass only, fail never) |
| 49 | execute | try! | one arm (pass only, fail never) |
| 50 | execute | try! | one arm (pass only, fail never) |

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
| `071d27b4` | 20 | 0 | 64 |
| `131731b5` | 10 | 64 | 64 |
| `21e9ffcf` | 150 | 64 | 64 |
| `244e4e20` | 31 | 64 | 64 |
| `2ba53f85` | 34 | 64 | 64 |
| `2dbd33c3` | 6 | 64 | 64 |
| `38df784f` | 21 | 64 | 64 |
| `3e6fcfba` | 14 | 64 | 64 |
| `67242b06` | 14 | 64 | 64 |
| `6d993b98` | 49 | 64 | 64 |
| `7439b2e9` | 22 | 64 | 64 |
| `7ddc524c` | 15 | 64 | 64 |
| `834335d6` | 29 | 64 | 66 |
| `8ae5fff9` | 18 | 66 | 66 |
| `8cdc958f` | 10 | 66 | 66 |
| `9c6aa5d6` | 78 | 66 | 66 |
| `b4675499` | 10 | 66 | 66 |
| `b7f02929` | 49 | 66 | 66 |
| `c9293e19` | 29 | 66 | 66 |
| `ca263ab2` | 110 | 66 | 66 |
| `ccfbb69e` | 15 | 66 | 66 |
| `d526f852` | 13 | 66 | 66 |
| `e254fc4b` | 80 | 66 | 66 |
| `fc8e759d` | 26 | 66 | 66 |
| `fd28c3f7` | 74 | 66 | 66 |

## Provenance and trace diagnostics

source contracts/proposals/ccip028-activate-mia-fair-redemption.clar at 1d9fc01, sha256 `3512c08bb918b29ccb06ed8610b042eb63219f0ce9e315a75750bf250b560a3a`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 927 |
| no trace returned by stxer | 49 |
| trace decode errors | 0 |
| calls to a counted market instance | 15 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `071d27b4` | ccip028-activate-mia-fair-redemption |
| `131731b5` | ccip028-activate-mia-fair-redemption |
| `21e9ffcf` | none |
| `244e4e20` | none |
| `2ba53f85` | none |
| `2dbd33c3` | none |
| `38df784f` | ccip028-activate-mia-fair-redemption |
| `3e6fcfba` | ccip028-activate-mia-fair-redemption |
| `67242b06` | ccip028-activate-mia-fair-redemption |
| `6d993b98` | none |
| `7439b2e9` | none |
| `7ddc524c` | ccip028-activate-mia-fair-redemption |
| `834335d6` | ccip028-activate-mia-fair-redemption |
| `8ae5fff9` | ccip028-activate-mia-fair-redemption |
| `8cdc958f` | ccip028-activate-mia-fair-redemption |
| `9c6aa5d6` | ccip028-activate-mia-fair-redemption |
| `b4675499` | ccip028-activate-mia-fair-redemption |
| `b7f02929` | none |
| `c9293e19` | none |
| `ca263ab2` | none |
| `ccfbb69e` | none |
| `d526f852` | ccip028-activate-mia-fair-redemption |
| `e254fc4b` | none |
| `fc8e759d` | none |
| `fd28c3f7` | none |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@602cbbb70150 | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
| ccd016-swap-vault-mia-v2@8a4f73b68fc6 | 21 |
| ccd016-swap-vault-mia-v2@e31883533dc9 | 1 |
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

