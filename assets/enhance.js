/* Shared polish for the case-study pages: click-to-zoom images and back-to-top with a progress ring. Styles live in enhance.css. */
(function () {
  var CARD = 'div[style*="border:1.5px solid"], div[style*="border: 1.5px solid"]';

  function zoomable(img) {
    if (!img || img.tagName !== 'IMG' || !img.closest('main')) return false;
    if (img.closest('.pt, button, a')) return false;
    var card = img.closest(CARD);
    return !!card && card.contains(img) && img.naturalWidth > 120;
  }

  function mark() {
    document.querySelectorAll('main img').forEach(function (img) {
      if (img._zl) return;
      var apply = function () { if (zoomable(img)) { img.classList.add('zl-img'); img._zl = true; } };
      if (img.complete) apply(); else img.addEventListener('load', apply, { once: true });
    });
  }

  var box, boxImg, boxCap, lastFocus;
  function buildBox() {
    box = document.createElement('div');
    box.id = 'zl';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Enlarged image');
    box.innerHTML = '<button type="button" aria-label="Close enlarged image">&times;</button><img alt=""><p></p>';
    boxImg = box.querySelector('img');
    boxCap = box.querySelector('p');
    box.addEventListener('click', function (e) { if (e.target !== boxImg) close(); });
    document.body.appendChild(box);
  }
  function open(img) {
    if (!box) buildBox();
    lastFocus = document.activeElement;
    boxImg.src = img.currentSrc || img.src;
    boxImg.alt = img.alt || '';
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    boxCap.textContent = cap ? cap.textContent.trim() : (img.alt || '');
    boxCap.style.display = boxCap.textContent ? '' : 'none';
    box.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    box.querySelector('button').focus({ preventScroll: true });
  }
  function close() {
    if (!box || !box.classList.contains('on')) return;
    box.classList.remove('on');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('img.zl-img');
    if (img) { e.preventDefault(); open(img); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  /* Back to top */
  var top, fg, C = 131.95, raf = 0;
  function buildTop() {
    top = document.createElement('button');
    top.id = 'totop';
    top.type = 'button';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="21"/><circle class="fg" cx="24" cy="24" r="21"/></svg>' +
      '<svg class="ar" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg>';
    fg = top.querySelector('.fg');
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(top);
  }
  function tick() {
    raf = 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fg.style.strokeDashoffset = String(C * (1 - p));
    top.classList.toggle('on', window.scrollY > window.innerHeight * 0.8);
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }

  function init() {
    buildTop();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    mark();
    new MutationObserver(function () { mark(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Count-up: numbers in stats (57, 61%, 4.1 / 5, 4 of 9, 38% vs. 14%) roll up from zero the first time they scroll into view.
   Only rewrites the existing text node's value and always ends on the exact original text. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var NUM = /\d[\d,]*(?:\.\d+)?/g;
  var WHOLE = /^[\d.,]+(?:%|\+|x|K)?(?:\s*(?:\/|of|vs\.?)\s*[\d.,]+(?:%|\+|x|K)?)*$/;
  function eligible(el) {
    if (el._cu || el.children.length || el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return false;
    if (!el.closest('main') || el.closest('a, button, script, style, svg, figcaption, [data-no-count]')) return false;
    var t = el.firstChild.nodeValue.trim();
    if (!t || t.length > 18 || !WHOLE.test(t)) return false;
    var nums = t.match(NUM) || [];
    if (nums.every(function (n) { return parseFloat(n.replace(/,/g, '')) === 0; })) return false;  /* 0, 0.0%: nothing to count, or the page animates it itself */
    for (var i = 0; i < nums.length; i++) {
      var n = nums[i];
      if (/^0\d/.test(n)) return false;                 /* step labels like 01, 02 */
      if (/^(19|20)\d\d$/.test(n)) return false;        /* years */
    }
    return true;
  }
  function plan(text) {
    var parts = [], last = 0, m, prevSep = '';
    NUM.lastIndex = 0;
    while ((m = NUM.exec(text))) {
      var before = text.slice(last, m.index);
      var fixed = /(\/|\bof)\s*$/.test(before);          /* keep denominators: 4.1 / 5, 4 of 9 */
      var dec = (m[0].split('.')[1] || '').length;
      parts.push({ pre: before, raw: m[0], val: parseFloat(m[0].replace(/,/g, '')), dec: dec, comma: m[0].indexOf(',') > -1, fixed: fixed });
      last = m.index + m[0].length;
    }
    return { parts: parts, tail: text.slice(last) };
  }
  function render(p, k) {
    return p.parts.map(function (x) {
      if (x.fixed) return x.pre + x.raw;
      var v = x.val * k, s = (k < 1 && !x.dec) ? String(Math.floor(v)) : v.toFixed(x.dec);
      if (x.comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: x.dec, maximumFractionDigits: x.dec });
      return x.pre + s;
    }).join('') + p.tail;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      run(e.target);
    });
  }, { threshold: 0.6 });
  function shown(el) {
    if (document.visibilityState !== 'visible') return false;
    var r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return false;
    for (var n = el, o = 1; n && n.nodeType === 1; n = n.parentElement) { o *= parseFloat(getComputedStyle(n).opacity); if (o < 0.95) return false; }
    return true;
  }
  function run(el, waited) {
    /* wait until the number is really on screen and its section has finished fading in */
    waited = waited || 0;
    if (el.firstChild && el.firstChild.nodeValue !== el._cuZero) return;  /* changed by the page since we zeroed it */
    if (!shown(el)) { if (waited < 600) setTimeout(function () { run(el, waited + 1); }, 50); else el.firstChild.nodeValue = el._cuOrig; return; }
    var node = el.firstChild, orig = el._cuOrig, p = plan(orig), t0 = performance.now() + 150;
    var top = Math.max.apply(null, p.parts.filter(function (x) { return !x.fixed; }).map(function (x) { return x.val; }).concat(0));
    var small = top <= 12 && p.parts.every(function (x) { return x.fixed || !x.dec; });
    /* small counts (4, 1, 3) tick up one step at a time so the motion is visible; big ones ease out */
    var dur = small ? Math.max(900, top * 260) : 1400 + Math.min(600, orig.length * 30), last = '';
    (function f(now) {
      if (now < t0) return requestAnimationFrame(f);
      if (node.parentNode !== el) return;                 /* React replaced it: leave it alone */
      if (last && node.nodeValue !== last) return;        /* the page changed the text itself: let it win */
      var k = Math.min(1, Math.max(0, (now - t0) / dur)), e = small ? k : 1 - Math.pow(1 - k, 3);
      var txt = k < 1 ? render(p, e) : orig;
      if (txt !== last) {
        node.nodeValue = txt;
        if (small && last && el.animate) el.animate([{ opacity: 0.35, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22,1,0.36,1)' });
        last = txt;
      }
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  function scan() {
    document.querySelectorAll('main p, main span, main strong, main b, main div, main dd').forEach(function (el) {
      if (!eligible(el)) return;
      el._cu = true; el._cuOrig = el.firstChild.nodeValue; el._cuZero = render(plan(el._cuOrig), 0);
      el.style.fontVariantNumeric = 'tabular-nums';
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0 && r.width) { el.firstChild.nodeValue = el._cuZero; run(el); }
      else { el.firstChild.nodeValue = el._cuZero; io.observe(el); }
    });
  }
  var pend = 0;
  function later() { if (!pend) pend = setTimeout(function () { pend = 0; scan(); }, 120); }
  function init() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Email links: still open the mail app, and also copy the address with a small confirmation
   (many visitors have no mail app set up, so mailto alone can look like it did nothing). */
(function () {
  var toast, t;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    var addr = a.getAttribute('href').replace(/^mailto:/, '').split('?')[0];
    try { if (navigator.clipboard) navigator.clipboard.writeText(addr).catch(function () {}); } catch (err) {}
    if (!toast) {
      toast = document.createElement('div');
      toast.setAttribute('role', 'status');
      toast.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translate(-50%,10px);z-index:300;padding:11px 18px;border-radius:999px;background:#12314A;color:#F4FAFD;font:600 14px/1.3 Mulish,sans-serif;box-shadow:0 14px 30px -14px #000a;opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;max-width:calc(100% - 32px);text-align:center;';
      document.body.appendChild(toast);
    }
    toast.textContent = 'Email copied: ' + addr;
    toast.style.opacity = '1'; toast.style.transform = 'translate(-50%,0)';
    clearTimeout(t); t = setTimeout(function () { toast.style.opacity = '0'; toast.style.transform = 'translate(-50%,10px)'; }, 2600);
  });
})();

/* Videos marked data-vid play only while they are on screen (and pause when scrolled away),
   so the page never decodes video you can't see. A video the visitor pauses stays paused. */
(function () {
  var seen = new WeakSet(), pend = 0;
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v._userPaused) return;
        if (v.preload === 'none') v.preload = 'metadata';
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v._auto = true; v.pause(); }
    });
  }, { rootMargin: '120px 0px', threshold: 0.2 }) : null;
  function scan() {
    document.querySelectorAll('video[data-vid]').forEach(function (v) {
      if (seen.has(v)) return; seen.add(v);
      v.muted = true; v.defaultMuted = true;
      v.addEventListener('pause', function () { if (v._auto) { v._auto = false; return; } v._userPaused = true; });
      v.addEventListener('play', function () { v._userPaused = false; });
      if (io) io.observe(v);
    });
  }
  function later() { if (!pend) pend = setTimeout(function () { pend = 0; scan(); }, 120); }
  function init() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
