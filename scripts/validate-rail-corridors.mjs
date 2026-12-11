// Validate candidate Bangladesh rail-line GeoJSON before any corridor review.
// This validates data shape and geographic plausibility only; it does NOT certify
// that a line is operational, current, or associated with a particular train.
const BOUNDS = { minLon: 88.0, maxLon: 92.8, minLat: 20.5, maxLat: 26.8 };

function validatePosition(position) {
  return Array.isArray(position)
    && position.length >= 2
    && Number.isFinite(position[0])
    && Number.isFinite(position[1])
    && position[0] >= BOUNDS.minLon && position[0] <= BOUNDS.maxLon
    && position[1] >= BOUNDS.minLat && position[1] <= BOUNDS.maxLat;
}

function validateLine(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return { ok: false, reason: "line_requires_at_least_two_positions" };
  }
  for (const position of coordinates) {
    if (!validatePosition(position)) return { ok: false, reason: "invalid_or_out_of_bounds_position" };
  }
  let distinct = false;
  const first = coordinates[0];
  for (const point of coordinates.slice(1)) {
    if (point[0] !== first[0] || point[1] !== first[1]) { distinct = true; break; }
  }
  if (!distinct) return { ok: false, reason: "zero_length_line" };
  return { ok: true };
}

export function validateRailCorridors(featureCollection) {
  const errors = [];
  if (!featureCollection || featureCollection.type !== "FeatureCollection" || !Array.isArray(featureCollection.features)) {
    return { ok: false, featureCount: 0, accepted: 0, rejected: 0, errors: ["not_a_feature_collection"] };
  }
  let accepted = 0;
  const ids = new Set();
  featureCollection.features.forEach((feature, index) => {
    const fail = reason => errors.push({ index, reason });
    if (!feature || feature.type !== "Feature" || !feature.geometry) { fail("invalid_feature"); return; }
    const id = feature.id ?? feature.properties?.osm_id ?? feature.properties?.id;
    if (id !== undefined) {
      const key = String(id);
      if (ids.has(key)) { fail("duplicate_feature_id"); return; }
      ids.add(key);
    }
    const geometry = feature.geometry;
    let lines;
    if (geometry.type === "LineString") lines = [geometry.coordinates];
    else if (geometry.type === "MultiLineString") lines = geometry.coordinates;
    else { fail("unsupported_geometry_type"); return; }
    if (!Array.isArray(lines) || lines.length === 0) { fail("empty_line_geometry"); return; }
    for (const line of lines) {
      const result = validateLine(line);
      if (!result.ok) { fail(result.reason); return; }
    }
    accepted += 1;
  });
  return {
    ok: errors.length === 0 && accepted > 0,
    featureCount: featureCollection.features.length,
    accepted,
    rejected: featureCollection.features.length - accepted,
    bounds: BOUNDS,
    errors
  };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const fs = await import("node:fs/promises");
  const path = process.argv[2];
  if (!path) {
    console.error("Usage: node scripts/validate-rail-corridors.mjs <candidate.geojson>");
    process.exitCode = 2;
  } else {
    try {
      const data = JSON.parse(await fs.readFile(path, "utf8"));
      const result = validateRailCorridors(data);
      console.log(JSON.stringify(result, null, 2));
      if (!result.ok) process.exitCode = 1;
    } catch (error) {
      console.error(`Could not validate GeoJSON: ${error.message}`);
      process.exitCode = 2;
    }
  }
}
