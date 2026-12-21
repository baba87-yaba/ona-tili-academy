#!/usr/bin/env bash
set -euo pipefail
npm run audit:content
npm run build
npm test
npm run e2e
# Build a Pages commit without adding dist to main or changing the working tree.
root=$(git rev-parse --show-toplevel)
cd "$root"
touch dist/.nojekyll
parent=()
if git ls-remote --exit-code origin refs/heads/gh-pages >/dev/null; then
  git fetch origin refs/heads/gh-pages
  parent=(-p "$(git rev-parse FETCH_HEAD)")
fi
index_path=$(mktemp -d "$root/node_modules/pages-index-XXXXXXXX")
export GIT_INDEX_FILE="$index_path/index"
export GIT_DIR="$root/.git"
export GIT_WORK_TREE="$root/dist"
cd "$root/dist"
git add --all -- .
tree=$(git write-tree)
commit=$(git commit-tree "$tree" "${parent[@]}" -m "OnaTili Academy $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"
