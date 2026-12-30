// config-rinks.js — the Frostband Tour: 12 rinks with their own ice,
// 18 rival skips with personalities, 28 drills. Every number here is
// fed into the physics, the AI and the HUD; nothing is decoration.

export const SHEET = {
  length: 34, width: 5.4, hackX: -14.6, houseX: 10.6, houseR: 1.92,
  buttonR: 0.34, stoneR: 0.34, hogNearX: -6.4, hogFarX: 6.4,
  backLineX: 12.9, teeLineX: 10.6, centreGuardX: 5.6,
};
export const MATCH = { ends: 10, stonesPerTeam: 8, stonesPerEnd: 16 };

// speed: ice pace multiplier. curl: lateral bend strength.
// pebble: surface grain (drag noise). tempC: rink air, drives wear.
export const RINKS = [
  { name: 'Harbourlight', city: 'dockside hall', speed: 1.00, curl: 1.00, pebble: 0.50, tempC: -4.5, hue: 0x1c5fb8 },
  { name: 'Granite Barn', city: 'farm league', speed: 0.94, curl: 1.12, pebble: 0.72, tempC: -3.8, hue: 0x8a5a2b },
  { name: 'Night Ferry', city: 'harbour ice', speed: 1.06, curl: 0.88, pebble: 0.38, tempC: -5.6, hue: 0x0e7c86 },
  { name: 'Pine Cathedral', city: 'forest club', speed: 0.97, curl: 1.18, pebble: 0.64, tempC: -4.1, hue: 0x1e7a46 },
  { name: 'Copperworks', city: 'foundry rink', speed: 1.09, curl: 0.82, pebble: 0.30, tempC: -6.2, hue: 0xb05a1e },
  { name: 'Lighthouse', city: 'point arena', speed: 1.02, curl: 1.05, pebble: 0.46, tempC: -5.0, hue: 0xc8102e },
  { name: 'Saltmarsh', city: 'tidal club', speed: 0.92, curl: 1.24, pebble: 0.80, tempC: -3.4, hue: 0x5b7a3a },
  { name: 'Observatory', city: 'hilltop ice', speed: 1.12, curl: 0.76, pebble: 0.24, tempC: -7.0, hue: 0x3a3a8c },
  { name: 'Market Hall', city: 'old town', speed: 0.99, curl: 1.08, pebble: 0.55, tempC: -4.4, hue: 0xa83272 },
  { name: 'Glacier Gate', city: 'alpine pass', speed: 1.08, curl: 0.94, pebble: 0.34, tempC: -6.6, hue: 0x2e7fd9 },
  { name: 'Ember Yard', city: 'railway sheds', speed: 0.95, curl: 1.15, pebble: 0.68, tempC: -3.9, hue: 0xd96c1e },
  { name: 'Championship', city: 'the big sheet', speed: 1.04, curl: 1.02, pebble: 0.42, tempC: -5.2, hue: 0xf5b921 },
];

// aggression: takeout appetite. touch: draw accuracy. nerve: last-stone
// composure. sweep: how hard their sweepers work a stone.
export const RIVAL_SKIPS = [
  ['Mara Voss', 0.82, 0.78, 0.90, 0.85], ['Ilya Brandt', 0.64, 0.92, 0.74, 0.70],
  ['Sana Okafor', 0.55, 0.95, 0.88, 0.92], ['Petr Havel', 0.90, 0.66, 0.70, 0.62],
  ['June Castellan', 0.72, 0.84, 0.95, 0.80], ['Rurik Amundsen', 0.88, 0.70, 0.66, 0.58],
  ['Beatriz Loma', 0.48, 0.97, 0.82, 0.95], ['Kaito Mori', 0.76, 0.88, 0.91, 0.88],
  ['Alba Ferreira', 0.60, 0.90, 0.79, 0.84], ['Tomasz Kral', 0.94, 0.60, 0.62, 0.55],
  ['Nadia Rahal', 0.68, 0.86, 0.93, 0.90], ['Elias Thorn', 0.58, 0.82, 0.71, 0.66],
  ['Vera Lindqvist', 0.79, 0.93, 0.97, 0.94], ['Marco Bellini', 0.85, 0.74, 0.68, 0.72],
  ['Hana Yoshida', 0.52, 0.96, 0.89, 0.97], ['Owen McAllister', 0.91, 0.68, 0.75, 0.60],
  ['Freya Nilsen', 0.66, 0.89, 0.94, 0.91], ['Dario Fontana', 0.74, 0.80, 0.84, 0.78],
].map(([name, aggression, touch, nerve, sweep], i) => ({
  name, aggression, touch, nerve, sweep, seed: 1000 + i * 137,
  title: ['the Surgeon', 'the Glacier', 'the Metronome', 'the Hammerhand',
    'the Cartographer', 'the Avalanche', 'the Needle', 'the Clockmaker',
    'the Cartel of One', 'the Bulldozer', 'the Cartographer II', 'the Frostbite',
    'the Empress', 'the Showman', 'the Feather', 'the Wrecker',
    'the Northlight', 'the Gambler'][i],
}));

// 28 drills: target zone + pass mark, graded by ghost-replay centimetres.
export const DRILLS = [
  'Button draw', 'Guard the centre', 'Freeze on shot', 'Peel the guard',
  'Corner guard left', 'Corner guard right', 'Raise the buried stone',
  'Wick off the guard', 'Hit and roll', 'Draw around two', 'Tap back',
  'Through the port', 'Blank the end', 'Steal setup', 'Deuce build',
  'Last-stone draw', 'Takeout at peel weight', 'Soft weight freeze',
  'Sweep-bend left', 'Sweep-bend right', 'Carry to the tee',
  'Stop on the four-foot', 'Split the house', 'Bury behind cover',
  'Clear the front', 'Draw to the eight-foot', 'Guard and roll in',
  'Championship hammer',
].map((name, i) => ({
  name, passCm: 18 + (i % 7) * 6, stones: 4 + (i % 5),
  call: ['draw', 'guard', 'freeze', 'peel', 'raise', 'takeout'][i % 6],
}));

export function rinkByIndex(i) { return RINKS[((i % 12) + 12) % 12]; }
export function skipByIndex(i) { return RIVAL_SKIPS[((i % 18) + 18) % 18]; }
export function drillByIndex(i) { return DRILLS[((i % 28) + 28) % 28]; }
export function tourProgress(wins) {
  return { rink: rinkByIndex(wins), skip: skipByIndex(wins * 2 + 1),
    nextDrill: drillByIndex(wins * 3), stars: Math.min(3, wins) };
}
export function iceReport(rink, end) {
  const wear = Math.min(0.09, end * 0.009);
  return { pace: +(rink.speed * (1 + wear)).toFixed(3),
    curl: +(rink.curl * (1 + wear * 1.6)).toFixed(3),
    label: end < 4 ? 'fresh pebble' : end < 8 ? 'running true' : 'worn, curling late' };
}
