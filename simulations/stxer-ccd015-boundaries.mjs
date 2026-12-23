// stxer-ccd015-boundaries.mjs: the book's block boundaries, to the exact
// Bitcoin block, on a mainnet fork after CCIP-028 (three real approver
// signals).
//
//   - 145 blocks before the close: open (withdraw, move to a dearer pool work);
//     144 before: frozen (both refuse with u15031; a cheaper move and a
//     deposit still work).
//   - One block before the close a clear refuses (u15032); at the close it
//     works, and the next close is exactly 1,008 blocks later.
//   - Unpause notice: paused and unpaused 289 blocks before the close, the
//     close does not move (now + 288 is earlier); paused and unpaused 287
//     blocks before, it moves to exactly now + 288.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-boundaries.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, proposal, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_SEND } from './_ccip028-fork.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-boundaries');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const A = getAddressFromPrivateKey('4a'.repeat(32) + '01', 'mainnet'), B = getAddressFromPrivateKey('4b'.repeat(32) + '01', 'mainnet');
const BK = '.ccd015-redemption-book-mia-stx';
const props = ['p1', 'u1', 'p2', 'u2'].map((n) => [`test-boundary-${n}`, proposal([`(contract-call? ${BK} set-paused ${n[0] === 'p'})`])]);
const burn = async (label) => h.uint(await h.read(label, BOOK, 'burn-block-height'));
const closesAt = async (label) => h.uint(await h.read(label, BOOK, '(get closes-at (get-info))'));
async function to(label, target) {
  const n = Number(target - (await burn(`${label}: burn height`)));
  if (n > 0) await h.advance(`${label}: advance ${n}`, n);
  h.check(`${label}: at burn ${target}`, (await burn(`${label}: burn height now`)).toString(), target.toString());
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, ...props] });
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}.`);
  for (const w of [A, B]) await h.call(`fund ${w.slice(0, 6)} with 100,000 MIA`, SELLER, MIA, 'transfer', [u(M(100000)), P(SELLER), P(w), Cl.none()], '(ok true)');
  await h.call('A deposits 50,000 MIA into pool 20', A, BOOK, 'deposit', [u(20), u(M(50000))]);
  const c1 = await closesAt('epoch 1 close');

  // ---- the freeze edge ----
  await to('145 before the close', c1 - 145n);
  await h.read('not frozen', BOOK, '(is-frozen)', 'false');
  await h.call('withdraw 1 MIA at close - 145', A, BOOK, 'withdraw', [u(M(1))], `(ok u${M(49999)})`);
  await h.call('move to a dearer pool (20 -> 19) at close - 145', A, BOOK, 'move', [u(19)], `(ok u${M(49999)})`);
  await to('144 before the close', c1 - 144n);
  await h.read('frozen', BOOK, '(is-frozen)', 'true');
  await h.call('withdraw at close - 144 -> (err u15031)', A, BOOK, 'withdraw', [u(M(1))], '(err u15031)');
  await h.call('move to a dearer pool at close - 144 -> (err u15031)', A, BOOK, 'move', [u(18)], '(err u15031)');
  await h.call('move to a cheaper pool at close - 144', A, BOOK, 'move', [u(21)], `(ok u${M(49999)})`);
  await h.call('deposit at close - 144', B, BOOK, 'deposit', [u(30), u(M(10000))], `(ok u${M(10000)})`);

  // ---- the close edge ----
  await to('one block before the close', c1 - 1n);
  await h.call('clear at close - 1 -> (err u15032)', CALLER, BOOK, 'clear', [], '(err u15032)');
  await to('the close', c1);
  await h.call('clear at the close', CALLER, BOOK, 'clear');
  const c2 = await closesAt('epoch 2 close');
  h.check('next close = clear height + 1,008', c2.toString(), (c1 + 1008n).toString());
  await h.read('epoch 2 open right after the clear', BOOK, '(is-frozen)', 'false');

  // ---- unpause notice ----
  await to('289 before the close', c2 - 289n);
  await h.signal3('pause at close - 289', `${DEP}.${props[0][0]}`);
  await h.signal3('unpause at close - 289', `${DEP}.${props[1][0]}`);
  await h.read('close unchanged (now + 288 = close - 1)', BOOK, '(get closes-at (get-info))', `u${c2}`);
  await to('287 before the close', c2 - 287n);
  await h.signal3('pause at close - 287', `${DEP}.${props[2][0]}`);
  await h.signal3('unpause at close - 287', `${DEP}.${props[3][0]}`);
  await h.read('close moved to now + 288 = close + 1', BOOK, '(get closes-at (get-info))', `u${c2 + 1n}`);
  await h.read('not frozen at close - 287 with the new close', BOOK, '(is-frozen)', 'false');
  h.done();
}
main().catch(h.fail);
