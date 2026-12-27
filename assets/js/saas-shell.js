/* SaaS admin shell: sidebar, top bar, quick search and shared helpers.
 * Loaded before saas.js, which wires the theme, menu and logout controls. */
const Admin = (() => {
  const layout = document.querySelector(".saas-admin-layout[data-page]");

  /** Builds an element. Text is always set as text, never parsed as HTML. */
  const h = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === false || value === null || value === undefined) continue;
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key in node && typeof value !== "string") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
    return node;
  };

  const ICONS = {
    dashboard: "M80 220l176-140 176 140v212H304V304h-96v128H80z",
    support: "M96 288v-48a160 160 0 0 1 320 0v48M96 288h48v96H96zM368 288h48v96h-48zM392 384c0 40-56 56-112 56",
    businesses: "M96 144l160-64 160 64-160 64zM96 144v224l160 64 160-64V144M256 208v224",
    users: "M176 240a72 72 0 1 0 0-144 72 72 0 0 0 0 144ZM64 432c16-80 72-128 112-128s96 48 112 128M352 224a56 56 0 1 0 0-112M320 304c48 8 84 48 96 112",
    billing: "M96 144h320v224H96zM96 208h320M160 304h80M304 304h48",
    plans: "M96 160h320M128 96h256M128 224h256M160 288h192M192 352h128",
    audit: "M128 96h256v320H128zM176 160h160M176 224h160M176 288h112",
    settings: "M256 176a80 80 0 1 0 0 160 80 80 0 0 0 0-160ZM96 256h48M368 256h48M256 96v48M256 368v48M143 143l34 34M335 335l34 34M369 143l-34 34M177 335l-34 34",
    search: "M224 360a136 136 0 1 0 0-272 136 136 0 0 0 0 272ZM320 320l104 104",
    bell: "M176 416h160M208 416a48 48 0 0 0 96 0M112 384h288l-32-48V224a112 112 0 0 0-224 0v112z",
    menu: "M96 144h320M96 256h320M96 368h320",
    collapse: "M328 112L184 256l144 144",
  };

  const svg = (name, className) => {
    const ns = "http://www.w3.org/2000/svg";
    const node = document.createElementNS(ns, "svg");
    node.setAttribute("viewBox", "0 0 512 512");
    node.setAttribute("aria-hidden", "true");
    if (className) node.setAttribute("class", className);
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", ICONS[name]);
    node.append(path);
    return node;
  };

  const themeIcon = (className, d, hidden) => {
    const node = svg("menu", className);
    node.firstChild.setAttribute("d", d);
    if (hidden) node.setAttribute("hidden", "");
    return node;
  };

  const NAV = [
    ["Overview", [["dashboard", "Dashboard"], ["support", "Support"]]],
    ["Customers", [["businesses", "Businesses"], ["users", "Users"]]],
    ["Revenue", [["billing", "Billing"], ["plans", "Plans"]]],
    ["System", [["audit", "Audit log"], ["settings", "Settings"]]],
  ];

  const goToLogin = () => { window.location.href = "/saas/login"; };

  /** JSON request; sends the admin to the login page when the session is gone. */
  const api = async (path, options) => {
    let response;
    try {
      response = await fetch(`/api/${path}`, { cache: "no-store", ...options });
    } catch {
      throw new Error("No connection. Check the network and try again.");
    }
    if (response.status === 401) {
      goToLogin();
      return new Promise(() => {});
    }
    const payload = await response.json().catch(() => null);
    if (!payload || !response.ok || !payload.ok) throw new Error(payload?.message || "Something went wrong. Please try again.");
    return payload;
  };

  const post = (path, fields) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.set(key, value ?? "");
    return api(path, { method: "POST", body });
  };

  const toast = (message, isError = false) => {
    let stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = h("div", { class: "toast-stack" });
      document.body.append(stack);
    }
    const item = h("div", { class: isError ? "toast error" : "toast", role: isError ? "alert" : "status" }, message);
    stack.append(item);
    setTimeout(() => item.remove(), isError ? 7000 : 3500);
  };

  const parseDate = (value) => {
    if (!value) return null;
    const date = new Date(String(value).length === 10 ? `${value}T00:00:00` : String(value).replace(" ", "T"));
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const date = (value) => parseDate(value)?.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) || "-";
  const dateTime = (value) => parseDate(value)?.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) || "-";
  const ago = (value) => {
    const then = parseDate(value);
    if (!then) return "Never";
    const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(then).setHours(0, 0, 0, 0)) / 86400000);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    return days < 30 ? `${days} days ago` : date(value);
  };
  const money = (value) => `TZS ${new Intl.NumberFormat("en-TZ", { maximumFractionDigits: 0 }).format(Number(value || 0))}`;
  const label = (value) => String(value || "").replace(/^saas_/, "").replace(/[_.]+/g, " ").replace(/^./, (c) => c.toUpperCase());

  const TONES = {
    active: "good", paid: "good", confirmed: "good", matched: "good", resolved: "good",
    trial: "info", open: "info", normal: "plain", low: "plain",
    grace: "warn", waiting: "warn", pending: "warn", pending_payment: "warn", pending_review: "warn", high: "warn", review: "warn",
    inactive: "bad", revoked: "bad", unmatched: "warn", unparsed: "warn", suspended: "bad", cancelled: "bad", deactivated: "bad", urgent: "bad", failed: "bad", rejected: "bad",
  };
  const pill = (value, text) => h("span", { class: `pill ${TONES[value] || "plain"}` }, text || label(value));

  /** Tanzanian numbers are stored as 0XXXXXXXXX. */
  const contactButtons = (phone) => {
    if (!/^0\d{9}$/.test(phone || "")) return [];
    const international = `255${phone.slice(1)}`;
    return [
      h("a", { class: "button", href: `tel:+${international}` }, "Call"),
      h("a", { class: "button", href: `https://wa.me/${international}`, target: "_blank", rel: "noopener" }, "WhatsApp"),
      h("button", {
        class: "button", type: "button",
        onclick: () => navigator.clipboard?.writeText(phone).then(() => toast("Phone number copied."), () => toast("Could not copy.", true)),
      }, "Copy number"),
    ];
  };

  /** Signs in to the client app as this user, for support. */
  const enter = async (userId, button) => {
    if (button) button.disabled = true;
    try {
      const payload = await post("saas-impersonate.php", { action: "start", user_id: userId });
      localStorage.setItem("zipoo.isLoggedIn", "true");
      localStorage.setItem("zipoo.user", JSON.stringify(payload.user || {}));
      localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses || []));
      if (payload.user?.business_id) localStorage.setItem("zipoo.currentBusinessId", String(payload.user.business_id));
      if (payload.impersonation) localStorage.setItem("zipoo.impersonation", JSON.stringify(payload.impersonation));
      window.location.href = payload.redirect || "/dashboard";
    } catch (error) {
      toast(error.message, true);
      if (button) button.disabled = false;
    }
  };

  /** A modal dialog that removes itself when closed. */
  const dialog = (title, content, className = "") => {
    const box = h("dialog", { class: `sheet ${className}`.trim(), "aria-label": title });
    box.append(
      h("header", {}, h("h2", {}, title), h("button", { type: "button", class: "sheet-close", "aria-label": "Close", onclick: () => box.close() }, "\u00d7")),
      content,
    );
    box.addEventListener("close", () => box.remove());
    box.addEventListener("click", (event) => { if (event.target === box) box.close(); });
    document.body.append(box);
    box.showModal();
    return box;
  };

  const changePassword = () => {
    const field = (text, name, autocomplete) => h("label", {}, h("span", {}, text),
      h("input", { type: "password", name, autocomplete, required: true, minlength: name === "current_password" ? false : "10" }));
    const submit = h("button", { class: "button primary", type: "submit" }, "Change password");
    const form = h("form", { class: "sheet-form" },
      field("Current password", "current_password", "current-password"),
      field("New password (10+ characters)", "new_password", "new-password"),
      submit);
    const box = dialog("Change password", form);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      submit.disabled = true;
      try {
        const payload = await post("saas-account.php", Object.fromEntries(new FormData(form)));
        toast(payload.message);
        box.close();
      } catch (error) {
        toast(error.message, true);
        submit.disabled = false;
      }
    });
  };

  const openSearch = () => {
    if (document.querySelector("dialog.palette")) return;
    const input = h("input", { type: "search", placeholder: "Business, person, phone, invoice or payment reference", "aria-label": "Search", autocomplete: "off" });
    const list = h("div", { class: "palette-results", role: "listbox" });
    dialog("Search", h("div", {}, input, list), "palette");
    const pages = NAV.flatMap(([, items]) => items).map(([key, title]) => ({ type: "Page", title, href: `/saas/${key}` }));
    let selected = 0;
    let timer;
    let request = 0;
    const hrefFor = (item) => item.href
      || (item.business_id ? `/saas/business?id=${item.business_id}`
        : item.type === "Lipa payment" ? "/saas/billing?tab=transactions" : `/saas/users?q=${encodeURIComponent(item.title)}`);
    const mark = () => [...list.querySelectorAll("a")].forEach((link, index) => {
      link.classList.toggle("selected", index === selected);
      if (index === selected) link.scrollIntoView({ block: "nearest" });
    });
    const show = (items, empty) => {
      selected = 0;
      list.replaceChildren(...(items.length
        ? items.map((item) => h("a", { href: hrefFor(item), role: "option" },
          h("small", {}, item.type), h("strong", {}, item.title || "-"), h("span", {}, item.detail || "")))
        : [h("p", { class: "empty" }, empty)]));
      mark();
    };
    show(pages);
    input.addEventListener("input", () => {
      clearTimeout(timer);
      const query = input.value.trim();
      const current = ++request;
      if (query.length < 2) return show(pages);
      timer = setTimeout(async () => {
        try {
          const payload = await api(`saas-search.php?q=${encodeURIComponent(query)}`);
          if (current === request) show(payload.results, "Nothing matches. Try a phone number or part of the name.");
        } catch (error) {
          if (current === request) show([], error.message);
        }
      }, 200);
    });
    input.addEventListener("keydown", (event) => {
      const links = [...list.querySelectorAll("a")];
      if (event.key === "Enter") {
        event.preventDefault();
        links[selected]?.click();
      } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && links.length) {
        event.preventDefault();
        selected = (selected + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        mark();
      }
    });
    input.focus();
  };

  let summaryRequest;
  /** Shared by the menu badges, the bell and the dashboard. */
  const summary = () => (summaryRequest ??= api("saas-summary.php"));

  const buildShell = () => {
    const main = layout.querySelector(".saas-content");
    const page = layout.dataset.page;
    const active = page === "business" ? "businesses" : page;

    const sidebar = h("aside", { class: "saas-sidebar", id: "admin-menu" },
      h("div", { class: "saas-sidebar-head" },
        h("a", { class: "brand", href: "/saas/dashboard" }, h("span", { class: "brand-mark" }, "Z"), h("span", { class: "brand-name" }, "Zipoo Admin")),
        h("button", { class: "sidebar-toggle", type: "button", "aria-label": "Collapse sidebar", "aria-expanded": "true", "data-sidebar-toggle": true }, svg("collapse"))),
      h("nav", { class: "saas-nav", "aria-label": "Admin" }, NAV.map(([group, items]) => h("div", { class: "nav-group" },
        h("p", {}, group),
        items.map(([key, title]) => h("a", { href: `/saas/${key}`, class: key === active ? "active" : false, "aria-current": key === active ? "page" : false, title },
          svg(key), h("span", {}, title), h("em", { "data-badge": key, hidden: true })))))));

    const drawer = (open) => {
      layout.classList.toggle("drawer-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
    };
    const menuButton = h("button", { class: "admin-icon-action menu-button", type: "button", "aria-label": "Open menu", "aria-controls": "admin-menu", "aria-expanded": "false",
      onclick: () => drawer(!layout.classList.contains("drawer-open")) }, svg("menu"));
    const scrim = h("div", { class: "drawer-scrim", onclick: () => drawer(false) });

    const topbar = h("header", { class: "admin-topbar" },
      menuButton,
      h("button", { class: "search-trigger", type: "button", onclick: openSearch },
        svg("search"), h("span", {}, "Search businesses, people, payments"), h("kbd", {}, "Ctrl K")),
      h("div", { class: "admin-actions" },
        h("button", { class: "admin-icon-action", type: "button", "aria-label": "Toggle dark mode", "data-theme-toggle": true },
          themeIcon("theme-sun", "M256 112V48M256 464v-64M400 256h64M48 256h64M358 154l45-45M109 403l45-45M358 358l45 45M109 109l45 45M338 256a82 82 0 1 1-164 0 82 82 0 0 1 164 0Z"),
          themeIcon("theme-moon", "M336 448c-102 0-184-82-184-184 0-76 46-141 112-169-8 24-9 50-2 76 22 83 107 132 190 110-12 95-93 167-116 167Z", true)),
        h("div", { class: "admin-notifications", "data-notifications": true },
          h("button", { class: "admin-icon-action", type: "button", "aria-label": "Open notifications", "aria-expanded": "false", "data-notifications-toggle": true }, svg("bell"), h("span", { "data-bell-dot": true, hidden: true })),
          h("div", { class: "notification-panel", hidden: true, "data-notifications-panel": true }, h("strong", {}, "Needs attention"), h("div", { "data-bell-list": true }, h("p", {}, "Loading…")))),
        h("div", { class: "admin-user-menu", "data-admin-menu": true },
          h("button", { class: "admin-avatar", type: "button", "aria-label": "Open admin menu", "aria-expanded": "false", "data-admin-menu-toggle": true }, "ZA"),
          h("div", { class: "admin-menu-panel", hidden: true, "data-admin-menu-panel": true },
            h("strong", { "data-admin-name": true }, "Admin"),
            h("button", { type: "button", onclick: changePassword }, "Change password"),
            h("a", { href: "/saas/settings" }, "Settings"),
            h("button", { type: "button", "data-saas-logout": true }, "Log out")))));

    layout.prepend(sidebar);
    layout.append(scrim);
    main.prepend(topbar);

    document.addEventListener("keydown", (event) => {
      const typing = event.target.closest?.("input, textarea, select, [contenteditable='true']");
      if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") || (event.key === "/" && !typing)) {
        event.preventDefault();
        openSearch();
      } else if (event.key === "Escape") {
        drawer(false);
      }
    });
  };

  const fillBadges = async () => {
    let data;
    try {
      data = await summary();
    } catch {
      document.querySelector("[data-bell-list]")?.replaceChildren(h("p", {}, "Could not load notifications."));
      return;
    }
    const waiting = data.queues.filter((queue) => queue.count > 0);
    const billing = waiting.filter((queue) => ["invoice_review", "sms_orders", "lipa", "sms_review"].includes(queue.key))
      .reduce((total, queue) => total + queue.count, 0);
    for (const [key, count] of [["billing", billing], ["support", data.openCases]]) {
      const badge = document.querySelector(`[data-badge="${key}"]`);
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.hidden = !count;
    }
    document.querySelector("[data-bell-dot]").hidden = !waiting.length;
    document.querySelector("[data-bell-list]").replaceChildren(...(waiting.length
      ? waiting.map((queue) => h("a", { href: queue.href }, h("span", {}, queue.label), h("b", {}, String(queue.count))))
      : [h("p", {}, "All clear. Nothing is waiting on you.")]));
    document.querySelector("[data-admin-name]").textContent = data.adminName;
    document.querySelector("[data-admin-menu-toggle]").textContent =
      data.adminName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "ZA";
  };

  if (layout) {
    buildShell();
    fillBadges();
  }

  return { h, api, post, toast, date, dateTime, ago, money, label, pill, contactButtons, enter, dialog, summary };
})();
