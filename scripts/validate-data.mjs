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
assert.equal(gojatraRows.filter(route => !route.trainNumber?.value).length, 5, "Expected five Gojatra pair rows without a published train number");
assert.ok(gojatraRows.every(route => route.stops.every(stop => stop.stationId)), "Every Gojatra pair must retain both station IDs");
assert.ok(active.routes.every(route => ["bangladesh-railway-train-details", "official-ministry-press-release", "third-party-schedule-crosscheck"].includes(route.sourceType)), "Active route snapshot contains an unrecognised source type");
const thirdPartyRoutes = active.routes.filter(route => route.sourceType === "third-party-schedule-crosscheck");
assert.equal(thirdPartyRoutes.length, 2, "Expected Drutojan 757/758 third-party timetable snapshots");
assert.deepEqual(thirdPartyRoutes.map(route => route.trainNumber).sort(), ["757", "758"], "Expected only Drutojan 757 and 758 in third-party snapshots");
assert.ok(thirdPartyRoutes.every(route => route.verified === false && route.scheduleVerified === false), "Third-party schedules must never be marked officially verified");
assert.ok(thirdPartyRoutes.every(route => route.checkedOn === "2026-12-09" && route.stops.length === 24), "Drutojan snapshots must retain their check date and 24 listed stops");
assert.ok(thirdPartyRoutes.every(route => route.sourceUrl && Array.isArray(route.crossCheckUrls) && route.crossCheckUrls.length >= 2), "Third-party routes must retain primary and cross-check source URLs");
assert.ok(thirdPartyRoutes.every(route => /RailMate.*differs|RailMate.*differ/i.test(route.notes || "")), "Drutojan source conflicts must be documented; do not silently merge competing intermediate times");
const ministryRoutes = active.routes.filter(route => route.sourceType === "official-ministry-press-release");
assert.equal(ministryRoutes.length, 2, "Expected two official Pabna service routes");
assert.deepEqual(ministryRoutes.map(route => route.trainNumber).sort(), ["807", "808"], "Expected Pabna Godhuli 807 and Pabna Provati 808");
assert.ok(ministryRoutes.every(route => route.validFrom === "2026-11-20" && route.stops.length === 10), "Pabna service routes must retain the 20 November 2026 commercial start date and complete ordered stop list");

assert.equal(railo.stations.length, 255, "Railo embedded station catalogue count changed");
assert.equal(stationFile.stations.length, 243, "Railo separate station file count changed");
assert.equal(coaches.coachPlans.length, 2, "Railo coach-plan count changed");
assert.equal(coaches.availabilitySnapshots.length, 8, "Archived coach snapshot count changed");

assert.equal(active.routes.length, 32, "Active route snapshot count changed; review provenance");
assert.equal(active.routes.filter(route => route.completeness === "full").length, 30, "Expected 30 full ordered routes");
assert.equal(active.routes.filter(route => route.completeness === "partial").length, 2, "Expected 2 partial route records");
assert.equal(active.stations.length, 254, "Active station directory must contain 254 physical-station entries");
assert.equal(active.stations.filter(station => station.name?.bn).length, 254, "Expected Bangla display labels for all 254 active stations");
assert.equal(active.stations.filter(station => !station.name?.bn).length, 0, "Every active station must have a Bangla display label");
for (const id of ["gojatra-goaland-ghat", "netrokona-court", "sreenagar"]) {
  const station = active.stations.find(item => item.id === id);
  assert.ok(station?.name?.bn, `Missing Bangla display label for ${id}`);
  assert.ok(station.nameBnChecked === "2026-12-04", `Missing Bangla-label check date for ${id}`);
  assert.ok(station.nameBnSource, `Missing Bangla-label provenance for ${id}`);
}
assert.ok(active.excludedDirectoryEntries?.some(entry => entry.id === "gojatra-intercity"), "Non-station Intercity category must stay excluded from the directory");
const activeStationIds = new Set(active.stations.map(station => station.id));
for (const route of active.routes) {
  assert.ok(route.sourceUrl, `Route ${route.trainNumber} is missing a source URL`);
  assert.ok(route.serviceDate || route.validFrom || route.checkedOn, `Route ${route.trainNumber} is missing a service date, effective date, or source check date`);
  assert.ok(Array.isArray(route.stops) && route.stops.length > 1, `Route ${route.trainNumber} has no ordered stops`);
  for (const stop of route.stops) assert.ok(activeStationIds.has(stop.stationId), `Missing station ID ${stop.stationId}`);
}


// Validate the active dated route snapshot independently of the archived source.
const activeRoutes = active.routes;

const routeIds = new Set();
const activeTrainNumbers = new Set();
const timeToMinutes = (value) => {
  const match = String(value).match(/^(0?[1-9]|1[0-2]):([0-5]\d) (am|pm) BST$/i);
  if (!match) return null;
  return (Number(match[1]) % 12) * 60 + Number(match[2]) + (match[3].toLowerCase() === "pm" ? 720 : 0);
};
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

for (const route of activeRoutes) {
  const label = route.trainId || route.trainNumber || "unknown route";
  assert.ok(route.trainId && !routeIds.has(route.trainId), `Duplicate or missing active route ID: ${label}`);
  routeIds.add(route.trainId);
  assert.ok(/^\d{1,5}$/.test(String(route.trainNumber || "")), `Invalid train number on ${label}`);
  assert.ok(!activeTrainNumbers.has(String(route.trainNumber)), `Duplicate active train number: ${route.trainNumber}`);
  activeTrainNumbers.add(String(route.trainNumber));
  assert.ok(route.trainName?.en, `Missing English train name on ${label}`);
  assert.ok(route.sourceUrl && route.sourceUrl.startsWith("https://"), `Missing HTTPS source URL on ${label}`);
  assert.ok(["full", "partial"].includes(route.completeness), `Invalid completeness flag on ${label}`);
  assert.ok(validDate(route.serviceDate) || validDate(route.validFrom) || validDate(route.checkedOn), `Missing/invalid source date on ${label}`);
  assert.ok(Array.isArray(route.stops) && route.stops.length >= 2, `Route ${label} must have at least two stops`);

  if (route.sourceType === "third-party-schedule-crosscheck") {
    assert.equal(route.verified, false, `Third-party route ${label} cannot be officially verified`);
    assert.equal(route.scheduleVerified, false, `Third-party route ${label} cannot be marked schedule-verified`);
    assert.ok(Array.isArray(route.crossCheckUrls) && route.crossCheckUrls.length >= 2, `Third-party route ${label} needs cross-check URLs`);
  } else if (route.verified === true || route.scheduleVerified === true) {
    assert.ok(["bangladesh-railway-train-details", "official-ministry-press-release"].includes(route.sourceType), `Unapproved source cannot carry verified flags: ${label}`);
    assert.equal(route.verified, true, `Verified source route ${label} must keep verified=true`);
    assert.equal(route.scheduleVerified, true, `Verified source route ${label} must keep scheduleVerified=true`);
  }

  let previousTimeline = null;
  for (const [index, stop] of route.stops.entries()) {
    assert.ok(activeStationIds.has(stop.stationId), `Unknown station ${stop.stationId} on ${label}`);
    let arrival = stop.arrival == null ? null : timeToMinutes(stop.arrival);
    let departure = stop.departure == null ? null : timeToMinutes(stop.departure);
    if (stop.arrival != null) assert.notEqual(arrival, null, `Invalid arrival time on ${label} at stop ${index + 1}: ${stop.arrival}`);
    if (stop.departure != null) assert.notEqual(departure, null, `Invalid departure time on ${label} at stop ${index + 1}: ${stop.departure}`);
    if (arrival != null && departure != null) {
      if (departure < arrival) departure += 1440;
      assert.ok(departure >= arrival, `Departure precedes arrival on ${label} at stop ${index + 1}`);
    }
    let event = departure ?? arrival;
    if (event != null) {
      if (previousTimeline != null && event < previousTimeline) event += 1440;
      assert.ok(previousTimeline == null || event >= previousTimeline, `Non-monotonic stop times on ${label} at stop ${index + 1}`);
      previousTimeline = event;
    }
  }
}
assert.equal(activeRoutes.filter(route => route.completeness === "full").length, 30, "Expected 30 full active routes");
assert.equal(activeRoutes.filter(route => route.completeness === "partial").length, 2, "Expected two explicitly partial active routes");
assert.ok(activeRoutes.filter(route => route.completeness === "partial").every(route => route.verified === true), "Partial source records must retain their source-level verification flags but remain partial");

assert.ok(app.includes("renderStationDirectory"), "Searchable station directory UI missing");
assert.ok(adapter.includes("stationDirectory"), "Station directory adapter missing");
assert.ok(adapter.includes('route.completeness==="partial"'), "Partial route records must be excluded from route search");
assert.ok(!app.includes("availableSeats") && !app.includes("demoLayouts"), "Archived seat placeholders must not be shown as current UI data");
assert.ok(app.includes('fetch("/data/verified-routes.json"'), "Active official route snapshot must load into the planner");
assert.ok(app.includes("officialRouteSupplements().forEach") && app.includes("officialByNumber"), "Official ministry routes must be merged into the live schedule and fallback catalog");
assert.ok(app.includes('filter(t=>!officialNumbers.has(publishedTrainNumber(t)))'), "Official Pabna supplements must take precedence over archived Railo route matches");
assert.ok(app.includes('runsOn(t,date)!==false'), "Unknown operating days must remain explicitly searchable instead of being silently hidden");
assert.ok(app.includes('t.validFrom&&date<t.validFrom'), "Routes must not appear before their published commercial effective date");
assert.ok(app.includes("তারিখভিত্তিক চলাচল নিশ্চিত নয়"), "Unknown weekly off-days must be labelled as date-unconfirmed");

console.log(JSON.stringify({
  status: "PASS",
  activeVerifiedRoutes: active.routes.length,
  officialMinistryServiceRoutes: ministryRoutes.length,
  activeStations: active.stations.length,
  activeStationsWithBanglaLabels: active.stations.filter(station => station.name?.bn).length,
  railoTrainEntities: railo.trains.length,
  railoUniqueTrainNumbers: trainNumbers.size,
  railoRouteRows: routeRows,
  railoOfficialDetailRows: officialRows.length,
  gojatraStationPairRows: gojatraRows.length,
  uniqueGojatraDirectedPairs: new Set(gojatraPairKeys).size,
  railoStationFileRecords: stationFile.stations.length,
  archivedCoachPlans: coaches.coachPlans.length,
  archivedSeatSnapshots: coaches.availabilitySnapshots.length,
  policy: "Secondary station-pair rows and stale/demo seat data remain archived, not active route/availability claims."
}, null, 2));
