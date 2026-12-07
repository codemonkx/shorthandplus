#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
node scripts/setup.mjs
read -r -p "Press Enter to close..."

