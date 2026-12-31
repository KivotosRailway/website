import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { locales } from "@/lib/i18n";
import { schemas, type Config } from "./schemas";

export function byId<Item extends { id: string }>(items: Item[], kind: string) {
  const lookup = new Map<string, Item>();
  for (const item of items) {
    if (!item.id || lookup.has(item.id)) throw new Error("Invalid or duplicate " + kind + ": " + item.id);
    lookup.set(item.id, item);
  }
  return (id: string) => {
    const item = lookup.get(id);
    if (!item) throw new Error("Unknown " + kind + ": " + id);
    return item;
  };
}

export function loadRailway(root = path.join(process.cwd(), "src/data/railway")) {
  const warnings = new Set<string>();
  function read<Key extends keyof typeof schemas>(key: Key, file: string): Config<Key> {
    try {
      const data = JSON.parse(readFileSync(path.join(root, file), "utf8"), (_, value) => {
        if (value && typeof value === "object" && "zh-Hans" in value) {
          for (const locale of locales) if (!(locale in value)) warnings.add(file + " 缺少翻译：" + locale);
        }
        return value;
      });
      return schemas[key].parse(data) as Config<Key>;
    } catch (error) {
      throw new Error(file + ": " + String(error));
    }
  }
  function records<Key extends "operator" | "station" | "external" | "transfers">(key: Key, directory: string) {
    return readdirSync(path.join(root, directory)).filter(file => file.endsWith(".json")).sort().map(file => {
      const result = read(key, directory + "/" + file);
      if (file !== ("station" in result ? result.station : result.id) + ".json") throw new Error("ID mismatch: " + directory + "/" + file);
      return result;
    });
  }
  const operators = records("operator", "operators");
  const stations = records("station", "stations");
  const external = records("external", "external");
  const transfers = records("transfers", "transfers");
  const routes = readdirSync(path.join(root, "lines"), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
    const folder = "lines/" + entry.name + "/";
    const line = read("line", folder + "line.json");
    if (entry.name !== line.id || line.slug === "stations") throw new Error("Invalid directory or slug: " + folder);
    const stops = read("stations", folder + "stations.json");
    function optional<Key extends "history" | "services" | "gallery">(key: Key) {
      const file = folder + key + ".json";
      return existsSync(path.join(root, file)) ? read(key, file) : undefined;
    }
    return { line, stops, history: optional("history")?.history ?? [], gallery: optional("gallery")?.stations ?? [],
      services: optional("services")?.services ?? [] };
  });
  return { routes, operators, stations, external, transfers, warnings };
}
