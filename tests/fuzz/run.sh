#!/usr/bin/env bash
# Rendezvous fuzzing of the book or the vault.
#   tests/fuzz/run.sh <book|vault> <invariant|test> [seed=20261105] [runs=1000]
# Builds tests/.build/fuzz-<target>, runs rv, writes the full log and a summary
# (status, counts, source hashes) to tests/.build/reports/fuzz/. Fails on a
# falsified invariant/property or any logged runtime error.
#
# The published @stacks/rendezvous (1.1.0, clarinet-sdk 3.x) cannot load Epoch
# 4.1, so the fuzz projects build as Clarity 6 / Epoch 4.0 by default. With a
# Rendezvous on clarinet-sdk >= 4.2 (stx-labs/rendezvous#335), fuzz the
# Clarity 7 build:
#   RV="node /path/to/rendezvous/dist/app.js" FUZZ_CLARITY=7 tests/fuzz/run.sh ...
set -euo pipefail
cd "$(dirname "$0")/../.."
target="$1"; mode="$2"; seed="${3:-20261105}"; runs="${4:-1000}"
case "$target" in
  book) contract=ccd015-redemption-book-mia-stx ;;
  vault) contract=ccd016-swap-vault-mia-v2 ;;
  *) echo "unknown target: $target" >&2; exit 2 ;;
esac
if [ "${FUZZ_CLARITY:-6}" = 7 ]; then export CLARITY_VERSION=7 CLARITY_EPOCH=4.1
else export CLARITY_VERSION=6 CLARITY_EPOCH=latest; fi
python3 "tests/fuzz/$target/build.py"
project="tests/.build/fuzz-$target"
reports="tests/.build/reports/fuzz"; mkdir -p "$reports"
name="$target-$mode-$seed"
dial=()
if [ "$target" = vault ] && [ "$mode" = invariant ]; then
  dial=(--dial=tests/fuzz/stats-dialer.cjs); export RV_STATS="$reports/$name.stats.json"
fi
set +e
${RV:-npx rv} "$project" "$contract" "$mode" --runs="$runs" --seed="$seed" "${dial[@]}" > "$reports/$name.log" 2>&1
set -e
python3 tests/fuzz/summarize.py "$reports/$name.log" "$project/source-hashes.json" "$reports/$name"
