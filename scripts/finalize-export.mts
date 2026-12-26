import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isLocale, localeLanguageTags, locales } from "../src/lib/i18n";

const output = path.resolve("out");
const bootstrap = (await readFile("public/init-theme.js", "utf8")).trim();
const localeBootstrap = (await readFile("public/init-locale.js", "utf8")).trim();

async function finalize(directory: string): Promise<number> {
  let count = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { count += await finalize(file); continue; }
    if (!entry.name.endsWith(".html")) continue;
    const routeLocale = path.relative(output, file).split(path.sep)[0];
    const language = isLocale(routeLocale) ? localeLanguageTags[routeLocale] : "zh-Hans";
    const html = await readFile(file, "utf8");
    if (!html.includes("</head>") || !/<html\b[^>]*\blang="[^"]*"/.test(html)) {
      throw new Error(`Unexpected exported HTML: ${file}`);
    }
    // Static-host boundary: no scripts in React layouts and no extra root layouts
    // (which would turn language switching into document navigation).
    // Only the legacy unprefixed root redirects before paint; applying this to
    // the shared 404.html would rewrite unknown URLs into localized ones.
    const relative = path.relative(output, file);
    const isShared404 = relative === "404.html" || relative === path.join("404", "index.html");
    let finalized = html
      .replace(/(<html\b[^>]*\blang=")[^"]*"/, `$1${language}"`)
      .replace(/<script id="kr-theme-init">[\s\S]*?<\/script>/g, "")
      .replace(/<script id="kr-(?:locale|404)-init">[\s\S]*?<\/script>/g, "")
      .replace("</head>", `<script id="kr-theme-init">${bootstrap}</script></head>`);
    if (relative === "index.html" || isShared404) {
      const id = isShared404 ? "kr-404-init" : "kr-locale-init";
      finalized = finalized.replace("</head>", `<script id="${id}">${localeBootstrap}</script></head>`);
    }
    await writeFile(file, finalized);
    count += 1;
  }
  return count;
}

console.log(`[finalize-export] Set document languages and pre-paint themes in ${await finalize(output)} HTML files.`);
for (const locale of locales) {
  const html = await readFile(path.join(output, locale, "404", "index.html"), "utf8");
  await writeFile(path.join(output, locale, "404.html"), html);

  const directory = path.resolve("edge-functions", locale);
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Language": localeLanguageTags[locale],
    "Cache-Control": "no-store",
  };
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, "[[missing]].js"), [
    `const options = ${JSON.stringify({ status: 404, headers })};`,
    `export function onRequestGet() { return new Response(${JSON.stringify(html)}, options); }`,
    "export function onRequestHead() { return new Response(null, options); }",
    "",
  ].join("\n"));
}
