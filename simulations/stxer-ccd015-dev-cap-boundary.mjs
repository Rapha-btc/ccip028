// stxer-ccd015-dev-cap-boundary.mjs: the 20M MIA developer-pay cap on a
// mainnet fork, after CCIP-028 activates (three real approver signals).
//
//   1. Epoch 1: one seller puts 12M MIA in pool 49 (10M + 2M: two deposits,
//      the 10M per-transaction ceiling) and sells out. 12M go to the
//      developer-pay contract, nothing is burned, the supply is unchanged.
//   2. Epoch 2: a sale that straddles the cap. 6M MIA in pool 49 and 3M in
//      pool 45, one price (pool 45's). 8M go to the developers (cap reached
//      exactly), 1M is burned: the MIA supply falls by exactly 1M.
//   3. Epoch 3: 2M MIA in pool 49, all burned; the developer-pay contract is
//      not paid (its balance stays 20M), supply falls by 2M.
//   get-info's total-to-dev-mia / total-burned-mia / total-bought-mia match
//   at every step; every seller claims exactly its share.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-dev-cap-boundary.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, DEV_PAY, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, clearSplit } from './_ccip028-fork.mjs';
import { readBook, readPosition, clearLocal, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-dev-cap-boundary');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`c${i}`.repeat(32) + '01', 'mainnet');
const A = fresh(1), B = fresh(2), C = fresh(3), D = fresh(4);
const CAP = M(20000000);
const ceilDiv = (a, b) => (a + b - 1n) / b;
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);
const supply = async (label) => h.uint(await h.read(label, MIA, '(get-total-supply)'));
const devHeld = async (label) => h.uint(await h.read(label, DEV_PAY, '(get held (get-info))'));
const totals = (bought, toDev, burned) => (v) => v.includes(`(total-bought-mia u${bought})`) && v.includes(`(total-to-dev-mia u${toDev})`) && v.includes(`(total-burned-mia u${burned})`);

async function fund(who, amount) {
  await h.call(`fund ${who.slice(0, 8)} with ${amount / 1000000n} MIA`, SELLER, MIA, 'transfer', [u(amount), P(SELLER), P(who), Cl.none()], '(ok true)');
}
// clear the epoch with the exact budget for `pools`, check the split and the supply
async function epoch(n, pools, par, wantDev, wantBurn) {
  const reader = h.reader();
  const book = await readBook(reader, BOOK);
  // the budget that buys every listed pool at the dearest one's price
  const level = Math.min(...Object.keys(pools).map(Number));
  const price = poolPrice(par, level);
  const total = Object.values(pools).reduce((x, q) => x + q, 0n);
  const need = ceilDiv(total * price, PAR_SCALE) - book.budget;
  if (need > 0n) await send(`epoch ${n}: real holder sends the book ${need} uSTX`, need, BOOK);
  await h.toClose(`epoch ${n}`);
  const atClose = await readBook(reader, BOOK);
  const local = clearLocal(atClose.pools, par, atClose.budget);
  h.check(`epoch ${n}: local rule clears at pool ${level}`, local.level, level);
  const s0 = await supply(`epoch ${n}: supply before`), d0 = await devHeld(`epoch ${n}: dev pay before`);
  const r = await h.call(`epoch ${n}: a stranger clears`, CALLER, BOOK, 'clear');
  let spent = 0n;
  for (const q of Object.values(pools)) spent += (q * price) / PAR_SCALE;
  h.check(`epoch ${n}: acquired / price / spent`, r.result, `(ok (tuple (acquired u${total}) (price-scaled u${price}) (spent u${spent})))`);
  const split = clearSplit(r);
  h.check(`epoch ${n}: to-dev / burned`, `${split.toDev} ${split.burned}`, `${wantDev} ${wantBurn}`);
  h.check(`epoch ${n}: supply falls by exactly the burn`, (s0 - (await supply(`epoch ${n}: supply after`))).toString(), wantBurn.toString());
  h.check(`epoch ${n}: dev pay up by exactly to-dev`, ((await devHeld(`epoch ${n}: dev pay after`)) - d0).toString(), wantDev.toString());
  return { price, spent };
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  const reader = h.reader();
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget directly.`);
  const par = (await readBook(reader, BOOK)).par;
  await h.read('get-info: nothing bought yet', BOOK, '(get-info)', totals(0n, 0n, 0n));

  // ---- 1. epoch 1: 12M, all developer pay ----
  await fund(A, M(12000000));
  await h.call('A deposits 10,000,000.000001 MIA -> (err u15001) (over the per-tx ceiling)', A, BOOK, 'deposit', [u(49), u(M(10000000) + 1n)], '(err u15001)');
  await h.call('A deposits 10M MIA (exactly the ceiling) into pool 49', A, BOOK, 'deposit', [u(49), u(M(10000000))], `(ok u${M(10000000)})`);
  await h.call('A adds 2M MIA to the same pool', A, BOOK, 'deposit', [u(49), u(M(2000000))], `(ok u${M(12000000)})`);
  const e1 = await epoch(1, { 49: M(12000000) }, par, M(12000000), 0n);
  await h.read('get-info after epoch 1', BOOK, '(get-info)', totals(M(12000000), M(12000000), 0n));
  const pA = await readPosition(reader, A, BOOK);
  h.check('A: sold out, gain within 1 uSTX of the spend, never more', `${pA.mia} ${e1.spent - pA.ustx}`, (v) => v === `0 0` || v === `0 1`);
  await h.call('A claims', A, BOOK, 'claim', [], `(ok u${pA.ustx})`);

  // ---- 2. epoch 2: straddles the cap ----
  await fund(B, M(6000000)); await fund(C, M(3000000));
  await h.call('B deposits 6M MIA into pool 49', B, BOOK, 'deposit', [u(49), u(M(6000000))]);
  await h.call('C deposits 3M MIA into pool 45', C, BOOK, 'deposit', [u(45), u(M(3000000))]);
  const e2 = await epoch(2, { 49: M(6000000), 45: M(3000000) }, par, M(8000000), M(1000000));
  await h.read('get-info after epoch 2: cap reached exactly', BOOK, '(get-info)', totals(M(21000000), CAP, M(1000000)));
  await h.read('dev pay holds exactly 20M', DEV_PAY, '(get held (get-info))', `u${CAP}`);
  h.check('one price for both pools (pool 45)', e2.price.toString(), poolPrice(par, 45).toString());
  for (const [who, q] of [[B, M(6000000)], [C, M(3000000)]]) {
    const pos = await readPosition(reader, who, BOOK);
    const due = (q * e2.price) / PAR_SCALE;
    h.check(`${who.slice(0, 8)}: sold out, paid within 1 uSTX of q * p45, never more`, `${pos.mia} ${due - pos.ustx}`, (v) => v === '0 0' || v === '0 1');
  }
  const paid2 = await h.call('a stranger claim-many for B and C', CALLER, BOOK, 'claim-many', [Cl.list([P(B), P(C)])]);
  h.check('claim-many paid at most the epoch-2 spend', e2.spent - h.uint(paid2.result) <= 2n && h.uint(paid2.result) <= e2.spent, true);

  // ---- 3. epoch 3: past the cap, all burned ----
  await fund(D, M(2000000));
  await h.call('D deposits 2M MIA into pool 49', D, BOOK, 'deposit', [u(49), u(M(2000000))]);
  await epoch(3, { 49: M(2000000) }, par, 0n, M(2000000));
  await h.read('get-info after epoch 3', BOOK, '(get-info)', totals(M(23000000), CAP, M(3000000)));
  await h.read('book holds no MIA (everything bought left it)', MIA, `(get-balance '${BOOK})`, '(ok u0)');
  await h.call('D claims', D, BOOK, 'claim', [], h.ok);
  await h.read('nothing owed after everyone claimed (crumbs released)', BOOK, '(get owed-ustx (get-info))', 'u0');
  await h.read('book STX = its budget', BOOK, '(is-eq (stx-get-balance current-contract) (get-budget))', 'true');
  h.done();
}
main().catch(h.fail);
