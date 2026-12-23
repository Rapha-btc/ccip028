// stxer-ccd015-two-rescales.mjs: a position two scale changes behind its pool
// (compounded's "two or more" arm) on a mainnet fork, after CCIP-028
// activates (three real approver signals). Every pool, position and total is
// compared, to the micro-unit, with the JS model in _book-model.mjs.
//
//   1. A puts 10M MIA in pool 49; week 1 sells all but ~5,000 micro-MIA, so
//      P would fall under 1e9: the pool rescales (scale 1, P ~5e17).
//   2. B adds 10M MIA to the same pool; week 2 again sells all but ~5,000
//      micro-MIA: scale 2. A's position (scale 0) now counts 0 unsold MIA;
//      its earned STX still includes week 2 through S[scale + 1] / 1e9.
//      B's position (scale 1) is one scale behind.
//   3. A claims and leaves; B withdraws what is left of its MIA; the last
//      seller releases the crumbs: owed is 0, the book's STX equals its budget.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-two-rescales.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer, SF } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-two-rescales');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`a${i}`.repeat(32) + '01', 'mainnet');
const A = fresh(7), B = fresh(8);
const ceilDiv = (a, b) => (a + b - 1n) / b;
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget directly.`);
  const par = (await readBook(h.reader(), BOOK)).par, p49 = poolPrice(par, 49);
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  async function week(n, leave) {
    const q = m.st(49).mia, budget0 = (await readBook(h.reader(), BOOK)).budget;
    const add = ceilDiv((q - leave) * p49, PAR_SCALE) - budget0;
    await send(`week ${n}: real holder sends the book ${add} uSTX (all but ~${leave} micro-MIA)`, add, BOOK);
    await h.toClose(`week ${n}`);
    const want = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
    await h.call(`week ${n}: a stranger clears`, CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${want.acquired}) (price-scaled u${p49}) (spent u${want.spent})))`);
    await cmp.pool(`week ${n}`, 49);
    await cmp.totals(`week ${n}`);
  }

  for (const who of [A, B]) await h.call(`fund ${who.slice(0, 8)} with 10M MIA`, SELLER, MIA, 'transfer', [u(M(10000000)), P(SELLER), P(who), Cl.none()], '(ok true)');
  // ---- 1. first rescale ----
  await h.call('A deposits 10M MIA into pool 49', A, BOOK, 'deposit', [u(49), u(M(10000000))]); m.deposit(A, 49, M(10000000));
  await week(1, 5000n);
  const s1 = m.st(49);
  h.check('week 1: the pool rescaled once (scale 1, P >= 1e9, under 1e18)', `${s1.scale} ${s1.gen} ${s1.p >= SF && s1.p < 10n ** 18n}`, '1 0 true');
  h.check('week 1: under 10,000 micro-MIA left in the pool', s1.mia > 0n && s1.mia < 10000n, true);
  await cmp.position('week 1 A (one scale behind)', A);

  // ---- 2. second rescale ----
  await h.call('B deposits 10M MIA into the same pool', B, BOOK, 'deposit', [u(49), u(M(10000000))]); m.deposit(B, 49, M(10000000));
  await cmp.pool('B joined', 49); await cmp.position('B joined', B);
  await week(2, 5000n);
  const s2 = m.st(49);
  h.check('week 2: the pool rescaled again (scale 2, same generation)', `${s2.scale} ${s2.gen}`, '2 0');
  const va = m.view(A), vb = m.view(B);
  h.check('A, two scales behind, counts 0 unsold MIA', va.mia.toString(), '0');
  h.check('B, one scale behind, keeps a few micro-MIA', vb.mia > 0n && vb.mia < 10000n, true);
  await cmp.position('week 2 A (two scales behind)', A);
  await cmp.position('week 2 B (one scale behind)', B);
  h.check('A and B together are owed at most what was spent on pool 49', m.spentOn.get(49) - va.ustx - vb.ustx >= 0n, true);
  h.report.crumbs = String(m.spentOn.get(49) - va.ustx - vb.ustx);

  // ---- 3. everyone leaves ----
  const paidA = m.claim(A);
  await h.call('A claims (sold out at scale 2, its position goes)', A, BOOK, 'claim', [], `(ok u${paidA})`);
  await cmp.position('A claimed', A); await cmp.pool('A claimed', 49); await cmp.totals('A claimed');
  const left = vb.mia, paidB = m.withdraw(B, left);
  await h.call(`B withdraws its last ${left} micro-MIA`, B, BOOK, 'withdraw', [u(left)], '(ok u0)');
  await h.read('B received its STX by the withdraw', BOOK, `(get-position '${B})`, 'none');
  await cmp.pool('everyone left', 49); await cmp.totals('everyone left');
  h.check('model: nothing owed', m.owed.toString(), '0');
  h.check('paid A + B = spent on pool 49 minus released crumbs', (paidA + paidB) <= m.spentOn.get(49), true);
  await h.read('book MIA = the unowned dust in pool 49', MIA, `(get-balance '${BOOK})`, `(ok u${m.st(49).mia})`);
  h.done();
}
main().catch(h.fail);
