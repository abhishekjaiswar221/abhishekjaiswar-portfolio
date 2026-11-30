/* globe.js: draggable WebGL globe (vendored cobe), travel pins, the visitor's
   rough city (ipwho.is) and live temperatures at both ends (Open-Meteo).
   Nothing runs until the section scrolls into view; results are cached for the
   visit. Every failure falls back: no IP → browser timezone, no weather → no
   temperatures, no WebGL → the static SVG. */
(function () {
  'use strict';
  var FN = (window.FN = window.FN || {});
  var ME = { city: 'Pune', place: 'Pune, India', tz: 'Asia/Kolkata', lat: 18.52, lon: 73.86 }; // placeholder city
  var CACHE = 'fn-globe';
  var IP_URL = 'https://ipwho.is/';

  /* ---------------- timezone → coordinates (fallback when the IP lookup fails) ---------------- */
  var TZ = {
    'Asia/Kolkata': [18.5, 73.9], 'Asia/Calcutta': [18.5, 73.9], 'Asia/Dubai': [25.2, 55.3], 'Asia/Karachi': [24.9, 67.0],
    'Asia/Dhaka': [23.8, 90.4], 'Asia/Kathmandu': [27.7, 85.3], 'Asia/Colombo': [6.9, 79.9], 'Asia/Singapore': [1.35, 103.8],
    'Asia/Kuala_Lumpur': [3.1, 101.7], 'Asia/Bangkok': [13.8, 100.5], 'Asia/Jakarta': [-6.2, 106.8], 'Asia/Shanghai': [31.2, 121.5],
    'Asia/Hong_Kong': [22.3, 114.2], 'Asia/Tokyo': [35.7, 139.7], 'Asia/Seoul': [37.6, 127.0], 'Asia/Manila': [14.6, 121.0],
    'Asia/Riyadh': [24.7, 46.7], 'Asia/Qatar': [25.3, 51.5], 'Asia/Jerusalem': [31.8, 35.2], 'Europe/Istanbul': [41.0, 29.0],
    'Europe/London': [51.5, -0.13], 'Europe/Dublin': [53.3, -6.3], 'Europe/Lisbon': [38.7, -9.1], 'Europe/Paris': [48.9, 2.35],
    'Europe/Berlin': [52.5, 13.4], 'Europe/Amsterdam': [52.4, 4.9], 'Europe/Madrid': [40.4, -3.7], 'Europe/Rome': [41.9, 12.5],
    'Europe/Stockholm': [59.3, 18.1], 'Europe/Warsaw': [52.2, 21.0], 'Europe/Zurich': [47.4, 8.5], 'Europe/Moscow': [55.8, 37.6],
    'Africa/Cairo': [30.0, 31.2], 'Africa/Lagos': [6.5, 3.4], 'Africa/Nairobi': [-1.3, 36.8], 'Africa/Johannesburg': [-26.2, 28.0],
    'America/New_York': [40.7, -74.0], 'America/Toronto': [43.7, -79.4], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105.0],
    'America/Los_Angeles': [34.1, -118.2], 'America/Vancouver': [49.3, -123.1], 'America/Mexico_City': [19.4, -99.1],
    'America/Sao_Paulo': [-23.6, -46.6], 'America/Argentina/Buenos_Aires': [-34.6, -58.4], 'America/Bogota': [4.7, -74.1],
    'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145.0], 'Australia/Perth': [-31.95, 115.9], 'Pacific/Auckland': [-36.8, 174.8],
  };
  var ALIAS = {
    'Asia/Katmandu': 'Asia/Kathmandu', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
    'Asia/Saigon': 'Asia/Bangkok', 'Asia/Ho_Chi_Minh': 'Asia/Bangkok', 'Asia/Rangoon': 'Asia/Bangkok', 'Asia/Yangon': 'Asia/Bangkok',
    'Asia/Taipei': 'Asia/Shanghai', 'Europe/Kiev': 'Europe/Warsaw', 'Europe/Kyiv': 'Europe/Warsaw',
    'Europe/Brussels': 'Europe/Amsterdam', 'Europe/Vienna': 'Europe/Berlin', 'Europe/Prague': 'Europe/Berlin',
    'Europe/Helsinki': 'Europe/Stockholm', 'Europe/Oslo': 'Europe/Stockholm', 'Europe/Copenhagen': 'Europe/Stockholm',
    'Europe/Athens': 'Europe/Istanbul', 'America/Indianapolis': 'America/New_York', 'America/Indiana/Indianapolis': 'America/New_York',
    'America/Detroit': 'America/New_York', 'America/Montreal': 'America/Toronto', 'America/Phoenix': 'America/Denver',
    'America/Lima': 'America/Bogota', 'America/Santiago': 'America/Argentina/Buenos_Aires', 'Pacific/Honolulu': 'America/Los_Angeles',
    'Australia/Brisbane': 'Australia/Sydney', 'Australia/Adelaide': 'Australia/Melbourne', 'Asia/Muscat': 'Asia/Dubai', 'Asia/Kuwait': 'Asia/Riyadh',
  };
  function visitorTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { return null; } }
  function tzCoords(tz) { var c = TZ[tz] || TZ[ALIAS[tz]]; return c ? { lat: c[0], lon: c[1] } : null; }
  function offsetMinutes(tz, date) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    return Math.round((asUTC - Math.floor(date.getTime() / 60000) * 60000) / 60000);
  }
  function minutesApart(tz) {
    if (!tz) return null;
    try { var now = new Date(), m = offsetMinutes(ME.tz, now) - offsetMinutes(tz, now); return isFinite(m) ? m : null; } catch (e) { return null; }
  }
  function hm(tz) { return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); }

  /* ---------------- data ---------------- */
  function getJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function fin(n) { return typeof n === 'number' && isFinite(n); }

  function locate() {
    var tz = visitorTz();
    function fromTz() {
      var c = tz && tz !== 'UTC' && tz !== 'Etc/UTC' ? tzCoords(tz) : null;
      return c ? { lat: c.lat, lon: c.lon, city: null, source: 'tz' } : { lat: null, lon: null, city: null, source: 'none' };
    }
    return getJSON(IP_URL).then(function (j) {
      if (!j || j.success !== true || !fin(j.latitude) || !fin(j.longitude)) return fromTz();
      var city = typeof j.city === 'string' && j.city.trim() ? j.city.trim() : null;
      return { lat: j.latitude, lon: j.longitude, city: city, source: 'ip' };
    }, fromTz);
  }
  function weather(lat, lon) {
    if (!fin(lat) || !fin(lon)) return Promise.resolve(null);
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(2) + '&longitude=' + lon.toFixed(2) + '&current=temperature_2m';
    return getJSON(url).then(function (j) {
      var t = j && j.current && j.current.temperature_2m;
      return fin(t) ? Math.round(t) : null;
    }, function () { return null; });
  }

  /* ---------------- copy (pure) ---------------- */
  function gapText(m) {
    var a = Math.abs(m), h = Math.floor(a / 60), mm = a % 60;
    return (h ? h + 'h' : '') + (h && mm ? ' ' : '') + (mm ? mm + 'm' : '');
  }
  function copy(s) {
    var you = s.you || {}, out = [];
    var meBit = 'I’m in ' + ME.city + (fin(s.meTemp) ? ', where it’s ' + s.meTemp + '°C' : '') + '.';
    if (you.city) out.push('You’re near ' + you.city + (fin(s.youTemp) ? ', where it’s ' + s.youTemp + '°C' : '') + '.');
    out.push(meBit);
    if (s.minutesApart === 0) out.push('We’re in the same time zone, so any hour of your day works.');
    else if (fin(s.minutesApart)) {
      var line = gapText(s.minutesApart) + ' apart';
      if (!you.city && s.youTime) line = 'It’s ' + s.youTime + ' for you and ' + s.meTime + ' for me · ' + line;
      out.push(line + '. I keep a few hours to overlap with your day.');
    } else out.push('I keep a few hours to overlap with your day, wherever you are.');
    return out.join(' ');
  }

  /* ---------------- projection (matches cobe 2.x: rotate Y by phi, then X by theta) ---------------- */
  var PI = Math.PI;
  function vec(lat, lon) {
    var r = lat * PI / 180, a = lon * PI / 180 - PI, o = Math.cos(r);
    return [-o * Math.cos(a), Math.sin(r), o * Math.sin(a)];
  }
  function project(lat, lon, phi, theta, size) {
    var p = vec(lat, lon), R = size * 0.4, c = size / 2;
    var x1 = p[0] * Math.cos(phi) + p[2] * Math.sin(phi);
    var z1 = -p[0] * Math.sin(phi) + p[2] * Math.cos(phi);
    var y2 = p[1] * Math.cos(theta) - z1 * Math.sin(theta);
    var z2 = p[1] * Math.sin(theta) + z1 * Math.cos(theta);
    return { x: c + R * x1, y: c - R * y2, visible: z2 > 0.05 };
  }
  function focusPhi(lat, lon) { var p = vec(lat, lon); return Math.atan2(-p[0], p[2]); }

  /* ---------------- render ---------------- */
  var state = { phi: 0, theta: 0.28, vphi: 0, auto: true, globe: null, size: 0, raf: 0, inView: false, target: null, you: null, active: null };

  function colors() {
    var dark = FN.theme && FN.theme.get() === 'dark';
    return dark
      ? { dark: 1, diffuse: 1.3, mapBrightness: 5.5, mapBaseBrightness: 0, baseColor: [0.3, 0.28, 0.25], markerColor: [1, 0.83, 0.23], glowColor: [0.1, 0.098, 0.09], arcColor: [1, 0.83, 0.23] }
      : { dark: 0, diffuse: 1.05, mapBrightness: 6, mapBaseBrightness: 0.05, baseColor: [0.98, 0.96, 0.91], markerColor: [0.14, 0.27, 0.85], glowColor: [0.94, 0.92, 0.89], arcColor: [0.14, 0.27, 0.85] };
  }
  function markers(pins) {
    var m = pins.map(function (p) { return { location: [p.lat, p.lon], size: 0.035 }; });
    m.push({ location: [ME.lat, ME.lon], size: 0.08 });
    if (state.you) m.push({ location: [state.you.lat, state.you.lon], size: 0.07 });
    return m;
  }
  function arcs() {
    if (!state.you || state.you.source !== 'ip' || (Math.abs(state.you.lat - ME.lat) < 1 && Math.abs(state.you.lon - ME.lon) < 1)) return [];
    return [{ from: [state.you.lat, state.you.lon], to: [ME.lat, ME.lon] }];
  }

  function makeGlobe(canvas, pins) {
    if (typeof window.createGlobe !== 'function') throw new Error('cobe missing');
    var probe = document.createElement('canvas'), gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) throw new Error('no webgl');
    // release the probe's context so the page holds only the globe's
    var lose = gl.getExtension && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    var size = canvas.parentNode.clientWidth || 400;
    state.size = size;
    var opts = colors();
    opts.devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
    opts.width = size; opts.height = size;
    opts.phi = state.phi; opts.theta = state.theta;
    opts.mapSamples = 16000; opts.markers = markers(pins); opts.arcs = arcs(); opts.arcWidth = 0.6; opts.arcHeight = 0.25; opts.markerElevation = 0.01;
    canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
    return window.createGlobe(canvas, opts);
  }

  function frame(canvas, labels, pins) {
    state.raf = 0;
    if (state.target !== null) {
      var d = ((state.target - state.phi + 3 * PI) % (2 * PI)) - PI;
      if (Math.abs(d) < 0.002) state.target = null; else state.phi += d * 0.12;
    } else if (!state.dragging) {
      if (Math.abs(state.vphi) > 0.0005) { state.phi += state.vphi; state.vphi *= 0.95; }
      else if (state.auto && !FN.reduced()) state.phi += 0.0025;
    }
    try { state.globe.update({ phi: state.phi, theta: state.theta }); }
    catch (e) { fallBack(canvas); return; }
    canvas.setAttribute('data-phi', state.phi.toFixed(2));
    placeLabels(labels, pins);
    // idle (no spin, no inertia, no fly-to, no drag) → stop; input calls kick() to resume
    var moving = state.target !== null || state.dragging || Math.abs(state.vphi) > 0.0005 || (state.auto && !FN.reduced());
    if (state.inView && moving) state.raf = requestAnimationFrame(function () { frame(canvas, labels, pins); });
  }
  // WebGL died mid-session (context lost, driver reset): show the static globe instead
  function fallBack(canvas) {
    state.globe = null; state.raf = 0;
    document.documentElement.classList.add('no-webgl');
    var stage = canvas.closest('[data-globe]'); if (stage) stage.classList.remove('is-live');
    canvas.hidden = true;
    // cobe wraps the canvas in its own sized div: hide it too, or the stage doubles in height
    var wrap = canvas.parentNode; if (wrap && stage && wrap !== stage) wrap.style.display = 'none';
    var labels = stage && stage.querySelector('.globe-labels'); if (labels) labels.hidden = true;
    var card = document.querySelector('.pin-card'); if (card) { card.style.transform = ''; card.classList.remove('is-behind'); }
  }
  function nearMe(p) { return p && Math.abs(p.lat - ME.lat) < 1 && Math.abs(p.lon - ME.lon) < 1; }
  function kick(canvas, labels, pins) { if (!state.raf && state.globe) state.raf = requestAnimationFrame(function () { frame(canvas, labels, pins); }); }

  function placeLabels(labels, pins) {
    var items = [{ key: 'me', lat: ME.lat, lon: ME.lon, text: 'me · ' + ME.city }];
    if (state.you && state.you.source === 'ip' && !nearMe(state.you)) items.push({ key: 'you', lat: state.you.lat, lon: state.you.lon, text: 'you' + (state.you.city ? ' · ' + state.you.city : '') });
    items.forEach(function (it) {
      var el = labels.querySelector('[data-label="' + it.key + '"]');
      if (!el) { el = document.createElement('span'); el.className = 'globe-label globe-label--' + it.key; el.setAttribute('data-label', it.key); el.textContent = it.text; labels.appendChild(el); }
      var p = project(it.lat, it.lon, state.phi, state.theta, state.size);
      el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      el.hidden = !p.visible;
    });
    var card = document.querySelector('.pin-card');
    if (card && state.active !== null && !card.hidden) {
      var pin = pins[state.active], q = project(pin.lat, pin.lon, state.phi, state.theta, state.size);
      // keep the card 8px inside the screen on narrow phones
      var base = card.offsetParent ? card.offsetParent.getBoundingClientRect().left + card.offsetLeft : 0;
      var x = Math.max(8 - base, Math.min(q.x, document.documentElement.clientWidth - 8 - card.offsetWidth - base));
      card.style.transform = 'translate(' + x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)';
      card.classList.toggle('is-behind', !q.visible);
    }
  }

  function showPin(i, pins) {
    var pin = pins[i], card = document.querySelector('.pin-card');
    if (!pin || !card) return;
    state.active = i;
    card.innerHTML = '<img src="' + pin.photo + '" alt="" width="120" height="80"><span class="pin-name"></span><span class="pin-year mono"></span><span class="pin-note"></span>';
    card.querySelector('.pin-name').textContent = pin.name;
    card.querySelector('.pin-year').textContent = String(pin.year);
    card.querySelector('.pin-note').textContent = pin.note || '';
    card.hidden = false;
    document.querySelectorAll('.pin-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pin')) === i)); });
    state.auto = false; state.vphi = 0;
    state.target = focusPhi(pin.lat, pin.lon);
  }

  /* ---------------- init ---------------- */
  function readCache() { try { return JSON.parse(sessionStorage.getItem(CACHE) || 'null'); } catch (e) { return null; } }
  function writeCache(v) { try { sessionStorage.setItem(CACHE, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  function init(section) {
    var stage = section.querySelector('[data-globe]');
    var canvas = section.querySelector('#fn-globe-canvas');
    var labels = section.querySelector('.globe-labels');
    var copyEl = section.querySelector('[data-globe-copy]');
    var pins = [];
    try { pins = JSON.parse((document.getElementById('fn-pins') || {}).textContent || '[]'); } catch (e) { pins = []; }
    var tz = visitorTz();
    var same = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
    state.phi = focusPhi(ME.lat, ME.lon) - 0.35;

    function render(data) {
      state.you = data.loc && fin(data.loc.lat) ? data.loc : null;
      var mins = same ? 0 : minutesApart(tz && tz !== 'UTC' && tz !== 'Etc/UTC' ? tz : null);
      var you = state.you ? { city: state.you.city } : null;
      copyEl.textContent = copy({ you: you, youTemp: data.youTemp, meTemp: data.meTemp, minutesApart: mins, youTime: tz && mins !== null ? hm(tz) : null, meTime: hm(ME.tz) });
      if (state.globe) state.globe.update({ markers: markers(pins), arcs: arcs() });
      buildOnce();
    }
    var built = false;
    function buildOnce() { if (built) return; built = true; setTimeout(function () { buildGlobe(); }, 0); }
    setTimeout(buildOnce, 2500); // data hung: build anyway

    // data: cached for the visit
    var cached = readCache();
    if (cached) render(cached);
    else {
      locate().then(function (loc) {
        return Promise.all([loc.source === 'ip' ? weather(loc.lat, loc.lon) : Promise.resolve(null), weather(ME.lat, ME.lon)]).then(function (t) {
          var data = { loc: loc, youTemp: loc.source === 'ip' ? t[0] : null, meTemp: t[1] };
          writeCache(data); render(data);
        });
      }).catch(function () { render({ loc: null, youTemp: null, meTemp: null }); });
    }

    // interaction
    document.querySelectorAll('.pin-btn').forEach(function (b) {
      b.addEventListener('click', function () { showPin(Number(b.getAttribute('data-pin')), pins); kick(canvas, labels, pins); });
    });
    // the WebGL build (a blocking shader compile) runs only after the copy is on the
    // page, so slow devices never wait on it for the words
    var buildGlobe = function () {
      // the globe itself
      try {
        state.globe = makeGlobe(canvas, pins);
        canvas.hidden = false;
        stage.classList.add('is-live');
      } catch (e) {
        state.globe = null;
        document.documentElement.classList.add('no-webgl');
      }

      if (!state.globe) return;
      var lastX = 0, lastY = 0;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallBack(canvas); });
      // apply a rotation now (drag / keys), or fall back if WebGL has died
      function turn() {
        if (!state.globe) return;
        try { state.globe.update({ phi: state.phi, theta: state.theta }); } catch (err) { fallBack(canvas); return; }
        canvas.setAttribute('data-phi', state.phi.toFixed(2));
        placeLabels(labels, pins);
      }
      canvas.addEventListener('pointerdown', function (e) {
        state.dragging = true; state.auto = false; state.target = null; state.vphi = 0;
        lastX = e.clientX; lastY = e.clientY;
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        canvas.classList.add('is-grabbing');
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!state.dragging) return;
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        var k = 4 / (state.size || 400);
        state.phi += dx * k; state.vphi = dx * k;
        state.theta = Math.max(-0.6, Math.min(0.8, state.theta + dy * k));
        turn();
      });
      function end() { state.dragging = false; canvas.classList.remove('is-grabbing'); kick(canvas, labels, pins); }
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('keydown', function (e) {
        var step = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
        if (!step) return;
        e.preventDefault();
        state.auto = false; state.target = null; state.vphi = 0;
        state.phi += step[0];
        state.theta = Math.max(-0.6, Math.min(0.8, state.theta + step[1]));
        turn();
      });
      document.addEventListener('fn:theme', function () { if (state.globe) state.globe.update(colors()); });
      var resizeT = 0;
      window.addEventListener('resize', function () {
        clearTimeout(resizeT);
        resizeT = setTimeout(function () {
          var size = stage.clientWidth || state.size;
          if (Math.abs(size - state.size) < 2) return;
          state.size = size; canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
          if (state.globe) state.globe.update({ width: size, height: size });
        }, 120);
      });
      // only animate while visible
      new IntersectionObserver(function (en) {
        state.inView = en[0].isIntersecting;
        if (state.inView) kick(canvas, labels, pins);
      }).observe(stage);
      turn();
    };
  }

  FN.globe = {
    me: ME, locate: locate, weather: weather, copy: copy, project: project,
    init: function (section) { if (section && !section._fnGlobe) { section._fnGlobe = true; init(section); } },
  };

  FN.ready(function () {
    var section = document.getElementById('globe');
    if (!section || !section.querySelector('[data-globe]')) return;
    if (!('IntersectionObserver' in window)) { FN.globe.init(section); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); FN.globe.init(section); }
    }, { rootMargin: '200px 0px' });
    io.observe(section);
  });
})();
