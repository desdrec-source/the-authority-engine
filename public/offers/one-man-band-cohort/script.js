(function () {
  // 20:00 UK on Thursday 17 December 2026, when the call starts.
  // Move this one time if the call time changes. The $997 price starts then.
  // The 17 December bonuses show from this time until 23:59:59 UK the same night.
  var CALL_START = Date.parse("2026-12-17T20:00:00Z");

  // 08:00 UK on Thursday 7 January 2027. The taster returns to $1,497.
  var PRICE_RETURN = Date.parse("2027-01-07T08:00:00Z");

  var LINK_1497 = "https://buy.stripe.com/9B6dRagFZf2e54H1Pre7m08";
  var LINK_997 = "https://buy.stripe.com/5kQ5kEblF07k0OreCde7m06";

  var PLAN = {
    standard: {
      name: "4-week taster",
      total: "$1,497",
      note: "$1,497",
      url: LINK_1497
    },
    callPrice: {
      name: "4-week taster",
      total: "$997",
      note: "$997",
      url: LINK_997
    }
  };

  // December and January are on UK standard time (UTC+0),
  // so 23:59:59 UK is 23:59:59Z on the same calendar day as CALL_START.
  function endOfCallDayUk(startMs) {
    var d = new Date(startMs);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999);
  }

  function now() {
    return Date.now();
  }

  // The call on 17 December 2026 has happened, so the before-call state is never shown.
  // A visitor whose device clock is set before the call sees the $997 price instead.
  function beforeCall() {
    return false;
  }

  function callPriceOpen() {
    var t = now();
    return t < PRICE_RETURN;
  }

  function afterDeadline() {
    return now() >= PRICE_RETURN;
  }

  function bonusWindowOpen() {
    var t = now();
    return t >= CALL_START && t <= endOfCallDayUk(CALL_START);
  }

  var backdrop = document.getElementById("checkout-modal");
  var openers = document.querySelectorAll("[data-open-checkout]");
  var closers = document.querySelectorAll("[data-close-checkout]");

  function openModal(e) {
    if (e) e.preventDefault();
    if (!backdrop) {
      window.location.href = "checkout/";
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

  function setAll(selector, show) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.hidden = !show;
      el.style.display = show ? "" : "none";
    });
  }

  function applyOfferState() {
    setAll("[data-before-call]", beforeCall());
    setAll("[data-call-price]", callPriceOpen());
    setAll("[data-after-deadline]", afterDeadline());
    setAll("[data-standard-price]", !callPriceOpen());
    setAll("[data-bonus-window]", bonusWindowOpen());
    var priceEl = document.getElementById("offer-price");
    if (priceEl) priceEl.textContent = callPriceOpen() ? "$997" : "$1,497";
  }

  function activePlan() {
    return callPriceOpen() ? PLAN.callPrice : PLAN.standard;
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

  applyOfferState();
  updateTotal();

  // Launch timeline "you are here" marker. It reads the same constants as the price logic
  // and does not touch the price, the links or the bonus window.
  // The cohort starts on Wednesday 13 January 2027.
  var COHORT_START = Date.parse("2027-01-13T00:00:00Z");

  function timelineSlot() {
    var t = now();
    if (t < PRICE_RETURN) return 1;
    if (t < COHORT_START) return 2;
    return 3;
  }

  function updateTimeline() {
    var slot = timelineSlot();
    document.querySelectorAll("[data-tl-slot]").forEach(function (el) {
      el.hidden = Number(el.getAttribute("data-tl-slot")) !== slot;
    });
    document.querySelectorAll("[data-tl-step]").forEach(function (el) {
      var n = Number(el.getAttribute("data-tl-step"));
      el.classList.toggle("tl-past", slot >= n);
    });
  }
  updateTimeline();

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
