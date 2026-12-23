// stxer-ccd015-pool-edges.mjs: edge cases of the ccd015 pool book's move,
// withdraw, pause and admin guards on a mainnet fork, after CCIP-028
// activates (three real approver signals). Every refusal is an exact error
// code; every success is checked to the micro-unit.
//
//   1. Read-only edges: pool-price of pool 50 is 0, par helpers, an empty
//      pool, an empty preview-clear, callback.
//   2. Every admin function refuses a stranger, a seller, the deployer, a
//      real DAO approver and a contract the approver calls (u15000); the DAO
//      itself cannot set a minimum of 0 (the proposal reverts with u15001).
//   3. Deposits at exactly the minimum (10,000 MIA) and 1 micro-MIA under.
//   4. move: no position, pool 50, same pool; deny mode with only the seller's
//      or only the book's MIA post-condition aborts, both pass; pools'
//      seller counts follow the move.
//   5. Pause in the freeze: deposit, move and clear refuse (u15007);
//      withdraw and claim work; the unpause moves the close to now + 288,
//      so a clear right after refuses (u15032).
//   6. The clear: pool 30 sells out, pool 20 partly, at pool 20's price.
//      Then: a sold-out seller cannot move (u15002) or withdraw (u15001);
//      a partly-sold seller's move pays its STX and needs the book's STX
//      post-condition in deny mode; leaving the pool releases its crumbs;
//      a sold-out seller deposits into another pool (allowed) and is paid;
//      claim-many skips owners without a position and duplicates pay 0.
//   7. Epoch 2 freeze: a move to a cheaper pool works, a dearer one and a
//      withdrawal refuse; paused, the seller withdraws everything.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-pool-edges.mjs
import { getAddressFromPrivateKey, Pc, PostConditionMode, cvToString, deserializeCV } from '@stacks/transactions';
import { harness, proposal, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, APPROVERS, DIRECT, BASE } from './_ccip028-fork.mjs';
import { readBook, readPosition, clearLocal, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-pool-edges');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const fresh = (i) => getAddressFromPrivateKey(`e${i}`.repeat(32) + '01', 'mainnet');
const A = fresh(1), B = fresh(2), C = fresh(3), D = fresh(4), F = fresh(5), E = fresh(6);
const E18 = 10n ** 18n;
const FAKE = ['sim-fake-admin', [
  '(define-public (pause) (contract-call? .ccd015-redemption-book-mia-stx set-paused true))',
  '(define-public (min) (contract-call? .ccd015-redemption-book-mia-stx set-min-deposit u1))',
  '(define-public (par) (contract-call? .ccd015-redemption-book-mia-stx update-par))',
  '(define-public (recall) (contract-call? .ccd015-redemption-book-mia-stx dao-recall-stx))',
  '(define-public (auth) (contract-call? .ccd015-redemption-book-mia-stx is-dao-or-extension))',
].join('\n') + '\n'];
const PAUSE = 'test-book-pause', UNPAUSE = 'test-book-unpause', MIN0 = 'test-book-min-0', PAUSE2 = 'test-book-pause-2';
const BOOK_ID = '.ccd015-redemption-book-mia-stx';
const miaOf = (who) => `(unwrap-panic (contract-call? '${MIA} get-balance '${who}))`;
const deny = (pcs) => ({ mode: PostConditionMode.Deny, pcs });
const miaPc = (who, amt) => Pc.principal(who).willSendEq(amt).ft(MIA, 'miamicoin');
const stxPc = (who, amt) => Pc.principal(who).willSendEq(amt).ustx();
function pool(v) {
  const g = (k) => BigInt(v.match(new RegExp(`\\(${k} u(\\d+)\\)`))[1]);
  return { mia: g('mia'), p: g('p'), gen: g('gen'), scale: g('scale'), sellers: g('sellers'), owed: g('owed') };
}
const getPool = async (label, t) => pool(await h.read(label, BOOK, `(get-pool u${t})`));
const info = async (label, k) => h.uint(await h.read(label, BOOK, `(get ${k} (get-info))`));
function printOf(result, note) {
  for (const raw of result.receipt.events) {
    const e = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (e.contract_event?.topic !== 'print') continue;
    const v = cvToString(deserializeCV(e.contract_event.raw_value));
    if (v.includes(`"${note}"`)) return v;
  }
  return null;
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, FAKE,
    [PAUSE, proposal([`(contract-call? ${BOOK_ID} set-paused true)`])],
    [UNPAUSE, proposal([`(contract-call? ${BOOK_ID} set-paused false)`])],
    [PAUSE2, proposal([`(contract-call? ${BOOK_ID} set-paused true)`])],
    [MIN0, proposal([`(contract-call? ${BOOK_ID} set-min-deposit u0)`])]] });
  const reader = h.reader();
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget directly; DAO actions are test proposals signalled by three real approvers.`);
  const par = (await readBook(reader, BOOK)).par;

  // ---- 1. read-only edges ----
  await h.read('pool-price u50 is 0 (out of range)', BOOK, '(pool-price u50)', 'u0');
  await h.read('pool-price u0 is par', BOOK, '(pool-price u0)', `u${par}`);
  await h.read('pool-price u49 is 51% of par', BOOK, '(pool-price u49)', `u${poolPrice(par, 49)}`);
  await h.read('get-par-ustx 1M uMIA', BOOK, '(get-par-ustx u1000000)', `u${(1000000n * par) / PAR_SCALE}`);
  await h.read('get-par-ustx-per-1m-mia', BOOK, '(get-par-ustx-per-1m-mia)', `u${(M(1000000) * par) / PAR_SCALE}`);
  await h.read('get-par-scaled', BOOK, '(get-par-scaled)', `u${par}`);
  await h.read('an untouched pool', BOOK, '(get-pool u7)', `(tuple (gen u0) (mia u0) (owed u0) (p u${E18}) (price-scaled u${poolPrice(par, 7)}) (scale u0) (sellers u0))`);
  await h.read('get-position of a stranger', BOOK, `(get-position '${E})`, 'none');
  await h.read('preview-clear of an empty book', BOOK, '(preview-clear)', '(tuple (acquired u0) (budget u0) (clearing-pool none) (price-scaled u0))');
  await h.read('get-pools: 50 empty pools', BOOK, '(len (get-pools))', 'u50');
  await h.call('callback is a no-op', CALLER, BOOK, 'callback', [P(CALLER), Cl.bufferFromHex('00')], '(ok true)');

  // ---- 2. admin guards ----
  const admin = [['set-paused', [Cl.bool(true)], 'pause'], ['set-min-deposit', [u(1)], 'min'], ['update-par', [], 'par'], ['dao-recall-stx', [], 'recall'], ['is-dao-or-extension', [], 'auth']];
  for (const [who, name] of [[A, 'a seller'], [DEP, 'the deployer'], [APPROVERS[0], 'a real DAO approver']])
    for (const [fn, args] of admin) await h.call(`${name} calls ${fn} -> (err u15000)`, who, BOOK, fn, args, '(err u15000)');
  for (const [fn, , wrap] of admin)
    await h.call(`a DAO approver through a non-extension contract: ${fn} -> (err u15000)`, APPROVERS[0], `${DEP}.${FAKE[0]}`, wrap, [], '(err u15000)');
  for (const [i, who] of APPROVERS.slice(0, 3).entries())
    await h.call(`DAO set-min-deposit u0: approver signal ${i + 1}`, who, DIRECT, 'direct-execute', [P(`${DEP}.${MIN0}`)], i === 2 ? '(err u15001)' : `(ok u${i + 1})`);
  await h.read('the u0 minimum proposal reverted, not executed', BASE, `(executed-at '${DEP}.${MIN0})`, 'none');
  await h.read('minimum still 10,000 MIA', BOOK, '(get min-deposit (get-info))', `u${M(10000)}`);

  // ---- 3. deposits ----
  for (const [who, amt] of [[A, M(100000)], [B, M(100000)], [C, M(50000)], [D, M(10000)], [F, M(10000)]])
    await h.call(`fund ${who.slice(0, 8)} with ${amt / 1000000n} MIA`, SELLER, MIA, 'transfer', [u(amt), P(SELLER), P(who), Cl.none()], '(ok true)');
  await h.call('F deposits 1 micro-MIA under the minimum -> (err u15005)', F, BOOK, 'deposit', [u(5), u(M(10000) - 1n)], '(err u15005)');
  await h.call('D deposits exactly the minimum (10,000 MIA) into pool 5', D, BOOK, 'deposit', [u(5), u(M(10000))], `(ok u${M(10000)})`);
  await h.call('A deposits 100,000 MIA into pool 10', A, BOOK, 'deposit', [u(10), u(M(100000))], `(ok u${M(100000)})`);
  await h.call('B deposits 100,000 MIA into pool 20', B, BOOK, 'deposit', [u(20), u(M(100000))], `(ok u${M(100000)})`);
  await h.call('C deposits 50,000 MIA into pool 30', C, BOOK, 'deposit', [u(30), u(M(50000))], `(ok u${M(50000)})`);

  // ---- 4. move ----
  const AMT = M(100000);
  await h.call('move without a position -> (err u15002)', E, BOOK, 'move', [u(3)], '(err u15002)');
  await h.call('move to pool 50 -> (err u15030)', A, BOOK, 'move', [u(50)], '(err u15030)');
  await h.call('move to the same pool -> (err u15034)', A, BOOK, 'move', [u(10)], '(err u15034)');
  await h.call('move, deny mode, only the seller\'s MIA post-condition -> aborted', A, BOOK, 'move', [u(12)], h.pcAborted, deny([miaPc(A, AMT)]));
  await h.call('move, deny mode, only the book\'s MIA post-condition -> aborted', A, BOOK, 'move', [u(12)], h.pcAborted, deny([miaPc(BOOK, AMT)]));
  await h.call('move, deny mode, seller MIA post-condition 1 micro-MIA short -> aborted', A, BOOK, 'move', [u(12)], h.pcAborted, deny([miaPc(A, AMT - 1n), miaPc(BOOK, AMT)]));
  await h.read('A still in pool 10', BOOK, `(get-position '${A})`, `(some (tuple (mia u${AMT}) (pool u10) (ustx u0)))`);
  await h.call('move 10 -> 12, deny mode, both MIA post-conditions', A, BOOK, 'move', [u(12)], `(ok u${AMT})`, deny([miaPc(A, AMT), miaPc(BOOK, AMT)]));
  const p10 = await getPool('pool 10 after the move', 10), p12 = await getPool('pool 12 after the move', 12);
  h.check('pool 10 empty, no sellers', `${p10.mia} ${p10.sellers}`, '0 0');
  h.check('pool 12 holds A, one seller', `${p12.mia} ${p12.sellers}`, `${AMT} 1`);
  await h.read('A holds no MIA outside the book', BOOK, miaOf(A), 'u0');
  await h.call('move 12 -> 10, allow mode, no post-conditions', A, BOOK, 'move', [u(10)], `(ok u${AMT})`);
  await h.read('pool 12 empty again', BOOK, '(get sellers (get-pool u12))', 'u0');

  // ---- budget: pool 30 sells out and pool 20 fills to about half, at pool 20's price ----
  const p20 = poolPrice(par, 20);
  const budget = (M(100000) * p20) / PAR_SCALE + 1n;
  await h.call(`real holder sends the book ${budget} uSTX`, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(budget), P(BOOK)]);

  // ---- 5. pause in the freeze ----
  await h.toClose('freeze', 144n);
  await h.read('frozen', BOOK, '(is-frozen)', 'true');
  await h.signal3('pause', `${DEP}.${PAUSE}`);
  await h.read('paused', BOOK, '(get paused (get-info))', 'true');
  await h.call('deposit while paused -> (err u15007)', F, BOOK, 'deposit', [u(5), u(M(10000))], '(err u15007)');
  await h.call('move while paused -> (err u15007)', A, BOOK, 'move', [u(11)], '(err u15007)');
  await h.call('A withdraws 1 MIA in the freeze while paused (allowed)', A, BOOK, 'withdraw', [u(M(1))], `(ok u${AMT - M(1)})`);
  await h.read('A got its 1 MIA', BOOK, miaOf(A), `u${M(1)}`);
  await h.call('claim while paused (nothing earned yet)', D, BOOK, 'claim', [], '(ok u0)');
  const closes = await h.toClose('close');
  await h.call('clear while paused -> (err u15007)', CALLER, BOOK, 'clear', [], '(err u15007)');
  const now = BigInt((await h.tip()).burn_height);
  h.check('the close has passed', now >= closes, true);
  await h.signal3('unpause', `${DEP}.${UNPAUSE}`);
  const closes2 = await info('closes-at after the unpause', 'closes-at');
  const at = BigInt((await h.tip()).burn_height);
  h.check('unpause moves the close to burn height + 288', (closes2 - at).toString(), (v) => v === '288' || v === '287');
  await h.read('open again (not frozen)', BOOK, '(is-frozen)', 'false');
  await h.call('clear right after the unpause -> (err u15032)', CALLER, BOOK, 'clear', [], '(err u15032)');
  await h.toClose('close after the unpause');

  // ---- 6. the clear ----
  const before = await readBook(reader, BOOK);
  const want = clearLocal(before.pools, par, before.budget);
  h.check('local rule: pool 20', want.level, 20);
  const r = await h.call('a stranger clears', CALLER, BOOK, 'clear');
  const fB = want.fills[20], fC = want.fills[30];
  h.check('pool 30 fills completely', fC.toString(), M(50000).toString());
  h.check('pool 20 fills partly (about half)', fB > M(49999) && fB < M(50001), true);
  const spentB = (fB * p20) / PAR_SCALE, spentC = (fC * p20) / PAR_SCALE;
  h.check('clear result', r.result, `(ok (tuple (acquired u${fB + fC}) (price-scaled u${p20}) (spent u${spentB + spentC})))`);
  // product / sum for pool 20 (one seller, q = 100,000 MIA)
  const q = M(100000), factor = ((q - fB) * E18) / q, P20 = (E18 * factor) / E18;
  const S20 = (spentB * E18) / q, gainB = (q * S20) / E18, unsoldB = (q * P20) / E18;
  const s20 = await getPool('pool 20 after the clear', 20);
  h.check('pool 20 state: mia, P, owed', `${s20.mia} ${s20.p} ${s20.owed} ${s20.sellers}`, `${q - fB} ${P20} ${spentB} 1`);
  await h.read('B position: unsold and earned', BOOK, `(get-position '${B})`, `(some (tuple (mia u${unsoldB}) (pool u20) (ustx u${gainB})))`);
  const gainC = (M(50000) * ((spentC * E18) / M(50000))) / E18;
  await h.read('C position: sold out', BOOK, `(get-position '${C})`, `(some (tuple (mia u0) (pool u30) (ustx u${gainC})))`);
  await h.read('pool 30 new generation', BOOK, '(get-pool u30)', (v) => { const s = pool(v); return s.gen === 1n && s.mia === 0n && s.p === E18 && s.sellers === 1n && s.owed === spentC; });

  // sold-out seller
  await h.call('C (sold out) moves -> (err u15002)', C, BOOK, 'move', [u(31)], '(err u15002)');
  await h.call('C (sold out) withdraws 1 -> (err u15001)', C, BOOK, 'withdraw', [u(1)], '(err u15001)');
  await h.call('C withdraws 0 -> (err u15001)', C, BOOK, 'withdraw', [u(0)], '(err u15001)');
  await h.call('E (no position) withdraws -> (err u15002)', E, BOOK, 'withdraw', [u(1)], '(err u15002)');

  // a partly-sold seller moves: the move pays its STX first
  const owed0 = await info('owed before B moves', 'owed-ustx'), spentTotal0 = await info('total spent before B moves', 'total-spent-ustx');
  await h.call('B moves 20 -> 25 with only MIA post-conditions, deny mode -> aborted (the book also pays STX)', B, BOOK, 'move', [u(25)], h.pcAborted,
    deny([miaPc(B, unsoldB), miaPc(BOOK, unsoldB)]));
  const stxB = await h.stx('B STX', B);
  const mv = await h.call('B moves 20 -> 25 with MIA and the book\'s STX post-conditions', B, BOOK, 'move', [u(25)], `(ok u${unsoldB})`,
    deny([miaPc(B, unsoldB), miaPc(BOOK, unsoldB), stxPc(BOOK, gainB)]));
  h.check('the move print shows the STX it paid', printOf(mv, 'move'), (v) => v !== null && v.includes(`(claimed-ustx u${gainB})`) && v.includes('(from u20)') && v.includes('(pool u25)'));
  h.check('B paid its earned STX by the move', ((await h.stx('B STX after', B)) - stxB).toString(), gainB.toString());
  const crumbB = spentB - gainB;
  const s20b = await getPool('pool 20 after B left', 20);
  h.check('pool 20 after B left: no sellers, crumbs released, MIA gone', `${s20b.sellers} ${s20b.owed} ${s20b.mia}`, '0 0 0');
  h.check('owed-ustx down by B\'s pay and pool 20\'s crumb', (owed0 - (await info('owed after', 'owed-ustx'))).toString(), (gainB + crumbB).toString());
  h.check('total-spent-ustx down by the crumb', (spentTotal0 - (await info('total spent after', 'total-spent-ustx'))).toString(), crumbB.toString());
  await h.read('B in pool 25, fresh snapshot, nothing earned', BOOK, `(get-position '${B})`, `(some (tuple (mia u${unsoldB}) (pool u25) (ustx u0)))`);
  await h.read('pool 25: B alone', BOOK, '(get-pool u25)', (v) => { const s = pool(v); return s.sellers === 1n && s.mia === unsoldB; });
  await h.call('B withdraws 1 micro-MIA more than it holds -> (err u15001)', B, BOOK, 'withdraw', [u(unsoldB + 1n)], '(err u15001)');
  await h.call('B withdraws exactly what it holds', B, BOOK, 'withdraw', [u(unsoldB)], '(ok u0)');
  await h.read('B position gone, MIA back', BOOK, `{ p: (get-position '${B}), m: ${miaOf(B)} }`, `(tuple (m u${unsoldB}) (p none))`);
  await h.read('pool 25 empty', BOOK, '(get-pool u25)', (v) => { const s = pool(v); return s.sellers === 0n && s.mia === 0n && s.owed === 0n; });

  // a sold-out seller deposits into another pool: allowed, and paid first
  await h.call('fund C with 10,000 MIA more', SELLER, MIA, 'transfer', [u(M(10000)), P(SELLER), P(C), Cl.none()], '(ok true)');
  const stxC = await h.stx('C STX', C);
  await h.call('C (sold out in pool 30) deposits 10,000 MIA into pool 40', C, BOOK, 'deposit', [u(40), u(M(10000))], `(ok u${M(10000)})`);
  h.check('C paid by the deposit', ((await h.stx('C STX after', C)) - stxC).toString(), gainC.toString());
  await h.read('pool 30: no sellers, nothing owed', BOOK, '(get-pool u30)', (v) => { const s = pool(v); return s.sellers === 0n && s.owed === 0n; });
  await h.read('C in pool 40', BOOK, `(get-position '${C})`, `(some (tuple (mia u${M(10000)}) (pool u40) (ustx u0)))`);
  await h.read('nothing owed any more (only unsold positions)', BOOK, '(get owed-ustx (get-info))', 'u0');

  // claim-many: missing owners skipped, duplicates pay 0
  await h.call('claim-many [E (none), A, A, D, F (none)] -> (ok u0)', CALLER, BOOK, 'claim-many', [Cl.list([P(E), P(A), P(A), P(D), P(F)])], '(ok u0)');
  await h.read('A and D unchanged', BOOK, `{ a: (get-position '${A}), d: (get-position '${D}) }`,
    `(tuple (a (some (tuple (mia u${AMT - M(1)}) (pool u10) (ustx u0)))) (d (some (tuple (mia u${M(10000)}) (pool u5) (ustx u0)))))`);
  await h.call('claim-many with an empty list -> (ok u0)', CALLER, BOOK, 'claim-many', [Cl.list([])], '(ok u0)');

  // ---- 7. the epoch-2 freeze ----
  await h.toClose('epoch 2 freeze', 144n);
  const left = AMT - M(1);
  await h.call('A moves 10 -> 15 (cheaper) in the freeze', A, BOOK, 'move', [u(15)], `(ok u${left})`, deny([miaPc(A, left), miaPc(BOOK, left)]));
  await h.call('A moves 15 -> 14 (dearer) in the freeze -> (err u15031)', A, BOOK, 'move', [u(14)], '(err u15031)');
  await h.call('A withdraws in the freeze -> (err u15031)', A, BOOK, 'withdraw', [u(1)], '(err u15031)');
  await h.signal3('pause again', `${DEP}.${PAUSE2}`);
  await h.call('paused: A withdraws everything in the freeze', A, BOOK, 'withdraw', [u(left)], '(ok u0)');
  await h.read('A holds all its MIA again', BOOK, miaOf(A), `u${AMT}`);
  await h.read('pool 15 empty, no sellers', BOOK, '(get-pool u15)', (v) => { const s = pool(v); return s.sellers === 0n && s.mia === 0n; });
  h.done();
}
main().catch(h.fail);
