// ghost-replay.js — every throw is recorded; the debrief replays the
// ghost line and grades the shot in centimetres from its target.

export function makeReplay() { return { throws: [] }; }

export function recordThrow(replay, entry) {
  replay.throws.push({
    end: entry.end, team: entry.team, call: entry.call,
    weight: entry.weight, line: entry.line,
    restX: +entry.restX.toFixed(2), restZ: +entry.restZ.toFixed(2),
    targetX: entry.targetX, targetZ: entry.targetZ || 0,
    trail: (entry.trail || []).map(p => ({ x: +p.x.toFixed(2), z: +p.z.toFixed(2) })),
  });
  return replay;
}
export function shotErrorCm(entry) {
  return Math.round(Math.hypot(entry.restX - entry.targetX,
    entry.restZ - entry.targetZ) * 100);
}
export function gradeShot(cm) {
  if (cm <= 15) return { grade: 'S', word: 'on the button' };
  if (cm <= 35) return { grade: 'A', word: 'shot stone quality' };
  if (cm <= 70) return { grade: 'B', word: 'in the house, counting' };
  if (cm <= 130) return { grade: 'C', word: 'playable, not pretty' };
  return { grade: 'D', word: 'the ice won that one' };
}
export function bestThrow(replay, team) {
  const mine = replay.throws.filter(t => t.team === team);
  if (!mine.length) return null;
  return mine.sort((a, b) => shotErrorCm(a) - shotErrorCm(b))[0];
}
export function debriefGrade(replay, team) {
  const mine = replay.throws.filter(t => t.team === team);
  if (!mine.length) return { grade: '-', meanCm: 0, throws: 0 };
  const mean = mine.reduce((a, t) => a + shotErrorCm(t), 0) / mine.length;
  return { grade: gradeShot(mean).grade, meanCm: Math.round(mean),
    throws: mine.length, bestCm: shotErrorCm(bestThrow(replay, team)) };
}
export function drillResult(drill, cm) {
  return { pass: cm <= drill.passCm, stars: cm <= drill.passCm / 2 ? 3
    : cm <= drill.passCm ? 2 : cm <= drill.passCm * 1.8 ? 1 : 0 };
}
export function crowdMurmur(counting, end) {
  if (counting >= 3) return 'the hall is on its feet';
  if (end >= 9) return 'a hush over the sheet';
  return 'brushes whisper, granite hums';
}
