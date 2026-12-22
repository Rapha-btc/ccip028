// _book-model.mjs: an independent JS model of the ccd015 pool book's state
// (pools, sums, positions, owed / spent totals), written from
// SPEC-ccd015-pool-book.md. Sims apply every on-chain action to the model too
// and compare positions, pools and totals to the micro-unit.
import { clearLocal, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

export const E18 = 10n ** 18n, SF = 10n ** 9n;

export function bookModel() {
  const pools = new Map(), sums = new Map(), positions = new Map();
  const m = { pools, sums, positions, owed: 0n, spent: 0n, bought: 0n, spentOn: new Map() };
  const st = m.st = (t) => pools.get(t) ?? { mia: 0n, p: E18, gen: 0n, scale: 0n, sellers: 0n, owed: 0n };
  const sum = m.sum = (t, g, s) => sums.get(`${t}:${g}:${s}`) ?? 0n;
  m.compounded = function compounded(pos) {
    const s = st(pos.pool);
    if (pos.gen !== s.gen) return 0n;
    const d = s.scale - pos.scale;
    if (d === 0n) return (pos.amount * s.p) / pos.p;
    if (d === 1n) return (pos.amount * s.p) / pos.p / SF;
    return 0n;
  };
  m.gain = function gain(pos) {
    const first = sum(pos.pool, pos.gen, pos.scale) - pos.s, second = sum(pos.pool, pos.gen, pos.scale + 1n) / SF;
    return (pos.amount * (first + second)) / pos.p;
  };
  function write(who, t, amount) {
    const s = st(t);
    positions.set(who, { pool: t, amount, p: s.p, s: sum(t, s.gen, s.scale), gen: s.gen, scale: s.scale });
  }
  function leave(t) {
    const s = st(t);
    s.sellers -= 1n;
    if (s.sellers === 0n && s.owed > 0n) { m.owed -= s.owed; m.spent -= s.owed; s.owed = 0n; }
    pools.set(t, s);
  }
  function settle(who) {
    const pos = positions.get(who);
    if (!pos) return { paid: 0n, mia: 0n, from: null };
    const mia = m.compounded(pos), paid = m.gain(pos);
    const s = st(pos.pool); s.owed -= paid; pools.set(pos.pool, s); m.owed -= paid;
    if (s.owed < 0n || m.owed < 0n) throw new Error(`model: owed below 0 (${who})`);
    return { paid, mia, from: pos.pool };
  }
  m.view = function view(who) {
    const pos = positions.get(who);
    return pos ? { pool: pos.pool, mia: m.compounded(pos), ustx: m.gain(pos) } : null;
  };
  m.deposit = function deposit(who, t, amt) {
    const held = settle(who), total = held.mia + amt;
    if (held.from === t) { const s = st(t); s.mia += amt; pools.set(t, s); write(who, t, total); }
    else {
      if (held.from !== null) leave(held.from);
      const s = st(t); s.mia += amt; s.sellers += 1n; pools.set(t, s); write(who, t, total);
    }
    return held.paid;
  };
  m.withdraw = function withdraw(who, amt) {
    const held = settle(who), t = held.from, total = held.mia - amt;
    const s = st(t); s.mia = s.mia > amt ? s.mia - amt : 0n; pools.set(t, s);
    if (total > 0n) write(who, t, total); else { leave(t); positions.delete(who); }
    return held.paid;
  };
  m.move = function move(who, to) {
    const held = settle(who), from = held.from, amt = held.mia;
    const s = st(from); s.mia = s.mia > amt ? s.mia - amt : 0n; pools.set(from, s);
    leave(from);
    const d = st(to); d.mia += amt; d.sellers += 1n; pools.set(to, d); write(who, to, amt);
    return { paid: held.paid, amt };
  };
  m.claim = function claim(who) {
    const held = settle(who);
    if (held.from === null) return 0n;
    if (held.mia > 0n) write(who, held.from, held.mia); else { leave(held.from); positions.delete(who); }
    return held.paid;
  };
  m.clear = function clear(par, budget) {
    const list = Array.from({ length: 50 }, (_, t) => st(t).mia);
    const want = clearLocal(list, par, budget);
    let spent = 0n, acquired = 0n;
    if (want.level !== null) for (let t = 49; t >= want.level; t--) {
      const f = want.fills[t];
      if (f === 0n) continue;
      const ustx = (f * want.price) / PAR_SCALE, s = st(t), q = s.mia;
      sums.set(`${t}:${s.gen}:${s.scale}`, sum(t, s.gen, s.scale) + (ustx * s.p) / q);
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
      m.spentOn.set(t, (m.spentOn.get(t) ?? 0n) + ustx);
      spent += ustx; acquired += f;
    }
    m.owed += spent; m.spent += spent; m.bought += acquired;
    return { want, spent, acquired };
  };
  return m;
}

// on-chain vs model comparisons through a stxer harness `h`
export function comparer(h, m, book, par) {
  return {
    async position(label, who) {
      const v = m.view(who);
      await h.read(`${label}: position = model`, book, `(get-position '${who})`, v ? `(some (tuple (mia u${v.mia}) (pool u${v.pool}) (ustx u${v.ustx})))` : 'none');
    },
    async pool(label, t) {
      const s = m.st(t);
      await h.read(`${label}: pool ${t} = model`, book, `(get-pool u${t})`,
        `(tuple (gen u${s.gen}) (mia u${s.mia}) (owed u${s.owed}) (p u${s.p}) (price-scaled u${poolPrice(par, t)}) (scale u${s.scale}) (sellers u${s.sellers}))`);
    },
    // owed and spent equal the model; the book's STX covers what it owes
    async totals(label) {
      await h.read(`${label}: owed / spent / bought = model, balance = budget + owed`, book,
        '{ o: (get owed-ustx (get-info)), s: (get total-spent-ustx (get-info)), b: (get total-bought-mia (get-info)), ok: (is-eq (stx-get-balance current-contract) (+ (get-budget) (var-get owed-ustx))) }',
        `(tuple (b u${m.bought}) (o u${m.owed}) (ok true) (s u${m.spent}))`);
    },
  };
}
