import { lookup } from "node:dns/promises";
import { get as http } from "node:http";
import { get as https } from "node:https";
import { BlockList, isIPv4 } from "node:net";
import { once } from "node:events";
import { InputError } from "./library.mjs";

const blocked = new BlockList();
for (const range of ["0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16",
  "172.16.0.0/12", "192.0.0.0/24", "192.0.2.0/24", "192.88.99.0/24", "192.168.0.0/16",
  "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "224.0.0.0/3"]) {
  const [address, prefix] = range.split("/");
  blocked.addSubnet(address, Number(prefix));
}
const limit = 32 * 1024 * 1024;
export function checkAddress(address: string) {
  if (!isIPv4(address) || blocked.check(address)) throw new InputError("仅支持公网 IPv4 图片，不能访问本机或内网");
}

export async function downloadImage(input: unknown) {
  if (typeof input !== "string" || input.length > 8192) throw new InputError("请填写图片直链");
  const signal = AbortSignal.timeout(20000);
  let url = URL.parse(input);
  try {
    for (let attempt = 0; attempt <= 4; attempt++) {
      if (!url || !["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port || url.hostname.startsWith("["))
        throw new InputError("请填写公开的 HTTP 或 HTTPS 图片直链，不能含账号、密码或非标准端口");
      const { address } = await lookup(url.hostname, { family: 4 });
      checkAddress(address);
      const get = url.protocol === "https:" ? https : http;
      const request = get(url, {
        agent: false, signal, family: 4,
        lookup: (_host, _options, done) => done(null, address, 4),
        headers: { Accept: "image/webp,image/png,image/jpeg" },
      });
      const [response] = await once(request, "response") as [import("node:http").IncomingMessage];
      try {
        const status = response.statusCode ?? 0;
        if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
          url = URL.parse(response.headers.location, url);
          continue;
        }
        if (status !== 200) throw new InputError("图片下载失败，HTTP " + status);
        if (Number(response.headers["content-length"]) > limit) throw new InputError("图片超过 32 MB");
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of response) {
          size += chunk.length;
          if (size > limit) throw new InputError("图片超过 32 MB");
          chunks.push(chunk);
        }
        return Buffer.concat(chunks);
      } finally {
        response.destroy();
      }
    }
    throw new InputError("图片链接重定向过多");
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError(signal.aborted ? "下载超时，请稍后重试" : "无法下载图片，请检查链接或改用本地上传");
  }
}
