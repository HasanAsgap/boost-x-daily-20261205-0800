// Boost X Daily, 5 December 2026 edition.
//
// Carries the list of the four X posts (POSTS.json, kept next to this file)
// into the output directory, byte for byte. The list itself is the entry:
// four quote posts from one public X account answering four different
// @makefunai pool posts. This program only moves those bytes. It reads
// nothing else, writes nothing else, and never touches the network, the
// clock, or any random source, so two runs always agree.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const POSTS_FILENAME = "POSTS.json";
const OUTPUT_FILENAME = "POSTS.json";

const ALLOWED_PREFIXES = ["https://x.com/", "https://twitter.com/"];

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? join(botDir, "output");

function loadPosts() {
  const postsPath = join(botDir, POSTS_FILENAME);
  const bytes = readFileSync(postsPath);
  let parsed;
  try {
    parsed = JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new Error("POSTS.json is not valid JSON");
  }
  return { bytes, parsed };
}

function validatePosts(parsed) {
  if (!parsed || !Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  if (parsed.posts.length === 0) {
    throw new Error("POSTS.json must hold at least one post");
  }
  if (parsed.posts.length > 4) {
    throw new Error(
      `POSTS.json holds ${parsed.posts.length} posts, at most 4 allowed`,
    );
  }
  for (let index = 0; index < parsed.posts.length; index += 1) {
    const item = parsed.posts[index];
    if (typeof item !== "string") {
      throw new Error(`POSTS.json posts[${index}] is not a string`);
    }
    if (!ALLOWED_PREFIXES.some((prefix) => item.startsWith(prefix))) {
      throw new Error(
        `POSTS.json posts[${index}] is not an x.com or twitter.com address`,
      );
    }
  }
}

function copyPosts(bytes) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, OUTPUT_FILENAME), bytes);
}

const { bytes, parsed } = loadPosts();
validatePosts(parsed);
copyPosts(bytes);
