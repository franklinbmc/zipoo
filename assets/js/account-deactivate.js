(() => {
  const open = document.querySelector("[data-deactivate-open]");
  const modal = document.querySelector("[data-deactivate-modal]");
  if (!open || !modal) return;

  const form = modal.querySelector("form");
  const error = modal.querySelector("[data-deactivate-error]");
  const submit = form.querySelector('[type="submit"]');

  if (getSavedLanguage() === "sw") {
    const text = {
      open: "Funga akaunti",
      title: "Funga akaunti yako?",
      body: "Hutaweza kuingia tena. Taarifa za biashara zinabaki, na wafanyakazi wataendelea kuingia. Wasiliana na msaada wa Zipoo ili kuifungua tena.",
      password: "Weka nenosiri lako",
      cancel: "Ghairi",
      confirm: "Funga",
    };
    document.querySelectorAll("[data-deactivate-text]").forEach((node) => {
      node.textContent = text[node.dataset.deactivateText];
    });
  }

  open.addEventListener("click", () => {
    form.reset();
    error.hidden = true;
    modal.hidden = false;
    form.elements.password.focus();
  });
  modal.querySelector("[data-deactivate-cancel]").addEventListener("click", () => {
    modal.hidden = true;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    try {
      const res = await fetch(`${getBasePath()}api/deactivate-account.php`, { method: "POST", body: new FormData(form) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message);
      ["isLoggedIn", "user", "businesses", "currentBusinessId", "impersonation"].forEach((key) => {
        localStorage.removeItem(`zipoo.${key}`);
      });
      window.location.href = `${getBasePath()}login`;
    } catch (err) {
      error.textContent = err.message || "Unable to deactivate the account right now.";
      error.hidden = false;
      submit.disabled = false;
    }
  });
})();
