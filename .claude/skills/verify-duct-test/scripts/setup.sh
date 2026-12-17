#!/usr/bin/env bash
# 把 playwright-core 裝到 ~/.cache/verify-duct-test，不動 repo 的 package.json。用本機的 Chrome。
set -euo pipefail
dir="${VERIFY_TOOLS:-$HOME/.cache/verify-duct-test}"
[ -d "$dir/node_modules/playwright-core" ] || npm install --silent --prefix "$dir" playwright-core
echo "ok: $dir"
