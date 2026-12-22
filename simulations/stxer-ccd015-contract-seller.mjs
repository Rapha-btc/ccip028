// stxer-ccd015-contract-seller.mjs: hostile-reviewer cases on a mainnet fork
// after CCIP-028 (three real approver signals). Exact against the JS model
// in _book-model.mjs.
//
//   1. A smart-contract wallet is a seller: it deposits, moves and withdraws
//      through as-contract? with exact MIA allowances; an allowance one
//      micro-MIA short aborts its move; a stranger's claim-for pays the
//      contract, not the stranger.
//   2. claim-many with the same owner 50 times pays it once.
//   3. The DAO lowers the minimum to 1 micro-MIA: dust deposits are allowed;
//      a pool made only of dust under 1 MIA is skipped by the clear, the same
//      dust topped up to exactly 1 MIA sells.
//   4. claim-for on a sold-out seller (by a stranger) pays it and deletes its
//      position; its next deposit starts a fresh one in any pool.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-contract-seller.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, proposal, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-contract-seller');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`3${i}`.repeat(32) + '01', 'mainnet');
const D1 = fresh(1), D2 = fresh(2), E = fresh(3);
const BK = '.ccd015-redemption-book-mia-stx';
const WALLET = ['sim-wallet', `(define-public (deposit (pool uint) (amount uint))
  (as-contract? ((with-ft '${MIA} "miamicoin" amount)) (try! (contract-call? ${BK} deposit pool amount))))
(define-public (move (pool uint) (allowance uint))
  (as-contract? ((with-ft '${MIA} "miamicoin" allowance)) (try! (contract-call? ${BK} move pool))))
(define-public (withdraw (amount uint))
  (as-contract? () (try! (contract-call? ${BK} withdraw amount))))
`];
const MIN1 = 'test-min-1-micro';
const W = `${DEP}.${WALLET[0]}`;
const send = (label, amount) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(BOOK)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, WALLET, [MIN1, proposal([`(contract-call? ${BK} set-min-deposit u1)`])]] });
  h.report.fixtures.push(`A wallet contract and fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} funds the budget.`);
  const par = (await readBook(h.reader(), BOOK)).par;
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);

  // ---- 1. a contract wallet sells ----
  await h.call('fund the wallet contract with 100,000 MIA', SELLER, MIA, 'transfer', [u(M(100000)), P(SELLER), P(W), Cl.none()], '(ok true)');
  await h.call('the wallet deposits 100,000 MIA into pool 30 (as-contract?, exact allowance)', CALLER, W, 'deposit', [u(30), u(M(100000))], `(ok u${M(100000)})`);
  m.deposit(W, 30, M(100000));
  await cmp.position('wallet deposited', W);
  await h.call('the wallet moves with an allowance 1 micro-MIA short -> (err u0) (as-contract? allowance 0 exceeded)', CALLER, W, 'move', [u(35), u(M(100000) - 1n)], '(err u0)');
  await h.call('the wallet moves 30 -> 35 with the exact allowance', CALLER, W, 'move', [u(35), u(M(100000))], `(ok u${M(100000)})`);
  m.move(W, 35);
  await send('budget: half of pool 35', (M(50000) * poolPrice(par, 35)) / PAR_SCALE);
  await h.toClose('week 1');
  let w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('week 1 clear', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
  await cmp.position('wallet half sold', W);
  const vw = m.view(W), wstx0 = await h.stx('wallet STX', W), cstx0 = await h.stx('stranger STX', CALLER);
  await h.call('a stranger claim-for the wallet', E, BOOK, 'claim-for', [P(W)], `(ok u${vw.ustx})`); m.claim(W);
  h.check('the wallet contract got the STX', ((await h.stx('wallet STX after', W)) - wstx0).toString(), vw.ustx.toString());

  // ---- 2. the same owner 50 times ----
  await h.call('claim-many with the wallet 50 times pays 0 (already claimed)', CALLER, BOOK, 'claim-many', [Cl.list(Array(50).fill(P(W)))], '(ok u0)');
  h.check('the claim-many caller got nothing', (await h.stx('stranger STX after', CALLER)).toString(), cstx0.toString());
  const left = m.view(W).mia;
  await h.call('the wallet withdraws its unsold MIA', CALLER, W, 'withdraw', [u(left)], '(ok u0)'); m.withdraw(W, left);
  await h.read('the wallet holds its unsold MIA again', MIA, `(get-balance '${W})`, `(ok u${left})`);

  // ---- 3. dust deposits under a 1 micro-MIA minimum ----
  await h.signal3('DAO sets the minimum to 1 micro-MIA', `${DEP}.${MIN1}`);
  for (const d of [D1, D2]) await h.call(`fund ${d.slice(0, 6)} with 1 MIA`, SELLER, MIA, 'transfer', [u(1000000n), P(SELLER), P(d), Cl.none()], '(ok true)');
  await h.call('D1 deposits 1 micro-MIA into pool 47', D1, BOOK, 'deposit', [u(47), u(1)], '(ok u1)'); m.deposit(D1, 47, 1n);
  await h.call('D2 deposits 499,999 micro-MIA into pool 47', D2, BOOK, 'deposit', [u(47), u(499999)], '(ok u499999)'); m.deposit(D2, 47, 499999n);
  await cmp.pool('dust only', 47);
  await send('budget for pool 47', 10000n);
  await h.toClose('week 2');
  w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  h.check('week 2: pool 47 (0.5 MIA) is skipped', `${w.acquired}`, '0');
  await h.call('week 2 clear buys nothing', CALLER, BOOK, 'clear', [], '(ok (tuple (acquired u0) (price-scaled u0) (spent u0)))');
  await h.call('D2 tops up 500,000 micro-MIA: pool 47 holds exactly 1 MIA', D2, BOOK, 'deposit', [u(47), u(500000)], '(ok u999999)'); m.deposit(D2, 47, 500000n);
  await cmp.pool('exactly 1 MIA', 47);
  await h.toClose('week 3');
  w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('week 3 clear sells the 1 MIA', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u1000000) (price-scaled u${poolPrice(par, 47)}) (spent u${w.spent})))`);
  for (const d of [D1, D2]) await cmp.position(`week 3 ${d.slice(0, 6)}`, d);

  // ---- 4. claim-for deletes a sold-out position ----
  const d1 = m.claim(D1);
  await h.call('a stranger claim-for D1 (sold out)', E, BOOK, 'claim-for', [P(D1)], `(ok u${d1})`);
  await h.read('D1 position deleted', BOOK, `(get-position '${D1})`, 'none');
  await h.call('D1 deposits 1 micro-MIA into another pool: a fresh position', D1, BOOK, 'deposit', [u(3), u(1)], '(ok u1)'); m.deposit(D1, 3, 1n);
  await cmp.position('D1 fresh', D1);
  const d2 = m.claim(D2);
  await h.call('D2 claims (last seller of pool 47: crumbs released)', D2, BOOK, 'claim', [], `(ok u${d2})`);
  await cmp.pool('end', 47); await cmp.totals('end');
  h.done();
}
main().catch(h.fail);
