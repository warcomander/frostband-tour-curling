// ai-skip.js — rival skips read the house and choose by personality:
// aggressive skips peel and hit, touch skips draw and freeze, and
// nerve decides whether the last stone holds its line.

import { SHEET } from './config-rinks.js';
import { centreGuard, countingStones, shotStone } from './rules-scoring.js';
import { callById, weightWindow } from './shot-calls.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function readHouse(stones) {
  const shot = shotStone(stones);
  const count = countingStones(stones);
  return { shotTeam: shot ? shot.team : null, counting: count.count,
    guard: centreGuard(stones),
    yourStones: stones.filter(s => s.live && s.team === 'you').length,
    rivalStones: stones.filter(s => s.live && s.team === 'rival').length };
}

export function chooseRivalCall(skip, stones, end, stonesLeft, diff) {
  const read = readHouse(stones);
  const lastStone = stonesLeft <= 1;
  if (read.shotTeam === 'you' && read.guard && skip.aggression > 0.7) return 'peel';
  if (read.shotTeam === 'you' && !read.guard) return skip.aggression > 0.55 ? 'takeout' : 'freeze';
  if (read.shotTeam === 'rival' && read.counting >= 2) return 'guard';
  if (lastStone && diff >= 0) return skip.touch > 0.85 ? 'draw' : 'takeout';
  if (end >= 8 && diff < 0) return 'draw';
  return skip.touch > skip.aggression ? 'draw' : 'guard';
}

export function rivalThrow(skip, stones, end, stonesLeft, diff, ice, throwIndex) {
  const call = callById(chooseRivalCall(skip, stones, end, stonesLeft, diff));
  const rand = rng(skip.seed + throwIndex * 7919 + end * 104729);
  const nerveShake = stonesLeft <= 1 ? (1 - skip.nerve) * 0.5 : 0;
  const touchError = (1 - skip.touch) * 0.55 + nerveShake;
  const win = weightWindow(call, ice);
  const weight = win.centre + (rand() - 0.5) * 2 * touchError;
  const shot = shotStone(stones);
  let line = 0;
  if (call.id === 'takeout' || call.id === 'freeze') line = shot ? shot.z : 0;
  if (call.id === 'draw') line = -0.85 + (rand() - 0.5) * touchError;
  if (call.id === 'guard') line = (rand() - 0.5) * 0.4;
  if (call.id === 'peel') { const g = centreGuard(stones); line = g ? g.z : 0; }
  return { call, weight: +weight.toFixed(2), line: +line.toFixed(2),
    turn: rand() > 0.5 ? 1 : -1, sweep: skip.sweep };
}

export function stealWatch(stones, hammerTeam) {
  const c = countingStones(stones);
  return c.team && c.team !== hammerTeam && c.count >= 1;
}
export function blankEndValue(end, diff, hammerTeam) {
  // Blanking keeps hammer: worth more late, worthless when chasing.
  return hammerTeam === 'you' && end < 9 && diff >= -1;
}
export function buttonBait(stones) {
  const shot = shotStone(stones);
  return shot && Math.hypot(shot.x - SHEET.houseX, shot.z) < 0.5;
}
