import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const parsed = JSON.parse(readFileSync(source, "utf8"));

if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name between one and four posts");
}
const handles = new Set();
const ids = new Set();
for (const post of parsed.posts) {
  const match =
    typeof post === "string" &&
    post.match(/^https:\/\/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)$/);
  if (!match) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  handles.add(match[1].toLowerCase());
  ids.add(match[2]);
}
if (handles.size !== 1) {
  throw new Error("POSTS.json must name posts from one X account");
}
if (ids.size !== parsed.posts.length) {
  throw new Error("POSTS.json names a post twice");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "POSTS.json"));
console.log(`copied ${parsed.posts.length} post address(es) to ${outputDir}`);
