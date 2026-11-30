/* game.js: "Hurdle runner": a stick runner on a track jumps the hurdles.
   Score is distance in metres. Never starts on its own; Space/↑ only act while
   the canvas has focus and is on screen (so Space still scrolls the page);
   pauses on Esc, blur, a hidden tab, or scrolling away. Best in localStorage. */
(function () {
  'use strict';
  var FN = (window.FN = window.FN || {});
  var KEY = 'fn-best';
  var H = 140, GROUND = 112, RX = 56;
  var s = { running: false, over: false, dist: 0, score: 0, best: 0, y: 0, vy: 0, obs: [], speed: 4, next: 70, t: 0 };
  var canvas, ctx, statusEl, scoreEl, raf = 0, W = 600, dpr = 1, C = {};

  function readBest() { try { var v = parseInt(localStorage.getItem(KEY), 10); return isFinite(v) && v > 0 ? v : 0; } catch (e) { return 0; } }
  function saveBest(v) { try { localStorage.setItem(KEY, String(v)); } catch (e) { /* session only */ } }
  // read theme colours once (and again on theme change), never per frame
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    var v = function (n, fb) { return cs.getPropertyValue(n).trim() || fb; };
    C = { ink: v('--ink', '#191817'), muted: v('--ink-3', '#6B665E'), line: v('--line-strong', 'rgba(0,0,0,.3)'), hl: v('--hl', '#FFD43B'), accent: v('--accent', '#2346D8'), paper: v('--paper-2', '#FAF8F3') };
  }
  function announce(msg) { if (statusEl) statusEl.textContent = msg; }
  function paintScore() { if (scoreEl) scoreEl.textContent = s.score + ' m · best ' + s.best + ' m'; }

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(280, canvas.parentNode.clientWidth);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function runner(x, groundY, phase, fallen) {
    var head = groundY - 34;
    ctx.strokeStyle = fallen ? C.accent : C.ink; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, head - 6, 5.5, 0, Math.PI * 2); ctx.stroke();            // head
    ctx.beginPath(); ctx.moveTo(x, head); ctx.lineTo(x - 2, head + 16); ctx.stroke();   // body
    var a = phase ? 1 : -1;
    ctx.beginPath(); ctx.moveTo(x - 1, head + 5); ctx.lineTo(x + 8 * a, head + 12); ctx.moveTo(x - 1, head + 5); ctx.lineTo(x - 8 * a, head + 10); ctx.stroke(); // arms
    ctx.beginPath(); ctx.moveTo(x - 2, head + 16); ctx.lineTo(x + 7 * a, groundY); ctx.moveTo(x - 2, head + 16); ctx.lineTo(x - 7 * a, groundY - (s.y > 0 ? 6 : 0)); ctx.stroke(); // legs
  }
  function hurdle(o) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(o.x, GROUND); ctx.lineTo(o.x, GROUND - o.h); ctx.moveTo(o.x + o.w, GROUND); ctx.lineTo(o.x + o.w, GROUND - o.h); ctx.stroke();
    ctx.fillStyle = C.hl; ctx.fillRect(o.x - 2, GROUND - o.h - 3, o.w + 4, 6);
    ctx.strokeRect(o.x - 2, GROUND - o.h - 3, o.w + 4, 6);
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    // track: ground line + lane marks every 10 m
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, GROUND + .5); ctx.lineTo(W, GROUND + .5); ctx.stroke();
    ctx.fillStyle = C.muted; ctx.font = '12px "DM Mono", monospace';
    var step = 120, off = s.dist % step;
    for (var x = -off; x < W; x += step) {
      ctx.fillRect(Math.round(x), GROUND + 4, 14, 2);
      var m = Math.floor((s.dist + x) / 10);
      if (m >= 0) ctx.fillText(m + ' m', Math.round(x) + 2, GROUND + 20);
    }
    s.obs.forEach(hurdle);
    var still = !s.running || FN.reduced();
    runner(RX, GROUND - s.y, still ? 0 : Math.floor(s.t / 6) % 2, s.over);
    if (!s.running) {
      ctx.fillStyle = C.ink; ctx.font = '12px "DM Mono", monospace';
      var msg = s.over ? 'fell at ' + s.score + ' m · space or tap to go again' : (s.t ? 'paused · space or tap to resume' : 'space or tap to start running');
      var lines = ctx.measureText(msg).width > W - 16 ? msg.split(' · ') : [msg];
      lines.forEach(function (line, i) {
        var w = ctx.measureText(line).width;
        var x = Math.max(8, Math.min(Math.max(RX + 30, W / 2 - w / 2), W - 8 - w));
        ctx.fillText(line, x, 34 - (lines.length - 1 - i) * 18);
      });
    }
  }

  function step() {
    raf = 0;
    if (!s.running) return;
    // step by elapsed time in 60Hz frames, so 120Hz screens don't run the game twice as fast
    var now = performance.now(), k = s.last ? Math.min(3, (now - s.last) / (1000 / 60)) : 1;
    s.last = now;
    s.t += k;
    s.speed = 4 * Math.pow(1.03, Math.floor(s.score / 50));
    s.dist += s.speed * k;
    var was = s.score;
    s.score = Math.floor(s.dist / 10);
    if (s.score !== was) paintScore(); // a metre counter, not a frame counter
    s.vy -= 0.7 * k; s.y = Math.max(0, s.y + s.vy * k); if (s.y === 0) s.vy = 0;
    s.next -= k;
    if (s.next <= 0) {
      s.obs.push({ x: W + 10, w: 12, h: 18 + Math.round(Math.random() * 10) });
      s.next = 60 + Math.round(Math.random() * 60) - Math.min(25, Math.floor(s.score / 20));
    }
    s.obs.forEach(function (o) { o.x -= s.speed * k; });
    s.obs = s.obs.filter(function (o) { return o.x > -30; });
    // collision: the runner's feet box against the hurdle's bar and posts
    var feet = GROUND - s.y;
    for (var i = 0; i < s.obs.length; i++) {
      var o = s.obs[i];
      if (RX + 6 > o.x && RX - 6 < o.x + o.w && feet > GROUND - o.h + 2) { end(); return; }
    }
    draw();
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (s.running) return;
    if (s.over || !s.t) { s.over = false; s.dist = 0; s.score = 0; s.obs = []; s.y = 0; s.vy = 0; s.next = 50; s.t = 0; paintScore(); }
    s.running = true; s.last = 0;
    announce('Hurdle runner started. Press Space to jump, Escape to pause.');
    if (!raf) raf = requestAnimationFrame(step);
  }
  function pause() {
    if (!s.running) return;
    s.running = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    paintScore();
    announce('Paused at ' + s.score + ' metres.');
    draw();
  }
  function end(metres) {
    if (typeof metres === 'number') { s.score = metres; s.dist = metres * 10; }
    s.running = false; s.over = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (s.score > s.best) { s.best = s.score; saveBest(s.best); }
    paintScore();
    announce('Fell at ' + s.score + ' metres. Best ' + s.best + ' metres.');
    draw();
  }
  function jump() { if (s.y === 0) s.vy = 10.5; }
  function act() { if (!s.running) start(); else jump(); }

  FN.game = {
    start: start, pause: pause,
    reset: function () { pause(); s.over = false; s.dist = 0; s.score = 0; s.obs = []; s.t = 0; s.y = 0; paintScore(); draw(); },
    state: function () { return { running: s.running, score: s.score, best: s.best, over: s.over }; },
  };
  if (/[?&]test\b/.test(location.search)) FN.game._debugEnd = function (m) { end(m); };

  function init() {
    var slot = document.getElementById('game');
    if (!slot) return;
    slot.innerHTML =
      '<div class="game-head"><p class="mono">hurdle runner</p><p class="mono game-score"></p></div>' +
      '<div class="game-wrap"><canvas id="fn-game" tabindex="0" aria-label="Hurdle runner: press Space or tap to jump the hurdles" aria-describedby="fn-game-help"></canvas></div>' +
      '<p class="mono game-help" id="fn-game-help">click or focus, then space / ↑ to jump · esc to pause</p>' +
      '<p class="visually-hidden" id="fn-game-status" role="status" aria-live="polite"></p>';
    canvas = slot.querySelector('canvas');
    ctx = canvas.getContext('2d');
    statusEl = slot.querySelector('#fn-game-status');
    scoreEl = slot.querySelector('.game-score');
    if (!ctx) { slot.hidden = true; return; }
    readColors();
    s.best = readBest();
    paintScore();
    size();
    var visible = true;
    // measured at key time: the IntersectionObserver's flag can lag a fresh scroll
    function onScreen() { var r = canvas.getBoundingClientRect(); return r.bottom > 0 && r.top < (window.innerHeight || document.documentElement.clientHeight); }
    canvas.addEventListener('keydown', function (e) {
      if (!onScreen()) return; // off screen the canvas must not own Space
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowUp') { e.preventDefault(); act(); }
      else if (e.key === 'Escape') { pause(); }
    });
    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); canvas.focus(); act(); });
    canvas.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (!visible) { pause(); if (document.activeElement === canvas) canvas.blur(); }
      }, { threshold: 0.2 }).observe(canvas);
    }
    var t = 0;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 120); });
    document.addEventListener('fn:theme', function () { setTimeout(function () { readColors(); draw(); }, 30); });
  }
  if (FN.ready) FN.ready(init); else (FN._init = FN._init || []).push(init);
})();
