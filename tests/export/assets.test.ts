import assert from "node:assert/strict";
import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { lines, networkMap, getLine, stationIds, stationPath } from "../../src/lib/railway";
import { guides } from "../../src/data/guides";
import { localeLanguageTags, locales, withLocale } from "../../src/lib/i18n";

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory()
    ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]))).flat();
}

const southeastern = getLine("KS");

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
      assert.equal(media.length, page === "city" ? 4 : 0);
      for (const href of media) await access(path.join("out", href));
      if (page === "railway") {
        assert.ok(links.includes(networkMap));
        await access(path.join("out", networkMap));
        const stationLinks = new Set<string>();
        for (const route of lines) {
          assert.ok(links.includes(withLocale(route.href, locale)));
          const html = await readFile(path.join("out", locale, route.href, "index.html"), "utf8");
          for (const id of route.stations) {
            assert.ok(html.includes(withLocale(stationPath(id), locale)), route.id + "/" + id);
            stationLinks.add(id);
          }
        }
        const hoshino = await readFile(path.join("out", locale, "railway/hh/index.html"), "utf8");
        assert.equal(hoshino.match(/data-station="HH/g)?.length, 31);
        assert.ok(!hoshino.includes("普通 · 21站"));
        assert.ok(hoshino.includes('/media/railway/preview/jiuci.webp'));
        for (const route of lines) {
          for (const id of [route.coverStation, ...route.gallery]) {
            await access("out/media/railway/preview/" + (id ?? "railway-hero") + ".webp");
          }
        }
        assert.ok(hoshino.includes('href="/media/railway/hh.png"'));
        for (const code of ["HH24", "XA", "MS", "SK"]) {
          assert.ok(hoshino.includes('data-code="' + code + '"'), code);
        }
        await access("out/media/railway/hh.png");
        assert.ok(links.includes(withLocale("/railway/ks", locale)));
        const line = await readFile(path.join("out", locale, "railway/ks/index.html"), "utf8");
        const sections = (html: string) => [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(match => match[1]);
        assert.deepEqual(sections(hoshino), sections(line));
        assert.equal(hoshino.match(/data-service=/g)?.length, 2);
        for (const id of stationIds) {
          assert.ok(stationLinks.has(id));
          const station = await readFile(path.join("out", locale, stationPath(id), "index.html"), "utf8");
          assert.ok(!station.includes("<details"));
          if (id === "texel") {
            const codes = [...station.matchAll(/data-code="([^"]+)"/g)].slice(0, 4).map(match => match[1]);
            assert.deepEqual(codes, ["D07", "HH22", "IW04", "SK20"]);
          }
          if (id === "starlight-town") {
            for (const route of ["ks", "hh"]) assert.ok(station.includes(withLocale("/railway/" + route + "#" + id, locale)));
          }
        }
        assert.ok(!line.includes("data-service="));
        assert.ok(!line.includes('data-type="local"'));
        assert.equal(line.match(/data-station=/g)?.length, southeastern.stations.length);
        assert.ok(line.includes(`href="${withLocale("/news/Line-KS", locale)}"`));
        for (const code of ["HM", "UW"]) assert.ok(links.includes(withLocale(`/news/Line-${code}`, locale)));
      } else if (page === "city") {
        assert.ok(links.includes(withLocale("/join-us", locale)));
        assert.ok(content.includes(guides[locale].joinServer));
      }
      if (page === "join-us") {
        assert.ok(!links.includes(withLocale("/news/mc-intro", locale)));
        assert.ok(!links.some((href) => href.startsWith("mailto:")));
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
