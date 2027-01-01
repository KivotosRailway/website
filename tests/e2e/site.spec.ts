import { expect, test } from "@playwright/test";
import { locales, withLocale } from "../../src/lib/i18n";
import { siteOrigin } from "../../src/lib/seo";

test.beforeEach(async ({ page }) => {
  // Keep UI tests deterministic and independent of external image hosts.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173)/, (route) => route.abort());
});

test("footer copyright follows the visitor's current year", async ({ page }) => {
  await page.clock.install({ time: new Date("2031-12-31T00:00:00Z") });
  await page.goto(withLocale("/", "en"));
  const copyright = page.locator(".site-footer-copyright-row span");
  await expect(copyright).toHaveText("© 2024 - 2031 KivotosRailway");
  await page.clock.runFor(48 * 60 * 60 * 1000);
  await expect(copyright).toHaveText("© 2024 - 2032 KivotosRailway");
});

test("content images and full-size maps open without leaving the page", async ({ page, context }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(withLocale("/railway/", "en"));
  const url = page.url();
  const map = page.locator("#network-map");
  await expect(map).toHaveAttribute("aria-haspopup", "dialog");
  await map.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("img")).toHaveAttribute("src", /network.png$/);
  await expect.poll(() => dialog.locator("img").evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(375);
  await dialog.getByText("Actual size").click();
  await expect(dialog.locator("img")).toHaveJSProperty("width", await dialog.locator("img").evaluate(image => (image as HTMLImageElement).naturalWidth));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(page.url()).toBe(url);
  expect(context.pages()).toHaveLength(1);
  await page.goto(withLocale("/news/mc-intro/", "zh-Hans"));
  await page.locator('.news-detail-body img[aria-haspopup="dialog"]').first().click();
  await dialog.getByRole("button", { name: "关闭" }).click();
  await expect(dialog).toBeHidden();
});

test("navigation keeps the document and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(withLocale("/", "en"));
  await page.waitForFunction(() => document.documentElement.dataset.locale === "en");
  const header = await page.locator(".site-header").elementHandle();
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const result = animate.apply(this, args);
      if (result.id === "page-enter") this.setAttribute("data-entered", "true");
      return result;
    };
  });
  await page.locator('.site-navigation a[href="/en/railway/"]').click();
  await expect(page.locator("main[data-entered]")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator('.site-navigation a[href="/en/news/"]').click();
  await expect(page).toHaveURL(withLocale("/news", "en"));
  await expect(page.locator("main")).not.toHaveAttribute("data-entered", "true");
  await page.goBack();
  await expect(page).toHaveURL(withLocale("/railway", "en"));
  expect(await header.evaluate(element => element.isConnected)).toBe(true);
});

test("station badges and localised railway headings fit narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const locale of locales) {
    for (const path of ["/railway/stations/kr-headquarter", "/railway/hh", "/railway/ks"]) {
      await page.goto(withLocale(path, locale));
      const headings = page.locator("main header, main h1, main thead th");
      await expect(page.locator("main h1")).toBeVisible();
      expect(await headings.evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth + 1))).toBe(true);
    }
  }
});

test("service preview is localized, clearly marked and usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const locale of locales) {
    const path = withLocale("/status", locale);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator(`footer a[href="${path}"]`)).toHaveText(await page.locator("h1").innerText());
    await expect(page.locator("main aside")).toContainText(/示例|範例|examples|表示例/);
    await page.locator("summary").last().click();
    await expect(page.locator("details[open] p")).toContainText("12");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});

test("exported HTML has correct languages, canonical URLs and social metadata before JavaScript", async ({ request }) => {
  for (const [locale, language] of [["zh-Hans", "zh-Hans"], ["zh-Hant", "zh-Hant"], ["en", "en"], ["jp", "ja"]]) {
    for (const suffix of ["", "news/", "policy/privacy-policy/"]) {
      const response = await request.get(`/${locale}/${suffix}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`lang="${language}"`);
      expect(html).toContain(`rel="canonical" href="${siteOrigin}/${locale}/${suffix}"`);
      expect(html).toContain('hrefLang="ja"');
      expect(html).toContain('property="og:title"');
      expect(html).toContain('name="twitter:card"');
      expect(html).toContain('id="kr-theme-init"');
      expect(html.indexOf('id="kr-theme-init"')).toBeLessThan(html.indexOf("</head>"));
      expect(html).not.toContain('\\"body\\":');
      if (!suffix) expect(Buffer.byteLength(html)).toBeLessThan(70_000);
    }
  }
});

test("home features and news covers load lazily and articles are pre-rendered", async ({ request }) => {
  const home = await (await request.get(withLocale("/", "en"))).text();
  expect(home).toMatch(/class="masthead-media"><img(?![^>]*loading="lazy")/);
  expect(home.split('class="home-features"')[1].split("</main>")[0].match(/<img[^>]*loading="lazy"/g)).toHaveLength(2);
  const listing = await (await request.get(withLocale("/news", "en"))).text();
  expect(listing).toMatch(/class="news-list-cover"><img[^>]*loading="lazy"/);
  const html = await (await request.get("/zh-Hans/news/20251231-mcnews/")).text();
  expect(html).toContain('class="news-detail-body"');
  expect(html).toContain('class="news-detail-cover"');
  expect(html).not.toContain('\\"body\\":');
});

test("desktop shortcuts, news views and article sections are navigable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(withLocale("/", "zh-Hans"));
  const copy = await page.locator(".masthead-copy").boundingBox();
  const photo = await page.locator(".masthead-media").boundingBox();
  expect(copy!.x + copy!.width).toBeLessThanOrEqual(photo!.x);
  await page.locator('.home-shortcuts a[href$="#network-map"]').click();
  await expect(page.locator("#network-map")).toBeInViewport();
  await page.goto(withLocale("/news", "zh-Hans"));
  await expect(page.locator(".news-list-card")).toHaveCount(1);
  await page.locator(".news-view-toggle").click();
  await expect(page.locator(".news-list-card").nth(1)).toBeVisible();
  await page.goto(withLocale("/news/20250430-mcnews", "zh-Hans"));
  await page.locator('.article-index a[href^="#"]').first().click();
  await expect(page.locator(".news-detail-body :target")).toBeInViewport();
});

test("sitemap URLs resolve, expose all languages and omit error routes", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(`Sitemap: ${siteOrigin}/sitemap.xml`);
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  expect(xml).toContain('hreflang="ja"');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(urls.length).toBeGreaterThan(200);
  expect(urls.some((url) => /\/(403|404|500|502|503|504)\//.test(url))).toBe(false);
  for (const url of urls) {
    expect((await request.get(new URL(url).pathname)).status(), url).toBe(200);
  }
  expect((await request.get("/en/non-existent-page/")).status()).toBe(404);
});

test("missing pages return a localized 404 without changing the URL", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [locale, language, home, back] of [
    ["zh-Hans", "zh-Hans", "首页", "回到上一页"],
    ["zh-Hant", "zh-Hant", "首頁", "回到上一頁"],
    ["en", "en", "Home", "Go back"],
    ["jp", "ja", "ホーム", "前のページに戻る"],
  ]) {
    const path = `/${locale}/news/missing?lang=en&from=test#station`;
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    const html = await response!.text();
    expect(html).toContain(`<html lang="${language}"`);
    expect(html).toContain(`>${back}</button>`);
    expect(html).not.toContain('id="kr-404-init"');
    await expect(page.locator("html")).toHaveAttribute("data-locale", locale);
    await expect(page.locator(".status-back-button")).toHaveText(back);
    await expect(page.locator(".site-navigation a").first()).toHaveText(home);
    await expect(page.locator('a.site-logo')).toHaveAttribute("href", `/${locale}/`);
    await expect(page).toHaveURL(path);
  }
  expect(errors).toEqual([]);
});

test("a shared 404 picks the right language even before React loads", async ({ page, request }) => {
  const shared = await request.get("/404.html");
  const path = "/jp/unknown?lang=en#here";
  await page.route("**/jp/unknown*", (route) => route.fulfill({ response: shared, status: 404 }));
  await page.route("**/_next/**/*.js", (route) => route.abort());
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator(".status-back-button:visible")).toHaveText("前のページに戻る");
  await expect(page.locator(".site-navigation:visible a").first()).toHaveText("ホーム");
  await expect(page).toHaveURL(path);

  await page.unroute("**/_next/**/*.js");
  const fallback = "/without-prefix?lang=zh-TW&from=link#part";
  expect((await page.goto(fallback))?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("data-locale", "zh-Hant");
  await expect(page.locator(".status-back-button")).toHaveText("回到上一頁");
  await expect(page).toHaveURL(fallback);
});

for (const [locale, width, colorScheme] of [
  ["zh-Hans", 1440, "light"], ["zh-Hant", 390, "dark"], ["en", 360, "dark"], ["jp", 768, "light"],
] as const) {
  test(`${locale} guides fit a ${width}px viewport and load local images`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ colorScheme });
    for (const route of ["railway", "city", "join-us"]) {
      await page.goto(`/${locale}/${route}/`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      const guide = page.locator("main .guide");
      await expect(guide.locator("h2").first()).toBeVisible();
      const images = guide.locator("img");
      await expect(images).toHaveCount(route === "city" ? 4 : route === "railway" ? 1 : 0);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((element: HTMLImageElement) => element.decode());
      }
      const fits = await guide.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return box.left >= 0 && box.right <= window.innerWidth && element.scrollWidth <= element.clientWidth;
      });
      expect(fits, route).toBe(true);
    }
  });
}

test("the application number can be copied on mobile and stays selectable on failure", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => { document.documentElement.dataset.copied = text; } },
    });
  });
  await page.goto("/en/join-us/");
  await page.locator('html[data-locale="en"]').waitFor();
  const button = page.locator(".join-copy");
  await button.click();
  await expect(page.locator("html")).toHaveAttribute("data-copied", "781202356");
  await expect(button).toHaveText("Copied");
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error("blocked"); };
    document.execCommand = () => false;
  });
  await button.click();
  await expect(button).toHaveText("Please copy the number manually");
  await expect(page.locator(".join-group strong")).toHaveText("781202356");
  await expect(page.locator("textarea")).toHaveCount(0);
});

test("footer navigation, language changes and back navigation stay in the same document", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/zh-Hans/");
  await page.locator('.theme-toggle button[aria-pressed="true"]').waitFor();
  await page.evaluate(() => { document.documentElement.dataset.navigationCheck = "same-document"; });
  await page.locator('.site-footer a[href="/zh-Hans/members/"]').click();
  await expect(page).toHaveURL(/\/zh-Hans\/members\/$/);
  await page.locator('.site-locale button[aria-label="English"]').click();
  await expect(page).toHaveURL(/\/en\/members\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('.site-footer a[href="/en/join-us/"]')).toBeVisible();
  await page.locator('.site-locale button[aria-label="日本語"]').click();
  await expect(page).toHaveURL(/\/jp\/members\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await page.goBack();
  await expect(page).toHaveURL(/\/zh-Hans\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-navigation-check", "same-document");
  expect(errors).toEqual([]);
});

for (const [system, saved] of [["light", "dark"], ["dark", "light"]] as const) {
  test(`saved ${saved} theme applies before React on a ${system} system`, async ({ page, context }) => {
    await page.emulateMedia({ colorScheme: system });
    await context.addCookies([{ name: "kr-theme", value: saved, url: "http://127.0.0.1:4173" }]);
    await page.route("**/_next/**/*.js", (route) => route.abort());
    await page.goto("/en/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", saved);
    await expect(page.locator("body")).toHaveCSS("background-color", saved === "dark" ? "rgb(16, 21, 29)" : "rgb(255, 255, 255)");
    expect(await page.locator('meta[name="theme-color"]').first().getAttribute("content")).toBe(saved === "dark" ? "#10151d" : "#ffffff");
  });
}

test("theme switching persists through refresh, SPA navigation and mobile menu opening", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en/");
  await page.locator('.theme-toggle button').first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator('.site-footer a[href="/en/members/"]').click();
  await expect(page).toHaveURL(/\/en\/members\/$/);
  await page.locator(".site-menu-button").click();
  await expect(page.locator(".site-navigation")).toHaveCSS("background-color", "rgb(26, 34, 45)");
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", "#10151d");
  await page.locator('.theme-toggle button').last().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("themes still work when localStorage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", { value: () => { throw new Error("blocked"); } });
    Object.defineProperty(Storage.prototype, "setItem", { value: () => { throw new Error("blocked"); } });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator('.theme-toggle button').nth(1).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
