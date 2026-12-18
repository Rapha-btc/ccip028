// bots/redeem-arb.mjs on the deployed contracts, after the deployed CCIP-028
// proposal executes (three real approver signals; nothing of CCIP-028 deployed).
// Fixtures: a real STX holder (STX_HOLDER) sends FUND_STX (default 3,000) to
// the vault, standing in for sBTC proceeds; a real MIA holder (SELLER) rests
// 500,000 MIA at 95% of par. The bot (a real STX holder ALEX does not
// blocklist, as an unsigned simulated sender) plans with its own code against
// the fork and sends its transactions with its own post-conditions.
// Part 1: one round undercuts the cheaper offer, fills in full, gains STX and
// burns the MIA; a second plan finds nothing to do. Part 2: 3,000 more STX and
// a 400 STX cap per round: the loop trades round after round and stops by
// itself once book + vault hold less than one minimum offer at par.
// Run from the repo root: node simulations/deployed/redeem-bot.mjs
import { Cl, cvToString, deserializeCV, serializeCV } from '@stacks/transactions';
import { callContract, submitSimulationSteps } from 'stxer';
import { harness, BOOK, VAULT, MIA, SELLER, STX_HOLDER, STX_SEND, STX_SEND_ID } from './_deployed.mjs';
import { plan, fmt, DEFAULTS, runWhileBookHasStx } from '../../bots/redeem-arb.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/deployed-redeem-bot');
// a real STX holder that ALEX does not blocklist (STX_HOLDER is blocklisted there)
const BOT = process.env.BOT || 'SP1MGH8BH1KRY49Z7EE5TY0JVKT6C3NT9RTVM8FND';
const FUND = BigInt(Number(process.env.FUND_STX || 3000) * 1e6);
const cfg = { ...DEFAULTS, book: BOOK, vault: VAULT };

// Clarity source for the argument values the bot uses
function src(cv) {
  switch (cv.type) {
    case 'uint': return `u${cv.value}`;
    case 'address': case 'contract': return `'${cv.value}`;
    case 'none': return 'none';
    case 'some': return `(some ${src(cv.value)})`;
    default: throw new Error(`src: ${cv.type}`);
  }
}
function evalCv(step) {
  const r = step?.Result ?? step;
  if (r?.Eval && 'Ok' in r.Eval) return deserializeCV(r.Eval.Ok);
  throw new Error(`Eval: ${JSON.stringify(r).slice(0, 300)}`);
}
const reader = {
  async ro(id, fn, args) {
    const code = `(contract-call? '${id} ${fn}${args.map((a) => ` ${src(a)}`).join('')})`;
    const res = await submitSimulationSteps(h.sid, { steps: [{ Eval: [BOT, '', BOOK, code] }] });
    return evalCv(res.steps[0]);
  },
  async stx(who) { const v = cvToString(evalCv((await submitSimulationSteps(h.sid, { steps: [{ Eval: [BOT, '', BOOK, `(stx-get-balance '${who})`] }] })).steps[0])); return h.uint(v); },
};


async function run(calls, label) {
  for (const c of calls) {
    const r = await callContract(h.sid, { sender: BOT, contract: c.contract, functionName: c.fn, functionArgs: c.args,
      postConditionMode: c.mode, postConditions: c.pcs, fee: 0 });
    h.report.receipts.push({ label: `${label}: ${c.label}`, ...r });
    h.check(`${label}: ${c.label}`, r.vmError || (r.pcAborted ? 'post-condition-aborted' : r.result), h.ok);
  }
  return true;
}

try {
  await h.setup({ extra: [STX_SEND] });
  h.report.fixtures.push(`${BOT} (real STX holder) is the bot; ${fmt(FUND)} STX sent by ${STX_HOLDER} to the vault stands in for sBTC proceeds.`);
  h.report.fixtures.push(`${SELLER} (real MIA holder) rests 500,000 MIA at 95% of par before the bot runs.`);

  await h.call('fixture: STX to the vault', STX_HOLDER, STX_SEND_ID, 'send', [Cl.uint(FUND), Cl.principal(VAULT)]);
  const par = h.uint(await h.read('par-scaled', BOOK, '(get-par-scaled)'));
  const sellerAmt = 500000n * 1000000n, sellerAsk = (sellerAmt * par / 100000000n) * 95n / 100n;
  await h.call('fixture: seller offer at 95% of par', SELLER, BOOK, 'place-offer', [Cl.uint(sellerAmt), Cl.uint(sellerAsk)]);

  const stx0 = await reader.stx(BOT), sellerStx0 = await reader.stx(SELLER);
  const burned0 = h.uint(await h.read('burned before', BOOK, '(get-info)').then((v) => v.match(/total-burned-mia u\d+/)[0]));

  const p = await plan(reader, BOT, cfg);
  for (const n of p.notes) console.log(`  ${n}`);
  h.report.plan = { notes: p.notes, best: p.best && Object.fromEntries(Object.entries(p.best).map(([k, v]) => [k, String(v)])),
    calls: p.calls.map((c) => `${c.contract}.${c.fn}`) };
  h.check('plan: swap, offer, fuel, cross', p.calls.map((c) => c.fn).join(','), 'swap-helper,place-offer,fuel-fair-book,cross-book');
  // undercutting the 95% offer frees its 970 STX: worth more than asking at par behind it
  h.check('plan: undercuts the cheaper offer (nothing ahead of the bot)', String(p.best.ahead), '0');
  h.check('plan: asks under 95% of par', p.best.bps > 500n, true);
  h.check('plan: offer uses the whole budget', p.best.pay <= FUND && p.best.pay > FUND * 99n / 100n, true);
  await run(p.calls, 'round 1');

  const stx1 = await reader.stx(BOT);
  const book = await h.read('book after', BOOK, '(get-offer-book)');
  h.check('only the undercut seller offer is left', book.includes(SELLER) && !book.includes(BOT), true);
  h.check('seller (undercut) gets only the STX left after the bot', String(await reader.stx(SELLER) - sellerStx0), String(FUND - p.best.pay));
  h.check('bot STX gain = payout - STX spent', String(stx1 - stx0), String(p.best.pay - p.best.dx));
  h.check('bot gain is positive', stx1 > stx0, true);
  const burned1 = h.uint(await h.read('burned after', BOOK, '(get-info)').then((v) => v.match(/total-burned-mia u\d+/)[0]));
  // plus the seller's sliver for the STX left over (floored, as settle-step does)
  h.check('MIA burned = bot amount + seller partial', String(burned1 - burned0), String(p.best.amount + sellerAmt * (FUND - p.best.pay) / sellerAsk));
  h.report.summary = { askBpsUnderPar: String(p.best.bps), spentStx: fmt(p.best.dx), boughtMia: fmt(p.best.dy), offeredMia: fmt(p.best.amount), paidStx: fmt(p.best.pay),
    gainStx: fmt(stx1 - stx0), parStxPer1M: fmt(par * 1000000n * 1000000n / 100000000n) };
  console.log(h.report.summary);

  const p2 = await plan(reader, BOT, cfg);
  h.check('round 2: nothing left to do', p2.calls.length, 0);

  // Part 2: the loop. More STX reaches the vault; with a 400 STX cap per round
  // the bot needs several rounds. It must stop by itself, either because the
  // book is out of STX or because its own buying has lifted ALEX's MIA price
  // so close to par that a round would earn under MIN_PROFIT_BPS (an idle
  // round for any other reason means it is stuck and fails here).
  await h.call('fixture: 3,000 more STX to the vault', STX_HOLDER, STX_SEND_ID, 'send', [Cl.uint(3000000000n), Cl.principal(VAULT)]);
  const stx2 = await reader.stx(BOT);
  let n = 0, closed = null;
  const ARB_CLOSED = new Error('arb closed');
  const loop = await runWhileBookHasStx({ reader, bot: BOT, cfg: { ...cfg, budgetUstx: 400000000n }, maxRounds: 15,
    execute: (calls) => run(calls, `loop round ${++n}`),
    idle: async () => {
      const p = await plan(reader, BOT, cfg);
      closed = p.notes.find((note) => / is under \d+ bps$/.test(note));
      if (!closed) throw new Error(`idle while the book had STX: ${p.notes.join('; ')}`);
      throw ARB_CLOSED;
    } }).catch((e) => { if (e !== ARB_CLOSED) throw e; return { stop: 'arb-closed', rounds: loopRounds() }; });
  // runWhileBookHasStx keeps its rounds internal; count them from the receipts on an early stop
  function loopRounds() { return h.report.receipts.filter((r) => /^loop round \d+: place-offer$/.test(r.label)).map(() => null); }
  h.check('loop stops by itself: book out of STX, or ALEX no longer under par by MIN_PROFIT_BPS', loop.stop, (v) => v === 'empty' || v === 'arb-closed');
  if (closed) h.report.loopStopReason = closed;
  // an early arb-closed stop depends on live ALEX prices: one round is enough then
  h.check(loop.stop === 'empty' ? 'loop traded in several rounds' : 'loop traded before the arb closed', loop.rounds.length >= (loop.stop === 'empty' ? 3 : 1), true);
  if (loop.stop === 'empty') {
    h.check('every loop round bought, offered and crossed', loop.rounds.every((r) => r.calls.map((c) => c.fn).join(',').startsWith('swap-helper,place-offer')), true);
  }
  const left = (await reader.stx(BOOK)) + (await reader.stx(VAULT));
  if (loop.stop === 'empty') h.check('book + vault STX left is under one minimum offer at par', left < loop.rounds.at(-1).dust, true);
  h.check('bot has no resting offer after the loop', (await h.read('book after loop', BOOK, '(get-offer-book)')).includes(BOT), false);
  const stx3 = await reader.stx(BOT);
  h.check('loop gain is positive', stx3 > stx2, true);
  h.report.loop = { stop: loop.stop, rounds: loop.rounds.filter(Boolean).map((r) => ({ bps: String(r.best.bps), spentStx: fmt(r.best.dx), offeredMia: fmt(r.best.amount), paidStx: fmt(r.best.pay), gainStx: fmt(r.best.pay - r.best.dx) })),
    gainStx: fmt(stx3 - stx2), leftStx: fmt(left) };
  console.log(h.report.loop);
  h.done();
} catch (e) { h.fail(e); }
