#!/bin/sh
# Bump the cache-busting version (?v=…) on every page and in version.json, so browsers load the new files
# and open pages show the "✨ A new update is ready" button (shared/update.js).
# Usage, from the repo root:  sh tools/bump-version.sh        (uses today's date: YYYYMMDD-1, -2, …)
set -e
today=$(date +%Y%m%d)
cur=$(sed -n 's/.*"v": *"\([0-9-]*\)".*/\1/p' version.json 2>/dev/null)
case "$cur" in "$today"-*) n=$(( ${cur#*-} + 1 ));; *) n=1;; esac
new="$today-$n"
git ls-files '*.html' | xargs sed -i -E "s/\?v=[0-9]{8}-[0-9]+/?v=$new/g"
printf '{ "v": "%s" }\n' "$new" > version.json
echo "Version $new"
