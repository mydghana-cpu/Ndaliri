#!/bin/bash
# Boots the site with pretend services and a few seeded members, runs check.py in a real browser, stops the site.
# Needs: TEST_DATABASE_URL (a database that can be wiped), `pip install playwright && playwright install chromium`, `npm i --no-save axe-core`.
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."
cd "$ROOT"; node "$HERE/harness.js" > /tmp/a11y-harness.log 2>&1 & HP=$!
for i in $(seq 1 60); do grep -q READY /tmp/a11y-harness.log && break; sleep 0.5; done
python3 "$HERE/check.py"; RC=$?
kill $HP 2>/dev/null; wait $HP 2>/dev/null; exit $RC
