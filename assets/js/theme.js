// Light, dark or the phone's own setting (the default), remembered on this device. Loaded in <head> so pages never flash the wrong colours.
(() => {
  const KEY = "zipoo.theme";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const saved = localStorage.getItem(KEY);
    const choice = saved === "dark" || saved === "light" ? saved : "system";
    const dark = choice === "dark" || (choice === "system" && system.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b1220" : "#ffffff");
    window.ZipooAndroidTheme?.setDark(dark); // the Android app colours its status bar to match
    document.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === choice));
    });
  };
  apply();
  // Older phones only know addListener.
  if (system.addEventListener) system.addEventListener("change", apply);
  else system.addListener(apply);
  window.addEventListener("pageshow", apply);
  window.addEventListener("storage", apply);
  document.addEventListener("DOMContentLoaded", apply);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-theme-choice]");
    if (!button) return;
    localStorage.setItem(KEY, button.dataset.themeChoice);
    apply();
  });
})();
