// Settings → Printing: an admin chooses how the whole app prints.
(() => {
  const row = document.querySelector("[data-print-row]");
  const modal = document.querySelector("[data-print-modal]");
  if (!row || !modal) return;
  const form = modal.querySelector("form");
  const problem = modal.querySelector("[data-print-error]");
  const names = { thermal: "Thermal", a4: "A4 (PDF)" };
  let state;
  const api = async body => {
    const response = await fetch("/api/printing.php", body
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : { cache: "no-store" });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.message || "Could not load the print setting.");
    return data;
  };
  const show = data => {
    state = data;
    row.hidden = !data.admin;
    row.querySelector("[data-print-value]").textContent = names[data.printer];
  };
  api().then(show).catch(() => {});
  row.addEventListener("click", () => {
    form.elements.printer.value = state.printer;
    problem.hidden = true;
    modal.hidden = false;
  });
  modal.querySelector("[data-print-close]").addEventListener("click", () => { modal.hidden = true; });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const printer = form.elements.printer.value;
      const saved = await api({ token: state.token, business: state.bid, printer });
      // Offline, the save is queued and the reply carries no setting.
      show(saved.queued ? { ...state, printer } : saved);
      modal.hidden = true;
    } catch (error) {
      problem.textContent = error.message;
      problem.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
})();
