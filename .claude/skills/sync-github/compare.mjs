import { links, projects } from "../../../lib/content.ts";

const skipped = {
  Smart_Phone: "shown on the site without a link, on purpose",
  Rental_Agemcy_System: "shown on the site without a link, on purpose",
  "Claude-Code-Tutorial": "someone else's course material",
  "Abhiram-Nagabothu": "GitHub profile page",
  "ABHIRAM-NAGABOTHU-WEBSITE": "this website",
  Vigilnow: "only a README, the work is listed under jobs",
};

const user = links.github.split("/").pop();
const response = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`);
if (!response.ok) {
  console.error(`GitHub returned ${response.status}. Without a login it allows 60 requests an hour.`);
  process.exit(1);
}
const repos = await response.json();
const listed = new Set(projects.flatMap((p) => p.repo ?? []));
const names = new Set(repos.map((r) => r.name));

const fresh = repos.filter((r) => !listed.has(r.name) && !(r.name in skipped) && !r.fork);
const broken = [...listed].filter((name) => !names.has(name));

console.log(`${repos.length} public repos, ${listed.size} linked on the site.`);
for (const r of fresh) console.log(`New: ${r.name} (${r.language ?? "no language"}, pushed ${r.pushed_at.slice(0, 10)}) ${r.description ?? ""}`);
for (const name of broken) console.log(`Linked on the site but not public on GitHub: ${name}`);
if (!fresh.length && !broken.length) console.log("The site is up to date.");
for (const r of repos.filter((r) => r.name in skipped)) console.log(`Skipped: ${r.name}, ${skipped[r.name]}`);
