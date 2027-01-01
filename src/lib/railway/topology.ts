import type { Config } from "./schemas";

export type Route = {
  id: string;
  stations: string[];
  paths?: string[][];
  deferredStations?: string[];
  deferredSections?: { from: string; to: string; path?: number; status?: Config<"stations">["stations"][number]["status"] }[];
  stationInfo?: (id: string) => { status: Config<"stations">["stations"][number]["status"] };
};

export function linePaths(line: Route) {
  return line.paths ?? [line.stations];
}

export function neighbours(line: Route, id: string, offset: number) {
  return [...new Set(linePaths(line).flatMap(path => path.flatMap((station, index) => {
    const other = path[index + offset];
    return station === id && other ? [other] : [];
  })))];
}

export function interval(line: Route, segment: { from: string; to: string; path?: number }) {
  const matches = linePaths(line).flatMap((path, part) => {
    if (segment.path !== undefined && segment.path !== part) return [];
    const start = path.indexOf(segment.from);
    const end = path.indexOf(segment.to);
    if (start < 0 || end < 0 || start === end) return [];
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    const ids = path.slice(low, high + 1);
    return [{ part, low, high, ids: start > end ? ids.reverse() : ids }];
  });
  if (matches.length !== 1) throw new Error("Invalid or ambiguous section: " + line.id + "/" + segment.from + "-" + segment.to);
  return matches[0];
}

export function openingStatus(line: Route) {
  const deferred = new Set(line.deferredStations);
  const paths = linePaths(line);
  const blockedPaths = paths.map(() => new Set<number>());
  const reasons = new Map<string, Config<"stations">["stations"][number]["status"]>();
  for (const id of deferred) if (!line.stations.includes(id)) throw new Error("Unknown deferred station: " + line.id + "/" + id);
  for (const section of line.deferredSections ?? []) {
    const { low, high, part } = interval(line, section);
    for (const id of paths[part].slice(low, high + 1)) reasons.set(id, section.status ?? "deferred");
    for (let edge = low; edge < high; edge++) blockedPaths[part].add(edge);
  }
  const connected = new Set<string>();
  paths.forEach((path, part) => path.slice(1).forEach((id, edge) => {
    if (!blockedPaths[part].has(edge)) {
      connected.add(path[edge]);
      connected.add(id);
    }
  }));
  for (const id of line.stations) if (!connected.has(id)) deferred.add(id);
  function blockedAt(id: string, offset: -1 | 1) {
    const edges = paths.flatMap((path, part) => path.flatMap((station, index) =>
      station === id && path[index + offset] ? [blockedPaths[part].has(offset === 1 ? index : index - 1)] : []));
    if (!edges.length) return !connected.size && Boolean(line.stations[line.stations.indexOf(id) + offset]);
    return edges.every(Boolean);
  }
  function reason(id: string) {
    const status = line.stationInfo?.(id).status;
    return status && status !== "open" ? status : reasons.get(id) ?? "deferred";
  }
  return { deferred, blockedAt, blockedPaths, reason };
}

export function validatePaths(id: string, stops: Config<"stations">) {
  const ids = new Set(stops.stations.map(stop => stop.id));
  if (ids.size !== stops.stations.length) throw new Error("Duplicate station: " + id);
  if (!stops.paths) return;
  const covered = new Set(stops.paths.flat());
  if (covered.size !== ids.size || [...ids].some(station => !covered.has(station))) throw new Error("Invalid paths: " + id);
  for (const path of stops.paths) {
    const loop = path[0] === path.at(-1);
    if (new Set(path).size !== path.length - Number(loop) || (loop && path.length < 4)) throw new Error("Invalid loop or repeated station: " + id);
  }
}

type NumberedLine = Pick<Route, "id" | "stations"> & { code?: string; stationNumbers?: Partial<Record<string, string>> };

export function stationNumber(line: NumberedLine, id: string) {
  const value = line.stationNumbers?.[id];
  return value && /^\d/.test(value) ? (line.code ?? line.id) + value : value;
}

export function validateNumbers(line: NumberedLine) {
  const seen = new Set<string>();
  for (const [id, code] of Object.entries(line.stationNumbers ?? {})) {
    const full = stationNumber(line, id);
    if (!line.stations.includes(id) || typeof code !== "string" || !full || code !== code.trim() || seen.has(full)) {
      throw new Error(`Invalid or duplicate station number: ${line.id}/${id}`);
    }
    seen.add(full);
  }
}
