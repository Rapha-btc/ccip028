# Review of PR #14: how `settle` and `finish` replace PR 15's per-step writes

Review notes on `contracts/extensions/ccd015-redemption-book-mia-stx.clar` at 35b5d38 (commit aac722a),
compared with the book as merged from PR 15 (cf76c17). Line numbers are from the file at 35b5d38.

**The idea:** read once at the start of an action, write once at the end, instead of reading and writing
at every small step. Same results, about 40% cheaper (full clear 476 → 277 reads, claim-many of 50
703 → 356 reads, per the aac722a commit message).

## Storage change behind it

PR 15 kept two maps per pool: `pools` (`mia`, `p`, `gen`, `scale`) and `pool-dues` (`sellers`, `owed`).
PR 14 merges them: `pools` now holds all six fields, and `EMPTY_POOL` is the one default for a pool never
used. Every action reads and writes one pool entry instead of two.

## Every action follows the same three steps

`deposit` (290), `withdraw` (330), `move` (366) and `claim-one` (428, used by `claim-for` 411 and
`claim-many` 420):

1. `settle owner`: pay what you earned, compute what is left, write nothing else.
2. the action's own checks and MIA transfers.
3. `finish`: write the pool(s) and your position; then `release`: lower the book's total owed.

## `settle` (804): read and pay, no bookkeeping writes

1. Reads your position and your pool once (`get-pool-state`), and passes that state on.
2. `compounded` (749) gives the MIA you still hold; its body is identical to PR 15, it only receives
   the state instead of reading it. `gain-of` (784, unchanged) gives the STX you earned, rounded down.
3. Pays those STX; this is its only transfer and its only write.
4. Returns `{ from, state, mia, ustx }`:
   - `from`: `(some pool)` if you had a position, `none` if not. Replaces PR 15's `pool: u0`, which
     could not tell "pool 0" from "no position".
   - `state`: the pool with its `owed` already lowered by your payment. Not written here.
   - `mia`: what you still hold; `ustx`: what you were just paid.

What moved out of `settle`:

| PR 15, inside `settle` | PR 14 |
|---|---|
| `(var-set owed-ustx (- (var-get owed-ustx) pay))` | `release` (836), called by each action after `finish`; once per batch in `claim-many` |
| `(sub-pool-owed (get pool pos) pay)` | the subtraction is the returned `state` (`owed - pay`); `finish` writes it |

## `finish` (843): every write, in one place

Arguments: `held` (what `settle` returned), `sub` (MIA leaving your old pool), `pool` (where you are
after the action), `add` (MIA entering it), `amount` (your position after the action).

| Action | `sub` | `add` |
|---|---|---|
| `deposit` | 0 | the deposit |
| `withdraw` | the amount withdrawn | 0 |
| `move` | your whole position | your whole position |
| `claim` | 0 | 0 |

First it computes `old`: the state from `settle` minus `sub` MIA (`sub-floor`, never below 0, because
rounding can leave a pool slightly under the sum of its positions; PR 15's `sub-pool-mia` did the same).

**Branch 1, same pool and MIA left** (`from` is `(some pool)` and `amount > 0`):
add `add` MIA to `old`; write the pool only if something changed (you were paid, MIA left, or MIA came
in); then rewrite your position. The position is always rewritten, so its starting point (`p`, `s`)
moves to now and the same sales are never paid twice.

**Branch 2, everything else** (no position yet, a different pool, or nothing left):
1. If you had a pool, write it back as `leave old` (906): one seller less; if you were its last seller,
   the pool's leftover STX crumbs go back to the budget (`owed-ustx` and `total-spent-ustx` lowered,
   `owed` and `sellers` set to 0).
2. If you still hold MIA, read the pool you are joining, add your MIA and one seller, write it, then
   write your position.
3. Otherwise delete your position.

| Action | `from` | Path |
|---|---|---|
| first `deposit` | none | join |
| `deposit` / `withdraw` / `claim` in your pool, MIA left | your pool | branch 1 |
| `move` | old pool | leave old, join new |
| `withdraw` of everything | your pool | leave, delete |
| `claim` on a sold-out position | your pool | leave, delete |
| `deposit` after selling out, into another pool | old pool | leave old, join new |

`write-position` (933) is now only a `map-set` on `positions` with the state it is given; joining and
leaving (PR 15's `join-pool`, `leave-pool`) and deletion live in `finish`.

## Then `release` (836)

`(and (> ustx u0) (var-set owed-ustx (- (var-get owed-ustx) ustx)))`: the book's total owed drops by
what `settle` paid. Called after `finish` in `deposit`, `withdraw`, `move` and `claim-for`, and once
with the batch total in `claim-many`.

## `clear` never calls `settle`

`clear` works on pools only and touches no seller: it takes the MIA it buys out of each pool, adds the
STX they earned to that pool's `owed`, and moves the pool's running counters (`p`, `s`), which say how
much each MIA in the pool has earned so far. Walking the sellers is impossible in one block with
thousands of them. Each seller settles later, on their next `deposit`, `withdraw`, `move` or `claim`, or
when a bot runs `claim-many` for them: `settle` turns the pool counters into that seller's share and
pays it. Gains are created only by `clear` (at most once per epoch, `u15032` before the close); sending
STX to the book only grows the next budget.

### What changed in the clear path

- `fill-step` reads each pool once (`get-pool-state`) and passes that state to `apply-fill`. PR 15 read
  the same pool three times: `get-sellable-mia`, `get-pool-state` inside `apply-fill`, and
  `get-pool-dues` inside `add-pool-owed`.
- `add-pool-owed` is gone: `apply-fill` adds the STX to the pool's `owed`
  (`(owed (+ (get owed state) ustx))`) in the same `map-set pools` as the MIA, one write instead of two.
- `find-step` and `fill-step` read par once per clear (carried in the fold) instead of once per pool.
- Dev pay in `clear`: `to-dev` is `(min-of acquired (- DEV_MIA_TOTAL (min-of bought DEV_MIA_TOTAL)))`,
  with `bought` = `total-bought-mia` before this clear. Read inside out: what already went to the devs
  (`bought`, capped at 20M), the room left (20M minus that), and this clear's share (what it acquired, up
  to the room). Same result as PR 15's `dev-room`; the inner `min-of` keeps the subtraction at 0 once
  20M is passed. The share is sent at once to `ccd015-dev-pay-mia` instead of being held and counted in
  `dev-total` / `dev-held`; `total-burned-mia` becomes `total-bought-mia`, and `get-info` derives
  `total-to-dev-mia` and `total-burned-mia` from it. `stxer-ccd015-dev-cap-boundary.mjs` checks a clear
  crossing 20M (8M to dev, 1M burned).

## What to check, and what is checked

- Every caller writes the state `settle` returns and calls `release` with what it paid; otherwise the
  book would think it still owes STX already paid. Checked in the code for all four actions and
  `claim-many`.
- A payment never exceeds what its pool owes (`owed - pay` would underflow and abort). Holds because
  `gain-of` rounds down; `stxer-ccd015-pool-rounding.mjs` checks every pool, position and total to the
  micro-unit against an independent model, and `stxer-ccd015-weekly-flow.mjs` checks book STX = budget +
  owed after every action over four weeks.
- `finish` is the one function all four actions go through: worth a hostile reviewer's first look.
  100% of its lines and both sides of its branches are hit by the stxer sims
  (`simulations/TRACE-COVERAGE-ccd015-redemption-book-mia-stx.md`).
