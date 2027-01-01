import { locales, type Locale } from "@/lib/i18n";
import hm from "@/data/railway/HM/line.json";
import uw from "@/data/railway/UW/line.json";
import { byId, loadRailway } from "./loader";
import { validateNumbers, validatePaths } from "./topology";
import { resolveServices } from "./services";
import { buildConnections } from "./connections";

export { linePaths, neighbours, openingStatus, stationNumber, validateNumbers } from "./topology";
export { resolveServices } from "./services";
export const networkMap = "/media/railway/network.png";
export const railwayArticles = [hm, uw];
const data = loadRailway();
export const warnings = data.warnings;
export const operators = data.operators;
export const getStation = byId(data.stations, "station");
const getOperator = byId(operators, "operator");
export const symbols = Object.fromEntries([...data.external, ...data.routes.map(({ line }) => ({
  id: line.id, ...line.badge, text: line.code,
}))].map(icon => [icon.id, icon]));
const displayCode = (id: string) => symbols[id]?.text ?? id;
function compareCodes(first: string, second: string) {
  const left = displayCode(first);
  const right = displayCode(second);
  const priority = Number(/^[a-z]$/i.test(right)) - Number(/^[a-z]$/i.test(left));
  return priority || left.localeCompare(right, "en");
}
const alphabetic = (first: { id: string }, second: { id: string }) => compareCodes(first.id, second.id);

export const lines = data.routes.map(({ line, stops, history, gallery, services }) => {
  const { id, slug, links } = line;
  const operator = getOperator(line.operator);
  const stories = Object.fromEntries(locales.map(locale => [locale, {
    title: line.name[locale], description: (line.description ?? operator.name)[locale],
  }])) as Record<Locale, { title: string; description: string }>;
  validatePaths(id, stops);
  const stations = stops.stations.map(stop => stop.id);
  const stationInfo = byId(stops.stations, id + " station");
  const stationNumbers = Object.fromEntries(stops.stations.flatMap(stop => stop.number ? [[stop.id, stop.number]] : []));
  validateNumbers({ id, code: line.code, stations, stationNumbers });
  stations.forEach(getStation);
  for (const station of line.coverStation ? [line.coverStation, ...gallery] : gallery) {
    if (!stations.includes(station) || !getStation(station).photo) throw new Error("Invalid photo: " + id + "/" + station);
  }
  if (services.some(service => service.segments[0].line !== id)) throw new Error("Wrong starting line: " + id);
  return { ...line, href: "/railway/" + slug, stories, color: line.badge.color, history, gallery,
    stations, stationNumbers, stationInfo, paths: stops.paths,
    deferredStations: stops.stations.filter(stop => stop.status !== "open").map(stop => stop.id),
    deferredSections: stops.sections.filter(section => section.status !== "open"),
    routeCard: links?.diagram ?? networkMap, original: links?.original, report: links?.report };
}).sort(alphabetic);

export const railwayDirectory = lines;
export const getLine = byId(lines, "line");
byId([...lines.map(line => ({ id: line.code })), ...data.external.map(icon => ({ id: icon.text ?? icon.id }))], "badge");
byId([...lines.map(line => ({ id: line.id })), ...data.external], "symbol");
byId(lines.map(line => ({ id: line.slug })), "slug");
export const stationIds = [...new Set(lines.flatMap(line => line.stations))];
for (const station of data.stations) if (!stationIds.includes(station.id)) warnings.add("未使用的车站：" + station.id);
const patterns = resolveServices(lines, data.routes.flatMap(route => route.services));
export function servicesFor(id: string) {
  return patterns.filter(service => service.segments.some(segment => segment.line.id === id));
}
export const transfersFor = buildConnections(lines, data.transfers, data.external.map(icon => icon.id), compareCodes);
export function stationPath(id: string) {
  return "/railway/stations/" + id;
}
