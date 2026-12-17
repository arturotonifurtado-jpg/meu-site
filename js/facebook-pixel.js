/* Pixels do produto: PageView e InitiateCheckout nos dois botões de compra. */
(function () {
  'use strict';
  var config = window.FACEBOOK_PIXEL_CONFIG || {};
  var ids = Array.isArray(config.pixelIds) ? config.pixelIds : [];
  ids = ids.map(String).filter(function (id, index, all) {
    return /^[0-9]+$/.test(id) && all.indexOf(id) === index;
  });
  if (!ids.length) return;

  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.magaluPageViewPixels = window.magaluPageViewPixels || {};
  ids.forEach(function (id) {
    if (window.magaluPageViewPixels[id]) return;
    fbq('set', 'autoConfig', false, id);
    fbq('init', id);
    fbq('trackSingle', id, 'PageView');
    window.magaluPageViewPixels[id] = true;
  });

  // Um IC por pixel nesta página, mesmo se os dois botões forem clicados.
  window.magaluCheckoutPixels = window.magaluCheckoutPixels || {};
  if (window.magaluCheckoutListenerBound) return;
  window.magaluCheckoutListenerBound = true;
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || (event.button !== undefined && event.button !== 0)) return;
    var target = event.target;
    var link = target && target.closest && target.closest('a#prod-buy-main, a#prod-buy-fixed');
    if (!link || link.getAttribute('aria-disabled') === 'true' || !/^https?:\/\//i.test(link.getAttribute('href') || '')) return;
    if (typeof window.fbq !== 'function') return;
    ids.forEach(function (id) {
      if (window.magaluCheckoutPixels[id]) return;
      try {
        window.fbq('trackSingle', id, 'InitiateCheckout');
        window.magaluCheckoutPixels[id] = true;
      } catch (_) { /* Uma falha de rastreamento não pode impedir a compra. */ }
    });
  }, true);
})();
