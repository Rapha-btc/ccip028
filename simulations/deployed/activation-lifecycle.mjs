// CCIP-028 on the deployed contracts: execute the deployed proposal, then one
// full batch end to end. A seller offers 100,000 MIA; the vault pulls the
// rewards treasury's sBTC, rests it on the Jing market for the whole 288-block
// window, liquidates through the router, fuels the book; cross-book pays the
// seller and burns the MIA from the real supply.
// Fixtures: a real sBTC holder tops the rewards treasury up to 100,000 sats if
// it holds less; 289 synthetic one-second burn blocks.
// Run from the repo root: node simulations/deployed/activation-lifecycle.mjs
import { harness, BOOK, VAULT, MIA, SBTC, TREASURY, MARKET, JING, CALLER, SELLER, SBTC_HOLDER, Cl } from './_deployed.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/deployed-activation-lifecycle');
const MIA_AMOUNT = 100000n * 1000000n;
// OFFER_ASK_USTX: lower it when the live AMMs sit below mid - 1% (router floor)
const ASK = BigInt(process.env.OFFER_ASK_USTX || 100000000);

try {
  await h.setup();
  // launch configuration set by the deployed proposal
  const par = h.uint(await h.read('par micro-STX per 1M MIA', BOOK, '(get-par-ustx-per-1m-mia)'));
  h.report.parStxPerMillionMia = Number(par) / 1e6;
  h.check('par within 2% of the ratified 2,042 STX per 1M MIA', Number(par) / 1e6, function near(v) { return Math.abs(v - 2042) / 2042 < 0.02; });
  await h.read('par committed = live formula', BOOK, '(is-eq (some (get-par-scaled)) (calculate-par))', 'true');
  await h.read('book unpaused', BOOK, '(get paused (get-info))', 'false');
  await h.read('rewards treasury allows sBTC', TREASURY, `(is-allowed '${SBTC})`, 'true');
  await h.read('window 288 blocks', VAULT, '(get window-blocks (get-config))', 'u288');
  await h.read('leeway 10%', VAULT, '(get leeway-bps (get-config))', 'u1000');
  await h.read('slippage 1%', VAULT, '(get slippage-bps (get-config))', 'u100');
  await h.read('max chunk 1,000,000 sats', VAULT, '(get max-chunk-sats (get-config))', 'u1000000');
  await h.read('zero Pyth fee budget', VAULT, '(get pyth-fee-budget (get-config))', 'u0');
  await h.read('vault launch config', VAULT, '(get-config)');

  // the batch
  const treasurySats = await h.bal('treasury sBTC before funding', TREASURY);
  if (treasurySats < 100000n) {
    h.report.fixtures.push(`Real holder ${SBTC_HOLDER} tops the rewards treasury up by ${100000n - treasurySats} sats.`);
    await h.give('fixture: top up the rewards treasury', 100000n - treasurySats);
  }
  if (ASK !== 100000000n) h.report.fixtures.push(`Offer ask lowered to ${ASK} uSTX (OFFER_ASK_USTX).`);
  await h.read('seller holds 100,000 MIA', MIA, `(>= (unwrap-panic (get-balance '${SELLER})) u${MIA_AMOUNT})`, 'true');
  await h.call(`seller offers 100,000 MIA for ${Number(ASK) / 1e6} STX`, SELLER, BOOK, 'place-offer', [Cl.uint(MIA_AMOUNT), Cl.uint(ASK)]);
  await h.call('fund-from-treasury (anyone)', CALLER, VAULT, 'fund-from-treasury');
  await h.read('maker window open', VAULT, '(window-open)', 'true');
  const u1 = await h.update('placement');
  await h.call('jing-place (anyone)', CALLER, VAULT, 'jing-place', [u1.cv]);
  if (await h.read('pending deposit?', MARKET, `(is-some (get-token-x-pending-deposit '${VAULT}))`) === 'true')
    await h.call('keeper settles the vault deposit', JING, MARKET, 'settle-token-x-deposit', [Cl.principal(VAULT), u1.cv, Cl.principal(SBTC), Cl.stringAscii('sbtc-token')]);
  await h.read('vault resting on the Jing market', VAULT, '(get jing-resting (get-status))', function positive(v) { return h.uint(v) > 0n; });

  const t0 = await h.tip();
  const t1 = await h.advance('advance the full maker window', 289);
  h.check('advanced 289 burn blocks', t1.burn_height - t0.burn_height, 289);
  await h.read('maker window elapsed', VAULT, '(window-elapsed)', 'true');
  const u2 = await h.update('liquidation');
  await h.call('jing-reclaim (anyone)', CALLER, VAULT, 'jing-reclaim', [Cl.some(u2.cv)]);
  await h.call('router-swap (anyone)', CALLER, VAULT, 'router-swap', [u2.cv]);
  const proceeds = await h.stx('vault STX proceeds', VAULT);
  h.check(`proceeds cover the ${Number(ASK) / 1e6} STX offer`, proceeds >= ASK, true);
  await h.call('fuel-fair-book (anyone)', CALLER, VAULT, 'fuel-fair-book');
  h.check('all proceeds reached the book', String(await h.stx('book STX', BOOK)), String(proceeds));

  const supply0 = h.uint(await h.read('MIA supply before crossing', MIA, '(get-total-supply)'));
  const seller0 = await h.stx('seller STX before crossing', SELLER);
  await h.call('cross-book (anyone)', CALLER, BOOK, 'cross-book');
  const supply1 = h.uint(await h.read('MIA supply after crossing', MIA, '(get-total-supply)'));
  h.check('100,000 MIA burned from the real supply', String(supply0 - supply1), String(MIA_AMOUNT));
  h.check(`seller received exactly ${Number(ASK) / 1e6} STX`, String((await h.stx('seller STX after crossing', SELLER)) - seller0), String(ASK));
  await h.read('book burn accounting', BOOK, '(get total-burned-mia (get-info))', `u${MIA_AMOUNT}`);
  await h.read('offer fully consumed', BOOK, '(get-offer-count)', 'u0');
  h.report.remainingBookUstx = String(await h.stx('STX left in the book for later offers', BOOK));
  await h.read('vault status after the batch', VAULT, '(get-status)');
  h.done();
} catch (e) {
  h.fail(e);
}
