// Boost-X 20261220 entry validator.
// Checks POSTS.json (the 4 live quote-post URLs from @Arifegy2) and
// POST_TEXTS.md (the 4 quote texts + pool targets) against the edition rules.
// Standard library only, no network. Run: node main.ts

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE: string = dirname(fileURLToPath(import.meta.url));

const ACCOUNT = "Arifegy2";
const PLAY_CODE = "makefun-wren-apron-diner";
const POOL_FLOOR = 2130763312912814529n; // pool posts must be newer than this id
const EXPECTED_TARGETS: string[] = [
  "2134561356611563936",
  "2134561673784774671",
  "2134494021510918246",
  "2134494354144416125",
];
const REQUIRED_PHRASES: string[] = ["make.fun", "@makefunai", PLAY_CODE];

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  if (ok) {
    console.log(`PASS  ${label}`);
  } else {
    failures++;
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

// --- POSTS.json -------------------------------------------------------------
const postUrlPattern = new RegExp(
  `^https://x\\.com/${ACCOUNT}/status/(\\d+)$`,
);

let posts: unknown = null;
try {
  const raw = readFileSync(join(HERE, "POSTS.json"), "utf8");
  posts = (JSON.parse(raw) as { posts?: unknown }).posts;
  check("POSTS.json parses and has a posts array", Array.isArray(posts));
} catch (err) {
  check("POSTS.json parses and has a posts array", false, String(err));
}

const postIds: string[] = [];
if (Array.isArray(posts)) {
  check("exactly 4 post URLs", posts.length === 4, `found ${posts.length}`);
  posts.forEach((url: unknown, i: number) => {
    const match = typeof url === "string" ? url.match(postUrlPattern) : null;
    check(
      `post ${i + 1} is an @${ACCOUNT} status URL`,
      match !== null,
      `got ${JSON.stringify(url)}`,
    );
    if (match) postIds.push(match[1]);
  });
  check(
    "all 4 post ids are distinct",
    new Set(postIds).size === postIds.length && postIds.length === 4,
    `ids: ${postIds.join(", ")}`,
  );
  // A quote posted for this edition must itself be newer than the pool
  // floor; an older @Arifegy2 post cannot be a fresh quote of a pool post.
  postIds.forEach((id: string, i: number) => {
    check(
      `post ${i + 1} (${id}) is above the pool floor`,
      BigInt(id) > POOL_FLOOR,
    );
  });
}

// --- POST_TEXTS.md ----------------------------------------------------------
let textsDoc = "";
try {
  textsDoc = readFileSync(join(HERE, "POST_TEXTS.md"), "utf8");
  check("POST_TEXTS.md is readable", textsDoc.length > 0);
} catch (err) {
  check("POST_TEXTS.md is readable", false, String(err));
}

// Quote texts are the double-quoted blocks in the document.
const quoteTexts: string[] = [...textsDoc.matchAll(/"([^"]+)"/g)].map(
  (m) => m[1],
);
check("exactly 4 quote texts", quoteTexts.length === 4, `found ${quoteTexts.length}`);

quoteTexts.forEach((text: string, i: number) => {
  for (const phrase of REQUIRED_PHRASES) {
    check(`quote ${i + 1} contains "${phrase}"`, text.includes(phrase));
  }
});

// Pool targets are the @makefunai status URLs named in the document.
const targetPattern = /https:\/\/x\.com\/makefunai\/status\/(\d+)/g;
const targets: string[] = [...textsDoc.matchAll(targetPattern)].map((m) => m[1]);
check("exactly 4 pool targets named", targets.length === 4, `found ${targets.length}`);
check(
  "pool targets match the expected set",
  [...targets].sort().join(",") === [...EXPECTED_TARGETS].sort().join(","),
  `got ${targets.join(", ")}`,
);
targets.forEach((id: string, i: number) => {
  check(
    `target ${i + 1} (${id}) is above the pool floor`,
    BigInt(id) > POOL_FLOOR,
  );
});

// --- verdict ----------------------------------------------------------------
if (failures === 0) {
  console.log("\nALL CHECKS PASS — Boost-X 20261220 entry is valid.");
  process.exit(0);
} else {
  console.log(`\n${failures} check(s) FAILED — fix the problems above.`);
  process.exit(1);
}
