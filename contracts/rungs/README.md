# mia-rung

A rung is a shared pool of MIA holders that sells MIA to the DAO through one
offer in the `ccd015` redemption book. The offer is priced at par minus a fixed
discount (2.5% to 37.5%; the contract name `mia-rung-<bps>-v1` sets it). When
the book crosses and buys MIA, the STX lands in the rung, and each member gets
its pro-rata share of that STX, plus whatever MIA of its own has not sold yet.

One source, deployed 10 times (one per discount). `mia-rung-dispatch` deposits,
claims, withdraws and pushes across several rungs in one call, limited to these
10 principals. `pre-exec-mia-rung.clar` is the earlier design, kept for
reference only and not deployed.

## Constants

| Constant | Value | Purpose |
| --- | --- | --- |
| `MAX_MIA` | 10M MIA | Most MIA a rung holds (book offer + held). |
| `MIN_MARKET` | 10k MIA | Smallest offer the rung places in the book (the book's rung minimum). |
| `MIN_DEPOSIT` | 1k MIA | Smallest deposit. Makes re-queuing the offer with dust deposits cost something. |
| `SOLD_OUT_DUST` | 10 µMIA | Below this much MIA left, the round counts as sold out. |
| `SCALE` | 1e12 | Precision of `unfilled-index` (1.0 = `SCALE`). |
| `PROCEEDS_SCALE` | 1e18 | Precision of `proceeds-index`. |
| `MINT_FLOOR` | 1e9 | When `unfilled-index` falls below it, the rung rescales. |
| `RESCALE` | 1000 | Rescale factor: shares ÷ 1000, index × 1000. |
| `MAX_SCALE_STEPS` | 3 | How many rescales a member's shares are carried across; past that they round to 0. |
| `MARKET`, `MIA` | | The book and the MIA token. |
| `NAME_PREFIX`, `NAME_SUFFIX` | `mia-rung-`, `-v1` | `initialize` checks the contract's own name matches the bps. |

`ask-for(amount)` is the total STX price of `amount` MIA:
`amount × par ÷ PAR_SCALE × (10000 − spread-bps) ÷ 10000`.
For example, at a 10% spread, 1M MIA asks 90% of its par value.

## State to watch

| State | Purpose |
| --- | --- |
| `initialized`, `spread-bps` | Set once by `initialize`; the rung's discount below par. |
| `held-mia` | MIA in the rung, not in the book yet (below `MIN_MARKET`, over the cap, or waiting for par). |
| `market-size` (read from the book) | MIA in the rung's offer right now. |
| `total-shares`, `members` | All members' shares, and how many members, in the current round. |
| `unfilled-index` | MIA each share still has. Starts at `SCALE` and falls as the offer fills. A member's MIA = shares × `unfilled-index` ÷ `SCALE`. |
| `proceeds-index` | STX earned per share, cumulative. A member is owed shares × (`proceeds-index` − its `paid-index`) ÷ `PROCEEDS_SCALE`. |
| `proceeds-carry` | The remainder of that division, carried into the next STX accounting so no µSTX is lost to rounding. |
| `stx-accounted` | STX the rung already counted; new STX = balance − this. |
| `current-proceeds` | STX the current round still owes its members. |
| `scale` | Rescale counter: 0, then +1 at each rescale. |
| `scale-start` | Map: scale number → `proceeds-index` when that rescale happened, so STX earned before and after a rescale is paid at the right share size. |
| `epoch` | The current round number. A round closes when the rung sells out (`roll-tail`) or the last member leaves. |
| `epoch-final-proceeds` | Map: round → `proceeds-index` at close, so a closed round's members can still claim their STX later. |
| `epoch-final-unfilled` | Map: round → `unfilled-index` at close, for the MIA a closed round's members get back. |
| `epoch-final-scale` | Map: round → `scale` at close. |
| `epoch-reserve` | Map: closed round → members yet to claim (`left`), leftover MIA (`reserve`), unpaid STX (`proceeds`). The last claimer gets whatever is left. |
| `reserved-mia` | MIA set aside for closed rounds; never pushed to the book. |
| `positions` | Per member: round, scale, shares, and `paid-index` (the `proceeds-index` it was last paid at). |

## Read-only functions

| Function | Returns |
| --- | --- |
| `get-spread-bps` | The rung's discount below par, in bps. |
| `get-state` | Snapshot for UIs and indexers: discount, `ask` (STX asked for the MIA on the book), round, `total-shares`, `members`, `scale`, both indexes, `held-mia`, `resting` (MIA on the book) and `pooled` (the rung's MIA, shares × index). |
| `get-position(who)` | A member's `shares` (at the current scale), `mia` it would get back and `stx` it is owed. |

### `get-position(who)` in detail

Same code as `get-position` in prod `jing-buy-stx-10-v2`, with sBTC renamed to
MIA: the share/index math does not depend on the token. The one MIA-specific
input, the MIA on the book, comes through `market-size`, which reads the rung's
offer from the `ccd015` book (`get-offer`, then its `amount`, default 0): a
plain uint in µMIA, the same shape Jing's version got from its market.

- No position: all zeros.
- Which round: `current` is true if the member is in the current round. Then it
  uses the live `scale` and indexes; otherwise that closed round's frozen ones
  (`final-scale`, `final-unfilled`, `final-index`).
- `sh`: the member's shares, converted to that scale with `carried()`.
- `input` (MIA it would get back):
  - the only member of the current round gets everything: book offer +
    `held-mia`, so rounding leaves no dust;
  - otherwise shares × `unfilled-index` ÷ `SCALE`.
- STX: `earned()` computes shares × (index now − its `paid-index`), across any
  rescales.
- `epoch-payout`: if it is the last member left in a closed round, it gets that
  round's whole leftover reserve and unpaid proceeds instead of its computed
  share, so no rounding dust is stranded.

Caveat: `get-position` is read-only, so it cannot run `sync`. A fill since the
last `sync` does not show until someone calls `sync`.

### `epoch-payout` and the `final-*` getters

Byte-identical to prod `jing-buy-stx-10-v2`; no reason to change them: they
only pick between numbers already computed, or read saved indexes and scale,
and none of that depends on the token.

- `epoch-payout(e, input, proceeds)`: what a member actually gets. The only
  member of the current round gets all of `current-proceeds`; the last claimer
  of a closed round (`left` = 1) gets the round's whole `reserve` MIA and
  `proceeds` STX; anyone else gets its computed `input` and `proceeds`.
- `final-unfilled(e)`: a closed round's frozen `unfilled-index`, or 0.
- `final-index(e)`: a closed round's frozen `proceeds-index`, or the live one.
- `final-scale(e)`: a closed round's frozen `scale`, or the live one.

### `carried`, `earned`, `earned-step`

Identical to prod `jing-buy-stx-10-v2`.

- `carried(shares, from, to)`: shares at scale `to` = shares ÷ 1000^(to − from);
  0 past 3 rescales.
- `earned(shares, from, to, paid, upto)`: STX owed since `paid`, across
  rescales: the span is cut into one segment per scale and the segments are
  added up.
- `earned-step`: one segment (step 0 to 3). It starts at the member's
  `paid-index` (step 0) or at that scale's `scale-start`, ends at the next
  `scale-start` (or `upto` for the last one), and adds
  shares at that scale × (end − start) ÷ `PROCEEDS_SCALE`.

### `market-size`, `pooled-mia`, `initialize`, `sub0`

- `market-size`: MIA in the rung's book offer, or 0.
- `pooled-mia`: the rung's MIA by the share math,
  `total-shares × unfilled-index ÷ SCALE`.
- `initialize(bps)`: once only (`u7002`); bps < 10000 (`u7010`); the contract's
  own name must be `mia-rung-<bps>-v1` (`u7009`). Sets `spread-bps`, prints
  `rung-initialize`. Anyone can call it: the name fixes the discount, so no
  admin key is needed.
- `sub0(a, b)`: a − b, or 0 if b is bigger (never underflows).

**Can `pooled-mia` differ from the real MIA in the rung (book offer +
`held-mia`)?** Yes, for three reasons:

- After a fill, before `sync`: the book sold MIA but the index has not dropped
  yet. `sync` compares the two (`actual` vs `recorded`) to compute the new
  index.
- Rounding: a few µMIA under (e.g. `pooled u1999999995` vs
  `held-mia u2000000000` in the scale-epochs sim).
- Gifts: MIA sent straight to the rung is not in the share math; it goes to
  whoever is last out.

MIA reserved for closed rounds (`reserved-mia`) is counted on neither side.

### `sync`

Same math as `sync` in prod `jing-buy-stx-10-v2`. Changes: sBTC renamed to
MIA (`reserved-sats` → `reserved-mia`, `held-sats` → `held-mia`,
`pooled-sbtc` → `pooled-mia`), and Jing's `log-rescale` call to its ladder
contract is replaced by a `rung-rescale` print (MIA has no ladder; an indexer
rebuilding share balances from events needs to see shares divided by 1000).

1. Reads: `local` = MIA balance − `reserved-mia`; `actual` = book offer +
   `local` (real MIA); `recorded` = `pooled-mia` (what the shares say);
   `gained` = STX balance − `stx-accounted` (new STX).
2. Sets `held-mia = local`. With no shares it stops there.
3. New index: if `actual < recorded`, MIA was sold, so the index drops in
   proportion: `index × actual ÷ recorded`. It never goes up.
4. STX: `proceeds-index += (gained × 1e18 + carry) ÷ shares`, the remainder
   to `proceeds-carry`; `stx-accounted` = balance; `current-proceeds += gained`.
5. Then one of three:
   - under 10 µMIA left or index < 1e6: `roll-tail` closes the round;
   - index < 1e9: rescale: index × 1000, shares ÷ 1000, `scale` + 1,
     `scale-start` records the current `proceeds-index`, carry reset (under
     1 µSTX), `rung-rescale` printed;
   - otherwise it just stores the new index.

### `deposit`

1. Guards: initialized, amount ≥ 1k MIA, then `sync`, then deposit + held +
   book ≤ 10M (`u7017`).
2. `settle-proceeds` pays what the member is already owed and converts its
   shares to the current scale (or ends a position in a closed round).
3. The MIA moves in.
4. `orphan`: if the rung has no shares, MIA already sitting there (gifts) is
   added to this deposit.
5. Shares = `(amount + orphan) × SCALE ÷ unfilled-index`, total capped at 1e18.
6. If held + new + book ≥ 10k MIA, `push-to-market`; `held-mia` keeps what was
   not pushed (cap or failed push).
7. The position gets the current round and scale, the shares are added, and
   `paid-index` = current `proceeds-index`, so the member earns nothing from
   past fills. `proceeds-carry` is reset (the divisor changes; the carry is
   under 1 µSTX). `members` + 1 if new.
8. Prints `rung-deposit`; returns amount, shares, round and anything just paid.

Versus prod `jing-buy-stx-10-v2`, only four changes; the shares and settle
logic (steps 2, 4, 5, 7) are unchanged:

1. The 10M cap check (`u7017`): Jing has no cap; the book refuses an offer
   over 10M.
2. Partial push: Jing pushes all or nothing (`held = 0` on success,
   `held = to-push` otherwise). Here `push-to-market` returns what it pushed
   and `held-mia = to-push − pushed`, so a gift that takes the rung over 10M
   waits in `held-mia` instead of failing the whole push (bounty fix 8ac5825).
3. Fixed minimum: Jing reads its market's `min-market` live; here
   `MIN_MARKET` (10k MIA) matches the book's rung minimum.
4. Jing's ladder `log-deposit` becomes a `rung-deposit` print; sBTC → MIA.

## How the indexes work

In short: each share tracks two running numbers: MIA left per share
(`unfilled-index`) and STX earned per share (`proceeds-index`). A member's
payout is their shares × the change in those numbers since they last acted.

When `unfilled-index` gets too small, `unfilled-index` is multiplied by 1000
and `total-shares` is divided by 1000. When `unfilled-index` is near zero, the
round closes and a new one starts.

The product `total-shares × unfilled-index` is the rung's MIA: ×1000 on one
side and ÷1000 on the other leave that product, and so the MIA, unchanged.

The math is the same as prod `jing-buy-stx-10-v2`. `carried`, `earned`,
`epoch-payout` and `count-reserve-claim` are identical; `sync`,
`settle-proceeds`, `roll-tail` and `get-position` change only sBTC to MIA and
the ladder log calls to `print`. Rescales and round changes happen
automatically inside `sync`, which `deposit`, `withdraw`, `claim` and `push`
call first (anyone can also call `sync` alone); a round also ends inside
`withdraw` when the last member leaves.

**`unfilled-index`: MIA left per share.** It starts at `SCALE` (1e12), which
means 100%: the rung's MIA is `total-shares × unfilled-index ÷ SCALE`
(`pooled-mia`, line 272). Each fill lowers it in proportion: if half the MIA
sells, it goes from 1e12 to 5e11. A deposit gets
`shares = amount × SCALE ÷ unfilled-index`, so a late joiner buys in at the
current index and does not share earlier fills.

**Rescale (in `sync`).** If a fill would take the index below `MINT_FLOOR`
(1e9, i.e. 0.1% left), the rung keeps precision instead of letting the index
shrink to a few digits:

| | `unfilled-index` | `total-shares` | `scale` |
| --- | --- | --- | --- |
| before | 5e8 | 1e12 | 0 |
| after | 5e11 (× 1000) | 1e9 (÷ 1000) | 1 (+1) |

The MIA is unchanged: 1e9 × 5e11 ÷ 1e12 = 500 MIA, before and after. So after
`sync` the index is always between 1e9 and 1e12. `SCALE` itself is a constant
and never changes.

**Old positions across a rescale.** A position stores the `scale` it was
written at. When the member comes back, `carried()` converts its shares to the
current scale:

```
current shares = stored shares ÷ 1000 ^ (current scale − stored scale)
```

For example, X stored 1e12 shares at scale 0; after one rescale (scale 1) they
count as 1e9, matching the index that is now 1000× larger.

A rescale does not change the round (`epoch`), and it does not touch any
position: it only rescales `unfilled-index` and `total-shares` and bumps
`scale`. Each member is converted lazily, the next time it deposits, claims or
withdraws. Its stored `scale` tells the contract how many rescales it missed.
`settle-proceeds` then rewrites the position with the converted shares, the
current `scale` and the current `proceeds-index` as `paid-index`, so the next
conversion starts from there. Past 3 rescales
(`MAX_SCALE_STEPS`) `carried()` returns 0: the position is worth under
1e-9 of what it started with. STX earned before a rescale is still paid:
`earned()` uses `scale-start` to split the member's earnings at each rescale.

**Rescales never cost a member its STX.** Only fills (the DAO buying) lower
`unfilled-index`; deposits mint shares at the current index and cannot. A fill
hits every member pro-rata: the MIA it sells is paid for in STX, credited to
every share through `proceeds-index`. A rescale only renumbers the MIA side
(index × 1000, shares ÷ 1000); the STX already earned is kept, and `earned()`
pays it across rescales, one segment per scale (`scale-start` marks where each
segment begins). Example: X has 1e12 shares at scale 0, paid up to index 100;
one rescale happens at index 500; the index is now 800. X is owed
(1e12 × (500 − 100) + 1e9 × (800 − 500)) ÷ 1e18.

So a small depositor whose MIA sold gets its full STX for it, whoever else is
in the rung, and a large depositor cannot shrink anyone's position. What
`carried()` zeroes after more than 3 rescales is only the MIA still unsold,
and each rescale means the MIA per original share fell at least 1000×, so that
is at most 1e-12 of the deposit (10 µMIA on a 10M MIA deposit). That dust is
not stranded: it stays in the rung and ends with the last member.
(`stxer-mia-rung-rescale4.mjs` and `stxer-mia-rung-scale-epochs.mjs` test it.)

**`proceeds-index`: STX earned per share.** Each `sync` adds
`new STX × PROCEEDS_SCALE ÷ total-shares` (the remainder goes to
`proceeds-carry`). A member is owed
`shares × (proceeds-index − its paid-index) ÷ PROCEEDS_SCALE`, then its
`paid-index` moves up to the current index.

**Size check.** MIA has 6 decimals, so a full 10M MIA rung holds 1e13 µMIA.
The most shares one deposit can get:

```
shares = amount × SCALE ÷ lowest unfilled-index
1e16   = 1e13   × 1e12  ÷ 1e9
```

That is under the 1e18 cap (`ERR_TOO_MANY_SHARES`), and the largest product in
the math (STX supply × 1e18 ≈ 2e33) stays far below the uint limit (≈ 3.4e38).
The scales are ratios, so they did not change from the Jing (sBTC, 8 decimals)
fork; only the raw numbers are larger.

**When a round closes (`epoch`).** `sync` calls `roll-tail` when the rung is
sold out, meaning less than `SOLD_OUT_DUST` (10 µMIA) is left or the index
would fall below `MINT_FLOOR ÷ RESCALE` (1e6, about a millionth left). The
round's indexes are frozen in the `epoch-final-*` maps, its leftover MIA and
unpaid STX go to `epoch-reserve`, and a new round starts at index `SCALE`
with 0 shares. A round also ends when its last member withdraws.

## Events

`rung-initialize`, `rung-deposit` (with `held`, MIA still off the book), `rung-withdraw` (with `held`), `rung-rescale` (epoch, new scale, indexes, shares), `rung-push` (MIA added, new
offer size, new ask), `rung-payout` (STX and MIA paid, with the round), and
`rung-epoch-closed` (sold-out roll with reserve, proceeds, members and
`final-proceeds-index`, or the last member out). One SecondLayer subscription indexes all 10 rungs.
