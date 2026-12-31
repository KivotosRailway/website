import type { Config } from "./schemas";
import { openingStatus, type Route } from "./topology";

type Transfer = { line: string; station?: string; exit?: boolean; fromLines?: string[] };

export function buildConnections(lines: Route[], transfers: Config<"transfers">[], external: string[], compareCodes: (first: string, second: string) => number) {
  const connections = new Map<string, Transfer[]>();
  const members = new Map<string, string[]>();
  const open = (id: string, code: string) => connections.get(id)?.some(entry => entry.line === code && !entry.exit && !entry.station);
  for (const route of lines) {
    const { deferred } = openingStatus(route);
    for (const id of route.stations) {
      members.set(id, [...members.get(id) ?? [], route.id]);
      if (!connections.has(id)) connections.set(id, []);
      if (!deferred.has(id)) connections.get(id)!.push({ line: route.id });
    }
  }
  for (const { station, connections: links } of transfers) {
    const source = members.get(station);
    if (!source) throw new Error("Unknown transfer station: " + station);
    for (const link of links) {
      const { type, lines: targets, fromLines, reverseLines, to } = link;
      if ((type === "walk") !== Boolean(to) || to === station || fromLines?.some(code => !source.includes(code)) ||
        reverseLines?.some(code => !source.includes(code)) || (reverseLines && !to)) throw new Error("Invalid transfer: " + station);
      const destination = to ?? station;
      for (const code of targets) {
        if (type === "external" ? !external.includes(code) : !members.get(destination)?.includes(code)) {
          throw new Error("Invalid transfer destination: " + destination + "/" + code);
        }
        if (type === "external" || open(destination, code)) {
          connections.get(station)!.push({ line: code, station: to, exit: !to, fromLines });
        }
      }
      if (type === "external" || link.oneWay) continue;
      for (const code of reverseLines ?? fromLines ?? source) {
        if (open(station, code)) connections.get(destination)!.push({ line: code, station: to ? station : undefined,
          exit: !to, fromLines: to && !fromLines ? undefined : targets });
      }
    }
  }
  return function transfersFor(id: string, current: string) {
    const direct = new Map<string, Transfer>();
    const outside = new Map<string, Transfer>();
    for (const entry of connections.get(id) ?? []) {
      if (entry.line === current || (entry.fromLines && !entry.fromLines.includes(current))) continue;
      const group = entry.station || entry.exit ? outside : direct;
      group.set(entry.line, entry);
    }
    for (const code of outside.keys()) direct.delete(code);
    const sorted = (group: Map<string, Transfer>) => [...group.values()].sort((first, second) => compareCodes(first.line, second.line));
    return { direct: sorted(direct), outside: sorted(outside) };
  };
}
