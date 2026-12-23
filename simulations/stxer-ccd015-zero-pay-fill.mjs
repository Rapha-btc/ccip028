// stxer-ccd015-zero-pay-fill.mjs: the zero-pay fill. A budget smaller than
// one uSTX of the clearing pool's price per micro-MIA still buys a few
// micro-MIA, and the fill pays floor(f * price / 1e8) = 0 uSTX for them.
// Mainnet fork after CCIP-028 (three real approver signals).
//
//   1. A seller holds 10,000 MIA in pool 49 (the cheapest price, so the
//      largest zero-pay fill: floor(1e8 / p49) micro-MIA). Anyone sends the
//      book 1 uSTX (a stranger, the only fixture the attack needs).
//   2. Week 1: the clear takes floor(1e8 / p49) micro-MIA and spends 0; the
//      1 uSTX stays in the budget. A second clear in the same epoch -> u15032
//      (one clear per epoch: closes-at moves 1,008 blocks on).
//   3. Week 2: the same 1 uSTX takes the same amount again: the loss repeats
//      every week until real budget arrives, and stops at a budget of 0.
//   4. Pool 0 (par): with 1 uSTX the fill is floor(1e8 / par), also paid 0.
// The report records the worst case per week and per year (52 clears).
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-zero-pay-fill.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, proposal, Cl, DEP, BOOK, DEV_PAY, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, clearSplit } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-zero-pay-fill');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const S = getAddressFromPrivateKey('5a'.repeat(32) + '01', 'mainnet'), T = getAddressFromPrivateKey('5b'.repeat(32) + '01', 'mainnet');
const RECALL = 'test-zero-pay-recall';
const send = (label, who, amount) => h.call(label, who, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(BOOK)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, [RECALL, proposal(['(contract-call? .ccd015-redemption-book-mia-stx dao-recall-stx)'])]] });
  h.report.fixtures.push(`A fresh seller funded with real MIA by ${SELLER}; a stranger (${STX_HOLDER}) sends the book 1 uSTX.`);
  const par = (await readBook(h.reader(), BOOK)).par, p49 = poolPrice(par, 49);
  const take49 = PAR_SCALE / p49, take0 = PAR_SCALE / par;
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  h.check('zero-pay fill at pool 49 pays 0', ((take49 * p49) / PAR_SCALE).toString(), '0');
  await h.call('fund the seller with 10,000 MIA', SELLER, MIA, 'transfer', [u(M(10000)), P(SELLER), P(S), Cl.none()], '(ok true)');
  await h.call('the seller deposits 10,000 MIA into pool 49', S, BOOK, 'deposit', [u(49), u(M(10000))]); m.deposit(S, 49, M(10000));
  await send('a stranger sends the book 1 uSTX', STX_HOLDER, 1n);
  await h.read('preview: the 1 uSTX buys some MIA', BOOK, '(preview-clear)', `(tuple (acquired u${take49}) (budget u1) (clearing-pool (some u49)) (price-scaled u${p49}))`);

  // ---- week 1 ----
  await h.toClose('week 1');
  m.clear(par, 1n);
  const c1 = await h.call('week 1 clear', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${take49}) (price-scaled u${p49}) (spent u0)))`);
  h.check('week 1: the MIA went to the developer-pay contract', clearSplit(c1).toDev.toString(), take49.toString());
  await h.read('the seller lost it, and earned 0', BOOK, `(get-position '${S})`, `(some (tuple (mia u${M(10000) - take49}) (pool u49) (ustx u0)))`);
  await cmp.position('week 1', S);
  await h.read('the 1 uSTX is still the budget', BOOK, '(get-budget)', 'u1');
  await h.call('a second clear in the same epoch -> (err u15032)', CALLER, BOOK, 'clear', [], '(err u15032)');
  await h.read('next close is 1,008 blocks after the clear', BOOK, '(- (get closes-at (get-info)) burn-block-height)', (v) => h.uint(v) >= 1007n);

  // ---- week 2: it repeats ----
  await h.toClose('week 2');
  m.clear(par, 1n);
  await h.call('week 2 clear: the same 1 uSTX takes the same MIA again', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${take49}) (price-scaled u${p49}) (spent u0)))`);
  await cmp.position('the seller lost it twice (model: P rounds its share down 1 more micro-MIA)', S); await cmp.pool('week 2', 49);
  h.check('the seller\'s loss after two weeks', (M(10000) - m.view(S).mia).toString(), (v) => BigInt(v) >= 2n * take49 && BigInt(v) <= 2n * take49 + 1n);

  // ---- the DAO recall of the 1 uSTX stops it ----
  await h.signal3('recall the 1 uSTX', `${DEP}.${RECALL}`);
  await h.read('budget 0', BOOK, '(get-budget)', 'u0');
  await h.toClose('week 3');
  await h.call('week 3 clear with budget 0 buys nothing', CALLER, BOOK, 'clear', [], '(ok (tuple (acquired u0) (price-scaled u0) (spent u0)))');

  // ---- pool 0 (par) ----
  const left = m.view(S).mia;
  await h.call('the seller withdraws everything (epoch 4 open)', S, BOOK, 'withdraw', [u(left)], '(ok u0)');
  await h.call('fund T with 10,000 MIA', SELLER, MIA, 'transfer', [u(M(10000)), P(SELLER), P(T), Cl.none()], '(ok true)');
  await h.call('T deposits 10,000 MIA into pool 0 (par)', T, BOOK, 'deposit', [u(0), u(M(10000))]);
  await send('a stranger sends the book 1 uSTX', STX_HOLDER, 1n);
  await h.toClose('week 4');
  await h.call('week 4 clear at par: floor(1e8 / par) micro-MIA for 0', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${take0}) (price-scaled u${par}) (spent u0)))`);
  await h.read('dev pay got both weeks', DEV_PAY, '(get held (get-info))', `u${2n * take49 + take0}`);

  // the worst case: one zero-pay fill per clear, one clear per 1,008 blocks
  const perYear = 52n * take49, valueUstx = (perYear * par) / PAR_SCALE;
  h.report.worstCase = { perClearMicroMia: String(take49), perYearMicroMia: String(perYear), perYearValueAtParUstx: String(valueUstx) };
  h.check(`worst case: ${take49} micro-MIA per week, ${perYear} per year, worth ${valueUstx} uSTX at par`, valueUstx < 200n, true);
  h.done();
}
main().catch(h.fail);
