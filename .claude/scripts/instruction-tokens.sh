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

caller="$PWD"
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

# Turns a gitignore-style glob into an anchored regex: `**/` any directories, `**` anything, `*` within a segment.
regex() {
  local out
  out=$(printf '%s' "$1" | sed -e 's/[.+^${}()|]/\\&/g' -e 's#\*\*/#\x01#g' -e 's#\*\*#\x02#g' -e 's#\*#[^/]*#g' \
    -e 's#\x01#(.*/)?#g' -e 's#\x02#.*#g')
  printf '^%s$' "$out"
}

matches() { # <rule file> <path>
  local glob globlist
  globlist=$(globs "$1")
  while IFS= read -r glob; do
    [[ $2 =~ $(regex "$glob") ]] && return 0
  done <<<"$globlist"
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

for given in "$@"; do
  case $given in /*) abs=$given ;; *) abs=$caller/$given ;; esac
  target=$(realpath --relative-to="$root" -m -- "$abs")
  if [[ $target == ../* ]]; then
    echo "$given is outside the repo" >&2
    exit 1
  fi
  total=0
  echo
  echo "== editing $target (added to session start) =="
  for rule in .claude/rules/**/*.md; do
    [[ -n "$(globs "$rule")" ]] && matches "$rule" "$target" && report "$rule"
  done
  dir="$(dirname "$target")"
  while :; do
    [[ -f $dir/AGENTS.md ]] && report "$dir/AGENTS.md"
    [[ $dir == . ]] && break
    dir="$(dirname "$dir")"
  done
  printf '%7d  TOTAL added\n' "$total"
done
