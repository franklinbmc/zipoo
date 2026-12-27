// One customer profile, shown the same way on the Customers screen and in the laundry.
(() => {
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const style = document.createElement("style");
  style.textContent = `
.profile{display:grid;gap:12px;text-align:left}
.profile-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.profile-tiles>div{border:1px solid rgba(125,145,175,.3);border-radius:14px;padding:10px 12px;min-width:0}
.profile-tiles .wide{grid-column:1/-1}
.profile-tiles span,.profile small{display:block;font-size:12.5px;opacity:.7}
.profile-tiles strong{display:block;font-size:17px;overflow-wrap:anywhere}
.profile-tiles .owes strong,.profile .owes{color:#d5384a}
.profile-box{border:1px solid rgba(125,145,175,.3);border-radius:14px;padding:4px 12px}
.profile-box h4{margin:8px 0 2px;font-size:14px}
.profile-row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;font-size:14px}
.profile-row+.profile-row{border-top:1px solid rgba(125,145,175,.22)}
.profile-row>span{min-width:0;overflow-wrap:anywhere}
.profile-row>b{flex:none;text-align:right}
.profile-topup{display:grid;gap:8px;margin-bottom:12px}
.profile-topup button,.profile-topup input,.profile-topup select{font:inherit;padding:11px 12px;border-radius:12px;border:1px solid rgba(125,145,175,.45);width:100%;box-sizing:border-box}
.profile-topup button{background:transparent;color:inherit;font-weight:700;cursor:pointer}
.profile-topup form{display:grid;gap:8px}`;
  document.head.append(style);

  const names = { sales: "Sales", laundry: "Laundry", rent: "Rent" };
  const statuses = { paid: "Paid", owing: "Owing", received: "Received", cleaning: "Cleaning", ready: "Ready", collected: "Collected" };
  const day = value => {
    const date = new Date(String(value).slice(0, 10) + "T00:00:00");
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const markup = data => {
    const money = amount => `${escape(data.currency)} ${Number(amount || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
    const t = data.totals;
    const tile = (label, value, extra = "") => `<div class="${extra}"><span>${label}</span><strong>${value}</strong></div>`;
    const row = (left, right, extra = "") => `<div class="profile-row"><span>${left}</span><b class="${extra}">${right}</b></div>`;
    const box = (title, rows) => rows ? `<div class="profile-box"><h4>${title}</h4>${rows}</div>` : "";
    const w = data.wallet;
    return `<div class="profile">
      <div class="profile-tiles">
        ${tile("Total business", money(t.business), w ? "" : "wide")}${w ? tile("In wallet", money(w.balance)) : ""}
        ${tile("Paid", money(t.paid))}${tile("Owing", money(t.owing), t.owing > 0 ? "owes" : "")}
        ${tile("Transactions", Number(t.count))}${tile("Open laundry orders", Number(t.open))}
        ${tile("Average", money(t.average))}${tile("Cancelled", Number(t.cancelled))}
      </div>
      ${box("By business", data.sections.map(s => row(`${names[s.key]}<small>${s.count} × · paid ${money(s.paid)}${s.owing > 0 ? ` · owing ${money(s.owing)}` : ""}</small>`, money(s.business))).join(""))}
      ${box("Rentals", data.rentals.map(r => row(`${escape(r.unit)}<small>${money(r.rate)} ${escape(r.charge_type)} · ${r.active ? (r.late ? "overdue since " : "next due ") + day(r.due) : "ended"}</small>`,
        r.active ? (r.late ? "Overdue" : "Active") : "Ended", r.late ? "owes" : "")).join(""))}
      <div class="profile-box">${row("First visit", data.first ? day(data.first) : "Not yet")}${row("Last visit", data.last ? day(data.last) : "Not yet")}</div>
      ${box("Most bought", data.top.map(x => row(escape(x.name), money(x.amount))).join(""))}
      ${w ? box("Wallet", row("Added", money(w.added)) + row("Used", money(w.used))
        + w.history.map(m => row(`${escape(m.description)}<small>${day(m.date)}</small>`, `${Number(m.amount) > 0 ? "+" : ""}${money(m.amount)}`)).join("")) : ""}
      ${box("History", data.history.map(h => row(`${escape(h.title)}<small>${names[h.source]} · ${day(h.date)} · ${statuses[h.status] || ""}</small>`,
        money(h.amount), h.owing > 0 ? "owes" : "")).join("")) || '<p><small>Nothing recorded with this customer yet.</small></p>'}
    </div>`;
  };

  // "Add money" under the Customers screen; the laundry has its own button.
  const topUp = async (target, id, reload) => {
    const wallet = async body => {
      const response = await fetch(body ? "/api/wallet.php" : `/api/wallet.php?customer_id=${id}`,
        body ? { method: "POST", body: JSON.stringify(body) } : { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "Could not save the money.");
      return data;
    };
    let data;
    try { data = await wallet(); } catch { return; } // Not allowed, or offline: no button.
    if (!data.on || target.dataset.profile !== JSON.stringify({ id })) return;
    const holder = document.createElement("div");
    holder.className = "profile-topup";
    holder.innerHTML = '<button type="button">＋ Add money to wallet</button>';
    target.prepend(holder);
    holder.firstChild.onclick = () => {
      // The same key for every try, so a double tap or a lost reply cannot add the money twice.
      const key = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
      holder.innerHTML = `<form><input name="amount" inputmode="decimal" placeholder="Amount (${escape(data.currency)})" required>
        <select name="account" aria-label="Receive into">${data.accounts.map(a => `<option value="${a.id}">${escape(a.name)}</option>`).join("")}</select>
        <button>Add money</button><p class="owes" hidden></p></form>`;
      const form = holder.firstChild, error = form.querySelector("p");
      form.amount.focus();
      form.onsubmit = async event => {
        event.preventDefault();
        form.querySelector("button").disabled = true;
        try {
          await wallet({ token: data.token, customer_id: id, key, amount: form.amount.value.replace(/,/g, "").trim(), account: form.account.value });
          reload();
        } catch (problem) {
          error.textContent = problem.message;
          error.hidden = false;
          form.querySelector("button").disabled = false;
        }
      };
    };
  };

  /** Fills an element with the profile of a customer, found by {id} or by {phone, name}. */
  window.zipooCustomerProfile = async (target, who, options = {}) => {
    target.dataset.profile = JSON.stringify(who);
    target.innerHTML = '<p>Loading…</p>';
    try {
      const response = await fetch(`/api/customer_summary.php?${new URLSearchParams(who)}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "Could not load this customer.");
      // Another customer may have been opened while this one was loading.
      if (target.dataset.profile !== JSON.stringify(who)) return;
      target.innerHTML = markup(data);
      if (options.topup && who.id) topUp(target, who.id, () => window.zipooCustomerProfile(target, who, options));
    } catch (error) {
      target.innerHTML = `<p>${escape(error.message)}</p>`;
    }
  };
})();
