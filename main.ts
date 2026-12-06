import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// This program does one thing: it carries the list of the four X posts
// (POSTS.json, kept next to this file) into the output directory, byte for
// byte. It reads nothing else, writes nothing else, and never touches the
// network, the clock, or any random source, so two runs always agree.

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? join(botDir, "output");

const postsPath = join(botDir, "POSTS.json");
const bytes = readFileSync(postsPath);

// Refuse to hand on a list that is not a list: the entry is only the four
// posts, so a missing or empty "posts" array must fail loudly instead of
// being copied through silently.
const parsed = JSON.parse(bytes.toString("utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts array");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), bytes);
