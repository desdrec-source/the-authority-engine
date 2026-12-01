(function () {
  var WEBINAR_CUTOFF = Date.parse("2027-01-07T08:00:00Z");

  var PLAN = {
    webinar: {
      name: "Launch price",
      total: "$1,497",
      note: "$1,497",
      url: "https://buy.stripe.com/fZu00k89t9HU7cPalXe7m02"
    },
    single: {
      name: "The price",
      total: "$1,997",
      note: "$1,997",
      url: "https://buy.stripe.com/5kQ4gA0H14nA0Ordy9e7m03"
    }
  };

  function webinarOpen() {
    return Date.now() < WEBINAR_CUTOFF;
  }

  var backdrop = document.getElementById("checkout-modal");
  var openers = document.querySelectorAll("[data-open-checkout]");
  var closers = document.querySelectorAll("[data-close-checkout]");

  function openModal(e) {
    if (e) e.preventDefault();
    if (!backdrop) {
      window.location.href = "checkout.html";
      return;
    }
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    backdrop.scrollTop = 0;
  }
  function closeModal(e) {
    if (e) e.preventDefault();
    if (!backdrop) return;
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  openers.forEach(function (btn) {
    btn.addEventListener("click", openModal);
  });
  closers.forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });
  if (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  function applyCutoff() {
    var open = webinarOpen();
    document.querySelectorAll("[data-webinar-only]").forEach(function (el) {
      el.hidden = !open;
    });
    document.querySelectorAll("[data-after-cutoff]").forEach(function (el) {
      el.hidden = open;
    });
    var priceEl = document.getElementById("offer-price");
    if (priceEl) priceEl.textContent = open ? "$1,497" : "$1,997";
  }

  function activePlan() {
    return webinarOpen() ? PLAN.webinar : PLAN.single;
  }

  function updateTotal() {
    var plan = activePlan();
    function set(id, text) {
      var el = document.getElementById(id);
      if (el) el.textContent = text;
    }
    set("summary-plan", plan.name);
    set("summary-amount", plan.total);
    set("subtotal-amount", plan.note);
    set("total-amount", plan.total);
    set("summary-plan-modal", plan.name);
    set("summary-amount-modal", plan.total);
    set("subtotal-amount-modal", plan.note);
    set("total-amount-modal", plan.total);
    document.querySelectorAll(".js-pay-link").forEach(function (link) {
      link.setAttribute("href", plan.url);
    });
  }

  applyCutoff();
  updateTotal();

  var bar = document.querySelector(".sticky-bar");
  function updateBar() {
    if (!bar) return;
    if (window.scrollY > 420) bar.classList.remove("is-away");
    else bar.classList.add("is-away");
  }
  if (bar) {
    bar.classList.add("is-away");
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();
  }
})();
