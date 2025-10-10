#!/usr/bin/env bash
set -euo pipefail

# Ensure database file exists and run migrations if possible
if command -v bundle >/dev/null 2>&1; then
  if bundle exec rake -T >/dev/null 2>&1; then
    bundle exec rake db:create || true
    bundle exec rake db:migrate || true
  fi
fi

exec "$@"
