// stone-physics.js — slide, curl, sweep bend/carry, collisions.
// Pure 2D on sheet coordinates (x down-sheet, z across), stepped at a
// fixed dt so the same throw always rests in the same place.

import { SHEET } from './config-rinks.js';

export const DT = 1 / 240;
const BASE_DRAG = 0.46;          // ice friction, m/s^2 at rink speed 1
const CURL_ACCEL = 0.030;         // lateral bend as the stone slows
const SWEEP_DRAG_CUT = 0.16;      // sweeping melts drag by up to 34%
const SWEEP_BEND = 0.016;         // ...and pushes the line sideways
const REST_SPEED = 0.045;

export function makeStone(team, x, z) {
  return { team, x, z, vx: 0, vz: 0, spin: 1, moving: false,
    live: true, swept: 0, trail: [] };
}

// weight 8..16 (draw..peel), line = aim offset in metres at the house,
// turn +1 in-turn / -1 out-turn. Returns the stone in motion.
export function throwStone(stone, weight, line, turn) {
  const dist = SHEET.houseX - SHEET.hackX;
  stone.x = SHEET.hackX; stone.z = 0;
  stone.vx = weight * 0.42;
  stone.vz = (line / dist) * stone.vx;
  stone.spin = turn; stone.moving = true; stone.swept = 0;
  stone.trail = [{ x: stone.x, z: stone.z }];
  return stone;
}

export function stepStone(s, ice, sweeping, fatigue = 0) {
  if (!s.moving) return s;
  const speed = Math.hypot(s.vx, s.vz);
  const sweepPower = sweeping ? Math.max(0.25, 1 - fatigue) : 0;
  const drag = (BASE_DRAG / ice.pace) * (1 - SWEEP_DRAG_CUT * sweepPower);
  // Curl grows as speed falls: the late bend that beats a centre guard.
  const curlNow = CURL_ACCEL * ice.curl * s.spin *
    Math.min(1.6, 1.15 / Math.max(0.55, speed));
  const bendNow = SWEEP_BEND * sweepPower * s.spin;
  s.vz += (curlNow + bendNow) * DT;
  const decel = drag * DT;
  const scale = Math.max(0, speed - decel) / Math.max(speed, 1e-6);
  s.vx *= scale; s.vz *= scale;
  s.x += s.vx * DT; s.z += s.vz * DT;
  if (sweeping) s.swept += DT;
  if (s.trail.length === 0 ||
      Math.hypot(s.x - s.trail[s.trail.length - 1].x,
                 s.z - s.trail[s.trail.length - 1].z) > 0.22) {
    s.trail.push({ x: s.x, z: s.z });
  }
  if (Math.hypot(s.vx, s.vz) < REST_SPEED || s.x > SHEET.length / 2) {
    s.moving = false; s.vx = 0; s.vz = 0;
  }
  return s;
}

// Elastic-ish granite contact: momentum splits along the line of centres,
// a whisper of energy dies as the clack. Returns impact strength 0..1.
export function collideStones(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const d = Math.hypot(dx, dz), min = SHEET.stoneR * 2;
  if (d === 0 || d >= min) return 0;
  const nx = dx / d, nz = dz / d, overlap = (min - d) / 2;
  a.x -= nx * overlap; a.z -= nz * overlap;
  b.x += nx * overlap; b.z += nz * overlap;
  const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (rel <= 0) return 0;
  const restitution = 0.94;
  const impulse = rel * (1 + restitution) / 2;
  a.vx -= impulse * nx; a.vz -= impulse * nz;
  b.vx += impulse * nx; b.vz += impulse * nz;
  b.moving = true;
  if (Math.hypot(a.vx, a.vz) < REST_SPEED) { a.moving = false; }
  return Math.min(1, rel / 3.2);
}

export function simulateThrow(weight, line, turn, ice, sweepFrom = null) {
  const s = throwStone(makeStone('you', 0, 0), weight, line, turn);
  let guard = 0;
  while (s.moving && guard++ < 240 * 30) {
    stepStone(s, ice, sweepFrom !== null && s.x >= sweepFrom);
  }
  return s;
}

// The title numbers, measured from this physics, not invented:
// same draw weight, swept from the hog line vs never swept.
export function measureSweepEffect(ice) {
  const dry = simulateThrow(10.7, -0.9, 1, ice, null);
  const swept = simulateThrow(10.7, -0.9, 1, ice, SHEET.hogFarX - 3);
  return {
    bendCm: Math.round(Math.abs(swept.z - dry.z) * 100),
    carryPct: Math.round(((swept.x - SHEET.hackX) /
      Math.max(0.1, dry.x - SHEET.hackX) - 1) * 100),
    dryRest: { x: +dry.x.toFixed(2), z: +dry.z.toFixed(2) },
    sweptRest: { x: +swept.x.toFixed(2), z: +swept.z.toFixed(2) },
  };
}

export function predictedLine(weight, line, turn, ice, sweeping) {
  const s = throwStone(makeStone('ghost', 0, 0), weight, line, turn);
  const pts = [];
  let guard = 0;
  while (s.moving && guard++ < 240 * 30) {
    stepStone(s, ice, sweeping && s.x > SHEET.hogFarX - 3);
    if (guard % 36 === 0) pts.push({ x: s.x, z: s.z });
  }
  pts.push({ x: s.x, z: s.z });
  return pts;
}

export function distanceToButton(s) {
  return Math.hypot(s.x - SHEET.houseX, s.z);
}
export function inHouse(s) {
  return distanceToButton(s) <= SHEET.houseR + SHEET.stoneR;
}
export function weightForTarget(targetX, ice) {
  // Invert the drag model: v^2 = 2 * drag * distance, in weight units.
  const dist = Math.max(4, targetX - SHEET.hackX);
  const v = Math.sqrt(2 * (BASE_DRAG / ice.pace) * dist);
  return +(v / 0.42).toFixed(2);
}
