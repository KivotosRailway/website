import assert from "node:assert/strict";
import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory()
    ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]))).flat();
}

test("exported HTML/CSS references no missing static assets", async () => {
  const output = path.resolve("out");
  const assets = new Set<string>();
  for (const file of (await files(output)).filter((name) => /\.(html|css)$/.test(name))) {
    const text = (await readFile(file, "utf8"))
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replaceAll("&quot;", '"').replaceAll("&amp;", "&");
    const base = new URL(path.relative(output, file).replaceAll(path.sep, "/"), "https://export.invalid/");
    if (base.pathname.includes("/news/")) {
      assert.doesNotMatch(text, /<img\b[^>]*\bsrc=["'](?:https?:)?\/\//i, file);
    }
    for (const match of text.matchAll(/(?:\bsrc=["']|url\(["']?)([^\s"'<>)]*)/g)) {
      if (!match[1]) continue;
      const url = new URL(match[1], base);
      if (url.origin === base.origin) assets.add(decodeURIComponent(url.pathname));
    }
  }
  const missing: string[] = [];
  for (const asset of assets) {
    try { await access(path.join(output, asset)); }
    catch { missing.push(asset); }
  }
  assert.deepEqual(missing, []);
});
