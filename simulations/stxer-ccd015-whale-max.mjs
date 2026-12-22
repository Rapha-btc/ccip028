// stxer-ccd015-whale-max.mjs: the largest position the chain allows, on a
// mainnet fork after CCIP-028 (three real approver signals). The top MIA v2
// holder (SP3HXJJ..., ~1.64B MIA) puts 1.63B MIA into one position in pool 49
// (163 deposits at the 10M per-transaction ceiling), far above the 10M bound
// the spec's arithmetic notes assume for one deposit. Exact against the JS
// model in _book-model.mjs (BigInt, no overflow).
//
//   1. Week 1 sells about half (a real STX holder funds ~0.85M STX): P halves,
//      the whale's unsold MIA and earned STX match the model.
//   2. Week 2 sells the rest: the pool's generation ends.
//   3. The first 20M MIA bought go to the developer-pay contract, the rest is
//      burned: the MIA supply falls by exactly that; calculate-par rises with
//      the smaller supply and a DAO update-par takes it.
//   4. The whale claims everything: owed is 0, the book's STX equals its
//      budget.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-whale-max.mjs
import { harness, proposal, Cl, DEP, BOOK, DEV_PAY, MIA, CALLER, STX_HOLDER, STX_SEND, clearSplit } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-whale-max');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const WHALE = 'SP3HXJJMJQ06GNAZ8XWDN1QM48JEDC6PP6W3YZPZJ';
const PAR = 'test-whale-update-par';
const N = 163, TEN = M(10000000), TOTAL = BigInt(N) * TEN, CAP = M(20000000);
const ceilDiv = (a, b) => (a + b - 1n) / b;
const send = (label, amount) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(BOOK)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, [PAR, proposal(['(contract-call? .ccd015-redemption-book-mia-stx update-par)'])]] });
  h.report.fixtures.push(`The top MIA v2 holder ${WHALE} as the seller (real balance); ${STX_HOLDER} funds ~1.7M STX of budget.`);
  const par = (await readBook(h.reader(), BOOK)).par, p49 = poolPrice(par, 49);
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  h.check(`the whale holds at least ${N * 10}M MIA`, h.uint(await h.read('whale MIA', MIA, `(get-balance '${WHALE})`)) >= TOTAL, true);
  for (let i = 1; i <= N; i++) {
    await h.call(`whale deposit ${i}/${N}: 10M MIA into pool 49`, WHALE, BOOK, 'deposit', [u(49), u(TEN)], `(ok u${BigInt(i) * TEN})`);
    m.deposit(WHALE, 49, TEN);
  }
  await cmp.pool('1.63B in one position', 49); await cmp.position('1.63B in one position', WHALE);
  const supply0 = h.uint(await h.read('MIA supply before', MIA, '(get-total-supply)'));

  // ---- week 1: about half ----
  await send('week 1: real holder funds half the pool at pool 49', ceilDiv((TOTAL / 2n + 12345n) * p49, PAR_SCALE));
  await h.toClose('week 1');
  let w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  const c1 = await h.call('week 1 clear', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${p49}) (spent u${w.spent})))`);
  h.check('week 1 to-dev = 20M, the rest burned', `${clearSplit(c1).toDev} ${clearSplit(c1).burned}`, `${CAP} ${w.acquired - CAP}`);
  await cmp.pool('week 1', 49); await cmp.position('week 1', WHALE); await cmp.totals('week 1');
  const a1 = w.acquired;

  // ---- week 2: the rest ----
  const rest = m.st(49).mia;
  await send('week 2: real holder funds the rest', ceilDiv(rest * p49, PAR_SCALE));
  await h.toClose('week 2');
  w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  const c2 = await h.call('week 2 clear sells the pool out', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${rest}) (price-scaled u${p49}) (spent u${w.spent})))`);
  h.check('week 2: all burned (cap reached in week 1)', `${clearSplit(c2).toDev} ${clearSplit(c2).burned}`, `0 ${rest}`);
  await cmp.pool('week 2: new generation', 49); await cmp.position('week 2', WHALE); await cmp.totals('week 2');
  h.check('the supply fell by exactly what was burned', (supply0 - h.uint(await h.read('MIA supply after', MIA, '(get-total-supply)'))).toString(), (a1 + rest - CAP).toString());
  await h.read('dev pay holds exactly 20M', DEV_PAY, '(get held (get-info))', `u${CAP}`);
  await h.read('get-info totals', BOOK, '{ d: (get total-to-dev-mia (get-info)), b: (get total-burned-mia (get-info)) }', `(tuple (b u${a1 + rest - CAP}) (d u${CAP}))`);

  // ---- par after the burn ----
  const calc = h.uint(await h.read('calculated par after the burn', BOOK, '(unwrap-panic (calculate-par))'));
  h.check('calculated par rose with the smaller supply', calc > par, true);
  await h.signal3('DAO update-par', `${DEP}.${PAR}`);
  await h.read('par-scaled = calculated par', BOOK, '(get-par-scaled)', `u${calc}`);
  h.report.par = { before: String(par), after: String(calc) };

  // ---- the claim ----
  const due = m.claim(WHALE), stx0 = await h.stx('whale STX', WHALE);
  await h.call('the whale claims everything', WHALE, BOOK, 'claim', [], `(ok u${due})`);
  h.check('the whale got exactly that', ((await h.stx('whale STX after', WHALE)) - stx0).toString(), due.toString());
  h.check('paid at most the spend, within 2 uSTX', (m.spentOn.get(49) - due).toString(), (v) => BigInt(v) >= 0n && BigInt(v) <= 2n);
  await cmp.totals('end');
  await h.read('owed 0 and book STX = budget', BOOK, '{ o: (var-get owed-ustx), b: (is-eq (stx-get-balance current-contract) (get-budget)) }', '(tuple (b true) (o u0))');
  h.done();
}
main().catch(h.fail);
