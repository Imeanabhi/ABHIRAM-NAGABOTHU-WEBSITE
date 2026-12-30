---
name: check-site
description: Opens the running site in headless Chrome, tests the demos and layout, and takes desktop and mobile screenshots. Use after changing the interface, before deploying, or when asked to check how the site looks.
---

# Check the site

1. The site must be running. If http://localhost:3000 doesn't respond, start `npm run dev` in the background. For another address, set `SITE_URL`.
2. Run `node .claude/skills/check-site/check.mjs`. It takes under a minute, needs Google Chrome, and exits with an error if a check fails. For Chrome in an unusual place, set `CHROME_PATH`.
3. The script covers console errors, sideways overflow from 320 to 1440px, broken page links, the résumé download, and the hero shape, chess, tokenizer, quantum and filter controls.
4. It can't judge appearance. Open the screenshots it lists and look for clipped text, collisions, empty areas and poor contrast.
5. Report what failed and what you saw. If something looks missing in one screenshot, confirm it before calling it a bug, because a capture can land mid-animation.

When you add an interactive feature, add a check for it to `check.mjs`.
