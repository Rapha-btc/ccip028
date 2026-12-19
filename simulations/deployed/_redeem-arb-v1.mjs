// _redeem-arb-v1.mjs: frozen copy of bots/redeem-arb.mjs for the deployed v1 book
// (simulations/deployed/redeem-bot.mjs). bots/redeem-arb.mjs now targets the pool book.
// redeem-arb.mjs: buy MIA on ALEX with STX, sell it to the ccd015 fair book
// at par, and cross the book.
//
//   node bots/redeem-arb.mjs                dry run: print the next round, send nothing
//   node bots/redeem-arb.mjs --broadcast    trade round after round while the book has STX
//   node bots/redeem-arb.mjs --cancel --broadcast   take a resting offer back
//
// With --broadcast the bot keeps going while the book, plus the vault's STX
// waiting for fuel-fair-book, holds at least the par value of one minimum
// offer (min-deposit, 10,000 MIA at launch: about 20 STX). It waits for each
// round to confirm, polls every POLL_SECS (60) when there is nothing to do,
// and exits once the STX is gone. BUDGET_STX caps each round, not the total:
// the wallet balance is the total cap.
//
// Env: STACKS_PRIVATE_KEY (needed for --broadcast; the address is derived from
// it), or BOT_ADDRESS for a dry run. BUDGET_STX (default 5000),
// MIN_PROFIT_BPS (300), SLIPPAGE_BPS (100), ASK_BELOW_PAR_BPS (1),
// MAX_UNDERCUT_BPS (3000), DEPLOYER (SP287ZSW..., sets the BOOK / VAULT defaults),
// FEE_USTX per transaction (30000), BOOK / VAULT (the deployed ccd015 / ccd016),
// STACKS_API_URL (https://api.hiro.so).
//
// One round, in order and with consecutive nonces (each transaction is sent
// before the previous one confirms):
//   1. ALEX amm-pool-v2-01 swap-helper wSTX -> wMIA with a min-dy floor
//   2. ccd015 place-offer for exactly the floor amount, ask = par (or below)
//   3. ccd016 fuel-fair-book, when the vault holds STX for the book
//   4. ccd015 cross-book (v1 book only, see below)
// Book v2 fills an offer only a day (144 Bitcoin blocks) after it was
// placed, so a fresh offer rests on the book: the round places it and fuels
// the book, and a later round (the offer still resting) crosses it, paid
// cheapest first. Against a v1 book (no offer age) the round crosses at once.
// If (1) comes out short, (2) fails for lack of MIA; nothing else moves. A
// partly filled offer rests on the book; the next round only crosses again.
//
// Sizing: only buy MIA the book can pay for now. The book pays cheapest first,
// and our offer waits behind every offer priced at or below it, so
// room = book STX + vault STX (minus its Pyth fee budget) - asks ahead of us.
// Pricing is aggressive: the bot tries par and, for each cheaper offer
// competing for the STX, a price just under it (up to MAX_UNDERCUT_BPS under
// par). Undercutting moves that offer behind us and frees its STX for us but
// pays less per MIA; the bot takes the price and size with the largest
// payout - STX spent. Sizes are searched on the pool's constant-product math
// and the result is re-quoted on-chain (fee included, as swap-x-for-y charges).
import { Cl, Pc, PostConditionMode, cvToJSON, cvToHex, hexToCV, makeContractCall, broadcastTransaction,
  getAddressFromPrivateKey, fetchNonce } from '@stacks/transactions';

export const ALEX = 'SP102V8P0F7JX67ARQ77WEA3D3CFB5XW39REDT0AM';
export const ALEX_POOL = `${ALEX}.amm-pool-v2-01`, ALEX_VAULT = `${ALEX}.amm-vault-v2-01`;
export const WSTX = `${ALEX}.token-wstx-v2`, WMIA = `${ALEX}.token-wmia`;
export const FACTOR = 100000000n; // the STX/MIA pool (pool-id 16)
export const MIA = 'SP1H1733V5MZ3SZ9XRW9FKYGEZT0JDGEB8Y634C7R.miamicoin-token-v2';
const DEPLOYER = process.env.DEPLOYER || 'SP287ZSWRHF9NJEM0RE4SC5E9X6MVQCA8DTTQCC1P'; // CCIP-028 book + vault
export const DEFAULTS = {
  book: process.env.BOOK || `${DEPLOYER}.ccd015-redemption-book-mia-stx`,
  vault: process.env.VAULT || `${DEPLOYER}.ccd016-swap-vault-mia-v2`,
  budgetUstx: BigInt(Math.round(Number(process.env.BUDGET_STX || 5000) * 1e6)),
  minProfitBps: BigInt(process.env.MIN_PROFIT_BPS || 300),
  slippageBps: BigInt(process.env.SLIPPAGE_BPS || 100),
  // ask at least this far under par: 1 bp puts the bot ahead of every rival
  // asking exactly par (ties are paid in arrival order) for 0.01%. The bot
  // undercuts further, up to MAX_UNDERCUT_BPS, whenever jumping cheaper offers
  // wins more than it costs.
  askBelowParBps: BigInt(process.env.ASK_BELOW_PAR_BPS ?? 1),
  maxUndercutBps: BigInt(process.env.MAX_UNDERCUT_BPS || 3000),
  feeUstx: BigInt(process.env.FEE_USTX || 30000),
};
const ONE_STX = 1000000n, PAR_SCALE = 100000000n, ONE_8 = 100000000n, MAX_PER_OFFER = 10000000n * 1000000n;
const split = (id) => id.split('.');
const j = (cv) => cvToJSON(cv);
const u = (x) => BigInt(x.value);

// ---- reading state (reader = { ro(contractId, fn, cvArgs) -> CV, stx(principal) -> bigint }) ----

export function hiroReader(api = process.env.STACKS_API_URL || 'https://api.hiro.so') {
  async function get(path, opt) {
    for (let i = 0; ; i++) {
      const r = await fetch(`${api}${path}`, opt);
      if (r.ok) return r.json();
      if ((r.status === 429 || r.status >= 500) && i < 5) { await new Promise((ok) => setTimeout(ok, 2000 * (i + 1))); continue; }
      throw new Error(`HTTP ${r.status} ${path}: ${(await r.text()).slice(0, 200)}`);
    }
  }
  return {
    api,
    async ro(id, fn, args) {
      const [a, n] = split(id);
      const r = await get(`/v2/contracts/call-read/${a}/${n}/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sender: a, arguments: args.map(cvToHex) }) });
      if (!r.okay) throw new Error(`${id}.${fn}: ${r.cause}`);
      return hexToCV(r.result);
    },
    async stx(who) { return BigInt((await get(`/v2/accounts/${who}?proof=0`)).balance); },
  };
}

// The same math off-chain (pool factor 1e8 is constant product:
// dy = mul-down(dx, y) / (x + dx), fixed point 1e8), for the search; the
// chosen size is re-quoted on-chain before it is used.
function quoteLocal(pool, dxUstx) {
  const dx0 = dxUstx * 100n;
  const dx = dx0 - (dx0 * pool.feeRateX + ONE_8 - 1n) / ONE_8;
  if (dx < pool.threshold) return null;
  const dy = (((dx * pool.y) / ONE_8) * ONE_8) / (pool.x + dx);
  if (dx >= (pool.x * pool.maxIn) / ONE_8 || dy >= (pool.y * pool.maxOut) / ONE_8) return null;
  return dy / 100n;
}

async function quoteMia(reader, pool, dxUstx) {
  // swap-x-for-y: fee = mul-up(dx, fee-rate-x), dy = get-y-given-x(dx - fee); 8-decimal units
  const dx = dxUstx * 100n;
  const fee = (dx * pool.feeRateX + ONE_8 - 1n) / ONE_8;
  const r = j(await reader.ro(ALEX_POOL, 'get-helper', [Cl.principal(WSTX), Cl.principal(WMIA), Cl.uint(FACTOR), Cl.uint(dx - fee)]));
  return r.success ? u(r.value) / 100n : null; // micro-MIA, or null above the pool's max-in/out ratio
}

export async function readState(reader, bot, cfg = DEFAULTS) {
  const info = j(await reader.ro(cfg.book, 'get-info', [])).value;
  const book = j(await reader.ro(cfg.book, 'get-offer-book', [])).value
    .map((o) => ({ owner: o.value.owner.value, amount: u(o.value.amount), ustx: u(o.value.ustx) }));
  const vaultCfg = j(await reader.ro(cfg.vault, 'get-config', [])).value;
  const poolJ = j(await reader.ro(ALEX_POOL, 'get-pool-details', [Cl.principal(WSTX), Cl.principal(WMIA), Cl.uint(FACTOR)]));
  if (!poolJ.success) throw new Error('ALEX STX/MIA pool not found');
  const p = poolJ.value.value;
  return {
    paused: info.paused.value, minDeposit: u(info['min-deposit']), par: u(info['par-scaled']),
    bookUstx: u(info['budget-ustx']), book,
    // v2 offer age: a fresh offer cannot fill in the round that places it
    v2: info['offer-age'] !== undefined,
    offerAge: info['offer-age'] ? u(info['offer-age']) : 0n,
    vaultUstx: await reader.stx(cfg.vault), pythFeeBudget: u(vaultCfg['pyth-fee-budget']),
    pool: { x: u(p['balance-x']), y: u(p['balance-y']), feeRateX: u(p['fee-rate-x']), threshold: u(p['threshold-x']),
      maxIn: u(p['max-in-ratio']), maxOut: u(p['max-out-ratio']) },
    botUstx: await reader.stx(bot),
    // ALEX refuses blocklisted senders (ERR-BLOCKLISTED u2002)
    blocklisted: j(await reader.ro(`${ALEX}.amm-registry-v2-01`, 'is-blocklisted-or-default', [Cl.principal(bot)])).value,
    myOffer: book.find((o) => o.owner === bot) || null,
  };
}

// ---- planning ----

export async function plan(reader, bot, cfg = DEFAULTS, cancel = false) {
  const s = await readState(reader, bot, cfg);
  const parUstx = (amount) => (amount * s.par) / PAR_SCALE;
  const ask = (amount) => (parUstx(amount) * (10000n - cfg.askBelowParBps)) / 10000n;
  const fuel = s.vaultUstx > s.pythFeeBudget ? s.vaultUstx - s.pythFeeBudget : 0n;
  const budget = s.bookUstx + fuel;
  // the STX the book can spend now; below `dust` it cannot pay a minimum-size offer in full
  const out = { state: s, calls: [], notes: [], budget, dust: ask(s.minDeposit) };
  // placing: on a v2 book the new offer is too young to fill, so only fuel
  const crossCalls = (placing = false) => [
    ...(fuel > 0n ? [{ label: 'fuel-fair-book', contract: cfg.vault, fn: 'fuel-fair-book', args: [], ...noOutflow(bot) }] : []),
    ...(placing && s.v2 ? [] : [{ label: 'cross-book', contract: cfg.book, fn: 'cross-book', args: [], ...noOutflow(bot) }]),
  ];

  if (s.paused || s.par === 0n) { out.notes.push('book paused or par not set: nothing to do'); return out; }
  if (cancel) {
    if (!s.myOffer) out.notes.push('no offer to cancel');
    else out.calls.push({ label: 'cancel-offer', contract: cfg.book, fn: 'cancel-offer', args: [], ...noOutflow(bot) });
    return out;
  }
  if (s.blocklisted) { out.notes.push('this address is on the ALEX blocklist: it cannot swap'); return out; }
  if (s.myOffer) {
    out.notes.push(`resting offer: ${fmt(s.myOffer.amount)} MIA for ${fmt(s.myOffer.ustx)} STX`);
    // par moved below our ask: cross-book would skip it forever, so take the MIA back
    if (s.myOffer.ustx * PAR_SCALE > s.myOffer.amount * s.par) {
      out.notes.push('the offer is above the current par: cancel it');
      out.calls.push({ label: 'cancel-offer', contract: cfg.book, fn: 'cancel-offer', args: [], ...noOutflow(bot) });
    } else if (budget >= ONE_STX) out.calls.push(...crossCalls()); // one offer per address: cross again
    return out;
  }

  const cap = min(cfg.budgetUstx, s.botUstx > 5n * cfg.feeUstx ? s.botUstx - 5n * cfg.feeUstx : 0n);
  const floorOf = (dy) => (dy * (10000n - cfg.slippageBps)) / 10000n;
  const payable = s.book.filter((o) => o.ustx * PAR_SCALE <= o.amount * s.par); // cross-book skips the rest

  // Best size when asking `bps` under par: the book pays every offer priced at
  // or below ours first, so room = budget - their asks. Within room and the cap,
  // maximise payout - STX spent (local quotes).
  function sizeAt(bps) {
    const askOf = (amount) => (((amount * s.par) / PAR_SCALE) * (10000n - bps)) / 10000n;
    const ahead = payable.filter((o) => o.ustx * PAR_SCALE * 10000n <= o.amount * s.par * (10000n - bps)).reduce((x, o) => x + o.ustx, 0n);
    const room = budget > ahead ? budget - ahead : 0n;
    const at = (dx) => {
      const dy = dx > 0n ? quoteLocal(s.pool, dx) : 0n;
      if (dy === null) return { dx, ok: false, gain: -1n << 200n };
      const amount = floorOf(dy), pay = askOf(amount);
      return { dx, dy, amount, pay, ok: pay <= room && amount <= MAX_PER_OFFER, gain: pay - dx };
    };
    // the largest dx whose offer the book can pay in full (pay grows with dx)
    let lo = 0n, hi = cap;
    if (at(hi).ok) lo = hi;
    for (let i = 0; i < 60 && hi - lo > 1000n; i++) { const mid = (lo + hi) / 2n; if (at(mid).ok) lo = mid; else hi = mid; }
    // then the profit peak below it (gain is concave in dx): golden-section search
    let a = 0n, b = lo;
    for (let i = 0; i < 80 && b - a > 1000n; i++) {
      const m1 = a + (b - a) * 382n / 1000n, m2 = a + (b - a) * 618n / 1000n;
      if (at(m1).gain < at(m2).gain) a = m1; else b = m2;
    }
    const best = at(b);
    return { ...best, bps, ahead, room, askOf };
  }

  // Price levels: the minimum undercut, then just under each payable offer
  // (strictly cheaper, so it moves behind us), up to MAX_UNDERCUT_BPS.
  const levels = new Set([cfg.askBelowParBps]);
  for (const o of payable) {
    const num = o.ustx * PAR_SCALE * 10000n, den = o.amount * s.par, q = num / den;
    const bps = 10000n - q + (q * den === num ? 1n : 0n);
    if (bps > cfg.askBelowParBps && bps <= cfg.maxUndercutBps) levels.add(bps);
  }
  let best = null;
  for (const bps of levels) { const c = sizeAt(bps); if (c.ok && c.dx > 0n && (!best || c.gain > best.gain)) best = c; }
  const atMin = sizeAt(cfg.askBelowParBps);
  out.notes.push(`book ${fmt(s.bookUstx)} STX + vault ${fmt(fuel)} STX; at ${cfg.askBelowParBps} bps under par: ahead ${fmt(atMin.ahead)}, room ${fmt(atMin.room)} STX`);
  if (!best) { out.notes.push('nothing fits on the book now'); return out; }
  if (best.bps !== cfg.askBelowParBps)
    out.notes.push(`undercut ${best.bps} bps under par: jumps ${fmt(atMin.ahead - best.ahead)} STX of offers, room ${fmt(best.room)} STX`);

  // re-quote on-chain; a smaller result than the model shrinks the offer
  const dyChain = await quoteMia(reader, s.pool, best.dx);
  if (dyChain === null) { out.notes.push('the pool refused the quote'); return out; }
  if (dyChain < best.dy) {
    const amount = floorOf(dyChain), pay = best.askOf(amount);
    best = { ...best, dy: dyChain, amount, pay, gain: pay - best.dx };
  }
  out.best = best;
  if (best.amount < s.minDeposit) { out.notes.push(`size ${fmt(best.amount)} MIA is under the book minimum ${fmt(s.minDeposit)}`); return out; }
  // v2: the cross happens in a later round, so count it here too
  const fees = BigInt(2 + crossCalls(true).length + (s.v2 ? 1 : 0)) * cfg.feeUstx;
  if ((best.gain - fees) * 10000n < best.dx * cfg.minProfitBps) {
    out.notes.push(`profit ${fmt(best.gain - fees)} STX on ${fmt(best.dx)} STX is under ${cfg.minProfitBps} bps`); return out;
  }
  out.notes.push(`buy ~${fmt(best.dy)} MIA for ${fmt(best.dx)} STX, offer ${fmt(best.amount)} MIA at ${fmt(best.pay)} STX (${best.bps} bps under par), profit ~${fmt(best.gain - fees)} STX after fees`);

  out.calls.push({
    label: 'alex swap STX->MIA', contract: ALEX_POOL, fn: 'swap-helper',
    args: [Cl.principal(WSTX), Cl.principal(WMIA), Cl.uint(FACTOR), Cl.uint(best.dx * 100n), Cl.some(Cl.uint(best.amount * 100n))],
    mode: PostConditionMode.Deny,
    pcs: [Pc.principal(bot).willSendEq(best.dx).ustx(), Pc.principal(ALEX_VAULT).willSendGte(best.amount).ft(MIA, 'miamicoin')],
  });
  out.calls.push({
    label: 'place-offer', contract: cfg.book, fn: 'place-offer', args: [Cl.uint(best.amount), Cl.uint(best.pay)],
    mode: PostConditionMode.Deny, pcs: [Pc.principal(bot).willSendEq(best.amount).ft(MIA, 'miamicoin'),
      // a full book refunds the evicted worst offer to its owner (Deny aborts without this)
      Pc.principal(cfg.book).willSendLte(s.book.length >= 50 ? s.book[s.book.length - 1].amount : 0n).ft(MIA, 'miamicoin')],
  });
  out.calls.push(...crossCalls(true));
  if (s.v2) out.notes.push(`the offer can fill ${s.offerAge} Bitcoin blocks after it is placed; a later round crosses it`);
  return out;
}

// the bot only receives in fuel / cross / cancel: allow mode, but nothing may leave the bot
function noOutflow(bot) {
  return { mode: PostConditionMode.Allow, pcs: [Pc.principal(bot).willSendEq(0).ustx(), Pc.principal(bot).willSendEq(0).ft(MIA, 'miamicoin')] };
}
const min = (a, b) => (a < b ? a : b);
export const fmt = (micro) => (Number(micro) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 6 });

// ---- running ----

// Rounds until the book (plus the vault's STX for it) holds less than the
// smallest offer it can pay in full. A round that sends transactions waits
// for them to confirm before re-planning (the next plan needs their effect);
// a round with nothing to do waits POLL_SECS. `execute(calls)` sends a
// round and resolves to true when every transaction succeeded; `idle()` waits
// between empty rounds. Three failed rounds in a row stop the bot (each one
// costs fees).
export async function runWhileBookHasStx({ reader, bot, cfg = DEFAULTS, execute, idle, log = console.log, maxRounds = Infinity }) {
  const rounds = [];
  let failed = 0;
  for (let n = 1; n <= maxRounds; n++) {
    const p = await plan(reader, bot, cfg);
    const s = p.state;
    log(`round ${n}: bot ${fmt(s.botUstx)} STX; book ${fmt(s.bookUstx)} + vault ${fmt(p.budget - s.bookUstx)} STX; par ${fmt(s.par * 10n ** 12n / PAR_SCALE)} STX per 1M MIA; ${s.book.length} offers`);
    for (const note of p.notes) log(`  ${note}`);
    if (s.paused || s.par === 0n) return { rounds, stop: 'paused' };
    if (s.blocklisted) return { rounds, stop: 'blocklisted' };
    if (p.budget < p.dust && !p.calls.length) {
      log(`  book has ${fmt(p.budget)} STX, under ${fmt(p.dust)} STX (the par value of one minimum offer): done`);
      return { rounds, stop: 'empty' };
    }
    if (!p.calls.length) { await idle(); continue; }
    rounds.push(p);
    if (await execute(p.calls, p)) failed = 0;
    else if (++failed >= 3) { log('  three failed rounds in a row: stopping'); return { rounds, stop: 'failing' }; }
  }
  return { rounds, stop: 'max-rounds' };
}

async function send(calls, key, cfg, api) {
  const bot = getAddressFromPrivateKey(key, 'mainnet');
  let nonce = await fetchNonce({ address: bot, network: 'mainnet' });
  const txids = [];
  let ok = true;
  for (const c of calls) {
    const [contractAddress, contractName] = split(c.contract);
    const tx = await makeContractCall({ contractAddress, contractName, functionName: c.fn, functionArgs: c.args, senderKey: key,
      network: 'mainnet', nonce, fee: cfg.feeUstx, postConditionMode: c.mode, postConditions: c.pcs });
    const r = await broadcastTransaction({ transaction: tx, network: 'mainnet' });
    if (r.error) { console.log(`  ${c.label}: rejected: ${r.error} ${r.reason || ''}`); ok = false; break; }
    console.log(`  sent ${c.label} nonce ${nonce}: ${r.txid}`);
    txids.push([c.label, r.txid]);
    nonce += 1n;
  }
  // wait for every transaction of the round to leave the mempool
  for (const [label, txid] of txids) {
    for (let t = 0; ; t++) {
      const r = await fetch(`${api}/extended/v1/tx/0x${txid.replace(/^0x/, '')}`).then((x) => (x.ok ? x.json() : {})).catch(() => ({}));
      if (r.tx_status && r.tx_status !== 'pending') {
        console.log(`  ${label}: ${r.tx_status} ${r.tx_result?.repr || ''}`);
        ok &&= r.tx_status === 'success';
        break;
      }
      if (t > 360) throw new Error(`${label} ${txid} still pending after an hour`);
      await sleep(10000);
    }
  }
  return ok;
}

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function main(argv) {
  const key = process.env.STACKS_PRIVATE_KEY;
  const bot = key ? getAddressFromPrivateKey(key, 'mainnet') : process.env.BOT_ADDRESS;
  if (!bot) throw new Error('set STACKS_PRIVATE_KEY (or BOT_ADDRESS for a dry run)');
  const reader = hiroReader();
  if (argv.includes('--cancel') || !argv.includes('--broadcast')) {
    // one round, printed; sent only with --broadcast
    const p = await plan(reader, bot, DEFAULTS, argv.includes('--cancel'));
    for (const n of p.notes) console.log(`  ${n}`);
    for (const c of p.calls) console.log(`  -> ${c.contract}.${c.fn}`);
    if (!p.calls.length) return;
    if (!argv.includes('--broadcast')) { console.log('  dry run: add --broadcast to run until the book is out of STX'); return; }
    if (!key) throw new Error('--broadcast needs STACKS_PRIVATE_KEY');
    return send(p.calls, key, DEFAULTS, reader.api);
  }
  if (!key) throw new Error('--broadcast needs STACKS_PRIVATE_KEY');
  const poll = Number(process.env.POLL_SECS || 60) * 1000;
  const r = await runWhileBookHasStx({ reader, bot, execute: (calls) => send(calls, key, DEFAULTS, reader.api), idle: () => sleep(poll) });
  console.log(`stopped (${r.stop}) after ${r.rounds.length} trading rounds`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { await main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
