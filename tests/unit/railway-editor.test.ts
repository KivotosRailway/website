import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { railway } from "../../tools/kr-studio/railway.mjs";
import { loadRailway } from "../../src/lib/railway/loader";

test("铁路草稿校验、备份、跨文件保存及并发保护", async context => {
  const root = await mkdtemp(path.join(tmpdir(), "kr-editor-"));
  context.after(() => rm(root, { recursive: true, force: true, maxRetries: 5 }));
  const config = path.join(root, "src/data/railway");
  await cp("src/data/railway", config, { recursive: true });
  const data = loadRailway(config);
  const photos = [...data.stations.map(item => item.photo), ...data.routes.map(item => item.line.links?.diagram)];
  for (const url of new Set(photos)) if (url) await cp("public" + url, path.join(root, "public", url));
  const editor = railway(root);
  const { revision } = editor.read();
  const station = "stations/texel.json";
  const before = await readFile(path.join(config, station), "utf8");
  const changes = {
    [station]: { ...JSON.parse(before), text: { "zh-Hans": "测试" } },
    "stations/demo.json": { id: "demo", name: { "zh-Hans": "示范站" } },
    "lines/ZZ/line.json": { id: "ZZ", code: "ZZ", slug: "zz", name: { "zh-Hans": "示范线" }, operator: data.operators[0].id, badge: { color: "#111111", shape: "circle" } },
    "lines/ZZ/stations.json": { stations: [{ id: "demo", number: "10" }, { id: "texel", number: "10a" }] },
    "lines/ZZ/services.json": { services: [{ id: "ZZ-local", segments: [{ line: "ZZ", from: "demo", to: "texel", type: "local", stops: "all" }] }] },
    "transfers/demo.json": { station: "demo", connections: [{ type: "walk", to: "texel", lines: ["HH"] }] },
  };
  for (const invalid of [
    { "../file.json": {} },
    { "lines/ZZ/stations.json": { stations: [{ id: "demo", number: "02" }, { id: "texel", number: "02" }] } },
    { "transfers/demo.json": { station: "demo", connections: [{ type: "walk", to: "texel", lines: ["UNKNOWN"] }] } },
    { "lines/ZZ/services.json": { services: [{ id: "ZZ", segments: [{ line: "ZZ", from: "demo", to: "unknown", type: "local", stops: "all" }] }] } },
  ]) await assert.rejects(editor.update({ revision, changes: { ...changes, ...invalid } }, true));
  await editor.update({ revision, changes }, false);
  assert.equal(editor.read().revision, revision);
  const result = await editor.update({ revision, changes }, true);
  assert.ok(result.backup);
  assert.equal(await readFile(path.join(root, ".kr-studio/backups", result.backup, station), "utf8"), before);
  assert.deepEqual(editor.read().files[station], changes[station]);
  assert.deepEqual(editor.read().files["lines/ZZ/stations.json"], changes["lines/ZZ/stations.json"]);
  assert.equal(loadRailway(config).routes.length, data.routes.length + 1);
  await assert.rejects(editor.update({ revision, changes }, true), /其他窗口/);
});
