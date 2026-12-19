#!/usr/bin/env bash
# PostToolUse hook: after Claude edits a JS/TS file, run `eslint --fix` on it.
# This applies the project's real Prettier rules (configured inline in
# eslint.config.mjs). Anything ESLint can't auto-fix goes back to Claude
# through stderr with exit code 2, so it can fix the problem itself.

set -u

input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)

[ -z "$file" ] && exit 0
[ -f "$file" ] || exit 0

case "$file" in
  *.ts | *.tsx | *.js | *.jsx | *.mjs) ;;
  *) exit 0 ;;
esac

case "$file" in
  */node_modules/* | */.next/*) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

if ! out=$(npx --no-install eslint --fix "$file" 2>&1); then
  echo "ESLint still reports problems in $file after --fix:" >&2
  echo "$out" >&2
  exit 2
fi

exit 0
