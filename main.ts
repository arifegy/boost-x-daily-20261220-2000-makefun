// Validator for the make.fun Boost-X daily entry (20261220).
// Checks POSTS.json (exactly four distinct Arifegy2 status URLs) and
// POST_TEXTS.md (four drafted texts, each carrying make.fun, the
// @makefunai tag, and this edition's play code, aimed at pool posts
// above the floor). Standard library only, no network.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLAY_CODE = "makefun-wren-apron-diner";
const FLOOR_ID = 2130763312912814529n;
const POOL_IDS = [2134561356611563936n, 2134561673784774671n, 2134494021510918246n, 2134494354144416125n];

const here = dirname(fileURLToPath(import.meta.url));
const problems: string[] = [];

function readLocal(name: string): string {
  const path = join(here, name);
  if (!existsSync(path)) {
    problems.push(`${name} is missing`);
    return "";
  }
  return readFileSync(path, "utf8");
}

// --- POSTS.json: exactly four distinct status URLs from one account ---
let posts: unknown = null;
try {
  posts = JSON.parse(readLocal("POSTS.json"));
} catch {
  problems.push("POSTS.json is not valid JSON");
}
const list: string[] =
  posts && typeof posts === "object" && Array.isArray((posts as { posts?: unknown }).posts)
    ? ((posts as { posts: unknown[] }).posts.filter((p) => typeof p === "string") as string[])
    : [];
if (list.length !== 4) {
  problems.push(`POSTS.json must list exactly 4 posts, found ${list.length}`);
}
const seen = new Set<string>();
for (const url of list) {
  const m = /^https:\/\/x\.com\/Arifegy2\/status\/(\d+)$/.exec(url);
  if (!m) {
    problems.push(`not an Arifegy2 status URL: ${url}`);
    continue;
  }
  if (seen.has(m[1])) problems.push(`duplicate post id ${m[1]}`);
  seen.add(m[1]);
}

// --- POST_TEXTS.md: four texts, each with make.fun + tag + play code ---
const texts = readLocal("POST_TEXTS.md");
const quoted = [...texts.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
if (quoted.length !== 4) {
  problems.push(`POST_TEXTS.md must hold 4 quoted texts, found ${quoted.length}`);
}
quoted.forEach((text, i) => {
  if (!text.includes("make.fun")) problems.push(`text ${i + 1} lacks make.fun`);
  if (!text.includes("@makefunai")) problems.push(`text ${i + 1} lacks @makefunai`);
  if (!text.includes(PLAY_CODE)) problems.push(`text ${i + 1} lacks the play code`);
  if (text.length > 280) problems.push(`text ${i + 1} is ${text.length} chars, over 280`);
});
if (new Set(quoted).size !== quoted.length) problems.push("drafted texts are not distinct");
for (const id of POOL_IDS) {
  if (id < FLOOR_ID) problems.push(`pool id ${id} is below the floor`);
  if (!texts.includes(`https://x.com/makefunai/status/${id}`)) {
    problems.push(`POST_TEXTS.md does not name pool post ${id}`);
  }
}

if (problems.length > 0) {
  for (const p of problems) console.log(`FAIL: ${p}`);
  process.exit(1);
}

// Copy POSTS.json to the output dir when the harness asks for it.
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
}
console.log(`OK: 4 posts listed, 4 texts carry make.fun + @makefunai + play code`);
