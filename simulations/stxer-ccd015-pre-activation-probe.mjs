// stxer-ccd015-pre-activation-probe.mjs: the book before CCIP-028 runs, and its
// read-only functions evaluated inside transactions (so the stxer debug trace,
// and trace-coverage.mjs, sees them), on a mainnet fork.
//
//   1. Deployed, not activated (epoch 0, par 0): deposit and clear refuse with
//      u15011; withdraw, move and claim with u15002; claim-many pays 0; the
//      book is not frozen; a direct call of the proposal -> u28000. A probe
//      contract reads every read-only function in a transaction: no position,
//      an empty preview-clear, price 0 for pool 50, par helpers at 0, the
//      developer-pay contract's get-info.
//   2. CCIP-028 executes (three real approver signals). A seller deposits and
//      the book is fuelled: the probe now sees a position and a preview with a
//      clearing pool, at the exact values the book will clear at.
// Unsigned simulated senders; nothing is broadcast.
// Run from the repo root: node simulations/stxer-ccd015-pre-activation-probe.mjs
import { getAddressFromPrivateKey } from '@stacks/transactions';
import { harness, Cl, DEP, BOOK, MIA, CALLER, SELLER, STX_HOLDER, STX_SEND, PROPOSAL } from './_ccip028-fork.mjs';
import { readBook, poolPrice, PAR_SCALE } from '../bots/_chain.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd015-pre-activation-probe');
const M = (n) => BigInt(n) * 1000000n;
const u = Cl.uint, P = Cl.principal;
const S = getAddressFromPrivateKey('f1'.repeat(32) + '01', 'mainnet');
const B = '.ccd015-redemption-book-mia-stx';
const PROBE = ['sim-book-probe', `(define-public (probe (who principal))
  (ok {
    info: (contract-call? ${B} get-info),
    position: (contract-call? ${B} get-position who),
    preview: (contract-call? ${B} preview-clear),
    p0: (contract-call? ${B} pool-price u0),
    p50: (contract-call? ${B} pool-price u50),
    pool49: (contract-call? ${B} get-pool u49),
    pools: (len (contract-call? ${B} get-pools)),
    par1: (contract-call? ${B} get-par-ustx u1000000),
    par1m: (contract-call? ${B} get-par-ustx-per-1m-mia),
    budget: (contract-call? ${B} get-budget),
    frozen: (contract-call? ${B} is-frozen),
    dev: (contract-call? .ccd015-dev-pay-mia get-info),
  }))
`];
const probe = (label, expect) => h.call(label, CALLER, `${DEP}.${PROBE[0]}`, 'probe', [P(S)], expect);
const has = (...parts) => (v) => parts.every((p) => v.includes(p));

async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, PROBE], async before() {
    await h.read('not activated: epoch 0, par 0, not paused', BOOK, '{ e: (get epoch (get-info)), p: (get par-scaled (get-info)), z: (get paused (get-info)) }', '(tuple (e u0) (p u0) (z false))');
    await h.call('fund the seller with 10,000 MIA', SELLER, MIA, 'transfer', [u(M(10000)), P(SELLER), P(S), Cl.none()], '(ok true)');
    await h.call('deposit before activation -> (err u15011)', S, BOOK, 'deposit', [u(49), u(M(10000))], '(err u15011)');
    await h.call('clear before activation -> (err u15011)', CALLER, BOOK, 'clear', [], '(err u15011)');
    await h.call('withdraw before activation -> (err u15002)', S, BOOK, 'withdraw', [u(1)], '(err u15002)');
    await h.call('move before activation -> (err u15002)', S, BOOK, 'move', [u(1)], '(err u15002)');
    await h.call('claim before activation -> (err u15002)', S, BOOK, 'claim', [], '(err u15002)');
    await h.call('claim-many before activation -> (ok u0)', CALLER, BOOK, 'claim-many', [Cl.list([P(S), P(CALLER)])], '(ok u0)');
    await h.call('a stranger calls the proposal directly -> (err u28000)', CALLER, PROPOSAL, 'execute', [P(CALLER)], '(err u28000)');
    await probe('probe before activation (in a transaction)', has('(position none)', '(preview (tuple (acquired u0) (budget u0) (clearing-pool none) (price-scaled u0)))',
      '(p0 u0)', '(p50 u0)', '(par1 u0)', '(par1m u0)', '(pools u50)', '(frozen false)', '(dev (tuple (held u0) (vests-at u1006600)))', '(epoch u0)'));
  } });
  h.report.fixtures.push(`A fresh seller funded with real MIA by ${SELLER}; ${STX_HOLDER} sends the book its budget; a probe contract evaluates the read-only functions inside transactions.`);
  const par = (await readBook(h.reader(), BOOK)).par;
  const p49 = poolPrice(par, 49);
  await h.call('the seller deposits 10,000 MIA into pool 49 after activation', S, BOOK, 'deposit', [u(49), u(M(10000))], `(ok u${M(10000)})`);
  const budget = (M(5000) * p49) / PAR_SCALE;
  await h.call(`real holder sends the book ${budget} uSTX (half the pool)`, STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [u(budget), P(BOOK)]);
  const cap = (budget * PAR_SCALE) / p49;
  await probe('probe after activation', has(`(position (some (tuple (mia u${M(10000)}) (pool u49) (ustx u0))))`,
    `(preview (tuple (acquired u${cap}) (budget u${budget}) (clearing-pool (some u49)) (price-scaled u${p49})))`,
    `(p0 u${par})`, '(p50 u0)', `(par1 u${(1000000n * par) / PAR_SCALE})`, `(par1m u${(M(1000000) * par) / PAR_SCALE})`, `(budget u${budget})`, '(epoch u1)'));
  await h.toClose('epoch 1');
  await h.call('the clear buys what the preview showed', CALLER, BOOK, 'clear', [], `(ok (tuple (acquired u${cap}) (price-scaled u${p49}) (spent u${(cap * p49) / PAR_SCALE})))`);
  await probe('probe after the clear', has('(dev (tuple (held u' + cap + ')', '(epoch u2)', `(budget u${budget - (cap * p49) / PAR_SCALE})`));
  h.done();
}
main().catch(h.fail);
