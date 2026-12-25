// Light or dark theme, remembered on this device. Loaded in <head> so pages never flash light first.
(() => {
  const KEY = "zipoo.theme";
  const apply = () => {
    const dark = localStorage.getItem(KEY) === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b1220" : "#ffffff");
    document.querySelectorAll("[data-theme-switch]").forEach((input) => { input.checked = dark; });
  };
  apply();
  window.addEventListener("pageshow", apply);
  window.addEventListener("storage", apply);
  document.addEventListener("DOMContentLoaded", apply);
  document.addEventListener("change", (event) => {
    if (!event.target.matches("[data-theme-switch]")) return;
    localStorage.setItem(KEY, event.target.checked ? "dark" : "light");
    apply();
  });
})();
