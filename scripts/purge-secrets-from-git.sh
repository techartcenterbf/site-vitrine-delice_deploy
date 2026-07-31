#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# SECURITY: purge committed secrets from Git history.
#
# Run this once, locally, in the project root (where .git lives) after making
# sure git is installed and on your PATH. It removes .env and db/custom.db from
# the ENTIRE git history, then expires reflogs and runs gc to drop the objects.
#
# ⚠️  This REWRITES history. If the repo has already been pushed to a remote,
#     you must force-push (git push --force --all && git push --force --tags)
#     AND consider any prior secret (the dev password, dev session tokens) as
#     COMPROMISED — rotate them regardless.
#
# Requires: git, and `git filter-repo` (recommended) — install with
#   pip install git-filter-repo
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

if ! command -v git filter-repo >/dev/null 2>&1; then
  echo "❌ git-filter-repo is not installed. Install it: pip install git-filter-repo"
  exit 1
fi

echo "🧹 Removing .env and db/custom.db from full history..."
git filter-repo \
  --invert-paths \
  --path .env \
  --path db/custom.db \
  --path db/custom.db-journal \
  --force

echo "♻️  Expiring reflogs and running gc to drop dangling objects..."
git reflog expire --expire=now --all
git gc --prune=now --aggressive

echo "✅ Done. Verify with:"
echo "    git log --all --full-history -- db/custom.db .env"
echo "    (should print nothing)"
echo ""
echo "🔐 REMINDER: any secrets that were committed (dev admin password, dev"
echo "    session tokens, contact PII) should be considered COMPROMISED."
echo "    Rotate the admin password and invalidate sessions (delete the"
echo "    AdminSession rows in production)."
