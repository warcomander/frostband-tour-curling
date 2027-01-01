// main.js — Frostband Tour match flow: aim, call, throw, sweep, AI
// skip answers, end scores, hammer flips. Staged scenes (?scene=)
// freeze the four moments the tour is remembered by.

import { SHEET, rinkByIndex, skipByIndex } from './config-rinks.js';
import { makeStone, throwStone, stepStone, collideStones, DT,
  predictedLine, measureSweepEffect } from './stone-physics.js';
import { scoreEnd, liveCount, centreGuard, outOfPlay,
  hogLineViolation, hammerAdvantage, endsLeftClock } from './rules-scoring.js';
import { callById, weightWindow, weightZoneLabel, skipCallVoice,
  confidenceCall } from './shot-calls.js';
import { rivalThrow, stealWatch } from './ai-skip.js';
import { iceForEnd, makeSweepers, sweepStroke, sweepRecover,
  brushTrailHeat, curlRead } from './ice-and-sweep.js';
import { makeReplay, recordThrow, debriefGrade, crowdMurmur } from './ghost-replay.js';
import { graniteClack, brushHiss, crowdSwell, skipCallBeep } from './audio-granite.js';
import { createArena, setCamera, setStones, setSweepers, animateSweepers,
  setTrail, setPredicted, setGhost, setShards, renderArena,
  resizeArena } from './arena3d.js';
import { callByCall, replayCaption } from './commentary-box.js';
import { buildRail, markCall, setWeight, setScoreboard, setHint,
  showTourPanel, showFinalPanel, hidePanels } from './hud.js';

const params = new URLSearchParams(location.search);
const sceneName = params.get('scene') || 'play';
const container = document.getElementById('gl');

const state = {
  rinkIndex: 11, wins: 3, end: 7, stone: 12, you: 4, rival: 3,
  hammer: 'you', call: 'draw', weight: 10.7, line: -0.9, turn: 1,
  stones: [], moving: null, sweeping: false, sweepers: makeSweepers(),
  replay: makeReplay(), endScores: { you: [1, 0, 2, 0, 0, 1], rival: [0, 1, 0, 2, 0, 0] },
  touched: false, throwIndex: 0, busy: false,
};
const rink = () => rinkByIndex(state.rinkIndex);
const ice = () => iceForEnd(rink(), state.end, state.stone);

function presetStones() {
  const S = (team, x, z, hero = false) =>
    Object.assign(makeStone(team, x, z), { hero });
  return [
    S('rival', 6.9, 0.18),                 // centre guard to bend around
    S('rival', 7.7, -1.55),                // corner guard
    S('you', 8.3, 1.4),                    // our corner guard
    S('you', 10.42, 0.28),                 // shot stone, near button
    S('rival', 10.95, -0.58),
    S('you', 12.05, 1.1),
    S('rival', 9.3, -1.3),
    S('you', 9.55, 1.42),
    S('rival', 12.25, -1.4),
  ];
}
function curvePoints(pts, samples = 42) {
  // Catmull-Rom through control points: the frost band's bend.
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i],
      p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < samples / (pts.length - 1); j++) {
      const t = j / (samples / (pts.length - 1)), t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        z: 0.5 * ((2 * p1.z) + (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
      });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function stageCover() {
  state.stones = presetStones();
  const hero = Object.assign(makeStone('you', 2.9, 0.85), { hero: true });
  state.stones.push(hero);
  const band = curvePoints([
    { x: -12.5, z: 2.0 }, { x: -8, z: 1.72 }, { x: 2.9, z: 0.85 },
    { x: 3.4, z: 0.55 }, { x: 5.2, z: 0.95 }, { x: 7.6, z: 0.78 },
    { x: 9.4, z: 0.42 }, { x: SHEET.houseX, z: 0.05 }]);
  setTrail(band, 0.95);
  setPredicted([]);
  setSweepers(hero.x, hero.z, 'you', true);
  setScoreboard({ you: 4, rival: 3, end: 7, stone: 12, hammer: 'you',
    banner: 'SWEEP BENDS +27cm · CARRIES +1.2m' });
  setHint('Skip calls <em>DRAW</em> around the centre guard — ' +
    `${liveCount(state.stones)} · ghost replay grades ±3cm · ` +
    `${curlRead(ice(), 1)}`);
}
function stageTour() {
  stageCover();
  setScoreboard({ you: 0, rival: 0, end: 1, stone: 1, hammer: 'you',
    banner: '12 RINKS · 18 SKIPS · 28 DRILLS' });
  setHint('Every rink bends differently — <em>read the ice</em>, then throw');
  showTourPanel(state.rinkIndex, state.wins, i => {
    state.rinkIndex = i; stageTour();
  });
}
function stageTakeout() {
  state.stones = presetStones().filter(s => !(s.team === 'rival' && s.x > 10.8));
  const hero = Object.assign(makeStone('you', 9.55, -0.42), { hero: true });
  const victim = Object.assign(makeStone('rival', 10.28, -0.55), { hero: true });
  state.stones.push(hero, victim);
  setTrail(curvePoints([{ x: -12.5, z: -1.7 }, { x: -6, z: -1.35 },
    { x: 0, z: -0.95 }, { x: 5, z: -0.68 }, { x: 9.55, z: -0.42 }]), 0.7);
  setPredicted([]);
  setShards(9.95, -0.5, 30);
  setSweepers(6.4, -0.7, 'you', true);
  setCamera('takeout');
  setScoreboard({ you: 5, rival: 5, end: 9, stone: 14, hammer: 'rival',
    banner: 'TAKEOUT — GRANITE CLACK, HOUSE OPENS' });
  markCall('takeout'); setWeight(13.4);
  setHint(`<em>Hit and stay.</em> ${liveCount(state.stones)} — ` +
    (stealWatch(state.stones, 'rival') ? 'steal is on' : 'hammer under pressure'));
}
function stageFinal() {
  state.stones = presetStones();
  const band = curvePoints([{ x: -12.5, z: 2.0 }, { x: -6, z: 1.6 },
    { x: 0, z: 1.0 }, { x: 5.2, z: 0.95 }, { x: 7.8, z: 0.72 },
    { x: 9.5, z: 0.3 }, { x: SHEET.houseX, z: 0.04 }]);
  setTrail(band, 0.9);
  setGhost(band.filter((_, i) => i % 3 === 0));
  setPredicted([]);
  setSweepers(8.6, 0.9, 'you', true);
  setCamera('final');
  setScoreboard({ you: 7, rival: 5, end: 10, stone: 16, hammer: 'you',
    banner: 'LAST STONE ON THE BUTTON — CUP IS YOURS' });
  setHint(`<em>${crowdMurmur(2, 10)}</em> — ${callByCall(10, 7, 5, 'you')} ${replayCaption(11)}`);
  showFinalPanel([
    { name: 'YOU', ends: [1, 0, 2, 0, 0, 1, 0, 1, 0, 2], total: 7 },
    { name: 'RIVAL', ends: [0, 1, 0, 2, 0, 0, 1, 0, 1, 0], total: 5 },
  ], 'You bent <em>9 stones</em> home with the brush, stole end 8, ' +
     'and the hammer decided it — exactly the plan from end 1.', 11);
}

function refreshAim() {
  if (sceneName !== 'play' || state.moving) return;
  const pts = predictedLine(state.weight, state.line, state.turn, ice(), true);
  setPredicted(pts.filter((_, i) => i % 2 === 0));
  setTrail([], 0);
  setSweepers(SHEET.hackX + 1.2, 0, 'you', true);
  const call = callById(state.call);
  setHint(`<em>${call.name}</em> — ${skipCallVoice(call, centreGuard(state.stones))} ` +
    `· ${weightZoneLabel(state.weight, call, ice())} · confidence ` +
    `${confidenceCall(call, 16 - state.stone, state.you - state.rival)}`);
}

function finishThrow(stone) {
  state.moving = null; state.busy = false;
  if (hogLineViolation(stone, state.touched) || outOfPlay(stone)) {
    stone.live = false;
    setHint('<em>Removed</em> — hog line / out of play. Weight matters.');
  }
  recordThrow(state.replay, { end: state.end, team: stone.team,
    call: state.call, weight: state.weight, line: state.line,
    restX: stone.x, restZ: stone.z, targetX: SHEET.houseX,
    trail: stone.trail });
  setStones(state.stones);
  state.stone += 1;
  if (state.stone > 16) return finishEnd();
  setScoreboard({ you: state.you, rival: state.rival, end: state.end,
    stone: state.stone, hammer: state.hammer,
    banner: `${liveCount(state.stones).toUpperCase()} — ` +
      hammerAdvantage(state.end, state.you - state.rival, state.hammer).label.toUpperCase() });
  if (stone.team === 'you') setTimeout(rivalTurn, 650);
  else refreshAim();
}
function finishEnd() {
  const result = scoreEnd(state.stones, state.hammer);
  state.you += result.you; state.rival += result.rival;
  state.endScores.you.push(result.you);
  state.endScores.rival.push(result.rival);
  state.hammer = result.nextHammer;
  crowdSwell(result.steal || result.deuce);
  if (state.end >= 10) {
    const grade = debriefGrade(state.replay, 'you');
    setScoreboard({ you: state.you, rival: state.rival, end: 10, stone: 16,
      hammer: state.hammer, banner: endsLeftClock(10, state.you, state.rival).toUpperCase() });
    setHint(`Debrief grade <em>${grade.grade}</em> — mean error ${grade.meanCm}cm. ` +
      'Press T for the tour.');
    return;
  }
  state.end += 1; state.stone = 1; state.stones = [];
  setScoreboard({ you: state.you, rival: state.rival, end: state.end,
    stone: 1, hammer: state.hammer, banner: result.note.toUpperCase() });
  setStones(state.stones); refreshAim();
}
function launch(team, weight, line, turn, callId) {
  const stone = throwStone(makeStone(team, 0, 0), weight, line, turn);
  state.stones.push(stone);
  state.moving = stone; state.touched = false; state.busy = true;
  state.call = callId; state.throwIndex += 1;
  skipCallBeep();
}
function playerThrow() {
  if (state.busy || sceneName !== 'play') return;
  hidePanels();
  launch('you', state.weight, state.line, state.turn, state.call);
}
function rivalTurn() {
  if (state.stone > 16) return;
  const skip = skipByIndex(state.wins * 2 + 1);
  const plan = rivalThrow(skip, state.stones, state.end,
    16 - state.stone, state.rival - state.you, ice(), state.throwIndex);
  setHint(`<em>${skip.name}</em> calls ${plan.call.name.toLowerCase()}…`);
  launch('rival', plan.weight, plan.line, plan.turn, plan.call.id);
}

function stepMatch(dtReal) {
  const stone = state.moving;
  if (!stone) return;
  const steps = Math.min(40, Math.round(dtReal / DT));
  for (let i = 0; i < steps; i++) {
    const sweeping = stone.team === 'you' ? state.sweeping
      : stone.x > SHEET.hogFarX - 3;
    stepStone(stone, ice(), sweeping, state.sweepers.fatigue);
    state.stones.forEach(other => {
      if (other !== stone && other.live) {
        const hit = collideStones(stone, other);
        if (hit > 0.04) { state.touched = true; graniteClack(hit); }
        if (outOfPlay(other)) other.live = false;
      }
    });
    if (!stone.moving) break;
  }
  setStones(state.stones);
  setTrail(stone.trail, brushTrailHeat(stone.swept));
  setPredicted([]);
  setSweepers(stone.x, stone.z, stone.team, stone.moving);
  if (!stone.moving) finishThrow(stone);
}

function init() {
  createArena(container, rink().hue);
  buildRail(id => {
    state.call = id; markCall(id);
    const win = weightWindow(callById(id), ice());
    state.weight = win.centre; setWeight(state.weight);
    refreshAim();
  }, playerThrow);
  setWeight(state.weight);
  if (sceneName === 'tour') stageTour();
  else if (sceneName === 'takeout') stageTakeout();
  else if (sceneName === 'final') stageFinal();
  else if (sceneName === 'cover') stageCover();
  else { state.stones = presetStones(); stageCover(); refreshAim(); }
  setStones(state.stones);
  const measured = measureSweepEffect(ice());
  console.log('sweep measured', measured);
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    animateSweepers(dt);
    sweepRecover(state.sweepers, dt);
    stepMatch(dt);
    renderArena();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.__frostbandReady = true;
}

window.addEventListener('resize', () => resizeArena(container));
window.addEventListener('keydown', e => {
  const call = ['draw', 'guard', 'freeze', 'takeout', 'peel', 'raise']
    .find((_, i) => e.key === String(i + 1));
  if (call) { state.call = call; markCall(call); refreshAim(); }
  if (e.code === 'Space') { e.preventDefault(); playerThrow(); }
  if (e.key === 's' || e.key === 'S') {
    if (!state.sweeping) brushHiss(0.5);
    state.sweeping = true; sweepStroke(state.sweepers, performance.now());
  }
  if (e.key === 'ArrowUp') { state.weight = Math.min(16, state.weight + 0.1); setWeight(state.weight); refreshAim(); }
  if (e.key === 'ArrowDown') { state.weight = Math.max(8, state.weight - 0.1); setWeight(state.weight); refreshAim(); }
  if (e.key === 'ArrowLeft') { state.line -= 0.1; refreshAim(); }
  if (e.key === 'ArrowRight') { state.line += 0.1; refreshAim(); }
  if (e.key === 't' || e.key === 'T') stageTour();
});
window.addEventListener('keyup', e => {
  if (e.key === 's' || e.key === 'S') state.sweeping = false;
});
container.addEventListener('pointermove', e => {
  if (state.moving && e.buttons) {
    state.sweeping = true;
    sweepStroke(state.sweepers, performance.now());
  }
});
init();
