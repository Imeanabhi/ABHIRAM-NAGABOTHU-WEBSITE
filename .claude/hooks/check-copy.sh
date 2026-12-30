#!/bin/bash
# PostToolUse: reports em dashes and phone numbers in the site's source files.

file=$(jq -r '.tool_input.file_path // empty')

case "$file" in
  "$CLAUDE_PROJECT_DIR"/app/*.tsx | "$CLAUDE_PROJECT_DIR"/components/*.tsx | "$CLAUDE_PROJECT_DIR"/lib/*.ts) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0

problems=""
if found=$(grep -nE '—|–' "$file"); then
  problems+="Site copy uses no em or en dashes. Rewrite the sentence, or use a hyphen in date ranges:"$'\n'"$found"$'\n'
fi
if found=$(grep -nE '(^|[^0-9A-Za-z])(\+91[ -]?)?[6-9][0-9]{4}[ -]?[0-9]{5}([^0-9A-Za-z]|$)' "$file"); then
  problems+="This looks like a phone number. Abhi's number must not appear on the page:"$'\n'"$found"$'\n'
fi

if [ -n "$problems" ]; then
  echo "$problems" >&2
  exit 2
fi
