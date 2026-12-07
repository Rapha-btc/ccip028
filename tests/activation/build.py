"""Activation integration fixture: real DAO/direct-execute/treasury policies.

base-dao, ccd001-direct-execute and ccd002-treasury-mia-rewards-v3 are Clarinet
requirements (fetched from mainnet into simnet at their mainnet principals).

Reuses the vault harness's market/token fixtures. Rebinds principals only in
generated files; production proposal, book and vault bytes remain untouched.
"""
from pathlib import Path
import hashlib
import json
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = HERE / '.build'
subprocess.run([sys.executable, str(ROOT / 'tests/vault/build-mw4761.py'), '--output', str(OUT)], check=True)

def write(name, source):
    (OUT / 'contracts' / (name + '.clar')).write_text(source)

DAO = 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH'
# Deployed DAO contracts, loaded by simnet from mainnet (with their own
# dependencies) instead of local copies.
REQUIREMENTS = [
    f'{DAO}.base-dao',
    f'{DAO}.ccd001-direct-execute',
    f'{DAO}.ccd002-treasury-mia-rewards-v3',
]
# The vault fixture binds the DAO and rewards treasury to local stand-ins;
# point book and vault at the real (requirement) contracts instead.
to_mainnet = {
    '.mock-base-dao': f"'{DAO}.base-dao",
    '.mock-treasury': f"'{DAO}.ccd002-treasury-mia-rewards-v3",
    '(impl-trait .extension-trait.extension-trait)': f"(impl-trait '{DAO}.extension-trait.extension-trait)",
}
seen = set()
for name in ['ccd015-redemption-book-mia-stx', 'ccd016-swap-vault-mia-v2']:
    path = OUT / 'contracts' / (name + '.clar')
    source = path.read_text()
    for old, new_ in to_mainnet.items():
        if old in source:
            seen.add(old)
        source = source.replace(old, new_)
    path.write_text(source)
assert seen == set(to_mainnet), set(to_mainnet) - seen
for stale in ['mock-base-dao', 'mock-treasury', 'extension-trait']:
    (OUT / 'contracts' / (stale + '.clar')).unlink()

hashes = json.loads((OUT / 'source-hashes.json').read_text())
name = 'ccip028-activate-mia-fair-redemption'
original = (ROOT / 'contracts/proposals' / (name + '.clar')).read_text()
hashes[name] = hashlib.sha256(original.encode()).hexdigest()
# Only sBTC is a local stand-in (mintable); DAO, treasury and traits stay mainnet.
write(name, original.replace("'SM3VDXK3WZZSA84XXFKAFAF15NNZX32CTSG82JFQ4.sbtc-token", '.mock-ft'))

# Addresses are obtained by the test from simnet; configure signers through
# an executive-only construct proposal with fixed fixture addresses passed in.
write('bootstrap', '''
(impl-trait 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.proposal-trait.proposal-trait)
(define-data-var approvers (list 5 principal) (list))
(define-constant OWNER tx-sender)
(define-public (configure (who (list 5 principal)))
 (begin (asserts! (is-eq tx-sender OWNER) (err u1))
 (asserts! (is-eq (len who) u5) (err u2)) (ok (var-set approvers who))))
(define-private (enable (who principal))
 (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute set-approver who true))
(define-public (execute (sender principal))
 (begin
  (asserts! (is-eq contract-caller 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao) (err u1))
  (try! (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao set-extension 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute true))
  (map enable (var-get approvers))
  (try! (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute set-signals-required u3))
  (try! (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd001-direct-execute set-sunset-block (+ block-height u1000)))
  (ok true)))
''')
write('forwarder', '''
(define-public (run (sender principal))
 (contract-call? .ccip028-activate-mia-fair-redemption execute sender))
''')
# Strict MIA ledger: unlike the fuzz fixture, this suite explicitly mints
# sellers' balances and never creates MIA during a transfer.
mia = (ROOT / 'tests/vault/fixtures/mock-mia.clar').read_text()
start = mia.index('    (if (< (ft-get-balance miamicoin sender) amount)')
end = mia.index('    (ft-transfer?', start)
mia = mia[:start] + mia[end:]
mia += '\n(define-public (mint (amount uint) (who principal)) (ft-mint? miamicoin amount who))\n'
write('mock-mia', mia)

legacy = {'bootstrap'}
manifest = '[project]\nname = "ccip028-activation"\ntelemetry = false\ncache_dir = "./.cache"\n'
for contract_id in REQUIREMENTS:
    manifest += f'[[project.requirements]]\ncontract_id = "{contract_id}"\n'
manifest += '[repl.analysis]\npasses = []\n'
for path in sorted((OUT / 'contracts').glob('*.clar')):
    name = path.stem
    version = 2 if name in legacy else 6
    manifest += f'\n[contracts.{name}]\npath = "contracts/{path.name}"\nclarity_version = {version}\nepoch = "latest"\n'
(OUT / 'Clarinet.toml').write_text(manifest)
(OUT / 'source-hashes.json').write_text(json.dumps(hashes, indent=2) + '\n')
print('Built activation fixture:', OUT)
