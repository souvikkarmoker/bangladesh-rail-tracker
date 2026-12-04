#!/usr/bin/env node
/**
 * Validate a normalized route catalog before it is published.
 *
 * Usage:
 *   node scripts/validate-route-catalog.mjs path/to/catalog.json
 *
 * Expected shape:
 * {
 *   "stations": [{"id":"dhaka","name":{"en":"Dhaka"},"source":"..."}],
 *   "trains": [{
 *     "id":"train-701-dhaka-chattogram",
 *     "name":{"en":"Subarna Express"},
 *     "routes":[{
 *       "id":"route-701",
 *       "source":"https://...",
 *       "sourceType":"official|secondary|community",
 *       "serviceDate":"YYYY-MM-DD",
 *       "lastVerified":"YYYY-MM-DD",
 *       "verified":true,
 *       "stops":[{"stationId":"dhaka","arrival":null,"departure":"07:00"}]
 *     }]
 *   }]
 * }
 *
 * This validates structure and provenance, not the truth of timetable data.
 */
import { readFile } from "node:fs/promises";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/validate-route-catalog.mjs <catalog.json>");
  process.exit(2);
}

let catalog;
try {
  catalog = JSON.parse(await readFile(file, "utf8"));
} catch (error) {
  console.error(`Cannot read valid JSON from ${file}: ${error.message}`);
  process.exit(2);
}

const errors = [];
const warnings = [];
const stations = Array.isArray(catalog.stations) ? catalog.stations : [];
const trains = Array.isArray(catalog.trains) ? catalog.trains : [];
if (!Array.isArray(catalog.stations)) errors.push("stations must be an array");
if (!Array.isArray(catalog.trains)) errors.push("trains must be an array");

const stationIds = new Set();
for (const [index, station] of stations.entries()) {
  if (!station || typeof station.id !== "string" || !station.id.trim()) {
    errors.push(`stations[${index}] has no valid id`);
    continue;
  }
  if (stationIds.has(station.id)) errors.push(`duplicate station id: ${station.id}`);
  stationIds.add(station.id);
  if (!station.source) warnings.push(`station ${station.id} has no source`);
}

const trainIds = new Set();
const routeIds = new Set();
let routeCount = 0;
let stopCount = 0;
for (const [trainIndex, train] of trains.entries()) {
  if (!train || typeof train.id !== "string" || !train.id.trim()) {
    errors.push(`trains[${trainIndex}] has no valid id`);
    continue;
  }
  if (trainIds.has(train.id)) errors.push(`duplicate train id: ${train.id}`);
  trainIds.add(train.id);
  if (!Array.isArray(train.routes)) {
    warnings.push(`train ${train.id} has no routes array`);
    continue;
  }

  for (const [routeIndex, route] of train.routes.entries()) {
    routeCount++;
    const label = route?.id || `${train.id}.routes[${routeIndex}]`;
    if (!route || typeof route.id !== "string" || !route.id.trim()) {
      errors.push(`${label} has no valid id`);
      continue;
    }
    if (routeIds.has(route.id)) errors.push(`duplicate route id: ${route.id}`);
    routeIds.add(route.id);
    if (!route.source && !route.sourceUrl) warnings.push(`route ${label} has no source URL`);
    if (!route.sourceType) warnings.push(`route ${label} has no sourceType`);
    if (!route.lastVerified && !route.checkedOn) warnings.push(`route ${label} has no verification date`);
    if (route.verified === true && !route.source && !route.sourceUrl) {
      errors.push(`route ${label} is marked verified but has no source`);
    }
    if (!Array.isArray(route.stops) || route.stops.length < 2) {
      errors.push(`route ${label} must contain at least two stops`);
      continue;
    }

    const seenInRoute = new Set();
    for (const [stopIndex, stop] of route.stops.entries()) {
      stopCount++;
      if (!stop || typeof stop.stationId !== "string" || !stop.stationId.trim()) {
        errors.push(`route ${label} stop[${stopIndex}] has no stationId`);
        continue;
      }
      if (!stationIds.has(stop.stationId)) {
        errors.push(`route ${label} references unknown station: ${stop.stationId}`);
      }
      if (seenInRoute.has(stop.stationId)) {
        warnings.push(`route ${label} repeats station ${stop.stationId}; verify loop/duplicate`);
      }
      seenInRoute.add(stop.stationId);
      for (const key of ["arrival", "departure"]) {
        const value = stop[key];
        if (value != null && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(String(value))) {
          errors.push(`route ${label} stop ${stop.stationId} has invalid ${key} time: ${value}`);
        }
      }
    }
  }
}

console.log(`Stations: ${stations.length}; trains: ${trains.length}; routes: ${routeCount}; stops: ${stopCount}`);
for (const warning of warnings) console.warn(`WARN: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s) and ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`Validation passed with ${warnings.length} warning(s). Structural checks only; source accuracy is not certified.`);
