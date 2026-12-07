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

## Vendored from citycoins/protocol

The local activation suite deploys the real DAO contracts. These files are copied unchanged
from citycoins/protocol `main` at `1f72c8de6ff4dced9ea5d9bd9c93625a414e9b40`:

- `contracts/base-dao.clar`
- `contracts/extensions/ccd001-direct-execute.clar`
- `contracts/extensions/ccd002-treasury-v3.clar`
- `contracts/traits/{proposal-trait,stacking-trait,ccd002-trait,sip009-nft-trait}.clar`
- `settings/Devnet.toml` (used by the Rendezvous builds)

The contracts themselves need nothing from the protocol repo. On mainnet they call deployed
contracts only (base-dao, ccd001, ccd002 treasuries, MIA tokens, ccd014-pox5-staking-mia,
Jing, sBTC, DIA).

## External requirement

Most vault simulations import `_lazer.js` from a checkout of `jing-contracts-v3`
(default `~/projects/jing-contracts-v3`; override with `JING_SIM` / `JING_REPO` / `JING_SRC`).

## Known state (as extracted)

The PR's last three commits (2026-11-26) changed the vault to SHA-256
`0a56ce1f2b0f2a1e2578c0cf5019659a31c5a84c6b59314157d83a616d3f1c7a` and its router to
`swap-router-sbtc-stx-jing-v6-1`. The tests, simulations and docs were not updated:

- The hash pins still name older vault versions (`237e2f…`, `ac0c305f…`, `9516a3…`, `00f06f…`)
  and an older book (`b3526d4c…` in `tests/rv/build-book.py`), so the builds abort.
- With the vault pin bumped, all 11 activation cases fail: the local fixtures don't provide
  the v6-1 router (`unresolved contract …mock-router-1`).
- The saved stxer reports and the READMEs describe older vault builds on Jing v6-4/v5-5.

The simulations for the old Jing v6-3/v6-4 recovery runs were left out. `_jing-v6-3.mjs`
and `_vault-recovery-v6-3.mjs` are kept because `stxer-ccd016-v2-emergency.cjs` imports them.
