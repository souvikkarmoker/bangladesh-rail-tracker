import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const data = JSON.parse(await readFile("data/railbd-train-details-candidates.json", "utf8"));
assert.equal(data.records.length, 40);
let stops = 0;
for (const route of data.records) {
  assert.ok(route.sourceUrl?.startsWith("https://app.rail.bd/trains/"));
  assert.equal(route.checkedOn, "2026-12-05");
  assert.equal(route.officiallyVerified, false);
  assert.equal(route.scheduleVerified, false);
  assert.ok(["secondary-detailed", "partial"].includes(route.completeness));
  assert.ok(["No", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(route.weeklyOffDay));
  assert.ok(Array.isArray(route.daysOff));
  let previous = 0;
  for (const stop of route.routeStops) {
    assert.ok(stop.sequence > previous, "Stop sequence must increase");
    previous = stop.sequence;
    assert.ok(stop.nameBn, "Every extracted stop needs a source display name");
    for (const key of ["arrival", "departure"]) {
      if (stop[key] !== null) assert.match(stop[key], /^(?:[01]?\d|2[0-3]):[0-5]\d$/);
    }
    stops++;
  }
  assert.equal(route.completeness, route.routeStops.length >= 3 ? "secondary-detailed" : "partial");
}
assert.equal(stops, 588);
assert.equal(data.records.filter(r => r.completeness === "secondary-detailed").length, 34);
assert.equal(data.records.filter(r => r.completeness === "partial").length, 6);
console.log(JSON.stringify({status:"PASS",records:data.records.length,positiveTrainNumbers:data.records.filter(r=>r.trainNumber).length,stopRows:stops,detailed:data.records.filter(r=>r.completeness==="secondary-detailed").length,partial:data.records.filter(r=>r.completeness==="partial").length,officiallyVerified:false},null,2));
