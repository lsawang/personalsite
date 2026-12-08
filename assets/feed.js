/* The Feed: "Higher or lower?" game + sortable post dashboard.
   Mounts into an empty [data-feed-mount] element and only touches its own children. */
(function () {
  var POSTS = {
    rui:     { title: '“Guess who our RUI is”', where: 'EKHO · TikTok', href: 'https://www.tiktok.com/t/ZP83DYr9G/', img: '/assets/feed/img_4702.webp', views: 212200, likes: 22300, saves: 1671, shares: 157, comments: 178 },
    dear:    { title: '“dear dance”', where: 'EKHO · TikTok', href: 'https://www.tiktok.com/t/ZP83DD8rL/', img: '', views: 72500, likes: 4132, saves: 165, shares: 53, comments: 21 },
    gnarly:  { title: '“Gnarly” cover', where: 'EKHO · Instagram', href: 'https://www.instagram.com/reel/DRvlbyKiXV2/', img: '', views: 4530, likes: 179, saves: null, shares: 5, comments: 5 },
    fashion: { title: '“Fashion” cover', where: 'EKHO · Instagram', href: 'https://www.instagram.com/reel/DaIe0AeJO6M/', img: '', views: 2464, likes: 260, saves: null, shares: 21, comments: null },
    fall:    { title: 'Fall Audition 2024', where: 'EKHO · Instagram', href: '', img: '', views: 4249, likes: 105, saves: 7, shares: 19, comments: 7 },
    winter:  { title: 'Winter Season 2026', where: 'EKHO · Instagram', href: '', img: '', views: 3901, likes: 82, saves: 1, shares: 11, comments: 3 },
    talent:  { title: 'Talent Ignored', where: 'Boys II Planet · TikTok', href: 'https://www.tiktok.com/t/ZP83DJ4Gw/', img: '/assets/feed/img_4701.webp', views: 171500, likes: 21500, saves: 891, shares: 220, comments: 624 },
    lineup:  { title: 'Line Up Prediction', where: 'Boys II Planet · TikTok', href: 'https://www.tiktok.com/t/ZP83DUBHR/', img: '/assets/feed/img_4699.webp', views: 74300, likes: 8190, saves: 410, shares: 97, comments: 328 },
    range:   { title: 'His Range???', where: 'Boys II Planet · TikTok', href: 'https://www.tiktok.com/t/ZP83DBoST/', img: '/assets/feed/img_4700.webp', views: 43000, likes: 2612, saves: 253, shares: 36, comments: 35 },
  };
  /* "why" lines marked [ ] are placeholders for Lisa to write */
  var ROUNDS = [
    { a: 'talent', b: 'range', metric: 'views', why: '[Your note: why “Talent Ignored” took off]' },
    { a: 'dear', b: 'rui', metric: 'views', why: '[Your note: what made “Guess who our RUI is” spread]' },
    { a: 'gnarly', b: 'fashion', metric: 'likes', why: 'Trick question: “Fashion” had about half the views but more likes. A smaller audience that loved it.' },
    { a: 'lineup', b: 'rui', metric: 'saves', why: '1,671 saves: people kept it to come back to, not just watched once.' },
    { a: 'winter', b: 'fall', metric: 'shares', why: '[Your note: what changed between the two audition campaigns]' },
  ];
  var LABEL = { views: 'views', likes: 'likes', saves: 'saves', shares: 'shares' };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmt(n) { if (n == null) return '—'; if (n >= 1000) return (n >= 100000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)) + 'K'; return String(n); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function thumb(p) {
    var t = el('div', 'fd-thumb');
    if (p.img) { var i = el('img'); i.src = p.img; i.alt = ''; i.loading = 'lazy'; t.appendChild(i); }
    else { t.classList.add('fd-ph'); t.appendChild(el('span', '', 'Add a still<br><small>' + p.title + '</small>')); }
    return t;
  }
  function countUp(node, to, dur) {
    if (to == null) { node.textContent = '—'; return; }
    if (reduce) { node.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function f(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); node.textContent = fmt(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  function game(root) {
    var i = 0, score = 0;
    var box = el('div', 'fd-game'); root.appendChild(box);
    function render() {
      box.innerHTML = '';
      if (i >= ROUNDS.length) return end();
      var r = ROUNDS[i], A = POSTS[r.a], B = POSTS[r.b];
      var head = el('div', 'fd-head');
      head.appendChild(el('p', 'fd-q', 'Which post got more <b>' + LABEL[r.metric] + '</b>?'));
      head.appendChild(el('p', 'fd-step', 'Round ' + (i + 1) + ' of ' + ROUNDS.length + ' · Score ' + score));
      box.appendChild(head);
      var pair = el('div', 'fd-pair'); box.appendChild(pair);
      var why = el('p', 'fd-why'); var next = el('button', 'fd-next', i === ROUNDS.length - 1 ? 'See my score →' : 'Next round →');
      var cards = [A, B].map(function (p, k) {
        var c = el('button', 'fd-card'); c.type = 'button';
        c.appendChild(thumb(p));
        var meta = el('span', 'fd-meta'); meta.appendChild(el('b', '', p.title)); meta.appendChild(el('small', '', p.where)); c.appendChild(meta);
        var stat = el('span', 'fd-stat'); var num = el('strong', '', '?'); stat.appendChild(num); stat.appendChild(el('small', '', LABEL[r.metric])); c.appendChild(stat);
        c._p = p; c._num = num;
        c.addEventListener('click', function () { pick(k); });
        pair.appendChild(c); return c;
      });
      var vs = el('span', 'fd-vs', 'vs'); pair.insertBefore(vs, cards[1]);
      function pick(k) {
        if (box.dataset.done) return; box.dataset.done = '1';
        var win = (cards[0]._p[r.metric] || 0) >= (cards[1]._p[r.metric] || 0) ? 0 : 1;
        var right = k === win; if (right) score++;
        cards.forEach(function (c, j) { c.disabled = true; c.classList.add(j === win ? 'is-win' : 'is-lose'); if (j === k) c.classList.add('is-picked'); countUp(c._num, c._p[r.metric], 1100); });
        why.innerHTML = '<span class="fd-verdict ' + (right ? 'ok' : 'no') + '">' + (right ? 'Nice call.' : 'Not quite.') + '</span> ' + r.why;
        box.appendChild(why); box.appendChild(next);
        requestAnimationFrame(function () { why.classList.add('in'); next.classList.add('in'); });
      }
      next.addEventListener('click', function () { delete box.dataset.done; i++; render(); });
    }
    function end() {
      var msg = score >= 4 ? 'You&rsquo;d run a great content calendar.' : score >= 2 ? 'Not bad. The algorithm is humbling.' : 'The algorithm got you. It gets everyone.';
      box.appendChild(el('div', 'fd-end', '<p class="fd-score"><b>' + score + '</b>/' + ROUNDS.length + '</p><p class="fd-endmsg">' + msg + '</p><p class="fd-endsub">Guessing what people stop for is half my job. Here&rsquo;s everything, below.</p>'));
      var again = el('button', 'fd-next in', 'Play again ↺'); again.addEventListener('click', function () { i = 0; score = 0; render(); });
      box.appendChild(again);
    }
    render();
  }

  function board(root) {
    var wrap = el('div', 'fd-board'); root.appendChild(wrap);
    var bar = el('div', 'fd-sort'); bar.appendChild(el('span', 'fd-sortl', 'Sort by'));
    var grid = el('div', 'fd-grid');
    var keys = ['views', 'likes', 'saves', 'shares'], cur = 'views';
    keys.forEach(function (k) { var b = el('button', 'fd-chip' + (k === cur ? ' on' : ''), k[0].toUpperCase() + k.slice(1)); b.type = 'button'; b.addEventListener('click', function () { cur = k; [].forEach.call(bar.querySelectorAll('.fd-chip'), function (x) { x.classList.toggle('on', x === b); }); draw(); }); bar.appendChild(b); });
    wrap.appendChild(bar); wrap.appendChild(grid);
    var cards = {};
    Object.keys(POSTS).forEach(function (id) {
      var p = POSTS[id], c = el(p.href ? 'a' : 'div', 'fd-tile');
      if (p.href) { c.href = p.href; c.target = '_blank'; c.rel = 'noopener'; }
      c.appendChild(thumb(p));
      var body = el('div', 'fd-tbody');
      body.appendChild(el('b', '', p.title)); body.appendChild(el('small', '', p.where));
      var bars = el('div', 'fd-bars'); body.appendChild(bars); c.appendChild(body);
      c._p = p; c._bars = bars; cards[id] = c;
    });
    function draw() {
      var ids = Object.keys(POSTS).sort(function (a, b) { return (POSTS[b][cur] || -1) - (POSTS[a][cur] || -1); });
      var max = Math.max.apply(null, ids.map(function (id) { return POSTS[id][cur] || 0; }));
      var first = {}; ids.forEach(function (id) { if (cards[id].isConnected) first[id] = cards[id].getBoundingClientRect(); });
      ids.forEach(function (id, rank) {
        var c = cards[id], p = c._p; grid.appendChild(c);
        c._bars.innerHTML = '';
        var v = p[cur]; var row = el('div', 'fd-barrow');
        row.appendChild(el('span', 'fd-rank', '#' + (rank + 1)));
        var track = el('span', 'fd-track'); var fill = el('i'); track.appendChild(fill); row.appendChild(track);
        row.appendChild(el('span', 'fd-val', fmt(v) + ' ' + cur));
        c._bars.appendChild(row);
        requestAnimationFrame(function () { fill.style.width = (v ? Math.max(4, v / max * 100) : 0) + '%'; });
      });
      if (!reduce) ids.forEach(function (id) {
        var c = cards[id], a = first[id]; if (!a) return; var b = c.getBoundingClientRect();
        var dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) return;
        c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      });
    }
    draw();
  }

  function mount(m) {
    if (m.__feed) return; m.__feed = true;
    game(m);
    m.appendChild(el('div', 'fd-divider', '<span>All the numbers</span>'));
    board(m);
  }
  function scan() { [].forEach.call(document.querySelectorAll('[data-feed-mount]'), mount); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') scan(); else document.addEventListener('DOMContentLoaded', scan);
})();
