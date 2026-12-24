(function () {
  // Remembers utm_source from the workshop visit, carries it to the next
  // workshop page, and adds it to Stripe payment links as client_reference_id.
  var key = "workshop_source";
  var allowed = /^[A-Za-z0-9_-]+$/;
  var params = new URLSearchParams(window.location.search);
  var incoming = params.get("utm_source");
  if (incoming && allowed.test(incoming)) {
    try { sessionStorage.setItem(key, incoming.toLowerCase()); } catch (e) {}
  }
  var saved = null;
  try { saved = sessionStorage.getItem(key); } catch (e) {}
  if (!saved || !allowed.test(saved)) return;

  document.querySelectorAll("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    try {
      var url = new URL(href, window.location.href);
      if (url.hostname === "buy.stripe.com") {
        url.searchParams.set("client_reference_id", saved);
        a.setAttribute("href", url.toString());
        return;
      }
      if (url.origin === window.location.origin && url.pathname.indexOf("/offers/ai-video-editing-workshop") === 0) {
        url.searchParams.set("utm_source", saved);
        a.setAttribute("href", url.pathname + url.search + url.hash);
      }
    } catch (e) {}
  });
})();
