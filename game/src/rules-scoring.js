// rules-scoring.js — the real curling rules that make an end a plan:
// free-guard zone, hog line, hammer flip, blank ends, steals, deuces,
// counting stones and the last-stone advantage.

import { SHEET } from './config-rinks.js';
import { distanceToButton, inHouse } from './stone-physics.js';

export function isGuard(s) {
  return s.live && s.x > SHEET.hogFarX && s.x < SHEET.houseX - SHEET.houseR &&
    Math.abs(s.z) < SHEET.width / 2;
}
export function inFreeGuardZone(s) {
  // Between hog line and tee line, outside the house: protected early.
  return isGuard(s) && s.x < SHEET.teeLineX;
}
export function centreGuard(stones) {
  return stones.filter(s => inFreeGuardZone(s) && Math.abs(s.z) < 0.55)
    .sort((a, b) => a.x - b.x)[0] || null;
}
export function cornerGuards(stones) {
  return stones.filter(s => inFreeGuardZone(s) && Math.abs(s.z) >= 0.55);
}
export function hogLineViolation(s, touchedStone) {
  // A thrown stone that never crosses the far hog line and touches
  // nothing is removed from play.
  return !touchedStone && s.x < SHEET.hogFarX;
}
export function outOfPlay(s) {
  return Math.abs(s.z) > SHEET.width / 2 + 0.2 || s.x > SHEET.backLineX + 1.4;
}
export function shotStone(stones) {
  const inPlay = stones.filter(s => s.live && inHouse(s));
  return inPlay.sort((a, b) => distanceToButton(a) - distanceToButton(b))[0] || null;
}
export function countingStones(stones) {
  const shot = shotStone(stones);
  if (!shot) return { team: null, count: 0, stones: [] };
  const sorted = stones.filter(s => s.live && inHouse(s))
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  const counting = [];
  for (const s of sorted) {
    if (s.team !== shot.team) break;
    counting.push(s);
  }
  return { team: shot.team, count: counting.length, stones: counting };
}
export function liveCount(stones) {
  const c = countingStones(stones);
  return c.team ? `${c.team === 'you' ? 'YOU' : 'RIVAL'} counting ${c.count}` : 'house empty';
}
export function scoreEnd(stones, hammerTeam) {
  const c = countingStones(stones);
  if (!c.team) return { you: 0, rival: 0, blank: true, steal: false,
    deuce: false, nextHammer: hammerTeam, note: 'Blank end — hammer stays.' };
  const steal = c.team !== hammerTeam;
  const deuce = c.count >= 2 && !steal;
  const result = { you: 0, rival: 0, blank: false, steal, deuce,
    nextHammer: c.team === 'you' ? 'rival' : 'you',
    note: steal ? `Steal of ${c.count} against the hammer!`
      : deuce ? `Deuce with hammer — the plan worked.`
      : `Forced to one. Hammer flips.` };
  result[c.team] = c.count;
  return result;
}
export function hammerAdvantage(end, scoreDiff, hammerTeam) {
  // Last stone is worth most late and close; the skip's board reads this.
  const late = end / 10, close = Math.max(0, 1 - Math.abs(scoreDiff) / 6);
  return { team: hammerTeam, value: +(0.4 + late * 0.5 + close * 0.4).toFixed(2),
    label: end >= 9 && Math.abs(scoreDiff) <= 1 ? 'hammer decides the match'
      : end >= 7 ? 'hammer is gold now' : 'hammer in hand' };
}
export function endsLeftClock(end, scoreYou, scoreRival) {
  const left = 10 - end, diff = scoreYou - scoreRival;
  if (left === 0) return diff > 0 ? 'You take the cup.' : 'Rival takes the cup.';
  if (diff > left * 2) return 'Out of reach — protect the house.';
  if (diff < -left * 2) return 'Must steal — attack every guard.';
  return `${left} end${left > 1 ? 's' : ''} left, ${Math.abs(diff)} in it.`;
}
export function protectTheLead(end, diff) { return end >= 8 && diff >= 2; }
export function comebackLine(end, diff) { return end >= 8 && diff <= -2; }
export function splitHouse(stones) {
  const you = stones.filter(s => s.live && s.team === 'you' && inHouse(s));
  const rival = stones.filter(s => s.live && s.team === 'rival' && inHouse(s));
  return you.length > 0 && rival.length > 0 &&
    Math.sign(you[0].z) !== Math.sign(rival[0].z);
}
export function buriedStone(stones, team) {
  const guard = centreGuard(stones);
  if (!guard) return null;
  return stones.filter(s => s.live && s.team === team && inHouse(s) &&
    Math.abs(s.z - guard.z) < 0.6).sort((a, b) =>
    distanceToButton(a) - distanceToButton(b))[0] || null;
}
