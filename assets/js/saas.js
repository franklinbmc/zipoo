(() => {
  if (/\bZipooAndroid\/\d+(?:\.\d+)?\b/.test(navigator.userAgent || "")) {
    document.documentElement.classList.add("is-zipoo-android-webview");
  }
})();

const getBasePath = () => "/";
const SAAS_SW_TRANSLATIONS = {
  "Other module requests": "Maombi ya moduli nyingine",
  "No module requests yet.": "Bado hakuna maombi ya moduli.",
  "Most requested first. Select a module to see the businesses and their original requests.": "Moduli zilizoombwa zaidi zinaonyeshwa kwanza. Chagua moduli kuona biashara na maombi yao.",
  "Hide password": "Ficha nenosiri",
  "Show password": "Onyesha nenosiri",
  "Unable to login.": "Imeshindikana kuingia.",
  "Unable to reach the reset service. Please check the connection and try again.": "Imeshindikana kufikia huduma ya kuweka upya. Tafadhali angalia muunganisho kisha ujaribu tena.",
  "Please try again.": "Tafadhali jaribu tena.",
  "Done.": "Imekamilika.",
  "Reset link is missing its token.": "Kiungo cha kuweka upya hakina tokeni.",
  "The reset service was routed to the app page. Please refresh and try again.": "Huduma ya kuweka upya imeelekezwa kwenye ukurasa wa programu. Tafadhali sasisha kisha ujaribu tena.",
  "Reset service returned an unreadable response.": "Huduma ya kuweka upya imerudisha majibu yasiyosomeka.",
  "No owner": "Hakuna mmiliki",
  "Business": "Biashara",
  "Starter": "Mwanzo",
  "Active": "Hai",
  "Inactive": "Haifanyi kazi",
  "Plan": "Mpango",
  "Status": "Hali",
  "View": "Tazama",
  "Save": "Hifadhi",
  "Enter": "Ingia",
  "Owner": "Mmiliki",
  "Users": "Watumiaji",
  "Items": "Bidhaa",
  "Sales": "Mauzo",
  "Location": "Eneo",
  "Registered staff": "Wafanyakazi waliosajiliwa",
  "Stock and services": "Stoku na huduma",
  "Recorded total": "Jumla iliyorekodiwa",
  "Unknown": "Haijulikani",
  "No notes": "Hakuna maelezo",
  "businesses": "biashara",
  "users": "watumiaji",
  "Edit": "Hariri",
  "Delete": "Futa",
  "Delete this plan? Used plans cannot be deleted.": "Futa mpango huu? Mipango inayotumika haiwezi kufutwa.",
  "Saved.": "Imehifadhiwa.",
  "Unable to save.": "Imeshindikana kuhifadhi.",
  "Deleted.": "Imefutwa.",
  "Unable to delete.": "Imeshindikana kufuta.",
  "Saving...": "Inahifadhi...",
  "Settings saved.": "Mipangilio imehifadhiwa.",
  "Unable to save settings.": "Imeshindikana kuhifadhi mipangilio.",
  "Expand sidebar": "Panua menyu ya pembeni",
  "Collapse sidebar": "Kunja menyu ya pembeni",
  "Opening Zipoo": "Inafungua Zipoo",
  "Go to login": "Nenda kuingia",
  "JavaScript is required to open Zipoo.": "JavaScript inahitajika kufungua Zipoo.",
  "Invoice": "Ankara",
  "Invoices": "Ankara",
  "invoices": "ankara"
};

const getSavedLanguage = () => {
  const saved = localStorage.getItem("zipoo.language");
  return ["en", "sw"].includes(saved) ? saved : "en";
};

const translateAutoText = (value, language) => {
  const text = String(value ?? "");
  if (language !== "sw") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const translated = SAAS_SW_TRANSLATIONS[trimmed];
  if (translated) return text.replace(trimmed, translated);
  const invoicesMatch = trimmed.match(/^(\d+)\s+invoices?$/i);
  if (invoicesMatch) return text.replace(trimmed, `Ankara ${invoicesMatch[1]}`);
  return text;
};

const applyAutoTranslations = (language = getSavedLanguage(), root = document.body) => {
  if (!root) return;
  const elementRoot = root.nodeType === Node.ELEMENT_NODE ? root : root.parentElement;
  if (!elementRoot) return;
  const translateElement = (element) => {
    if (!element || element.closest?.("script, style, textarea, [contenteditable='true']")) return;
    if (element.childNodes.length === 1 && element.firstChild?.nodeType === Node.TEXT_NODE) {
      if (!element.dataset.i18nAutoText) element.dataset.i18nAutoText = element.textContent;
      element.textContent = translateAutoText(element.dataset.i18nAutoText, language);
    }
    ["placeholder", "aria-label", "title", "value"].forEach((attr) => {
      if (!element.hasAttribute?.(attr)) return;
      if (attr === "value" && !["BUTTON", "INPUT"].includes(element.tagName)) return;
      const dataKey = `i18nAuto${attr.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())}`;
      if (!element.dataset[dataKey]) element.dataset[dataKey] = element.getAttribute(attr) || "";
      const translated = translateAutoText(element.dataset[dataKey], language);
      if (element.getAttribute(attr) !== translated) element.setAttribute(attr, translated);
    });
  };
  document.documentElement.lang = language;
  translateElement(elementRoot);
  elementRoot.querySelectorAll("*").forEach(translateElement);
};

const initAutoTranslationObserver = () => {
  try {
    const observer = new MutationObserver((mutations) => {
      const language = getSavedLanguage();
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) applyAutoTranslations(language, node);
        });
        if (mutation.type === "attributes" && mutation.target?.nodeType === Node.ELEMENT_NODE) {
          applyAutoTranslations(language, mutation.target);
        }
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["placeholder", "aria-label", "title", "value"],
    });
  } catch {
    /* Best-effort translation for older browsers. */
  }
};

const applyTheme = (theme) => {
  const nextTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("zipoo.saas.theme", nextTheme);
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.querySelector(".theme-sun").hidden = nextTheme === "dark";
    button.querySelector(".theme-moon").hidden = nextTheme !== "dark";
  });
};

const setupThemeToggle = () => {
  applyTheme(localStorage.getItem("zipoo.saas.theme") || "light");
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
    });
  });
};

const setupPasswordToggles = () => {
  document.querySelectorAll("[data-password-field]").forEach((field) => {
    const input = field.querySelector("input");
    const toggle = field.querySelector("[data-password-toggle]");
    const eye = toggle?.querySelector(".icon-eye");
    const eyeOff = toggle?.querySelector(".icon-eye-off");

    toggle?.addEventListener("click", () => {
      const shouldShow = input.type === "password";
      input.type = shouldShow ? "text" : "password";
      toggle.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
      if (eye && eyeOff) {
        eye.hidden = shouldShow;
        eyeOff.hidden = !shouldShow;
      }
      input.focus();
    });
  });
};

const setupSaasLogin = () => {
  const form = document.querySelector("[data-saas-login]");
  if (!form) {
    return;
  }

  const error = form.querySelector("[data-saas-error]");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;

    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
    });
    const payload = await response.json();

    if (!response.ok || !payload.ok) {
      error.textContent = payload.message || "Unable to login.";
      error.hidden = false;
      return;
    }

    window.location.href = `${getBasePath()}saas/dashboard`;
  });
};

const setupSaasPasswordReset = () => {
  const forgotForm = document.querySelector("[data-saas-forgot]");
  const resetForm = document.querySelector("[data-saas-reset]");
  const resetEndpoint = `${getBasePath()}api/saas-password-reset.php`;

  const parseResetResponse = async (response) => {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      const normalized = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      if (/Opening Zipoo|JavaScript is required to open Zipoo/i.test(normalized)) {
        return { ok: false, message: "The reset service was routed to the app page. Please refresh and try again." };
      }
      return { ok: false, message: normalized || "Reset service returned an unreadable response." };
    }
  };

  const wireForm = (form, onSuccess) => {
    if (!form) return;
    const error = form.querySelector("[data-saas-error]");
    const success = form.querySelector("[data-saas-success]");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (error) error.hidden = true;
      if (success) success.hidden = true;

      let response;
      try {
        response = await fetch(`${resetEndpoint}?_=${Date.now()}`, {
          method: "POST",
          headers: {
            "Accept": "application/json",
          },
          body: new FormData(form),
          cache: "no-store",
          credentials: "same-origin",
        });
      } catch (networkError) {
        if (error) {
          error.textContent = "Unable to reach the reset service. Please check the connection and try again.";
          error.hidden = false;
        }
        return;
      }

      const payload = await parseResetResponse(response);

      if (!response.ok || !payload.ok) {
        if (error) {
          error.textContent = payload.message || "Please try again.";
          error.hidden = false;
        }
        return;
      }

      if (success) {
        success.textContent = payload.message || "Done.";
        success.hidden = false;
      }
      if (typeof onSuccess === "function") onSuccess(payload);
    });
  };

  wireForm(forgotForm);

  if (resetForm) {
    const tokenInput = resetForm.querySelector("[data-reset-token]");
    const token = new URLSearchParams(window.location.search).get("token") || "";
    if (tokenInput) tokenInput.value = token;
    if (!token) {
      const error = resetForm.querySelector("[data-saas-error]");
      if (error) {
        error.textContent = "Reset link is missing its token.";
        error.hidden = false;
      }
    }
    wireForm(resetForm, () => {
      window.setTimeout(() => {
        window.location.href = `${getBasePath()}saas/login`;
      }, 1200);
    });
  }
};

const renderBusinesses = (businesses) => {
  const list = document.querySelector("[data-business-list]");
  if (!list) {
    return;
  }

  list.replaceChildren(...businesses.map((business) => {
    const row = document.createElement("article");
    row.className = "saas-business-row";
    row.innerHTML = `
      <div>
        <strong>${business.business_name}</strong>
        <span>${business.owner_name || "No owner"} · ${business.phone || ""}</span>
      </div>
      <span>${business.plan_name}</span>
      <b>${business.account_status}</b>
    `;
    return row;
  }));
};

const money = (value) => new Intl.NumberFormat("en-TZ", {
  maximumFractionDigits: 2,
}).format(Number(value || 0));

const textOrDash = (value) => {
  const text = String(value ?? "").trim();
  return text || "-";
};

const applyPlatformBrand = (platform = {}) => {
  if (platform.platform_icon) {
    document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((link) => {
      link.setAttribute("href", platform.platform_icon);
    });
  }

  if (platform.platform_name) {
    document.querySelectorAll(".brand-name").forEach((name) => {
      name.textContent = platform.platform_name;
    });
  }

  if (platform.platform_logo) {
    document.querySelectorAll(".saas-sidebar .brand").forEach((brand) => {
      const mark = brand.querySelector(".brand-mark");
      const name = brand.querySelector(".brand-name");
      if (name) {
        name.hidden = true;
      }
      if (mark) {
        mark.innerHTML = "";
        const image = document.createElement("img");
        image.src = platform.platform_logo;
        image.alt = platform.platform_name || "Platform logo";
        mark.appendChild(image);
        mark.classList.add("has-image", "wide-logo");
      }
    });
  }
};

const setupSaasDashboard = async () => {
  const metrics = document.querySelector("[data-saas-metrics]");
  if (!metrics) {
    return;
  }

  const response = await fetch(`${getBasePath()}api/saas-summary.php`);
  if (response.status === 401) {
    window.location.href = `${getBasePath()}saas/login`;
    return;
  }

  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    return;
  }

  Object.entries(payload.summary).forEach(([key, value]) => {
    const node = document.querySelector(`[data-metric="${key}"]`);
    if (node) {
      node.textContent = value;
    }
  });

  let businesses = payload.businesses || [];
  renderBusinesses(businesses);

  document.querySelector("[data-business-search]")?.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    renderBusinesses(businesses.filter((business) => {
      return `${business.business_name} ${business.owner_name} ${business.phone}`.toLowerCase().includes(query);
    }));
  });
};

const renderAdminRows = (items, type) => {
  const list = document.querySelector(type === "businesses" ? "[data-businesses-page-list]" : "[data-users-page-list]");
  if (!list) {
    return;
  }

  list.replaceChildren(...items.map((item) => {
    const row = document.createElement("article");
    row.className = "admin-data-row";
    if (type === "businesses") {
      row.dataset.businessRow = item.id;
      row.innerHTML = `
        <div><strong>${item.business_name}</strong><span>${item.business_type || "Business"} · ${item.region_name || ""} ${item.district_name || ""}</span></div>
        <div><strong>${item.owner_name || "No owner"}</strong><span>${item.phone || ""} ${item.email || ""}</span></div>
        <label><span>Plan</span><input name="plan_name" value="${item.plan_name || "Starter"}"></label>
        <label><span>Status</span><select class="css-formatted-select" name="account_status"><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
        <div class="admin-row-actions">
          <button type="button" data-business-view="${item.id}">View</button>
          <button type="button" data-business-save="${item.id}">Save</button>
        </div>
      `;
      row.querySelector('[name="account_status"]').value = item.account_status || "active";
    } else {
      row.innerHTML = `
        <div><strong>${item.full_name}</strong><span>${item.phone || ""} ${item.email || ""}</span></div>
        <div><strong>${item.business_name || "No business"}</strong><span>${item.created_at || ""}</span></div>
        <b>${item.deactivated_at ? "deactivated" : item.account_status || "active"}</b>
        <div class="admin-row-actions">
          ${item.deactivated_at
            ? `<button type="button" data-reactivate-user="${item.id}">Reactivate</button>`
            : `<button type="button" data-impersonate-user="${item.id}">Enter</button>`}
        </div>
      `;
    }
    return row;
  }));
};

const setupAdminListPage = async () => {
  const businessesList = document.querySelector("[data-businesses-page-list]");
  const usersList = document.querySelector("[data-users-page-list]");
  if (!businessesList && !usersList) {
    return;
  }

  const type = businessesList ? "businesses" : "users";
  const endpoint = `${getBasePath()}api/saas-${type}.php`;
  const status = document.querySelector("[data-admin-list-status]");
  const load = async (query = "") => {
    const response = await fetch(`${endpoint}?q=${encodeURIComponent(query)}`);
    if (response.status === 401) {
      window.location.href = `${getBasePath()}saas/login`;
      return;
    }
    const payload = await response.json();
    if (response.ok && payload.ok) {
      renderAdminRows(payload[type] || [], type);
    }
  };

  await load();
  document.querySelector("[data-admin-search]")?.addEventListener("input", (event) => {
    load(event.target.value.trim());
  });

  usersList?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-reactivate-user]");
    if (!button) return;
    button.disabled = true;
    const form = new FormData();
    form.set("action", "reactivate");
    form.set("user_id", button.dataset.reactivateUser);
    const response = await fetch(endpoint, { method: "POST", body: form }).catch(() => null);
    if (response?.ok) {
      await load(document.querySelector("[data-admin-search]")?.value.trim() || "");
    } else {
      button.disabled = false;
    }
  });

  businessesList?.addEventListener("click", async (event) => {
    const save = event.target.closest("[data-business-save]");
    const view = event.target.closest("[data-business-view]");
    const businessId = save?.dataset.businessSave || view?.dataset.businessView;
    if (!businessId) return;

    if (save) {
      const row = save.closest("[data-business-row]");
      const form = new FormData();
      form.set("action", "update_business");
      form.set("business_id", businessId);
      form.set("plan_name", row.querySelector('[name="plan_name"]').value);
      form.set("account_status", row.querySelector('[name="account_status"]').value);
      const response = await fetch(endpoint, { method: "POST", body: form });
      const payload = await response.json();
      if (status) {
        status.hidden = false;
        status.classList.toggle("error", !response.ok || !payload.ok);
        status.textContent = payload.message || (response.ok ? "Saved." : "Unable to save.");
      }
      if (response.ok && payload.ok) await load(document.querySelector("[data-admin-search]")?.value.trim() || "");
      return;
    }

    const response = await fetch(`${endpoint}?id=${encodeURIComponent(businessId)}`);
    const payload = await response.json();
    if (response.ok && payload.ok) {
      openBusinessSnapshot(payload);
    }
  });

  usersList?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-impersonate-user]");
    if (!button) return;
    const body = new FormData();
    body.set("action", "start");
    body.set("user_id", button.dataset.impersonateUser);
    button.disabled = true;
    const response = await fetch(`${getBasePath()}api/saas-impersonate.php`, { method: "POST", body });
    const payload = await response.json();
    button.disabled = false;

    if (!response.ok || !payload.ok) {
      if (status) {
        status.hidden = false;
        status.classList.add("error");
        status.textContent = payload.message || "Unable to enter client account.";
      } else {
        window.alert(payload.message || "Unable to enter client account.");
      }
      return;
    }

    localStorage.setItem("zipoo.isLoggedIn", "true");
    localStorage.setItem("zipoo.user", JSON.stringify(payload.user || {}));
    localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses || []));
    if (payload.user?.business_id) {
      localStorage.setItem("zipoo.currentBusinessId", String(payload.user.business_id));
    }
    if (payload.impersonation) {
      localStorage.setItem("zipoo.impersonation", JSON.stringify(payload.impersonation));
    }
    window.location.href = payload.redirect || `${getBasePath()}dashboard`;
  });
};

const openBusinessSnapshot = (payload) => {
  const modal = document.querySelector("[data-business-modal]");
  if (!modal) return;
  const business = payload.business || {};
  const stats = payload.stats || {};
  modal.querySelector("[data-business-modal-title]").textContent = business.business_name || "Business";
  modal.querySelector("[data-business-modal-body]").innerHTML = `
    <div class="business-snapshot-grid">
      <article><span>Owner</span><strong>${business.owner_name || "No owner"}</strong><small>${business.phone || ""} ${business.email || ""}</small></article>
      <article><span>Plan</span><strong>${business.plan_name || "Starter"}</strong><small>${business.account_status || "active"}</small></article>
      <article><span>Users</span><strong>${stats.users || 0}</strong><small>Registered staff</small></article>
      <article><span>Items</span><strong>${stats.items || 0}</strong><small>Stock and services</small></article>
      <article><span>Sales</span><strong>TZS ${money(stats.sales)}</strong><small>Recorded total</small></article>
      <article><span>Location</span><strong>${business.region_name || "Unknown"}</strong><small>${business.district_name || ""}</small></article>
    </div>
  `;
  modal.hidden = false;
};

const setupSaasModals = () => {
  document.querySelectorAll("[data-modal-close]").forEach((button) => {
    button.addEventListener("click", () => {
      button.closest("[data-business-modal]")?.setAttribute("hidden", "");
    });
  });
};

const renderPlans = (plans) => {
  const list = document.querySelector("[data-plans-list]");
  if (!list) return;
  list.replaceChildren(...plans.map((plan) => {
    const row = document.createElement("article");
    row.className = "plan-row";
    row.dataset.planId = plan.id;
    row.innerHTML = `
      <div><strong></strong><span></span></div>
      <b>TZS ${money(plan.monthly_price)}</b>
      <span>${plan.user_limit} users</span>
      <span>${plan.business_limit} businesses</span>
      <em>${plan.status}</em>
      <div class="admin-row-actions">
        <button type="button" data-plan-edit="${plan.id}">Edit</button>
        <button type="button" data-plan-delete="${plan.id}">Delete</button>
      </div>
    `;
    row.querySelector("strong").textContent = plan.plan_name;
    row.querySelector("span").textContent = (plan.notes || "No notes") + " | " + plan.business_count + " businesses";
    row.querySelector("[data-plan-edit]").addEventListener("click", () => {
      const form = document.querySelector("[data-plan-form]");
      form.plan_id.value = plan.id;
      form.plan_name.value = plan.plan_name || "";
      form.monthly_price.value = plan.monthly_price || "0";
      for (const field of ["extra_user_price", "extra_business_price", "included_sms"]) {
        form.elements[field].value = plan[field] ?? "0";
      }
      form.user_limit.value = plan.user_limit || "1";
      form.business_limit.value = plan.business_limit || "1";
      form.status.value = plan.status || "active";
      form.notes.value = plan.notes || "";
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return row;
  }));
};

// Keep distinct functions separate, even when they serve the same industry.
const moduleAliases = new Map([
  ["payroll", "Payroll"], ["salary management", "Payroll"], ["mishahara", "Payroll"],
  ["hr", "Human resources"], ["human resources", "Human resources"],
  ["crm", "Customer relationship management"], ["customer relationship management", "Customer relationship management"],
  ["pos", "Point of sale"], ["point of sale", "Point of sale"],
  ["inventory", "Inventory"], ["stock management", "Inventory"], ["inventory management", "Inventory"],
  ["vehicle tracking", "Fleet tracking"], ["fleet tracking", "Fleet tracking"],
  ["accounting", "Accounting"], ["uhasibu", "Accounting"]
]);

const requestKey = suggestion => {
    let words = suggestion.normalize("NFKC").toLowerCase()
      .replace(/[\s\p{P}]+/gu, " ").trim()
      .replace(/^(?:please add|i need|we need|naomba|nahitaji) /, "")
      .replace(/^(?:module for|moduli ya) /, "")
      .replace(/(?: (?:modules?|system|software))+$/, "")
      .replace(/\b(bookings|appointments|reservations|invoices|payments|deliveries|vehicles|loans|rentals)\b/g,
        word => word === "deliveries" ? "delivery" : word.slice(0, -1));
    words = words.replace(/^(payroll|human resources|hr|hotel|school|hospital|pharmacy|salon|restaurant|fleet|loan|rental|booking) management$/, "$1");
    return moduleAliases.get(words)?.toLowerCase() || words || suggestion;
};

const requestIdentity = item => JSON.stringify([String(item.business_id), item.suggestion]);

const groupModuleRequests = (requests, rules, moves) => {
  const aliases = new Map(rules.flatMap(rule => rule.keys.map(key => [key, rule])));
  const targets = new Map(moves.map(move => [requestIdentity(move), move.target]));
  const groups = new Map();
  const names = new Map();
  for (const item of requests) {
    const original = requestKey(item.suggestion);
    if (!names.has(original) || names.get(original).length > item.suggestion.length) names.set(original, item.suggestion);
    const target = targets.get(requestIdentity(item)) ?? original;
    const rule = aliases.get(target);
    const key = rule?.keys[0] ?? target;
    if (!groups.has(key)) groups.set(key, { key, rule, businesses: new Map() });
    const group = groups.get(key);
    const id = String(item.business_id);
    if (!group.businesses.has(id)) group.businesses.set(id, []);
    group.businesses.get(id).push(item);
  }
  for (const group of groups.values()) {
    group.label = group.rule?.label || moduleAliases.get(group.key) || names.get(group.key) || group.key;
  }
  return [...groups.values()].sort((a, b) =>
    b.businesses.size - a.businesses.size || a.label.localeCompare(b.label));
};

const requestGroupEditor = (group, groups, rules, save, sw) => {
  const editor = document.createElement("details");
  editor.className = "request-editor";
  const heading = document.createElement("summary");
  heading.textContent = sw ? "Badili jina au unganisha" : "Rename or merge";
  const form = document.createElement("form");
  const field = (text, control) => {
    const label = document.createElement("label");
    label.textContent = text;
    label.append(control);
    form.append(label);
  };
  const name = document.createElement("input");
  Object.assign(name, { required: true, maxLength: 160, value: group.label });
  field(sw ? "Jina la kundi" : "Group name", name);
  const select = document.createElement("select");
  select.add(new Option(sw ? "Badili jina tu" : "Rename only", ""));
  const others = groups.filter(other => other !== group);
  others.forEach((other, i) => select.add(new Option(other.label, String(i))));
  field(sw ? "Unganisha na" : "Merge with", select);
  const preview = document.createElement("small");
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "btn btn-primary";
  const error = document.createElement("span");
  error.setAttribute("role", "alert");
  form.append(preview, submit, error);
  const update = () => {
    const target = others[select.value];
    const size = new Set([...group.businesses.keys(), ...(target?.businesses.keys() || [])]).size;
    preview.textContent = sw ? `Jumla ya biashara tofauti · ${size}` : `${size} distinct ${size === 1 ? "business" : "businesses"}`;
    submit.textContent = target ? (sw ? "Unganisha makundi" : "Merge groups") : (sw ? "Hifadhi jina" : "Save name");
    error.textContent = "";
  };
  select.onchange = update;
  name.oninput = update;
  update();
  form.onsubmit = async event => {
    event.preventDefault();
    const label = name.value.trim();
    const target = others[select.value];
    const keys = target ? [group.key, target.key] : [group.key];
    const newKey = requestKey(label);
    const existing = rules.find(rule => rule.keys.includes(newKey));
    if (!label) {
      error.textContent = sw ? "Andika jina la kundi." : "Enter a group name.";
      return;
    }
    if ((existing && !keys.includes(existing.keys[0])) ||
        groups.some(other => !keys.includes(other.key) && other.key === newKey)) {
      error.textContent = sw ? "Chagua kundi lenye jina hilo ili kuunganisha." : "That name belongs to another group. Select it under Merge with.";
      return;
    }
    submit.disabled = true;
    try {
      await save("group_requests", [...keys, newKey], {label});
    } catch (err) {
      error.textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  };
  editor.append(heading, form);
  return editor;
};

const requestAction = (title, description, buttonText, run) => {
  const editor = document.createElement("details");
  editor.className = "request-editor";
  const heading = document.createElement("summary");
  heading.textContent = title;
  const form = document.createElement("form");
  const note = document.createElement("small");
  note.textContent = description;
  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.textContent = buttonText;
  const error = document.createElement("span");
  error.setAttribute("role", "alert");
  form.append(note, button, error);
  form.onsubmit = async event => {
    event.preventDefault();
    button.disabled = true;
    try { await run(); }
    catch (err) { error.textContent = err.message; }
    finally { button.disabled = false; }
  };
  editor.append(heading, form);
  return editor;
};

const bulkRequestMover = (list, groups, save, sw) => {
  const selected = new Map();
  const form = document.createElement("form");
  form.className = "request-bulk";
  form.hidden = true;
  const count = document.createElement("strong");
  const clear = document.createElement("button");
  clear.type = "button";
  clear.textContent = sw ? "Futa uteuzi" : "Clear selection";
  const destination = document.createElement("select");
  destination.required = true;
  destination.setAttribute("aria-label", sw ? "Hamisha hadi" : "Move selected to");
  destination.add(new Option(sw ? "Hamisha hadi…" : "Move selected to…", ""));
  destination.add(new Option(sw ? "Unda kundi jipya" : "Create a new group", "new"));
  groups.forEach((group, index) => destination.add(new Option(group.label, String(index))));
  const name = document.createElement("input");
  name.placeholder = sw ? "Jina la kundi jipya" : "New group name";
  name.setAttribute("aria-label", name.placeholder);
  name.maxLength = 160;
  const submit = document.createElement("button");
  submit.className = "btn btn-primary";
  const error = document.createElement("span");
  error.setAttribute("role", "alert");
  count.setAttribute("role", "status");
  form.append(count, clear, destination, name, submit, error);
  list.append(form);

  const update = () => {
    form.hidden = !selected.size;
    if (!selected.size) form.reset();
    const creating = destination.value === "new";
    const target = groups[destination.value];
    name.hidden = name.disabled = !creating;
    name.required = creating;
    error.textContent = "";
    submit.textContent = creating ? (sw ? "Unda na uhamishe" : "Create and move") : (sw ? "Hamisha" : "Move selected");
    submit.disabled = !creating && (!target || [...selected.values()].every(entry => entry.group === target));
    const ids = new Set([...selected.values()].map(entry => String(entry.request.business_id)));
    const total = new Set([...(target?.businesses.keys() || []), ...ids]).size;
    count.textContent = sw ? `Maombi ${selected.size} · Biashara ${ids.size}` : `${selected.size} selected · ${ids.size} ${ids.size === 1 ? "business" : "businesses"}`;
    if (target) count.textContent += sw ? ` · Jumla baada ya kuhamisha ${total}` : ` · ${total} in destination after move`;
  };
  destination.onchange = update;
  name.oninput = update;
  clear.onclick = () => {
    selected.forEach(({box}) => { box.checked = false; });
    selected.clear();
    update();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const creating = destination.value === "new";
    const target = groups[destination.value];
    const label = name.value.trim();
    if (creating && (!label || groups.some(group => group.label.trim().toLowerCase() === label.toLowerCase()))) {
      error.textContent = sw ? "Andika jina jipya la kipekee." : "Enter a unique group name or select the existing group.";
      return;
    }
    const selection = [...selected.values()].filter(entry => entry.group !== target)
      .map(({request: {business_id, suggestion}}) => ({business_id, suggestion}));
    if (!selection.length || (!creating && !target)) return;
    list.inert = true;
    try {
      await save("move_requests", [creating ? "new" : target.key], {
        create: creating ? "1" : "0", label, selection: JSON.stringify(selection)
      });
    } catch (err) {
      error.textContent = err.message;
    } finally {
      list.inert = false;
    }
  };
  return (request, group, line) => {
    const label = document.createElement("label");
    label.className = "checkbox-label request-selection";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.setAttribute("aria-label", `${request.business_name} #${request.business_id} · ${request.suggestion}`);
    box.onchange = () => {
      if (box.checked) selected.set(box, {box, group, request});
      else selected.delete(box);
      update();
    };
    label.append(box, line);
    return label;
  };
};

const renderBulkUndo = (list, items, rules, moves, groups, undo, save, sw) => {
  const previous = new Map(undo.requests.map(request => [requestIdentity(request), request]));
  const restored = moves.filter(move => !previous.has(requestIdentity(move)));
  restored.push(...undo.requests.filter(request => request.target));
  const destination = groups.find(group => group.key === undo.destination);
  const title = sw ? "Tendua uhamisho wa mwisho" : "Undo last bulk move";
  const description = sw
    ? `Maombi ${previous.size} kutoka ${destination?.label || ""} yatarudi kwenye makundi ya awali.`
    : `Return ${previous.size} ${previous.size === 1 ? "request" : "requests"} from “${destination?.label || ""}” to their previous groups.`;
  const editor = requestAction(title, description, sw ? "Thibitisha" : "Confirm undo", () =>
    save("undo_bulk_move", []));
  editor.classList.add("request-undo");
  const preview = document.createElement("ul");
  for (const group of groupModuleRequests(items, rules, restored)) {
    for (const requests of group.businesses.values()) {
      for (const item of requests) {
        if (!previous.has(requestIdentity(item))) continue;
        const row = document.createElement("li");
        row.textContent = `${item.business_name} #${item.business_id} · ${item.suggestion} → ${group.label}`;
        preview.append(row);
      }
    }
  }
  editor.querySelector("button").before(preview);
  list.append(editor);
};

const renderModuleRequests = (items, rules, moves, save, opened, undo, undone = false) => {
  const list = document.querySelector("[data-module-requests]");
  if (!list) return;
  document.querySelector("[data-request-hint]").hidden = !items.length;
  document.querySelector("[data-no-requests]").hidden = !!items.length;
  const sw = getSavedLanguage() === "sw";
  list.replaceChildren();
  const groups = groupModuleRequests(items, rules, moves);
  if (undone) {
    const status = document.createElement("strong");
    status.setAttribute("role", "status");
    status.tabIndex = -1;
    status.textContent = sw ? "Maombi yamerudishwa. Idadi ya biashara imesasishwa." : "Requests restored. Business counts updated.";
    list.append(status);
    status.focus();
  }
  if (undo) renderBulkUndo(list, items, rules, moves, groups, undo, save, sw);
  const selectable = bulkRequestMover(list, groups, save, sw);
  const moved = new Set(moves.map(requestIdentity));
  const addMove = (line, request, group) => {
    const manual = moved.has(requestIdentity(request));
    if (!manual && groups.length === 1) return;
    const select = document.createElement("select");
    select.required = true;
    const title = sw ? "Hamisha ombi" : "Move request";
    select.setAttribute("aria-label", sw ? "Kundi lengwa" : "Destination group");
    const editor = requestAction(title, request.suggestion, sw ? "Hamisha" : "Apply move", () => {
      const restore = select.value === "auto";
      const key = restore ? requestKey(request.suggestion) : groups[Number(select.value)].key;
      return save("move_request", [key], {business_id: request.business_id,
        suggestion: request.suggestion, restore: restore ? "1" : "0"});
    });
    editor.addEventListener("toggle", () => {
      if (!editor.open || select.length) return;
      select.add(new Option(sw ? "Chagua kundi" : "Choose a group", ""));
      if (manual) select.add(new Option(sw ? "Rudisha kwenye kundi la awali" : "Restore automatic grouping", "auto"));
      groups.forEach((other, i) => {
        if (other !== group) select.add(new Option(other.label, String(i)));
      });
    });
    editor.querySelector("button").before(select);
    line.after(editor);
  };
  for (const group of groups) {
    const { label, businesses } = group;
    const details = document.createElement("details");
    details.className = "module-request-group";
    const summary = document.createElement("summary");
    const count = document.createElement("span");
    count.textContent = sw ? `Biashara ${businesses.size}`
      : `${businesses.size} ${businesses.size === 1 ? "business" : "businesses"}`;
    summary.append(label, count);
    details.append(summary);
    details.open = opened === group.key;
    details.addEventListener("toggle", () => {
      if (details.open && !details.dataset.ready) {
        details.dataset.ready = "1";
        if (group.rule && !group.rule.custom) {
          const history = !!group.rule.previous;
          const title = history || group.rule.keys.length > 1
            ? (sw ? "Tenganisha kundi" : "Unmerge group") : (sw ? "Rudisha jina" : "Reset name");
          const note = history
            ? (sw ? "Tenganisha muungano wa mwisho. Maombi yaliyohamishwa yatabaki." : "Undo the last merge and restore the previous groups. Individual moves are kept.")
            : (sw ? "Ondoa jina maalum na rudisha makundi ya kiotomatiki." : "Remove this custom name and restore all automatic groups. Individual moves are kept.");
          summary.after(requestAction(title, note, sw ? "Thibitisha" : "Confirm reset",
            () => save("unmerge_requests", [group.key])));
        }
        summary.after(requestGroupEditor(group, groups, rules, save, sw));
      }
    });
    for (const [id, requests] of businesses) {
      const entry = document.createElement("article");
      const title = document.createElement("strong");
      title.textContent = `${requests[0].business_name} · #${id}`;
      entry.append(title);
      for (const request of requests) {
        const line = document.createElement("small");
        line.textContent = `${request.suggestion} · ${request.created_at}`;
        if (moved.has(requestIdentity(request))) line.textContent += sw ? " · Limehamishwa" : " · Moved";
        const row = selectable(request, group, line);
        entry.append(row);
        addMove(row, request, group);
      }
      details.append(entry);
    }
    list.append(details);
    if (details.open) requestAnimationFrame(() => summary.focus());
  }
};

const setupPlansPage = async () => {
  const form = document.querySelector("[data-plan-form]");
  const list = document.querySelector("[data-plans-list]");
  if (!form || !list) return;
  const status = form.querySelector("[data-plan-status]");
  const endpoint = `${getBasePath()}api/saas-plans.php`;
  const prices = document.querySelector("[data-module-prices]");
  const feedback = prices.querySelector("[data-module-status]");
  const save = prices.querySelector("button");
  let token;
  const message = (text, failed) => {
    feedback.hidden = false;
    feedback.textContent = text;
    feedback.classList.toggle("error", failed);
  };
  prices.addEventListener("submit", async event => {
    event.preventDefault();
    save.disabled = true;
    try {
      const body = new FormData(prices);
      body.set("action", "save_module_prices");
      body.set("token", token);
      const result = await fetch(endpoint, {method: "POST", body});
      const data = await result.json();
      message(data.message, !result.ok || !data.ok);
    } catch {
      message("Unable to save prices. Check your connection.", true);
    } finally {
      save.disabled = false;
    }
  });

  const load = async () => {
    const response = await fetch(endpoint);
    if (response.status === 401) {
      window.location.href = `${getBasePath()}saas/login`;
      return;
    }
    const payload = await response.json();
    if (!response.ok || !payload.ok) return message(payload.message || "Unable to load prices.", true);
    renderPlans(payload.plans || []);
    token = payload.token;
    let revision = payload.revision;
    const saveGroup = async (action, keys, fields = {}) => {
      const body = new URLSearchParams({ action, ...fields, token, keys: JSON.stringify(keys), revision });
      const result = await fetch(endpoint, {method: "POST", body});
      const data = await result.json();
      if (!result.ok || !data.ok) throw new Error(data.message || "Unable to update the group.");
      revision = data.revision;
      const opened = data.destination ?? data.request_rules.find(rule => rule.keys.includes(keys[0]))?.keys[0] ?? keys[0];
      renderModuleRequests(payload.requests, data.request_rules, data.moves, saveGroup, opened, data.undo, action === "undo_bulk_move");
    };
    renderModuleRequests(payload.requests || [], payload.request_rules || [], payload.moves || [], saveGroup, undefined, payload.undo);
    for (const [key, mod] of Object.entries(payload.modules)) {
      const label = document.createElement("label");
      const name = document.createElement("span");
      name.textContent = mod.label + " (TZS)";
      const input = document.createElement("input");
      Object.assign(input, {type:"number", min:"0", step:"0.01", required:true,
        name:"prices[" + key + "]", value:mod.monthly_price});
      label.append(name, input);
      feedback.before(label);
    }
    save.disabled = false;
  };

  await load().catch(() => message("Unable to load plans. Refresh to retry.", true));

  document.querySelector("[data-new-plan]")?.addEventListener("click", () => {
    form.reset();
    form.plan_id.value = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const response = await fetch(endpoint, { method: "POST", body: new FormData(form) });
    const payload = await response.json();
    if (status) {
      status.hidden = false;
      status.classList.toggle("error", !response.ok || !payload.ok);
      status.textContent = payload.message || (response.ok ? "Saved." : "Unable to save.");
    }
    if (response.ok && payload.ok) {
      form.reset();
      form.plan_id.value = "";
      renderPlans(payload.plans || []);
    }
  });

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-plan-delete]");
    if (!button) return;
    if (!window.confirm("Delete this plan? Used plans cannot be deleted.")) return;
    const body = new FormData();
    body.set("action", "delete");
    body.set("plan_id", button.dataset.planDelete);
    const response = await fetch(endpoint, { method: "POST", body });
    const payload = await response.json();
    if (status) {
      status.hidden = false;
      status.classList.toggle("error", !response.ok || !payload.ok);
      status.textContent = payload.message || (response.ok ? "Deleted." : "Unable to delete.");
    }
    if (response.ok && payload.ok) renderPlans(payload.plans || []);
  });
};

const setupSaasBillingPage = async () => {
  const root = document.querySelector("[data-saas-billing-page]");
  if (!root) return;

  const month = new URLSearchParams(location.search).get("month");
  const endpoint = `${getBasePath()}api/saas-billing.php` + (month ? "?month=" + encodeURIComponent(month) : "");
  const status = root.querySelector("[data-saas-billing-status]");
  const accountsList = root.querySelector("[data-billing-accounts-list]");
  const vendorSearch = root.querySelector("[data-vendor-search]");
  const filterVendors = () => {
    if (!vendorSearch) return;
    const query = vendorSearch.value.trim().toLowerCase();
    let matches = 0;
    for (const row of accountsList.children) {
      row.hidden = !row.dataset.search.includes(query);
      if (!row.hidden) matches++;
    }
    root.querySelector("[data-no-vendors]").hidden = matches > 0;
  };
  vendorSearch?.addEventListener("input", filterVendors);
  const invoicesList = root.querySelector("[data-billing-invoices-list]");
  const transactionsList = root.querySelector("[data-lipa-transactions-list]");
  const devicesList = root.querySelector("[data-lipa-devices-list]");
  const tokenBox = root.querySelector("[data-lipa-device-token]");

  const setStatus = (message, isError = false) => {
    if (!status) return;
    status.hidden = false;
    status.classList.toggle("error", isError);
    status.textContent = message;
  };

  const postAction = async (body) => {
    const response = await fetch(endpoint, { method: "POST", body });
    const payload = await response.json();
    if (!response.ok || !payload.ok) {
      setStatus(payload.message || "Unable to save.", true);
      return null;
    }
    setStatus(payload.message || "Saved.");
    render(payload);
    return payload;
  };

  const lipaRows = root.querySelector("[data-lipa-number-rows]");
  let lipaRowId = 0;
  const addLipaNumber = (item = {}) => {
    const key = lipaRowId++;
    const row = document.createElement("fieldset");
    row.innerHTML = `
      <label><span>Network</span><input name="numbers[${key}][network]" placeholder="M-Pesa"></label>
      <label><span>Lipa Namba</span><input name="numbers[${key}][number]" inputmode="numeric" placeholder="123456"></label>
      <label><span>Name</span><input name="numbers[${key}][name]" placeholder="Zipoo"></label>
      <label><span>Lipa image</span><input type="file" name="qr[${key}]" accept="image/png,image/jpeg,image/webp"></label>
      <img alt="Lipa image preview" style="max-width:160px;max-height:200px;object-fit:contain" hidden>
      <input type="hidden" name="numbers[${key}][qr_url]">
      <input type="hidden" name="numbers[${key}][remove]">
      <div class="admin-row-actions">
        <button type="button" data-remove-lipa-image hidden>Remove image</button>
        <button type="button" data-remove-lipa-number>Remove number</button>
      </div>`;
    for (const field of ["network", "number", "name", "qr_url"]) row.querySelector(`[name="numbers[${key}][${field}]"]`).value = item[field] || "";
    const image = row.querySelector("img");
    const file = row.querySelector("[type=file]");
    const removeImage = row.querySelector("[data-remove-lipa-image]");
    const removed = row.querySelector(`[name="numbers[${key}][remove]"]`);
    const show = (src) => {
      image.hidden = removeImage.hidden = !src;
      if (src) image.src = src;
    };
    show(item.qr_url);
    file.addEventListener("change", () => {
      const chosen = file.files[0];
      if (chosen && chosen.size > 2 * 1024 * 1024) {
        file.value = "";
        setStatus("Each Lipa image must be 2 MB or smaller.", true);
        return;
      }
      removed.value = "";
      show(chosen ? URL.createObjectURL(chosen) : row.querySelector(`[name="numbers[${key}][qr_url]"]`).value);
    });
    removeImage.addEventListener("click", () => {
      file.value = "";
      removed.value = "1";
      show("");
    });
    row.querySelector("[data-remove-lipa-number]").addEventListener("click", () => row.remove());
    lipaRows.append(row);
  };
  const renderLipaNumbers = (saved) => {
    if (!lipaRows) return;
    let numbers = [];
    try {
      numbers = JSON.parse(saved || "[]") || [];
    } catch {
      // Older settings were stored as "network | number | name" lines.
      numbers = String(saved).split(/\r?\n/).filter(Boolean).map((line) => {
        const [network, number, name, qr_url] = line.split("|").map((part) => part.trim());
        return { network, number, name, qr_url };
      });
    }
    lipaRows.replaceChildren();
    (numbers.length ? numbers : [{}]).forEach(addLipaNumber);
  };
  root.querySelector("[data-add-lipa-number]")?.addEventListener("click", () => addLipaNumber());

  const bundleRows = root.querySelector("[data-sms-bundle-rows]");
  const addSmsBundle = (bundle = {}) => {
    const row = document.createElement("fieldset");
    row.innerHTML = `
      <label><span>Bundle name</span><input data-field="name" maxlength="120" placeholder="Starter SMS" required></label>
      <label><span>Number of SMS</span><input data-field="sms_count" type="number" min="1" step="1" placeholder="500" required></label>
      <label><span>Price (TZS)</span><input data-field="price" type="number" min="1" step="any" placeholder="15000" required></label>
      <div class="admin-row-actions"><button type="button">Remove bundle</button></div>`;
    row.querySelector('[data-field="name"]').value = bundle.name || "";
    row.querySelector('[data-field="sms_count"]').value = bundle.sms_count || "";
    row.querySelector('[data-field="price"]').value = bundle.price ? Number(bundle.price) : "";
    row.querySelector("button").addEventListener("click", () => row.remove());
    bundleRows.append(row);
  };
  root.querySelector("[data-add-sms-bundle]")?.addEventListener("click", () => addSmsBundle());

  const priceDialog = root.querySelector("[data-vendor-price-dialog]");
  const openVendorModules = (account, payload, name, kind) => {
    const editingAccess = kind === "access";
    const settings = editingAccess ? account.module_access : account.module_prices;
    const fallback = editingAccess ? "inherit" : "";
    const form = priceDialog.querySelector("form");
    const fields = form.querySelector("[data-price-fields]");
    const error = form.querySelector("[data-price-error]");
    const submit = form.querySelector("[type=submit]");
    const cancel = form.querySelector("[data-close-prices]");
    const reset = form.querySelector("[data-clear-prices]");
    form.querySelector("[data-module-heading]").textContent = editingAccess ? "Module access" : "Monthly module prices · TZS";
    form.querySelector("[data-access-help]").hidden = !editingAccess;
    form.querySelector("[data-access-impact]").hidden = !editingAccess;
    form.querySelector("[data-pricing-help]").hidden = editingAccess;
    form.querySelector("[data-pricing-impact]").hidden = editingAccess;
    submit.textContent = editingAccess ? "Save access" : "Save prices";
    reset.textContent = editingAccess ? "Let the owner decide for all modules" : "Use platform prices for all modules";
    form.querySelector("h2").textContent = name;
    form.querySelector("[data-price-owner]").textContent = [account.owner_name, account.owner_phone, `Account #${account.id}`].filter(Boolean).join(" · ");
    error.hidden = true;
    fields.replaceChildren(...Object.entries(payload.modules).map(([key, module]) => {
      const label = document.createElement("label");
      label.innerHTML = "<span><strong></strong><small></small></span>";
      label.querySelector("strong").textContent = module.label;
      const note = label.querySelector("small");
      if (editingAccess) {
        const select = document.createElement("select");
        select.name = `access[${key}]`;
        select.append(new Option("Owner decides", "inherit"), new Option("Enabled", "enabled"), new Option("Disabled", "disabled"));
        select.value = settings[key] ?? fallback;
        const rate = account.module_prices[key] ?? module.monthly_price;
        const update = () => {
          const total = Number(account.business_count);
          const active = select.value === "enabled" ? total : select.value === "disabled" ? 0 : account.owner_module_counts[key] || 0;
          note.textContent = `${active} of ${total} active · TZS ${money(rate)} each/month`;
        };
        select.onchange = update;
        update();
        label.append(select);
      } else {
        note.textContent = `Platform · TZS ${money(module.monthly_price)}`;
        const input = document.createElement("input");
        input.inputMode = "decimal";
        input.placeholder = "Use platform price";
        input.name = `prices[${key}]`;
        input.pattern = "[0-9]{1,12}([.][0-9]{1,2})?";
        input.title = "Enter a non-negative price with up to two decimal places, or leave blank.";
        input.value = settings[key] ?? fallback;
        label.append(input);
      }
      return label;
    }));
    cancel.onclick = () => priceDialog.close();
    reset.onclick = () => fields.querySelectorAll("input, select").forEach(control => {
      control.value = fallback;
      control.dispatchEvent(new Event("change"));
    });
    priceDialog.oncancel = event => { if (submit.disabled) event.preventDefault(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      const body = new FormData(form);
      body.set("action", editingAccess ? "save_vendor_module_access" : "save_vendor_module_prices");
      body.set("account_id", account.id);
      body.set("token", payload.enforcement_token);
      for (const key of Object.keys(payload.modules)) {
        body.set(`previous[${key}]`, settings[key] ?? fallback);
      }
      error.hidden = true;
      for (const control of form.elements) control.disabled = true;
      try {
        if (await postAction(body)) {
          priceDialog.close();
          accountsList.querySelector(`[data-vendor-${kind}="${account.id}"]`)?.focus({ preventScroll: true });
        } else {
          error.textContent = status.textContent;
          error.hidden = false;
        }
      } catch {
        error.textContent = "Refresh Billing to check whether the module settings were saved.";
        error.hidden = false;
      } finally {
        for (const control of form.elements) control.disabled = false;
      }
    };
    priceDialog.showModal();
  };

  const renderCollections = ({collections: report, accounts, modules}) => {
    const panel = root.querySelector("[data-collections]");
    if (!panel || !report) return;
    panel.hidden = false;
    const picker = panel.querySelector("[name=month]");
    picker.value = report.month;
    picker.max = report.current;
    const current = report.month === report.current;
    const format = cents => money((cents || 0) / 100);
    panel.querySelector("[data-expected]").textContent = format(report.total.expected);
    panel.querySelector("[data-collected]").textContent = format(report.total.collected);
    panel.querySelector("[data-outstanding]").textContent = format((report.total.open || 0) + (report.total.prior || 0));
    panel.querySelector("[data-forecast-note]").textContent = current
      ? "Expected uses the current monthly forecast. Invoiced includes subscription invoices due this month."
      : "Historical forecasts are unavailable. Expected uses invoices due in the selected month.";
    const labels = {base:"Base plans", business_fee:"Extra businesses", user_fee:"Extra users", unallocated:"Unallocated", excess:"Excess payments"};
    const sourceName = key => labels[key] || modules[key.slice(7)]?.label || key.slice(7);
    const columns = {expected:"Expected", ...(current ? {invoiced:"Invoiced"} : {}), collected:"Collected", open:"Still due", prior:"Earlier debt"};
    const table = (target, title) => {
      const grid = document.createElement("table");
      grid.setAttribute("aria-label", "Collections by " + title);
      const head = grid.createTHead().insertRow();
      for (const name of [title, ...Object.values(columns)]) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = name;
        head.append(cell);
      }
      panel.querySelector(target).replaceChildren(grid);
      return grid;
    };
    const line = (body, name, amounts) => {
      const row = body.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = name;
      row.append(heading);
      for (const key of Object.keys(columns)) row.insertCell().textContent = format(amounts[key]);
      return row;
    };
    const grid = table("[data-source-totals]", "Source");
    const sources = grid.createTBody();
    for (const [key, values] of Object.entries(report.sources)) line(sources, sourceName(key), values);
    line(grid.createTFoot(), "Total", report.total);
    const vendors = table("[data-vendor-totals]", "Vendor");
    const lookup = new Map(accounts.map(account => [String(account.id), account]));
    const search = panel.querySelector("input[type=search]");
    const groups = [];
    for (const [id, vendor] of Object.entries(report.vendors)) {
      const account = lookup.get(id);
      const name = [account?.account_name || account?.owner_name || "Account", "#" + id].join(" ");
      const body = vendors.createTBody();
      const row = line(body, name, vendor.total);
      groups.push([body, [name, account?.owner_name, account?.owner_phone].join(" ").toLowerCase()]);
      if (!Object.keys(vendor.sources).length) continue;
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.textContent = "+ " + name;
      toggle.setAttribute("aria-expanded", "false");
      row.cells[0].replaceChildren(toggle);
      toggle.onclick = () => {
        const show = toggle.getAttribute("aria-expanded") === "false";
        toggle.setAttribute("aria-expanded", String(show));
        toggle.textContent = (show ? "− " : "+ ") + name;
        if (body.rows.length === 1) {
          for (const [key, values] of Object.entries(vendor.sources)) line(body, sourceName(key), values).className = "charge-line";
        }
        for (const item of body.querySelectorAll(".charge-line")) item.hidden = !show;
      };
    }
    search.oninput = () => {
      for (const [body, text] of groups) body.hidden = !text.includes(search.value.trim().toLowerCase());
    };
    search.oninput();
  };

  const render = (payload) => {
    renderCollections(payload);
    const accounts = payload.accounts || [];
    const invoices = payload.invoices || [];
    const enforced = payload.enforcement_enabled === true;
    const toggle = root.querySelector("[data-enforcement-toggle]");
    if (toggle && payload.enforcement_token) {
      root.querySelector("[data-enforcement-state]").textContent = enforced ? "· On" : "· Paused";
      const overrides = accounts.filter(account => account.billing_mode && account.billing_mode !== "inherit").length;
      root.querySelector("[data-enforcement-description]").textContent = (enforced
        ? "By default, due accounts are invoiced automatically. Access stops after seven unpaid grace days."
        : "By default, automatic invoices and payment suspensions are paused.")
        + (overrides ? ` ${overrides} ${overrides === 1 ? "account has an override" : "accounts have overrides"}.` : "");
      toggle.disabled = false;
      toggle.textContent = enforced ? "Pause billing" : "Enable billing";
      toggle.onclick = async () => {
        const question = enforced
          ? "Pause billing for vendors following the platform setting? Existing invoices and due dates will stay unchanged."
          : "Enable billing for vendors following the platform setting? Accounts past the seven-day grace period may lose access immediately.";
        if (!window.confirm(question)) return;
        const body = new FormData();
        body.set("action", "set_billing_enforcement");
        body.set("enabled", enforced ? "0" : "1");
        body.set("token", payload.enforcement_token);
        toggle.disabled = true;
        try {
          await postAction(body);
        } catch {
          setStatus("Refresh Billing to verify whether the setting changed.", true);
        } finally {
          toggle.disabled = false;
        }
      };
    }
    const review = root.querySelector("[data-sms-review]");
    if (review) {
      const pending = payload.sms_review || [];
      review.hidden = !pending.length;
      review.querySelector("[data-sms-review-list]").replaceChildren(...pending.map(job=>{
        const row = document.createElement("article");
        row.className = "admin-data-row";
        const info = document.createElement("div");
        const stage = {0:"Received",2:"Ready",3:"Collected"}[job.milestone];
        info.textContent = [job.business_name, "Order #" + job.order_id, stage, job.recipient, job.updated_at, job.provider_id].filter(Boolean).join(" · ");
        const actions = document.createElement("div");
        actions.className = "admin-row-actions";
        for (const [decision,label] of [["accepted","Confirm accepted"],["rejected","Refund 1 credit"]]) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = label;
          button.onclick = async () => {
            if (!window.confirm(label + " for order #" + job.order_id + " after checking MegaSMS?")) return;
            const body = new FormData();
            for (const [key,value] of Object.entries({action:"review_laundry_sms",decision,sms_id:job.id,
                attempts:job.attempts,token:payload.sms_review_token})) body.set(key,value);
            button.disabled = true;
            try { await postAction(body); } catch { setStatus("Refresh to check the SMS review result.",true); }
            finally { button.disabled = false; }
          };
          actions.append(button);
        }
        row.append(info,actions);
        return row;
      }));
    }
    const transactions = payload.lipa_transactions || [];
    const devices = payload.lipa_devices || [];
    const settings = payload.lipa_settings || {};

    const revenue = root.querySelector("[data-monthly-revenue]");
    if (revenue && payload.monthly_revenue) {
      const {all, expected, unavailable} = payload.monthly_revenue;
      const line = (label, full, forecast) => {
        const row = document.createElement("tr");
        const heading = document.createElement("th");
        heading.scope = "row";
        heading.textContent = label;
        row.append(heading);
        row.insertCell().textContent = money(full);
        row.insertCell().textContent = money(forecast);
        return row;
      };
      revenue.querySelector("tbody").replaceChildren(
        ...Object.entries(payload.modules).map(([key, mod]) => line(mod.label, all.modules[key], expected.modules[key])),
        line("Base plans", all.base, expected.base),
        line("Extra businesses", all.business_fee, expected.business_fee),
        line("Extra users", all.user_fee, expected.user_fee)
      );
      revenue.querySelector("tfoot").replaceChildren(line("Monthly total", all.total, expected.total));
      revenue.querySelector("[data-revenue-counts]").textContent =
        `${all.vendors} vendors with estimates · ${expected.vendors} included in expected revenue` +
        (unavailable ? ` · ${unavailable} missing estimates` : "");
      revenue.hidden = false;
    }
    root.querySelector("[data-billing-metric='accounts']").textContent = accounts.length;
    root.querySelector("[data-billing-metric='open_invoices']").textContent = invoices.filter((invoice) => ["pending_payment", "pending_review"].includes(invoice.status)).length;
    root.querySelector("[data-billing-metric='pending_lipa']").textContent = transactions.filter((item) => item.status === "pending").length;
    root.querySelector("[data-billing-metric='sms_balance']").textContent = money(accounts.reduce((total, item) => total + Number(item.sms_balance || 0), 0));

    accountsList.replaceChildren(...accounts.map((account) => {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      row.dataset.search = [account.id, account.account_name, account.owner_name, account.owner_phone].join(" ").toLowerCase();
      row.innerHTML = `
        <div><strong></strong><span></span><b></b></div>
        <div><strong></strong><span></span></div>
        <label>
          <span></span>
          <select data-vendor-billing>
            <option value="inherit">Follow platform</option>
            <option value="enabled">Always on</option>
            <option value="disabled">Always off</option>
          </select>
        </label>
        <div class="admin-row-actions">
          <button type="button" data-vendor-access="${account.id}" hidden>Module access</button>
          <button type="button" data-vendor-prices="${account.id}" hidden>Module prices</button>
          <button type="button" data-create-invoice="${account.id}">Invoice</button>
          <button type="button" data-adjust-sms="${account.id}">Add SMS</button>
        </div>
      `;
      const blocks = row.querySelectorAll("div");
      blocks[0].querySelector("strong").textContent = account.account_name || `Account #${account.id}`;
      blocks[0].querySelector("span").textContent = `${account.business_count || 0} businesses · ${account.plan_name || "No plan"}`;
      blocks[1].querySelector("strong").textContent = textOrDash(account.owner_name);
      blocks[1].querySelector("span").textContent = `${textOrDash(account.owner_phone)} · SMS ${money(account.sms_balance)}`;
      const enabled = account.billing_enabled === true;
      const pausedHold = !enabled && (Number(account.billing_hold) || account.subscription_status === "grace");
      const state = account.administrative_hold ? "Admin hold" : pausedHold ? "Billing paused" : account.subscription_status || "No subscription";
      row.querySelector("b").textContent = `${account.open_invoices || 0} open · ${state}`;
      if (enabled && !account.administrative_hold && account.subscription_status === "grace") blocks[0].querySelector("span").textContent += " | Pay by " + account.grace_until;
      if (account.next_due_date) blocks[0].querySelector("span").textContent += " | Due " + account.next_due_date;
      const quote = account.monthly_quote;
      if (quote) {
        const details = document.createElement("details");
        details.className = "vendor-monthly-bill";
        const summary = document.createElement("summary");
        summary.textContent = `Monthly estimate · TZS ${money(quote.total)} · View breakdown`;
        details.append(summary);
        const line = (label, amount, bold = false) => {
          const item = document.createElement("p");
          const value = document.createElement("strong");
          item.textContent = label;
          value.textContent = "TZS " + money(amount);
          if (bold) item.className = "bill-subtotal";
          item.append(value);
          details.append(item);
        };
        line(quote.plan + " plan", quote.base);
        for (const module of quote.modules) {
          const custom = account.module_prices?.[module.key] != null ? " (custom)" : "";
          line(`${module.business} · ${module.label}${custom}`, module.price);
        }
        line(quote.modules.length ? "Enabled modules subtotal" : "No enabled modules", quote.module_total, true);
        line(`Extra businesses (${quote.extra_businesses})`, quote.business_fee);
        line(`Extra users (${quote.extra_users})`, quote.user_fee);
        line("Monthly total", quote.total, true);
        const note = document.createElement("small");
        note.textContent = (account.administrative_hold ? "Administrative hold. " : enabled ? "" : "Automatic billing paused. ")
          + "Based on current rates and usage. Open invoices keep their original amounts.";
        details.append(note);
        row.append(details);
      } else {
        const unavailable = document.createElement("small");
        unavailable.className = "vendor-monthly-bill";
        unavailable.textContent = account.quote_error || "Monthly estimate unavailable. Check the plan and linked businesses.";
        row.append(unavailable);
      }
      const name = blocks[0].querySelector("strong").textContent;
      if (priceDialog && payload.modules && account.module_prices && payload.enforcement_token) {
        const prices = row.querySelector("[data-vendor-prices]");
        const count = Object.keys(account.module_prices).length;
        prices.hidden = false;
        prices.setAttribute("aria-label", `Module prices for ${name}`);
        if (count) prices.textContent = `Module prices · ${count} custom`;
        prices.onclick = () => openVendorModules(account, payload, name, "prices");
        if (account.module_access) {
          const access = row.querySelector("[data-vendor-access]");
          const managed = Object.keys(account.module_access).length;
          access.hidden = false;
          access.setAttribute("aria-label", `Module access for ${name}`);
          if (managed) access.textContent = `Module access · ${managed} managed`;
          access.onclick = () => openVendorModules(account, payload, name, "access");
        }
      }
      const select = row.querySelector("[data-vendor-billing]");
      select.setAttribute("aria-label", `Automatic billing for ${name}`);
      select.value = account.billing_mode || "inherit";
      select.disabled = !account.billing_mode || !payload.enforcement_token;
      row.querySelector("label span").textContent = enabled ? "Billing on" : "Billing off";
      select.onchange = async () => {
        const mode = select.value;
        const willEnable = mode === "enabled" || (mode === "inherit" && enforced);
        const impact = willEnable
          ? "Billing will be on. If payment is over seven days late, access may stop immediately."
          : "Automatic invoices and payment suspensions will pause. Existing invoices and due dates will stay unchanged.";
        const question = `Set billing to “${select.selectedOptions[0].text}” for ${name} (#${account.id})?\n\n${impact} This applies to all linked businesses.`;
        if (!window.confirm(question)) {
          select.value = account.billing_mode;
          return;
        }
        const body = new FormData();
        body.set("action", "set_vendor_billing");
        body.set("account_id", account.id);
        body.set("mode", mode);
        body.set("token", payload.enforcement_token);
        select.disabled = true;
        try {
          if (!await postAction(body)) {
            select.value = account.billing_mode;
            status?.scrollIntoView({ block: "nearest" });
          }
        } catch {
          select.value = account.billing_mode;
          setStatus("Refresh Billing to check the vendor setting.", true);
          status?.scrollIntoView({ block: "nearest" });
        } finally {
          select.disabled = false;
        }
      };
      row.querySelector("[data-create-invoice]").disabled = Number(account.open_invoices) > 0;
      return row;
    }));

    filterVendors();
    const ordersList = root.querySelector("[data-sms-orders-list]");
    ordersList?.replaceChildren(...(payload.sms_orders || []).map((order) => {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      row.innerHTML = `
        <div><strong></strong><span></span></div>
        <div><strong></strong><span></span></div>
        <b></b>
        <div class="admin-row-actions"></div>
      `;
      row.querySelector("strong").textContent = order.order_number;
      row.querySelector("span").textContent = `${order.owner_name || order.account_name || "Account"} · ${order.sms_count} SMS`;
      row.querySelectorAll("strong")[1].textContent = `TZS ${money(order.amount)}`;
      row.querySelectorAll("span")[1].textContent = order.payment_reference || "No reference yet";
      row.querySelector("b").textContent = order.status;
      if (["pending_review", "pending_payment"].includes(order.status)) {
        for (const [label, key] of [["Confirm", "confirmSmsOrder"], ["Cancel", "cancelSmsOrder"]]) {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset[key] = order.id;
          button.textContent = label;
          row.querySelector(".admin-row-actions").appendChild(button);
        }
      }
      return row;
    }));
    const bundlesForm = root.querySelector("[data-sms-bundles-form]");
    if (bundlesForm) {
      bundleRows.replaceChildren();
      (payload.sms_bundles?.length ? payload.sms_bundles : [{}]).forEach(addSmsBundle);
    }
    invoicesList.replaceChildren(...invoices.map((invoice) => {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      row.innerHTML = `
        <div><strong></strong><span></span></div>
        <div><strong></strong><span></span></div>
        <b></b>
        <div class="admin-row-actions"></div>
      `;
      row.querySelector("strong").textContent = invoice.invoice_number || `Invoice #${invoice.id}`;
      row.querySelector("span").textContent = `${invoice.owner_name || invoice.account_name || "Account"} · ${invoice.due_date || ""}`;
      row.querySelectorAll("strong")[1].textContent = `TZS ${money(invoice.amount)}`;
      row.querySelectorAll("span")[1].textContent = invoice.payment_reference || "No reference yet";
      let quote;
      try { quote = JSON.parse(invoice.price_snapshot || "null"); } catch { quote = null; }
      if (Array.isArray(quote?.modules) && quote.modules.every(item => item && typeof item === "object")) {
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = "Charges";
        details.append(summary);
        for (const [label, amount] of [[quote.plan, quote.base], ...quote.modules.map(m => [m.business + " / " + m.label, m.price]),
          ["Extra businesses", quote.business_fee], ["Extra users", quote.user_fee]]) {
          const line = document.createElement("p");
          line.textContent = label + " | TZS " + money(amount);
          details.append(line);
        }
        row.firstElementChild.append(details);
      }
      row.querySelector("b").textContent = invoice.status || "pending";
      if (["pending_review","pending_payment"].includes(invoice.status)) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.confirmInvoice = invoice.id;
        button.textContent = "Confirm";
        row.querySelector(".admin-row-actions").appendChild(button);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.dataset.deleteInvoice = invoice.id;
        deleteButton.textContent = "Cancel";
        row.querySelector(".admin-row-actions").appendChild(deleteButton);
      }
      return row;
    }));

    transactionsList.replaceChildren(...transactions.map((item) => {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      row.innerHTML = `
        <div><strong></strong><span></span></div>
        <div><strong></strong><span></span></div>
        <b></b>
        <div class="admin-row-actions"></div>
      `;
      row.querySelector("strong").textContent = item.reference || `Transaction #${item.id}`;
      row.querySelector("span").textContent = `${item.sender || ""} · ${item.received_at || ""}`;
      row.querySelectorAll("strong")[1].textContent = `TZS ${money(item.amount)}`;
      row.querySelectorAll("span")[1].textContent = item.body || item.note || "";
      row.querySelector("b").textContent = item.status || "pending";
      if (!["matched", "ignored"].includes(item.status)) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.ignoreLipaTransaction = item.id;
        button.textContent = "Ignore";
        row.querySelector(".admin-row-actions").appendChild(button);
      }
      return row;
    }));

    devicesList.replaceChildren(...devices.map((device) => {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      row.innerHTML = `
        <div><strong></strong><span></span></div>
        <div><strong></strong><span></span></div>
        <b></b>
        <div class="admin-row-actions"></div>
      `;
      row.querySelector("strong").textContent = device.device_name || "Lipa SMS device";
      row.querySelector("span").textContent = device.device_uuid || "";
      row.querySelectorAll("strong")[1].textContent = device.last_seen_at ? `Last seen ${device.last_seen_at}` : "Not seen yet";
      row.querySelectorAll("span")[1].textContent = device.created_at || "";
      row.querySelector("b").textContent = device.status || "active";
      if (device.status !== "revoked") {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.revokeLipaDevice = device.id;
        button.textContent = "Revoke";
        row.querySelector(".admin-row-actions").appendChild(button);
      }
      return row;
    }));

    const form = root.querySelector("[data-lipa-settings-form]");
    if (form) {
      form.enabled.checked = settings.lipa_payment_enabled === "1";
      form.auto_approve.checked = settings.lipa_auto_approve === "1";
      form.auto_approve_max.value = settings.lipa_auto_approve_max || "0";
      form.allowed_senders.value = settings.lipa_allowed_senders || "";
      renderLipaNumbers(settings.lipa_numbers);
    }
  };

  const response = await fetch(endpoint);
  if (response.status === 401) {
    window.location.href = `${getBasePath()}saas/login`;
    return;
  }
  const payload = await response.json();
  if (response.ok && payload.ok) render(payload);
  else setStatus(payload.message || "Unable to load billing settings.", true);

  root.addEventListener("click", async (event) => {
    const invoice = event.target.closest("[data-create-invoice]");
    const confirm = event.target.closest("[data-confirm-invoice]");
    const adjust = event.target.closest("[data-adjust-sms]");
    const deleteInvoice = event.target.closest("[data-delete-invoice]");
    const revoke = event.target.closest("[data-revoke-lipa-device]");
    const ignore = event.target.closest("[data-ignore-lipa-transaction]");
    const body = new FormData();
    const smsConfirm = event.target.closest("[data-confirm-sms-order]");
    const smsCancel = event.target.closest("[data-cancel-sms-order]");

    if (smsConfirm || smsCancel) {
      if (!window.confirm(smsConfirm ? "Confirm the payment arrived and add the SMS?" : "Cancel this SMS order?")) return;
      body.set("action", smsConfirm ? "confirm_sms_order" : "cancel_sms_order");
      body.set("order_id", smsConfirm ? smsConfirm.dataset.confirmSmsOrder : smsCancel.dataset.cancelSmsOrder);
      await postAction(body);
      return;
    }
    if (invoice) {
      body.set("action", "create_invoice");
      body.set("account_id", invoice.dataset.createInvoice);
      await postAction(body);
      return;
    }
    if (confirm) {
      body.set("action", "confirm_invoice");
      body.set("invoice_id", confirm.dataset.confirmInvoice);
      await postAction(body);
      return;
    }
    if (deleteInvoice) {
      if (!window.confirm("Cancel this open invoice? It will remain in the billing history.")) return;
      body.set("action", "delete_invoice");
      body.set("invoice_id", deleteInvoice.dataset.deleteInvoice);
      await postAction(body);
      return;
    }
    if (adjust) {
      const count = window.prompt("SMS count to add or subtract", "100");
      if (!count) return;
      const reference = window.prompt("Reference", "SaaS SMS allocation") || "SaaS SMS allocation";
      body.set("action", "adjust_sms");
      body.set("account_id", adjust.dataset.adjustSms);
      body.set("sms_count", count);
      body.set("reference", reference);
      await postAction(body);
      return;
    }
    if (revoke) {
      body.set("action", "revoke_lipa_device");
      body.set("device_id", revoke.dataset.revokeLipaDevice);
      await postAction(body);
      return;
    }
    if (ignore) {
      body.set("action", "ignore_lipa_transaction");
      body.set("transaction_id", ignore.dataset.ignoreLipaTransaction);
      await postAction(body);
    }
  });

  root.querySelector("[data-sms-bundles-form]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    // The API reads one "name | count | price" line per bundle, so a "|" cannot be part of a name.
    body.set("bundles", [...bundleRows.querySelectorAll("fieldset")].map((row) => ["name", "sms_count", "price"]
      .map((field) => row.querySelector(`[data-field="${field}"]`).value.replace(/\|/g, "/").trim()).join(" | ")).join("\n"));
    body.set("action", "save_sms_bundles");
    await postAction(body);
  });

  root.querySelector("[data-lipa-settings-form]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    body.set("action", "save_lipa_settings");
    await postAction(body);
  });

  root.querySelector("[data-lipa-device-form]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    body.set("action", "create_lipa_device");
    const payload = await postAction(body);
    if (payload?.device_token && tokenBox) {
      tokenBox.hidden = false;
      tokenBox.textContent = `Bearer token: ${payload.device_token}`;
    }
    event.currentTarget.reset();
  });
};

const setupSaasLogout = () => {
  document.querySelector("[data-saas-logout]")?.addEventListener("click", async () => {
    await fetch(`${getBasePath()}api/saas-logout.php`, { method: "POST" });
    window.location.href = `${getBasePath()}saas/login`;
  });
};

const setupAdminMenu = () => {
  document.querySelectorAll("[data-admin-menu]").forEach((menu) => {
    const toggle = menu.querySelector("[data-admin-menu-toggle]");
    const panel = menu.querySelector("[data-admin-menu-panel]");
    if (!toggle || !panel) {
      return;
    }

    const close = () => {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) {
        close();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        close();
      }
    });
  });
};

const setupNotifications = () => {
  document.querySelectorAll("[data-notifications]").forEach((box) => {
    const toggle = box.querySelector("[data-notifications-toggle]");
    const panel = box.querySelector("[data-notifications-panel]");
    if (!toggle || !panel) {
      return;
    }

    const close = () => {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    document.addEventListener("click", (event) => {
      if (!box.contains(event.target)) {
        close();
      }
    });
  });
};

const setupSidebarToggle = () => {
  const layout = document.querySelector(".saas-admin-layout");
  const toggle = document.querySelector("[data-sidebar-toggle]");
  if (!layout || !toggle) {
    return;
  }

  const applyCollapsed = (collapsed) => {
    layout.classList.toggle("sidebar-collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
    localStorage.setItem("zipoo.saas.sidebarCollapsed", collapsed ? "1" : "0");
  };

  applyCollapsed(localStorage.getItem("zipoo.saas.sidebarCollapsed") === "1");
  toggle.addEventListener("click", () => {
    applyCollapsed(!layout.classList.contains("sidebar-collapsed"));
  });
};

const switchTabs = (container, target, targetAttr, panelAttr) => {
  container.querySelectorAll(`[${targetAttr}]`).forEach((button) => {
    button.classList.toggle("active", button.getAttribute(targetAttr) === target);
  });
  container.querySelectorAll(`[${panelAttr}]`).forEach((panel) => {
    const isActive = panel.getAttribute(panelAttr) === target;
    panel.hidden = !isActive;
    panel.classList.toggle("active", isActive);
  });
};

const setupSettingsTabs = () => {
  document.querySelectorAll("[data-settings-tabs]").forEach((settings) => {
    settings.querySelectorAll("[data-tab-target]").forEach((button) => {
      button.addEventListener("click", () => {
        switchTabs(settings, button.dataset.tabTarget, "data-tab-target", "data-tab-panel");
      });
    });

    settings.querySelectorAll("[data-subtab-target]").forEach((button) => {
      button.addEventListener("click", () => {
        const panel = button.closest("[data-tab-panel]");
        if (panel) {
          switchTabs(panel, button.dataset.subtabTarget, "data-subtab-target", "data-subtab-panel");
        }
      });
    });
  });
};

const setupDefinitionLists = async () => {
  const regionList = document.querySelector("[data-region-definition-list]");
  const districtList = document.querySelector("[data-district-definition-list]");
  if (!regionList || !districtList) {
    return;
  }

  const response = await fetch(`${getBasePath()}api/locations.php`);
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    return;
  }

  const regions = payload.regions || [];
  document.querySelectorAll("[data-definition-region-options]").forEach((select) => {
    const current = select.value;
    select.replaceChildren(...regions.map((region) => {
      const option = document.createElement("option");
      option.value = region.value;
      option.textContent = region.label;
      return option;
    }));
    select.value = current;
  });

  regionList.replaceChildren(...regions.map((region) => {
    const row = document.createElement("article");
    row.className = "definition-row";
    row.innerHTML = `<strong>${region.label}</strong><span>${region.value} · ${region.districts.length} districts</span><button type="button">Edit</button>`;
    row.querySelector("button").addEventListener("click", () => {
      const form = document.querySelector("[data-region-form]");
      form.querySelector("[data-region-mode]").value = "edit";
      form.querySelector("[data-original-region-code]").value = region.value;
      form.region_code.value = region.value;
      form.region_name.value = region.label;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return row;
  }));

  districtList.replaceChildren(...regions.flatMap((region) => region.districts.map((district) => {
    const row = document.createElement("article");
    row.className = "definition-row";
    row.innerHTML = `<strong>${district.label}</strong><span>${district.value} · ${region.label}</span><button type="button">Edit</button>`;
    row.querySelector("button").addEventListener("click", () => {
      const form = document.querySelector("[data-district-form]");
      form.querySelector("[data-district-mode]").value = "edit";
      form.querySelector("[data-original-district-code]").value = district.value;
      form.region_code.value = region.value;
      form.district_code.value = district.value;
      form.district_name.value = district.label;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return row;
  })));
};

const setupDefinitionForms = () => {
  document.querySelector("[data-new-region]")?.addEventListener("click", () => {
    const form = document.querySelector("[data-region-form]");
    form.reset();
    form.querySelector("[data-region-mode]").value = "add";
    form.querySelector("[data-original-region-code]").value = "";
  });

  document.querySelector("[data-new-district]")?.addEventListener("click", () => {
    const form = document.querySelector("[data-district-form]");
    form.reset();
    form.querySelector("[data-district-mode]").value = "add";
    form.querySelector("[data-original-district-code]").value = "";
  });

  document.querySelectorAll("[data-region-form], [data-district-form]").forEach((form) => {
    const status = form.querySelector("[data-definition-status]");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      status.hidden = false;
      status.classList.remove("error");
      status.textContent = "Saving...";

      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const payload = await response.json();
      status.classList.toggle("error", !response.ok || !payload.ok);
      status.textContent = payload.message || (response.ok ? "Saved." : "Unable to save.");
      if (response.ok && payload.ok) {
        form.reset();
        await setupDefinitionLists();
      }
    });
  });
};

const loadSaasSettings = async () => {
  if (!document.querySelector(".saas-admin-layout")) {
    return;
  }

  const response = await fetch(`${getBasePath()}api/saas-settings.php`);
  if (response.status === 401) {
    window.location.href = `${getBasePath()}saas/login`;
    return;
  }

  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    return;
  }

  applyPlatformBrand(payload.settings?.platform || {});

  const fields = document.querySelectorAll("[data-setting]");
  fields.forEach((field) => {
    const [group, key] = field.dataset.setting.split(".");
    const value = payload.settings?.[group]?.[key];
    if (value !== undefined && field.type !== "file") {
      field.value = value;
    }
  });
};

const setupSaasSettingsForms = () => {
  document.querySelectorAll("[data-settings-form], [data-settings-test-form]").forEach((form) => {
    const status = form.querySelector("[data-settings-status]");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (status) {
        status.hidden = false;
        status.classList.remove("error");
        status.textContent = "Saving...";
      }

      const response = await fetch(form.getAttribute("action"), {
        method: "POST",
        body: new FormData(form),
      });
      const payload = await response.json();

      if (status) {
        status.classList.toggle("error", !response.ok || !payload.ok);
        status.textContent = payload.message || (response.ok ? "Settings saved." : "Unable to save settings.");
      }

      if (response.ok && payload.ok) {
        form.querySelectorAll('input[type="file"]').forEach((input) => {
          input.value = "";
        });
        await loadSaasSettings();
      }
    });
  });
};

document.addEventListener("DOMContentLoaded", () => {
  applyAutoTranslations();
  initAutoTranslationObserver();
  setupThemeToggle();
  setupPasswordToggles();
  setupSaasLogin();
  setupSaasPasswordReset();
  setupSaasDashboard();
  setupAdminListPage();
  setupSaasModals();
  setupPlansPage();
  setupSaasBillingPage();
  setupSaasLogout();
  setupAdminMenu();
  setupNotifications();
  setupSidebarToggle();
  setupSettingsTabs();
  setupDefinitionLists();
  setupDefinitionForms();
  loadSaasSettings();
  setupSaasSettingsForms();
});
