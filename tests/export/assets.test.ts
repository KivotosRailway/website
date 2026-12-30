import assert from "node:assert/strict";
import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { localeLanguageTags, locales, withLocale } from "../../src/lib/i18n";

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
      assert.doesNotMatch(text, /(?:<p>|\n)#{1,6}[^#\s]/, file);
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

test("EdgeOne serves the exported localized 404 body without redirecting", async () => {
  for (const locale of locales) {
    const handler = pathToFileURL(path.resolve("edge-functions", locale, "[[missing]].js"));
    const { onRequestGet, onRequestHead } = await import(handler.href);
    const response = onRequestGet();
    const head = onRequestHead();
    for (const result of [response, head]) {
      assert.equal(result.status, 404);
      assert.equal(result.headers.get("location"), null);
      assert.equal(result.headers.get("content-type"), "text/html; charset=utf-8");
      assert.equal(result.headers.get("content-language"), localeLanguageTags[locale]);
    }
    assert.equal(head.body, null);
    const html = await response.text();
    assert.match(html, /data-status="404"/);
    assert.ok(html.includes(`<html lang="${localeLanguageTags[locale]}"`));
    assert.equal(html, await readFile(path.join("out", locale, "404.html"), "utf8"));
  }
});

test("the exported guides contain local maps, photos and working links in each language", async () => {
  for (const locale of locales) {
    for (const page of ["railway", "city", "join-us"]) {
      const html = await readFile(path.join("out", locale, page, "index.html"), "utf8");
      const content = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
      assert.ok(content && content.includes("<h2"), `${locale}/${page}`);
      const links = [...content.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((match) => match[1]);
      const media = links.filter((href) => href.startsWith("/media/news/"));
      assert.equal(media.length, page === "city" ? 4 : page === "railway" ? 1 : 0);
      for (const href of media) await access(path.join("out", href));
      if (page === "railway") {
        for (const code of ["KS", "HM", "UW"]) assert.ok(links.includes(withLocale(`/news/Line-${code}`, locale)));
      } else if (page === "city") {
        assert.ok(links.includes(withLocale("/news/mc-intro", locale)));
      }
      if (page === "join-us") {
        assert.ok(!links.includes(withLocale("/news/mc-intro", locale)));
        assert.ok(content.includes("781202356"));
        assert.equal(links.filter((href) => href.includes("/policy/")).length, 4);
      }
      for (const href of links.filter((href) => href.endsWith("/"))) {
        assert.ok(href.startsWith(withLocale("/", locale)), href);
        await access(path.join("out", href, "index.html"));
      }
    }
  }
});
