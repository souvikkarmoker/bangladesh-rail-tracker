import test from "node:test";
import assert from "node:assert/strict";
import { haversineKm, isPlausibleMovement } from "../src/geo-validation.mjs";

test("haversine calculates a realistic Bangladesh-scale distance", () => {
  const km = haversineKm({ lat: 23.8103, lon: 90.4125 }, { lat: 24.3636, lon: 88.6241 });
  assert.ok(km > 180 && km < 190);
});

test("accepts a plausible short train movement", () => {
  const result = isPlausibleMovement(
    { lat: 23.8103, lon: 90.4125, accuracy_m: 20 },
    { lat: 23.8250, lon: 90.4125, accuracy_m: 20 },
    60_000
  );
  assert.equal(result.plausible, true);
});

test("rejects an impossible jump within one minute", () => {
  const result = isPlausibleMovement(
    { lat: 23.8103, lon: 90.4125, accuracy_m: 10 },
    { lat: 24.3636, lon: 88.6241, accuracy_m: 10 },
    60_000
  );
  assert.equal(result.plausible, false);
  assert.equal(result.reason, "implausible_speed");
});

test("accounts for reported GPS accuracy before rejecting", () => {
  const result = isPlausibleMovement(
    { lat: 23.8103, lon: 90.4125, accuracy_m: 1000 },
    { lat: 23.8103, lon: 90.4125, accuracy_m: 1000 },
    60_000
  );
  assert.equal(result.plausible, true);
});

test("does not infer continuous speed across a long reporting gap", () => {
  const result = isPlausibleMovement(
    { lat: 23.8103, lon: 90.4125, accuracy_m: 10 },
    { lat: 24.3636, lon: 88.6241, accuracy_m: 10 },
    11 * 60_000
  );
  assert.equal(result.plausible, true);
  assert.equal(result.reason, "gap_too_long_to_judge");
});

test("rejects invalid elapsed time", () => {
  const result = isPlausibleMovement(
    { lat: 23.8103, lon: 90.4125, accuracy_m: 10 },
    { lat: 23.8104, lon: 90.4125, accuracy_m: 10 },
    0
  );
  assert.equal(result.plausible, false);
});
