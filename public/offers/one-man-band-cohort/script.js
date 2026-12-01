(function () {
  var WEBINAR_CUTOFF = Date.parse("2027-01-07T08:00:00Z");

  var PLAN = {
    webinar: {
      name: "Webinar-day payment",
      total: "$1,497",
      note: "$1,497",
      url: "https://buy.stripe.com/fZu00k89t9HU7cPalXe7m02"
    },
    single: {
      name: "Single payment",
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
    document.querySelectorAll('[data-plan="webinar"]').forEach(function (el) {
      el.hidden = !open;
      if (!open) el.classList.remove("active");
    });
    document.querySelectorAll("[data-webinar-only]").forEach(function (el) {
      el.hidden = !open;
    });
    document.querySelectorAll("[data-after-cutoff]").forEach(function (el) {
      el.hidden = open;
    });
    var priceEl = document.getElementById("offer-price");
    if (priceEl) priceEl.textContent = open ? "$1,497" : "$1,997";
    if (!open) {
      document.querySelectorAll(".pay-toggle").forEach(function (toggle) {
        var webinar = toggle.querySelector('[data-plan="webinar"]');
        var single = toggle.querySelector('[data-plan="single"]');
        if (webinar && webinar.classList.contains("active") && single) {
          webinar.classList.remove("active");
          single.classList.add("active");
        }
        if (!toggle.querySelector(".pay-opt.active") && single) {
          single.classList.add("active");
        }
      });
    }
    refreshPlanPicker();
  }

  function refreshPlanPicker() {
    document.querySelectorAll(".pay-toggle").forEach(function (toggle) {
      var visible = 0;
      toggle.querySelectorAll(".pay-opt").forEach(function (opt) {
        if (!opt.hidden) visible += 1;
      });
      var wrap = toggle.parentNode;
      var simple = wrap ? wrap.querySelector(".pay-simple") : null;
      var label = wrap ? wrap.querySelector(".pay-choose-label") : null;
      var oneOnly = visible <= 1;
      toggle.hidden = oneOnly;
      if (simple) simple.hidden = !oneOnly;
      if (label) label.hidden = oneOnly;
    });
  }

  function activePlan(root) {
    var planBtn = (root && root.querySelector(".pay-opt.active")) || document.querySelector(".pay-opt.active");
    var key = planBtn ? planBtn.getAttribute("data-plan") : (webinarOpen() ? "webinar" : "single");
    if (key === "webinar" && !webinarOpen()) key = "single";
    return PLAN[key] || PLAN.single;
  }

  function updateTotal(scope) {
    var root = scope || document;
    var plan = activePlan(root);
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

  var toggles = document.querySelectorAll(".pay-toggle");
  toggles.forEach(function (toggle) {
    var opts = toggle.querySelectorAll(".pay-opt");
    opts.forEach(function (opt) {
      opt.addEventListener("click", function () {
        if (opt.hidden || opt.getAttribute("data-plan") === "webinar" && !webinarOpen()) return;
        opts.forEach(function (o) { o.classList.remove("active"); });
        opt.classList.add("active");
        updateTotal(toggle.closest("form") || toggle.closest(".modal") || document);
      });
    });
  });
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
