/* Mantém a campanha ao navegar da página upsell para um produto. */
(function () {
  function updateLinks() {
    document.querySelectorAll('a[data-product-id]').forEach(function (link) {
      var url = new URL(link.href, document.baseURI);
      new URLSearchParams(window.location.search).forEach(function (value, key) {
        if (/^utm_/i.test(key)) url.searchParams.set(key, value);
      });
      link.href = url.href;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateLinks);
  else updateLinks();
})();
