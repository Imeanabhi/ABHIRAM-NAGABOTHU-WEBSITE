---
name: sync-github
description: Compares Abhi's public GitHub repos with the projects on the site and finds new, renamed or missing ones. Use when asked to sync projects or check whether the site is up to date with GitHub.
---

# Sync with GitHub

1. Run `node .claude/skills/sync-github/compare.mjs`. It reads public data only and needs no login.
2. For each new repo, read its README and main source files before describing it. Repo names and descriptions can mislead.
3. Suggest which ones deserve a place and let Abhi choose. Skip forks, course material written by someone else and empty repos.
4. Add the chosen ones by following the `update-content` skill, including its check of the repo before linking.

Repos left out on purpose are in `skipped` at the top of `compare.mjs`, each with a reason. Add to it when Abhi decides against one.
