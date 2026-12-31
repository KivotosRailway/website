import { byId } from "./loader";
import { interval, openingStatus, type Route } from "./topology";
import type { Service } from "./schemas";

type Segment = Service["segments"][number];
type Pattern = Omit<Service, "segments"> & { segments: (Omit<Segment, "type" | "stops"> & { type: string; stops: Segment["stops"] | string })[] };

export function resolveServices<Line extends Route>(routes: Line[], patterns: Pattern[]) {
  const getLine = byId(routes, "line");
  const status = new Map(routes.map(line => [line.id, openingStatus(line)]));
  byId(patterns, "service");
  return patterns.map(service => {
    if (!service.segments.length) throw new Error(`Empty service: ${service.id}`);
    const segments = service.segments.map((segment, index) => {
      const line = getLine(segment.line);
      const { part, low, high, ids: path } = interval(line, segment);
      if (index && service.segments[index - 1].to !== segment.from) throw new Error(`Disconnected service: ${service.id}`);
      const selection = segment.stops;
      const skip = typeof selection === "object" && !Array.isArray(selection) ? selection.stations : [];
      if (skip.some(id => !path.includes(id))) throw new Error("Unknown skipped station: " + service.id);
      const stops = selection === "all" || typeof selection === "object" && !Array.isArray(selection)
        ? path.filter(id => !skip.includes(id)) : selection;
      if (!Array.isArray(stops) || stops[0] !== segment.from || stops.at(-1) !== segment.to ||
          stops.some((id, position) => position > 0 && path.indexOf(id) <= path.indexOf(stops[position - 1]))) {
        throw new Error(`Invalid stop order: ${service.id}`);
      }
      if (segment.type !== "local" && segment.type !== "rapid") throw new Error(`Invalid train type: ${segment.type}`);
      const { deferred, blockedPaths } = status.get(line.id)!;
      const unavailable = deferred.has(segment.from) || deferred.has(segment.to) ||
        [...blockedPaths[part]].some(edge => edge >= low && edge < high);
      return { line, part, low, high, type: segment.type as "local" | "rapid", unavailable, stops: stops.filter(id => !deferred.has(id)) };
    });
    return { ...service, segments };
  }).filter(service => !service.segments.some(segment => segment.unavailable));
}
