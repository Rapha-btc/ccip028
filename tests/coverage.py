"""Summarize Clarity line/function/branch coverage of the production contracts.

Merges every LCOV report the suites wrote to tests/.build/reports (run
`npm test` first). Generated projects only rebind principals, so line numbers
match the production sources. Mocks and fixtures are not counted.
"""
import sys
from pathlib import Path

TESTS = Path(__file__).resolve().parent
sys.path.insert(0, str(TESTS / 'lib'))
from sources import BOOK, PINS, VAULT

ALIASES = {'vault': VAULT}  # tests/.build/vault-unit deploys the vault as `vault`
TARGETS = {Path(p).stem: p for p in PINS}


def merge(paths):
    records = {}
    for path in paths:
        current = None
        for line in path.read_text().splitlines():
            if line.startswith('SF:'):
                stem = Path(line[3:]).stem
                stem = ALIASES.get(stem, stem)
                current = records.setdefault(stem, {'lines': {}, 'functions': {}, 'branches': {}}) if stem in TARGETS else None
            elif current is None:
                continue
            elif line.startswith('FN:'):
                current['functions'].setdefault(line[3:].split(',', 1)[1], 0)
            elif line.startswith('FNDA:'):
                count, key = line[5:].split(',', 1)
                current['functions'][key] = current['functions'].get(key, 0) + int(count)
            elif line.startswith('DA:'):
                key, count, *_ = line[3:].split(',')
                current['lines'][key] = current['lines'].get(key, 0) + int(count)
            elif line.startswith('BRDA:'):
                a, b, c, count = line[5:].split(',')
                key = ','.join([a, b, c])
                current['branches'][key] = current['branches'].get(key, 0) + (0 if count == '-' else int(count))
            elif line == 'end_of_record':
                current = None
    return records


def main():
    reports = sorted((TESTS / '.build/reports').rglob('*.lcov'))
    if not reports:
        raise SystemExit('no coverage reports in tests/.build/reports; run `npm test` first')
    for name, record in sorted(merge(reports).items()):
        parts = []
        for kind, values in record.items():
            hit, total = sum(v > 0 for v in values.values()), len(values)
            parts.append(f'{kind} {hit}/{total}' + (f' ({100 * hit / total:.1f}%)' if total else ''))
        missed = sorted(k for k, v in record['functions'].items() if v == 0)
        print(f'{TARGETS[name]}\n  ' + ', '.join(parts) + (f'\n  functions never called: {", ".join(missed)}' if missed else ''))


if __name__ == '__main__':
    main()
