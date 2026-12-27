/* Dashboard, customers, support and audit pages of the SaaS admin. */
(() => {
  const page = document.querySelector(".saas-admin-layout[data-page]")?.dataset.page;
  if (!page) return;
  const { h, api, post, toast, date, dateTime, ago, money, label, pill, contactButtons, enter, dialog, summary } = Admin;
  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(window.location.search);
  const empty = (text) => h("p", { class: "empty" }, text);
  const failed = (target, error, retry) => target.replaceChildren(h("div", { class: "empty" }, h("p", {}, error.message),
    h("button", { class: "button", type: "button", onclick: retry }, "Try again")));
  const businessLink = (id, name) => (id ? h("a", { class: "row-link", href: `/saas/business?id=${id}` }, name || `Business #${id}`) : h("span", {}, name || "-"));

  /** A table that turns into stacked cards on small screens. */
  const table = (columns, rows, emptyText) => {
    if (!rows.length) return empty(emptyText);
    return h("div", { class: "table-scroll" }, h("table", { class: "data-table" },
      h("thead", {}, h("tr", {}, columns.map(([title]) => h("th", { scope: "col" }, title)))),
      h("tbody", {}, rows.map((row) => h("tr", {}, columns.map(([title, cell]) => h("td", { "data-label": title }, cell(row))))))));
  };

  const pager = (payload, go) => {
    const pages = Math.max(1, Math.ceil(payload.total / payload.perPage));
    return h("div", { class: "pager" },
      h("span", {}, `${payload.total} ${payload.total === 1 ? "result" : "results"}`),
      pages > 1 ? [
        h("button", { class: "button", type: "button", disabled: payload.page <= 1, onclick: () => go(payload.page - 1) }, "Previous"),
        h("span", {}, `Page ${payload.page} of ${pages}`),
        h("button", { class: "button", type: "button", disabled: payload.page >= pages, onclick: () => go(payload.page + 1) }, "Next"),
      ] : null);
  };

  /** Search box and filters that stay in the address bar, so a view can be shared or reloaded. */
  const filteredList = (endpoint, render) => {
    const form = $("[data-filters]");
    const result = $("[data-result]");
    let current = 0;
    let timer;
    for (const control of form.elements) {
      if (control.name && params.has(control.name)) control.value = params.get(control.name);
    }
    const load = async (pageNumber = 1) => {
      const request = ++current;
      const query = new URLSearchParams([...new FormData(form)].filter(([, value]) => value));
      if (pageNumber > 1) query.set("page", pageNumber);
      history.replaceState(null, "", `${location.pathname}${query.size ? `?${query}` : ""}`);
      try {
        const payload = await api(`${endpoint}?${query}`);
        if (request !== current) return;
        result.replaceChildren(render(payload, () => load(pageNumber)), pager(payload, load));
      } catch (error) {
        if (request === current) failed(result, error, () => load(pageNumber));
      }
    };
    form.addEventListener("submit", (event) => { event.preventDefault(); load(); });
    form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(load, 250); });
    load(Number(params.get("page")) || 1);
  };

  /* ---------- Dashboard ---------- */
  const signupChart = (signups) => {
    const max = Math.max(1, ...signups.map((day) => day.count));
    const total = signups.reduce((sum, day) => sum + day.count, 0);
    const short = (value) => date(value).replace(/ \d{4}$/, "");
    return h("figure", { class: "bar-chart" },
      h("figcaption", {}, `${total} new ${total === 1 ? "business" : "businesses"} in 30 days · busiest day ${total ? max : 0}`),
      h("div", { class: "bars", role: "img", "aria-label": `New businesses per day for 30 days, ${total} in total` },
        signups.map((day) => h("span", { tabindex: "0", "data-tip": `${short(day.date)}: ${day.count}` },
          h("i", { style: `height:${(day.count / max) * 100}%` })))),
      h("div", { class: "bar-axis" }, h("span", {}, short(signups[0].date)), h("span", {}, "Today")),
      h("details", {}, h("summary", {}, "Show as table"),
        table([["Day", (day) => date(day.date)], ["New businesses", (day) => String(day.count)]],
          signups.filter((day) => day.count).reverse(), "No signups in this period.")));
  };

  const renderDashboard = async () => {
    let data;
    try {
      data = await summary();
    } catch (error) {
      failed($("[data-queues]"), error, () => location.reload());
      return;
    }
    const stats = data.summary;
    const hour = new Date().getHours();
    $("[data-greeting]").textContent = `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${data.adminName.split(" ")[0]}`;

    const change = stats.newRegistrations - stats.previousRegistrations;
    const tile = (title, value, note, href) => h("a", { class: "stat", href }, h("span", {}, title), h("strong", {}, value), h("small", {}, note));
    $("[data-stats]").replaceChildren(
      tile("Businesses", String(stats.totalBusinesses), `${stats.activeBusinesses} active · ${stats.inactiveBusinesses} inactive`, "/saas/businesses"),
      tile("New this week", String(stats.newRegistrations), `${change >= 0 ? "+" : ""}${change} vs. the week before`, "/saas/businesses?sort=newest"),
      tile("Selling this week", String(stats.sellingBusinesses), "Businesses that recorded a sale", "/saas/businesses?sort=activity"),
      tile("Collected this month", money(stats.collectedThisMonth), "Confirmed subscription payments", "/saas/billing?tab=revenue"),
    );

    const waiting = data.queues.filter((queue) => queue.count > 0);
    $("[data-queues]").replaceChildren(...(waiting.length
      ? waiting.map((queue) => h("a", { class: "queue", href: queue.href }, h("b", {}, String(queue.count)), h("span", {}, queue.label), h("i", {}, "Review →")))
      : [empty("All clear. Nothing is waiting on you.")]));

    $("[data-cases]").replaceChildren(...(data.cases.length
      ? data.cases.map((item) => h("a", { class: "queue", href: `/saas/support?case=${item.id}` },
        pill(item.priority), h("span", {}, item.subject, h("small", {}, item.business_name || "")), pill(item.status)))
      : [empty("No open support cases.")]));

    $("[data-chart]").replaceChildren(signupChart(data.signups));

    $("[data-recent]").replaceChildren(table([
      ["Business", (b) => businessLink(b.id, b.business_name)],
      ["Owner", (b) => h("span", {}, b.owner_name || "-", h("small", {}, b.phone || ""))],
      ["Joined", (b) => ago(b.created_at)],
      // Who has signed up but not got going, so support can call them.
      ["Setup", (b) => (Number(b.sale_count) ? pill("active", "Selling") : Number(b.item_count) ? pill("trial", "Has items") : pill("grace", "Not started"))],
    ], data.businesses, "No businesses yet."));
  };

  /* ---------- Support cases ---------- */
  const select = (name, options, value) => {
    const control = h("select", { name, class: "css-formatted-select" }, options.map((option) => h("option", { value: option }, label(option))));
    control.value = value;
    return control;
  };
  const field = (title, control) => h("label", {}, h("span", {}, title), control);
  const PRIORITIES = ["low", "normal", "high", "urgent"];

  const submitting = (form, run) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("[type=submit]");
    button.disabled = true;
    try {
      await run(Object.fromEntries(new FormData(form)));
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  const newCase = (business, done) => {
    const picked = h("input", { type: "hidden", name: "business_id", value: business?.id || "" });
    const search = h("input", { type: "search", placeholder: "Type a business name or phone", value: business?.name || "", disabled: !!business, autocomplete: "off" });
    const matches = h("div", { class: "picker" });
    let timer;
    search.addEventListener("input", () => {
      picked.value = "";
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const query = search.value.trim();
        if (query.length < 2) return matches.replaceChildren();
        const payload = await api(`saas-businesses.php?q=${encodeURIComponent(query)}`).catch(() => null);
        matches.replaceChildren(...(payload?.businesses.slice(0, 6).map((item) => h("button", {
          type: "button",
          onclick: () => {
            picked.value = item.id;
            search.value = item.business_name;
            matches.replaceChildren();
          },
        }, item.business_name, h("small", {}, `${item.owner_name || ""} ${item.phone || ""}`))) || []));
      }, 250);
    });
    const form = h("form", { class: "sheet-form" },
      picked,
      field("Business", search),
      matches,
      field("What is the problem?", h("input", { name: "subject", required: true, maxlength: "190", placeholder: "Cannot print receipts" })),
      h("div", { class: "field-row" },
        field("Contacted by", select("channel", ["phone", "whatsapp", "email", "visit", "other"], "phone")),
        field("Priority", select("priority", PRIORITIES, "normal")),
        field("Follow up on", h("input", { type: "date", name: "follow_up_on" }))),
      field("Notes", h("textarea", { name: "body", rows: "4", maxlength: "4000", placeholder: "What they said and what you tried" })),
      h("button", { class: "button primary", type: "submit" }, "Open case"));
    const box = dialog("New support case", form);
    submitting(form, async (fields) => {
      if (!fields.business_id) throw new Error("Pick the business from the list.");
      const payload = await post("saas-support.php", { ...fields, action: "create_case" });
      toast(payload.message);
      box.close();
      done?.();
    });
  };

  const openCase = async (id, done) => {
    let data;
    try {
      data = await api(`saas-support.php?id=${id}`);
    } catch (error) {
      toast(error.message, true);
      return;
    }
    const item = data.case;
    const form = h("form", { class: "sheet-form" },
      h("input", { type: "hidden", name: "case_id", value: String(item.id) }),
      h("p", { class: "muted" }, businessLink(item.business_id, item.business_name), ` · ${item.owner_name || ""} · opened ${date(item.created_at)} by ${item.created_by_name || "admin"} via ${item.channel}`),
      h("div", { class: "actions" }, contactButtons(item.phone)),
      h("ol", { class: "timeline" }, data.notes.length
        ? data.notes.map((note) => h("li", {}, h("small", {}, `${note.admin_name || "Admin"} · ${dateTime(note.created_at)}`), h("p", {}, note.body)))
        : h("li", {}, h("p", { class: "muted" }, "No notes yet."))),
      field("Add a note", h("textarea", { name: "body", rows: "3", maxlength: "4000" })),
      h("div", { class: "field-row" },
        field("Status", select("status", ["open", "waiting", "resolved"], item.status)),
        field("Priority", select("priority", PRIORITIES, item.priority)),
        field("Follow up on", h("input", { type: "date", name: "follow_up_on", value: item.follow_up_on || "" }))),
      h("button", { class: "button primary", type: "submit" }, "Save case"));
    const box = dialog(item.subject, form, "drawer");
    submitting(form, async (fields) => {
      const payload = await post("saas-support.php", { ...fields, action: "update_case" });
      toast(payload.message);
      box.close();
      done?.();
    });
  };

  const renderSupport = () => {
    const result = $("[data-result]");
    const form = $("[data-filters]");
    const tabs = $("[data-status-tabs]");
    let status = params.get("status") || "unresolved";
    let timer;
    let current = 0;
    const load = async () => {
      const request = ++current;
      for (const button of tabs.children) button.setAttribute("aria-pressed", String(button.dataset.status === status));
      try {
        const data = await api(`saas-support.php?status=${status}&q=${encodeURIComponent(form.q.value.trim())}`);
        if (request !== current) return;
        const counts = data.counts;
        const totals = { unresolved: (+counts.open || 0) + (+counts.waiting || 0), due: counts.due, waiting: counts.waiting, resolved: counts.resolved };
        for (const button of tabs.children) {
          const badge = button.querySelector("em");
          if (badge) badge.textContent = totals[button.dataset.status] || 0;
        }
        result.replaceChildren(table([
          ["Case", (c) => h("button", { class: "row-link", type: "button", onclick: () => openCase(c.id, load) }, c.subject)],
          ["Business", (c) => h("span", {}, businessLink(c.business_id, c.business_name), h("small", {}, c.phone || ""))],
          ["Priority", (c) => pill(c.priority)],
          ["Status", (c) => pill(c.status)],
          ["Follow up", (c) => (c.follow_up_on ? (Number(c.is_due) ? pill("urgent", `Due ${date(c.follow_up_on)}`) : date(c.follow_up_on)) : "-")],
          ["Updated", (c) => ago(c.updated_at)],
        ], data.cases, status === "unresolved" ? "No open cases. Open one when a customer calls." : "No cases here."));
      } catch (error) {
        if (request === current) failed(result, error, load);
      }
    };
    tabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-status]");
      if (!button) return;
      status = button.dataset.status;
      load();
    });
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(load, 250); });
    $("[data-new-case]").addEventListener("click", () => newCase(null, load));
    load();
    if (params.get("case")) openCase(Number(params.get("case")), load);
  };

  /* ---------- Businesses and users ---------- */
  const renderBusinesses = () => filteredList("saas-businesses.php", (data) => table([
    ["Business", (b) => h("span", {}, businessLink(b.id, b.business_name), h("small", {}, [b.business_type, b.district_name, b.region_name].filter(Boolean).join(" · ")))],
    ["Owner", (b) => h("span", {}, b.owner_name || "-", h("small", {}, b.phone || b.email || ""))],
    ["Plan", (b) => b.plan_name],
    ["Billing", (b) => (b.billing_status ? pill(b.billing_status) : "-")],
    ["Status", (b) => pill(b.account_status)],
    ["Last sale", (b) => ago(b.last_sale_at)],
    ["Joined", (b) => date(b.created_at)],
  ], data.businesses, "No businesses match these filters."));

  const renderUsers = () => filteredList("saas-users.php", (data, reload) => table([
    ["Name", (u) => h("span", {}, h("strong", {}, u.full_name), h("small", {}, [u.phone, u.email].filter(Boolean).join(" · ")))],
    ["Business", (u) => businessLink(u.business_id, u.business_name)],
    ["Role", (u) => label(u.role)],
    ["Status", (u) => (u.deactivated_at ? pill("deactivated") : pill(u.status || "active"))],
    ["Joined", (u) => date(u.created_at)],
    ["Action", (u) => (u.deactivated_at
      ? h("button", { class: "button", type: "button", onclick: async (event) => {
        if (!window.confirm(`Reactivate ${u.full_name}'s account?`)) return;
        event.target.disabled = true;
        try {
          toast((await post("saas-users.php", { action: "reactivate", user_id: u.id })).message);
          reload();
        } catch (error) {
          toast(error.message, true);
          event.target.disabled = false;
        }
      } }, "Reactivate")
      : h("button", { class: "button", type: "button", onclick: (event) => enter(u.id, event.target) }, "Enter"))],
  ], data.users, "No users match these filters."));

  /* ---------- One business ---------- */
  const card = (title, content, action) => h("section", { class: "card" },
    h("header", {}, h("h2", {}, title), action || null), content);
  const facts = (rows) => h("dl", { class: "facts" }, rows.filter(([, value]) => value).map(([term, value]) => [h("dt", {}, term), h("dd", {}, value)]));

  const renderBusiness = async () => {
    const root = $("[data-business]");
    const id = Number(params.get("id"));
    let data;
    try {
      data = await api(`saas-business.php?id=${id}`);
    } catch (error) {
      failed(root, error, renderBusiness);
      return;
    }
    const { business: b, stats, account, users } = data;
    const owner = users.find((user) => String(user.id) === String(b.owner_user_id));
    document.title = `${b.business_name} - Zipoo Admin`;

    const noteForm = h("form", { class: "note-form" },
      h("textarea", { name: "body", rows: "2", maxlength: "4000", required: true, placeholder: "Add a note for the next person who helps this customer", "aria-label": "Note" }),
      h("button", { class: "button", type: "submit" }, "Add note"));
    submitting(noteForm, async (fields) => {
      toast((await post("saas-support.php", { ...fields, action: "add_note", business_id: id })).message);
      renderBusiness();
    });

    const plans = [...new Set([b.plan_name, ...data.plans])].filter(Boolean);
    const planControl = h("select", { name: "plan_name", class: "css-formatted-select" }, plans.map((plan) => h("option", { value: plan }, plan)));
    planControl.value = b.plan_name;
    const controls = h("form", { class: "sheet-form" },
      field("Plan label", planControl),
      field("Account status", select("account_status", ["active", "inactive"], b.account_status)),
      h("button", { class: "button", type: "submit" }, "Save changes"));
    submitting(controls, async (fields) => {
      if (fields.account_status === "inactive" && b.account_status !== "inactive"
        && !window.confirm(`Make ${b.business_name} inactive?`)) return;
      toast((await post("saas-businesses.php", { ...fields, action: "update_business", business_id: id })).message);
      renderBusiness();
    });

    const billingLink = account
      ? h("a", { class: "button", href: `/saas/billing?tab=accounts&q=${encodeURIComponent(owner?.phone || account.account_name)}` }, "Manage billing")
      : null;

    root.replaceChildren(
      h("div", { class: "page-head" },
        h("div", {}, h("a", { class: "back-link", href: "/saas/businesses" }, "← Businesses"),
          h("h1", {}, b.business_name),
          h("div", { class: "actions" }, pill(b.account_status), account?.subscription_status ? pill(account.subscription_status, `Billing: ${account.subscription_status}`) : null,
            h("span", { class: "muted" }, `#${b.id} · joined ${date(b.created_at)}`))),
        h("div", { class: "actions" },
          owner ? contactButtons(owner.phone) : null,
          h("button", { class: "button", type: "button", onclick: () => newCase({ id, name: b.business_name }, renderBusiness) }, "New case"),
          owner ? h("button", { class: "button primary", type: "button", onclick: (event) => enter(owner.id, event.target) }, "Enter as owner") : null)),
      h("div", { class: "split" },
        h("div", { class: "stack" },
          card("Support", h("div", { class: "stack" },
            data.cases.length ? table([
              ["Case", (c) => h("button", { class: "row-link", type: "button", onclick: () => openCase(c.id, renderBusiness) }, c.subject)],
              ["Priority", (c) => pill(c.priority)],
              ["Status", (c) => pill(c.status)],
              ["Updated", (c) => ago(c.updated_at)],
            ], data.cases, "") : empty("No support cases for this business."),
            noteForm,
            h("ol", { class: "timeline" }, data.notes.map((note) => h("li", {},
              h("small", {}, `${note.admin_name || "Admin"} · ${dateTime(note.created_at)}${note.subject ? ` · ${note.subject}` : ""}`),
              h("p", {}, note.body)))))),
          card(`People (${users.length})`, table([
            ["Name", (u) => h("span", {}, h("strong", {}, u.full_name), h("small", {}, [u.phone, u.email].filter(Boolean).join(" · ")))],
            ["Role", (u) => (u === owner ? "Owner" : label(u.role))],
            ["Status", (u) => (u.deactivated_at ? pill("deactivated") : pill(u.status || "active"))],
            ["Action", (u) => (u.deactivated_at || u.status === "inactive" ? "-"
              : h("button", { class: "button", type: "button", onclick: (event) => enter(u.id, event.target) }, "Enter"))],
          ], users, "No users are linked to this business.")),
          card("Invoices", table([
            ["Invoice", (i) => h("span", {}, h("strong", {}, i.invoice_number), h("small", {}, i.payment_reference || ""))],
            ["Amount", (i) => money(i.amount)],
            ["Due", (i) => date(i.due_date)],
            ["Status", (i) => pill(i.status)],
          ], data.invoices, "No invoices yet."), billingLink),
          card("Payments", table([
            ["Received", (p) => date(p.received_at)],
            ["Amount", (p) => money(p.amount)],
            ["Method", (p) => h("span", {}, label(p.payment_method), h("small", {}, p.reference || ""))],
            ["Status", (p) => pill(p.status)],
          ], data.payments, "No payments recorded.")),
          card("Recent activity", table([
            ["When", (a) => dateTime(a.created_at)],
            ["Action", (a) => label(a.action)],
            ["By", (a) => (a.action.startsWith("saas_") ? "Zipoo admin" : a.user_name || "-")],
          ], data.activity, "Nothing recorded yet."))),
        h("div", { class: "stack" },
          card("Contact", facts([
            ["Owner", b.owner_name], ["Phone", b.phone], ["Email", b.email],
            ["Location", [b.district_name, b.region_name].filter(Boolean).join(", ")],
            ["Type", b.business_type], ["TIN", b.tin], ["VRN", b.vrn],
          ])),
          card("Usage", facts([
            ["Last sale", ago(stats.last_sale_at)], ["Sales", `${stats.sales_count} · ${money(stats.sales_total)}`],
            ["Items", String(stats.items)], ["Customers", String(stats.customers)],
            ["Modules", data.modules.join(", ") || "Default"],
          ])),
          card("Billing account", account ? facts([
            ["Account", account.account_name], ["Plan", account.plan_name || "No plan"],
            ["Next due", account.next_due_date ? date(account.next_due_date) : ""],
            ["Grace until", account.subscription_status === "grace" ? date(account.grace_until) : ""],
            ["SMS balance", String(account.sms_balance)],
            ["Also owns", data.siblings.length ? h("span", {}, data.siblings.map((s) => businessLink(s.id, s.business_name))) : ""],
          ]) : empty("No billing account yet."), billingLink?.cloneNode(true)),
          card("Manage", controls))));
  };

  /* ---------- Audit log ---------- */
  const changes = (entry) => {
    const parse = (value) => { try { return JSON.parse(value) || {}; } catch { return {}; } };
    const before = parse(entry.before_json);
    const after = parse(entry.after_json);
    const keys = Object.keys({ ...before, ...after }).filter((key) => !key.startsWith("saas_admin") && JSON.stringify(before[key]) !== JSON.stringify(after[key]));
    if (!keys.length) return "-";
    const show = (value) => (value === undefined ? "-" : typeof value === "object" ? JSON.stringify(value) : String(value));
    return h("details", {}, h("summary", {}, `${keys.length} ${keys.length === 1 ? "field" : "fields"}`),
      h("ul", { class: "changes" }, keys.map((key) => h("li", {}, `${label(key)}: ${entry.before_json ? `${show(before[key])} → ` : ""}${show(after[key])}`))));
  };

  const renderAudit = () => filteredList("saas-audit.php", (data) => table([
    ["When", (a) => dateTime(a.created_at)],
    ["Business", (a) => businessLink(a.business_id, a.business_name)],
    ["Action", (a) => h("span", {}, h("strong", {}, label(a.action)), h("small", {}, `${label(a.entity_type)} ${a.entity_id || ""}`))],
    ["By", (a) => {
      let adminName = null;
      try { adminName = JSON.parse(a.after_json)?.saas_admin_name; } catch { /* no details recorded */ }
      return h("span", {}, a.action.startsWith("saas_") ? pill("trial", adminName || "Zipoo admin") : a.user_name || "-", h("small", {}, a.ip_address || ""));
    }],
    ["Changes", changes],
  ], data.entries, "No activity matches these filters."));

  ({
    dashboard: renderDashboard,
    support: renderSupport,
    businesses: renderBusinesses,
    users: renderUsers,
    business: renderBusiness,
    audit: renderAudit,
  })[page]?.();
})();
