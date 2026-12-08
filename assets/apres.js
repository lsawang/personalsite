/* Après: drag the lodge clock from last chair (4:00) to midnight; each hour opens a piece of off-the-clock life.
   Mounts into an empty [data-apres-mount] element and only touches its own children. */
(function () {
  var HOURS = [
    { h: 4, label: '4:00', title: 'Last Chair', kind: 'intro', text: 'The lifts close at four. Here&rsquo;s what the rest of my day looks like. Pick a time, or spin the clock.' },
    { h: 6, label: '6:00', title: 'Golden Hour, Camera Out', kind: 'photos', captions: true, text: 'A few frames from behind the camera: portraits, light, and still life.', items: [
      { src: '/assets/photo/portrait-park.webp', cap: 'Portrait · Late-Afternoon Sun', href: '/assets/photo/portrait-park.webp' },
      { src: '/assets/photo/portrait-lamp.webp', cap: 'Portrait · Sunset Lamp', href: '/assets/photo/portrait-lamp.webp' },
      { src: '/assets/photo/motion-blur.webp', cap: 'Motion Blur Study', href: '/assets/photo/motion-blur.webp' },
      { src: '/assets/photo/still-life.webp', cap: 'Still Life · Print', href: '/assets/photo/still-life.webp' },
    ] },
    { h: 8, label: '8:00', title: 'Dance Practice', kind: 'dance', items: [
      { title: 'Northstar', note: 'Cover · 1:04', url: 'https://youtu.be/zq-kKB3bBys', thumb: 'https://i.ytimg.com/vi/zq-kKB3bBys/hqdefault.jpg' },
      { title: 'Heavenly', note: 'Performance · 0:52', url: 'https://youtu.be/5PHfW2epzL8', thumb: 'https://i.ytimg.com/vi/5PHfW2epzL8/hqdefault.jpg' },
      { title: 'Kirkwood', note: 'Competition · 0:58', url: 'https://youtu.be/uLwa-XRLdUg', thumb: 'https://i.ytimg.com/vi/uLwa-XRLdUg/hqdefault.jpg' },
    ] },
    { h: 10, label: '10:00', title: 'Late-Night Graphics', kind: 'photos', captions: true, items: [
      { src: '/uploads/GRAPHICS/VERDANA TYPOGRAPHY POSTER (2).webp', cap: 'Verdana Typography Poster', href: '/uploads/GRAPHICS/VERDANA TYPOGRAPHY POSTER (2).webp' },
      { src: '/uploads/GRAPHICS/FASHION YT THUMBNAIL  (1).webp', cap: 'Fashion YouTube Thumbnail', href: '/uploads/GRAPHICS/FASHION YT THUMBNAIL  (1).webp' },
      { src: '/assets/include-infosession.webp', cap: '#include Info Session', href: '/assets/include-infosession.webp' },
      { src: '/uploads/FIBERGLASS POSTER (1).webp', cap: 'Fiberglass Poster', href: '/uploads/GRAPHICS/FIBERGLASS POSTER (1).pdf' },
    ] },
    { h: 12, label: '12:00', title: 'Midnight: The Zines', kind: 'zine', text: 'Zines I&rsquo;ve designed. Click through the pages.', books: [
      { name: 'Wave', pages: [
        { src: '/assets/zine/wave-1.webp', cap: 'Cover', single: 1 },
        { src: '/assets/zine/wave-2.webp', cap: '01 · Calm' },
        { src: '/assets/zine/wave-3.webp', cap: '02 · Building' },
        { src: '/assets/zine/wave-4.webp', cap: '03 · Crash' },
        { src: '/assets/zine/wave-5.webp', cap: '04 · Spreading' },
        { src: '/assets/zine/wave-6.webp', cap: '05 · Ebb' },
        { src: '/assets/zine/wave-7.webp', cap: 'Back Cover', single: 1 } ] },
      { name: 'Zine Practice', pages: [ { src: '/assets/zine/practice.webp', cap: 'Practice Spread' } ] } ] },
  ];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function lerp(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  /* muted, editorial skies for each hour: [time, top, middle, horizon, glow]. Low saturation so photos stay the hero. */
  var SKY = [
    [0,    [214, 224, 232], [232, 232, 228], [241, 230, 216], [255, 236, 208]],   /* 4:00  pale afternoon, warm haze */
    [0.25, [226, 210, 196], [232, 204, 188], [214, 178, 170], [246, 206, 168]],   /* 6:00  golden hour, apricot to rose */
    [0.5,  [104, 100, 124], [146, 122, 132], [186, 146, 136], [232, 170, 140]],   /* 8:00  dusk: slate mauve, ember horizon */
    [0.75, [30, 36, 52],    [42, 46, 66],    [62, 60, 82],    [120, 104, 128]],   /* 10:00 blue hour into night */
    [1,    [12, 15, 22],    [17, 22, 32],    [26, 32, 46],    [70, 82, 110]]      /* 12:00 midnight, faint moonlight */
  ];
  function sky(t) {
    for (var i = 1; i < SKY.length; i++) if (t <= SKY[i][0]) {
      var a = SKY[i - 1], b = SKY[i], k = (t - a[0]) / (b[0] - a[0]);
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)];
    }
    var L = SKY[SKY.length - 1]; return [L[1], L[2], L[3], L[4]];
  }

  function mount(m) {
    if (m.__apres) return; m.__apres = true;
    var stage = el('div', 'ap-stage'); m.appendChild(stage);
    var left = el('div', 'ap-left'); stage.appendChild(left);
    var clock = el('div', 'ap-clock'); left.appendChild(clock);
    clock.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" class="ap-face"/>' +
      Array.from({ length: 12 }, function (_, i) { var a = i * 30 * Math.PI / 180, r1 = i % 3 ? 84 : 78; return '<line x1="' + (100 + Math.sin(a) * r1) + '" y1="' + (100 - Math.cos(a) * r1) + '" x2="' + (100 + Math.sin(a) * 90) + '" y2="' + (100 - Math.cos(a) * 90) + '" class="ap-tick' + (i % 3 ? '' : ' big') + '"/>'; }).join('') +
      '<path class="ap-arc" d=""/><line x1="100" y1="100" x2="100" y2="48" class="ap-hour"/><line x1="100" y1="100" x2="100" y2="26" class="ap-min"/><circle cx="100" cy="100" r="5" class="ap-pin"/></svg>' +
      '<div class="ap-time"><b>4:00</b><small>PM</small></div>';
    var hint = el('p', 'ap-hint', 'Drag the slider or the clock to move through the evening'); left.appendChild(hint);
    var range = el('input', 'ap-range'); range.type = 'range'; range.min = 4; range.max = 12; range.step = 0.05; range.value = 4; range.setAttribute('aria-label', 'Time of evening, 4 PM to midnight'); left.appendChild(range);
    var ticks = el('div', 'ap-ticks'); HOURS.forEach(function (H) { var b = el('button', '', H.label); b.type = 'button'; b.addEventListener('click', function () { go(H.h, true); }); ticks.appendChild(b); }); left.appendChild(ticks);

    var right = el('div', 'ap-right'); stage.appendChild(right);
    var panels = HOURS.map(function (H) {
      var p = el('section', 'ap-panel');
      p.appendChild(el('p', 'ap-ph', H.label + (H.h === 12 ? ' AM' : ' PM')));
      p.appendChild(el('h3', 'ap-pt', H.title));
      if (H.text) p.appendChild(el('p', 'ap-ptext', H.text));
      if (H.kind === 'photos') {
        var g = el('div', 'ap-photos');
        H.items.forEach(function (it, i) {
          var f = el(it.href ? 'a' : 'figure', 'ap-photo'); if (it.href) { f.href = it.href; f.target = '_blank'; f.rel = 'noopener'; }
          f.style.setProperty('--r', [-3, 2, -1.5, 3][i % 4] + 'deg'); f.style.setProperty('--i', i);
          var img = el('img'); img.src = it.src; img.alt = it.cap; img.loading = 'lazy'; f.appendChild(img); if (H.captions) f.appendChild(el('span', '', it.cap)); g.appendChild(f);
        });
        p.appendChild(g);
      }
      if (H.kind === 'dance') {
        var d = el('div', 'ap-dances');
        H.items.forEach(function (it, i) {
          var a = el('a', 'ap-dance'); a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; a.style.setProperty('--i', i);
          a.innerHTML = '<span class="ap-dthumb"><img loading="lazy" src="' + it.thumb + '" alt=""><i>▶</i></span><b>' + it.title + '</b><small>' + it.note + '</small>';
          d.appendChild(a);
        });
        p.appendChild(d);
      }
      if (H.kind === 'zine') {
        var z = el('div', 'ap-zine'), tabs = el('div', 'ap-ztabs'), view = el('div', 'ap-zview'), zimg = el('img'), bar = el('div', 'ap-zbar');
        var prev = el('button', 'ap-zbtn', '&larr;'), next = el('button', 'ap-zbtn', '&rarr;'), zcap = el('span', 'ap-zcap');
        prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
        zimg.alt = ''; zimg.loading = 'lazy'; view.appendChild(zimg); bar.appendChild(prev); bar.appendChild(zcap); bar.appendChild(next);
        var bk = 0, pg = 0;
        function show(dir) {
          var B = H.books[bk], P = B.pages[pg];
          view.classList.toggle('single', !!P.single);
          if (!reduce && dir) { zimg.animate([{ opacity: 0, transform: 'translateX(' + (dir * 18) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22,1,0.36,1)' }); }
          zimg.src = P.src; zimg.alt = B.name + ': ' + P.cap;
          zcap.innerHTML = '<b>' + P.cap + '</b><small>' + (pg + 1) + ' / ' + B.pages.length + '</small>';
          prev.disabled = pg === 0; next.disabled = pg === B.pages.length - 1; bar.style.display = B.pages.length > 1 ? '' : 'none';
          [].forEach.call(tabs.children, function (x, j) { x.classList.toggle('on', j === bk); });
        }
        H.books.forEach(function (B, j) { var b = el('button', 'ap-ztab', B.name); b.type = 'button'; b.addEventListener('click', function () { bk = j; pg = 0; show(0); }); tabs.appendChild(b); });
        prev.addEventListener('click', function () { if (pg > 0) { pg--; show(-1); } });
        next.addEventListener('click', function () { var n = H.books[bk].pages.length; if (pg < n - 1) { pg++; show(1); } });
        view.addEventListener('click', function () { var n = H.books[bk].pages.length; if (pg < n - 1) { pg++; show(1); } });
        z.appendChild(tabs); z.appendChild(view); z.appendChild(bar); p.appendChild(z); show(0);
      }
      if (H.kind === 'intro') {
        var wrap = el('div', 'ap-intro');
        var ph = el('figure', 'ap-introphoto'); var im = el('img'); im.src = '/uploads/Screenshot 2026-09-02 at 12.25.35 PM.webp'; im.alt = 'View from the chairlift on the last ride up'; ph.appendChild(im); ph.appendChild(el('span', '', 'Last ride up, 3:52 PM')); wrap.appendChild(ph);
        var board = el('div', 'ap-board'); board.appendChild(el('p', 'ap-bh', 'Tonight at the lodge'));
        HOURS.slice(1).forEach(function (X, j) {
          var row = el('button', 'ap-brow'); row.type = 'button'; row.style.setProperty('--i', j);
          row.innerHTML = '<b>' + X.label + '</b><span>' + X.title.replace(/^Midnight: /, '') + '</span><i>&rarr;</i>';
          row.addEventListener('click', function () { go(X.h, true); });
          board.appendChild(row);
        });
        wrap.appendChild(board); p.appendChild(wrap);
      }
      right.appendChild(p); return p;
    });

    var cur = -1, t = 4;
    function draw(v) {
      t = v; var k = (v - 4) / 8;
      var c = sky(k); stage.style.background = 'radial-gradient(90% 60% at 78% 108%, rgba(' + c[3].join(',') + ',0.38) 0%, rgba(' + c[3].join(',') + ',0) 70%), linear-gradient(180deg, rgb(' + c[0].join(',') + ') 0%, rgb(' + c[1].join(',') + ') 62%, rgb(' + c[2].join(',') + ') 100%)';
      stage.classList.toggle('is-night', k > 0.42);
      var hh = Math.floor(v), mm = Math.round((v - hh) * 60) % 60;
      clock.querySelector('b').textContent = (hh > 12 ? hh - 12 : hh) + ':' + (mm < 10 ? '0' : '') + mm;
      clock.querySelector('small').textContent = v >= 12 ? 'AM' : 'PM';
      var hourA = (v % 12) * 30, minA = (v - hh) * 360;
      clock.querySelector('.ap-hour').setAttribute('transform', 'rotate(' + hourA + ' 100 100)');
      clock.querySelector('.ap-min').setAttribute('transform', 'rotate(' + minA + ' 100 100)');
      var a0 = 120 * Math.PI / 180, a1 = ((v % 12 || 12) === 12 && v >= 12 ? 360 : (v % 12) * 30) * Math.PI / 180;
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      clock.querySelector('.ap-arc').setAttribute('d', v <= 4.01 ? '' : 'M ' + (100 + Math.sin(a0) * 70) + ' ' + (100 - Math.cos(a0) * 70) + ' A 70 70 0 ' + large + ' 1 ' + (100 + Math.sin(a1) * 70) + ' ' + (100 - Math.cos(a1) * 70));
      var idx = 0; HOURS.forEach(function (H, i) { if (v >= H.h - 1) idx = i; });
      if (idx !== cur) {
        panels.forEach(function (p, i) { p.classList.toggle('on', i === idx); });
        [].forEach.call(ticks.children, function (b, i) { b.classList.toggle('on', i === idx); });
        cur = idx;
      }
      range.value = v;
    }
    function go(target, animate) {
      if (!animate || reduce) return draw(target);
      var from = t, t0 = performance.now(), dur = 700;
      (function f(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); draw(from + (target - from) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    range.addEventListener('input', function () { draw(parseFloat(range.value)); });
    range.addEventListener('change', function () { var near = HOURS.reduce(function (a, H) { return Math.abs(H.h - t) < Math.abs(a - t) ? H.h : a; }, 4); go(near, true); });
    /* drag the clock face */
    var svg = clock.querySelector('svg'), dragging = false;
    function fromPointer(e) {
      var r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      var ang = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, hr = ang / 30; if (hr < 4) hr += 12; hr = Math.max(4, Math.min(12, hr));
      draw(hr);
    }
    svg.addEventListener('pointerdown', function (e) { dragging = true; svg.setPointerCapture(e.pointerId); fromPointer(e); });
    svg.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
    svg.addEventListener('pointerup', function () { dragging = false; range.dispatchEvent(new Event('change')); });
    draw(4);
    var touched = false; [range, svg, ticks].forEach(function (n) { n.addEventListener('pointerdown', function () { touched = true; clock.classList.remove('ap-nudge'); }); });
    if (!reduce) clock.classList.add('ap-nudge');
  }
  function scan() { [].forEach.call(document.querySelectorAll('[data-apres-mount]'), mount); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') scan(); else document.addEventListener('DOMContentLoaded', scan);
})();
