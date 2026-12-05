#!/usr/bin/env node
/** Validate the dated station-to-train lookup index. Structural/provenance checks only. */
import { readFile } from "node:fs/promises";
const [index, routes] = await Promise.all([
 readFile(new URL("../data/station-train-index.json", import.meta.url), "utf8").then(JSON.parse),
 readFile(new URL("../data/verified-routes.json", import.meta.url), "utf8").then(JSON.parse)
]);
const stationIds = new Set(routes.stations.map(s => s.id));
const errors = [];
if (!Array.isArray(index.stations) || !index.stations.length) errors.push("station index is empty");
const ids = new Set(); let records = 0; const trainNumbers = new Set();
for (const station of index.stations || []) {
 if (!station.id || !stationIds.has(station.id)) errors.push("unknown station id: " + station.id);
 if (ids.has(station.id)) errors.push("duplicate station id: " + station.id);
 ids.add(station.id);
 if (!Array.isArray(station.r)) errors.push("station has no records array: " + station.id);
 for (const row of station.r || []) {
  records++; trainNumbers.add(row.n);
  if (!String(row.n || "").split("/").every(part => /^[0-9]{1,5}$/.test(part))) errors.push("invalid train number at " + station.id);
  if (!row.t || !row.o || !row.u || !row.u.startsWith("https://gojatra.com/")) errors.push("missing train/neighbor/source at " + station.id);
  if (row.a && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(row.a)) errors.push("invalid arrival time at " + station.id);
  if (row.d && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(row.d)) errors.push("invalid departure time at " + station.id);
 }
}
if (!index.notice?.includes("not complete") || !index.checked) errors.push("secondary-source disclaimer/date missing");
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(JSON.stringify({status:"PASS",stations:ids.size,stationTrainRecords:records,distinctTrainNumbers:trainNumbers.size,checked:index.checked,source:"secondary timetable pairs; not complete routes"}));
