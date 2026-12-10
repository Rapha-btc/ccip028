// Shared harness for the simulations in this folder: they run against the
// contracts deployed on mainnet, nothing of CCIP-028 is deployed on the fork.
//
//   book      SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P.ccd015-redemption-book-mia-stx  (block 9687405)
//   vault     SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P.ccd016-swap-vault-mia-v2        (block 9687405)
//   proposal  SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P.ccip028-activate-mia-fair-redemption (block 9689364)
//
// setup() forks mainnet at a block after the proposal's deployment, checks
// that the live sources hash to the pins in tests/source-hashes.json and that
// the proposal has not run, then executes it with three real approver signals
// on ccd001-direct-execute. Unsigned simulated senders; nothing is broadcast.
// Fixture contracts (`extra`) are deployed by FIXTURE_DEPLOYER, never by the
// CCIP-028 deployer. `beforeExecute` runs on the fork before the approver signals.
//
// Once CCIP-028 has executed on mainnet, setup() fails with "already
// executed"; pass SIM_BLOCK_HEIGHT (a height between 9689364 and the
// execution) to rehearse from before it.
import { SimulationBuilder, getSimulationResult } from 'stxer';
import { NODE, PINS, sha256, fetchJson } from '../_env.mjs';

export const DEPLOYED = 'SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P';
export const PROPOSAL_HEIGHT = 9689364;
// the shared harness binds DEP when it loads: point it at the deployed contracts
process.env.DEPLOYER = DEPLOYED;
const base = await import('../_ccip028-fork.mjs');
export const { BOOK, VAULT, PROPOSAL, MIA, SBTC, BASE, DIRECT, TREASURY, MARKET, JING, CALLER, SELLER, SBTC_HOLDER,
  STX_HOLDER, APPROVERS, BOOK_NAME, VAULT_NAME, PROPOSAL_NAME, STX_SEND, Cl } = base;
if (BOOK !== `${DEPLOYED}.${BOOK_NAME}`) throw new Error(`harness bound ${BOOK}`);

// a real STX holder deploys the fixtures
export const FIXTURE_DEPLOYER = STX_HOLDER;
export const STX_SEND_ID = `${FIXTURE_DEPLOYER}.${STX_SEND[0]}`;

const FILES = {
  [BOOK]: `contracts/extensions/${BOOK_NAME}.clar`,
  [VAULT]: `contracts/extensions/${VAULT_NAME}.clar`,
  [PROPOSAL]: `contracts/proposals/${PROPOSAL_NAME}.clar`,
};

export function harness(outDir) {
  const h = base.harness(outDir);
  h.setup = async function setup({ extra = [], offset = 0, beforeExecute } = {}) {
    const tip = (await fetchJson(`${NODE}/extended/v1/block?limit=1`)).results[0];
    const height = Number(process.env.SIM_BLOCK_HEIGHT || tip.height - offset);
    if (height <= PROPOSAL_HEIGHT) throw new Error(`fork height ${height} is before the proposal's deployment (${PROPOSAL_HEIGHT})`);
    h.report.parentHeight = height;
    h.report.fixtures.push('Deployed mainnet contracts; nothing of CCIP-028 is deployed on the fork. Unsigned simulated senders; nothing is broadcast.');
    // the live bytes are the pinned bytes
    for (const [id, file] of Object.entries(FILES)) {
      const [addr, name] = id.split('.');
      const { source } = await fetchJson(`${NODE}/v2/contracts/source/${addr}/${name}?proof=0`);
      h.report.sourceHashes[`${id} (live)`] = sha256(source);
      h.check(`live ${name} matches the pin for ${file}`, sha256(source), PINS[file]);
    }
    let builder = SimulationBuilder.new({ stacksNodeAPI: NODE }).useBlockHeight(height).withSender(FIXTURE_DEPLOYER)
      .addEvalCode(BASE, `(executed-at '${PROPOSAL})`);
    for (const [name, source] of extra) builder = builder.addContractDeploy({ contract_name: name, source_code: source });
    h.sid = await builder.run(); h.report.simulationId = h.sid; h.report.url = `https://stxer.xyz/simulations/mainnet/${h.sid}`;
    (h.report.urls ||= []).push(h.report.url);
    console.log(h.report.url); h.save();
    const res = await getSimulationResult(h.sid);
    let n = 0;
    for (const step of res.steps) if (step.Result?.Transaction) {
      const tx = step.Result.Transaction.Ok;
      h.check(`fixture deploy #${n++}`, tx && !tx.vm_error ? 'deployed' : JSON.stringify(step.Result).slice(0, 200), 'deployed');
    }
    h.check('fixture deploys', n, extra.length);
    await h.read('CCIP-028 not executed at the fork parent', BASE, `(executed-at '${PROPOSAL})`, function none(v) {
      if (v !== 'none') throw new Error(`already executed (${v}): set SIM_BLOCK_HEIGHT before the execution`);
      return true;
    });
    await h.read('vault not yet an extension', BASE, `(is-extension '${VAULT})`, 'false');
    await h.read('book par not yet set', BOOK, '(get-par-scaled)', 'u0');
    if (beforeExecute) await beforeExecute();
    await h.signal3('CCIP-028', PROPOSAL);
    await h.read('vault is an extension', BASE, `(is-extension '${VAULT})`, 'true');
    await h.read('book is not an extension', BASE, `(is-extension '${BOOK})`, 'false');
    await h.read('book minimum offer 10,000 MIA', BOOK, '(get min-deposit (get-info))', 'u10000000000');
  };
  return h;
}
