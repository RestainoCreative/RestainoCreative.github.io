#!/bin/bash
# Builds every page from /content (see scripts/build.mjs). Re-run after editing site.js,
# site.css or content, then commit the regenerated .html files.
set -e
cd "$(dirname "$0")"
node --test scripts/site.test.mjs > /dev/null || { node --test scripts/site.test.mjs; exit 1; }
node scripts/build.mjs
