/* Interactive Rules-page prototype (Triceratops case study): a desktop browser frame and a phone frame,
   side by side on wide screens and stacked on narrow ones.
   Each screen scrolls on its own with the site nav pinned at the top. Styles live in proto.css. */
(function () {
  var SCREENS = [
    { mode: 'desktop', label: 'Rules page, desktop', nav: '/assets/proto/rules-desktop-nav.webp', page: '/assets/proto/rules-desktop.webp' },
    { mode: 'mobile', label: 'Rules page, mobile', nav: '/assets/proto/rules-mobile-nav.webp', page: '/assets/proto/rules-mobile.webp' },
  ];
  var ARROW = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 1.5v9M2.5 7 6 10.5 9.5 7"/></svg>';

  function screen(s) {
    var chrome = s.mode === 'desktop'
      ? '<div class="pt-dots" aria-hidden="true"><i></i><i></i><i></i></div><div class="pt-url" aria-hidden="true">Rules</div>'
      : '<div class="pt-island" aria-hidden="true"></div>';
    return '<div class="pt-stage" data-mode="' + s.mode + '">' +
      '<div class="pt-device" data-mode="' + s.mode + '"><div class="pt-frame">' + chrome +
      '<div class="pt-view">' +
      '<div class="pt-scroll" tabindex="0" role="region" aria-label="' + s.label + ', scrollable">' +
      '<div class="pt-nav"><img src="' + s.nav + '" alt="" draggable="false"></div>' +
      '<div class="pt-content"><img src="' + s.page + '" alt="' + s.label + '" loading="lazy" decoding="async" draggable="false"></div>' +
      '</div>' +
      '<div class="pt-hint">' + ARROW + 'Interactive: scroll to explore</div>' +
      '</div></div></div></div>';
  }

  function mount(el) {
    if (el._pt && el.contains(el._pt)) return;
    var root = document.createElement('div');
    root.className = 'pt';
    root.innerHTML = '<div class="pt-row">' + SCREENS.map(screen).join('') + '</div>';
    // Append only: the page renderer owns this element and its children, so never clear or restyle it.
    el.appendChild(root);
    el._pt = root;
    root.querySelectorAll('.pt-scroll').forEach(function (sc) {
      var hint = sc.parentNode.querySelector('.pt-hint');
      sc.addEventListener('scroll', function () { if (sc.scrollTop > 24) hint.classList.add('off'); }, { passive: true });
    });
  }

  function scan() { document.querySelectorAll('[data-proto-mount="rules"]').forEach(mount); }

  function init() {
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
