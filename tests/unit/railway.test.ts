import assert from "node:assert/strict";
import { test } from "node:test";
import { getLine, railwayDirectory, stationNumber, validateNumbers, openingStatus, resolveServices, servicesFor, transfersFor } from "../../src/lib/railway";
import { schemas } from "../../src/lib/railway/schemas";
import { validatePaths } from "../../src/lib/railway/topology";

const hoshino = getLine("HH");

test("single-letter badges precede multi-character line codes", () => {
  assert.deepEqual(railwayDirectory.slice(0, 5).map(line => line.id), ["XA", "XB", "XC", "XD", "AO"]);
});

const lines = [{ id: "A", stations: ["a", "b", "c", "d"] }, { id: "B", stations: ["f", "e", "d"] }];
const rapid = { line: "A", from: "a", to: "d", type: "rapid", stops: ["a", "c", "d"] };
const local = { line: "B", from: "d", to: "f", type: "local", stops: "all" };

test("branch closures do not block another branch or create a shortcut", () => {
  const branch = { ...lines[0], paths: [["a", "b", "c"], ["b", "d"]], deferredSections: [{ from: "b", to: "d" }] };
  const status = openingStatus(branch);
  assert.deepEqual([...status.deferred], ["d"]);
  assert.ok(status.blockedAt("d", -1));
  assert.ok(!status.blockedAt("b", 1));
  assert.throws(() => resolveServices([branch], [{ id: "invalid", example: false, segments: [{ ...rapid, stops: "all" }] }]));
});

test("skip lists work in reverse and cannot reference missing stations", () => {
  const segment = { ...rapid, from: "d", to: "a", stops: { mode: "except" as const, stations: ["c"] } };
  const service = { id: "reverse", example: false, segments: [segment] };
  assert.deepEqual(resolveServices(lines, [service])[0].segments[0].stops, ["d", "b", "a"]);
  segment.stops.stations.push("unknown");
  assert.throws(() => resolveServices(lines, [service]));
});

test("a loop repeats only its first station and translation fallback is explicit", () => {
  const stations = ["a", "b", "c"].map(id => ({ id }));
  const stops = schemas.stations.parse({ stations, paths: [["a", "b", "c", "a"]] });
  validatePaths("A", stops);
  assert.throws(() => validatePaths("A", { ...stops, paths: [["a", "b", "b", "c"]] }));
  const station = schemas.station.parse({ id: "sample", name: { "zh-Hans": "测试" } });
  assert.equal(station.name.en, "测试");
});

test("walk transfers retain their destination and reverse line", () => {
  assert.deepEqual(transfersFor("rokko-east", "HH").outside.map(entry => entry.station), ["late-pujiang", "egack"]);
  assert.deepEqual(transfersFor("late-pujiang", "MS").outside.map(entry => entry.line), ["HH"]);
});

test("HH service patterns match the supplied operation diagram", () => {
  const [local, rapid] = servicesFor("HH").map(item => item.segments[0]);
  assert.equal(hoshino.stations.length, 31);
  assert.equal(openingStatus(hoshino).deferred.size, 10);
  assert.deepEqual(local.stops, hoshino.stations.slice(6, 27));
  assert.deepEqual(rapid.stops.map(id => stationNumber(hoshino, id)),
    ["HH17", "HH19", "HH22", "HH24", "HH26", "HH28", "HH30", "HH33", "HH35", "HH37"]);
});

test("station numbers belong to the line and stay stable when stops change", () => {
  const first = { ...lines[0], stationNumbers: { d: "A04" } };
  const second = { ...lines[1], stationNumbers: { d: "B01" } };
  assert.equal(stationNumber({ ...first, stations: ["a", "d"] }, "d"), "A04");
  assert.equal(stationNumber(second, "d"), "B01");
  assert.equal(stationNumber(first, "a"), undefined);
  assert.throws(() => validateNumbers({ ...first, stationNumbers: { a: "A04", d: "A04" } }));
  assert.throws(() => validateNumbers({ ...first, stationNumbers: { z: "A09" } }));
});

test("station number suffixes are distinct and independent of stop order", () => {
  const route = { id: "XD", code: "D", stations: ["second", "first"], stationNumbers: { first: "10", second: "10a" } };
  validateNumbers(route);
  assert.deepEqual(route.stations.map(id => stationNumber(route, id)), ["D10a", "D10"]);
  assert.throws(() => validateNumbers({ ...route, stationNumbers: { first: "D10", second: "10" } }));
});

test("deferred stations allow passage but not boarding or departure", () => {
  const routes = [{ ...lines[0], deferredStations: ["c"] }, lines[1]];
  const result = resolveServices(routes, [
    { id: "through", example: true, segments: [rapid, local] },
    { id: "all", example: true, segments: [{ ...rapid, stops: "all" }] },
    { id: "short", example: true, segments: [{ ...rapid, from: "c", stops: "all" }] },
  ]);
  assert.deepEqual(result.map(item => item.segments[0].stops), [["a", "d"], ["a", "b", "d"]]);
});

test("deferred tracks block both directions and through services, not local turns", () => {
  const route = { ...lines[0], deferredSections: [{ from: "d", to: "b" }] };
  assert.deepEqual([...openingStatus(route).deferred], ["c", "d"]);
  const result = resolveServices([route, lines[1]], [
    { id: "through", example: true, segments: [rapid, local] },
    { id: "reverse", example: true, segments: [{ ...rapid, from: "d", to: "a", stops: "all" }] },
    { id: "turn", example: true, segments: [{ ...rapid, to: "b", stops: "all" }] },
    { id: "other", example: true, segments: [local] },
  ]);
  assert.deepEqual(result.map(item => item.id), ["turn", "other"]);
  assert.throws(() => openingStatus({ ...route, deferredStations: ["unknown"] }));
  assert.throws(() => openingStatus({ ...route, deferredSections: [{ from: "a", to: "z" }] }));
});

test("short turns coexist with through services changing type and direction", () => {
  const patterns = resolveServices(lines, [
    { id: "through", example: true, segments: [rapid, local] },
    { id: "short", example: true, segments: [{ ...local, to: "e" }] },
  ]);
  assert.deepEqual(patterns[0].segments.map(segment => segment.stops), [["a", "c", "d"], ["d", "e", "f"]]);
  assert.deepEqual(patterns[1].segments[0].stops, ["d", "e"]);
});

test("invalid stops, missing lines and disconnected services are rejected", () => {
  for (const segments of [[{ ...rapid, stops: ["a", "c", "b", "d"] }], [{ ...rapid, line: "missing" }], [rapid, { ...local, from: "e" }]]) {
    assert.throws(() => resolveServices(lines, [{ id: "invalid", example: true, segments }]));
  }
});
