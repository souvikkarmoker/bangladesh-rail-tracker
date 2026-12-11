import test from "node:test";
import assert from "node:assert/strict";
import { validateRailCorridors } from "../validate-rail-corridors.mjs";

const line = [[90.0, 23.0], [90.01, 23.01]];

test("accepts valid Bangladesh LineString features", () => {
  const result = validateRailCorridors({ type: "FeatureCollection", features: [{ type: "Feature", id: "a", properties: {}, geometry: { type: "LineString", coordinates: line } }] });
  assert.equal(result.ok, true);
  assert.equal(result.accepted, 1);
});

test("accepts valid MultiLineString features", () => {
  const result = validateRailCorridors({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: [line, [[91, 24], [91.01, 24.01]]] } }] });
  assert.equal(result.ok, true);
});

test("rejects coordinates outside Bangladesh bounds", () => {
  const result = validateRailCorridors({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[90, 23], [120, 30]] } }] });
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].reason, "invalid_or_out_of_bounds_position");
});

test("rejects points and other non-line geometry", () => {
  const result = validateRailCorridors({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [90, 23] } }] });
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].reason, "unsupported_geometry_type");
});

test("rejects duplicate feature identifiers", () => {
  const feature = id => ({ type: "Feature", id, properties: {}, geometry: { type: "LineString", coordinates: line } });
  const result = validateRailCorridors({ type: "FeatureCollection", features: [feature("same"), feature("same")] });
  assert.equal(result.accepted, 1);
  assert.equal(result.rejected, 1);
  assert.equal(result.errors[0].reason, "duplicate_feature_id");
});

test("rejects zero-length lines and malformed collections", () => {
  const result = validateRailCorridors({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[90, 23], [90, 23]] } }] });
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].reason, "zero_length_line");
  assert.equal(validateRailCorridors({ type: "Feature", features: [] }).ok, false);
});
