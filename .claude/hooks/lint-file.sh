#!/bin/bash
# PostToolUse: lints the file Claude just changed and reports problems back to it.

file=$(jq -r '.tool_input.file_path // empty')

case "$file" in
  "$CLAUDE_PROJECT_DIR"/*.ts | "$CLAUDE_PROJECT_DIR"/*.tsx | "$CLAUDE_PROJECT_DIR"/*.mjs) ;;
  *) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR" || exit 0
[ -f "$file" ] && [ -x node_modules/.bin/eslint ] || exit 0

if ! output=$(node_modules/.bin/eslint "$file" 2>&1); then
  echo "$output" >&2
  exit 2
fi
