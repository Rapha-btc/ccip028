# CCIP-028

MiamiCoin STX redemption book (`ccd015-redemption-book-mia-stx`), sBTC swap vault
(`ccd016-swap-vault-mia-v2`) and the Direct Execute activation proposal
(`ccip028-activate-mia-fair-redemption`), with local tests and mainnet-fork simulations.

Extracted from [citycoins/protocol#92](https://github.com/citycoins/protocol/pull/92)
at `4447af819ba4f426df9b7deea9a325b8a3215c79` (branch `review/ccip028-direct-activation`).

See `README-ccip028-activation.md` for deployment and activation, and
`simulations/README-ccip028-simulations.md` for the stxer runs.

## Layout

| Path | Content |
| --- | --- |
| `contracts/extensions/ccd015-*.clar`, `ccd016-*.clar`, `contracts/proposals/ccip028-*.clar` | The CCIP-028 contracts |
| `tests/activation` | Clarinet SDK activation suite (`npm run test:ccip028`) |
| `tests/vault` | Vault runtime / book suites and fixtures |
| `tests/rv` | Rendezvous invariants |
| `simulations` | stxer mainnet-fork simulations and saved reports |

## Mainnet requirements

The contracts need nothing from the citycoins/protocol repository. On mainnet they call
deployed contracts only (base-dao, ccd001, ccd002 treasuries, MIA tokens,
ccd014-pox5-staking-mia, Jing, sBTC, DIA).

The local activation suite (`tests/activation/build.py`) loads the DAO contracts from mainnet
as Clarinet `[[project.requirements]]` at their mainnet principals (with their dependencies
such as `proposal-trait` and `extension-trait`):

- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao`
- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute`
- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd002-treasury-mia-rewards-v3`

The book and vault are rebound to these instead of local stand-ins; sBTC, MIA, Jing and the
oracles stay local fixtures. `settings/Devnet.toml` is copied from citycoins/protocol `main`
(`1f72c8d`) for the Rendezvous builds.

## External requirement

Most vault simulations import `_lazer.js` from a checkout of `jing-contracts-v3`
(default `~/projects/jing-contracts-v3`; override with `JING_SIM` / `JING_REPO` / `JING_SRC`).

## Known state (as extracted)

The PR's last four commits (2026-11-25/26, from `098ab07`) changed the vault to SHA-256
`0a56ce1f2b0f2a1e2578c0cf5019659a31c5a84c6b59314157d83a616d3f1c7a` and its router to
`swap-router-sbtc-stx-jing-v6-1`. The tests, simulations and docs were not updated:

- The hash pins still name older vault versions (`237e2f…`, `ac0c305f…`, `9516a3…`, `00f06f…`)
  and an older book (`b3526d4c…` in `tests/rv/build-book.py`), so the builds abort.
- With the vault pin bumped, all 11 activation cases fail: the local fixtures don't provide
  the v6-1 router (`unresolved contract …mock-router-1`). With the last matching vault
  (`237e2f…`, protocol commit `5604366`) the activation suite passes 11/11 on the
  mainnet requirements.
- The saved stxer reports and the READMEs describe older vault builds on Jing v6-4/v5-5.

The simulations for the old Jing v6-3/v6-4 recovery runs were left out. `_jing-v6-3.mjs`
and `_vault-recovery-v6-3.mjs` are kept because `stxer-ccd016-v2-emergency.cjs` imports them.
