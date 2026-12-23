// stxer-ccd015-dao-midweek.mjs: DAO actions in the middle of a week with open
// positions, on a mainnet fork after CCIP-028 (three real approver signals).
// Exact against the JS model in _book-model.mjs.
//
//   1. Three sellers in pools 10, 30 and 45; a clear in week 1 leaves pool 30
//      partly sold, so positions hold both unsold MIA and unclaimed STX.
//   2. Mid-week 2 (open, not frozen): the DAO pauses. Deposits and moves
//      refuse; a seller withdraws part and is paid; claims work. The DAO
//      recalls the budget: exactly balance - owed goes to the rewards treasury,
//      sellers' STX stays. The DAO unpauses: the close does not move (it is
//      more than 288 blocks away).
//   3. Between weeks the MIA treasury grows (a real holder sends STX to the
//      mining treasury, standing in for mining revenue) and the DAO calls
//      update-par: par rises to calculate-par, every pool's price with it,
//      the epoch and its close do not change, and nobody's earned STX moves.
//   4. Week 2 clears at the new par; the sellers are paid at the new price.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-dao-midweek.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, proposal, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, TREASURY, MINING_TREASURY } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-dao-midweek');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`7${i}`.repeat(32) + '01', 'mainnet');
const A = fresh(1), B = fresh(2), C = fresh(3), N = fresh(4);
const BK = '.ccd015-redemption-book-mia-stx';
const PAUSE = 'test-mid-pause', UNPAUSE = 'test-mid-unpause', RECALL = 'test-mid-recall', PAR = 'test-mid-update-par';
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND,
    [PAUSE, proposal([`(contract-call? ${BK} set-paused true)`])], [UNPAUSE, proposal([`(contract-call? ${BK} set-paused false)`])],
    [RECALL, proposal([`(contract-call? ${BK} dao-recall-stx)`])], [PAR, proposal([`(contract-call? ${BK} update-par)`])]] });
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} funds the budget and sends STX to the mining treasury (standing in for revenue).`);
  let par = (await readBook(h.reader(), BOOK)).par;
  const m = bookModel();
  let cmp = comparer(h, m, BOOK, par);
  const all = [A, B, C, N];
  async function sync(label) {
    for (const t of [10, 30, 45]) await cmp.pool(label, t);
    for (const w of all) await cmp.position(`${label} ${w.slice(0, 6)}`, w);
    await cmp.totals(label);
  }
  for (const w of all) await h.call(`fund ${w.slice(0, 6)} with 100,000 MIA`, SELLER, MIA, 'transfer', [u(M(100000)), P(SELLER), P(w), Cl.none()], '(ok true)');
  for (const [w, t] of [[A, 10], [B, 30], [C, 45]]) { await h.call(`${w.slice(0, 6)} deposits 100,000 MIA into pool ${t}`, w, BOOK, 'deposit', [u(t), u(M(100000))]); m.deposit(w, t, M(100000)); }

  // ---- 1. week 1 ----
  await send('week 1 budget: pool 45 and half of pool 30', ((M(150000)) * poolPrice(par, 30)) / PAR_SCALE, BOOK);
  await h.toClose('week 1');
  let w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('week 1 clear', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
  h.check('week 1 stops in pool 30', w.want.level, 30);
  await sync('week 1');

  // ---- 2. mid-week 2: pause, recall, unpause ----
  await send('extra STX arrives mid-week (budget for week 2)', M(50), BOOK);
  await h.advance('advance 400 blocks (mid-week, open)', 400);
  await h.read('mid-week: not frozen', BOOK, '(is-frozen)', 'false');
  const closes = h.uint(await h.read('close of week 2', BOOK, '(get closes-at (get-info))'));
  await h.signal3('DAO pause mid-week', `${DEP}.${PAUSE}`);
  await h.call('deposit while paused -> (err u15007)', N, BOOK, 'deposit', [u(30), u(M(10000))], '(err u15007)');
  await h.call('move while paused -> (err u15007)', A, BOOK, 'move', [u(11)], '(err u15007)');
  const vB = m.view(B);
  await h.call('B withdraws 10,000 MIA while paused and is paid week 1', B, BOOK, 'withdraw', [u(M(10000))], `(ok u${vB.mia - M(10000)})`); m.withdraw(B, M(10000));
  const dC = m.claim(C);
  await h.call('C claims while paused', C, BOOK, 'claim', [], `(ok u${dC})`);
  await sync('paused');
  const b0 = (await readBook(h.reader(), BOOK)).budget, r0 = await h.stx('rewards STX', TREASURY);
  h.check('there is a budget to recall', b0 > 0n, true);
  await h.signal3('DAO recall mid-week', `${DEP}.${RECALL}`);
  h.check('rewards treasury got exactly the budget', ((await h.stx('rewards STX after', TREASURY)) - r0).toString(), b0.toString());
  await h.read('budget 0, the book holds exactly what it owes', BOOK, '{ b: (get-budget), o: (is-eq (stx-get-balance current-contract) (var-get owed-ustx)) }', '(tuple (b u0) (o true))');
  await sync('recalled');
  await h.signal3('DAO unpause mid-week', `${DEP}.${UNPAUSE}`);
  await h.read('the close did not move (more than 288 blocks away)', BOOK, '(get closes-at (get-info))', `u${closes}`);

  // ---- 3. update-par between weeks ----
  const calc0 = h.uint(await h.read('calculated par before', BOOK, '(unwrap-panic (calculate-par))'));
  await send('real holder sends 1,000,000 STX to the mining treasury (stands in for revenue)', M(1000000), MINING_TREASURY);
  const calc1 = h.uint(await h.read('calculated par after', BOOK, '(unwrap-panic (calculate-par))'));
  h.check('the treasury grew: calculated par is higher', calc1 > calc0 && calc1 > par, true);
  const owedBefore = await Promise.all(all.map((x) => h.read('earned before update-par', BOOK, `(get-position '${x})`)));
  await h.signal3('DAO update-par', `${DEP}.${PAR}`);
  await h.read('par-scaled = calculated par', BOOK, '(get-par-scaled)', `u${calc1}`);
  await h.read('epoch and close unchanged', BOOK, '{ e: (get epoch (get-info)), c: (get closes-at (get-info)) }', `(tuple (c u${closes}) (e u2))`);
  for (const t of [0, 10, 30, 49]) await h.read(`pool ${t} reprices`, BOOK, `(pool-price u${t})`, `u${poolPrice(calc1, t)}`);
  for (const [i, x] of all.entries()) await h.read(`${x.slice(0, 6)} position unchanged by update-par`, BOOK, `(get-position '${x})`, owedBefore[i]);
  par = calc1; cmp = comparer(h, m, BOOK, par);

  // ---- 4. week 2 at the new par ----
  await h.call('the newcomer deposits 10,000 MIA into pool 30', N, BOOK, 'deposit', [u(30), u(M(10000))]); m.deposit(N, 30, M(10000));
  await send('week 2 budget', ((M(60000)) * poolPrice(par, 30)) / PAR_SCALE, BOOK);
  await h.toClose('week 2');
  w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('week 2 clear at the new par', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
  h.check('week 2 price is the new par\'s', w.want.price.toString(), poolPrice(par, w.want.level).toString());
  await sync('week 2');
  const due = all.map((x) => m.claim(x));
  await h.call('claim-many for all', CALLER, BOOK, 'claim-many', [Cl.list(all.map(P))], `(ok u${due.reduce((a, b) => a + b, 0n)})`);
  await sync('end');
  h.done();
}
main().catch(h.fail);
