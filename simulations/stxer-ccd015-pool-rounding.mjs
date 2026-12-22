// stxer-ccd015-pool-rounding.mjs: rounding crumbs, sub-1-MIA pools and claims
// after several weeks, on a mainnet fork after CCIP-028 activates (three real
// approver signals). Every position and pool is compared, to the micro-unit,
// with an independent JS model of the book's product/sum arithmetic
// (apply-fill, compounded, gain-of, leave), written from the spec.
//
//   1. Seven sellers with odd amounts share pool 40. A seller leaves exactly
//      0.999999 MIA in pool 48 (withdraw has no minimum) and another exactly
//      1 MIA in pool 47.
//   2. Three weekly clears fill pool 40 partly (about 1/3, 1/7, 1/2 of what is
//      left); pool 48 is skipped every week (under 1 MIA), pool 47 sells out
//      in week 1. Nobody claims in between.
//   3. Week 4: one claim-many pays all nine owners; each gets exactly the
//      model's gain; the sum never exceeds what the clears spent on them.
//   4. Everyone withdraws the unsold MIA; the last seller to leave pool 40
//      releases its crumbs: owed-ustx returns to 0, total-spent-ustx equals
//      what sellers were paid, the book's STX equals its budget, and the MIA
//      left in pool 40 is dust owned by nobody.
//   5. A newcomer deposits on top of that dust; week 5 sells pool 40 out
//      (dust included); the newcomer's claim leaves nothing owed.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-pool-rounding.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, readPosition, clearLocal, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-pool-rounding');
const u = Cl.uint, P = Cl.principal;
const E18 = 10n ** 18n, SF = 10n ** 9n;
const fresh = (i) => getAddressFromPrivateKey((0x70 + i).toString(16).repeat(32) + '01', 'mainnet');
// odd amounts in micro-MIA
const MANY = [10000000001n, 10000333333n, 12345678901n, 17777777777n, 23456789012n, 31415926535n, 99999999999n].map((amt, i) => ({ who: fresh(i), amt }));
const X = fresh(7), Y = fresh(8), Z = fresh(9);
const send = (label, amount, to) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(to)]);

// ---- the model ----
const pools = new Map(), sums = new Map(), positions = new Map();
const st = (t) => pools.get(t) ?? { mia: 0n, p: E18, gen: 0n, scale: 0n, sellers: 0n, owed: 0n };
const sum = (t, g, s) => sums.get(`${t}:${g}:${s}`) ?? 0n;
let owedTotal = 0n, spentTotal = 0n;
const spentOn = new Map();
function compounded(pos) {
  const s = st(pos.pool);
  if (pos.gen !== s.gen) return 0n;
  const d = s.scale - pos.scale;
  if (d === 0n) return (pos.amount * s.p) / pos.p;
  if (d === 1n) return (pos.amount * s.p) / pos.p / SF;
  return 0n;
}
function gain(pos) {
  const first = sum(pos.pool, pos.gen, pos.scale) - pos.s, second = sum(pos.pool, pos.gen, pos.scale + 1n) / SF;
  return (pos.amount * (first + second)) / pos.p;
}
function write(who, t, amount) {
  const s = st(t);
  positions.set(who, { pool: t, amount, p: s.p, s: sum(t, s.gen, s.scale), gen: s.gen, scale: s.scale });
}
function leave(t) {
  const s = st(t);
  s.sellers -= 1n;
  if (s.sellers === 0n && s.owed > 0n) { owedTotal -= s.owed; spentTotal -= s.owed; s.owed = 0n; }
  pools.set(t, s);
}
// settle then rewrite: returns { paid, mia }
function settle(who) {
  const pos = positions.get(who);
  if (!pos) return { paid: 0n, mia: 0n, from: null };
  const mia = compounded(pos), paid = gain(pos);
  const s = st(pos.pool); s.owed -= paid; pools.set(pos.pool, s); owedTotal -= paid;
  return { paid, mia, from: pos.pool };
}
function mDeposit(who, t, amt) {
  const held = settle(who), total = held.mia + amt;
  if (held.from === t) { const s = st(t); s.mia += amt; pools.set(t, s); write(who, t, total); }
  else {
    if (held.from !== null) leave(held.from);
    const s = st(t); s.mia += amt; s.sellers += 1n; pools.set(t, s); write(who, t, total);
  }
  return held.paid;
}
function mWithdraw(who, amt) {
  const held = settle(who), t = held.from, total = held.mia - amt;
  const s = st(t); s.mia = s.mia > amt ? s.mia - amt : 0n; pools.set(t, s);
  if (total > 0n) write(who, t, total); else { leave(t); positions.delete(who); }
  return held.paid;
}
function mClaim(who) {
  const held = settle(who);
  if (held.from === null) return 0n;
  if (held.mia > 0n) write(who, held.from, held.mia); else { leave(held.from); positions.delete(who); }
  return held.paid;
}
function mClear(par, budget) {
  const list = Array.from({ length: 50 }, (_, t) => st(t).mia);
  const want = clearLocal(list, par, budget);
  let spent = 0n, acquired = 0n;
  if (want.level === null) return { want, spent, acquired };
  for (let t = 49; t >= want.level; t--) {
    const f = want.fills[t];
    if (f === 0n) continue;
    const ustx = (f * want.price) / PAR_SCALE, s = st(t), q = s.mia, key = `${t}:${s.gen}:${s.scale}`;
    sums.set(key, sum(t, s.gen, s.scale) + (ustx * s.p) / q);
    s.owed += ustx;
    if (f === q) { s.mia = 0n; s.p = E18; s.gen += 1n; s.scale = 0n; }
    else {
      const factor = ((q - f) * E18) / q, next = (s.p * factor) / E18;
      s.mia = q - f;
      if (next >= SF) s.p = next;
      else {
        const re = (s.p * factor * SF) / E18;
        if (re >= SF) { s.p = re; s.scale += 1n; } else { s.p = E18; s.gen += 1n; s.scale = 0n; }
      }
    }
    pools.set(t, s);
    spentOn.set(t, (spentOn.get(t) ?? 0n) + ustx);
    spent += ustx; acquired += f;
  }
  owedTotal += spent; spentTotal += spent;
  return { want, spent, acquired };
}

// ---- comparisons ----
async function comparePosition(label, who) {
  const pos = positions.get(who);
  const want = pos ? `(some (tuple (mia u${compounded(pos)}) (pool u${pos.pool}) (ustx u${gain(pos)})))` : 'none';
  await h.read(`${label}: position = model`, BOOK, `(get-position '${who})`, want);
}
async function comparePool(label, t) {
  const s = st(t);
  await h.read(`${label}: pool ${t} = model`, BOOK, `(get-pool u${t})`,
    `(tuple (gen u${s.gen}) (mia u${s.mia}) (owed u${s.owed}) (p u${s.p}) (price-scaled u${h.par ? poolPrice(h.par, t) : 0n}) (scale u${s.scale}) (sellers u${s.sellers}))`);
}
async function compareTotals(label) {
  await h.read(`${label}: owed / spent = model`, BOOK, '{ o: (get owed-ustx (get-info)), s: (get total-spent-ustx (get-info)) }', `(tuple (o u${owedTotal}) (s u${spentTotal}))`);
}
async function week(n, budgetAdd) {
  if (budgetAdd > 0n) await send(`week ${n}: real holder sends the book ${budgetAdd} uSTX`, budgetAdd, BOOK);
  await h.toClose(`week ${n}`);
  const book = await readBook(h.reader(), BOOK);
  const m = mClear(h.par, book.budget);
  const r = await h.call(`week ${n}: a stranger clears`, CALLER, BOOK, 'clear');
  h.check(`week ${n}: clear = model`, r.result, `(ok (tuple (acquired u${m.acquired}) (price-scaled u${m.want.price}) (spent u${m.spent})))`);
  return m;
}

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  h.report.fixtures.push(`Fresh sellers funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget directly.`);
  const par = h.par = (await readBook(h.reader(), BOOK)).par;
  const p40 = poolPrice(par, 40);

  // ---- 1. deposits ----
  for (const { who, amt } of MANY) {
    await h.call(`fund ${who.slice(0, 8)} with ${amt} uMIA`, SELLER, MIA, 'transfer', [u(amt), P(SELLER), P(who), Cl.none()], '(ok true)');
    await h.call(`${who.slice(0, 8)} deposits ${amt} uMIA into pool 40`, who, BOOK, 'deposit', [u(40), u(amt)], `(ok u${amt})`);
    mDeposit(who, 40, amt);
  }
  const Q = MANY.reduce((x, s) => x + s.amt, 0n);
  for (const [who, t, keep] of [[X, 48, 999999n], [Y, 47, 1000000n]]) {
    const amt = 10000000000n;
    await h.call(`fund ${who.slice(0, 8)} with 10,000 MIA`, SELLER, MIA, 'transfer', [u(amt), P(SELLER), P(who), Cl.none()], '(ok true)');
    await h.call(`${who.slice(0, 8)} deposits 10,000 MIA into pool ${t}`, who, BOOK, 'deposit', [u(t), u(amt)]); mDeposit(who, t, amt);
    await h.call(`${who.slice(0, 8)} withdraws all but ${keep} uMIA (no minimum on what stays)`, who, BOOK, 'withdraw', [u(amt - keep)], `(ok u${keep})`); mWithdraw(who, amt - keep);
  }
  for (const t of [40, 47, 48]) await comparePool('after deposits', t);
  await h.read('preview with no budget: nothing', BOOK, '(preview-clear)', '(tuple (acquired u0) (budget u0) (clearing-pool none) (price-scaled u0))');

  // ---- 2. three weekly partial fills ----
  const w1 = await week(1, ((1000000n + Q / 3n) * p40) / PAR_SCALE);
  h.check('week 1: clears at pool 40', w1.want.level, 40);
  h.check('week 1: pool 48 skipped, pool 47 sold out', `${w1.want.fills[48]} ${w1.want.fills[47]}`, '0 1000000');
  for (const t of [40, 47, 48]) await comparePool('week 1', t);
  const rem1 = st(40).mia;
  const w2 = await week(2, ((rem1 / 7n) * p40) / PAR_SCALE - (await readBook(h.reader(), BOOK)).budget);
  h.check('week 2: clears at pool 40, pool 48 still skipped', `${w2.want.level} ${w2.want.fills[48]}`, '40 0');
  await comparePool('week 2', 40);
  const rem2 = st(40).mia;
  await week(3, ((rem2 / 2n) * p40) / PAR_SCALE - (await readBook(h.reader(), BOOK)).budget);
  for (const t of [40, 47, 48]) await comparePool('week 3', t);
  for (const { who } of MANY) await comparePosition('week 3', who);
  await comparePosition('week 3 X (pool 48)', X); await comparePosition('week 3 Y (pool 47)', Y);
  await compareTotals('week 3');

  // ---- 3. one claim-many after three weeks ----
  const owners = [...MANY.map((s) => s.who), X, Y];
  const before = await Promise.all(owners.map((w) => h.stx('STX before', w)));
  const due = owners.map((w) => mClaim(w));
  const total = due.reduce((x, d) => x + d, 0n);
  await h.call('claim-many for all nine owners', CALLER, BOOK, 'claim-many', [Cl.list(owners.map(P))], `(ok u${total})`);
  for (const [i, w] of owners.entries()) h.check(`${w.slice(0, 8)} paid the model's gain`, ((await h.stx('STX after', w)) - before[i]).toString(), due[i].toString());
  const paid40 = MANY.reduce((x, s, i) => x + due[i], 0n);
  h.check('pool 40: sellers paid at most what the clears spent on it (crumbs <= 1 uSTX per seller per week)', (spentOn.get(40) - paid40).toString(), (v) => BigInt(v) >= 0n && BigInt(v) <= 21n);
  h.report.crumbs40 = String(spentOn.get(40) - paid40);
  await comparePool('after claim-many', 40); await comparePool('after claim-many', 47);
  await compareTotals('after claim-many');
  await h.read('Y (sold out, claimed) is gone', BOOK, `(get-position '${Y})`, 'none');

  // ---- 4. everyone leaves ----
  for (const { who } of MANY) {
    const pos = positions.get(who), left = compounded(pos);
    await h.call(`${who.slice(0, 8)} withdraws its unsold ${left} uMIA`, who, BOOK, 'withdraw', [u(left)], '(ok u0)');
    mWithdraw(who, left);
    await comparePool(`${who.slice(0, 8)} left`, 40);
  }
  await h.call('X withdraws its 0.999999 MIA', X, BOOK, 'withdraw', [u(999999n)], '(ok u0)'); mWithdraw(X, 999999n);
  const s40 = { ...st(40) }; // a copy: the model's pool keeps changing
  h.check('pool 40: no sellers, nothing owed, dust only', `${s40.sellers} ${s40.owed}`, '0 0');
  h.check('pool 40 dust owned by nobody is tiny (< 10 micro-MIA)', s40.mia < 10n, true);
  await comparePool('everyone left', 40); await comparePool('everyone left', 48);
  await compareTotals('everyone left');
  h.check('owed-ustx is 0', owedTotal.toString(), '0');
  await h.read('book STX = its budget', BOOK, '(is-eq (stx-get-balance current-contract) (get-budget))', 'true');
  await h.read('book MIA = the dust left in pool 40', MIA, `(get-balance '${BOOK})`, `(ok u${s40.mia})`);

  // ---- 5. a newcomer on top of the dust ----
  const ZA = 10000000007n;
  await h.call('fund Z', SELLER, MIA, 'transfer', [u(ZA), P(SELLER), P(Z), Cl.none()], '(ok true)');
  await h.call('Z deposits into pool 40 (on the dust)', Z, BOOK, 'deposit', [u(40), u(ZA)], `(ok u${ZA})`); mDeposit(Z, 40, ZA);
  await comparePool('Z joined', 40); await comparePosition('Z joined', Z);
  const budget5 = (await readBook(h.reader(), BOOK)).budget;
  const w5 = await week(5, ((ZA + s40.mia) * p40 + PAR_SCALE - 1n) / PAR_SCALE - budget5);
  h.check('week 5: pool 40 sold out, dust included', w5.want.fills[40].toString(), (ZA + s40.mia).toString());
  await comparePool('week 5', 40); await comparePosition('week 5', Z);
  const dz = mClaim(Z);
  await h.call('Z claims', Z, BOOK, 'claim', [], `(ok u${dz})`);
  await comparePool('Z claimed', 40); await compareTotals('Z claimed');
  h.check('nothing owed at the end', owedTotal.toString(), '0');
  await h.read('book holds no MIA', MIA, `(get-balance '${BOOK})`, '(ok u0)');
  h.done();
}
main().catch(h.fail);
