// Pull down from the top of a screen to reload it.
(function () {
  "use strict";

  // The Android app has its own native pull-to-refresh.
  if (/ZipooAndroid/i.test(navigator.userAgent) || !("ontouchstart" in window)) return;

  const THRESHOLD = 70; // damped pixels the indicator must travel
  const MAX_PULL = 110;
  // Open popups cover the screen, so a touch on one always starts inside it.
  const BLOCKED = "dialog, .fullscreen-modal, .modal-backdrop, .bottom-sheet, .sheet-backdrop, input, textarea, select, canvas, [contenteditable]";

  // Stop the browser's own pull-to-refresh from firing as well.
  document.documentElement.style.overscrollBehaviorY = "contain";

  let startX = 0;
  let startY = 0;
  let pull = 0;
  let tracking = false;
  let reloading = false;
  let indicator = null;

  function isScrolled(target) {
    for (let el = target; el; el = el.parentElement) {
      if (el.scrollTop > 0) return true;
    }
    const main = document.querySelector("main");
    return window.scrollY > 0 || Boolean(main && main.scrollTop > 0);
  }

  // Reloading would throw away a sale that is being entered.
  function hasUnsavedSale() {
    const cart = document.querySelector("[data-pos-cart-wrap]");
    return Boolean(cart && cart.getClientRects().length);
  }

  function getIndicator() {
    if (indicator) return indicator;
    const style = document.createElement("style");
    style.textContent =
      ".pull-refresh{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:9999;width:40px;height:40px;margin-left:-20px;" +
      "display:grid;place-items:center;border-radius:50%;background:var(--color-surface,#fff);color:#1477ff;" +
      "box-shadow:0 4px 16px rgba(3,21,43,.25);pointer-events:none}" +
      ".pull-refresh svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}" +
      ".pull-refresh.is-loading svg{animation:pull-refresh-spin .7s linear infinite}" +
      "@keyframes pull-refresh-spin{to{transform:rotate(360deg)}}";
    document.head.appendChild(style);
    indicator = document.createElement("div");
    indicator.className = "pull-refresh";
    indicator.setAttribute("aria-hidden", "true");
    indicator.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>';
    indicator.hidden = true;
    document.body.appendChild(indicator);
    return indicator;
  }

  function show(distance) {
    const el = getIndicator();
    el.hidden = false;
    el.style.display = "grid";
    el.style.transform = "translateY(" + (distance - 40) + "px)";
    el.style.opacity = String(Math.min(1, distance / THRESHOLD));
    el.firstChild.style.transform = "rotate(" + distance * 3 + "deg)";
  }

  function hide() {
    tracking = false;
    pull = 0;
    if (indicator) {
      indicator.hidden = true;
      indicator.style.display = "none";
    }
  }

  document.addEventListener("touchstart", (event) => {
    if (reloading) return;
    hide();
    const target = event.target;
    if (event.touches.length !== 1 || !(target instanceof Element)) return;
    if (target.closest(BLOCKED) || isScrolled(target) || hasUnsavedSale()) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  document.addEventListener("touchmove", (event) => {
    if (!tracking || reloading) return;
    const dx = event.touches[0].clientX - startX;
    const dy = event.touches[0].clientY - startY;
    // Give up on sideways or upward swipes, and on a second finger.
    if (event.touches.length !== 1 || dy < 0 || (!pull && Math.abs(dx) > dy)) {
      hide();
      return;
    }
    if (dy < 10) return;
    pull = Math.min(MAX_PULL, (dy - 10) / 2);
    show(pull);
  }, { passive: true });

  document.addEventListener("touchend", () => {
    if (!tracking || reloading) return;
    if (pull < THRESHOLD) {
      hide();
      return;
    }
    reloading = true;
    show(THRESHOLD);
    indicator.classList.add("is-loading");
    indicator.firstChild.style.transform = "";
    window.location.reload();
  });

  document.addEventListener("touchcancel", () => {
    if (!reloading) hide();
  });
})();
