// Sky Nine Rush - canvas game. Vanilla JS, no dependencies, works offline
// from a plain file open or any static host. All art is drawn in code and
// all sound is synthesized with WebAudio, so there are no assets to license.
(function () {
  'use strict';
  var L = window.SkyNineLogic;

  var W = 960, H = 540;
  var BOARD_KEY = 'sky-nine-rush-leaderboard-v1';
  var IDLE_RETURN_MS = 45000;

  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var els = {};
  ['hudScore', 'hudCombo', 'hudAccuracy', 'hudPhase', 'hudTime', 'timebarFill',
   'startOverlay', 'pauseOverlay', 'endOverlay', 'startBtn', 'resumeBtn',
   'againBtn', 'homeBtn', 'resetBtn', 'fullscreenBtn', 'soundBtn',
   'finalGrade', 'finalScore', 'statAccuracy', 'statCombo', 'statReaction',
   'statGold', 'scoreForm', 'initialsInput', 'saveScoreBtn', 'saveNote',
   'leaderboardList', 'leaderboardEmpty', 'clearBoardBtn', 'stage'
  ].forEach(function (id) { els[id] = document.getElementById(id); });

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- state -------------------------------------------------------------
  var state = 'idle'; // idle | countdown | playing | paused | finished
  var targets = [];
  var particles = [];
  var floaters = [];
  var clouds = [];
  var score, combo, bestCombo, shots, hits, goldCaught, reactionTotal;
  var timeLeft, elapsed, spawnTimer, countdownLeft, shake, flashRed;
  var nextId = 1;
  var lastFrame = 0;
  var idleTimer = null;
  var savedThisRun = false;
  var pauseStartedAt = 0;
  var soundOn = true;
  var audioCtx = null;

  for (var i = 0; i < 9; i++) {
    clouds.push({
      x: Math.random() * W, y: 24 + Math.random() * 200,
      s: 0.55 + Math.random() * 1.15, v: 7 + Math.random() * 16
    });
  }

  function resetRun() {
    targets = []; particles = []; floaters = [];
    score = 0; combo = 0; bestCombo = 0; shots = 0; hits = 0;
    goldCaught = 0; reactionTotal = 0;
    timeLeft = L.SESSION_SECONDS; elapsed = 0; spawnTimer = 0;
    shake = 0; flashRed = 0; savedThisRun = false;
    els.saveNote.textContent = '';
    els.saveScoreBtn.disabled = false;
    updateHud();
  }

  function show(overlay) {
    [els.startOverlay, els.pauseOverlay, els.endOverlay].forEach(function (o) {
      o.classList.toggle('hidden', o !== overlay);
    });
  }

  function toIdle() {
    state = 'idle';
    clearTimeout(idleTimer);
    resetRun();
    els.hudPhase.textContent = 'Ready';
    show(els.startOverlay);
  }

  function startRun() {
    clearTimeout(idleTimer);
    resetRun();
    state = 'countdown';
    countdownLeft = 3;
    show(null);
    beep(440, 0.09, 'sine', 0.12);
  }

  function finishRun() {
    state = 'finished';
    targets = [];
    var acc = L.accuracy(hits, shots);
    els.finalGrade.textContent = L.gradeFor(score, acc);
    els.finalScore.textContent = score.toLocaleString('en-US');
    els.statAccuracy.textContent = acc + '%';
    els.statCombo.textContent = bestCombo + ' hits';
    els.statReaction.textContent = hits ? Math.round(reactionTotal / hits) + ' ms' : '–';
    els.statGold.textContent = String(goldCaught);
    els.hudPhase.textContent = 'Finished';
    show(els.endOverlay);
    fanfare();
    // Booth behaviour: if the player walks away, return to the attract
    // screen so the next person in line sees a clean start.
    clearTimeout(idleTimer);
    idleTimer = setTimeout(toIdle, IDLE_RETURN_MS);
  }

  // ---- spawning ----------------------------------------------------------
  function spawnTarget(phase) {
    var type = L.pickTargetType(Math.random, phase);
    var r = type === 'gold' ? 26 : type === 'decoy' ? 34 : 38;
    var margin = r + 14;
    var angle = Math.random() * Math.PI * 2;
    var speed = phase.speed * (0.55 + Math.random() * 0.8) * (type === 'gold' ? 1.5 : 1);
    targets.push({
      id: nextId++, type: type,
      x: margin + Math.random() * (W - margin * 2),
      y: margin + 30 + Math.random() * (H - margin * 2 - 90),
      r: r, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.7,
      born: performance.now(),
      life: phase.lifeMs * (type === 'gold' ? 0.62 : 1) * (0.9 + Math.random() * 0.25)
    });
  }

  // ---- input -------------------------------------------------------------
  function canvasPoint(evt) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (W / rect.width),
      y: (evt.clientY - rect.top) * (H / rect.height)
    };
  }

  function burst(x, y, color, count) {
    if (reducedMotion) count = Math.min(count, 5);
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 230;
      particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.45 + Math.random() * 0.35, age: 0, color: color,
        r: 2 + Math.random() * 3.5
      });
    }
  }

  function floater(x, y, text, color) {
    floaters.push({ x: x, y: y, text: text, color: color, age: 0 });
  }

  function onShoot(evt) {
    if (state !== 'playing') return;
    var p = canvasPoint(evt);
    shots++;
    // Topmost (most recently spawned) target wins the hit test.
    for (var i = targets.length - 1; i >= 0; i--) {
      var t = targets[i];
      var dx = p.x - t.x, dy = p.y - t.y;
      var hitR = currentRadius(t) + 6; // small forgiveness ring for touch
      if (dx * dx + dy * dy <= hitR * hitR) {
        targets.splice(i, 1);
        if (t.type === 'decoy') {
          score = Math.max(0, score + L.pointsFor('decoy', combo));
          combo = 0;
          timeLeft = Math.max(0, timeLeft - L.DECOY_TIME_PENALTY);
          shake = reducedMotion ? 0 : 9; flashRed = 0.35;
          floater(t.x, t.y, '-150  -2s', '#ff8b96');
          burst(t.x, t.y, '#ff4d5e', 16);
          beep(140, 0.18, 'sawtooth', 0.14);
        } else {
          var pts = L.pointsFor(t.type, combo);
          score += pts;
          combo++; bestCombo = Math.max(bestCombo, combo); hits++;
          reactionTotal += performance.now() - t.born;
          if (t.type === 'gold') goldCaught++;
          floater(t.x, t.y, '+' + pts, t.type === 'gold' ? '#ffc93c' : '#bfe6ff');
          burst(t.x, t.y, t.type === 'gold' ? '#ffc93c' : '#6fc3ff', t.type === 'gold' ? 26 : 15);
          beep(t.type === 'gold' ? 1180 : 660 + Math.min(combo, 24) * 22, 0.09, 'sine', 0.13);
        }
        updateHud();
        return;
      }
    }
    // Empty click: accuracy and combo pay for it, nothing else.
    combo = 0;
    floater(p.x, p.y, 'miss', 'rgba(234,246,255,0.75)');
    beep(220, 0.06, 'triangle', 0.06);
    updateHud();
  }

  canvas.addEventListener('pointerdown', function (evt) {
    evt.preventDefault();
    ensureAudio();
    onShoot(evt);
  });

  // ---- sound (synthesized, no audio files) -------------------------------
  function ensureAudio() {
    if (!audioCtx && window.AudioContext) {
      try { audioCtx = new window.AudioContext(); } catch (e) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function beep(freq, dur, type, gain) {
    if (!soundOn || !audioCtx) return;
    var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  }
  function fanfare() {
    [523, 659, 784, 1047].forEach(function (f, idx) {
      setTimeout(function () { beep(f, 0.16, 'sine', 0.12); }, idx * 110);
    });
  }

  // ---- leaderboard (localStorage, offline) --------------------------------
  function loadBoard() {
    try {
      var raw = window.localStorage.getItem(BOARD_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }
  function saveBoard(board) {
    try { window.localStorage.setItem(BOARD_KEY, JSON.stringify(board)); } catch (e) { /* private mode */ }
  }
  function renderBoard() {
    var board = loadBoard();
    els.leaderboardList.innerHTML = '';
    els.leaderboardEmpty.style.display = board.length ? 'none' : '';
    board.forEach(function (entry) {
      var li = document.createElement('li');
      var name = document.createElement('span'); name.className = 'lb-name';
      name.textContent = entry.name;
      var meta = document.createElement('span'); meta.className = 'lb-meta';
      meta.textContent = 'Grade ' + entry.grade + ' · ' + entry.accuracy + '% acc';
      var sc = document.createElement('span'); sc.className = 'lb-score';
      sc.textContent = Number(entry.score).toLocaleString('en-US');
      li.appendChild(name); li.appendChild(meta); li.appendChild(sc);
      els.leaderboardList.appendChild(li);
    });
  }

  els.scoreForm.addEventListener('submit', function (evt) {
    evt.preventDefault();
    if (savedThisRun || state !== 'finished') return;
    var acc = L.accuracy(hits, shots);
    var entry = {
      name: L.sanitizeInitials(els.initialsInput.value),
      score: score, accuracy: acc, grade: L.gradeFor(score, acc),
      date: new Date().toISOString().slice(0, 10)
    };
    var board = loadBoard();
    var rank = L.rankFor(board, entry, 10);
    saveBoard(L.insertScore(board, entry, 10));
    renderBoard();
    savedThisRun = true;
    els.saveScoreBtn.disabled = true;
    els.saveNote.textContent = rank
      ? 'Saved. You are #' + rank + ' on the booth board.'
      : 'Saved, but that score did not crack the top 10. Run it back.';
    clearTimeout(idleTimer);
    idleTimer = setTimeout(toIdle, IDLE_RETURN_MS);
  });

  els.clearBoardBtn.addEventListener('click', function () {
    if (window.confirm('Clear the local leaderboard on this machine?')) {
      saveBoard([]); renderBoard();
    }
  });

  // ---- controls ------------------------------------------------------------
  els.startBtn.addEventListener('click', function () { ensureAudio(); startRun(); });
  els.againBtn.addEventListener('click', function () { ensureAudio(); startRun(); });
  els.homeBtn.addEventListener('click', toIdle);
  els.resetBtn.addEventListener('click', toIdle);
  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    pauseStartedAt = performance.now();
    show(els.pauseOverlay);
  }
  function resumeGame() {
    if (state !== 'paused') return;
    // Shift target birth times so a long pause does not expire them all.
    var shift = performance.now() - pauseStartedAt;
    targets.forEach(function (t) { t.born += shift; });
    state = 'playing';
    show(null);
  }
  els.resumeBtn.addEventListener('click', resumeGame);
  els.soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    els.soundBtn.textContent = 'Sound: ' + (soundOn ? 'On' : 'Off');
    els.soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) ensureAudio();
  });
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (els.stage.requestFullscreen) els.stage.requestFullscreen();
  }
  els.fullscreenBtn.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', function (evt) {
    if (evt.target && /INPUT|TEXTAREA/.test(evt.target.tagName)) return;
    if (evt.code === 'Space') {
      evt.preventDefault(); ensureAudio();
      if (state === 'idle' || state === 'finished') startRun();
      else if (state === 'paused') resumeGame();
    } else if (evt.key === 'r' || evt.key === 'R') toIdle();
    else if (evt.key === 'f' || evt.key === 'F') toggleFullscreen();
    else if (evt.key === 'p' || evt.key === 'P' || evt.key === 'Escape') pauseGame();
  });

  // Booth reliability: never let a hidden tab burn a player's clock.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseGame();
  });

  function updateHud() {
    els.hudScore.textContent = score.toLocaleString('en-US');
    els.hudCombo.textContent = combo > 1
      ? combo + ' · x' + L.multiplierFor(combo) : 'x' + L.multiplierFor(combo);
    els.hudAccuracy.textContent = L.accuracy(hits, shots) + '%';
    els.hudTime.textContent = Math.max(0, timeLeft).toFixed(1);
    els.timebarFill.style.width = (L.clamp(timeLeft / L.SESSION_SECONDS, 0, 1) * 100) + '%';
  }

  // ---- rendering -----------------------------------------------------------
  function currentRadius(t) {
    // Targets shrink as their lifetime runs out: a visible, fair timer.
    var age = performance.now() - t.born;
    var frac = L.clamp(age / t.life, 0, 1);
    var pop = frac < 0.12 ? 0.6 + (frac / 0.12) * 0.4 : 1;
    return t.r * pop * (1 - frac * 0.45);
  }

  function drawBackground(dt) {
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0d3a6e');
    grad.addColorStop(0.55, '#0a2c52');
    grad.addColorStop(1, '#061c36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Distant glow, upper right.
    var glow = ctx.createRadialGradient(W * 0.82, 60, 10, W * 0.82, 60, 340);
    glow.addColorStop(0, 'rgba(140,210,255,0.35)');
    glow.addColorStop(1, 'rgba(140,210,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Drifting clouds (the world keeps moving on the attract screen too).
    ctx.fillStyle = 'rgba(234,246,255,0.13)';
    clouds.forEach(function (c) {
      c.x += c.v * dt;
      if (c.x > W + 160) { c.x = -160; c.y = 24 + Math.random() * 200; }
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 62 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 42 * c.s, c.y + 6 * c.s, 44 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 46 * c.s, c.y + 8 * c.s, 40 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Skyline silhouette with lit windows, fixed seed so it never flickers.
    ctx.fillStyle = 'rgba(3,14,28,0.92)';
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var x = -10;
    while (x < W + 20) {
      var bw = 46 + rnd() * 58, bh = 52 + rnd() * 118;
      ctx.fillRect(x, H - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,214,120,0.75)';
      for (var wy = H - bh + 12; wy < H - 14; wy += 17) {
        for (var wx = x + 8; wx < x + bw - 9; wx += 15) {
          if (rnd() > 0.55) ctx.fillRect(wx, wy, 5, 7);
        }
      }
      ctx.fillStyle = 'rgba(3,14,28,0.92)';
      x += bw + 6 + rnd() * 14;
    }
  }

  function drawTarget(t, now) {
    var r = currentRadius(t);
    var pulse = 1 + Math.sin(now / 160 + t.id) * 0.04;
    r *= pulse;

    var colors = {
      orb: ['#ffffff', '#6fc3ff', '#1d7fe0', 'rgba(111,195,255,0.55)'],
      gold: ['#fff8dd', '#ffc93c', '#e08a00', 'rgba(255,201,60,0.6)'],
      decoy: ['#ffd7db', '#ff4d5e', '#a30f22', 'rgba(255,77,94,0.55)']
    }[t.type];

    ctx.save();
    ctx.shadowColor = colors[3];
    ctx.shadowBlur = 24;
    var g = ctx.createRadialGradient(t.x - r * 0.35, t.y - r * 0.4, r * 0.1, t.x, t.y, r);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.45, colors[1]);
    g.addColorStop(1, colors[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Shape coding on top of colour coding, so the game reads for
    // colour-blind players too: star = gold, ring = orb, X = decoy.
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = Math.max(2.5, r * 0.11);
    ctx.lineCap = 'round';
    if (t.type === 'decoy') {
      var d = r * 0.42;
      ctx.beginPath();
      ctx.moveTo(t.x - d, t.y - d); ctx.lineTo(t.x + d, t.y + d);
      ctx.moveTo(t.x + d, t.y - d); ctx.lineTo(t.x - d, t.y + d);
      ctx.stroke();
    } else if (t.type === 'gold') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + i * Math.PI / 5;
        var rad = i % 2 === 0 ? r * 0.52 : r * 0.24;
        var px = t.x + Math.cos(ang) * rad, py = t.y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(t.x, t.y, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(t.x, t.y, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lifetime ring: empties as the target is about to expire.
    var frac = L.clamp((now - t.born) / t.life, 0, 1);
    ctx.strokeStyle = 'rgba(234,246,255,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - frac));
    ctx.stroke();
  }

  function drawEffects(dt) {
    particles = particles.filter(function (p) { return p.age < p.life; });
    particles.forEach(function (p) {
      p.age += dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
      ctx.globalAlpha = L.clamp(1 - p.age / p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    floaters = floaters.filter(function (f) { return f.age < 0.85; });
    ctx.textAlign = 'center';
    ctx.font = '800 24px "Segoe UI", system-ui, sans-serif';
    floaters.forEach(function (f) {
      f.age += dt;
      ctx.globalAlpha = L.clamp(1 - f.age / 0.85, 0, 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - 34 - f.age * 46);
    });
    ctx.globalAlpha = 1;
  }

  function drawCountdown() {
    ctx.fillStyle = 'rgba(4,16,31,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '900 130px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(String(Math.ceil(countdownLeft)), W / 2, H / 2 + 20);
    ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#9db8d2';
    ctx.fillText('Get ready…', W / 2, H / 2 + 74);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!lastFrame) lastFrame = now;
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (state === 'countdown') {
      var before = Math.ceil(countdownLeft);
      countdownLeft -= dt;
      if (Math.ceil(countdownLeft) !== before && countdownLeft > 0) beep(440, 0.09, 'sine', 0.12);
      if (countdownLeft <= 0) {
        state = 'playing';
        beep(880, 0.16, 'sine', 0.14);
      }
    } else if (state === 'playing') {
      elapsed += dt;
      timeLeft -= dt;
      var phase = L.phaseFor(elapsed);
      els.hudPhase.textContent = phase.name;

      spawnTimer -= dt * 1000;
      if (spawnTimer <= 0 && targets.length < phase.maxTargets) {
        spawnTarget(phase);
        spawnTimer = phase.spawnMs * (0.75 + Math.random() * 0.5);
      }

      // Move, bounce, expire.
      targets = targets.filter(function (t) {
        t.x += t.vx * dt; t.y += t.vy * dt;
        if (t.x < t.r + 6 || t.x > W - t.r - 6) t.vx *= -1;
        if (t.y < t.r + 6 || t.y > H - 70) t.vy *= -1;
        t.x = L.clamp(t.x, t.r + 4, W - t.r - 4);
        t.y = L.clamp(t.y, t.r + 4, H - 66);
        // Expired targets simply slip away. With several targets live at
        // once, punishing expiry would break every combo; choosing which
        // target to chase is part of the game.
        if (now - t.born >= t.life) return false;
        return true;
      });

      if (timeLeft <= 0) { timeLeft = 0; updateHud(); finishRun(); }
      else updateHud();
    }

    ctx.save();
    if (shake > 0) {
      shake = Math.max(0, shake - dt * 42);
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    drawBackground(state === 'paused' ? 0 : dt);
    targets.forEach(function (t) { drawTarget(t, now); });
    drawEffects(state === 'paused' ? 0 : dt);
    ctx.restore();

    if (flashRed > 0) {
      flashRed = Math.max(0, flashRed - dt);
      ctx.fillStyle = 'rgba(255,40,60,' + (flashRed * 0.55) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (state === 'countdown') drawCountdown();
  }

  // Crisp rendering on retina booth monitors without changing game coords.
  function fitCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  resetRun();
  renderBoard();
  show(els.startOverlay);
  requestAnimationFrame(frame);
})();
