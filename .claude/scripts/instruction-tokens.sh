#!/usr/bin/env bash
# Estimate the instruction tokens Claude loads, at session start and per task.
#
#   .claude/scripts/instruction-tokens.sh [<file-being-edited>...]
#
# Session start: CLAUDE.md plus every `.claude/rules/**/*.md` without a `paths:` list.
# Each file given adds the path-scoped rules whose globs match it, and the
# AGENTS.md files on its way up the tree (agents are told to read those in full).
# Tokens are bytes / 4, a rough figure; compare runs, not absolutes.
set -euo pipefail
shopt -s globstar nullglob

root="$(git rev-parse --show-toplevel)"
cd "$root"

tokens() { echo $(($(wc -c <"$1") / 4)); }

# Prints the `paths:` globs of a rule file, one per line (none when unscoped).
globs() {
  awk '
    NR == 1 && $0 != "---" { exit }
    NR > 1 && $0 == "---" { exit }
    /^paths:/ { on = 1; next }
    on && /^[[:space:]]*-/ { sub(/^[[:space:]]*-[[:space:]]*/, ""); gsub(/["\047]/, ""); print; next }
    on { on = 0 }
  ' "$1"
}

matches() { # <rule file> <path>
  local glob
  while IFS= read -r glob; do
    # shellcheck disable=SC2053
    [[ $2 == $glob ]] && return 0
  done < <(globs "$1")
  return 1
}

total=0
report() { printf '%7d  %s\n' "$(tokens "$1")" "$1"; total=$((total + $(tokens "$1"))); }

echo "== session start =="
report CLAUDE.md
for rule in .claude/rules/**/*.md; do
  [[ -z "$(globs "$rule")" ]] && report "$rule"
done
printf '%7d  TOTAL\n' "$total"

for target in "$@"; do
  total=0
  echo
  echo "== editing $target (added to session start) =="
  for rule in .claude/rules/**/*.md; do
    [[ -n "$(globs "$rule")" ]] && matches "$rule" "$target" && report "$rule"
  done
  dir="$(dirname "$target")"
  while [[ $dir != . && $dir != / ]]; do
    [[ -f $dir/AGENTS.md ]] && report "$dir/AGENTS.md"
    dir="$(dirname "$dir")"
  done
  printf '%7d  TOTAL added\n' "$total"
done
