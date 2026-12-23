/* "A day on the mountain": scroll-driven sky color, a trail-map minimap, and a snowfall easter egg.
   Adds its own elements to <body>; never touches the page's React-owned nodes. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------- 1. sky: first chair (cold blue) -> midday -> sunset, then the dark footer is apres ---------- */
  var STOPS = [[0, [242, 247, 251]], [0.3, [247, 250, 252]], [0.5, [252, 252, 250]], [0.75, [252, 248, 241]], [1, [252, 244, 243]]];
  var PHASES = [[0, '6:30 AM', 'Drive to Tahoe'], [0.12, '8:30 AM', 'First chair'], [0.3, '10:00 AM', 'Morning runs'], [0.5, '12:30 PM', 'Bluebird midday'], [0.72, '2:45 PM', 'Golden hour'], [0.92, '4:00 PM', 'Last chair']];
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function sky(p) {
    for (var i = 1; i < STOPS.length; i++) if (p <= STOPS[i][0]) {
      var a = STOPS[i - 1], b = STOPS[i]; return mix(a[1], b[1], (p - a[0]) / (b[0] - a[0]));
    }
    return STOPS[STOPS.length - 1][1];
  }

  /* ---------- 2. trail-map minimap ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var map = document.createElement('div');
  map.setAttribute('aria-label', 'Trail map: jump to a section');
  map.style.cssText = 'position:fixed; left:50%; bottom:22px; z-index:60; display:flex; align-items:baseline; gap:8px; padding:9px 16px; border-radius:999px; background:#FFFFFFCC; backdrop-filter:blur(14px) saturate(1.2); -webkit-backdrop-filter:blur(14px) saturate(1.2); box-shadow:0 0 0 1px #12314A12, 0 14px 30px -20px #0E3D5680; font:600 12px Mulish, sans-serif; color:#8A97A3; opacity:0; transform:translate(-50%,10px); transition:opacity .5s ease, transform .6s cubic-bezier(0.22,1,0.36,1); pointer-events:none; white-space:nowrap;';
  map.innerHTML = '<div data-clock style="font:600 16px Newsreader, serif; color:#12314A; letter-spacing:-0.01em; line-height:1;">6:30 AM</div><div data-phase style="font:italic 500 16px Newsreader, serif; color:#B7834A;">Drive to Tahoe</div>';
  var clockEl = map.querySelector('[data-clock]'), phaseEl = map.querySelector('[data-phase]'), lastPhase = -1;
  var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 120 80'); svg.style.cssText = 'display:block; width:94px; height:63px; overflow:visible;';
  svg.innerHTML = '<path d="M2 78 L38 22 L50 34 L66 8 L88 40 L98 30 L118 78" fill="none" stroke="#12314A" stroke-opacity=".22" stroke-width="1" stroke-linejoin="round"/>' +
    '<path d="M14 78 L40 40 L52 50 L66 28 L84 52 L96 44 L108 78" fill="none" stroke="#12314A" stroke-opacity=".08" stroke-width="1" stroke-linejoin="round"/>' +
    '<path id="mtnTrail" d="M66 10 C 52 18, 78 26, 60 34 S 40 46, 62 54 S 84 64, 58 76" fill="none" stroke="#12314A" stroke-opacity=".18" stroke-width="1.2" stroke-linecap="round"/>' +
    '<path id="mtnDone" d="M66 10 C 52 18, 78 26, 60 34 S 40 46, 62 54 S 84 64, 58 76" fill="none" stroke="#2C6FB5" stroke-width="1.6" stroke-linecap="round"/>';
  var trail = svg.querySelector('#mtnTrail'), done = svg.querySelector('#mtnDone');
  var dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', '3'); dot.setAttribute('fill', '#2C6FB5'); dot.setAttribute('stroke', '#FFF'); dot.setAttribute('stroke-width', '1.5');
  svg.appendChild(dot);
  var STATIONS = [
    { label: '8:30 First chair', at: 0, find: function () { return document.getElementById('top'); } },
    { label: '10:00 Work', at: 0.25, find: function () { return document.getElementById('work'); } },
    { label: '2:00 Travel', at: 0.68, find: function () { return document.querySelector('[data-r="pass"]'); } },
    { label: '4:00 Last chair', at: 1, find: function () { return document.getElementById('contact'); } },
  ];
  var tip = document.createElement('div'); tip.style.cssText = 'height:12px; margin-top:4px; white-space:nowrap; color:#12314A; font-weight:700; letter-spacing:.02em;'; 
  STATIONS.forEach(function (s) {
    var L = trail.getTotalLength(), pt = trail.getPointAtLength(L * s.at);
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', '2.4');
    c.setAttribute('fill', '#FFFFFF'); c.setAttribute('stroke', '#12314A'); c.setAttribute('stroke-opacity', '.45'); c.setAttribute('stroke-width', '1'); c.style.cursor = 'pointer';
    c.addEventListener('mouseenter', function () { tip.textContent = s.label; });
    c.addEventListener('mouseleave', function () { tip.textContent = ''; });
    c.addEventListener('click', function () { var el = s.find(); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: reduce ? 'auto' : 'smooth' }); });
    svg.insertBefore(c, dot);
  });

  var raf = 0, lastSky = '';
  function update() {
    raf = 0;
    var foot = document.getElementById('contact');
    var end = foot ? foot.getBoundingClientRect().top + window.scrollY - window.innerHeight : root.scrollHeight - window.innerHeight;
    var p = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 0;
    var c = 'rgb(' + sky(p).map(function (v) { return Math.round(v / 4) * 4; }).join(',') + ')'; /* coarse steps: each change restyles the whole page */ if (c !== lastSky) { lastSky = c; root.style.setProperty('--day', c); }  /* only repaint when the color really changes */
    var wk = document.getElementById('work'), inHero = !wk || wk.getBoundingClientRect().top > window.innerHeight * 0.55;
    var ph = 0; if (!inHero) { ph = 1; PHASES.forEach(function (x, i) { if (i > 1 && p >= x[0]) ph = i; }); }
    if (wk && wk.offsetParent !== null && ph !== lastPhase) { var first = lastPhase === -1; lastPhase = ph; clockEl.textContent = PHASES[ph][1]; phaseEl.textContent = PHASES[ph][2]; if (!first) flash(); }  /* no pill on page load: only when the time changes */
    if (!(wk && wk.offsetParent !== null)) { map.style.opacity = '0'; }
  }
  var hideT = 0;
  function flash() { clearTimeout(hideT); map.style.opacity = '1'; map.style.transform = 'translate(-50%,0)'; hideT = setTimeout(function () { map.style.opacity = '0'; map.style.transform = 'translate(-50%,10px)'; }, 2600); }
  function kick() { if (!raf) raf = requestAnimationFrame(update); }
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  function mount() { if (!document.body) return setTimeout(mount, 30); document.body.appendChild(map); kick(); setTimeout(kick, 800); setTimeout(kick, 2000); }
  mount();

  /* ---------- 3. easter egg: type "shred" or "pow" for snowfall ---------- */
  var buf = '', snowing = false;
  window.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    buf = (buf + (e.key || '').toLowerCase()).slice(-5);
    if (!snowing && (buf.slice(-5) === 'shred' || buf.slice(-3) === 'pow')) snow();
  });
  function snow() {
    snowing = true;
    var cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.cssText = 'position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:9997; transition:opacity 1.2s ease;';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W, H, flakes = [];
    function size() { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
    size(); window.addEventListener('resize', size);
    for (var i = 0; i < (reduce ? 60 : 160); i++) flakes.push({ x: Math.random() * W, y: Math.random() * -H, r: (Math.random() * 2.6 + 1) * dpr, v: (Math.random() * 0.8 + 0.6) * dpr, w: Math.random() * 6.28 });
    var t0 = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,0.92)';
      flakes.forEach(function (f) {
        f.y += f.v * (reduce ? 0.4 : 1.6); f.w += 0.02; f.x += Math.sin(f.w) * 0.6 * dpr;
        if (f.y > H) { f.y = -10; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      });
      ctx.shadowColor = 'rgba(18,49,74,0.25)'; ctx.shadowBlur = 2;
      if (now - t0 < 9000) requestAnimationFrame(frame);
      else { cv.style.opacity = '0'; setTimeout(function () { cv.remove(); snowing = false; }, 1300); }
    })(t0);
  }

})();
