// stxer-ccd015-front-run.mjs: front-running and sandwiching a clear, on a
// mainnet fork after CCIP-028 (three real approver signals). Exact against
// the JS model in _book-model.mjs, and against the counterfactual clear
// without the attackers (bots/_chain.mjs clearLocal).
//
//   - Honest sellers: 100,000 MIA in pool 20 and 100,000 MIA in pool 30. The
//     budget would buy pool 30 and half of pool 20 at pool 20's price.
//   - Front-runner: holds 100,000 MIA in pool 10 all week (a bait price) and,
//     in the freeze, right before the clear, moves it to pool 49 (a move to a
//     cheaper pool is allowed in the freeze).
//   - Sandwich: a fresh address deposits 100,000 MIA into pool 48 in the
//     freeze, a stranger clears, and right after the clear (epoch 2 is open)
//     it claims and withdraws what did not sell.
// Checks: one price for everyone, set by the pool the budget stops in; the
// attackers are paid exactly that price per MIA, never more; the honest
// sellers lose only what the lower price and the attackers' share cost them;
// nobody is paid above the counterfactual price; the budget is fully
// accounted for.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-front-run.mjs
import { getAddressFromPrivateKey, Pc, PostConditionMode } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, clearLocal, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-front-run');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`6${i}`.repeat(32) + '01', 'mainnet');
const H20 = fresh(1), H30 = fresh(2), FR = fresh(3), SW = fresh(4);
const deny = (pcs) => ({ mode: PostConditionMode.Deny, pcs });
const miaPc = (who, amt) => Pc.principal(who).willSendEq(amt).ft(MIA, 'miamicoin');

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  h.report.fixtures.push(`Fresh sellers and attackers funded with real MIA by ${SELLER}; ${STX_HOLDER} funds the budget.`);
  const par = (await readBook(h.reader(), BOOK)).par, p20 = poolPrice(par, 20);
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  const all = [H20, H30, FR, SW];
  for (const w of all) await h.call(`fund ${w.slice(0, 6)} with 100,000 MIA`, SELLER, MIA, 'transfer', [u(M(100000)), P(SELLER), P(w), Cl.none()], '(ok true)');
  for (const [w, t] of [[H20, 20], [H30, 30], [FR, 10]]) { await h.call(`${w.slice(0, 6)} deposits 100,000 MIA into pool ${t}`, w, BOOK, 'deposit', [u(t), u(M(100000))]); m.deposit(w, t, M(100000)); }
  const budget = (M(150000) * p20) / PAR_SCALE + 1n;
  await h.call(`real holder funds ${budget} uSTX`, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(budget), P(BOOK)]);

  // the counterfactual: the same budget, honest sellers only
  const honestPools = Array.from({ length: 50 }, (_, t) => (t === 20 || t === 30 ? M(100000) : 0n));
  const cf = clearLocal(honestPools, par, budget);
  h.check('without attackers: pool 20 at its price, half sold', `${cf.level} ${cf.fills[30]}`, `20 ${M(100000)}`);
  const cfPaid20 = (cf.fills[20] * cf.price) / PAR_SCALE, cfPaid30 = (cf.fills[30] * cf.price) / PAR_SCALE;

  // ---- the freeze: front-run and sandwich ----
  await h.toClose('freeze', 144n);
  await h.call('front-runner moves 10 -> 49 in the freeze (cheaper: allowed)', FR, BOOK, 'move', [u(49)], `(ok u${M(100000)})`, deny([miaPc(FR, M(100000)), miaPc(BOOK, M(100000))]));
  m.move(FR, 49);
  await h.call('sandwich deposits 100,000 MIA into pool 48 in the freeze', SW, BOOK, 'deposit', [u(48), u(M(100000))]); m.deposit(SW, 48, M(100000));
  await h.toClose('close');
  const w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('a stranger clears', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
  for (const t of [20, 30, 48, 49]) await cmp.pool('after the clear', t);
  for (const x of all) await cmp.position(`after the clear ${x.slice(0, 6)}`, x);
  await cmp.totals('after the clear');
  h.report.clear = { level: w.want.level, price: String(w.want.price), counterfactualPrice: String(cf.price), fills: w.want.fills.map(String).filter((f, t) => [20, 30, 48, 49].includes(t)) };
  h.check('with attackers the price is lower or equal (cheapest first)', w.want.price <= cf.price, true);

  // every seller: STX per MIA sold = the one clearing price (rounded down)
  for (const [x, t, q] of [[FR, 49, M(100000)], [SW, 48, M(100000)], [H30, 30, M(100000)], [H20, 20, M(100000)]]) {
    const v = m.view(x), sold = q - v.mia;
    h.check(`${x.slice(0, 6)} (pool ${t}) paid at the clearing price, never more`, ((sold * w.want.price) / PAR_SCALE - v.ustx).toString(), (d) => BigInt(d) >= 0n && BigInt(d) <= 2n);
  }
  const vH20 = m.view(H20), vH30 = m.view(H30);
  h.report.honest = { pool20: { with: String(vH20.ustx), without: String(cfPaid20) }, pool30: { with: String(vH30.ustx), without: String(cfPaid30) } };
  h.check('the honest sellers get less than without attackers (the undercut lowers their price or fill)', vH20.ustx + vH30.ustx < cfPaid20 + cfPaid30, true);

  // ---- the sandwich exits right after the clear ----
  await h.read('epoch 2 open: not frozen', BOOK, '(is-frozen)', 'false');
  const vs = m.view(SW), stx0 = await h.stx('sandwich STX', SW);
  if (vs.mia > 0n) {
    await h.call('sandwich withdraws its unsold MIA right after the clear (and is paid)', SW, BOOK, 'withdraw', [u(vs.mia)], '(ok u0)'); m.withdraw(SW, vs.mia);
  } else {
    await h.call('sandwich (sold out) claims right after the clear', SW, BOOK, 'claim', [], `(ok u${vs.ustx})`); m.claim(SW);
  }
  h.check('sandwich paid exactly its share', ((await h.stx('sandwich STX after', SW)) - stx0).toString(), vs.ustx.toString());
  const due = [H20, H30, FR].map((x) => m.claim(x));
  await h.call('claim-many for the rest', CALLER, BOOK, 'claim-many', [Cl.list([H20, H30, FR].map(P))], `(ok u${due.reduce((a, b) => a + b, 0n)})`);
  for (const x of all) await cmp.position(`end ${x.slice(0, 6)}`, x);
  await cmp.totals('end');
  h.check('the whole budget is spent or left as budget (spent + leftover = funded)', (m.spent + (await readBook(h.reader(), BOOK)).budget).toString(), (v) => BigInt(v) === budget);
  h.done();
}
main().catch(h.fail);
