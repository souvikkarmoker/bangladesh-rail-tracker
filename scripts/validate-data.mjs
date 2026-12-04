import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const [active, railo, stationFile, coaches, app, adapter] = await Promise.all([
  json("data/verified-routes.json"),
  json("reference/railo-source/data/trains.json"),
  json("reference/railo-source/data/stations.json"),
  json("reference/railo-source/data/coaches.json"),
  readFile("app.js", "utf8"),
  readFile("railo-routes.js", "utf8")
]);

const routeRows = railo.trains.reduce((sum, train) => sum + (train.routes?.length || 0), 0);
const trainNumbers = new Set(railo.trains.flatMap(train => train.trainNumbers?.values || []));
const officialRows = railo.trains.flatMap(train => train.routes || []).filter(route => route.sourceType === "bangladesh-railway-train-details");
const gojatraRows = railo.trains.flatMap(train => train.routes || []).filter(route => route.sourceType === "gojatra-timetable");
const gojatraPairKeys = gojatraRows.map(route => {
  const [from, to] = route.stops || [];
  return [route.trainNumber?.value, from?.stationId, to?.stationId].join("|");
});


assert.equal(railo.trains.length, 347, "Railo source train entity count changed; review import notes");
assert.equal(trainNumbers.size, 172, "Railo source unique train-number count changed; review import notes");
assert.equal(routeRows, 1696, "Railo source route-row count changed; review import notes");
assert.equal(officialRows.length, 30, "Railo official-detail row count changed; review import notes");
assert.equal(gojatraRows.length, 1592, "Railo Gojatra station-pair row count changed; review import notes");
assert.ok(gojatraRows.every(route => Array.isArray(route.stops) && route.stops.length === 2), "Gojatra records must remain station pairs, not multi-stop routes");
assert.equal(new Set(gojatraPairKeys).size, gojatraPairKeys.length, "Duplicate Gojatra directed train/station pairs found; review source data");
assert.ok(active.routes.every(route => ["bangladesh-railway-train-details", "official-ministry-press-release"].includes(route.sourceType)), "Only approved official sources may enter the active route snapshot");\nconst ministryRoutes = active.routes.filter(route => route.sourceType === "official-ministry-press-release");\nassert.equal(ministryRoutes.length, 2, "Expected two official Pabna service routes");\nassert.deepEqual(ministryRoutes.map(route => route.trainNumber).sort(), ["807", "808"], "Expected Pabna Godhuli 807 and Pabna Provati 808");\nassert.ok(ministryRoutes.every(route => route.validFrom === "2026-11-19" && route.stops.length === 10), "Pabna service routes must retain effective date and complete ordered stop list");

assert.equal(railo.stations.length, 255, "Railo embedded station catalogue count changed");
assert.equal(stationFile.stations.length, 243, "Railo separate station file count changed");
assert.equal(coaches.coachPlans.length, 2, "Railo coach-plan count changed");
assert.equal(coaches.availabilitySnapshots.length, 8, "Archived coach snapshot count changed");

assert.equal(active.routes.length, 30, "Active route snapshot count changed; review provenance");
assert.equal(active.routes.filter(route => route.completeness === "full").length, 28, "Expected 28 full ordered routes");
assert.equal(active.routes.filter(route => route.completeness === "partial").length, 2, "Expected 2 partial route records");
assert.equal(active.stations.length, 254, "Active station directory must contain 254 physical-station entries");
assert.equal(active.stations.filter(station => station.name?.bn).length, 251, "Expected 251 Bangla station labels");
assert.equal(active.stations.filter(station => !station.name?.bn).length, 3, "Expected 3 English-only station labels");
assert.ok(active.excludedDirectoryEntries?.some(entry => entry.id === "gojatra-intercity"), "Non-station Intercity category must stay excluded from the directory");
const activeStationIds = new Set(active.stations.map(station => station.id));
for (const route of active.routes) {
  assert.ok(route.sourceUrl, `Route ${route.trainNumber} is missing a source URL`);
  assert.ok(route.serviceDate || route.validFrom, `Route ${route.trainNumber} is missing a service date or effective date`);
  assert.ok(Array.isArray(route.stops) && route.stops.length > 1, `Route ${route.trainNumber} has no ordered stops`);
  for (const stop of route.stops) assert.ok(activeStationIds.has(stop.stationId), `Missing station ID ${stop.stationId}`);
}
assert.ok(app.includes("renderStationDirectory"), "Searchable station directory UI missing");
assert.ok(adapter.includes("stationDirectory"), "Station directory adapter missing");
assert.ok(adapter.includes('route.completeness==="partial"'), "Partial route records must be excluded from route search");
assert.ok(!app.includes("availableSeats") && !app.includes("demoLayouts"), "Archived seat placeholders must not be shown as current UI data");

console.log(JSON.stringify({
  status: "PASS",
  activeVerifiedRoutes: active.routes.length,\n  officialMinistryServiceRoutes: ministryRoutes.length,
  activeStations: active.stations.length,
  railoTrainEntities: railo.trains.length,
  railoUniqueTrainNumbers: trainNumbers.size,
  railoRouteRows: routeRows,
  railoOfficialDetailRows: officialRows.length,\n  gojatraStationPairRows: gojatraRows.length,\n  uniqueGojatraDirectedPairs: new Set(gojatraPairKeys).size,
  railoStationFileRecords: stationFile.stations.length,
  archivedCoachPlans: coaches.coachPlans.length,
  archivedSeatSnapshots: coaches.availabilitySnapshots.length,
  policy: "Secondary station-pair rows and stale/demo seat data remain archived, not active route/availability claims."
}, null, 2));
