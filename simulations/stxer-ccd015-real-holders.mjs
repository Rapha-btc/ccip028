// stxer-ccd015-real-holders.mjs: real MIA holders use the book over four
// weeks, on a mainnet fork after CCIP-028 (three real approver signals). Every
// position, pool and total is compared, to the micro-unit, with the JS model
// in _book-model.mjs.
//
//   - The largest MIA v2 holder on chain (SP3HXJJ..., ~1.64B MIA) sells in
//     steps: 10M MIA into pool 45 in week 1, 10M more in week 2 (the
//     per-transaction ceiling), and in week 3's freeze it moves its whole
//     unsold position down to pool 48 to sell first (deny mode, its MIA
//     post-conditions and the book's STX post-condition).
//   - Twenty real smaller holders (5M-10M MIA each on chain) put 10,000 MIA
//     each into pool 45, next to the whale: pro-rata fills, one price.
//   - Each week a real STX holder funds about 3M MIA of budget.
//   - Week 4: one claim-many pays all 21; the small holders withdraw.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-real-holders.mjs
import { Pc, PostConditionMode } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';
import { bookModel, comparer } from './_book-model.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-real-holders');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const WHALE = 'SP3HXJJMJQ06GNAZ8XWDN1QM48JEDC6PP6W3YZPZJ';
// real holders with 5M-10M MIA v2 (Hiro holders list, 2026-12-21)
const SMALL = ['SP3ZCZ0CDR5EH8XYYXQ9H6P5G43N6YYCYYYX0BTMJ', 'SP3T3JQJA6QQEEMNEB3Z2TE679GJSVCD1GB3M80Q', 'SPQKF5RHC8QY37CGDSGQ3GS7JHX7DQZJCJCKSE61',
  'SP3PY3S9M2D6EBXJ4D4N1AH0Z3AR1S40XJAAD2QHS', 'SP2MAGGQB8BWN9MAPKMQMR4516G663HDYK2TSKGJA', 'SPSRVTE1KRB00KK1XYWT1Z6WZE8YZZS7J0REK86D',
  'SP1DHYFDG7NETAF9DXTRKA62ZJ8RGR2X69PP4764B', 'SP37579X2Q2GE4CJRJJDTNRCG6GMFFMCX75QSNVBF', 'SP2JMGE7QD67R4Z0DGA72BHEYZ83KA9AEG57CSCCX',
  'SP2N5WPG4C4QJA6WD838EN94KV0WT5JM218YBX34J', 'SPVR2HHW64542RYH3KV2QGSSTB0GZ7F9MD614HNG', 'SPN169Q2QN3XAF5W7C99KCMY60NPRPZR17YHE6PG',
  'SPBYDYDRMRNG8ADJFS7812FB41GRRYWD26XP53QH', 'SPG9A3AF7H3FFMYBXCYQFX1SRVHB2MBKYVYEP6SF', 'SP2ZNBG716R5C32NSN90R579RJMWQCJSEVNPZMBVW',
  'SP143YHR805B8S834BWJTMZVFR1WP5FFC03WZE4BF', 'SPSJMTBGAD2A75WKPTGXD5HE3QG1CKE6CHH1BC1M', 'SPGN1MV1HR1ECZYYQENGWFS57QEF0PCR2B05EJFD',
  'SP077799SVT4MARK5ED3EM57NVKFJ2DABEP9MSC2', 'SP1A1T85J6VAB7W6JM4FR127TZ45GG7E00ZG9B4ZX'];
const deny = (pcs) => ({ mode: PostConditionMode.Deny, pcs });
const send = (label, amount) => h.call(label, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(amount), P(BOOK)]);

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND] });
  h.report.fixtures.push(`Real holders as senders: the top MIA v2 holder ${WHALE} and 20 holders of 5M-10M MIA; ${STX_HOLDER} funds the budget.`);
  const par = (await readBook(h.reader(), BOOK)).par, p45 = poolPrice(par, 45);
  const m = bookModel(), cmp = comparer(h, m, BOOK, par);
  const all = [WHALE, ...SMALL];
  async function sync(label) {
    for (const t of [45, 48]) await cmp.pool(label, t);
    for (const w of all) await cmp.position(`${label} ${w.slice(0, 6)}`, w);
    await cmp.totals(label);
  }
  async function week(n) {
    await send(`week ${n}: real holder funds ~3M MIA of budget at pool 45`, (M(3000000) * p45) / PAR_SCALE);
    await h.toClose(`week ${n}`);
    const w = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
    await h.call(`week ${n}: a stranger clears`, CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w.acquired}) (price-scaled u${w.want.price}) (spent u${w.spent})))`);
    h.report[`week${n}`] = { level: w.want.level, acquired: String(w.acquired), spent: String(w.spent) };
    await sync(`week ${n}`);
    return w;
  }
  const bal = async (w) => h.uint(await h.read(`${w.slice(0, 6)} MIA`, MIA, `(get-balance '${w})`));
  h.check('the whale really holds over 1B MIA', (await bal(WHALE)) > M(1000000000), true);

  // ---- week 1 ----
  await h.call('the whale deposits 10M MIA into pool 45', WHALE, BOOK, 'deposit', [u(45), u(M(10000000))]); m.deposit(WHALE, 45, M(10000000));
  for (const w of SMALL) {
    h.check(`${w.slice(0, 6)} holds at least 10,000 MIA`, (await bal(w)) >= M(10000), true);
    await h.call(`${w.slice(0, 6)} deposits 10,000 MIA into pool 45`, w, BOOK, 'deposit', [u(45), u(M(10000))]); m.deposit(w, 45, M(10000));
  }
  await sync('deposits');
  const w1 = await week(1);
  h.check('week 1: pool 45 partly sold, everyone at its price', `${w1.want.level} ${w1.want.price}`, `45 ${p45}`);

  // ---- week 2: the whale adds 10M ----
  const add = await h.call('the whale adds 10M MIA (and is paid week 1)', WHALE, BOOK, 'deposit', [u(45), u(M(10000000))]);
  const paidW = m.deposit(WHALE, 45, M(10000000));
  h.check('the deposit paid the whale week 1 exactly', add.result, `(ok u${m.view(WHALE).mia})`);
  h.report.whalePaidByDeposit = String(paidW);
  await sync('the whale added');
  await week(2);

  // ---- week 3: in the freeze the whale moves down to sell first ----
  await send('week 3: real holder funds ~3M MIA of budget at pool 45', (M(3000000) * p45) / PAR_SCALE);
  await h.toClose('week 3 freeze', 144n);
  const v = m.view(WHALE);
  await h.call('the whale moves 45 -> 48 in the freeze (deny mode, 3 post-conditions)', WHALE, BOOK, 'move', [u(48)], `(ok u${v.mia})`,
    deny([Pc.principal(WHALE).willSendEq(v.mia).ft(MIA, 'miamicoin'), Pc.principal(BOOK).willSendEq(v.mia).ft(MIA, 'miamicoin'), Pc.principal(BOOK).willSendEq(v.ustx).ustx()]));
  m.move(WHALE, 48);
  await sync('the whale moved');
  await h.toClose('week 3');
  const w3 = m.clear(par, (await readBook(h.reader(), BOOK)).budget);
  await h.call('week 3: a stranger clears', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${w3.acquired}) (price-scaled u${w3.want.price}) (spent u${w3.spent})))`);
  h.check('week 3: the budget stops in pool 48: the whale sells first, at pool 48\'s price; pool 45 sells nothing', `${w3.want.level} ${w3.want.fills[45]}`, '48 0');
  await sync('week 3');

  // ---- week 4: claims and exits ----
  const due = all.map((w) => m.claim(w)), total = due.reduce((x, d) => x + d, 0n);
  await h.call('one claim-many pays all 21', CALLER, BOOK, 'claim-many', [Cl.list(all.map(P))], `(ok u${total})`);
  await sync('after claim-many');
  for (const w of SMALL) {
    const left = m.view(w).mia;
    await h.call(`${w.slice(0, 6)} withdraws its unsold ${left}`, w, BOOK, 'withdraw', [u(left)], '(ok u0)'); m.withdraw(w, left);
  }
  await sync('the small holders left');
  h.report.whaleUnsold = String(m.view(WHALE)?.mia ?? 0n);
  h.done();
}
main().catch(h.fail);
