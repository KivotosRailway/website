import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { loadRailway } from "../../src/lib/railway/loader";
import { networkMap } from "../../src/lib/railway/index";

export class InputError extends Error {}
const digest = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");
const kinds = ["车站照片", "沿线风景", "运营公司", "线路图", "其他"] as const;
const details = z.object({
  title: z.string().trim().min(1).max(120), kind: z.enum(kinds),
  credit: z.string().trim().max(120).default(""),
  alt: z.object({ "zh-Hans": z.string(), "zh-Hant": z.string(), en: z.string(), jp: z.string() }).partial().default({}),
});
const record = details.extend({ url: z.string(), original: z.string().optional() });
type RecordData = z.output<typeof record>;
const validUrl = /^\/(?:media|pages)\/(?:[\w-]+\/)*[\w.-]+\.(?:png|webp|jpe?g|avif|svg)$/i;

export async function atomic(file: string, data: string | Buffer) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temp, data);
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true });
  }
}
const json = (data: unknown) => JSON.stringify(data, null, 2) + "\n";

export function library(root = process.cwd()) {
  sharp.cache({ files: 0 });
  const config = path.join(root, "src/data/railway");
  const records = path.join(config, "media");
  const originals = path.join(root, ".kr-studio/originals");
  function file(url: string) {
    if (!validUrl.test(url)) throw new InputError("无效的图片路径");
    return path.join(root, "public", url);
  }
  const meta = (url: string) => path.join(records, digest(url) + ".json");

  async function list() {
    const { stations, operators, routes } = loadRailway(config);
    const items = new Map<string, RecordData & { refs: string[] }>();
    function add(url: string | undefined, title: string, kind: RecordData["kind"], ref: string) {
      if (!url || !validUrl.test(url)) return;
      if (!items.has(url)) items.set(url, { url, title, kind, refs: [], alt: {}, credit: "" });
      items.get(url)!.refs.push(ref);
    }
    for (const station of stations) add(station.photo, station.name["zh-Hans"], "车站照片", "车站 · " + station.name["zh-Hans"]);
    for (const operator of operators) add(operator.logo, operator.name["zh-Hans"], "运营公司", operator.name["zh-Hans"]);
    add(networkMap, "全网线路图", "线路图", "铁路首页");
    for (const { line, gallery } of routes) {
      const label = line.code + " · " + line.name["zh-Hans"];
      add(line.links?.diagram ?? networkMap, "线路图", "线路图", label);
      const photo = (id: string) => stations.find(station => station.id === id)?.photo;
      if (line.coverStation) add(photo(line.coverStation), label, "车站照片", label + " 封面");
      else add("/pages/railway-hero.webp", "铁路横幅", "沿线风景", label + " 封面");
      for (const id of gallery) add(photo(id), label, "车站照片", label + " 相册");
    }
    for (const name of existsSync(records) ? await readdir(records) : []) {
      if (!name.endsWith(".json")) continue;
      const data = record.parse(JSON.parse(await readFile(path.join(records, name), "utf8")));
      if (meta(data.url) !== path.join(records, name)) throw new Error("资源索引不匹配：" + name);
      items.set(data.url, { ...data, refs: items.get(data.url)?.refs ?? [] });
    }
    const assets = await Promise.all([...items.values()].map(async item => {
      const source = file(item.url);
      const info = await stat(source).catch(() => null);
      const image = info && await sharp(source).metadata().catch(() => null);
      return { ...item, size: info?.size, width: image?.width, height: image?.height, missing: !image,
        revision: digest(json(item)), stamp: info?.mtimeMs };
    }));
    return { assets, kinds, stations: stations.map(({ id, name, photo }) => ({ id, name: name["zh-Hans"], photo })) };
  }

  async function upload(input: Buffer, name: string) {
    const source = sharp(input, { limitInputPixels: 40000000 });
    const info = await source.metadata().catch(() => null);
    if (!info || !["png", "jpeg", "webp"].includes(info.format) || (info.pages ?? 1) > 1)
      throw new InputError("仅支持 4000 万像素以内的静态 PNG、JPEG、WebP");
    const hash = digest(input);
    const url = "/media/railway/library/" + hash + ".webp";
    const original = hash + "." + info.format;
    const duplicate = existsSync(meta(url));
    const output = await source.rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90 }).toBuffer().catch(() => { throw new InputError("图片解码失败"); });
    if (!existsSync(path.join(originals, original))) await atomic(path.join(originals, original), input);
    if (!existsSync(file(url))) await atomic(file(url), output);
    if (name === "链接图片") name += " · " + hash.slice(0, 8);
    if (!duplicate) await atomic(meta(url), json(record.parse({ url, original, kind: "车站照片",
      title: path.parse(name).name.trim().slice(0, 120) || "未命名图片" })));
    return { url, duplicate };
  }

  async function save(body: unknown) {
    const data = z.object({ url: z.string(), revision: z.string(), details: details.optional(),
      station: z.string().optional(), previous: z.string().optional() }).parse(body);
    const asset = (await list()).assets.find(item => item.url === data.url);
    if (!asset || asset.revision !== data.revision) throw new InputError("资料已变化，请刷新后再试");
    if (data.details) {
      await atomic(meta(asset.url), json({ ...data.details, url: asset.url, original: asset.original }));
    } else {
      if (!data.station || !/^[a-z0-9-]+$/.test(data.station) || asset.missing || asset.url.endsWith(".svg"))
        throw new InputError("请选择有效的照片和车站");
      const target = path.join(config, "stations", data.station + ".json");
      const station = JSON.parse(await readFile(target, "utf8"));
      if (station.id !== data.station || station.photo !== data.previous) throw new InputError("车站照片已变化，请刷新");
      await atomic(target, json({ ...station, photo: asset.url }));
    }
    return { url: asset.url };
  }
  return { list, upload, save, file };
}
