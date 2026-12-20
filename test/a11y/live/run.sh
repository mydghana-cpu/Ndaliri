#!/bin/bash
# Real-server browser checks. Needs PostgreSQL running locally (user nd, password nd, superuser) and Playwright for Python.
# From the project folder: bash test/a11y/live/run.sh
cd "$(dirname "$0")/../../.." && ROOT=$PWD
su postgres -c "psql -q -c 'drop database if exists ndlive' -c 'create database ndlive owner nd'" >/dev/null 2>&1
pkill -f "node server.js" 2>/dev/null; sleep 1
DATABASE_URL=postgres://nd:nd@localhost/ndlive PORT=4300 SESSION_SECRET=x_test_secret_long_enough_123 ADMIN_KEY=adminkey-for-testing setsid nohup node server.js >/tmp/srv.log 2>&1 </dev/null &
sleep 5; curl -s localhost:4300/healthz >/dev/null || { echo "server did not start"; exit 1; }
cd test/a11y/live && python3 scan_live.py; R=$?; pkill -f "node server.js"; exit $R
