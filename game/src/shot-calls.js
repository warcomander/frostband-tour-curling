// shot-calls.js — six calls the skip can make, each with its weight
// window, target and risk. The rail in the HUD is built from this list.

import { SHEET } from './config-rinks.js';
import { weightForTarget } from './stone-physics.js';

export const SHOT_CALLS = [
  { id: 'draw', name: 'DRAW', hint: 'settle on the button', key: '1',
    targetX: SHEET.houseX, weightBias: 0, risk: 0.25 },
  { id: 'guard', name: 'GUARD', hint: 'shield the house, FGZ', key: '2',
    targetX: SHEET.centreGuardX + 0.7, weightBias: 0, risk: 0.15 },
  { id: 'freeze', name: 'FREEZE', hint: 'stop dead on their stone', key: '3',
    targetX: SHEET.houseX - 0.7, weightBias: 0.15, risk: 0.55 },
  { id: 'takeout', name: 'TAKEOUT', hint: 'remove theirs, stay', key: '4',
    targetX: SHEET.houseX, weightBias: 2.6, risk: 0.45 },
  { id: 'peel', name: 'PEEL', hint: 'both stones gone', key: '5',
    targetX: SHEET.centreGuardX, weightBias: 3.4, risk: 0.5 },
  { id: 'raise', name: 'RAISE', hint: 'tap ours onto the button', key: '6',
    targetX: SHEET.houseX - 1.6, weightBias: 1.1, risk: 0.65 },
];

export function callById(id) { return SHOT_CALLS.find(c => c.id === id) || SHOT_CALLS[0]; }
export function weightWindow(call, ice) {
  const centre = weightForTarget(call.targetX, ice) + call.weightBias;
  const spread = call.id === 'freeze' ? 0.35 : call.id === 'draw' ? 0.55 : 0.9;
  return { centre: +centre.toFixed(2), lo: +(centre - spread).toFixed(2),
    hi: +(centre + spread).toFixed(2) };
}
export function weightZoneLabel(weight, call, ice) {
  const w = weightWindow(call, ice);
  if (weight < w.lo - 0.8) return 'hogged — far too light';
  if (weight < w.lo) return 'light — sweep it home';
  if (weight > w.hi + 0.8) return 'through the house';
  if (weight > w.hi) return 'heavy — hands off the brush';
  return 'in the window';
}
export function confidenceCall(call, stonesLeft, diff) {
  // The skip stakes confidence points on the call: harder call, later
  // stone and a close score all raise the stake the crowd can see.
  const late = (16 - stonesLeft) / 16;
  const close = Math.max(0, 1 - Math.abs(diff) / 5);
  return Math.round(10 + call.risk * 40 + late * 25 + close * 25);
}
export function skipCallVoice(call, guard) {
  if (call.id === 'draw' && guard) return 'Draw around the centre guard — sweepers bend it in.';
  if (call.id === 'takeout') return 'Hit it thick, roll to the four-foot.';
  if (call.id === 'freeze') return 'Freeze on shot stone. Weight is everything.';
  if (call.id === 'peel') return 'Peel the guard, open the house.';
  if (call.id === 'raise') return 'Raise ours in — tap weight, no more.';
  return 'Centre guard. Make them come to us.';
}
export function secondShotCover(call, stonesThrown) {
  return stonesThrown % 2 === 1 && (call.id === 'guard' || call.id === 'draw');
}
export function deuceHunt(end, hammerTeam) {
  return hammerTeam === 'you' && end <= 9;
}
export function forceTheOne(stones, hammerTeam) {
  return hammerTeam === 'rival' && stones.some(s => s.live && s.team === 'you');
}
