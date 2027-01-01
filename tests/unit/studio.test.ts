import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import { library } from "../../tools/kr-studio/library.mjs";
import { downloadImage } from "../../tools/kr-studio/remote-image.mjs";

test("图片直链拒绝本机、内网、凭据和非标准协议", async () => {
  for (const url of ["http://127.1/a.png", "https://192.168.1.1/image", "http://[::1]/",
    "https://user:pass@example.org/a.jpg", "file:///image.png", "https://example.org:8888/image"]) {
    await assert.rejects(downloadImage(url), /仅支持公网|请填写公开/);
  }
});

test("Studio imports, deduplicates and links an image without changing translations", async context => {
  const root = await mkdtemp(path.join(tmpdir(), "kr-media-"));
  context.after(() => rm(root, { recursive: true, force: true, maxRetries: 5 }));
  await cp("src/data/railway", path.join(root, "src/data/railway"), { recursive: true });
  const media = library(root);
  assert.throws(() => media.file("/media/../../other.png"));
  await assert.rejects(media.upload(Buffer.from("not an image"), "bad.png"));
  const input = await sharp({ create: { width: 30, height: 20, channels: 3, background: "red" } }).png().toBuffer();
  const { url } = await media.upload(input, "车站.png");
  assert.deepEqual(await media.upload(input, "another.png"), { url, duplicate: true });
  const find = async () => (await media.list()).assets.find(asset => asset.url === url)!;
  const asset = await find();
  assert.equal(asset.width, 30);
  assert.deepEqual(await readFile(path.join(root, ".kr-studio/originals", asset.original!)), input);
  await media.save({ url, revision: asset.revision, details: { title: "东出口", kind: "车站照片", alt: { en: "East" } } });
  await assert.rejects(media.save({ url, revision: asset.revision, station: "texel" }));
  const target = path.join(root, "src/data/railway/stations/texel.json");
  const before = JSON.parse(await readFile(target, "utf8"));
  await media.save({ url, revision: (await find()).revision, station: "texel", previous: before.photo });
  assert.deepEqual(JSON.parse(await readFile(target, "utf8")), { ...before, photo: url });
  assert.equal((await find()).alt.en, "East");
});
