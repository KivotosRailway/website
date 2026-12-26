import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

type RedirectRule = { source: string; destination: string; statusCode: number };

test("Cloudflare _redirects mirrors the EdgeOne legacy redirects", async () => {
  const edgeone = JSON.parse(await readFile("edgeone.json", "utf8")) as { redirects: RedirectRule[] };
  const rules = (await readFile("public/_redirects", "utf8"))
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [source, destination, status] = line.split(/\s+/);
      return { source, destination, statusCode: Number(status) };
    });

  assert.deepEqual(rules, edgeone.redirects);
});
