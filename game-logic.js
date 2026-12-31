// Sky Nine Rush - pure game logic (no DOM), unit-testable in Node and the browser.
// Loaded as a classic script in the browser (window.SkyNineLogic) and via
// require() in tests. Keep it dependency-free so the booth build works offline.
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SkyNineLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SESSION_SECONDS = 60;

  // Four 15-second phases. Spawn interval and target lifetime shrink as the
  // session heats up; decoy share rises so late-game play is about judgement,
  // not just clicking everything that moves.
  var PHASES = [
    { name: 'Warm-Up',   until: 15, spawnMs: 820, lifeMs: 2100, maxTargets: 3, decoyChance: 0.10, speed: 26 },
    { name: 'Rush Hour', until: 30, spawnMs: 640, lifeMs: 1750, maxTargets: 4, decoyChance: 0.16, speed: 44 },
    { name: 'Storm Front', until: 45, spawnMs: 520, lifeMs: 1500, maxTargets: 5, decoyChance: 0.24, speed: 62 },
    { name: 'Final Flick', until: 60, spawnMs: 430, lifeMs: 1250, maxTargets: 6, decoyChance: 0.28, speed: 84 }
  ];

  var BASE_POINTS = { orb: 100, gold: 300, decoy: -150 };
  var GOLD_CHANCE = 0.07;
  var DECOY_TIME_PENALTY = 2; // seconds removed when a decoy is clicked

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // elapsedSeconds: seconds since the session started (0..60).
  function phaseFor(elapsedSeconds) {
    for (var i = 0; i < PHASES.length; i++) {
      if (elapsedSeconds < PHASES[i].until) return PHASES[i];
    }
    return PHASES[PHASES.length - 1];
  }

  // Combo multiplier: x1, then +1 every 8 consecutive hits, capped at x4.
  function multiplierFor(combo) {
    return clamp(1 + Math.floor(combo / 8), 1, 4);
  }

  // Points for one hit. combo is the combo count BEFORE this hit.
  function pointsFor(type, combo) {
    if (type === 'decoy') return BASE_POINTS.decoy;
    return (BASE_POINTS[type] || 0) * multiplierFor(combo);
  }

  // Decide what spawns next. rng is a function returning [0,1).
  function pickTargetType(rng, phase) {
    var roll = rng();
    if (roll < phase.decoyChance) return 'decoy';
    if (roll < phase.decoyChance + GOLD_CHANCE) return 'gold';
    return 'orb';
  }

  function accuracy(hits, shots) {
    if (!shots) return 100;
    return Math.round((hits / shots) * 100);
  }

  // End-of-session grade from score + accuracy, so spray-clicking cannot
  // outrank clean play. Thresholds tuned for a 60-second session.
  function gradeFor(score, acc) {
    if (score >= 9000 && acc >= 85) return 'S';
    if (score >= 6500 && acc >= 75) return 'A';
    if (score >= 4200 && acc >= 60) return 'B';
    if (score >= 2200) return 'C';
    return 'D';
  }

  function sanitizeInitials(raw) {
    var cleaned = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    return cleaned || 'YOU';
  }

  // Insert an entry into a leaderboard array, sorted by score desc, capped.
  // Returns a NEW array; the input is not mutated.
  function insertScore(board, entry, limit) {
    var cap = limit || 10;
    var next = (board || []).concat([entry]);
    next.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (b.accuracy || 0) - (a.accuracy || 0);
    });
    return next.slice(0, cap);
  }

  // Rank (1-based) an entry would take, or 0 if it misses the board.
  function rankFor(board, entry, limit) {
    var next = insertScore(board, entry, limit);
    var idx = next.indexOf(entry);
    return idx === -1 ? 0 : idx + 1;
  }

  return {
    SESSION_SECONDS: SESSION_SECONDS,
    PHASES: PHASES,
    BASE_POINTS: BASE_POINTS,
    GOLD_CHANCE: GOLD_CHANCE,
    DECOY_TIME_PENALTY: DECOY_TIME_PENALTY,
    clamp: clamp,
    phaseFor: phaseFor,
    multiplierFor: multiplierFor,
    pointsFor: pointsFor,
    pickTargetType: pickTargetType,
    accuracy: accuracy,
    gradeFor: gradeFor,
    sanitizeInitials: sanitizeInitials,
    insertScore: insertScore,
    rankFor: rankFor
  };
});
