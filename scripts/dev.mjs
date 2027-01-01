import { once } from "node:events";
import { createServer } from "node:net";
import { parseArgs } from "node:util";

export async function devArgs(args, envPort = process.env.PORT) {
  const { values, tokens } = parseArgs({
    args, strict: false, tokens: true,
    options: { port: { type: "string", short: "p" }, hostname: { type: "string", short: "H" } },
  });
  const start = Number(values.port ?? envPort ?? 3000);
  if (values.help || values.h || !Number.isInteger(start) || start < 1 || start > 65535) return args;

  for (let port = start; port <= 65535; port++) {
    const probe = createServer();
    try {
      probe.listen({ port, host: values.hostname });
      await once(probe, "listening");
    } catch (error) {
      if (error.code === "EADDRINUSE") continue;
      throw error;
    }
    await new Promise(resolve => probe.close(resolve));
    if (port === start) return args;
    console.warn(`[dev] 端口 ${start} 已被占用，改用 ${port}。`);
    const option = tokens.findLast(token => token.kind === "option" && token.name === "port");
    const next = [...args];
    next.splice(option?.index ?? 0, option ? (option.inlineValue ? 1 : 2) : 0, "--port", String(port));
    return next;
  }
  throw new Error(`端口 ${start} 至 65535 均已被占用。`);
}

if (import.meta.main) {
  const args = await devArgs(process.argv.slice(2));
  process.argv.splice(2, process.argv.length - 2, "dev", ...args);
  await import("next/dist/bin/next");
}
