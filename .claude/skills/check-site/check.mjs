// Drives headless Chrome over its debugging protocol, so no browser package is needed.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.env.SITE_URL ?? "http://localhost:3000";
const chromePath = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

if (!(await fetch(url).then((r) => r.ok, () => false))) {
  console.error(`${url} isn't responding. Start the site first.`);
  process.exit(1);
}

const shots = mkdtempSync(join(tmpdir(), "site-shots-"));
const profile = mkdtempSync(join(tmpdir(), "site-chrome-"));
const chrome = spawn(
  chromePath,
  ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "about:blank"],
  { stdio: "ignore" },
);
const closed = new Promise((resolve) => chrome.once("close", resolve));
chrome.on("error", (error) => {
  console.error(`Couldn't start Chrome: ${error.message}`);
  process.exit(1);
});
const deadline = setTimeout(() => {
  console.error("Timed out after 80 seconds.");
  chrome.kill();
  process.exit(1);
}, 80_000);

async function openPage(name, width, height, scheme, reduceMotion = false) {
  const tab = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  const pending = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) return pending.get(message.id)(message.result);
    const { method, params } = message;
    if (method === "Runtime.exceptionThrown") failures.push(`${name}: ${params.exceptionDetails.exception?.description}`);
    if (method === "Runtime.consoleAPICalled" && params.type === "error")
      failures.push(`${name}: console error: ${params.args.map((a) => a.value ?? a.description).join(" ")}`);
    if (method === "Log.entryAdded" && params.entry.level === "error") failures.push(`${name}: ${params.entry.text}`);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      pending.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const reply = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (reply?.exceptionDetails) failures.push(`${name}: couldn't run a check: ${expression.slice(0, 80)}`);
    return reply?.result?.value;
  };

  for (const domain of ["Runtime", "Log", "Page"]) await send(`${domain}.enable`);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: scheme },
      { name: "prefers-reduced-motion", value: reduceMotion ? "reduce" : "no-preference" },
    ],
  });
  await send("Page.navigate", { url });
  await sleep(4000);
  const extra = await run("document.documentElement.scrollWidth - innerWidth");
  expect(extra === 0, `${name}: page is ${extra}px wider than the ${width}px screen`);

  // Fixed elements don't widen the page, so measure the menu separately.
  const menu = await run(`(() => { const b = document.querySelector("header nav").getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; })()`);
  expect(menu, `${name}: the menu doesn't fit a ${width}px screen`);

  const capture = async () => {
    const total = await run("document.documentElement.scrollHeight");
    for (let top = 0, i = 0; top < total; top += height - 80, i++) {
      await run(`scrollTo({ top: ${top}, behavior: "instant" })`);
      await sleep(300);
      const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
      writeFileSync(join(shots, `${name}-${String(i).padStart(2, "0")}.jpg`), Buffer.from(data, "base64"));
    }
  };
  return { run, capture };
}

async function pauseAndMenu() {
  const { run } = await openPage("small-phone", 320, 640, "light");
  const press = (label) => run(`[...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "${label}").click()`);
  await press("Pause motion");
  await sleep(200);
  const state = await run(`getComputedStyle(document.querySelector(".marquee")).animationPlayState + getComputedStyle(document.querySelector(".flow")).animationPlayState`);
  expect(state === "pausedpaused", `motion: still running after Pause motion (${state})`);
  await press("Menu");
  await sleep(200);
  const links = await run(`[...document.querySelectorAll("#phone-menu a")].filter((a) => a.offsetParent).length`);
  expect(links === 6, `menu: ${links} links visible on a phone, expected 6`);
}

const layout = async (...args) => (await openPage(...args)).capture();

async function demos() {
  const { run } = await openPage("demos", 1280, 800, "light", true);
  const click = (selector) => run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const fill = (element, value) =>
    run(`(() => {
      const el = ${element};
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event("input", { bubbles: true }));
    })()`);
  const slider = (label) => `[...document.querySelectorAll("label")].find((l) => l.textContent.startsWith("${label}")).querySelector("input")`;

  const covered = await run(`[...document.querySelectorAll("#top > section:first-child :is(a, button)")].filter((el) => {
    if (!el.offsetParent) return false;
    const b = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
  }).map((el) => el.textContent.trim()).join(", ")`);
  expect(covered === "", `hero: something covers these, so clicks don't reach them: ${covered}`);

  await run(`[...document.querySelectorAll("#top button")].find((b) => b.textContent === "Chess").click()`);
  await sleep(150);
  expect(
    await run(`[...document.querySelectorAll("#top button")].find((b) => b.textContent === "Chess").ariaPressed === "true"`),
    "hero: choosing the chess shape did nothing",
  );

  await click('[aria-label^="e2,"]');
  await sleep(150);
  expect((await run(`document.querySelectorAll('[aria-label$="legal move"]').length`)) === 2, "chess: e2 should have two legal moves");
  await click('[aria-label^="e4,"]');
  await sleep(2500);
  const turn = await run(`document.querySelector("[role=status]").textContent`);
  expect(/^Black's .+ Your move\.$/.test(turn), `chess: black didn't reply, status is "${turn}"`);

  const stops = await run(`document.querySelectorAll('#play [role=group] button[tabindex="0"]').length`);
  expect(stops === 1, `chess: the board has ${stops} tab stops, expected 1`);
  const reached = await run(`(() => {
    const board = document.querySelector("#play [role=group]");
    board.querySelector('[tabindex="0"]').focus();
    board.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    return document.activeElement.ariaLabel;
  })()`);
  expect(reached?.startsWith("a"), `chess: Home went to "${reached}"`);

  await fill(slider("Your text"), "x".repeat(160));
  await sleep(150);
  const burst = await run(`[...document.querySelectorAll("#play li")].some((li) => li.getBoundingClientRect().right > innerWidth)`);
  expect(!burst, "tokens: a long word runs off the screen");
  await fill(slider("Your text"), "I like very small models");
  await sleep(150);
  const example = await run(`document.querySelector("#play p[class*=max-w] .text-accent")?.textContent`);
  expect(example === "models", `tokens: predicted word is "${example}", expected "models"`);

  const steady = () => run(`document.querySelector("#play p .display").textContent`);
  const before = await steady();
  await fill(slider("Starting energy"), "0.1");
  await sleep(150);
  expect((await steady()) === before, "quantum: the start changed the steady state");
  await fill(slider("Gain"), "0.9");
  await sleep(150);
  expect((await steady()) !== before, "quantum: gain didn't change the steady state");

  const count = () => run(`document.querySelectorAll("#projects li").length`);
  const all = await count();
  await run(`[...document.querySelectorAll("#projects button")].find((b) => b.textContent === "AI").click()`);
  await sleep(300);
  const filtered = await count();
  expect(filtered > 0 && filtered < all, `projects: the AI filter shows ${filtered} of ${all}`);

  const broken = await run(`[...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash).filter((h) => !document.querySelector(h)).join(", ")`);
  expect(broken === "", `links to missing sections: ${broken}`);
  const resume = await run(`fetch(document.querySelector("a[download]").href).then((r) => r.status + " " + r.headers.get("content-type"))`);
  expect(resume === "200 application/pdf", `résumé download returned ${resume}`);
}

let port;
try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 75 && !existsSync(portFile); i++) await sleep(200);
  port = readFileSync(portFile, "utf8").split("\n")[0];
  await Promise.all([
    layout("desktop", 1440, 900, "light"),
    layout("mobile", 375, 812, "light"),
    pauseAndMenu(),
    openPage("tablet", 820, 1100, "light"),
    demos(),
  ]);
} finally {
  clearTimeout(deadline);
  chrome.kill();
  await closed;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

console.log(`Screenshots: ${shots}`);
console.log(failures.length ? `Failed:\n- ${failures.join("\n- ")}` : "All checks passed.");
process.exit(failures.length ? 1 : 0);
