"""Build tests/.build/vault-unit: the vault against minimal mocks (./mocks).

Only dependency principals are rebound; every production body and guard is
kept. The DAO mock forwards calls through the extension trait, so the vault's
own DAO/extension check runs unchanged.
"""
import re
import sys
from pathlib import Path

TESTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(TESTS / 'lib'))
from sources import VAULT, contract, project, write_project

HERE = Path(__file__).resolve().parent
BINDINGS = {
    'sbtc-token': 'token', 'token-stx-v-1-2': 'token',
    'markets-sbtc-stx-jing-v6-5': 'market',
    'swap-router-sbtc-stx-jing-v6-1': 'router',
    'dia-oracle': 'oracle', 'rfq-sbtc-stx-jing-v2-3': 'oracle',
    'base-dao': 'dao', 'ccd002-treasury-mia-rewards-v3': 'treasury',
    'extension-trait': 'vault-trait',
}


def main():
    source, digest = contract(VAULT)
    for name, target in BINDINGS.items():
        source = re.sub(r"'S[PMT][A-Z0-9]+\." + re.escape(name) + r'(?![a-zA-Z0-9-])', '.' + target, source)
    files = {'vault': source}
    files.update({p.stem: p.read_text() for p in sorted((HERE / 'mocks').glob('*.clar'))})
    write_project(project('vault-unit'), files, {VAULT: digest})


if __name__ == '__main__':
    main()
