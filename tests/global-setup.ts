// Vitest global setup: (re)build the generated Clarinet projects the suites load.
import { execFileSync } from 'node:child_process';

export default function setup() {
  execFileSync('python3', ['tests/build.py', 'harness', 'activation', 'vault-unit'], { stdio: 'inherit' });
}
