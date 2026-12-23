// stxer-ccd015-grief-costs.mjs: can dust positions make clear or claim-many
// too expensive? Mainnet fork after CCIP-028 (three real approver signals),
// real MIA; costs are the node's execution_cost against the epoch 4.x tenure
// limits.
//
//   1. 100 fresh sellers, two per pool in all 50 pools: one real (10,000 MIA)
//      and one dust position (deposit 10,000 MIA, withdraw all but 1
//      micro-MIA: withdraw has no minimum on what stays).
//   2. The budget sells out all 50 pools (the worst case for clear). The cost
//      does not depend on the number of sellers: same bound as with one
//      seller per pool (stxer-ccd015-pool-costs.mjs: 277 reads, 107 writes).
//   3. claim-many with 50 owners, each in a different pool (the worst case:
//      every owner reads its own pool and sums), for the real sellers and
//      again for the 50 dust sellers.
//   4. A deposit into a pool with many positions costs the same as into an
//      empty one.
// Finding: claim-many where every owner is the last seller of its pool (crumbs
// released per owner) costs ~500 reads / 200 writes, above the 380 / 160 gate of
// tests/book/costs.test.ts (which measures claim-many without that path), still
// under 2% of the tenure limits.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-grief-costs.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-grief-costs');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const key = (i) => (i + 0x80).toString(16).padStart(2, '0').repeat(32) + '01';
const REAL = Array.from({ length: 50 }, (_, i) => getAddressFromPrivateKey(key(i), 'mainnet'));
const DUST = Array.from({ length: 50 }, (_, i) => getAddressFromPrivateKey(key(i + 50), 'mainnet'));
const LATE = getAddressFromPrivateKey(key(100), 'mainnet'), EMPTY = getAddressFromPrivateKey(key(101), 'mainnet');
const LIMIT = { runtime: 5_000_000_000, read_count: 30_000, read_length: 200_000_000, write_count: 15_000, write_length: 15_000_000 };
const costs = (h.report.costs = []);
function cost(label, r) {
  const c = r.receipt.execution_cost;
  const share = Object.fromEntries(Object.keys(LIMIT).map((k) => [k, c[k] / LIMIT[k]]));
  const [dim, top] = Object.entries(share).sort((a, b) => b[1] - a[1])[0];
  costs.push({ label, ...c, binding: dim, percent: +(100 * top).toFixed(3) });
  console.log(`COST ${label}: ${JSON.stringify(c)} -> ${(100 * top).toFixed(3)}% of ${dim}`); h.save();
  return { ...c, percent: 100 * top };
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  h.report.fixtures.push(`102 fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} funds the budget.`);
  const par = (await readBook(h.reader(), BOOK)).par;
  const Q = M(10000);
  for (const [i, w] of [...REAL, ...DUST, LATE, EMPTY].entries())
    await h.call(`fund seller ${i}`, SELLER, MIA, 'transfer', [u(Q), P(SELLER), P(w), Cl.none()], '(ok true)');
  for (let t = 0; t < 50; t++) {
    await h.call(`real seller deposits 10,000 MIA into pool ${t}`, REAL[t], BOOK, 'deposit', [u(t), u(Q)]);
    await h.call(`dust seller deposits 10,000 MIA into pool ${t}`, DUST[t], BOOK, 'deposit', [u(t), u(Q)]);
    await h.call(`dust seller withdraws all but 1 micro-MIA (pool ${t})`, DUST[t], BOOK, 'withdraw', [u(Q - 1n)], '(ok u1)');
  }
  await h.read('pool 0: two sellers, 10,000.000001 MIA', BOOK, '(get-pool u0)', (v) => v.includes('(sellers u2)') && v.includes(`(mia u${Q + 1n})`));
  const dCrowd = cost('deposit into a pool with 2 sellers', await h.call('late seller deposits into pool 0', LATE, BOOK, 'deposit', [u(0), u(Q)]));
  await h.call('the late seller leaves again', LATE, BOOK, 'withdraw', [u(Q)], '(ok u0)');

  // ---- budget for all 50 pools at par (every pool at its own price is cheaper) ----
  const b = await readBook(h.reader(), BOOK);
  const total = b.pools.reduce((x, q) => x + q, 0n);
  h.check('all 50 pools hold 10,000.000001 MIA', b.pools.every((q) => q === Q + 1n), true);
  const budget = (total * par + PAR_SCALE - 1n) / PAR_SCALE;
  await h.call(`real holder funds ${budget} uSTX`, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(budget), P(BOOK)]);
  await h.toClose('epoch 1');
  const c = cost('clear: 50 pools, 100 positions, sold out', await h.call('a stranger clears', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${total}) (price-scaled u${par}) (spent u${b.pools.reduce((x, q) => x + (q * par) / PAR_SCALE, 0n)})))`));
  h.check('clear within the simnet gate (<= 300 reads, <= 120 writes): sellers do not add cost', c.read_count <= 300 && c.write_count <= 120, true);
  h.check('clear under 2% of every tenure limit', c.percent < 2, true);
  const m1 = cost('claim-many: 50 real sellers in 50 pools', await h.call('claim-many for the 50 real sellers', CALLER, BOOK, 'claim-many', [Cl.list(REAL.map(P))]));
  const m2 = cost('claim-many: 50 dust sellers in 50 pools (last sellers: crumbs released)', await h.call('claim-many for the 50 dust sellers', CALLER, BOOK, 'claim-many', [Cl.list(DUST.map(P))]));
  h.check('claim-many (real) within the simnet gate (<= 380 reads, <= 160 writes) and under 2%', m1.read_count <= 380 && m1.write_count <= 160 && m1.percent < 2, true);
  // finding: when every owner is the last seller of its pool, each claim also releases the pool's
  // crumbs (owed-ustx and total-spent-ustx read and written once more per owner): the costliest
  // claim-many, above the simnet gate of tests/book/costs.test.ts, still under 2% of the tenure limits
  h.check('claim-many (dust, every owner the last seller) is the costliest: above the 380-read / 160-write gate, under 2%', m2.read_count > 380 && m2.write_count > 160 && m2.percent < 2, true);
  h.report.finding = `claim-many of 50 last sellers: ${m2.read_count} reads, ${m2.write_count} writes (gate 380 / 160; ${m2.percent.toFixed(3)}% of the tenure read limit)`;
  await h.read('nothing owed after both claim-manys (crumbs released)', BOOK, '(get owed-ustx (get-info))', 'u0');
  await h.read('book STX = budget', BOOK, '(is-eq (stx-get-balance current-contract) (get-budget))', 'true');
  const dEmpty = cost('deposit into an empty pool', await h.call('a seller deposits into an empty pool (gen 1)', EMPTY, BOOK, 'deposit', [u(7), u(Q)]));
  h.check('a deposit costs the same with or without other sellers (reads within 2)', Math.abs(dCrowd.read_count - dEmpty.read_count) <= 2, true);
  h.done();
}
main().catch(h.fail);
