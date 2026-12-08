import {afterEach} from 'vitest';
import {appendFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {basename} from 'node:path';
import type {Simnet} from '@stacks/clarinet-sdk';
let active: Simnet | undefined;
// files this run already wrote: the first write replaces a report left by an
// earlier run (stale line numbers once the source changes), later ones append
const written = new Set<string>();
export function track(sim: Simnet) { active = sim; }
// Reporting only: every test still arranges its own fresh simnet explicitly.
afterEach((context) => {
 if (!active) return;
 const report = active.collectReport(false, '');
 mkdirSync('tests/.build/reports/vault-unit', {recursive:true});
 const out = `tests/.build/reports/vault-unit/${basename(context.task.file.filepath)}.lcov`;
 if (written.has(out)) appendFileSync(out, report.coverage);
 else { writeFileSync(out, report.coverage); written.add(out); }
 active = undefined;
});
