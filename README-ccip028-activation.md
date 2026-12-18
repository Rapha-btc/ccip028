# CCIP-028: Direct Execute activation

This package connects MiamiCoin's sBTC rewards to an STX-denominated redemption book that burns the MIA it purchases.
Deploy the book, vault and activation proposal from the same address, then have the existing DAO approvers signal the proposal through Direct Execute.
The proposal requires no tokenholder ballot and preserves Direct Execute's approval threshold and sunset.
It initializes a formula-based par, enables treasury funding for the vault, and fixes the launch configuration with a zero Pyth fee budget.
After activation, anyone can submit the funding, conversion and redemption calls; recurring execution still needs a caller or runner.
Activation itself moves no funds: it only sets par, the vault settings and the treasury permission.
The governance discussion is [citycoins/governance#53](https://github.com/citycoins/governance/issues/53).

## Contracts

| Deploy order | Source | SHA-256 | Purpose |
| --- | --- | --- | --- |
| 1. Book | `contracts/extensions/ccd015-redemption-book-mia-stx.clar` | `a8863363be6e92d4662e298ea2eae6e48acfcf826f4ffb7c762c7d03d1ed3bd6` | Pays STX for MIA offers at or below par, cheapest first, and burns the acquired MIA |
| 2. Vault | `contracts/extensions/ccd016-swap-vault-mia-v2.clar` | `c300ab4a58395cb9564aaaa7c4388314154684d7c00a1b353a7dd23534074601` | Converts treasury sBTC through Jing and forwards STX only to the book |
| 3. Proposal | `contracts/proposals/ccip028-activate-mia-fair-redemption.clar` | `cdea8575f124d698aef995133af9a265305fa63192bf0d1a3460454e25c61308` | Activates the book and vault through the existing DAO |

All three deploy as **Clarity 7**. Epoch 4.1 activates at Bitcoin block 979,500 and from then on
mainnet rejects a deploy that pins a Clarity version: every new contract gets the epoch default,
Clarity 7 (before that block it is Clarity 6, and Clarity 7 is refused). The tests and
`clarinet check` run the sources as Clarity 7 in Epoch 4.1; they need no change for it.

All three must use the **same deployer**, with these contract names:
relative references bind the vault's STX destination and the proposal's targets to that
deployer. Everything else is a fully qualified mainnet reference: the DAO and rewards treasury
at `SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH`, and the live Jing
`SPV9K21TBFAK4KNRJXF5DFP8N7W46G4V9RCJDC22.markets-sbtc-stx-jing-v6-5` and
`.swap-router-sbtc-stx-jing-v6-1` (deployed bytes `2e838afd…` and `9a047f84…`). Nothing else
has to be deployed first. The hashes are pinned in `tests/source-hashes.json`; the tests and
simulations refuse other bytes.

## Book v2: offer age

The first deployment (`SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P`, book `06d81b88…`) let one
transaction place an offer and cross it. In a full book that offer could evict the worst one
and be paid in the same transaction, so the evicted seller never had a chance to bid lower.
Book v2 (`a8863363…`) fills an offer only a day (`OFFER_AGE`, 144 Bitcoin blocks) after it
was placed, so every seller has time to answer a lower price or an eviction, and the price
alone decides who is paid. **The v1 proposal must not be executed.** v2, the vault and the
proposal deploy from a new address under the same names. The vault (`c300ab4a…`) is
byte-identical; the vault's relative `.ccd015-redemption-book-mia-stx` binds the new
deployer's book. The proposal (`cdea8575…`) also turns CCD013 off (below).

- `cross-book` still spends the book's whole STX balance, cheapest first and at or below par,
  but skips offers that cannot fill yet; the STX they would have taken waits for a later cross.
- **Evictions.** An evicted seller keeps their offer's age if they place again within a day
  with no more MIA and no higher price per MIA, so an eviction never costs them their turn,
  even when coming back evicts someone else in turn. An offer that evicted another cannot be
  cancelled or raised in price until it can fill (`u15013`).
- `change-offer` restarts the age only when it adds MIA or raises the price per MIA; a lower or
  equal price keeps it.
- **First cross.** No offer fills before `fills-from`, which the first `update-par` sets two days
  ahead: every offer placed in the first day after activation becomes fillable at the same
  height and competes on price alone. Each unpause sets `fills-from` a day ahead, since nobody
  can place an offer while the book is paused.
- New read-only functions are `get-fillable-at` (per owner) and `get-fills-from`; `get-info`
  adds `fills-from` and `offer-age`, and the `place-offer` and `change-offer` events add
  `fillable-at`. The v1 ABI and error codes are otherwise unchanged; new is `u15013` (an
  evictor's cancel or price raise before it can fill).
- `dao-recall-stx` sends the whole balance to the rewards treasury. The book never sends STX to
  the mining treasury: par's backing only changes through the DAO's own treasury decisions.

## Mainnet deployment

`deploy/check.mjs` is read-only: it detects the stage from the chain and checks what each step
below needs (local bytes, the live Jing and DAO contracts, approvers and threshold, Direct
Execute's sunset, then the deployed bytes and state). Run it before and after every step.

1. **Choose the deployer** and fund it with at least 2 STX (Clarinet estimated 0.5 to 0.7 STX
   for the three deploys at medium fees). Deploy after block 979,500 (`deploy/check.mjs` shows
   how far away it is). Then:

   ```bash
   npm ci
   npm test                                   # local suites on the pinned sources
   clarinet check                             # sources against the live mainnet contracts
   node deploy/check.mjs <DEPLOYER>           # stage predeploy: all ok
   DEPLOYER=<DEPLOYER> node simulations/stxer-ccip028-activation.mjs   # fork rehearsal from that address
   ```

2. **Deploy** book, vault, proposal, in that order, either with Clarinet:

   ```bash
   cp settings/Mainnet.example.toml settings/Mainnet.toml    # gitignored; set the deployer's mnemonic
   clarinet deployments generate --mainnet --medium-cost     # deployments/default.mainnet-plan.yaml
   # review the plan: expected-sender = <DEPLOYER>, three contract-publish, clarity-version 7, epoch 4.1
   # (before block 979,500 Clarinet refuses: "cannot publish Clarity 7 in epoch 4.0")
   clarinet deployments apply --mainnet
   ```

   or from a wallet, pasting each file's exact bytes under its contract name; the wallet must send
   the deploy without a Clarity version (Epoch 4.1 rejects a pinned one).
   The deployed hash must equal the pin; a wallet that changes whitespace breaks it.

3. **Verify** with `node deploy/check.mjs <DEPLOYER>` (stage deployed): the three hashes match,
   Clarity 7, the vault points at this deployer's book and the live market/router, par 0, book
   paused, Pyth fee 0, vault not yet an extension. Publish the deployer and the three txids.

4. **Approvers signal** (next section). After the third signal, `node deploy/check.mjs
   <DEPLOYER>` (stage activated) checks the execution, the vault's extension status, the
   treasury's sBTC allowance, par, the book's minimum offer and every vault setting.

## What the proposal does atomically

- Requires **both** `contract-caller` and `tx-sender` to be the mainnet `base-dao`.
- Rejects a book whose par has already been initialized, including activation
  through a separately deployed copy of the proposal.
- Enables **only CCD016** as a DAO extension, which lets its fixed funding path
  withdraw sBTC from the rewards treasury. This is a DAO extension authorization,
  not a token-scoped capability: review the deployed vault's complete code before granting it.
- Turns **CCD013** (`ccd013-burn-to-exit-mia`) off. It pays first come, first served from the
  rewards treasury at a fixed ratio, and that is where `dao-recall-stx` and the vault's STX exit
  return STX; the book becomes the only redemption path and returned STX stays parked for the DAO.
  A later proposal can turn it back on.
- Ensures the rewards treasury allows the sBTC token. An existing allowance is harmless.
- Sets the launch parameters below, snapshots par using CCD015's own formula,
  and unpauses the book.
- Does not transfer funds or perform swaps. An empty rewards treasury or unavailable
  price feed does not prevent activation. A failed initialization rolls back all
  changes, the DAO execution record and the final approver signal.

Neither the book nor the proposal receives permanent DAO extension privileges.
The old CCD013 ratio and treasury principal, the mining treasury, existing offers and
governance approvers are not modified. Existing offers must be cancelled and reposted by their owners
if they want to use the new book.

| Setting | Activation value |
| --- | --- |
| Maker window | 288 Bitcoin burn blocks |
| Placement floor leeway | 1,000 bps (10%) |
| Router slippage | 100 bps (1%) |
| Router chunk cap | 1,000,000 sats (0.01 sBTC) |
| Maker spread | +1 bp over the mid |
| DIA agreement band | 1,000 bps (10%) |
| Router cooldown | 1 Bitcoin burn block |
| DAO-only no-Pyth emergency slippage | 1,000 bps (10%) |
| Pyth fee budget | **0 micro-STX**, matching the zero-fee launch assumption |
| Minimum offer | 10,000 MIA (`u10000000000`) |
| Par | Snapshot of mining treasury + PoX-5 staking backing, divided by combined MIA v1/v2 supply |

## Approver handoff

Before deploying, confirm the referenced mainnet contracts and active Clarity
version/epoch support these exact sources. Record the chosen deployer and the
hash of each deployed source. Verify the deployed proposal targets the intended
book/vault, the book's par is still zero, and the Pyth fee is still zero.

Before signaling, read `get-signals-required` and `is-approver` on
`SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute`, and verify its
`sunsetBlock` is still valid under that deployed contract's block-height semantics.
Also confirm Direct Execute is enabled in `base-dao.is-extension`.
The tests use three distinct approvers from five; the production proposal does
not assume or change those numbers. The mainnet-fork rehearsal below confirmed
the live 3-of-5 configuration and an open sunset at its pinned block. Recheck
these settings immediately before deployment/signaling.

Each authorized approver signs this exact call using their own wallet:

```text
contract: SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute
function: direct-execute
argument: '<DEPLOYER>.ccip028-activate-mia-fair-redemption
```

`<DEPLOYER>` is a transaction-entry placeholder, not a source replacement.
Do not call the proposal's `execute` directly. The threshold-reaching signal
causes CCD001 -> base-dao -> proposal.execute automatically. Duplicated signals
do not increase the count. After success, verify `base-dao.executed-at`, the
vault's extension status, treasury sBTC allowance, book par and vault configuration.

## Permissionless operation after activation

| When | Call | Effect |
| --- | --- | --- |
| Staking contract holds rewards | Existing CCD014 `forward-rewards` | Moves sBTC to the rewards treasury |
| Rewards treasury holds sBTC | CCD016 `fund-from-treasury` | Pulls treasury sBTC and opens/joins a batch according to the vault clock |
| Maker window is open and vault holds sBTC | CCD016 `jing-place(update)` | Places a pegged ask at mid + 1 bp, subject to its floor |
| Window elapsed and order remains | CCD016 `jing-reclaim(some update)` | Returns remaining book sBTC to the vault |
| Window elapsed and vault holds sBTC | CCD016 `router-swap(update)` | Sells a bounded chunk at the oracle-derived floor; repeat as needed with cooldown |
| Vault holds STX | CCD016 `fuel-fair-book` | Transfers STX to CCD015 |
| Book has STX and offers that can fill | CCD015 `cross-book` | Pays sellers, cheapest first, among offers at least a day old (and past `fills-from`), and burns the acquired MIA |

Fetch a current signed Pyth Lazer update for price-bearing calls. A price or
liquidity failure is a reason to retry later, not to lower guards automatically.
No keeper receives a key or destination-setting privilege. DAO-only recovery
and configuration changes require a separately authorized proposal.

## Verification

```bash
npm ci
npm run test:activation
```

Requires Python 3 and Node.js. Eleven Vitest cases ([tests/activation](tests/activation/activation.test.ts))
cover direct/proxy authorization, a 3-of-5 signal sequence, duplicate signals,
activation with/without rewards, replay protection, reinitialization refusal,
sunset enforcement, atomic rollback/retry, retained admin gates, the funding ->
maker placement -> window expiry -> router swap -> STX book -> MIA burn flow, and
the DAO recalls (bounty mw4761).

base-dao, ccd001-direct-execute and ccd002-treasury-mia-rewards-v3 are loaded from
mainnet as Clarinet requirements (fresh state at their mainnet principals), so their
real authorization logic runs, including the treasury's asset allowlist and
withdrawal checks. The book, vault and proposal are the exact pinned sources, with
mainnet principals rebound in generated files only. The sBTC/MIA ledgers, market,
router, oracles and backing balances are fixtures. This suite does not exercise
live AMM liquidity, the live signers or mainnet state.
Source hashes are emitted into `tests/.build/activation/source-hashes.json`.

## Mainnet-fork activation rehearsal

[stxer run: 8e9aa4f7122f5cb1d3fc894b5105cfdf](https://stxer.xyz/simulations/mainnet/8e9aa4f7122f5cb1d3fc894b5105cfdf) — **50/50 checks passed**
(2026-12-10, `node simulations/stxer-ccip028-activation.mjs`, stxer 0.13).
Parent Stacks block **9686828**, hash
`0x5905090f590e04c357893f44bf8285d1db098f54524d298056aab4582943c52c`; the result artifact
([result.json](simulations/results/ccip028-activation/result.json)) records the full block metadata,
source hashes, signed Pyth updates and transaction receipts.

Book, vault and CCIP-028 were deployed from
`SPV9K21TBFAK4KNRJXF5DFP8N7W46G4V9RCJDC22` using the exact repository bytes pinned in
`tests/source-hashes.json`. The vault runs against the live `markets-sbtc-stx-jing-v6-5` and
`swap-router-sbtc-stx-jing-v6-1`.
All five real approvers were recognized by the live Direct Execute contract;
the simulated signals from `SP7DGES…`, `SP3YYGC…` and `SPN4Y5Q…` activated the
proposal on the third signal. The vault remained disabled after the first two.
No DAO, treasury, token, oracle, market or router code was patched, and no
privileged state was injected through Eval. Eval steps only read state.

| Assertion | Observed result |
| --- | --- |
| Par | **2,042.49 STX per 1,000,000 MIA** |
| Rewards-v3 allows sBTC | Yes |
| Vault is a DAO extension | Yes |
| Book unpaused | Yes |
| Minimum offer | 10,000 MIA |
| Leeway / Pyth fee budget | 1,000 bps / 0 micro-STX |
| Placement and settlement | 100,000 sats rested on the live Jing market |
| Window expiry | 289 synthetic Bitcoin blocks, with the configured 288-block window unchanged |
| Reclaim and router swap | 100,000 sats reclaimed and sold through router v6-1 for 232.769243 STX |
| Book funding | All 232.769243 STX forwarded to the book |
| Crossing and burn | Seller paid 100 STX; real MIA supply reduced by exactly 100,000 MIA |
| Remaining balances | 132.769243 STX in the book; the vault is empty (0 sats, 0 STX) |

The rewards treasury was empty at the pinned block, so an existing sBTC holder
transferred 100,000 sats into it **on the fork**. An existing MIA holder offered
100,000 MIA for 100 STX. These are scenario inputs, not observed pending rewards
or a production redemption price. Both token balances and the MIA burn use the
real mainnet contracts. The placement required the market keeper's separate
`settle-token-x-deposit` call before the deposit rested.

The simulation uses unsigned impersonated senders; it is not evidence of actual
approver consent and moves no mainnet assets. The 289 synthetic burn blocks use
one-second intervals so real signed Pyth updates remain usable. This exercises
the full block-height expiry but does not model two days of price changes or
liquidity changes. The onchain DIA state and signed Pyth updates were used without
an oracle override.

Re-run from the repository root with Node.js and `stxer` 0.13 (its deploys carry no Clarity
version, so a fork in Epoch 4.0 deploys Clarity 6 and a fork from block 979,500 on Clarity 7):

```bash
node simulations/stxer-ccip028-activation.mjs
```

`DEPLOYER=<address>` deploys from that address instead of `SPV9K21…` (a rehearsal from a fresh
address passed 49/49: stxer `dbf158c457096933f2a0fd22a6977a7d`). Optional `SIM_BLOCK_HEIGHT` pins a chosen recent parent; the default is the latest
API height minus 600 Stacks blocks. Fresh signed Pyth updates and live liquidity
can change the amounts on a new run. `SIM_RESULTS_DIR` selects a separate output
directory; the default artifact is
`simulations/results/ccip028-activation/result.json`. The raw updates and receipts
there are for inspection, not guaranteed replay at a new block.

## Governance

The governance discussion is https://github.com/citycoins/governance/pull/53; it describes an
earlier RFQ design and must be reconciled with this maker-first implementation before
approvers signal. The review history is in https://github.com/citycoins/protocol/pull/92.
