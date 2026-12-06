#!/usr/bin/env node
/**
 * Check index.html before it goes anywhere public.
 *
 *   node scripts/check-links.mjs           structure + link reachability
 *   node scripts/check-links.mjs --offline structure only
 *
 * A portfolio that links a 404 is worse than one that says "Private", so every
 * GitHub link has to be a publicly readable repo and every other link has to
 * answer from a host on the list below.
 */
import { readFileSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const offline = process.argv.includes("--offline");
const problems = [];
const fail = (m) => problems.push(m);

/* Hosts confirmed to serve my own work, or the page I mean. A 200 proves a page
   is there, not whose it is: jcomm.vercel.app and misal.vercel.app both answer
   and both belong to strangers. Confirm a host before adding it. */
const HOSTS = new Set([
  "getsquadfit.com", "tatak.tech", "app.tatak.tech", "mastersmentor.com", "vyasadithya.com",
  "srivathsanvenkateswaran.github.io", "tarvo-five.vercel.app", "jcomm-one.vercel.app",
  "jimvathsan.vercel.app", "one-rail.vercel.app", "srivathsan.hashnode.dev",
  "silq.net", "buildwhatmovesindia.com", "www.linkedin.com",
  "marketplace.visualstudio.com", "play.google.com",
]);

/* ---------- structure ---------- */
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => fail(`duplicate id "${id}"`));
for (const [, hash] of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(hash)) fail(`#${hash} goes nowhere`);

const icons = readFileSync(join(root, "assets/icons.svg"), "utf8");
for (const [, id] of html.matchAll(/icons\.svg#([a-z0-9]+)/g)) if (!icons.includes(`id="${id}"`)) fail(`no icon "${id}"`);
for (const [, src] of html.matchAll(/src="((?!http)[^"]+)"/g)) if (!existsSync(join(root, src))) fail(`missing file ${src}`);
if (html.includes("—")) fail("there is an em dash in index.html");

const docs = [...html.matchAll(/data-doc="([^"]+)"/g)].map((m) => m[1]);
docs.filter((d, i) => docs.indexOf(d) !== i).forEach((d) => fail(`two passages are called "${d}"`));

/* Counts the page states have to match what it lists. */
const matrix = html.match(/<table class="matrix"[\s\S]*?<\/table>/)[0];
const calls = [...matrix.matchAll(/<td>(\d+)<\/td>/g)].reduce((a, m) => a + Number(m[1]), 0);
const saidCalls = Number(html.match(/(\d+) simulated calls/)[1]);
if (calls !== saidCalls) fail(`the call matrix adds up to ${calls}, the heading says ${saidCalls}`);
for (const [, name, n] of html.matchAll(/<b>(\w+)<\/b><span>(\d+) tools?<\/span>/g)) {
  const block = html.split(`id="srv-${name}"`)[1].match(/<ul class="tools[\s\S]*?<\/ul>/)[0];
  const listed = (block.match(/<li>/g) || []).length;
  if (listed !== Number(n)) fail(`${name} says ${n} tools and lists ${listed}`);
}

/* ---------- reachability ---------- */
const links = [...new Set([...html.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)].map((m) => m[1]))];

async function status(url) {
  try {
    return (await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000) })).status;
  } catch { return 0; }
}
async function isPublicRepo(url) {
  // Unauthenticated on purpose. The gh CLI on my machine is signed in to another account.
  try {
    await run("git", ["ls-remote", url + ".git", "HEAD"],
      { timeout: 25000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "true" } });
    return true;
  } catch { return false; }
}

if (!offline) {
  await Promise.all(links.map(async (href) => {
    const u = new URL(href);
    if (u.hostname === "github.com") {
      const isRepo = u.pathname.split("/").filter(Boolean).length === 2;
      if (isRepo ? !(await isPublicRepo(href)) : (await status(href)) !== 200) fail(`${href} is not public`);
      return;
    }
    if (!HOSTS.has(u.hostname)) return fail(`${u.hostname} is not on the confirmed list`);
    const code = await status(href);
    // LinkedIn answers 999 and Hashnode sometimes 403 to scripts. The pages are there.
    if (![200, 403, 999].includes(code)) fail(`${href} returned ${code || "no response"}`);
  }));
}

console.log(`${links.length} outside links, ${docs.length} searchable passages, ${calls} simulated calls`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach((p) => console.error("  " + p));
  process.exit(1);
}
console.log(offline ? "Structure OK (offline)." : "All checks passed.");
