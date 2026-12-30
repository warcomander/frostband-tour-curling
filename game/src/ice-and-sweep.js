// ice-and-sweep.js — living ice: pebble wears, pace and curl creep up
// every end, sweepers tire, and the frost band they polish is measured.

import { iceReport } from './config-rinks.js';

export function iceForEnd(rink, end, stonesThrown) {
  const base = iceReport(rink, end);
  const traffic = Math.min(0.03, stonesThrown * 0.0016);
  return { pace: +(base.pace + traffic).toFixed(3),
    curl: +(base.curl + traffic * 1.4).toFixed(3), label: base.label,
    tempC: rink.tempC, pebble: Math.max(0.1, rink.pebble - end * 0.035) };
}
export function pebbleWear(rink, end) {
  return Math.round(Math.max(8, 100 - end * 8 - rink.pebble * 22));
}
export function runningBand(stones) {
  // Where stones have been running, the band polishes and quickens.
  const live = stones.filter(s => s.live);
  if (!live.length) return { z: 0, polish: 0 };
  const z = live.reduce((a, s) => a + s.z, 0) / live.length;
  return { z: +z.toFixed(2), polish: Math.min(1, live.length / 14) };
}
export function makeSweepers() {
  return { fatigue: 0, strokes: 0, lastSweepAt: 0 };
}
export function sweepStroke(sweepers, nowMs) {
  sweepers.strokes += 1;
  sweepers.fatigue = Math.min(0.75, sweepers.fatigue + 0.012);
  sweepers.lastSweepAt = nowMs;
  return sweepers;
}
export function sweepRecover(sweepers, dtSec) {
  sweepers.fatigue = Math.max(0, sweepers.fatigue - dtSec * 0.05);
  return sweepers;
}
export function brushTrailHeat(sweptSeconds) {
  // The amber band in the render brightens with real swept time.
  return Math.min(1, sweptSeconds / 3.2);
}
export function sweepCarryMetres(dryX, sweptX) {
  return +(sweptX - dryX).toFixed(2);
}
export function curlRead(ice, turn) {
  const cm = Math.round(ice.curl * 38);
  return `${turn > 0 ? 'in-turn' : 'out-turn'} curls ~${cm}cm late`;
}
export function weightWindowShift(rink, end) {
  // Ice quickens ~1.2% an end: the same weight travels further late.
  return +(1 + end * 0.012 + (rink.speed - 1) * 0.5).toFixed(3);
}
