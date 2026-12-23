// stxer-ccd015-dev-pay-vesting.mjs: ccd015-dev-pay-mia around its vesting
// block (burn 1,006,600) on a mainnet fork, after CCIP-028 activates (three
// real approver signals). stxer advances the ~25k burn blocks to the vesting
// block in one step, so the payout itself runs on the fork.
//
//   1. pay-devs with an empty contract before vesting -> u15016 (the lock is
//      checked before the balance).
//   2. A fresh seller sells an ODD amount (100,000.000001 MIA) in pool 49;
//      the clear sends all of it to the developer-pay contract; the seller is
//      paid floor(q * price / 1e8) uSTX exactly.
//   3. One block before vesting -> u15016; at the vesting block pay-devs pays
//      floor(held / 2) to rapha.btc and the rest (one micro-MIA more) to
//      friedger.btc; the contract is empty; a second call -> u15017.
//   4. Odd balances sent to the contract directly (anyone can): 1 micro-MIA
//      cannot be split (half = 0 -> u15017, it stays); with 3 it pays 1 / 2.
//   5. After vesting the book keeps working: an epoch-2 sale goes to the
//      contract and the next pay-devs pays it. Book's total-to-dev-mia =
//      held + everything paid out, minus the direct gifts.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-dev-pay-vesting.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, DEV_PAY, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, clearSplit } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-dev-pay-vesting');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`d${i}`.repeat(32) + '01', 'mainnet');
const S1 = fresh(1), S2 = fresh(2);
const RAPHA = 'SP3PG1594FP1PS252REV00W2SB08VQ0PTZRJ872SG', FRIEDGER = 'SP3ESHH5K4RDSN7Z0CE1X4S674FT85HZW7DAR1HT0';
const VESTS = 1006600n;
const ceilDiv = (a, b) => (a + b - 1n) / b;
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);
const mia = async (label, who) => h.uint(await h.read(label, MIA, `(get-balance '${who})`));
const burnHeight = async (label) => h.uint(await h.read(label, DEV_PAY, 'burn-block-height'));
function payout(result) {
  const m = result.result.match(/\(friedger u(\d+)\).*\(rapha u(\d+)\)/);
  if (!m) throw new Error(`pay-devs result: ${result.result}`);
  return { friedger: BigInt(m[1]), rapha: BigInt(m[2]) };
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  const reader = h.reader();
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget; ${SELLER} also sends MIA to the developer-pay contract directly (anyone can).`);
  const par = (await readBook(reader, BOOK)).par;
  const p49 = poolPrice(par, 49);

  // ---- 1. before vesting, empty ----
  await h.read('dev pay get-info: empty, vests at 1,006,600', DEV_PAY, '(get-info)', `(tuple (held u0) (vests-at u${VESTS}))`);
  h.check('the fork is before vesting', (await burnHeight('burn height')) < VESTS, true);
  await h.call('pay-devs, empty, before vesting -> (err u15016) (lock checked first)', CALLER, DEV_PAY, 'pay-devs', [], '(err u15016)');

  // ---- 2. an odd sale goes to the contract ----
  const Q1 = M(100000) + 1n;
  await h.call('fund S1 with 100,000.000001 MIA', SELLER, MIA, 'transfer', [u(Q1), P(SELLER), P(S1), Cl.none()], '(ok true)');
  await h.call('S1 deposits 100,000.000001 MIA into pool 49', S1, BOOK, 'deposit', [u(49), u(Q1)], `(ok u${Q1})`);
  const budget1 = ceilDiv(Q1 * p49, PAR_SCALE);
  await send(`real holder sends the book ${budget1} uSTX (ceil of q * p49)`, budget1, BOOK);
  await h.toClose('epoch 1');
  const r0 = await mia('rapha MIA before', RAPHA), f0 = await mia('friedger MIA before', FRIEDGER);
  const c1 = await h.call('a stranger clears epoch 1', CALLER, BOOK, 'clear');
  const spent1 = (Q1 * p49) / PAR_SCALE;
  h.check('clear 1: acquired / spent / price', c1.result, `(ok (tuple (acquired u${Q1}) (price-scaled u${p49}) (spent u${spent1})))`);
  const s1 = clearSplit(c1);
  h.check('clear 1: all to the developers, none burned', `${s1.toDev} ${s1.burned}`, `${Q1} 0`);
  await h.read('dev pay holds the odd amount', DEV_PAY, '(get held (get-info))', `u${Q1}`);
  await h.read('budget left: the ceil remainder (<= 1 uSTX)', BOOK, '(get-budget)', `u${budget1 - spent1}`);
  const stxS1 = await h.stx('S1 STX', S1);
  // the pro-rata sum rounds down: S = floor(ustx * P / q), gain = floor(amount * S / P)
  const S = (spent1 * 10n ** 18n) / Q1, gain1 = (Q1 * S) / 10n ** 18n;
  h.check('expected gain is the spend minus at most 1 uSTX of rounding', (spent1 - gain1).toString(), (v) => BigInt(v) >= 0n && BigInt(v) <= 1n);
  await h.read('get-position before the claim: sold out, gain as computed', BOOK, `(get-position '${S1})`, `(some (tuple (mia u0) (pool u49) (ustx u${gain1})))`);
  await h.call('S1 claims floor(q * S / P) (never more than spent)', S1, BOOK, 'claim', [], `(ok u${gain1})`);
  h.check('S1 STX up by the claim', ((await h.stx('S1 STX after', S1)) - stxS1).toString(), gain1.toString());
  await h.read('S1 position gone (sold out, claimed)', BOOK, `(get-position '${S1})`, 'none');
  await h.read('pool 49: no sellers, nothing owed (the crumb was released)', BOOK, '(get-pool u49)', (v) => /\(owed u0\)/.test(v) && /\(sellers u0\)/.test(v) && /\(mia u0\)/.test(v));
  await h.read('owed-ustx back to 0', BOOK, '(get owed-ustx (get-info))', 'u0');
  await h.read('total-spent-ustx = what the seller was actually paid', BOOK, '(get total-spent-ustx (get-info))', `u${gain1}`);
  await h.read('the crumb is budget again', BOOK, '(get-budget)', `u${budget1 - gain1}`);
  h.check('book STX = budget (nothing owed)', (await h.stx('book STX', BOOK)).toString(), (budget1 - gain1).toString());
  await h.call('pay-devs with MIA, before vesting -> (err u15016)', CALLER, DEV_PAY, 'pay-devs', [], '(err u15016)');

  // ---- 3. the vesting block ----
  const now = await burnHeight('burn height after epoch 1');
  await h.advance(`advance ${VESTS - 1n - now} burn blocks to 1,006,599`, Number(VESTS - 1n - now));
  h.check('burn height one block before vesting', (await burnHeight('burn height')).toString(), (VESTS - 1n).toString());
  await h.call('pay-devs at 1,006,599 -> (err u15016)', CALLER, DEV_PAY, 'pay-devs', [], '(err u15016)');
  await h.read('still holds everything', DEV_PAY, '(get held (get-info))', `u${Q1}`);
  await h.advance('advance 1 burn block to 1,006,600', 1);
  h.check('burn height = vesting block', (await burnHeight('burn height')).toString(), VESTS.toString());
  const pd1 = payout(await h.call('a stranger calls pay-devs at 1,006,600', CALLER, DEV_PAY, 'pay-devs'));
  h.check('rapha gets floor(held / 2)', pd1.rapha.toString(), (Q1 / 2n).toString());
  h.check('friedger gets the rest (one micro-MIA more)', pd1.friedger.toString(), (Q1 - Q1 / 2n).toString());
  h.check('rapha MIA up exactly', ((await mia('rapha MIA', RAPHA)) - r0).toString(), (Q1 / 2n).toString());
  h.check('friedger MIA up exactly', ((await mia('friedger MIA', FRIEDGER)) - f0).toString(), (Q1 - Q1 / 2n).toString());
  await h.read('dev pay empty', DEV_PAY, '(get held (get-info))', 'u0');
  await h.call('pay-devs again, empty -> (err u15017)', CALLER, DEV_PAY, 'pay-devs', [], '(err u15017)');

  // ---- 4. odd balances sent directly ----
  await h.call('a holder sends 1 micro-MIA to the dev pay contract', SELLER, MIA, 'transfer', [u(1), P(SELLER), P(DEV_PAY), Cl.none()], '(ok true)');
  await h.call('pay-devs with 1 micro-MIA (half = 0) -> (err u15017)', CALLER, DEV_PAY, 'pay-devs', [], '(err u15017)');
  await h.read('the micro-MIA stays', DEV_PAY, '(get held (get-info))', 'u1');
  await h.call('a holder sends 2 micro-MIA more (held 3)', SELLER, MIA, 'transfer', [u(2), P(SELLER), P(DEV_PAY), Cl.none()], '(ok true)');
  const pd2 = payout(await h.call('pay-devs with 3 micro-MIA', CALLER, DEV_PAY, 'pay-devs'));
  h.check('3 micro-MIA: rapha 1, friedger 2', `${pd2.rapha} ${pd2.friedger}`, '1 2');
  await h.read('dev pay empty again', DEV_PAY, '(get held (get-info))', 'u0');

  // ---- 5. the book after vesting ----
  const Q2 = M(10000) + 2n;
  await h.call('fund S2 with 10,000.000002 MIA', SELLER, MIA, 'transfer', [u(Q2), P(SELLER), P(S2), Cl.none()], '(ok true)');
  await h.read('epoch 2 has long closed: frozen', BOOK, '(is-frozen)', 'true');
  await h.call('S2 deposits in the freeze (allowed)', S2, BOOK, 'deposit', [u(49), u(Q2)], `(ok u${Q2})`);
  const budget2 = ceilDiv(Q2 * p49, PAR_SCALE);
  await send(`real holder sends the book ${budget2} uSTX`, budget2, BOOK);
  await h.read('preview-clear: pool 49 buys all of S2', BOOK, '(preview-clear)', `(tuple (acquired u${Q2}) (budget u${budget2 + budget1 - gain1}) (clearing-pool (some u49)) (price-scaled u${p49}))`);
  const c2 = await h.call('a stranger clears epoch 2 (long after its close)', CALLER, BOOK, 'clear');
  h.check('clear 2 bought S2', h.uint(c2.result.match(/acquired u\d+/)[0]).toString(), Q2.toString());
  h.check('clear 2: still developer pay', clearSplit(c2).toDev.toString(), Q2.toString());
  await h.read('epoch 3 closes 1008 blocks after this clear', BOOK, '(- (get closes-at (get-info)) burn-block-height)', (v) => h.uint(v) >= 1007n && h.uint(v) <= 1008n);
  const pd3 = payout(await h.call('pay-devs after the epoch-2 sale', CALLER, DEV_PAY, 'pay-devs'));
  h.check('even amount: split in two equal halves', `${pd3.rapha} ${pd3.friedger}`, `${Q2 / 2n} ${Q2 / 2n}`);
  await h.read('book total-to-dev = everything the dev pay paid out, minus the 3 micro-MIA gifts', BOOK, '(get total-to-dev-mia (get-info))',
    `u${pd1.rapha + pd1.friedger + pd2.rapha + pd2.friedger + pd3.rapha + pd3.friedger - 3n}`);
  h.check('rapha total', ((await mia('rapha MIA end', RAPHA)) - r0).toString(), (pd1.rapha + pd2.rapha + pd3.rapha).toString());
  h.check('friedger total', ((await mia('friedger MIA end', FRIEDGER)) - f0).toString(), (pd1.friedger + pd2.friedger + pd3.friedger).toString());
  h.done();
}
main().catch(h.fail);
