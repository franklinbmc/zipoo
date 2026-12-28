// Dates are shown and typed as dd-mm-yyyy everywhere. They are still stored and sent as yyyy-mm-dd.
(() => {
  const pad = (n) => String(n).padStart(2, "0");
  const ISO = /\b((?:19|20)\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?!\d)/g;
  // Any yyyy-mm-dd inside a text, such as a saved rent period.
  const text = (value) => String(value ?? "").replace(ISO, "$3-$2-$1");
  const day = (value) => {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? "" : `${pad(value.getDate())}-${pad(value.getMonth() + 1)}-${value.getFullYear()}`;
    }
    return text(String(value ?? "").slice(0, 10));
  };
  const dateTime = (value) => {
    if (!(value instanceof Date)) return text(String(value ?? "").replace("T", " ").slice(0, 16));
    return Number.isNaN(value.getTime()) ? "" : `${day(value)} ${value.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
  };
  // "dd-mm-yyyy" (or with slashes) to yyyy-mm-dd; empty when it is not a real date.
  const iso = (value) => {
    const m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(String(value).trim());
    if (!m) return "";
    const key = `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
    const date = new Date(`${key}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(key) ? key : "";
  };
  window.ZipooDates = { text, day, dateTime, iso };

  // Browsers draw date boxes in the device's own format. A text box shows dd-mm-yyyy instead,
  // and the real date box stays behind the calendar icon, still holding yyyy-mm-dd for the page's code.
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const MESSAGE = "Enter the date as dd-mm-yyyy.";
  const fields = new WeakMap();

  const enhance = (picker) => {
    if (fields.has(picker)) return;
    const box = document.createElement("span");
    const input = document.createElement("input");
    box.className = "date-field";
    input.type = "text";
    input.inputMode = "numeric";
    input.placeholder = "dd-mm-yyyy";
    input.maxLength = 10;
    input.autocomplete = "off";
    input.className = "date-text";
    input.required = picker.required;
    input.disabled = picker.disabled;
    picker.required = false;
    picker.classList.add("date-picker");
    picker.tabIndex = -1;
    picker.setAttribute("aria-label", "Choose date");
    picker.before(box);
    box.append(input, picker);
    box.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/></svg>');
    fields.set(picker, input);

    const show = () => { input.value = day(native.get.call(picker)); input.setCustomValidity(""); };
    Object.defineProperty(picker, "value", {
      configurable: true,
      get() { return native.get.call(picker); },
      set(value) { native.set.call(picker, value); show(); },
    });
    show();

    input.addEventListener("input", (event) => {
      event.stopPropagation();
      if (event.inputType?.startsWith("insert")) {
        input.value = input.value.replace(/^(\d{2})(\d)$/, "$1-$2").replace(/^(\d{2}[-/]\d{2})(\d)$/, "$1-$2");
      }
      const key = iso(input.value);
      native.set.call(picker, key);
      input.setCustomValidity(input.value.trim() && !key ? MESSAGE : "");
      picker.dispatchEvent(new Event("input", { bubbles: true }));
    });
    input.addEventListener("change", (event) => {
      event.stopPropagation();
      if (input.validity.customError) { input.reportValidity(); return; }
      show();
      picker.dispatchEvent(new Event("change", { bubbles: true }));
    });
    picker.addEventListener("click", () => { try { picker.showPicker(); } catch { /* the browser opens it itself */ } });
    picker.addEventListener("input", (event) => { if (event.isTrusted) show(); });
    picker.addEventListener("change", (event) => { if (event.isTrusted) show(); });
  };

  const scan = (root) => {
    if (root.matches?.('input[type="date"]')) enhance(root);
    root.querySelectorAll?.('input[type="date"]').forEach(enhance);
  };
  // Safeguard: a stored date that reaches the page as plain text, such as inside a saved note, is shown as dd-mm-yyyy too.
  const SKIP = "script, style, textarea, [contenteditable]";
  const fix = (node) => {
    const shown = text(node.data);
    if (shown !== node.data && !node.parentElement?.closest(SKIP)) node.data = shown;
  };
  const fixAll = (root) => {
    if (root.nodeType === Node.TEXT_NODE) { fix(root); return; }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) fix(walker.currentNode);
  };
  new MutationObserver((changes) => changes.forEach((change) => {
    if (change.type === "characterData") { fix(change.target); return; }
    change.addedNodes.forEach((node) => { scan(node); fixAll(node); });
  })).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  scan(document);
  fixAll(document);

  document.addEventListener("reset", (event) => setTimeout(() => {
    event.target.querySelectorAll(".date-picker").forEach((picker) => { picker.value = native.get.call(picker); });
  }));
  // A half-typed or impossible date must not be saved as blank or as today.
  document.addEventListener("submit", (event) => {
    const wrong = [...event.target.querySelectorAll(".date-text")].find((input) => input.validity.customError);
    if (!wrong) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const pop = wrong.closest(".daterange-pop");
    if (pop) pop.hidden = false;
    wrong.reportValidity();
  }, true);
})();
