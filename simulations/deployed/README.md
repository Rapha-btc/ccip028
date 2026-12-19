# Simulations on the deployed contracts

These mainnet-fork runs use the CCIP-028 contracts deployed by
`SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P`. Nothing of CCIP-028 is deployed on
the fork. They cover **book v1** (no offer age), which the repository has replaced by
book v2 and the v2 proposal; `_deployed.mjs` pins the deployed book (`06d81b88…`) and
proposal (`bd21cc2c…`), while the vault matches `tests/source-hashes.json`. **Do not
execute the deployed proposal**: these runs show what it would do.

| Contract | Deployed in | sha256 |
| --- | --- | --- |
| `ccd015-redemption-book-mia-stx` | block 9687405, [0x242a2e68…](https://explorer.hiro.so/txid/0x242a2e68f8f7e74ccd168fc33333420e0c7dae23aa6d57142a9c8e05f3eb9fa8?chain=mainnet) | `06d81b88…` |
| `ccd016-swap-vault-mia-v2` | block 9687405, [0xe59ad3f1…](https://explorer.hiro.so/txid/0xe59ad3f191f92ab8fbd78a5366949c2a406c295e293bcfd492fed9a9474c8cbb?chain=mainnet) | `c300ab4a…` |
| `ccip028-activate-mia-fair-redemption` | block 9689364, [0xfabd9862…](https://explorer.hiro.so/txid/0xfabd986220eadd831ac55e2d13d39a71e58b3a3c32c10f103397ad2a19972b24?chain=mainnet) | `bd21cc2c…` |

`_deployed.mjs` wraps the shared harness (`../_ccip028-fork.mjs`). For each run, it:

1. forks the mainnet tip, or `SIM_BLOCK_HEIGHT` if set, which must be after block 9689364;
2. checks that each contract's live source hashes to its pin;
3. checks that the proposal has not executed and the book's par is unset;
4. executes the deployed proposal with real approver signals on `ccd001-direct-execute`,
   counting the live ones: `SPN4Y5QP…` signalled it on mainnet on 2026-12-10 (`u1`), so a
   fork after that needs two more.

Fixture contracts (the STX-transfer helper) are deployed by a real STX holder,
never by the CCIP-028 deployer. Senders are unsigned and simulated; nothing is
broadcast.

Once CCIP-028 has executed on mainnet, `setup()` stops with "already
executed". To rehearse from before the execution, set `SIM_BLOCK_HEIGHT` to a
height between 9689364 and the execution block.

## Runs (2026-12-10)

| Run | What it shows | Checks | stxer |
| --- | --- | --- | --- |
| `activation-lifecycle.mjs` | The proposal sets par to 2,042.49 STX per 1M MIA (equal to the live formula), the 10,000 MIA minimum and the vault's launch settings. Then one whole batch: the rewards treasury's sBTC is placed on Jing for the full 288-block window, sold through the router (231.59 STX) and sent to the book. `cross-book` pays a 100,000 MIA offer exactly 100 STX and burns 100,000 MIA from the real supply. 131.59 STX stays in the book. | 43/43 | [12f5b43e](https://stxer.xyz/simulations/mainnet/12f5b43ead78bb393c384f1e2bfdd24e) |
| `negatives.mjs` | Before execution: offers fail (u15005, then u15011), `cross-book` and `fuel-fair-book` have nothing to spend, a non-approver signal is refused (u1001), and so is a direct `execute` (u28000). After: a fourth signal is refused (u901) and the execution height stays the same. Every DAO-only book and vault function refuses a stranger (u15000 / u16000). The book enforces par, the minimum, the 10M cap and one offer per address, and `cancel-offer` refunds the whole offer. | 52/52 | [9272a66d](https://stxer.xyz/simulations/mainnet/9272a66d1e26a1f6991181f131198c9e) |
| `redeem-bot.mjs` | The v1 redeem bot (`_redeem-arb-v1.mjs`, frozen from `bots/redeem-arb.mjs` before the pool book) with its own plan and post-conditions. Round 1 undercuts a 95%-of-par offer by asking 501 bp under par: it spends 2,205.62 STX on ALEX for 1.56M MIA and is paid 3,000 STX, a gain of 794.38 STX. In the loop (400 STX per round), three rounds gain 116.51 STX. The bot then stops by itself: its buying has lifted ALEX's price so close to par that the next round would earn under 300 bp. 713.31 STX is left for other sellers. | 46/46 | [aeea2b0e](https://stxer.xyz/simulations/mainnet/aeea2b0e426aa33b0d2f413960e9db1b) |
| `aibtc-skill.mjs` | The aibtc `mia-fair-book` skill's calls and post-conditions ([aibtcdev/skills#516](https://github.com/aibtcdev/skills/pull/516)): `alex-buy`, `place-offer` at the minimum, `change-offer --add`, `fuel-book`, and `cross-book` matching the skill's prediction exactly (1,000.82 STX for 515,000 MIA). On a full book, a cheaper offer evicts the worst one; the same call without the eviction post-condition aborts. Then `cancel-offer`. | 135/135 | [97cea73e](https://stxer.xyz/simulations/mainnet/97cea73e368f5827478be8bfac8d2865) |

Fixtures, all recorded in each run's `result.json`:
- **Treasury top-up:** the rewards treasury held 0 sBTC at the fork, so a real holder adds 100,000 sats.
- **STX for the vault:** a real STX holder sends STX to the vault in place of sBTC proceeds (bot and skill runs).
- **Seller:** a real MIA holder is the seller.
- **Full book:** fresh addresses receive MIA from a real holder to fill the book (skill run).

## Run

From the repo root:

```sh
node simulations/deployed/activation-lifecycle.mjs
node simulations/deployed/negatives.mjs
node simulations/deployed/redeem-bot.mjs
SKILL=/path/to/aibtcdev/skills/mia-fair-book/mia-fair-book.ts bun simulations/deployed/aibtc-skill.mjs
```

Reports go to `simulations/results/deployed-*/result.json`.

The skill run imports the skill's TypeScript entry, so it runs under `bun` from
a checkout of `aibtcdev/skills` with its dependencies installed. The other
three need only `node`.
