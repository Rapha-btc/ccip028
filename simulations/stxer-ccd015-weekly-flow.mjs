// stxer-ccd015-weekly-flow.mjs: four weekly clears with deposits, withdrawals,
// moves and claims in between, on a mainnet fork after CCIP-028 activates
// (three real approver signals). After every action the book is compared, to
// the micro-unit, with the JS model in _book-model.mjs: each position, each
// touched pool, owed-ustx, total-spent-ustx, total-bought-mia, and
// book STX = budget + owed (owed is never more than the balance).
//
//   1. Week 1: four sellers in pools 25, 30 (two) and 35; pool 35 sells out,
//      pool 30 partly.
//   2. A partly-sold seller moves 30 -> 33 in deny mode: it needs three
//      post-conditions (its MIA out, the book's MIA out, the book's STX out);
//      each one missing aborts, all three pass. A withdrawal and a new deposit.
//   3. Week 2. Bait contracts the seller calls, in deny mode with no
//      post-conditions: deposit, withdraw and claim on the seller's behalf all
//      abort and nothing moves; a bait that withdraws and forwards the MIA also
//      aborts. claim-many mixes a paid seller, a sold-out one, a seller with
//      nothing earned, a missing owner and a duplicate.
//   4. Week 3 clears; week 4 has no budget and buys nothing. Everyone claims
//      and withdraws: owed-ustx is 0 and the book's STX equals its budget.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-weekly-flow.mjs
import { getAddressFromPrivateKey, Pc, PostConditionMode } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-weekly-flow');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`9${i}`.repeat(32) + '01', 'mainnet');
const [S1, S2, S3, S4, S5, S6] = [1, 2, 3, 4, 5, 6].map(fresh);
const THIEF = fresh(7);
const BK = '.ccd015-redemption-book-mia-stx';
const BAIT = ['sim-bait-book', `(define-public (deposit-for (pool uint)) (contract-call? ${BK} deposit pool u10000000000))
(define-public (withdraw-for) (contract-call? ${BK} withdraw u1000000))
(define-public (claim-for-me) (contract-call? ${BK} claim))
(define-public (withdraw-and-take (thief principal))
  (begin (try! (contract-call? ${BK} withdraw u1000000))
    (contract-call? '${MIA} transfer u1000000 tx-sender thief none)))
`];
const deny = (pcs = []) => ({ mode: PostConditionMode.Deny, pcs });
const miaPc = (who, amt) => Pc.principal(who).willSendEq(amt).ft(MIA, 'miamicoin');
const stxPc = (who, amt) => Pc.principal(who).willSendEq(amt).ustx();
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);
const miaOf = (who) => `(unwrap-panic (contract-call? '${MIA} get-balance '${who}))`;

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, BAIT] });
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget directly; a bait contract the sellers call.`);
  const par = (await readBook(h.reader(), BOOK)).par;
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  const all = [S1, S2, S3, S4, S5, S6];
  async function sync(label, pools) {
    for (const t of pools) await cmp.pool(label, t);
    for (const w of all) await cmp.position(`${label} ${w.slice(0, 6)}`, w);
    await cmp.totals(label);
  }
  async function deposit(who, t, amt) {
    await h.call(`${who.slice(0, 6)} deposits ${amt} uMIA into pool ${t}`, who, BOOK, 'deposit', [u(t), u(amt)], `(ok u${(m.view(who)?.mia ?? 0n) + amt})`);
    m.deposit(who, t, amt);
  }
  async function week(n, addUstx, pools) {
    if (addUstx > 0n) await send(`week ${n}: real holder sends the book ${addUstx} uSTX`, addUstx, BOOK);
    await h.toClose(`week ${n}`);
    const w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
    await h.call(`week ${n}: a stranger clears`, CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
    await sync(`week ${n}`, pools);
    return w;
  }

  for (const w of [S1, S2, S3, S4, S5]) await h.call(`fund ${w.slice(0, 6)} with 100,000 MIA`, SELLER, MIA, 'transfer', [u(M(100000)), P(SELLER), P(w), Cl.none()], '(ok true)');

  // ---- 1. week 1 ----
  await deposit(S1, 30, M(50000));
  await deposit(S2, 30, 33333333333n);
  await deposit(S3, 35, M(20000));
  await deposit(S4, 25, M(40000));
  await sync('deposits', [25, 30, 35]);
  const w1 = await week(1, ((M(20000) + M(41000)) * poolPrice(par, 30)) / PAR_SCALE, [25, 30, 35]);
  h.check('week 1 clears at pool 30, partly', `${w1.want.level} ${m.st(30).mia > 0n}`, '30 true');

  // ---- 2. a partly-sold seller moves: three post-conditions ----
  const v2 = m.view(S2);
  h.check('S2 partly sold: unsold MIA and earned STX', v2.mia > 0n && v2.ustx > 0n, true);
  const pcs = [miaPc(S2, v2.mia), miaPc(BOOK, v2.mia), stxPc(BOOK, v2.ustx)];
  for (const [i, name] of ['the seller\'s MIA', 'the book\'s MIA', 'the book\'s STX'].entries())
    await h.call(`S2 moves 30 -> 33 without ${name} post-condition (deny) -> aborted`, S2, BOOK, 'move', [u(33)], h.pcAborted, deny(pcs.filter((_, j) => j !== i)));
  await cmp.position('after the aborted moves', S2);
  const stx2 = await h.stx('S2 STX', S2);
  await h.call('S2 moves 30 -> 33 with all three post-conditions', S2, BOOK, 'move', [u(33)], `(ok u${v2.mia})`, deny(pcs));
  m.move(S2, 33);
  h.check('S2 paid its STX by the move', ((await h.stx('S2 STX after', S2)) - stx2).toString(), v2.ustx.toString());
  await sync('after the move', [30, 33]);
  const v1 = m.view(S1), half = v1.mia / 2n;
  await h.call(`S1 withdraws half its unsold MIA (${half}) and is paid`, S1, BOOK, 'withdraw', [u(half)], `(ok u${v1.mia - half})`);
  m.withdraw(S1, half);
  await deposit(S5, 30, M(30000));
  await sync('before week 2', [30, 33]);
  const w2 = await week(2, ((M(37000)) * poolPrice(par, 30)) / PAR_SCALE, [25, 30, 33, 35]);
  h.report.week2 = { level: w2.want.level, acquired: String(w2.acquired) };

  // ---- 3. bait contracts in deny mode ----
  const bait = `${DEP}.${BAIT[0]}`;
  // the victim: a seller with unsold MIA (>= 1 MIA) and STX to claim, so every bait call would move something
  const V = all.find((w) => { const v = m.view(w); return v && v.mia >= 1000000n && v.ustx > 0n; });
  h.check('a victim with unsold MIA and STX to claim', V !== undefined, true);
  const vp = m.view(V).pool;
  const snap = () => h.read('balances and positions', BOOK, `{ v: ${miaOf(V)}, vstx: (stx-get-balance '${V}), book: ${miaOf(BOOK)}, bookstx: (stx-get-balance current-contract), pos: (get-position '${V}), t: ${miaOf(THIEF)} }`);
  const before = await snap();
  await h.call(`bait deposit for ${V.slice(0, 6)} into its pool ${vp}, deny mode, no post-conditions -> aborted`, V, bait, 'deposit-for', [u(vp)], h.pcAborted, deny());
  await h.call('bait withdraw for the victim, deny mode -> aborted', V, bait, 'withdraw-for', [], h.pcAborted, deny());
  await h.call('bait claim for the victim, deny mode -> aborted', V, bait, 'claim-for-me', [], h.pcAborted, deny());
  await h.call('bait withdraw-and-forward to a thief, deny mode -> aborted', V, bait, 'withdraw-and-take', [P(THIEF)], h.pcAborted, deny());
  h.check('nothing moved', await snap(), before);

  // claim-many: paid, sold out, nothing earned, missing, duplicate
  const owners = [S1, S3, S4, S6, S1, S5, S2];
  const stx0 = await Promise.all([S1, S2, S3, S4, S5].map((w) => h.stx('STX', w)));
  const due = owners.map((w) => m.claim(w));
  const total = due.reduce((x, d) => x + d, 0n);
  h.check('claim-many list mixes paid, zero and missing owners', due.filter((d) => d > 0n).length >= 2 && due.includes(0n), true);
  await h.call('claim-many [S1, S3, S4, S6 (none), S1 (dup), S5, S2]', CALLER, BOOK, 'claim-many', [Cl.list(owners.map(P))], `(ok u${total})`);
  for (const [i, w] of [S1, S2, S3, S4, S5].entries()) {
    const want = owners.reduce((x, o, j) => x + (o === w ? due[j] : 0n), 0n);
    h.check(`${w.slice(0, 6)} paid exactly`, ((await h.stx('STX after', w)) - stx0[i]).toString(), want.toString());
  }
  await sync('after claim-many', [25, 30, 33, 35]);
  const v4 = m.view(S4);
  await h.call('S4 moves 25 -> 40 (allow mode)', S4, BOOK, 'move', [u(40)], `(ok u${v4.mia})`); m.move(S4, 40);
  const v5 = m.view(S5);
  h.check('S5 still holds unsold MIA', (v5?.mia ?? 0n) > 0n, true);
  await h.call('S5 withdraws everything', S5, BOOK, 'withdraw', [u(v5.mia)], '(ok u0)'); m.withdraw(S5, v5.mia);
  await sync('before week 3', [25, 30, 33, 40]);

  // ---- 4. weeks 3 and 4 ----
  await week(3, ((m.st(40).mia + m.st(30).mia / 2n) * poolPrice(par, 30)) / PAR_SCALE, [30, 33, 40]);
  const b3 = (await readBook(h.reader(), BOOK)).budget;
  if (b3 > 0n) h.report.leftoverAfterWeek3 = String(b3);
  const w4 = await week(4, 0n, [30, 33, 40]);
  h.check('week 4 (no new budget) buys only what the leftover allows', w4.acquired <= (b3 * PAR_SCALE) / poolPrice(par, 49) + 1n, true);
  for (const w of all) {
    const v = m.view(w);
    if (!v) continue;
    if (v.mia > 0n) { await h.call(`${w.slice(0, 6)} withdraws its last ${v.mia} uMIA`, w, BOOK, 'withdraw', [u(v.mia)], '(ok u0)'); m.withdraw(w, v.mia); }
    else { const d = m.claim(w); await h.call(`${w.slice(0, 6)} claims`, w, BOOK, 'claim', [], `(ok u${d})`); }
  }
  await sync('everyone left', [25, 30, 33, 35, 40]);
  h.check('model: nothing owed', m.owed.toString(), '0');
  await h.read('owed-ustx 0 and book STX = budget', BOOK, '{ o: (var-get owed-ustx), b: (is-eq (stx-get-balance current-contract) (get-budget)) }', '(tuple (b true) (o u0))');
  h.done();
}
main().catch(h.fail);
