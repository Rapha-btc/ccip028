// The aibtc `mia-fair-book` skill (aibtcdev/skills#516) on the deployed
// contracts, after the deployed CCIP-028 proposal executes. Every write uses
// the skill's own call builders and post-conditions.
// Fixtures: a real STX holder sends 3,000 STX to the vault; BOT (a real STX
// and MIA holder) trades; SELLER rests 500,000 MIA at 95% of par; 49 fresh
// addresses get 10,000 MIA each from BOT to fill the book.
// Checks: alex-buy, place-offer at the 10,000 MIA minimum, change-offer --add,
// fuel-book, cross-book (the skill's settle-step replay predicts spent and
// burned exactly), a full book evicting the worst offer (and the same call
// without the eviction post-condition aborting), cancel-offer.
// Run from the repo root, with SKILL pointing at the skill's entry file:
//   SKILL=/path/to/aibtcdev/skills/mia-fair-book/mia-fair-book.ts bun simulations/deployed/aibtc-skill.mjs
import { Cl, cvToJSON, deserializeCV, makeRandomPrivKey, getAddressFromPrivateKey } from '@stacks/transactions';
import { callContract, submitSimulationSteps } from 'stxer';
import { harness, BOOK, VAULT, MIA, SELLER, STX_HOLDER, STX_SEND, STX_SEND_ID } from './_deployed.mjs';

if (!process.env.SKILL) throw new Error('Set SKILL to the path of aibtcdev/skills mia-fair-book/mia-fair-book.ts');
const skill = await import(process.env.SKILL);
const { calls, plain, simulateCross, quoteLocal, askFor, fmt } = skill;
if (skill.BOOK !== BOOK || skill.VAULT !== VAULT) throw new Error(`skill binds ${skill.BOOK}, fork has ${BOOK}`);

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/deployed-aibtc-skill');
// the report is JSON: BigInt values go in as decimal strings
const str = (v) => (typeof v === 'bigint' ? String(v) : v);
const check = (label, actual, expected) => h.check(label, str(actual), str(expected));
const BOT = 'SP1MGH8BH1KRY49Z7EE5TY0JVKT6C3NT9RTVM8FND';
const M = 1000000n, FUND = 3000n * M, MIN = 10000n * M;
const ALEXP = 'SP102V8P0F7JX67ARQ77WEA3D3CFB5XW39REDT0AM';

async function evalJs(code, contract = BOOK) {
  const res = await submitSimulationSteps(h.sid, { steps: [{ Eval: [BOT, '', contract, code] }] });
  const r = res.steps[0]?.Result ?? res.steps[0];
  if (!(r?.Eval && 'Ok' in r.Eval)) throw new Error(`Eval ${code}: ${JSON.stringify(r).slice(0, 300)}`);
  return plain(cvToJSON(deserializeCV(r.Eval.Ok)));
}
const mia = async (who) => (await evalJs(`(contract-call? '${MIA} get-balance '${who})`)).value;
const stx = async (who) => evalJs(`(stx-get-balance '${who})`);
async function bookState() {
  const info = await evalJs('(get-info)');
  const cfg = await evalJs(`(contract-call? '${VAULT} get-config)`);
  const v = await stx(VAULT);
  return { paused: info.paused, par: info['par-scaled'], calculatedPar: info['calculated-par'], minDeposit: info['min-deposit'],
    bookUstx: info['budget-ustx'], vaultPendingUstx: v > cfg['pyth-fee-budget'] ? v - cfg['pyth-fee-budget'] : 0n,
    totalBurned: info['total-burned-mia'], totalSpent: info['total-spent-ustx'], offers: await evalJs('(get-offer-book)') };
}
async function skillCall(label, sender, spec, expected = h.ok) {
  const r = await callContract(h.sid, { sender, contract: spec.contract, functionName: spec.functionName,
    functionArgs: spec.functionArgs, postConditionMode: spec.postConditionMode, postConditions: spec.postConditions, fee: 0 });
  h.report.receipts.push({ label, sender, ...r });
  return check(label, r.vmError || (r.pcAborted ? 'post-condition-aborted' : r.result), expected);
}

try {
  await h.setup({ extra: [STX_SEND] });
  h.report.fixtures.push(`${FUND / M} STX from ${STX_HOLDER} to the vault stands in for sBTC proceeds; ${BOT} trades; ${SELLER} rests 500,000 MIA at 95% of par; 49 fresh addresses get 10,000 MIA from ${BOT}.`);
  await h.read('min offer 10,000 MIA', BOOK, '(get min-deposit (get-info))', `u${MIN}`);
  await h.call('fixture: STX to the vault', STX_HOLDER, STX_SEND_ID, 'send', [Cl.uint(FUND), Cl.principal(VAULT)]);
  let s = await bookState();
  const par = s.par;

  // alex-buy: 500 STX with the skill's min-out floor (local quote - 1%)
  const pd = (await evalJs(`(contract-call? '${ALEXP}.amm-pool-v2-01 get-pool-details '${ALEXP}.token-wstx-v2 '${ALEXP}.token-wmia u100000000)`)).value;
  const pool = { x: pd['balance-x'], y: pd['balance-y'], feeRateX: pd['fee-rate-x'], threshold: pd['threshold-x'], maxIn: pd['max-in-ratio'], maxOut: pd['max-out-ratio'] };
  const q = quoteLocal(pool, 500n * M), minOut = q * 9900n / 10000n;
  const m0 = await mia(BOT);
  await skillCall('alex-buy 500 STX', BOT, calls.alexBuy(BOT, 500n * M, minOut));
  check('alex-buy delivered at least min-out MIA', (await mia(BOT)) - m0 >= minOut, true);

  // place-offer at the minimum, 1 bp under par; then change-offer adds 5,000 MIA
  const ask1 = askFor(s, MIN, 1n);
  await skillCall('place-offer 10,000 MIA at par - 1 bp', BOT, calls.placeOffer(BOT, MIN, ask1, 0n));
  const amt2 = MIN + 5000n * M, ask2 = askFor(s, amt2, 1n);
  await skillCall('change-offer --add 5,000 MIA', BOT, calls.changeOffer(BOT, 5000n * M, ask2));
  const sellerAmt = 500000n * M, sellerAsk = (sellerAmt * par / 100000000n) * 95n / 100n;
  await h.call('fixture: seller offer at 95% of par', SELLER, BOOK, 'place-offer', [Cl.uint(sellerAmt), Cl.uint(sellerAsk)]);

  // fuel-book, then cross-book: the skill's replay predicts the result exactly
  await skillCall('fuel-book', BOT, calls.fuelBook(BOT));
  s = await bookState();
  check('book holds the vault STX', s.bookUstx, FUND);
  const pred = simulateCross(s, s.offers, s.bookUstx);
  const botStx0 = await stx(BOT);
  const got = await skillCall('cross-book', BOT, calls.crossBook(BOT));
  check('cross-book matches the skill replay', got, `(ok (tuple (acquired u${pred.acquiredMia}) (spent u${pred.spentUstx})))`);
  check('bot paid its ask', (await stx(BOT)) - botStx0, ask2);

  // full book: BOT + 49 fillers at par, a newcomer at par - 100 bp evicts the worst
  await skillCall('place-offer again (resting)', BOT, calls.placeOffer(BOT, MIN, askFor(s, MIN, 1n), 0n));
  const fillers = Array.from({ length: 49 }, () => getAddressFromPrivateKey(makeRandomPrivKey(), 'mainnet'));
  for (const [i, f] of fillers.entries()) {
    await h.call(`fixture: 10,000 MIA to filler ${i + 1}`, BOT, MIA, 'transfer', [Cl.uint(MIN), Cl.principal(BOT), Cl.principal(f), Cl.none()]);
    await skillCall(`filler ${i + 1} place-offer at par`, f, calls.placeOffer(f, MIN, askFor(s, MIN, 0n), 0n));
  }
  s = await bookState();
  check('book is full', s.offers.length, 50);
  const worst = s.offers[49];
  check('worst offer is the last filler', worst.owner, fillers[48]);
  const NEW = getAddressFromPrivateKey(makeRandomPrivKey(), 'mainnet');
  await h.call('fixture: 10,000 MIA to newcomer', BOT, MIA, 'transfer', [Cl.uint(MIN), Cl.principal(BOT), Cl.principal(NEW), Cl.none()]);
  const askNew = askFor(s, MIN, 100n);
  await skillCall('control: eviction without the book post-condition aborts', NEW, calls.placeOffer(NEW, MIN, askNew, 0n),
    function pcAborted(v) { return v === 'post-condition-aborted' || String(v).startsWith('Post-condition check failure'); });
  await skillCall('place-offer evicts the worst (skill post-condition)', NEW, calls.placeOffer(NEW, MIN, askNew, worst.amount));
  check('evicted filler got its MIA back', await mia(worst.owner), MIN);
  s = await bookState();
  check('newcomer ahead of the par offers', s.offers.findIndex((o) => o.owner === NEW), 0);

  // cancel-offer returns the resting MIA
  const before = await mia(BOT);
  const mine = s.offers.find((o) => o.owner === BOT);
  await skillCall('cancel-offer', BOT, calls.cancelOffer(mine.amount));
  check('cancel returned the MIA', (await mia(BOT)) - before, mine.amount);
  h.report.summary = { par: String(par), cross: { spent: fmt(pred.spentUstx), burned: fmt(pred.acquiredMia) } };
  h.done();
} catch (e) {
  h.fail(e);
}
