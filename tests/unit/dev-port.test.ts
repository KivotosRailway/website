import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";


test("dev skips occupied ports and preserves other Next options", async () => {
  const { devArgs } = await import("../../scripts/dev.mjs");
  const host = "127.0.0.1";
  await using busy = createServer().listen(0, host);
  await once(busy, "listening");
  const address = busy.address();
  assert.ok(address && typeof address !== "string");
  const start = String(address.port);
  const flags = ["-H", host, "--webpack"];
  const result = await devArgs(flags, start);
  assert.ok(Number(result[1]) > address.port);
  assert.deepEqual(result.slice(2), flags);
  for (const option of [["-p", start], ["--port", start], ["--port=" + start]]) {
    assert.deepEqual(await devArgs([...option, ...flags], "3000"), result);
  }
  assert.deepEqual(await devArgs(result), result);
});
