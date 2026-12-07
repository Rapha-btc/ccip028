// ccd016 sweep (15db6de): the DAO retires a vault by moving all of its sBTC
// and STX to ccd002-treasury-mia-rewards-v3.
//   non-DAO callers (stranger, deployer, an approver directly) -> (err u16000);
//   a test proposal, executed by 3 real approver signals on
//   ccd001-direct-execute -> vault sBTC 0 and STX 0, the treasury up by
//   exactly those amounts, print { notification: "sweep" };
//   a second sweep proposal on the empty vault executes and moves nothing.
// Mainnet fork; model: stxer-ccip028-activation.mjs (CCIP-028 executed first).
// Fixtures: a real sBTC holder funds the rewards treasury, fund-from-treasury
// pulls it into the vault; a real STX holder sends 25 STX to the vault
// (sim-stx-send wraps stx-transfer? from tx-sender).
import { harness, proposal, Cl, DEP, BASE, DIRECT, APPROVERS, VAULT, TREASURY, SBTC, CALLER, STX_HOLDER, STX_SEND } from './_ccip028-fork.mjs';

const h = harness(process.env.SIM_RESULTS_DIR || 'simulations/results/ccd016-sweep');
const SATS = 100000n, USTX = 25000000n;
const P1 = 'test-sweep', P2 = 'test-sweep-empty';
const SRC = proposal(['(contract-call? .ccd016-swap-vault-mia-v2 sweep)']);
async function main() {
  await h.setup({ offset: 50, extra: [STX_SEND, [P1, SRC], [P2, SRC]] });
  h.report.fixtures.push(`${STX_HOLDER} sends ${USTX} uSTX to the vault; a real sBTC holder funds the treasury with ${SATS} sats.`);
  const t0 = await h.bal('treasury sBTC at activation', TREASURY);
  await h.give(`${SATS} sats land in the rewards treasury`, SATS);
  await h.call('fund-from-treasury', CALLER, VAULT, 'fund-from-treasury');
  await h.call('real holder sends 25 STX to the vault', STX_HOLDER, `${DEP}.${STX_SEND[0]}`, 'send', [Cl.uint(USTX), Cl.principal(VAULT)]);
  const vSats = await h.bal('vault sBTC', VAULT), vStx = await h.stx('vault STX', VAULT);
  h.check('vault holds the batch', vSats.toString(), (SATS + t0).toString());
  h.check('vault holds the STX', vStx.toString(), USTX.toString());
  for (const [who, name] of [[CALLER, 'stranger'], [DEP, 'deployer'], [APPROVERS[0], 'approver (direct call)']])
    await h.call(`${name} sweep -> (err u16000)`, who, VAULT, 'sweep', [], '(err u16000)');
  h.check('vault sBTC unchanged after refused calls', (await h.bal('vault sBTC', VAULT)).toString(), vSats.toString());
  const trSats0 = await h.bal('treasury sBTC before', TREASURY), trStx0 = await h.stx('treasury STX before', TREASURY);
  await h.signal3('sweep proposal', `${DEP}.${P1}`);
  h.check('vault sBTC = 0', (await h.bal('vault sBTC after', VAULT)).toString(), '0');
  h.check('vault STX = 0', (await h.stx('vault STX after', VAULT)).toString(), '0');
  h.check('treasury sBTC up by exactly the vault sBTC', ((await h.bal('treasury sBTC after', TREASURY)) - trSats0).toString(), vSats.toString());
  h.check('treasury STX up by exactly the vault STX', ((await h.stx('treasury STX after', TREASURY)) - trStx0).toString(), vStx.toString());
  await h.read('vault is empty', VAULT, '(is-empty)', 'true');
  // empty vault: sweep still succeeds and moves nothing
  const trSats1 = await h.bal('treasury sBTC before the empty sweep', TREASURY);
  await h.signal3('empty sweep proposal', `${DEP}.${P2}`);
  h.check('empty sweep moved no sBTC', ((await h.bal('treasury sBTC after the empty sweep', TREASURY)) - trSats1).toString(), '0');
  await h.read('the vault is still an enabled extension (sweep does not disable it)', BASE, `(is-extension '${VAULT})`, 'true');
  h.done();
}
main().catch(h.fail);
