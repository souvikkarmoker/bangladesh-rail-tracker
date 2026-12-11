const EARTH_RADIUS_KM = 6371.0088;
const MAX_TRAIN_SPEED_KMH = 180;
const MAX_CONTINUOUS_GAP_MS = 10 * 60 * 1000;

export function haversineKm(a, b) {
  const rad = (degrees) => degrees * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const lat1 = rad(a.lat);
  const lat2 = rad(b.lat);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, h)));
}

// Conservative plausibility guard, not proof that a report belongs to a train.
// When the reporting gap is long, do not infer a continuous journey speed.
export function isPlausibleMovement(previous, current, elapsedMs) {
  if (!previous || !current) return { plausible: true, reason: "no_previous_fix" };
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return { plausible: false, reason: "invalid_elapsed_time" };
  }
  if (elapsedMs > MAX_CONTINUOUS_GAP_MS) {
    return { plausible: true, reason: "gap_too_long_to_judge" };
  }

  const distanceKm = haversineKm(previous, current);
  const uncertaintyKm = (
    Math.max(0, Number(previous.accuracy_m) || 0)
    + Math.max(0, Number(current.accuracy_m) || 0)
  ) / 1000;
  const minimumDistanceKm = Math.max(0, distanceKm - uncertaintyKm);
  const elapsedHours = elapsedMs / 3600000;
  const impliedSpeedKmh = minimumDistanceKm / elapsedHours;

  return {
    plausible: impliedSpeedKmh <= MAX_TRAIN_SPEED_KMH,
    reason: impliedSpeedKmh <= MAX_TRAIN_SPEED_KMH ? "within_speed_guard" : "implausible_speed",
    distance_km: Number(distanceKm.toFixed(3)),
    minimum_distance_km: Number(minimumDistanceKm.toFixed(3)),
    implied_speed_kmh: Number(impliedSpeedKmh.toFixed(1)),
    max_speed_kmh: MAX_TRAIN_SPEED_KMH
  };
}
