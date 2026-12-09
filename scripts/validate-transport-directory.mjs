import fs from "node:fs";

const data = JSON.parse(fs.readFileSync(new URL("../data/transport-directory.json", import.meta.url), "utf8"));
const errors = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };

assert(data.schemaVersion === 1, "transport directory schemaVersion must be 1");
assert(/^20\d{2}-\d{2}-\d{2}$/.test(data.checkedOn || ""), "checkedOn must be an ISO date");
assert(Array.isArray(data.bus?.operators) && data.bus.operators.length > 0, "bus operators are required");
assert(Array.isArray(data.bus?.routes) && data.bus.routes.length > 0, "bus route suggestions are required");
for (const route of data.bus.routes || []) {
  assert(route.from && route.to, "each bus route needs origin and destination");
  assert(route.bookingUrl?.startsWith("https://"), `bus route ${route.from} → ${route.to} needs an HTTPS booking link`);
}
const airports = data.air?.airports || [];
const codes = airports.map(airport => airport.code);
assert(airports.length > 0, "airports are required");
assert(new Set(codes).size === codes.length, "airport IATA codes must be unique");
for (const airport of airports) {
  assert(/^[A-Z]{3}$/.test(airport.code || ""), `invalid IATA code: ${airport.code}`);
  assert(airport.name && airport.city, `airport ${airport.code} needs name and city`);
  assert(airport.url?.startsWith("https://") || airport.url?.startsWith("http://"), `airport ${airport.code} needs an official information URL`);
}
assert(codes.includes("DAC"), "Dhaka airport (DAC) must exist for HSIA FIDS routing");
const expectedViews = ["international:departures", "international:arrivals", "domestic:departures", "domestic:arrivals"];
const actualViews = (data.air?.fidsViews || []).map(view => `${view.scope}:${view.movement}`);
for (const view of expectedViews) assert(actualViews.includes(view), `missing HSIA FIDS view: ${view}`);
for (const view of data.air?.fidsViews || []) assert(view.url?.startsWith("https://www.hsia.gov.bd/flight-info/"), `FIDS URL must point to HSIA: ${view.url}`);
assert(data.air?.fidsCoverageNote?.includes("DAC"), "FIDS coverage limitation for DAC must be documented");
assert(data.bus?.apiPartner?.status === "partnership-required", "bus API must remain marked as partnership-required until authorized");
assert(data.bus?.apiPartner?.note?.includes("not connected"), "bus API connection status must be explicit");
if (errors.length) {
  console.error("Transport directory validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log(`Transport directory validation passed: ${airports.length} airports, ${data.bus.routes.length} route suggestions, ${data.air.fidsViews.length} HSIA FIDS views.`);
