/* Smoothness: pause looping CSS animations in any section that is off screen, and resume them as it scrolls back in.
   Only adds a data attribute to sections/footers; never changes their content. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var st = document.createElement('style');
  st.textContent = '[data-offscreen] *, [data-offscreen] *::before, [data-offscreen] *::after { animation-play-state: paused !important; }';
  (document.head || document.documentElement).appendChild(st);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) e.target.removeAttribute('data-offscreen'); else e.target.setAttribute('data-offscreen', ''); });
  }, { rootMargin: '200px 0px' });
  var seen = new WeakSet();
  function scan() {
    document.querySelectorAll('section, footer').forEach(function (el) { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  }
  var t = 0;
  function later() { if (!t) t = setTimeout(function () { t = 0; scan(); }, 200); }
  function init() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
