// commentary-box.js — broadcast voice: call-by-call lines that react
// to the score, the hammer and how hard the sweepers are working.
export function callByCall(end, you, rival, hammer) {
  if (end >= 10) return hammer === 'you'
    ? 'Last stone, hammer in hand — the cup rides on this draw.'
    : 'Rival holds hammer in the tenth. Steal or go home.';
  if (Math.abs(you - rival) >= 3) return 'A three-point cushion — protect the house, peel everything.';
  if (you === rival) return 'Level scores. The blank end is worth gold here.';
  return 'One point in it — the centre guard decides this end.';
}
export function sweepCall(heat) {
  if (heat > 0.85) return 'Sweepers are flying — that band is bending!';
  if (heat > 0.5) return 'Brushes down, carrying the stone home.';
  return 'Easy now… let the curl do the work.';
}
export function crowdNoiseMeter(endsLeft, margin) {
  return Math.min(100, 40 + (10 - endsLeft) * 5 + Math.max(0, 3 - margin) * 8);
}
export function replayCaption(errorCm) {
  if (errorCm <= 5) return `Ghost replay: ${errorCm}cm — tour-grade weight.`;
  if (errorCm <= 20) return `Ghost replay: ${errorCm}cm — a brush-stroke away.`;
  return `Ghost replay: ${errorCm}cm — the ice read was wrong.`;
}
export function hammerWatch(hammer, stonesLeft) {
  return hammer === 'you'
    ? `Hammer yours, ${stonesLeft} stones to shape the end.`
    : `Hammer theirs — force the one or steal.`;
}
