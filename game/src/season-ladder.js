// season-ladder.js — the tour beyond one match: divisions, cup draw,
// skip form and the drill ladder that grades every practice throw.
import { RINKS, RIVAL_SKIPS, DRILLS } from './config-rinks.js';

export const DIVISIONS = ['Harbour League', 'Granite Division',
  'Championship Sheet'];
export function divisionForWins(wins) {
  return DIVISIONS[Math.min(DIVISIONS.length - 1, Math.floor(wins / 4))];
}
export function promotionWatch(wins, losses) {
  if (wins >= 4 && losses <= 1) return 'promotion to the next sheet is live';
  if (losses >= 3) return 'relegation danger — win the next end big';
  return 'mid-table: every steal moves the ladder';
}
export function cupDraw(seed) {
  const order = RIVAL_SKIPS.map((s, i) => ({ name: s[0], seed: (i * 7 + seed) % 18 }))
    .sort((a, b) => a.seed - b.seed);
  return order.slice(0, 8).map((s, i) => `QF${i + 1} ${s.name}`);
}
export function skipFormTable(wins) {
  return RIVAL_SKIPS.slice(0, 5).map((s, i) =>
    `${s[0]} ${Math.max(0, wins + 3 - i)}W`).join(' · ');
}
export function drillLadder(done) {
  const next = DRILLS[Math.min(DRILLS.length - 1, done)];
  return `drill ${done + 1}/${DRILLS.length}: ${next.name || next}`;
}
export function rinkUnlocked(index, wins) {
  return index <= Math.min(RINKS.length - 1, 3 + wins * 2);
}
export function seasonPoints(wins, steals, blanks) {
  return wins * 3 + steals * 2 + blanks;
}
