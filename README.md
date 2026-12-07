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
| `tests` | Clarinet SDK suites and Rendezvous fuzzing, all on the current sources: see [tests/README.md](tests/README.md) |
| `simulations` | stxer mainnet-fork simulations and saved reports |

```sh
npm ci && npm test
```

## Mainnet requirements

The contracts need nothing from the citycoins/protocol repository. On mainnet they call
deployed contracts only (base-dao, ccd001, ccd002 treasuries, MIA tokens,
ccd014-pox5-staking-mia, Jing, sBTC, DIA).

The local activation suite ([`tests/activation/build.py`](tests/activation/build.py)) loads the DAO contracts from mainnet
as Clarinet `[[project.requirements]]` at their mainnet principals (with their dependencies
such as `proposal-trait` and `extension-trait`):

- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao`
- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute`
- `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd002-treasury-mia-rewards-v3`

The book and vault are rebound to these instead of local stand-ins; sBTC, MIA, Jing and the
oracles stay local fixtures. `settings/Devnet.toml` (simnet accounts) is copied from
citycoins/protocol `main` (`1f72c8d`).

## External requirement

Most vault simulations import `_lazer.js` from a checkout of `jing-contracts-v3`
(default `~/projects/jing-contracts-v3`; override with `JING_SIM` / `JING_REPO` / `JING_SRC`).

## Status

The tests target the PR's final sources (vault `0a56ce1f…`, router
`swap-router-sbtc-stx-jing-v6-1`, book `8982d30e…`, proposal `8826bc5d…`). PR #92 left its
tests pinned to older vault and book versions; here they were adapted to the final sources
(see the git history), and the regression suite for the 2026-11-26 vault changes from
`Rapha-btc/citycoins-protocol@b8797cf` was added as `tests/vault/unit`.

The simulations and their saved reports are unchanged from the PR: they describe older vault
builds (Jing v6-4/v5-5) and pin older source hashes, so they do not yet run against the final
vault. The Jing v6-3/v6-4 recovery simulations were left out; `_jing-v6-3.mjs` and
`_vault-recovery-v6-3.mjs` are kept because `stxer-ccd016-v2-emergency.cjs` imports them.
