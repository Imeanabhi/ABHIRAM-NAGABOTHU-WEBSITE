---
name: update-content
description: Adds or changes what the site says about Abhi, such as a new job, project, research, skill, résumé or LinkedIn posts. Use when he shares new information or asks to update the site's content.
---

# Update the content

1. Get the facts from Abhi, the résumé or a repo. If a date, number or outcome is missing, ask or leave it out. Never estimate one.
2. Edit `lib/content.ts`. A few section texts are in `app/page.tsx`.
   - **Jobs:** newest first. The first entry fills the large "current job" panel, so when he changes jobs, give the old one an end date.
   - **Projects:** the first two get large tiles, so put the strongest first. `tone` and `art` pick its colours and drawing, so add a new drawing to `components/Artwork.tsx`. `repo` is the exact GitHub repo name. Before linking a repo, check it for secrets, and leave `repo` out if you find any.
   - **Résumé:** replace `public/Abhiram-Nagabothu-Resume.pdf`, keeping the filename. Remove the phone number from the public copy first, as real redaction and not a box drawn over it. Then compare it with the whole site.
3. Write in first person and plain words. Say what was built and what changed because of it. Avoid résumé verbs such as "spearheaded" and "leveraged", and don't use em dashes.
4. Run `npm run lint`, `npm run typecheck` and `npm test`, then have the `fact-checker` agent compare the result with the résumé.

## LinkedIn posts

There is no posts section yet, and LinkedIn blocks automated reading, so don't try to scrape it. Work from text Abhi pastes or his LinkedIn data export. Quote his posts exactly, link each to its original, and show three to five of the best instead of all of them. Leave out other people's comments and names unless he asks for them.
