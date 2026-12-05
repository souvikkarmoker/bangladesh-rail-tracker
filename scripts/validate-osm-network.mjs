import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const station = JSON.parse(await readFile("data/osm-railway-stations-2026-11.geojson", "utf8"));
const manifest = JSON.parse(await readFile("data/osm-railway-network-manifest.json", "utf8"));
assert.equal(station.type, "FeatureCollection");
assert.equal(station.features.length, 444);
const ids = station.features.map(f => f.properties?.osm_id);
assert.equal(new Set(ids).size, 444, "Station OSM IDs must be unique");
for (const f of station.features) {
  assert.equal(f.geometry?.type, "Point");
  const [lon, lat] = f.geometry.coordinates || [];
  assert.ok(Number.isFinite(lon) && Number.isFinite(lat), "Station coordinates must be numeric");
  assert.ok(lon >= 87 && lon <= 93.5 && lat >= 20 && lat <= 27.5, "Station point outside Bangladesh dataset bounds");
}
let lines = 0;
const chunks = [];
for (let i = 1; i <= 10; i++) {
  const path = `data/osm-railway-lines/part-${String(i).padStart(2, "0")}.geojson`;
  const chunk = JSON.parse(await readFile(path, "utf8"));
  assert.equal(chunk.type, "FeatureCollection");
  assert.ok(chunk.features.length > 0);
  for (const f of chunk.features) {
    assert.equal(f.geometry?.type, "LineString");
    assert.ok(f.geometry.coordinates.length > 1);
    assert.equal(f.properties?.railway_group, "operating");
  }
  lines += chunk.features.length;
  chunks.push(chunk.features.length);
}
assert.equal(lines, 2875);
assert.equal(manifest.counts.stationsAndHalts, station.features.length);
assert.equal(manifest.counts.operatingRailwayInfrastructureFeatures, lines);
assert.equal(manifest.archiveSha256, "a0cbf69ec18b2af415ee9bb97cd67a29fd25624e83ace4dcdd281ccf2980af10");
console.log(JSON.stringify({ status: "PASS", stations: station.features.length, stationIdsUnique: true, banglaNames: station.features.filter(f => f.properties?.name_bn).length, englishNames: station.features.filter(f => f.properties?.name_en).length, operatingLineFeatures: lines, chunks, sourceChecksum: manifest.archiveSha256, licence: manifest.licence }, null, 2));
