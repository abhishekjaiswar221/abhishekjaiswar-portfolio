/* core.js, Field notebook: theme, clock, nav, reveal motion, toast, copy, contact
   form, command menu. Classic script, attaches to window.FN.
   Adapted copy of the root site's ui.js + motion.js; never linked to them. */
(function () {
  'use strict';
  var FN = (window.FN = window.FN || {});
  var root = document.documentElement;
  FN._cmds = FN._cmds || [];
  FN._init = FN._init || [];

  function store(op, key, val) {
    try {
      if (op === 'get') return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { /* storage unavailable: session only */ }
    return null;
  }
  FN.store = store;
  FN.reduced = function () {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };

  /* ---------------- theme (native light; ignores system and other designs' keys) ---------------- */
  var THEME_KEY = 'fn-theme';
  FN.theme = {
    get: function () { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; },
    set: function (t) {
      t = t === 'dark' ? 'dark' : 'light';
      root.classList.add('theme-swap');
      root.setAttribute('data-theme', t);
      store('set', THEME_KEY, t);
      syncTheme();
      setTimeout(function () { root.classList.remove('theme-swap'); }, 300);
      document.dispatchEvent(new CustomEvent('fn:theme', { detail: t }));
    },
    toggle: function () { FN.theme.set(FN.theme.get() === 'dark' ? 'light' : 'dark'); },
  };
  function syncTheme() {
    var dark = FN.theme.get() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(dark)); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim() || (dark ? '#1A1917' : '#EFEBE3'));
  }

  /* ---------------- clock (IST) ---------------- */
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  FN.clock = {
    format: function (date) { return fmt.format(date) + ' IST'; },
    tick: function () {
      var s = FN.clock.format(new Date());
      document.querySelectorAll('[data-clock]').forEach(function (el) { if (!el.hasAttribute('data-decoding')) el.textContent = s; });
    },
  };

  /* ---------------- reveal: settle, decode, count-up (once per element) ---------------- */
  var GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789·:/<>';
  var numFmt = new Intl.NumberFormat('en-IN');
  function scramble(el, text) {
    if (FN.reduced()) { el.textContent = text; return; }
    var f = 0, total = text.length * 2 + 6;
    el.setAttribute('data-decoding', '');
    // screen readers get the final text; the random glyphs are visual only
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'visually-hidden'; sr.textContent = text;
    var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    el.appendChild(sr); el.appendChild(vis);
    var t = setInterval(function () {
      f++;
      var out = '';
      for (var i = 0; i < text.length; i++) out += (text[i] === ' ' || i * 2 < f - 6) ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      vis.textContent = out;
      if (f >= total) { clearInterval(t); el.textContent = text; el.removeAttribute('data-decoding'); }
    }, 28);
  }
  function countUp(el, to) {
    var suffix = el.getAttribute('data-suffix') || '';
    if (FN.reduced()) { el.textContent = numFmt.format(to) + suffix; return; }
    var start = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - start) / 1200), e = 1 - Math.pow(1 - p, 3);
      el.textContent = numFmt.format(Math.round(to * e)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  var SEL = '[data-reveal],[data-reveal-lines],[data-decode],[data-count]';
  function delayOf(el) { return Number(el.getAttribute('data-delay')) || 0; }
  function arm(el) {
    var d = delayOf(el);
    if (d) el.style.setProperty('--d', String(d));
    if (el.hasAttribute('data-reveal-lines')) el.querySelectorAll('.line > span').forEach(function (s, i) { s.style.setProperty('--i', String(i)); });
  }
  function play(el) {
    if (el._fnPlayed) return;
    el._fnPlayed = true;
    el.classList.add('is-in');
    var d = delayOf(el);
    if (el.hasAttribute('data-decode')) setTimeout(function () { scramble(el, el.getAttribute('data-text') || el.textContent); }, d);
    if (el.hasAttribute('data-count')) setTimeout(function () { countUp(el, Number(el.getAttribute('data-count')) || 0); }, d + 150);
  }
  FN.reveal = {
    init: function () {
      var els = Array.prototype.slice.call(document.querySelectorAll(SEL));
      if (FN.reduced()) { root.classList.add('reduced-motion'); els.forEach(function (el) { el.classList.add('is-in'); }); return; }
      if (!('IntersectionObserver' in window)) { els.forEach(function (el) { arm(el); play(el); }); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); play(en.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
      els.forEach(function (el) { arm(el); io.observe(el); });
    },
  };

  /* ---------------- nav ---------------- */
  function initNav() {
    var nav = document.querySelector('[data-nav]');
    if (!nav) return;
    var btn = nav.querySelector('.menu-btn');
    // Hidden while scrolling down, back as soon as the reader scrolls up. It never hides
    // near the top, with the phone menu or command menu open, or around keyboard focus.
    var lastY = window.scrollY;
    function keyboardInside() {
      var el = document.activeElement;
      return !!el && nav.contains(el) && el.matches(':focus-visible');
    }
    function pinned() { return nav.classList.contains('is-open') || root.classList.contains('cmdk-open') || keyboardInside(); }
    var onScroll = function () {
      var y = Math.max(0, window.scrollY);
      nav.classList.toggle('is-scrolled', y > 24);
      if (y <= nav.offsetHeight) nav.classList.remove('is-hidden');
      else if (Math.abs(y - lastY) < 6) return; // jitter: keep lastY so slow scrolling still adds up
      else nav.classList.toggle('is-hidden', y > lastY && !pinned());
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    nav.addEventListener('focusin', function () { if (keyboardInside()) nav.classList.remove('is-hidden'); });
    function setOpen(open) { nav.classList.toggle('is-open', open); if (btn) btn.setAttribute('aria-expanded', String(open)); }
    if (btn) btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open') && !root.classList.contains('cmdk-open')) { setOpen(false); if (btn) btn.focus(); }
    });
    document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setOpen(false); });
  }

  /* ---------------- toast + copy ---------------- */
  FN.toast = function (msg) {
    var t = document.querySelector('[data-toast]');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast mono'; t.setAttribute('data-toast', ''); t.setAttribute('role', 'status'); t.hidden = true;
      document.body.appendChild(t);
    }
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._t); t._t = setTimeout(function () { t.hidden = true; }, 2200);
  };
  FN.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
  };
  function initCopy() {
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      var state = b.querySelector('.copy-state');
      b.addEventListener('click', function () {
        FN.copy(b.getAttribute('data-copy')).then(function (ok) {
          if (!state) return;
          state.textContent = ok ? 'copied ✓' : 'press ⌘C';
          b.classList.toggle('is-copied', ok);
          clearTimeout(b._t); b._t = setTimeout(function () { state.textContent = 'copy'; b.classList.remove('is-copied'); }, 2000);
        });
      });
    });
  }

  /* ---------------- contact form (mocked submit) ---------------- */
  var EMAIL_RE = /^(?!.*\.\.)[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
  FN.contact = {
    submissions: 0,
    validate: function (v) {
      var errors = {};
      if (!v.name || !String(v.name).trim()) errors.name = 'Tell me what to call you.';
      if (!v.email || !EMAIL_RE.test(String(v.email).trim())) errors.email = 'That email doesn’t look right.';
      if (!v.project || !String(v.project).trim()) errors.project = 'A sentence or two is plenty.';
      return { ok: Object.keys(errors).length === 0, errors: errors };
    },
  };
  function initContact() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    var btn = form.querySelector('[data-submit]');
    var success = form.querySelector('.form-success');
    var busy = false;
    var fields = { name: form.elements.name, email: form.elements.email, project: form.elements.project };
    function show(key, msg) {
      var el = fields[key], err = document.getElementById(el.getAttribute('aria-describedby'));
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      if (err) err.textContent = msg || '';
    }
    Object.keys(fields).forEach(function (k) { fields[k].addEventListener('input', function () { if (fields[k].getAttribute('aria-invalid')) show(k, ''); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var values = { name: fields.name.value, email: fields.email.value, project: fields.project.value };
      var res = FN.contact.validate(values), first = null;
      Object.keys(fields).forEach(function (k) { show(k, res.errors[k]); if (res.errors[k] && !first) first = fields[k]; });
      if (!res.ok) { first.focus(); return; }
      busy = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      setTimeout(function () {
        FN.contact.submissions++;
        btn.removeAttribute('aria-busy');
        form.classList.add('is-sent');
        success.querySelector('.form-success-title').textContent = 'Thanks, ' + values.name.trim().split(/\s+/)[0] + '. Message received.';
        success.hidden = false; success.focus();
      }, 600);
    });
  }

  /* ---------------- command menu ---------------- */
  var SITE = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return s ? new URL('../', s).href : './'; } catch (e) { return './'; }
  })();
  FN.site = SITE;
  function onHome() { return !!document.getElementById('entries') || !!document.querySelector('.fn-hero'); }
  function go(id) {
    var el = document.getElementById(id);
    if (!el || !document.querySelector('.fn-hero')) { location.href = SITE + 'index.html#' + id; return; }
    el.scrollIntoView({ behavior: FN.reduced() ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  }
  function open(url, external) { if (external) window.open(url, '_blank', 'noopener'); else location.href = url; }
  function emailAddr() { var b = document.querySelector('[data-copy]'); return b ? b.getAttribute('data-copy') : 'hello@abhishekjaiswar.dev'; }

  var cmdk = (FN.cmdk = {
    commands: [
      { id: 'go-entries', group: 'Go to', label: 'Field entries', keywords: ['work', 'projects', 'lab'], run: function () { go('entries'); } },
      { id: 'go-products', group: 'Go to', label: 'Own products', keywords: ['started', 'ventures'], run: function () { go('products'); } },
      { id: 'go-services', group: 'Go to', label: 'Services', keywords: ['hire', 'process', 'pricing'], run: function () { go('services'); } },
      { id: 'go-experience', group: 'Go to', label: 'Experience', keywords: ['jobs', 'timeline', 'about'], run: function () { go('experience'); } },
      { id: 'go-stack', group: 'Go to', label: 'Stack', keywords: ['tools', 'tech', 'skills'], run: function () { go('stack'); } },
      { id: 'go-offscreen', group: 'Go to', label: 'Off-screen', keywords: ['travel', 'photos', 'anime', 'running', 'music'], run: function () { go('offscreen'); } },
      { id: 'go-globe', group: 'Go to', label: 'Globe', keywords: ['where', 'time', 'travel'], run: function () { go('globe'); } },
      { id: 'go-contact', group: 'Go to', label: 'Contact', keywords: ['start a project', 'email', 'call'], run: function () { go('contact'); } },
      { id: 'pg-projects', group: 'Pages', label: 'All projects', keywords: ['archive', 'entries'], run: function () { open(SITE + 'projects.html'); } },
      { id: 'pg-notes', group: 'Pages', label: 'Notes', keywords: ['blog', 'writing', 'posts'], run: function () { open(SITE + 'notes/index.html'); } },
      { id: 'pg-links', group: 'Pages', label: 'Links', keywords: ['socials', 'link in bio'], run: function () { open(SITE + 'links.html'); } },
      { id: 'copy-email', group: 'Actions', label: 'Copy email', keywords: ['mail', 'contact'], run: function () { var a = emailAddr(); FN.copy(a).then(function (ok) { FN.toast(ok ? 'Email copied: ' + a : 'Couldn’t copy. It’s ' + a); }); } },
      { id: 'theme', group: 'Actions', label: 'Toggle theme', keywords: ['dark', 'light', 'mode'], run: function () { FN.theme.toggle(); } },
      { id: 'github', group: 'Elsewhere', label: 'GitHub', keywords: ['code', 'repos'], run: function () { open('https://github.com/', true); } },
      { id: 'linkedin', group: 'Elsewhere', label: 'LinkedIn', keywords: ['cv'], run: function () { open('https://www.linkedin.com/', true); } },
    ],
    filter: function (query, commands) {
      var q = String(query || '').trim().toLowerCase();
      if (!q) return commands.slice();
      var scored = [];
      commands.forEach(function (c, i) {
        var l = c.label.toLowerCase(), s = -1;
        if (l.indexOf(q) === 0) s = 3; else if (l.indexOf(q) > -1) s = 2;
        else if ((c.keywords || []).some(function (k) { return k.toLowerCase().indexOf(q) > -1; })) s = 1;
        if (s > -1) scored.push({ c: c, s: s, i: i });
      });
      scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      return scored.map(function (x) { return x.c; });
    },
    open: function () {}, close: function () {},
  });

  function initCmdk() {
    var wrap = document.createElement('div');
    wrap.className = 'cmdk'; wrap.hidden = true;
    wrap.innerHTML =
      '<div class="cmdk-backdrop" data-cmdk-backdrop></div>' +
      '<div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="Command menu">' +
      '<div class="cmdk-search"><span class="mono" aria-hidden="true">&gt;</span>' +
      '<input type="text" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" aria-label="Search commands" placeholder="Jump to a section, page or action" autocomplete="off" spellcheck="false">' +
      '<kbd class="mono">esc</kbd></div>' +
      '<ul class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Commands"></ul>' +
      '<p class="cmdk-empty" hidden>No matches. Try “lab” or “email”.</p>' +
      '<p class="cmdk-foot mono"><span>↑↓ move</span><span>↵ run</span><span>esc close</span></p></div>';
    document.body.appendChild(wrap);
    var input = wrap.querySelector('input'), list = wrap.querySelector('.cmdk-list'), empty = wrap.querySelector('.cmdk-empty');
    var results = [], sel = 0, opener = null;
    function render() {
      results = cmdk.filter(input.value, cmdk.commands);
      if (sel >= results.length) sel = Math.max(0, results.length - 1);
      list.textContent = '';
      var lastGroup = null;
      results.forEach(function (c, i) {
        if (c.group !== lastGroup && !input.value.trim()) {
          var g = document.createElement('li');
          g.className = 'cmdk-group mono'; g.setAttribute('role', 'presentation'); g.textContent = c.group;
          list.appendChild(g); lastGroup = c.group;
        }
        var li = document.createElement('li');
        li.id = 'cmdk-opt-' + c.id; li.className = 'cmdk-item'; li.setAttribute('role', 'option');
        li.innerHTML = '<span></span><span class="mono cmdk-hint"></span>';
        li.firstChild.textContent = c.label; li.lastChild.textContent = c.group;
        li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
        li.addEventListener('click', function () { runAt(i); });
        list.appendChild(li);
      });
      empty.hidden = results.length > 0;
      mark();
    }
    function mark() {
      var opts = list.querySelectorAll('[role=option]');
      opts.forEach(function (o, i) { o.setAttribute('aria-selected', String(i === sel)); });
      var cur = opts[sel];
      if (cur) { input.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
    }
    function runAt(i) { var c = results[i]; if (!c) return; cmdk.close(); c.run(); }
    cmdk.open = function (from) {
      if (!wrap.hidden) return;
      opener = from || document.activeElement;
      input.value = ''; sel = 0; render();
      wrap.hidden = false; root.classList.add('cmdk-open');
      requestAnimationFrame(function () { wrap.classList.add('is-open'); });
      input.focus();
    };
    cmdk.close = function () {
      if (wrap.hidden) return;
      wrap.classList.remove('is-open'); wrap.hidden = true; root.classList.remove('cmdk-open');
      if (opener && opener.focus && document.contains(opener)) opener.focus();
      opener = null;
    };
    input.addEventListener('input', function () { sel = 0; render(); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (results.length) { sel = (sel + 1) % results.length; mark(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (results.length) { sel = (sel - 1 + results.length) % results.length; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); runAt(sel); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmdk.close(); }
      else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
    });
    wrap.querySelector('[data-cmdk-backdrop]').addEventListener('click', function () { cmdk.close(); });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && ((e.key && e.key.toLowerCase() === 'k') || e.code === 'KeyK')) {
        e.preventDefault();
        if (wrap.hidden) cmdk.open(); else cmdk.close();
      }
    });
    document.querySelectorAll('[data-cmdk-open]').forEach(function (b) { b.addEventListener('click', function () { cmdk.open(b); }); });
  }

  /* ---------------- experience view toggle (list ⇄ timeline) ---------------- */
  function initExperience() {
    var box = document.querySelector('.fn-exp');
    if (!box) return;
    document.querySelectorAll('.fn-exp-toggle [data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        box.setAttribute('data-view', v);
        document.querySelectorAll('.fn-exp-toggle [data-view]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
  }

  /* ---------------- stack: keep a tile's name tag on screen ---------------- */
  function initStack() {
    document.querySelectorAll('.stack-tile').forEach(function (tile) {
      var tag = tile.querySelector('.stack-name');
      function place() {
        var box = tile.getBoundingClientRect(), half = tag.offsetWidth / 2, mid = box.left + box.width / 2;
        var edge = 8, right = document.documentElement.clientWidth - edge;
        var nudge = Math.max(0, edge - (mid - half)) - Math.max(0, mid + half - right);
        tag.style.setProperty('--nudge', nudge + 'px');
      }
      tile.parentElement.addEventListener('pointerenter', place);
      tile.addEventListener('focus', place);
    });
  }

  /* ---------------- projects: filter repos by kind (#client, #product, #tool opens pre-filtered) ---------------- */
  function initRepos() {
    var bar = document.querySelector('[data-fn-repos]');
    if (!bar) return;
    var group = bar.querySelector('.repo-filter'), count = bar.querySelector('.repo-count');
    var buttons = group.querySelectorAll('[data-filter]'), cards = document.querySelectorAll('.repo');
    function show(kind) {
      var n = 0;
      cards.forEach(function (c) { var on = kind === 'all' || c.getAttribute('data-kind') === kind; c.hidden = !on; if (on) n++; });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === kind)); });
      count.textContent = n + (n === 1 ? ' project' : ' projects');
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-filter')); }); });
    group.hidden = false;
    var start = location.hash.slice(1);
    if (/^\w+$/.test(start) && group.querySelector('[data-filter="' + start + '"]')) show(start);
  }

  /* ---------------- init ---------------- */
  function init() {
    initRepos();
    initStack();
    initExperience();
    cmdk.commands = cmdk.commands.concat(FN._cmds);
    initCmdk();
    syncTheme();
    initNav();
    initCopy();
    initContact();
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-theme-toggle]');
      if (b) FN.theme.toggle();
    });
    FN.clock.tick();
    setTimeout(function () { FN.clock.tick(); setInterval(FN.clock.tick, 60000); }, 60000 - (Date.now() % 60000) + 50);
  }
  function safeInit() {
    try { init(); } catch (e) { if (window.console) console.warn('[core] init:', e); }
    try { FN.reveal.init(); root.classList.add('motion-ready'); }
    catch (e) { root.classList.remove('js'); document.querySelectorAll(SEL).forEach(function (el) { el.classList.add('is-in'); }); }
    FN._ran = true;
    FN._init.forEach(runSafe);
  }
  function runSafe(f) { try { f(); } catch (e) { if (window.console) console.warn('[init]', e); } }
  // feature scripts load after core (defer order); run now if core already initialised
  FN.ready = function (f) { if (FN._ran) runSafe(f); else FN._init.push(f); };
  FN.onHome = onHome;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeInit); else safeInit();
})();
