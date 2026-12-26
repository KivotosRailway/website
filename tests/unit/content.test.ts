import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { createNewsReader, parseFrontmatter } from "../../src/data/news";
import { getAiTranslationNotice, getFallbackNotice, isLocale, localeLanguageTags, locales, translations, withLocale } from "../../src/lib/i18n";
import { toDateTimeAttribute } from "../../src/lib/format";
import { imageMap } from "../../src/lib/image-map.generated";
import { languageAlternates, pageMetadata } from "../../src/lib/seo";
import { markdownToHtml } from "../../src/lib/markdown";

const news = createNewsReader(path.resolve("tests/fixtures/news"));

test("a partially translated catalog keeps new source articles and uses available translations", async () => {
  const list = await news.getNewsList("en");
  assert.deepEqual(list.map((item) => item.slug), ["one", "two", "three", "four"]);
  assert.equal(list[0].title, "最新中文文章");
  assert.equal(list[1].title, "The translated second article");
  for (const item of list) {
    assert.equal("body" in item, false);
    assert.equal("markdownFile" in item, false);
  }
});

test("detail fallback is per slug and records the real content language", async () => {
  const fallback = await news.getNewsBySlug("one", "en");
  assert.equal(fallback?.contentLocale, "zh-Hans");
  assert.match(fallback?.body ?? "", /最新正文/);
  const translated = await news.getNewsBySlug("two", "en");
  assert.equal(translated?.contentLocale, "en");
  assert.match(translated?.body ?? "", /English translation/);
  assert.equal(await news.getNewsBySlug("missing", "en"), null);
});

test("a missing language directory falls back and the homepage receives only three summaries", async () => {
  assert.equal((await news.getNewsList("jp")).length, 4);
  const latest = await news.getLatestNews("en");
  assert.deepEqual(latest.map((item) => item.slug), ["one", "two", "three"]);
  assert.ok(latest.every((item) => !("body" in item)));
});

test("locale URLs retain query/hash and SEO language tags do not change public routes", () => {
  assert.equal(withLocale("/zh-Hans/news/?page=2&lang=zh-CN#recent", "jp"), "/jp/news/?page=2#recent");
  assert.equal(withLocale("mailto:connect@kivotos.cc", "en"), "mailto:connect@kivotos.cc");
  assert.equal(isLocale("ja"), false);
  assert.equal(localeLanguageTags.jp, "ja");
  assert.match(languageAlternates("/news").ja, /\/jp\/news\/$/);
  const metadata = pageMetadata("en", "/about", { title: "About" });
  assert.match(String(metadata.alternates?.canonical), /\/en\/about\/$/);
  assert.ok(metadata.twitter && "card" in metadata.twitter);
  assert.equal(metadata.twitter.card, "summary_large_image");
});

test("markdown images load lazily without changing their source", () => {
  const html = markdownToHtml("![Station](https://example.com/station.png)");
  assert.match(html, /<img loading="lazy" decoding="async" src="https:\/\/example\.com\/station\.png" alt="Station">/);
});

test("empty frontmatter lists stay arrays instead of empty strings", () => {
  const empty = parseFrontmatter("---\ntitle: Test\ntags:\ncategory:\n  - 动态\n---\nBody");
  assert.deepEqual(empty.tags, []);
  assert.deepEqual(empty.category, ["动态"]);
  const inline = parseFrontmatter("---\ntitle: Test\ntags: a\ncategory: news\n---\nBody");
  assert.equal(inline.tags, "a");
  assert.equal(inline.category, "news");
});

test("news dates expose valid HTML time values", () => {
  assert.equal(toDateTimeAttribute("2024-07-06 21:00:00"), "2024-07-06T21:00:00");
  assert.equal(toDateTimeAttribute("2024-07-06T21:00:00Z"), "2024-07-06T21:00:00Z");
  assert.equal(toDateTimeAttribute("未注明日期"), undefined);
  assert.equal(toDateTimeAttribute("2026年08月12日"), undefined);
});

test("news headings and local images render correctly in every language", async () => {
  const root = path.resolve("src/data/news/posts");
  const images = new Set<string>();
  for (const directory of await readdir(root)) {
    for (const file of await readdir(path.join(root, directory))) {
      if (!file.endsWith(".md")) continue;
      const article = path.join(root, directory, file);
      const text = await readFile(article, "utf8");
      assert.doesNotMatch(text, /image\.kivotosrailway\.com\/file\/|image-unavailable\.webp/, article);
      const cover = parseFrontmatter(text).cover;
      if (cover) images.add(imageMap[cover] ?? cover);
      const html = markdownToHtml(text);
      assert.doesNotMatch(html, /(?:<p>|\n)#{1,6}[^#\s]/, article);
      const rendered = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)];
      const expected = [...text.matchAll(/![\[【][^\r\n]*?[\]】]\(/g)];
      assert.equal(rendered.length, expected.length, article);
      for (const match of rendered) {
        assert.match(match[1], /^\/media\/news\//, article);
        images.add(match[1]);
      }
    }
  }
  for (const image of images) {
    assert.match(image, /^\/media\/news\/[A-Za-z0-9._-]+$/);
    await access(path.join("public", image));
  }
});

test("translation notices cover every locale and all catalogs share common keys", () => {
  for (const locale of locales) {
    assert.ok(getAiTranslationNotice(locale).length > 0);
    assert.ok(getFallbackNotice(locale).length > 0);
  }
  assert.match(getAiTranslationNotice("zh-Hans"), /AI/);
  assert.doesNotMatch(getAiTranslationNotice("zh-Hans"), /[ぁ-ん]/);
  const expectedKeys = Object.keys(translations["zh-Hans"].common).sort();
  for (const locale of locales) {
    assert.deepEqual(Object.keys(translations[locale].common).sort(), expectedKeys);
  }
});
