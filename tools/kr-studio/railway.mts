import { createHash, randomUUID } from "node:crypto";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { schemas } from "../../src/lib/railway/schemas";
import { byId, loadRailway } from "../../src/lib/railway/loader";
import { validateNumbers, validatePaths, interval } from "../../src/lib/railway/topology";
import { resolveServices } from "../../src/lib/railway/services";
import { buildConnections } from "../../src/lib/railway/connections";
import { atomic, InputError } from "./library.mjs";

type Files = Record<string, unknown>;
const writable = /^(?:lines\/[A-Z][A-Z0-9]*\/(?:line|stations|services|gallery|history)|(?:stations|transfers)\/[a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;
const request = z.object({ revision: z.string(), changes: z.record(z.string(), z.unknown()) });
const encode = (data: unknown) => JSON.stringify(data, null, 2) + "\n";

function validate(files: Files, root: string) {
  function parse<Key extends keyof typeof schemas>(key: Key, name: string) {
    const parsed = schemas[key].safeParse(files[name]);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new InputError(name + " · " + issue.path.join(".") + "：" + issue.message);
    }
    return parsed.data as z.output<(typeof schemas)[Key]>;
  }
  const names = Object.keys(files);
  function image(url?: string) {
    if (url && (!/^\/(media|pages)\/[\w./-]+\.(png|webp|jpe?g|avif|svg)$/i.test(url) || url.includes("..") ||
      !statSync(path.join(root, "public", url), { throwIfNoEntry: false })?.isFile())) throw new InputError("图片不存在：" + url);
  }
  const operators = loadRailway(path.join(root, "src/data/railway"));
  const stations = names.filter(name => name.startsWith("stations/")).map(name => {
    const station = parse("station", name);
    if (name !== "stations/" + station.id + ".json") throw new InputError("车站 ID 不匹配：" + name);
    image(station.photo);
    return station;
  });
  const stationById = byId(stations, "station");
  const routes = [...new Set(names.filter(name => name.startsWith("lines/")).map(name => name.split("/")[1]))].map(id => {
    const base = "lines/" + id + "/";
    const line = parse("line", base + "line.json");
    if (id !== line.id || line.slug === "stations") throw new InputError("线路 ID 或网址无效：" + id);
    if (!operators.operators.some(item => item.id === line.operator)) throw new InputError("运营机构不存在：" + id);
    for (const href of [line.links?.original, line.links?.report]) {
      if (href && !/^\/news\/[\w-]+\/?$/.test(href)) throw new InputError("新闻链接请使用 /news/文章标识：" + id);
    }
    image(line.links?.diagram);
    const stops = parse("stations", base + "stations.json");
    validatePaths(id, stops);
    const ids = stops.stations.map(stop => stop.id);
    ids.forEach(stationById);
    const stationNumbers = Object.fromEntries(stops.stations.filter(stop => stop.number).map(stop => [stop.id, stop.number!]));
    validateNumbers({ id, code: line.code, stations: ids, stationNumbers });
    const gallery = files[base + "gallery.json"] ? parse("gallery", base + "gallery.json").stations : [];
    for (const photo of line.coverStation ? [line.coverStation, ...gallery] : gallery) {
      if (!ids.includes(photo) || !stationById(photo).photo) throw new InputError(id + " 封面或相册缺少车站照片：" + photo);
    }
    if (files[base + "history.json"]) parse("history", base + "history.json");
    const services = files[base + "services.json"] ? parse("services", base + "services.json").services : [];
    if (services.some(service => service.segments[0].line !== id)) throw new InputError(id + " 交路首段必须属于本线");
    const route = { ...line, stations: ids, paths: stops.paths, services,
      deferredStations: stops.stations.filter(stop => stop.status !== "open").map(stop => stop.id),
      deferredSections: stops.sections.filter(section => section.status !== "open") };
    for (const section of stops.sections) interval(route, section);
    return route;
  });
  byId(routes.map(route => ({ id: route.slug })), "slug");
  byId([...routes, ...operators.external], "symbol");
  byId([...routes.map(line => ({ id: line.code })), ...operators.external.map(item => ({ id: item.text ?? item.id }))], "badge");
  const transfers = names.filter(name => name.startsWith("transfers/")).map(name => {
    const data = parse("transfers", name);
    if (name !== "transfers/" + data.station + ".json") throw new InputError("换乘站不匹配：" + name);
    return data;
  });
  buildConnections(routes, transfers, operators.external.map(item => item.id), (left, right) => left.localeCompare(right));
  const services = routes.flatMap(route => route.services);
  const active = resolveServices(routes, services);
  return services.filter(service => !active.some(item => item.id === service.id)).map(service => service.id);
}

export function railway(root = process.cwd()) {
  const directory = path.join(root, "src/data/railway");
  function snapshot() {
    const files: Files = {};
    const raw = new Map<string, string>();
    const hash = createHash("sha256");
    for (const name of readdirSync(directory, { recursive: true, encoding: "utf8" }).map(name => name.replaceAll("\\", "/")).sort()) {
      if (!writable.test(name) && !/^(operators|external)\/[\w-]+\.json$/.test(name)) continue;
      const contents = readFileSync(path.join(directory, name), "utf8");
      hash.update(name).update(contents);
      if (writable.test(name)) {
        raw.set(name, contents);
        files[name] = JSON.parse(contents);
      }
    }
    return { revision: hash.digest("hex"), files, raw };
  }
  function read() {
    const { files, revision } = snapshot();
    const { operators, external } = loadRailway(directory);
    return { files, revision, operators, external };
  }
  async function update(input: unknown, save: boolean) {
    const { revision, changes } = request.parse(input);
    const { files, revision: latest, raw } = snapshot();
    if (latest !== revision) throw new InputError("文件已被其他窗口修改，请刷新后再编辑");
    const names = Object.keys(changes);
    for (const name of names) {
      if (!writable.test(name) || /\/(con|prn|aux|nul|com\d|lpt\d)[./]/i.test(name) || !changes[name] || typeof changes[name] !== "object")
        throw new InputError("不允许写入：" + name);
      if (name.endsWith("/line.json") && files[name] && schemas.line.parse(files[name]).slug !== schemas.line.parse(changes[name]).slug)
        throw new InputError("不能更改既有线路网址");
      files[name] = changes[name];
    }
    let inactive;
    try { inactive = validate(files, root); }
    catch (error) { throw new InputError(error instanceof Error ? error.message : "铁路资料无效"); }
    if (!save || !names.length) return { names, inactive };
    const backup = new Date().toISOString().replaceAll(":", "-") + "-" + randomUUID().slice(0, 8);
    const folder = path.join(root, ".kr-studio/backups", backup);
    for (const name of names) if (raw.has(name)) await atomic(path.join(folder, name), raw.get(name)!);
    await atomic(path.join(folder, "manifest.json"), encode({ names, created: names.filter(name => !raw.has(name)) }));
    if (snapshot().revision !== revision) throw new InputError("备份期间文件有变化，已取消写入");
    const written: string[] = [];
    try {
      for (const name of names) {
        const target = path.join(directory, name);
        if (!raw.has(name) && existsSync(target)) throw new InputError("文件已存在：" + name);
        await atomic(target, encode(files[name]));
        written.push(name);
      }
    } catch (error) {
      for (const name of written.reverse()) {
        const target = path.join(directory, name);
        if (raw.has(name)) await atomic(target, raw.get(name)!);
        else await rm(target, { force: true });
      }
      throw error;
    }
    return { names, inactive, backup };
  }
  return { read, update };
}
