import { locales, type Locale } from "@/lib/i18n";
import { network } from "./network";
import symbols from "./shared/symbols.json";
import mapStations from "./shared/map-stations.json";
import ks from "./KS/line.json";
import ksStops from "./KS/stations.json";
import ksServices from "./KS/services.json";
import ksHistory from "./KS/history.json";
import hh from "./HH/line.json";
import hhStops from "./HH/stations.json";
import hhServices from "./HH/services.json";
import hhHistory from "./HH/history.json";
import hm from "./HM/line.json";
import uw from "./UW/line.json";
import shared from "./shared/stations.json";

type Translation = Record<Locale, string>;
type Station = { id: string; name: Translation; text?: Translation; photo?: string };
type Transfer = { line: string; station?: string; exit?: boolean; via?: Translation };
type Stop = { id: string; number?: string; transfers?: Transfer[]; access?: Translation } & Partial<Station>;

const stations: Station[] = [...shared, ...mapStations];

type LineConfig = {
  id: string;
  href: string;
  stories: Record<Locale, { title: string; description: string }>;
  color: string;
  exampleNumbers: boolean;
  deferredStations: string[];
  deferredSections: { from: string; to: string }[];
  coverStation?: string;
  paths?: string[][];
  gallery: string[];
  routeCard: string;
  original: string | null;
  report: string | null;
  asOf?: string;
  lengthKm?: number;
  vehicle?: string;
  maxSpeed?: number;
};

function assemble(config: LineConfig, stops: Stop[], history: { date: string; text: Translation }[]) {
  const stationNumbers: Record<string, string> = {};
  const stationInfo = byId(stops, config.id + " station");
  for (const { id, number, name, text, photo } of stops) {
    if (number !== undefined) stationNumbers[id] = number;
    if (name) stations.push({ id, name, text, photo });
    else if (!stations.some(item => item.id === id) || text || photo) throw new Error("Invalid shared station: " + id);
  }
  return { ...config, stations: stops.map(stop => stop.id), stationNumbers, stationInfo, history };
}

export const southeastern = assemble(ks, ksStops, ksHistory);
export const hoshino = assemble(hh, hhStops, hhHistory);
type NetworkConfig = {
  id: string;
  title: Translation;
  operator: Translation;
  paths?: string[][];
  stops: Stop[];
  deferredStations?: string[];
  deferredSections?: LineConfig["deferredSections"];
};

export const networkMap = "/media/railway/network.png";
export const networkLines = network.map(({ id, title, operator, stops, paths, deferredStations, deferredSections }: NetworkConfig) => {
  const colors: Record<string, { color: string }> = symbols;
  const stories = Object.fromEntries(locales.map(locale => [locale, {
    title: title[locale], description: operator[locale],
  }])) as LineConfig["stories"];
  return assemble({
    id, stories, paths, href: "/railway/" + id.toLowerCase(), color: colors[id].color,
    deferredStations: deferredStations ?? [], deferredSections: deferredSections ?? [],
    gallery: [], original: null, report: null, exampleNumbers: false, routeCard: networkMap,
  }, stops, []);
});
const symbolsByCode: Record<string, { text?: string; color: string }> = symbols;
const displayCode = (code: string) => symbolsByCode[code]?.text ?? code;
function compareCodes(first: string, second: string) {
  const left = displayCode(first);
  const right = displayCode(second);
  const priority = Number(/^[a-z]$/i.test(right)) - Number(/^[a-z]$/i.test(left));
  return priority || left.localeCompare(right, "en");
}
const alphabetic = (first: { id: string }, second: { id: string }) => compareCodes(first.id, second.id);
export const lines = [southeastern, hoshino, ...networkLines].sort(alphabetic);
export const railwayDirectory = lines;
export const railwayArticles = [hm, uw];

export function linePaths(line: typeof lines[number]) {
  return line.paths ?? [line.stations];
}

export function neighbours(line: typeof lines[number], id: string, offset: number) {
  return [...new Set(linePaths(line).flatMap(path => path.flatMap((station, index) => {
    const other = path[index + offset];
    return station === id && other ? [other] : [];
  })))];
}
const services = [...ksServices, ...hhServices];

function byId<Item extends { id: string }>(items: Item[], kind: string) {
  const lookup = new Map(items.map(item => [item.id, item]));
  if (lookup.size !== items.length || lookup.has("")) throw new Error(`Invalid or duplicate ${kind} ID`);
  return (id: string) => {
    const item = lookup.get(id);
    if (!item) throw new Error(`Unknown ${kind}: ${id}`);
    return item;
  };
}

export type Service = {
  id: string;
  example: boolean;
  segments: { line: string; from: string; to: string; type: string; stops: string | string[] }[];
};

type Route = {
  id: string;
  stations: string[];
  deferredStations?: string[];
  deferredSections?: { from: string; to: string }[];
};

export function openingStatus(line: Route) {
  const deferred = new Set(line.deferredStations);
  const blocked = new Set<number>();
  for (const id of deferred) {
    if (!line.stations.includes(id)) throw new Error(`Unknown deferred station: ${line.id}/${id}`);
  }
  for (const { from, to } of line.deferredSections ?? []) {
    const start = line.stations.indexOf(from);
    const end = line.stations.indexOf(to);
    if (start < 0 || end < 0 || start === end) throw new Error(`Invalid deferred section: ${line.id}`);
    for (let edge = Math.min(start, end); edge < Math.max(start, end); edge++) blocked.add(edge);
  }
  line.stations.forEach((id, index) => {
    if ((index === 0 || blocked.has(index - 1)) && (index === line.stations.length - 1 || blocked.has(index))) deferred.add(id);
  });
  return { deferred, blocked };
}

export function resolveServices<Line extends Route>(routes: Line[], patterns: Service[]) {
  const getLine = byId(routes, "line");
  const status = new Map(routes.map(line => [line.id, openingStatus(line)]));
  byId(patterns, "service");
  return patterns.map(service => {
    if (!service.segments.length) throw new Error(`Empty service: ${service.id}`);
    const segments = service.segments.map((segment, index) => {
      const line = getLine(segment.line);
      const start = line.stations.indexOf(segment.from);
      const end = line.stations.indexOf(segment.to);
      if (start < 0 || end < 0 || start === end) throw new Error(`Invalid endpoints: ${service.id}`);
      if (index && service.segments[index - 1].to !== segment.from) throw new Error(`Disconnected service: ${service.id}`);
      const path = line.stations.slice(Math.min(start, end), Math.max(start, end) + 1);
      if (start > end) path.reverse();
      const stops = segment.stops === "all" ? path : segment.stops;
      if (!Array.isArray(stops) || stops[0] !== segment.from || stops.at(-1) !== segment.to ||
          stops.some((id, position) => position > 0 && path.indexOf(id) <= path.indexOf(stops[position - 1]))) {
        throw new Error(`Invalid stop order: ${service.id}`);
      }
      if (segment.type !== "local" && segment.type !== "rapid") throw new Error(`Invalid train type: ${segment.type}`);
      const { deferred, blocked } = status.get(line.id)!;
      const unavailable = deferred.has(segment.from) || deferred.has(segment.to) ||
        [...blocked].some(edge => edge >= Math.min(start, end) && edge < Math.max(start, end));
      return { line, type: segment.type as "local" | "rapid", unavailable, stops: stops.filter(id => !deferred.has(id)) };
    });
    return { ...service, segments };
  }).filter(service => !service.segments.some(segment => segment.unavailable));
}

type NumberedLine = Pick<Route, "id" | "stations"> & { stationNumbers?: Partial<Record<string, string>> };

export function stationNumber(line: NumberedLine, id: string) {
  return line.stationNumbers?.[id];
}

export function validateNumbers(line: NumberedLine) {
  const seen = new Set<string>();
  for (const [id, code] of Object.entries(line.stationNumbers ?? {})) {
    if (!line.stations.includes(id) || typeof code !== "string" || !code || code !== code.trim() || seen.has(code)) {
      throw new Error(`Invalid or duplicate station number: ${line.id}/${id}`);
    }
    seen.add(code);
  }
}

export const getStation = byId(stations, "station");
byId(railwayDirectory, "line");
for (const line of lines) {
  if (line.stations.length < 2 || new Set(line.stations).size !== line.stations.length) throw new Error(`Invalid stations: ${line.id}`);
  line.stations.forEach(getStation);
  validateNumbers(line);
  const covered = new Set(linePaths(line).flat());
  if (covered.size !== line.stations.length || line.stations.some(id => !covered.has(id))) throw new Error("Invalid paths: " + line.id);
  for (const id of line.coverStation ? [line.coverStation, ...line.gallery] : line.gallery) {
    if (!line.stations.includes(id) || !getStation(id).photo) throw new Error(`Invalid photo: ${line.id}/${id}`);
  }
}

const patterns = resolveServices(lines, services);
export function servicesFor(id: string) {
  return patterns.filter(service => service.segments.some(segment => segment.line.id === id));
}

export const stationIds = [...new Set(lines.flatMap(line => line.stations))];

const connections = new Map<string, Transfer[]>();
function addConnection(id: string, transfer: Transfer) {
  const entries = connections.get(id) ?? [];
  entries.push(transfer);
  connections.set(id, entries);
}

for (const route of lines) {
  const { deferred } = openingStatus(route);
  for (const id of route.stations) {
    if (deferred.has(id)) continue;
    addConnection(id, { line: route.id });
    for (const transfer of route.stationInfo(id).transfers ?? []) {
      if (transfer.station) {
        const target = lines.find(item => item.id === transfer.line);
        if (!target?.stations.includes(transfer.station)) throw new Error("Invalid transfer at " + id);
        if (openingStatus(target).deferred.has(transfer.station)) continue;
        addConnection(transfer.station, { line: route.id, station: id });
      }
      addConnection(id, transfer);
    }
  }
}

export function transfersFor(id: string, current: string) {
  const direct = new Map<string, Transfer>();
  const outside = new Map<string, Transfer>();
  for (const entry of connections.get(id) ?? []) {
    if (entry.line === current) continue;
    const group = entry.station || entry.via || entry.exit ? outside : direct;
    group.set(entry.line, entry);
  }
  for (const code of outside.keys()) direct.delete(code);
  const sorted = (group: Map<string, Transfer>) => [...group.values()].sort((first, second) =>
    compareCodes(first.line, second.line));
  return { direct: sorted(direct), outside: sorted(outside) };
}
export function stationPath(id: string) {
  return "/railway/stations/" + id;
}
