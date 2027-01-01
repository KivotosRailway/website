import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { ZodError } from "zod";
import { InputError, library } from "./library.mts";
import { railway } from "./railway.mts";
import { downloadImage } from "./remote-image.mjs";

const { values } = parseArgs({ options: { port: { type: "string", default: "4173" }, "no-open": { type: "boolean" } } });
let port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("端口应为 1–65535");
const media = library();
const editor = railway();
const allowed = new Set<string>();
let writing = false;
const server = createServer(async (request, response) => {
  const host = "127.0.0.1:" + port;
  const origin = "http://" + host;
  response.setHeader("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
  response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "no-store");
  function send(status: number, body: unknown) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(body));
  }
  try {
    if (request.headers.host !== host || (request.headers.origin && request.headers.origin !== origin)) return send(403, {});
    const { pathname, searchParams } = new URL(request.url!, origin);
    if (request.method === "GET") {
      const page = new Map([["/", "text/html"], ["/studio.css", "text/css"], ["/studio.js", "text/javascript"]]);
      page.set("/editor.html", "text/html");
      page.set("/editor.js", "text/javascript");
      page.set("/editor.css", "text/css");
      page.set("/image-link.js", "text/javascript");
      if (pathname === "/railway") return send(200, editor.read());
      if (page.has(pathname)) {
        response.setHeader("Content-Type", page.get(pathname) + "; charset=utf-8");
        return response.end(await readFile(new URL(pathname === "/" ? "index.html" : pathname.slice(1), import.meta.url)));
      }
      if (pathname === "/library") {
        const result = await media.list();
        allowed.clear();
        for (const asset of result.assets) allowed.add(asset.url);
        return send(200, result);
      }
      const url = searchParams.get("url") ?? "";
      if (pathname === "/image" && allowed.has(url)) {
        const width = searchParams.has("full") ? 2560 : 480;
        const image = await sharp(media.file(url)).rotate().resize(width, width, { fit: "inside", withoutEnlargement: true }).webp().toBuffer();
        response.writeHead(200, { "Content-Type": "image/webp", "Cache-Control": "private, max-age=3600" });
        return response.end(image);
      }
    }
    if (request.method !== "POST" || !["/upload", "/import-url", "/save", "/railway/check", "/railway/save"].includes(pathname)) return send(404, {});
    if (request.headers.origin !== origin || request.headers["x-kr-studio"] !== "1") return send(403, {});
    if (writing) return send(409, { error: "正在保存，请稍后重试" });
    writing = true;
    try {
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of request) {
        bytes += chunk.length;
        if (bytes > (pathname === "/upload" ? 32 * 1024 * 1024 : 2 * 1024 * 1024)) throw new InputError("图片超过 32 MB 或资料过长");
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);
      if (pathname === "/import-url") {
        const image = await downloadImage(body.toString());
        return send(200, await media.upload(image, "链接图片"));
      }
      if (pathname.startsWith("/railway/")) return send(200, await editor.update(JSON.parse(body.toString()), pathname === "/railway/save"));
      return send(200, pathname === "/upload" ? await media.upload(body, searchParams.get("name") ?? "") : await media.save(JSON.parse(body.toString())));
    } finally {
      writing = false;
    }
  } catch (error) {
    if (error instanceof InputError) return send(400, { error: error.message });
    if (error instanceof ZodError || error instanceof SyntaxError) return send(400, { error: "请检查资料格式" });
    console.error(error);
    send(500, { error: "操作失败，请查看终端日志" });
  }
});
while (true) {
  try {
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
    break;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EADDRINUSE" || port === 65535) throw error;
    port++;
  }
}
const address = "http://127.0.0.1:" + port;
console.log("KR Studio · " + address + "  (Ctrl+C 退出)");
if (!values["no-open"]) {
  const program = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open";
  spawn(program, [address], { stdio: "ignore" }).on("error", () => console.log("请手动打开 " + address)).unref();
}
