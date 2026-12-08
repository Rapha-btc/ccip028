# Trace coverage: ccd016-swap-vault-mia-v2

From `simulations/trace-coverage.mjs` on 2026-12-08, source at contracts/extensions/ccd016-swap-vault-mia-v2.clar at 1d9fc01: 25 simulations, 927 transactions (49 without a trace), every evaluated expression read from the stxer debug traces.

The 25 simulations are the stxer forks of the 21 runs in [README-ccip028-simulations.md](README-ccip028-simulations.md) (ids from `results/`). A sim counts only where it deployed the exact pinned bytes. The forks are Epoch 4.0 blocks, so the sources ran as Clarity 6; parsed as Clarity 7 they have the same expressions. The regenerate command writes the tool output only, without this paragraph:

```sh
IDS=$(grep -rhoE 'mainnet/[0-9a-f]{32}' simulations/results | sed 's#.*/##' | sort -u | paste -sd,)
node simulations/trace-coverage.mjs --source contracts/extensions/ccd016-swap-vault-mia-v2.clar --contract ccd016-swap-vault-mia-v2 --clarity 7 --by-source --md --sims $IDS \
  > simulations/TRACE-COVERAGE-ccd016-swap-vault-mia-v2.md
```

| metric | value |
|---|---|
| expressions executed / total | 632 / 763 (82.8%) |
| code lines touched / total | 496 / 554 (89.5%) |
| function body lines touched / total (top-level definitions excluded) | 496 / 496 (100.0%) |
| branch nodes (if / match / asserts! / try! / unwrap! family; guard arms = pass and fail) | 121: 83 full, 38 partial, 0 never reached |

## Branches with one arm never taken (38)

| line | function | kind | state |
|---|---|---|---|
| 346 | dao-recall-sbtc | unwrap-panic | one arm (pass only, fail never) |
| 349 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 350 | dao-recall-sbtc | try! | one arm (pass only, fail never) |
| 364 | dao-reclaim | try! | one arm (pass only, fail never) |
| 378 | fund-from-treasury | unwrap! | one arm (pass only, fail never) |
| 474 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 475 | fuel-fair-book | try! | one arm (pass only, fail never) |
| 513 | jing-place | try! | one arm (pass only, fail never) |
| 547 | jing-refloor | try! | one arm (pass only, fail never) |
| 548 | jing-refloor | try! | one arm (pass only, fail never) |
| 579 | jing-take | try! | one arm (pass only, fail never) |
| 638 | router-swap | try! | one arm (pass only, fail never) |
| 646 | router-swap | try! | one arm (pass only, fail never) |
| 654 | router-swap | asserts! | one arm (pass only, fail never) |
| 718 | router-swap-split | try! | one arm (pass only, fail never) |
| 729 | router-swap-split | try! | one arm (pass only, fail never) |
| 753 | router-swap-split | asserts! | one arm (pass only, fail never) |
| 811 | router-swap-split-dia | try! | one arm (pass only, fail never) |
| 824 | router-swap-split-dia | asserts! | one arm (pass only, fail never) |
| 914 | get-status | unwrap-panic | one arm (pass only, fail never) |
| 958 | get-no-pyth-price | asserts! | one arm (pass only, fail never) |
| 967 | get-no-pyth-price | try! | one arm (pass only, fail never) |
| 986 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 993 | get-dia-value | unwrap! | one arm (pass only, fail never) |
| 1010 | get-dia-price | try! | one arm (pass only, fail never) |
| 1013 | get-dia-price | asserts! | one arm (pass only, fail never) |
| 1084 | sweep | try! | one arm (pass only, fail never) |
| 1085 | sweep | try! | one arm (pass only, fail never) |
| 1092 | sweep | try! | one arm (pass only, fail never) |
| 1093 | sweep | try! | one arm (pass only, fail never) |
| 1108 | sbtc-balance | unwrap-panic | one arm (pass only, fail never) |
| 1135 | current-mid | asserts! | one arm (pass only, fail never) |
| 1137 | current-mid | try! | one arm (pass only, fail never) |
| 1141 | current-mid | asserts! | one arm (pass only, fail never) |
| 1191 | add-leg | match | one arm (then only) |
| 1192 | add-leg | if | one arm (then only) |
| 1247 | reclaim-core | try! | one arm (pass only, fail never) |
| 1248 | reclaim-core | try! | one arm (pass only, fail never) |

## Branch nodes never reached (0)

| line | function | kind |
|---|---|---|

## Uncovered code lines by function

| function | lines |
|---|---|
| (top) | 98, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 129, 131, 132, 135, 137, 139, 140, 141, 143, 144, 147, 152, 157, 158, 159, 160, 163, 164, 165, 166, 167, 169, 171, 173, 177, 179, 191, 192, 195, 201, 204, 206, 208, 211, 213, 219, 220, 229 |

## Expressions not executed, by function

| function | expressions |
|---|---|
| (top) | 131 |

## Per simulation (cumulative executed expressions of ccd016-swap-vault-mia-v2)

| sim | txs | before | after |
|---|---|---|---|
| `071d27b4` | 20 | 0 | 118 |
| `131731b5` | 10 | 118 | 207 |
| `21e9ffcf` | 150 | 207 | 513 |
| `244e4e20` | 31 | 513 | 566 |
| `2ba53f85` | 34 | 566 | 618 |
| `2dbd33c3` | 6 | 618 | 618 |
| `38df784f` | 21 | 618 | 659 |
| `3e6fcfba` | 14 | 659 | 659 |
| `67242b06` | 14 | 659 | 659 |
| `6d993b98` | 49 | 659 | 699 |
| `7439b2e9` | 22 | 699 | 855 |
| `7ddc524c` | 15 | 855 | 855 |
| `834335d6` | 29 | 855 | 855 |
| `8ae5fff9` | 18 | 855 | 855 |
| `8cdc958f` | 10 | 855 | 856 |
| `9c6aa5d6` | 78 | 856 | 990 |
| `b4675499` | 10 | 990 | 990 |
| `b7f02929` | 49 | 990 | 992 |
| `c9293e19` | 29 | 992 | 992 |
| `ca263ab2` | 110 | 992 | 992 |
| `ccfbb69e` | 15 | 992 | 1037 |
| `d526f852` | 13 | 1037 | 1037 |
| `e254fc4b` | 80 | 1037 | 1037 |
| `fc8e759d` | 26 | 1037 | 1038 |
| `fd28c3f7` | 74 | 1038 | 1114 |

## Provenance and trace diagnostics

source contracts/extensions/ccd016-swap-vault-mia-v2.clar at 1d9fc01, sha256 `8a4f73b68fc62fa0a18b5bb909205d93c1cf0907e62dbe98062724793b48a717`. Only deployments with that exact code are counted.

| item | count |
|---|---|
| transactions | 927 |
| no trace returned by stxer | 49 |
| trace decode errors | 0 |
| calls to a counted market instance | 172 |
| ... of which without a trace | 0 |
| ... of which decode errors | 0 |

| sim | counted instances |
|---|---|
| `071d27b4` | ccd016-swap-vault-mia-v2 |
| `131731b5` | ccd016-swap-vault-mia-v2 |
| `21e9ffcf` | ccd016-swap-vault-mia-v2 |
| `244e4e20` | ccd016-swap-vault-mia-v2 |
| `2ba53f85` | ccd016-swap-vault-mia-v2 |
| `2dbd33c3` | none |
| `38df784f` | ccd016-swap-vault-mia-v2 |
| `3e6fcfba` | ccd016-swap-vault-mia-v2 |
| `67242b06` | ccd016-swap-vault-mia-v2 |
| `6d993b98` | ccd016-swap-vault-mia-v2 |
| `7439b2e9` | ccd016-swap-vault-mia-v2 |
| `7ddc524c` | ccd016-swap-vault-mia-v2 |
| `834335d6` | ccd016-swap-vault-mia-v2 |
| `8ae5fff9` | ccd016-swap-vault-mia-v2 |
| `8cdc958f` | ccd016-swap-vault-mia-v2 |
| `9c6aa5d6` | ccd016-swap-vault-mia-v2 |
| `b4675499` | ccd016-swap-vault-mia-v2 |
| `b7f02929` | ccd016-swap-vault-mia-v2 |
| `c9293e19` | none |
| `ca263ab2` | none |
| `ccfbb69e` | ccd016-swap-vault-mia-v2 |
| `d526f852` | ccd016-swap-vault-mia-v2 |
| `e254fc4b` | none |
| `fc8e759d` | ccd016-swap-vault-mia-v2 |
| `fd28c3f7` | ccd016-swap-vault-mia-v2 |

| excluded deployment (name@hash) | sims |
|---|---|
| ccd015-redemption-book-mia-stx@602cbbb70150 | 24 |
| ccd015-redemption-book-mia-stx@f240083c5a0a | 1 |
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

