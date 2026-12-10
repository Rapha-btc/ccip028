// Refusals on the deployed contracts, before and after CCIP-028 executes.
// Before: the book cannot take offers (par unset; the default minimum is
// 100,000 MIA) and holds no STX to cross. Governance: a non-approver signal and a stranger
// calling the proposal's execute are refused; a fourth signal after execution
// changes nothing. After: every DAO-only function refuses a stranger, and the
// book enforces par, the 10,000 MIA minimum, the 10M MIA cap and one offer per
// address. Fixture: a real MIA holder (SELLER) is the seller.
// Run from the repo root: node simulations/deployed/negatives.mjs
import { harness, BOOK, VAULT, PROPOSAL, MIA, BASE, DIRECT, SELLER, APPROVERS, CALLER, Cl } from './_deployed.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/deployed-negatives');
const STRANGER = 'SP1MGH8BH1KRY49Z7EE5TY0JVKT6C3NT9RTVM8FND'; // a real holder, not a DAO principal
const M = 1000000n;

try {
  await h.setup({
    beforeExecute: async () => {
      await h.call('before: 10,000 MIA is under the default 100,000 minimum', SELLER, BOOK, 'place-offer', [Cl.uint(10000n * M), Cl.uint(1n * M)], '(err u15005)');
      await h.call('before: 100,000 MIA, par unset', SELLER, BOOK, 'place-offer', [Cl.uint(100000n * M), Cl.uint(1n * M)], '(err u15011)');
      await h.call('before: cross-book (no STX)', CALLER, BOOK, 'cross-book', [], '(err u15010)');
      await h.call('before: fund-from-treasury (rewards treasury holds no sBTC)', CALLER, VAULT, 'fund-from-treasury', [], '(err u16010)');
      await h.call('before: fuel-fair-book (no STX)', CALLER, VAULT, 'fuel-fair-book', [], '(err u16006)');
      await h.call('before: stranger signals the proposal', STRANGER, DIRECT, 'direct-execute', [Cl.principal(PROPOSAL)], '(err u1001)');
      await h.call('before: stranger calls execute directly', STRANGER, PROPOSAL, 'execute', [Cl.principal(STRANGER)], '(err u28000)');
      await h.read('before: still not executed', BASE, `(executed-at '${PROPOSAL})`, 'none');
    },
  });
  const executedAt = await h.read('execution height', BASE, `(executed-at '${PROPOSAL})`);
  await h.call('after: a fourth approver signal', APPROVERS[3], DIRECT, 'direct-execute', [Cl.principal(PROPOSAL)], '(err u901)');
  await h.read('after: execution height unchanged', BASE, `(executed-at '${PROPOSAL})`, executedAt);

  // DAO-only functions refuse a stranger
  for (const [fn, args] of [['set-paused', [Cl.bool(true)]], ['set-min-deposit', [Cl.uint(1n)]], ['update-par', []], ['dao-recall-stx', []]])
    await h.call(`stranger book ${fn}`, STRANGER, BOOK, fn, args, '(err u15000)');
  for (const [fn, v] of [['set-window-blocks', 1n], ['set-leeway-bps', 1n], ['set-slippage-bps', 1000n], ['set-max-chunk-sats', 100000000n],
    ['set-maker-spread-bps', 50n], ['set-dia-band-bps', 0n], ['set-router-cooldown', 144n], ['set-no-pyth-slippage-bps', 5000n], ['set-pyth-fee-budget', 10000000n]])
    await h.call(`stranger vault ${fn}`, STRANGER, VAULT, fn, [Cl.uint(v)], '(err u16000)');
  for (const fn of ['sweep', 'dao-recall-sbtc'])
    await h.call(`stranger vault ${fn}`, STRANGER, VAULT, fn, [], '(err u16000)');

  // book rules
  const par = h.uint(await h.read('par-scaled', BOOK, '(get-par-scaled)'));
  const parOf = (a) => (a * par) / 100000000n;
  const a = 10000n * M;
  await h.call('ask 1 uSTX above par', SELLER, BOOK, 'place-offer', [Cl.uint(a), Cl.uint(parOf(a) + 1n)], '(err u15008)');
  await h.call('9,999.999999 MIA: under the 10,000 minimum', SELLER, BOOK, 'place-offer', [Cl.uint(a - 1n), Cl.uint(parOf(a - 1n))], '(err u15005)');
  await h.call('10,000,000.000001 MIA: over the cap', SELLER, BOOK, 'place-offer', [Cl.uint(10000000n * M + 1n), Cl.uint(1n)], '(err u15001)');
  await h.call('zero ask', SELLER, BOOK, 'place-offer', [Cl.uint(a), Cl.uint(0n)], '(err u15001)');
  await h.call('cancel without an offer', SELLER, BOOK, 'cancel-offer', [], '(err u15002)');
  await h.call('change without an offer', SELLER, BOOK, 'change-offer', [Cl.none(), Cl.uint(1n)], '(err u15002)');
  await h.call('exactly 10,000 MIA at exactly par', SELLER, BOOK, 'place-offer', [Cl.uint(a), Cl.uint(parOf(a))]);
  await h.call('a second offer from the same address', SELLER, BOOK, 'place-offer', [Cl.uint(a), Cl.uint(parOf(a))], '(err u15004)');
  await h.call('reprice above par', SELLER, BOOK, 'change-offer', [Cl.none(), Cl.uint(parOf(a) + 1n)], '(err u15008)');
  await h.call('cross-book with an offer but no STX', CALLER, BOOK, 'cross-book', [], '(err u15010)');
  const bal0 = h.uint(await h.read('seller MIA before cancel', MIA, `(get-balance '${SELLER})`));
  await h.call('cancel refunds', SELLER, BOOK, 'cancel-offer');
  const bal1 = h.uint(await h.read('seller MIA after cancel', MIA, `(get-balance '${SELLER})`));
  h.check('refund is the whole offer', String(bal1 - bal0), String(a));
  await h.read('book empty again', BOOK, '(get-offer-count)', 'u0');
  h.done();
} catch (e) {
  h.fail(e);
}
