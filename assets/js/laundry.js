(function laundry(){
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const sheet = $("#sheet"), content = $("#content");
  const stages = ["Received", "Cleaning", "Ready", "Collected", "Cancelled"];
  let back = null; // where closing the sheet returns to
  let returnTo = null; // where closing an order returns to, while browsing a customer's orders
  let state, filter = "open", offset = 0, loading = 0, busy = false, timer;
  const html = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = (amount, currency=state.currency) => `${html(currency)} ${Number(amount).toLocaleString("en-US",{maximumFractionDigits:2})}`;
  const cents = n => Math.round(Number(n || 0)*100);
  const ticket = o => o.ref || "L-" + String(o.id).padStart(5,"0");
  const day = date => new Date(date + "T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
  const pickup = o => `${day(o.due_date)} ${html(o.pickup_time?.slice(0,5) || "")}`;
  const badge = stage => `<span class="badge s${Number(stage)}">${stages[stage]}</span>`;
  const pair = (label, value) => `<div class="pair"><span>${label}</span><strong>${value}</strong></div>`;
  const key = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,"0")).join("");
  const MONEY_FIELDS = ["price","amount","discount"];
  const values = form => {
    const data = Object.fromEntries(new FormData(form));
    for (const name of MONEY_FIELDS) if (name in data) data[name] = plain(data[name]);
    return data;
  };
  const error = e => {
    const box = $($("#prompt").open ? "#prompt-warning" : sheet.open ? "#warning" : "#error");
    box.textContent = e.message || "Something went wrong. Refresh and try again.";
    box.hidden = false;
  };
  async function api(query={}, data=null) {
    const url = new URL("/api/laundry.php",location.origin);
    if (state) url.searchParams.set("business",state.bid);
    Object.entries(query).forEach(([k,v]) => url.searchParams.set(k,v));
    const response = await fetch(url, data ? {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({...data, token:state.token, business:state.bid})} : {cache:"no-store"});
    if (response.status === 401) { location.replace("/login"); throw new Error("Please sign in."); }
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || "Unable to load the laundry workspace.");
    return result;
  }
  function show(title, markup, full = false) {
    sheet.classList.toggle("full", full);
    back = null;
    $("#title").textContent = title;
    $("#warning").hidden = true;
    content.innerHTML = markup;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  $("#close").onclick = () => back ? back() : sheet.close();
  sheet.addEventListener("close", () => { if (!sheet.open) returnTo = null; });
  $("#warning").onclick = () => $("#warning").hidden = true;
  sheet.oncancel = e => {
    if (busy || back) e.preventDefault();
    if (!busy && back) back();
  };
  // A small pop-up that sits over the sheet, used for adding and editing prices.
  const popup = $("#prompt");
  $("#prompt-close").onclick = () => { if (!busy) popup.close(); };
  popup.oncancel = e => { if (busy) e.preventDefault(); };
  $("#prompt-warning").onclick = () => $("#prompt-warning").hidden = true;
  // A short note inside the open sheet, so it shows above it.
  function toast(message){
    $(".toast",sheet)?.remove();
    const note=document.createElement("p");
    note.className="toast"; note.setAttribute("role","status"); note.textContent=message;
    sheet.append(note);
    setTimeout(()=>note.remove(),2500);
  }
  const walletOn=()=>state.setup.wallet!==false;
  let afterTopup=()=>{};
  async function save(data) {
    if (busy) return;
    busy = true;
    $("#warning").hidden = true;
    const controls = [...(popup.open ? popup : sheet).querySelectorAll("button:not(:disabled)")];
    controls.forEach(b => b.disabled=true);
    try {
      const result = await api({},data);
      if (data.action === "create") {
        filter = "open"; offset = 0; $("#search").value = "";
      }
      await load();
      if (popup.open) popup.close();
      if (data.action === "setup") {
        // Stay on the tab; show the counter as it now stands so it is not sent back by mistake.
        const next=$("#setup-form")?.elements.next;
        if (next) next.value=state.next_number;
        toast("Setup saved");
      }
      else if (data.action === "add_customer") await directory();
      else if (data.action === "topup") afterTopup();
      else if (result.ids) await created(result.ids);
      else if (result.id) await detail(result.id);
      else prices();
    } catch (err) { error(err); }
    finally { busy=false; controls.forEach(b => b.disabled=false); }
  }
  async function load(){
    const seq = ++loading;
    $("#error").hidden = true;
    const next = await api({filter,offset,q:$("#search").value.trim()});
    if (seq !== loading) return;
    state=next;
    if (!state.orders.length && offset) { offset = Math.max(0,offset-30); return load(); }
    $("#business").textContent=state.name;
    const wallet = $("#wallet");
    wallet.hidden = false;
    wallet.textContent = "SMS wallet · " + Number(state.sms_balance || 0).toLocaleString() +
      " credits" + (Number(state.sms_balance) < 1 ? " · Top up to send customer updates." : "");
    wallet.classList.toggle("danger", Number(state.sms_balance) < 1);
    for (const id of ["new","rates","customers","report","setup"]) $("#"+id).disabled = false;
    $("#setup").hidden = !state.admin;
    const stats=state.stats;
    $("#open").textContent=stats.open_count;
    $("#ready").textContent=stats.ready_count;
    $("#late").textContent=stats.late_count;
    $("#balance").innerHTML=money(stats.balance);
    $("#received").innerHTML=money(stats.received);
    document.querySelectorAll("#filters button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.filter===filter)));
    $("#orders").innerHTML=state.orders.map(o=>{
      const due = cents(o.total)-cents(o.paid);
      return `<button class="columns ticket" data-id="${o.id}">
        <span class="who"><strong>${html(o.customer)}</strong><span class="ref">${html(ticket(o))} <small>${html(o.phone)}</small></span></span>
        <span>${html(o.garments)}${o.rack ? ` <small>Rack ${html(o.rack)}</small>`:""}</span>
        <span class="${+o.overdue?"danger":""}" title="${+o.overdue?"Overdue":"Pickup"}"><span class="long">${pickup(o)}</span><span class="short">${day(o.due_date).replace(/ \d{4}$/,"")}</span></span>
        ${badge(o.stage)}
        <span>${+o.stage===4?"—":`<strong>${due ? money(due/100,o.currency).replace(/^(\S+ )/,'<span class="long">$1</span>') : +o.total ? "Paid" : "Unpriced"}</strong> <small>of ${money(o.total,o.currency)}</small>`}</span>
      </button>`;
    }).join("") || `<p class="empty">${$("#search").value || filter!=="open" ? "No matching orders." : "No open orders. Choose New order to receive garments."}</p>`;
    $("#pages").hidden = !offset && !state.more;
    $("#prev").disabled=!offset;
    $("#next").disabled=!state.more;
    $("#page").textContent=`${offset+1}–${offset+state.orders.length}`;
  }
  const refresh=()=>load().catch(error);
  // The order list is its own page (#orders), so the phone's back button returns to the overview.
  let cameFromOverview=false;
  const showPage=()=>{
    const on=location.hash==="#orders";
    $(".metrics").hidden=on;
    $("#view-orders").hidden=on;
    $(".board").hidden=!on;
    $("#page-title").textContent=on?"Orders":"Laundry";
    $("#home").setAttribute("aria-label",on?"Back to Laundry":"Back to dashboard");
    window.scrollTo(0,0);
  };
  const openOrders=()=>{
    if(location.hash==="#orders") return;
    cameFromOverview=true;
    location.hash="orders";
    showPage();
  };
  window.addEventListener("hashchange",showPage);
  showPage();
  $("#home").onclick=e=>{
    if(location.hash!=="#orders") return;
    e.preventDefault();
    if(cameFromOverview) history.back();
    else { history.replaceState(null,"",location.pathname); showPage(); }
  };
  $("#view-orders").onclick=openOrders;
  document.querySelectorAll("[data-filter]").forEach(btn=>btn.onclick=()=>{
    filter=btn.dataset.filter; offset=0;
    if (btn.closest(".metrics")) { $("#search").value=""; openOrders(); }
    refresh();
  });
  $("#search").oninput=()=>{ clearTimeout(timer);offset=0;timer=setTimeout(refresh,250); };
  $("#refresh").onclick=refresh;
  $("#prev").onclick=()=>{offset-=30;refresh();};
  $("#next").onclick=()=>{offset+=30;refresh();};
  $("#orders").onclick=e=>{
    const id=e.target.closest("[data-id]")?.dataset.id;
    if (id) detail(id).catch(error);
  };
  $("#rates").onclick=()=>{ rateQuery=""; rateService=""; prices(); };
  $("#new").onclick=()=>editor();
  const menu=$("#menu"), more=$("#more");
  const openMenu=open=>{ menu.hidden=!open; more.setAttribute("aria-expanded",String(open)); };
  more.onclick=()=>openMenu(menu.hidden);
  // Choosing an item, tapping elsewhere or pressing Escape closes the menu.
  document.addEventListener("click",e=>{ if(!more.contains(e.target)) openMenu(false); });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") openMenu(false); });
  $("#customers").onclick=()=>{ owingOnly=false; directory().catch(error); };
  $("#report").onclick=()=>report().catch(error);
  $("#setup").onclick=()=>quickSetup();
  function quickSetup(){
    const set=state.setup;
    const names=new Map(state.rates.map(r=>[serviceId(r), r.service.trim()]));
    for(const id of Object.keys(set.services)) if(!names.has(id)) names.set(id,id);
    show("Quick setup",`<form id="setup-form" class="stack">
      <p class="muted">New orders start with these, so staff type less. Anything can still be changed on an order.</p>
      <nav class="rate-filter tabs" aria-label="Quick setup sections"><button type="button" data-tab="numbers">Numbers</button><button type="button" data-tab="discount">Discount</button><button type="button" data-tab="pickup">Pickup</button><button type="button" data-tab="services">Services</button><button type="button" data-tab="payment">Payment</button></nav>
      <section class="set-card stack" data-panel="numbers">
        <div class="grid"><label>Prefix<input name="prefix" maxlength="10" autocomplete="off" value="${html(set.prefix)}" placeholder="None"></label>
          <label>Next number<input name="next" type="number" min="1" max="999999999" inputmode="numeric" required value="${state.next_number}"></label></div>
        <small id="number-preview"></small>
      </section>
      <section class="set-card stack" data-panel="discount">
        <label>Highest discount allowed (%)<input name="percent" type="number" min="0" max="99" step="0.01" inputmode="decimal" value="${set.discount||""}" placeholder="0"></label>
        <small>Staff can give this much or less when they tap Add discount. Leave empty for no limit.</small>
      </section>
      <section class="set-card stack" data-panel="pickup">
        <div class="with-help"><label for="ready-days">Ready for pickup</label>
          <div class="combo"><span>After</span><input id="ready-days" name="days" type="number" min="0" max="90" inputmode="numeric" required value="${set.days}"><span>days at</span><input name="time" type="time" aria-label="Pickup time" required value="${html(set.time)}"></div></div>
        <small>0 days means the same day.</small>
      </section>
      <section class="set-card stack" data-panel="services">
        ${[...names].sort((x,y)=>x[1].localeCompare(y[1])).map(([id,name])=>`<label class="day-row"><span>${html(name)}</span><input type="number" min="0" max="90" inputmode="numeric" data-service-days="${html(id)}" value="${set.services[id] ?? ""}" placeholder="${set.days}"></label>`).join("")
          || '<p class="muted">Add prices to the price list to set days for each service.</p>'}
        <small>Leave empty to use the days above. Services with the same days stay on one order; different days make separate orders.</small>
      </section>
      <section class="set-card stack" data-panel="payment">
        <label>Receive money into<select name="account">${accountOptions()}</select></label>
        <label class="sms-switch"><input type="checkbox" name="sms" ${set.sms?"checked":""}> Text the customer by default</label>
        <label class="sms-switch"><input type="checkbox" name="wallet" ${set.wallet!==false?"checked":""}> Customer wallet</label>
        <small>Money paid above what is owed is kept for the customer. Turning this off keeps the balances but stops adding to them or using them.</small>
      </section>
      <div class="actions sticky"><button class="primary">Save setup</button></div></form>`, true);
    const form=$("#setup-form");
    const openTab=id=>{
      form.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==id);
      form.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===id)));
    };
    form.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>openTab(b.dataset.tab));
    openTab("numbers");
    // A field that fails the check may be on another tab: open the first one.
    let shownError=false;
    form.addEventListener("invalid",e=>{
      if(shownError) return;
      shownError=true;
      openTab(e.target.closest("[data-panel]").dataset.panel);
      setTimeout(()=>{ shownError=false; });
    },true);
    const preview=()=>{ $("#number-preview").textContent=`Next order: ${form.elements.prefix.value.trim()}${String(form.elements.next.value||1).padStart(5,"0")}. Numbers are counted for this business only.`; };
    // Services left empty follow the days above, so show them as they are typed.
    form.oninput=()=>{
      preview();
      form.querySelectorAll("[data-service-days]").forEach(i=>i.placeholder=form.elements.days.value);
    };
    preview();
    form.onsubmit=e=>{
      e.preventDefault();
      const data=values(form);
      data.sms=form.elements.sms.checked;
      data.wallet=form.elements.wallet.checked;
      // Named apart from the order's money field so it is not formatted as money.
      data.discount=data.percent||"0";
      delete data.percent;
      // Only send a number that was changed, so orders taken meanwhile are not counted again.
      if(+data.next===+state.next_number) data.next="";
      data.services=Object.fromEntries([...form.querySelectorAll("[data-service-days]")].map(i=>[i.dataset.serviceDays,i.value]));
      save({action:"setup",...data});
    };
  }
  const units = unit => `<label>Unit<select name="unit"><option value="pc">Piece</option><option value="kg" ${unit==="kg"?"selected":""}>kg</option></select></label>`;
  const SERVICES = ["Dry clean","Wash & fold","Wash & iron","Wash only","Iron only","Steam press","Hand wash","Stain removal","Starching",
    "Bedding","Duvet & blanket cleaning","Curtain cleaning","Carpet & rug cleaning","Shoe cleaning","Leather & suede care",
    "Wedding dress care","Dyeing","Alterations & repairs","Express service"];
  const services = `<datalist id="services">${SERVICES.map(s=>`<option value="${html(s)}"></option>`).join("")}</datalist>`;
  function basicFields(item){
    return `<div class="grid"><label>Garment / load<input name="garment" placeholder="e.g. Suit" maxlength="80" required value="${html(item.garment)}"></label>
      <label>Service<input list="services" name="service" placeholder="Dry clean" maxlength="80" required value="${html(item.service)}"></label></div>`;
  }
  // Money fields show thousands separators; they are removed again before use.
  const plain = value => String(value ?? "").replace(/,/g,"").replace(/\.$/,"");
  const shown = value => Number(value) ? grouped(Number(value)) : "0";
  const grouped = value => {
    const [whole, ...rest] = String(value ?? "").replace(/[^\d.]/g,"").split(".");
    const digits = whole.replace(/^0+(?=\d)/,"").slice(0,10).replace(/\B(?=(\d{3})+$)/g,",");
    return rest.length ? `${digits || "0"}.${rest.join("").slice(0,2)}` : digits;
  };
  document.addEventListener("input", e => {
    const field = e.target;
    if (!MONEY_FIELDS.includes(field.name)) return;
    // Keep the cursor after the same digit once commas move.
    const before = field.value.slice(0, field.selectionStart).replace(/,/g,"").length;
    field.value = grouped(field.value);
    let at = 0;
    for (let seen = 0; at < field.value.length && seen < before; at++) if (field.value[at] !== ",") seen++;
    field.setSelectionRange(at, at);
  }, true);
  const price = item => `<label>Unit price<input type="text" name="price" inputmode="decimal" autocomplete="off" required value="${item.price ? grouped(Number(item.price)) : ""}"></label>`;
  let rateQuery = "", rateService = "";
  // Services are matched ignoring letter case.
  const serviceId = r => r.service.trim().toLowerCase();
  function prices(){
    const services = new Map(state.rates.map(r => [serviceId(r), r.service.trim()]));
    if (!services.has(rateService)) rateService = "";
    const chips = [["", "All"], ...[...services].sort((x,y) => x[1].localeCompare(y[1]))]
      .map(([id,name]) => `<button type="button" data-service="${html(id)}" aria-pressed="${id===rateService}">${html(name)}</button>`).join("");
    show("Service price list", `<div class="stack">
      ${state.rates.length ? `<input type="search" id="rate-search" aria-label="Search prices" placeholder="Search garment or service" value="${html(rateQuery)}">
      <nav class="rate-filter" aria-label="Filter by service">${chips}</nav>` : ""}
      <div class="stack" id="rate-list"></div>
      ${state.owner ? '<button class="primary fab" id="add-rate" aria-label="Add new price" title="Add new price"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' : ""}</div>`, true);
    listRates();
    if (state.owner) $("#add-rate").onclick=()=>rateForm();
    const search=$("#rate-search");
    if (search) search.oninput=()=>{ rateQuery=search.value; listRates(); };
    content.querySelectorAll("[data-service]").forEach(chip=>chip.onclick=()=>{
      rateService=chip.dataset.service;
      content.querySelectorAll("[data-service]").forEach(c=>c.setAttribute("aria-pressed",String(c===chip)));
      listRates();
    });
  }
  function listRates(){
    const q = rateQuery.trim().toLowerCase();
    // Settings-style groups, one card per service.
    const groups = new Map();
    for (const r of state.rates) {
      if (rateService && serviceId(r) !== rateService) continue;
      if (q && !`${r.garment} ${r.service}`.toLowerCase().includes(q)) continue;
      const id = serviceId(r);
      if (!groups.has(id)) groups.set(id, {name: r.service.trim(), rates: []});
      groups.get(id).rates.push(r);
    }
    const row = r => {
      const inner = `<span>${html(r.garment)}</span><strong>${money(r.price)} / ${html(r.unit)}</strong>`;
      return state.owner
        ? `<button class="rate-row" data-edit="${r.id}">${inner}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`
        : `<div class="rate-row">${inner}</div>`;
    };
    const cards = [...groups.values()].sort((x,y) => x.name.localeCompare(y.name))
      .map(g => `<section><h3 class="rate-group">${html(g.name)}</h3><div class="rate-card">${g.rates.map(row).join("")}</div></section>`).join("");
    const list=$("#rate-list");
    list.innerHTML = cards || `<p class="muted">${state.rates.length ? "No matching prices." : "No prices yet."}</p>`;
    list.querySelectorAll("[data-edit]").forEach(el=>el.onclick=()=>rateForm(state.rates.find(r=>r.id==el.dataset.edit)));
  }
  // Ready-made services, then any this business added itself.
  function serviceNames(current){
    const names=[...SERVICES];
    for(const name of [...state.rates.map(r=>r.service), current||""]) {
      if(name && !names.some(n=>n.toLowerCase()===name.toLowerCase())) names.push(name);
    }
    return names;
  }
  const servicePicker = current => `<div class="picker"><label for="service-input">Service</label>
    <input id="service-input" name="service" role="combobox" aria-expanded="false" aria-controls="service-options" aria-autocomplete="list"
      autocomplete="off" maxlength="80" required placeholder="Search or choose a service" value="${html(current)}">
    <div id="service-options" role="listbox" hidden></div></div>`;
  function wirePicker(picker, names){
    const input=$("input",picker), list=$('[role="listbox"]',picker);
    const open = shown => { list.hidden=!shown; input.setAttribute("aria-expanded",String(shown)); };
    const fill = query => {
      const q=query.trim().toLowerCase();
      const matches=names.filter(n=>n.toLowerCase().includes(q));
      const option=(value,label)=>`<button type="button" role="option" data-value="${html(value)}">${label}</button>`;
      list.innerHTML=matches.map(n=>option(n,html(n))).join("")
        + (q && !names.some(n=>n.toLowerCase()===q) ? option(query.trim(),`Add “${html(query.trim())}” as a new service`) : "");
      open(Boolean(list.childElementCount));
    };
    const pick = value => { input.value=value; open(false); };
    // Focusing shows every service; typing narrows the list.
    input.onfocus=input.onclick=()=>fill("");
    input.oninput=()=>fill(input.value);
    list.onmousedown=e=>e.preventDefault();
    list.onclick=e=>{ const option=e.target.closest("[data-value]"); if(option){ pick(option.dataset.value); input.focus(); open(false); } };
    picker.addEventListener("focusout",e=>{ if(!picker.contains(e.relatedTarget)) open(false); });
    picker.addEventListener("keydown",e=>{
      if(list.hidden) return;
      const options=[...list.children], at=options.indexOf(document.activeElement);
      if(e.key==="Escape"){ e.preventDefault(); input.focus(); open(false); }
      else if(e.key==="ArrowDown"){ e.preventDefault(); options[Math.min(at+1,options.length-1)].focus(); }
      else if(e.key==="ArrowUp"){ e.preventDefault(); at>0 ? options[at-1].focus() : input.focus(); }
      else if(e.key==="Enter" && e.target===input && input.value.trim()){ e.preventDefault(); pick(options[0].dataset.value); }
    });
  }
  function rateForm(rate){
    $("#prompt-title").textContent = rate ? "Edit price" : "New price";
    $("#prompt-warning").hidden = true;
    const box = $("#prompt-content");
    box.innerHTML = `<form class="stack price-form">
      ${servicePicker(rate?.service)}
      <label>Garment / load<input name="garment" placeholder="e.g. Suit" maxlength="80" required value="${html(rate?.garment)}"></label>
      <div class="grid">${units(rate?.unit||"pc")}${price(rate||{})}</div>
      <small>Prices in ${html(state.currency)}. Previous orders keep their prices.</small>
      <div class="actions"><button type="button">Cancel</button><button class="primary">Save price</button></div>
      ${rate ? '<button type="button" class="danger" id="remove-rate">Remove price</button>' : ""}
    </form>`;
    popup.showModal();
    const form=$("form",box);
    $('.actions button[type="button"]',form).onclick=()=>popup.close();
    if (rate) $("#remove-rate").onclick=()=>{
      if (confirm("Remove this rate from future orders?")) save({action:"archive",id:rate.id});
    };
    const names=serviceNames(rate?.service);
    wirePicker($(".picker",box),names);
    form.onsubmit=e=>{
      e.preventDefault();
      const data=values(form), typed=data.service.trim();
      data.service=names.find(n=>n.toLowerCase()===typed.toLowerCase()) || typed;
      if(!rate) { rateQuery=""; rateService=""; } // so a new price is never filtered out of view
      save({action:"rate",...data});
    };
  }
  let owingOnly = false;
  async function directory(query=""){
    show("Laundry customers",`<div class="stack">
      <input type="search" id="person-search" aria-label="Search customers" placeholder="Search name or phone" value="${html(query)}">
      <nav class="rate-filter" aria-label="Filter customers"><button type="button" data-owing="">All</button><button type="button" data-owing="1">Owing</button></nav>
      <div id="people"><p class="muted">Loading…</p></div>
      <button class="primary fab" id="add-person" aria-label="Add new customer" title="Add new customer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>`, true);
    const input=$("#person-search"), list=$("#people");
    let timer, seq=0, found=[], currency=state.currency;
    const draw=()=>{
      content.querySelectorAll("[data-owing]").forEach(b=>b.setAttribute("aria-pressed",String(Boolean(b.dataset.owing)===owingOnly)));
      const rows=found.filter(c=>!owingOnly || +c.balance);
      list.innerHTML=rows.length ? `<div class="rate-card">${rows.map(c=>`<button class="person" data-person="${found.indexOf(c)}">
        <span><strong>${html(c.customer)}</strong><small>${html(c.phone||"No phone")} · ${+c.orders ? `${Number(c.orders)} order${+c.orders===1?"":"s"}` : "No orders yet"}${+c.wallet ? ` · Wallet ${money(c.wallet,currency)}` : ""}</small></span>
        <span>${+c.balance ? `<strong class="danger">${money(c.balance,currency)}</strong><small>owing</small>` : +c.paid ? `<strong>${money(c.paid,currency)}</strong><small>paid</small>` : ""}</span>
      </button>`).join("")}</div>` : `<p class="muted">${owingOnly ? "Nobody owes anything." : input.value ? "No matching customers." : "No laundry customers yet. Tap + to add one."}</p>`;
      list.querySelectorAll("[data-person]").forEach(b=>b.onclick=()=>person(found[b.dataset.person],currency));
    };
    const fill=async()=>{
      const run=++seq;
      const result=await api({directory:input.value.trim()});
      if(run!==seq || !list.isConnected) return;
      found=result.customers; currency=result.currency; draw();
    };
    input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>fill().catch(error),250);};
    content.querySelectorAll("[data-owing]").forEach(b=>b.onclick=()=>{ owingOnly=Boolean(b.dataset.owing); draw(); });
    $("#add-person").onclick=()=>personForm();
    await fill();
  }
  function person(c,currency){
    show(c.customer,`<div class="stack">
      <p class="muted">${html(c.phone||"No phone number")}</p>
      <div id="person-stats"><p class="muted">Loading…</p></div>
      <button class="primary" id="person-order">New order</button>
      ${+c.orders ? '<button id="person-orders">View orders</button>' : ""}
      ${c.phone ? `<a class="action-link" href="tel:${html(c.phone)}">Call</a>` : ""}
      ${walletOn() || +c.wallet ? `<h3>Wallet</h3>
      ${!walletOn() ? '<p class="muted">The wallet is turned off. This money is still held for the customer.</p>' : c.phone ? '<button type="button" id="add-money">＋ Add money</button>' : ""}
      <div id="wallet-history"><p class="muted">${c.phone ? "Loading…" : "A wallet needs a phone number."}</p></div>` : ""}
    </div>`, true);
    const history=$("#wallet-history");
    if($("#add-money")) $("#add-money").onclick=()=>moneyForm(c,currency);
    if(c.phone && history) api({wallet:c.phone}).then(result=>{
      history.innerHTML=result.history.length ? result.history.map(m=>`<div class="row">
        ${pair(html(m.description),`${+m.amount>0?"+":""}${money(m.amount,result.currency)}`)}<small>${html(m.created_at)}</small></div>`).join("")
        : '<p class="muted">Nothing yet. Money paid above an order total is kept here.</p>';
    }).catch(error);
    $("#person-order").onclick=()=>editor(null,{customer:c.customer,phone:c.phone});
    const stats=$("#person-stats");
    api({stats:c.phone||"",name:c.customer}).then(t=>{
      const tile=(label,value,extra="")=>`<div class="${extra}"><span>${label}</span><strong>${value}</strong></div>`;
      const amount=n=>money(n,t.currency);
      const showWallet=c.phone && (walletOn() || t.wallet || t.walletAdded);
      stats.innerHTML=`<div class="kpis">
          ${tile("Total business",amount(t.value),showWallet ? "" : "wide")}${showWallet ? tile("In wallet",amount(t.wallet),"wallet") : ""}
          ${tile("Paid",amount(t.paid))}${tile("Owing",amount(t.owing),t.owing ? "owes" : "")}
          ${tile("Orders",Number(t.orders))}${tile("Open orders",Number(t.open))}
          ${tile("Average order",amount(t.average))}${tile("Cancelled",Number(t.cancelled))}
        </div>
        <div class="box stack">
          ${showWallet ? pair("Added to wallet",amount(t.walletAdded))+pair("Used from wallet",amount(t.walletUsed)) : ""}
          ${pair("First visit",t.first ? day(t.first) : "Not yet")}${pair("Last visit",t.last ? day(t.last) : "Not yet")}
        </div>
        ${t.services.length ? `<div class="box stack"><h3>Most used services</h3>${t.services.map(x=>pair(html(x.name),amount(x.amount))).join("")}</div>` : ""}`;
    }).catch(error);
    back = () => directory().catch(error);
    if($("#person-orders")) $("#person-orders").onclick=()=>customerOrders(c,currency).catch(error);
  }
  async function customerOrders(c,currency,tab="open"){
    const {orders}=await api({history:c.phone||"",name:c.customer});
    show(`${c.customer} · orders`,`<div class="stack">
      <nav class="rate-filter" aria-label="Order status"><button type="button" data-orders="open"></button><button type="button" data-orders="done"></button></nav>
      <div id="customer-orders"></div></div>`, true);
    returnTo=null;
    back=()=>person(c,currency);
    const lists={open:orders.filter(o=>Number(o.stage)<3), done:orders.filter(o=>Number(o.stage)>=3)};
    const names={open:"Orders",done:"Completed"};
    const draw=()=>{
      content.querySelectorAll("[data-orders]").forEach(b=>{
        b.textContent=`${names[b.dataset.orders]} (${lists[b.dataset.orders].length})`;
        b.setAttribute("aria-pressed",String(b.dataset.orders===tab));
      });
      $("#customer-orders").innerHTML=lists[tab].length ? `<div class="rate-card">${lists[tab].map(o=>{
        const owing=Number(o.stage)===4 ? 0 : (cents(o.total)-cents(o.paid))/100;
        return `<button type="button" class="person" data-order="${o.id}">
          <span><strong>${html(ticket(o))} · ${stages[o.stage]}</strong><small>${html(o.garments)}</small><small>${pickup(o)}</small></span>
          <span><strong>${money(o.total,o.currency)}</strong>${Number(o.stage)===4 ? "" : owing>0 ? `<small class="danger">${money(owing,o.currency)} owing</small>` : "<small>Paid</small>"}</span></button>`;
      }).join("")}</div>` : `<p class="muted">${tab==="open" ? "No orders in progress." : "No completed orders yet."}</p>`;
      content.querySelectorAll("[data-order]").forEach(b=>b.onclick=()=>{
        returnTo=()=>customerOrders(c,currency,tab).catch(error);
        detail(b.dataset.order).catch(error);
      });
    };
    content.querySelectorAll("[data-orders]").forEach(b=>b.onclick=()=>{ tab=b.dataset.orders; draw(); });
    draw();
  }
  function moneyForm(c,currency){
    const requestKey=key();
    const box=openPopup("Add money",`<form class="stack price-form">
      <p class="muted">For ${html(c.customer)}'s wallet, to pay for later orders.</p>
      <label>Amount received (${html(currency)})<input type="text" name="amount" required inputmode="decimal" autocomplete="off"></label>
      <label>Receive into<select name="account">${accountOptions()}</select></label>
      ${referenceField}
      <div class="actions"><button type="button">Cancel</button><button class="primary">Add money</button></div></form>`);
    const form=$("form",box);
    $('.actions button[type="button"]',form).onclick=()=>popup.close();
    form.onsubmit=e=>{
      e.preventDefault();
      const data=values(form);
      if(!(cents(data.amount)>0)) return error(new Error("Enter the amount received."));
      afterTopup=()=>{ c.wallet=(cents(c.wallet)+cents(data.amount))/100; person(c,currency); toast("Money added"); };
      save({...data,action:"topup",phone:c.phone,key:requestKey});
    };
  }
  function personForm(){
    $("#prompt-title").textContent="New customer";
    $("#prompt-warning").hidden=true;
    const box=$("#prompt-content");
    box.innerHTML=`<form class="stack price-form">
      <label>Name<input name="customer" required maxlength="120" autocomplete="off" placeholder="Customer name"></label>
      <label>Phone<input name="phone" type="tel" required maxlength="30" autocomplete="off" placeholder="+255…"></label>
      <small>Also saved to your Customers list. A phone number already there is reused.</small>
      <div class="actions"><button type="button">Cancel</button><button class="primary">Save customer</button></div>
    </form>`;
    popup.showModal();
    const form=$("form",box);
    $('.actions button[type="button"]',form).onclick=()=>popup.close();
    form.onsubmit=e=>{ e.preventDefault(); owingOnly=false; save({action:"add_customer",...values(form)}); };
  }
  async function report(range={}){
    const r=await api({report:1,...range});
    const fmt=n=>money(n,r.currency);
    const rows=list=>list.map(x=>`<div class="row">${pair(html(x.name),fmt(x.amount))}</div>`).join("")||'<p class="muted">Nothing in these dates.</p>';
    show("Laundry report",`<div class="stack">
      <form class="grid"><label>From<input type="date" name="from" value="${r.from}" required></label>
      <label>To<input type="date" name="to" value="${r.to}" required></label></form>
      <div class="box stack">
        ${pair("Orders received",Number(r.orders))}${pair("Order value",fmt(r.value))}
        ${pair("Payments collected",fmt(r.collected))}${pair("Cancelled orders",Number(r.cancelled))}
      </div>
      <h3>Payments by account</h3>${rows(r.accounts)}
      <h3>Order value by service</h3>${rows(r.services)}
      ${r.services.length?"<small>Service amounts are before order discounts.</small>":""}
    </div>`);
    const form=$("form",content);
    form.onchange=()=>{ if(form.reportValidity()) report(values(form)).catch(error); };
  }
  // Only needed once money is actually received.
  const accountOptions = () => state.accounts.map(a=>`<option value="${a.id}" ${+a.id===+state.setup.account?"selected":""}>${html(a.name)} · ${html(a.type)}</option>`).join("");
  const referenceField = `<label>Payment reference (optional)<input name="reference" maxlength="100" placeholder="Cash or transaction reference"></label>`;
  function paymentFields(balance){
    return `<div class="grid"><label>${balance ? "Amount received" : "Deposit received"}<input type="text" name="amount" value="${shown(balance)}" required inputmode="decimal" autocomplete="off"></label>
      <label>Receive into<select name="account">${accountOptions()}</select></label></div>
      ${referenceField}`;
  }
  // Dates are typed and shown as dd/mm/yyyy, whatever the device's own format is.
  const dmy = iso => iso ? iso.split("-").reverse().join("/") : "";
  const isoDate = text => {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
    if (!m) return "";
    const iso = `${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;
    const date = new Date(iso + "T00:00:00Z");
    return !Number.isNaN(+date) && date.toISOString().startsWith(iso) ? iso : "";
  };
  // "dd/mm/yyyy hh:mm" to its date and time, or null when either part is not real.
  const pickupAt = text => {
    const m = /^(\S+) +(\d{1,2}):(\d{2})$/.exec(text.trim());
    if (!m || !isoDate(m[1]) || +m[2] > 23 || +m[3] > 59) return null;
    return {due:isoDate(m[1]), time:`${m[2].padStart(2,"0")}:${m[3]}`};
  };
  const CALENDAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/></svg>';
  function wireDate(input, picker, edited){
    input.oninput=e=>{
      edited();
      // Add the separators while digits are typed.
      if(e?.inputType?.startsWith("insert")) input.value=input.value
        .replace(/^(\d{2})(\d)$/,"$1/$2").replace(/^(\d{2}\/\d{2})(\d)$/,"$1/$2")
        .replace(/^(\d{2}\/\d{2}\/\d{4})(\d)$/,"$1 $2").replace(/^(\d{2}\/\d{2}\/\d{4} \d{2})(\d)$/,"$1:$2");
      const at=pickupAt(input.value);
      picker.value=at ? `${at.due}T${at.time}` : "";
      input.setCustomValidity("");
    };
    picker.onclick=()=>{ try{ picker.showPicker(); }catch{} };
    picker.onchange=()=>{
      if(!picker.value) return;
      const [date,time]=picker.value.split("T");
      input.value=`${dmy(date)} ${time.slice(0,5)}`;
      input.setCustomValidity("");
      edited();
    };
  }
  function openPopup(title, markup){
    $("#prompt-title").textContent=title;
    $("#prompt-warning").hidden=true;
    const box=$("#prompt-content");
    box.innerHTML=markup;
    if(!popup.open) popup.showModal();
    popup.scrollTop=0;
    return box;
  }
  function pickCustomer(done){
    const box=openPopup("Choose customer",`<div class="stack">
      <input type="search" id="pick-search" aria-label="Search customers" placeholder="Search name or phone">
      <div id="pick-list"><p class="muted">Loading…</p></div>
      <button type="button" class="primary" id="pick-new">＋ New customer</button></div>`);
    const input=$("#pick-search",box), list=$("#pick-list",box);
    const choose=c=>{ done(c); popup.close(); };
    let timer, seq=0;
    const fill=async()=>{
      const run=++seq, q=input.value.trim();
      const {customers}=await api({customers:q});
      if(run!==seq || !list.isConnected) return;
      const rows=customers.map((c,i)=>`<button type="button" class="person" data-pick="${i}"><span><strong>${html(c.full_name)}</strong><small>${html(c.phone||"No phone")}</small></span></button>`);
      // A walk-in can be served without saving a phone number.
      if(q && !customers.some(c=>c.full_name.toLowerCase()===q.toLowerCase()))
        rows.push(`<button type="button" class="person" data-walkin><span><strong>Use “${html(q)}”</strong><small>Walk-in, no phone number</small></span></button>`);
      list.innerHTML=rows.length ? `<div class="rate-card">${rows.join("")}</div>` : '<p class="muted">No customers yet. Add one below.</p>';
      list.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{
        const c=customers[b.dataset.pick];
        choose({customer:c.full_name,phone:c.phone||""});
      });
      const walkin=$("[data-walkin]",list);
      if(walkin) walkin.onclick=()=>choose({customer:q.slice(0,120),phone:""});
    };
    input.oninput=()=>{ clearTimeout(timer); timer=setTimeout(()=>fill().catch(error),250); };
    $("#pick-new",box).onclick=()=>{
      const typed=input.value.trim();
      const form=$("form",openPopup("New customer",`<form class="stack price-form">
        <label>Name<input name="customer" required maxlength="120" autocomplete="off" value="${html(typed)}" placeholder="Customer name"></label>
        <label>Phone<input name="phone" type="tel" required maxlength="30" autocomplete="off" placeholder="+255…"></label>
        <div class="actions"><button type="button">Back</button><button class="primary">Save customer</button></div></form>`));
      $('.actions button[type="button"]',form).onclick=()=>pickCustomer(done);
      form.onsubmit=async e=>{
        e.preventDefault();
        if(busy) return;
        busy=true;
        try{
          const data=values(form);
          const result=await api({},{action:"add_customer",...data});
          choose({customer:result.customer,phone:data.phone.trim()});
        }catch(err){ error(err); }
        finally{ busy=false; }
      };
    };
    fill().catch(error);
  }
  // Price search and tap-to-add, used in the pop-up and on the order screen. Returns a redraw.
  function priceShelf(box, count, add){
    box.innerHTML=`<input type="search" class="price-search" aria-label="Search prices" placeholder="Search garment or service">
      <div class="stack price-list"></div>`;
    const input=$(".price-search",box), list=$(".price-list",box);
    const fill=()=>{
      const q=input.value.trim().toLowerCase(), groups=new Map();
      for(const r of state.rates){
        if(q && !`${r.garment} ${r.service}`.toLowerCase().includes(q)) continue;
        const id=serviceId(r);
        if(!groups.has(id)) groups.set(id,{name:r.service.trim(),rates:[]});
        groups.get(id).rates.push(r);
      }
      list.innerHTML=[...groups.values()].sort((x,y)=>x.name.localeCompare(y.name)).map(g=>`<section><h3 class="rate-group">${html(g.name)}</h3><div class="rate-card">${
        g.rates.map(r=>`<button type="button" class="rate-row" data-rate="${r.id}"><span>${html(r.garment)}</span><strong>${money(r.price)} / ${html(r.unit)}</strong>${
          count(r.id)?`<b class="count">${count(r.id)}</b>`:'<b class="count add">＋</b>'}</button>`).join("")}</div></section>`).join("")
        || `<p class="muted">${state.rates.length?"No matching prices.":"Your price list is empty. Add prices under ⋮ → Price list first."}</p>`;
      list.querySelectorAll("[data-rate]").forEach(b=>b.onclick=()=>{ add(state.rates.find(r=>r.id==b.dataset.rate)); fill(); });
    };
    input.oninput=e=>{ e.stopPropagation(); fill(); };
    input.onkeydown=e=>{ if(e.key==="Enter") e.preventDefault(); };
    fill();
    return fill;
  }
  // Stays open so several garments can be tapped in one go.
  function pickPrices(count, add){
    const box=openPopup("Add garments",`<div class="stack"><div class="stack" id="pick-shelf"></div>
      <div class="actions sticky"><button type="button" class="primary" id="pick-done">Done</button></div></div>`);
    priceShelf($("#pick-shelf",box), count, add);
    $("#pick-done",box).onclick=()=>popup.close();
  }
  function editor(order=null, start={}){
    const requestKey=key(), o=order||start;
    // The Quick setup percentage is the highest discount allowed; none means no limit.
    const set=state.setup, limit=Number(set.discount)||0, percent=order ? 0 : limit;
    const pickupDate=days=>new Date(Date.parse(state.today+"T00:00:00Z")+days*864e5).toISOString().slice(0,10);
    const dueDate=o.due_date||pickupDate(set.days), dueTime=o.pickup_time?.slice(0,5)||set.time;
    show(order ? `Edit ${ticket(o)}`:"New laundry order",`<form id="editor" class="stack">
      <div class="editor-col">
      <h2 class="set-title">Customer</h2><section class="set-card stack">
      <input type="hidden" name="customer" value="${html(o.customer)}"><input type="hidden" name="phone" value="${html(o.phone)}">
      <div id="who"></div>
      <div class="sms-line">
        <label><input type="checkbox" name="sms_enabled" ${Number(o.sms_enabled ?? set.sms)?"checked":""}> Text the customer about this order</label>
        <button type="button" class="help" aria-label="What is this?" aria-expanded="false" aria-controls="sms-help">?</button>
      </div>
      <p class="muted" id="sms-help" hidden>The customer gets a message when the order is received, ready for collection and collected. Each message uses 1 SMS credit.</p>
      </section>
      <h2 class="set-title">Garments & services</h2><section class="set-card stack cart-part">${services}
      <div class="stack" id="lines"></div>
      <button type="button" id="add">＋ Add garments</button></section>
      <h2 class="set-title notes-part">Notes</h2><section class="set-card stack notes-part">
      <label>Care instructions and notes<textarea name="notes" maxlength="600" placeholder="Stains, damage, handling or delivery details">${html(o.notes || (!o.items?.length ? o.garments : ""))}</textarea></label>
      </section>
      </div><div class="editor-col">
      <h2 class="set-title">Pickup</h2><section class="set-card stack">
      ${order ? "" : `<button type="button" class="summary-row" id="pickup-open" aria-expanded="false" aria-controls="pickup-fields"><span id="pickup-summary"></span><strong>Change</strong></button>`}
      <div id="pickup-fields" class="stack"${order ? "" : " hidden"}>
      <div id="due-single"><label>Pickup date and time<span class="date-field">
        <input name="dueText" inputmode="numeric" placeholder="dd/mm/yyyy hh:mm" maxlength="16" autocomplete="off" required value="${dmy(dueDate)} ${dueTime}">
        <input type="datetime-local" id="due-picker" aria-label="Choose pickup date and time" value="${dueDate}T${dueTime}">
        ${CALENDAR}</span></label></div>
      <div id="due-split" class="stack" hidden></div>
      <div class="with-help"><div class="help-line"><label for="rack">Rack or bag number</label>
        <button type="button" class="help" aria-label="What is this?" aria-expanded="false" aria-controls="rack-help">?</button></div>
        <p class="muted help-text" id="rack-help" hidden>The label on the bag, shelf or rail where you keep these clothes, so you can find them at pickup. Optional.</p>
        <input id="rack" name="rack" maxlength="50" value="${html(o.rack)}" placeholder="e.g. A12"></div>
      </div>
      </section>
      <h2 class="set-title pay-part">Payment</h2><section class="set-card stack pay-part">
      ${+o.discount ? "" : `<button type="button" class="link add-extra" id="add-discount">＋ Add discount${limit ? ` (up to ${limit}%)` : ""}</button>`}
      <label id="discount-field"${+o.discount ? "" : " hidden"}>Discount (${html(o.currency||state.currency)})<input type="text" name="discount" value="${shown(o.discount)}" inputmode="decimal" autocomplete="off"><small id="discount-limit"></small></label>
      ${order?pair("Already paid",money(o.paid,o.currency)):`<label>Deposit received<input type="text" name="amount" value="${shown(0)}" required inputmode="decimal" autocomplete="off"></label>
      <label class="wallet-use" id="wallet-line" hidden><input type="checkbox" name="wallet" value="1"> <span></span></label>
      <div class="stack" id="pay-into" hidden><label>Receive into<select name="account">${accountOptions()}</select></label>${referenceField}</div>`}
      <p class="muted" id="split-note" hidden></p>
      <div class="box stack"><div id="subtotal"></div><h3 id="total"></h3><div id="wallet-sums"></div><div id="due"></div></div></section>
      <div class="actions sticky pay-part"><button class="primary">${order?"Save changes":"Receive order"}</button></div></div>
      <aside class="editor-col" id="shelf" aria-label="Price list"></aside></form>`, true);
    const form=$("#editor"), lines=$("#lines");
    // What the chosen customer already has in their wallet, in cents.
    let wallet=0, walletPhone=null;
    const loadWallet=async phone=>{
      if(order || !walletOn() || phone===walletPhone) return;
      walletPhone=phone; wallet=0;
      const result=phone ? await api({wallet:phone}) : {balance:0};
      if(phone!==walletPhone || !form.isConnected) return;
      wallet=cents(result.balance);
      $("#wallet-line").hidden=!wallet;
      form.elements.wallet.checked=false;
      $("#wallet-line span").innerHTML=`Use wallet balance (${money(wallet/100,o.currency)})`;
      calculate();
    };
    const who=()=>{
      const name=form.elements.customer.value, phone=form.elements.phone.value;
      $("#who").innerHTML=name
        ? `<div class="chosen"><span><strong>${html(name)}</strong><small>${html(phone||"No phone number")}</small></span><button type="button" class="link" id="choose">Change</button></div>`
        : '<button type="button" id="choose" class="choose">＋ Choose customer</button>';
      $("#choose").onclick=()=>pickCustomer(c=>{ form.elements.customer.value=c.customer; form.elements.phone.value=c.phone; who(); calculate(); loadWallet(c.phone).catch(error); });
    };
    who();
    form.querySelectorAll(".help").forEach(button=>button.onclick=()=>{
      const help=document.getElementById(button.getAttribute("aria-controls"));
      help.hidden=!help.hidden;
      button.setAttribute("aria-expanded",String(!help.hidden));
    });
    if($("#add-discount")) $("#add-discount").onclick=e=>{
      $("#discount-field").hidden=false;
      e.currentTarget.remove();
      // The usual percentage is filled in only once a discount is asked for.
      autoDiscount=percent>0;
      calculate();
      form.elements.discount.select();
    };
    const dueText=form.elements.dueText, duePicker=$("#due-picker");
    wireDate(dueText, duePicker, ()=>{ autoDue=false; });
    const itemValues = row=>Object.fromEntries([...row.querySelectorAll("[name]")].map(e=>[e.name,e.name==="price"?plain(e.value):e.value]));
    let drawShelf=()=>{};
    // Services sharing a number of days stay together; each different number is its own order.
    let split=null, splitKey="";
    const typed=new Map(); // pickup dates the user changed, by number of days
    const daysFor=id=>Number(set.services[id] ?? set.days);
    const splitOrders=()=>{
      const groups=new Map();
      for(const row of lines.children){
        const line=itemValues(row), days=daysFor(serviceId(line)), id=String(days);
        if(!groups.has(id)) groups.set(id,{id,days,services:new Set(),rows:[]});
        groups.get(id).services.add(line.service.trim()||"Other");
        groups.get(id).rows.push(row);
      }
      split=!order && groups.size>1 ? [...groups.values()].sort((a,b)=>a.days-b.days).map(g=>({...g,name:[...g.services].join(", ")})) : null;
      $("#due-single").hidden=Boolean(split);
      dueText.disabled=Boolean(split);
      $("#split-note").hidden=!split;
      $(".actions.sticky button",form).textContent=order?"Save changes":split?`Receive ${split.length} orders`:"Receive order";
      const box=$("#due-split");
      box.hidden=!split;
      if(!split){ splitKey=""; box.innerHTML=""; return; }
      $("#split-note").textContent=`${split.length} orders will be created, one for each pickup day. A discount is shared between them, and a deposit goes to the earliest pickup first.`;
      const signature=JSON.stringify(split.map(g=>[g.id,g.name]));
      if(signature===splitKey) return;
      splitKey=signature;
      box.innerHTML=split.map(g=>{
        const value=typed.get(g.id) ?? `${dmy(pickupDate(g.days))} ${set.time}`, at=pickupAt(value);
        return `<label>${html(g.name)} pickup<span class="date-field">
          <input data-due="${html(g.id)}" inputmode="numeric" placeholder="dd/mm/yyyy hh:mm" maxlength="16" autocomplete="off" required value="${html(value)}">
          <input type="datetime-local" class="due-picker" aria-label="Choose ${html(g.name)} pickup" value="${at ? `${at.due}T${at.time}` : ""}">${CALENDAR}</span></label>`;
      }).join("");
      box.querySelectorAll("[data-due]").forEach(input=>wireDate(input, input.nextElementSibling, ()=>setTimeout(()=>typed.set(input.dataset.due,input.value))));
    };
    const pickupToggle=$("#pickup-open");
    const openPickup=open=>{
      if(!pickupToggle) return;
      $("#pickup-fields").hidden=!open;
      pickupToggle.setAttribute("aria-expanded",String(open));
      $("strong",pickupToggle).textContent=open?"Hide":"Change";
      summarisePickup();
    };
    const summarisePickup=()=>{
      if(!pickupToggle) return;
      const dates=split ? [...form.querySelectorAll("[data-due]")].map(i=>i.value) : [dueText.value];
      $("#pickup-summary").textContent=dates.join("\n") || "Set the date";
    };
    if(pickupToggle) pickupToggle.onclick=()=>openPickup($("#pickup-fields").hidden);
    // Filled in from Quick setup until the user types their own value.
    let autoDiscount=false, autoDue=!order;
    form.elements.discount.addEventListener("input",()=>{ autoDiscount=false; });
    const calculate=()=>{
      let subtotal=0;
      for(const row of lines.children){
        const line=itemValues(row);
        const amount=Math.round(cents(line.qty)*cents(line.price)/100);
        subtotal+=amount;
        $(".lineTotal",row).innerHTML=money(amount/100,o.currency);
        $(".lineName",row).textContent=line.garment || "New garment";
        $(".lineInfo",row).innerHTML=[html(line.service), +line.price ? `${money(line.price,o.currency)} / ${html(line.unit)}` : ""].filter(Boolean).join(" · ");
        $("[name=qty]",row).step=line.unit==="pc"?"1":"0.01";
        $("[name=qty]",row).min=line.unit==="pc"?"1":"0.01";
      }
      // Shillings and francs are not paid in fractions.
      const step=/^(TZS|UGX|RWF|BIF)$/.test(o.currency||state.currency) ? 100 : 1;
      const highest=Math.round(subtotal*limit/100/step)*step;
      if(autoDiscount) form.elements.discount.value=shown(highest/100);
      // An older, larger discount may stay while the order does not shrink.
      const given=cents(plain(form.elements.discount.value));
      const kept=order && given<=cents(o.discount) && subtotal>=cents(o.total)+cents(o.discount);
      const tooMuch=limit>0 && !kept && given>highest;
      form.elements.discount.setCustomValidity(tooMuch ? `The highest discount allowed is ${limit}%.` : "");
      $("#discount-limit").innerHTML=limit ? `Up to ${money(highest/100,o.currency)} (${limit}%)` : "";
      $("#discount-limit").className=tooMuch ? "danger" : "";
      if(autoDue && lines.children.length){
        const days=Math.max(...[...lines.children].map(row=>Number(set.services[serviceId(itemValues(row))] ?? set.days)));
        form.elements.dueText.value=`${dmy(pickupDate(days))} ${set.time}`;
        $("#due-picker").value=`${pickupDate(days)}T${set.time}`;
      }
      const total=subtotal-cents(plain(form.elements.discount.value));
      // A new order: cash first, then the wallet; cash beyond the total is kept for the customer.
      const received=order ? 0 : cents(plain(form.elements.amount.value));
      const extra=order ? 0 : Math.max(0,received-Math.max(0,total));
      const used=!order && form.elements.wallet.checked ? Math.max(0,Math.min(wallet,total-received)) : 0;
      const due=order ? total-cents(o.paid) : total-(received-extra)-used;
      if(!order){
        const needsPhone=extra>0 && !form.elements.phone.value;
        form.elements.amount.setCustomValidity(extra && !walletOn() ? "The deposit is more than the order total." : needsPhone ? "Choose a customer with a phone number to keep the extra money." : "");
        $("#wallet-sums").innerHTML=(used ? pair("From wallet",money(used/100,o.currency)) : "")+(extra && walletOn() ? pair("Kept in wallet",money(extra/100,o.currency)) : "");
      }
      if($("#pay-into")) $("#pay-into").hidden=!cents(plain(form.elements.amount.value));
      $("#subtotal").innerHTML=pair("Subtotal",money(subtotal/100,o.currency));
      $("#total").innerHTML=pair("Total",money(total/100,o.currency));
      $("#due").innerHTML=pair("Balance",money(due/100,o.currency));
      $("#due").className=due<0?"danger":"";
      splitOrders();
      summarisePickup();
      drawShelf();
    };
    const addLine=(item={}, rate="")=>{
      const row=document.createElement("section");
      row.className="box stack line";
      if(rate) row.dataset.rate=rate;
      row.innerHTML=`<div class="pair"><span><strong class="lineName"></strong><small class="lineInfo"></small></span><strong class="lineTotal"></strong></div>
        <div class="pair"><label class="qty">Quantity<input name="qty" type="number" max="1000" inputmode="decimal" required value="${html(+item.qty||1)}"></label>
          <button type="button" class="link remove">Remove</button></div>
        <details${item.garment?"":" open"}><summary>Edit details</summary><div class="stack">
          ${basicFields(item)}<div class="grid">${units(item.unit)}${price(item)}</div>
          <label>Colour, brand or marks<input name="details" maxlength="160" value="${html(item.details)}" placeholder="Blue, embroidered collar…"></label></div></details>`;
      lines.append(row);
      $(".remove",row).onclick=()=>{ row.remove(); calculate(); };
      calculate();
      return row;
    };
    const fromRate=id=>lines.querySelector(`[data-rate="${id}"]`);
    const picker=[
      id=>Number(fromRate(id)?.querySelector("[name=qty]").value||0),
      rate=>{
        const row=fromRate(rate.id);
        if(row){ const qty=$("[name=qty]",row); qty.value=Number(qty.value)+1; calculate(); }
        else addLine({garment:rate.garment,service:rate.service,unit:rate.unit,price:rate.price,qty:1},rate.id);
      }];
    $("#add").onclick=()=>pickPrices(...picker);
    (o.items||[]).forEach(item=>addLine(item, state.rates.find(r=>r.garment===item.garment && r.service===item.service && r.unit===item.unit && +r.price===+item.price)?.id));
    drawShelf=priceShelf($("#shelf"), ...picker);
    calculate();
    loadWallet(form.elements.phone.value).catch(error);
    form.oninput=calculate;
    // A missing value inside a closed line has to be shown before the browser can point at it.
    form.addEventListener("invalid",e=>{
      const d=e.target.closest("details"); if(d) d.open=true;
      if(e.target.closest("#pickup-fields")) openPickup(true);
    },true);
    form.onsubmit=e=>{
      e.preventDefault();
      const data=values(form);
      if(!split){ Object.assign(data, pickupAt(data.dueText)); delete data.dueText; }
      if(!data.customer) return error(new Error("Choose a customer."));
      if(!lines.children.length) return error(new Error("Add at least one garment."));
      data.sms_enabled = form.elements.sms_enabled.checked;
      const invalid=input=>{ input.setCustomValidity("Enter the date and time as dd/mm/yyyy hh:mm."); input.reportValidity(); };
      const whole={...data,action:order?"edit":"create",id:o.id,revision:o.revision,key:requestKey};
      if(!split){
        if(!data.due) return invalid(dueText);
        return save({...whole,items:[...lines.children].map(itemValues)});
      }
      const parts=[];
      for(const group of split){
        const input=[...form.querySelectorAll("[data-due]")].find(i=>i.dataset.due===group.id), at=pickupAt(input.value);
        if(!at) return invalid(input);
        parts.push({...at, items:group.rows.map(itemValues)});
      }
      save({...whole,parts});
    };
  }

  function receipt(o){
    const due=cents(o.total)-cents(o.paid);
    const fmt=n=>money(n,o.currency);
    return `<div class="stack">
      <div class="pair"><strong>${html(o.customer)}</strong>${badge(o.stage)}</div>
      ${o.phone?`<a href="tel:${html(o.phone)}">${html(o.phone)}</a>`:""}
      ${pair("Pickup",pickup(o))}
      ${o.rack?pair("Rack / bag",html(o.rack)):""}
      ${o.items.map(i=>`<div class="row">${pair(`${html(i.garment)} · ${html(i.service)}`,fmt(i.amount))}
        <small>${Number(i.qty)} ${html(i.unit)} × ${fmt(i.price)}</small>
        ${i.details?`<small>${html(i.details)}</small>`:""}</div>`).join("")||`<p class="pre">${html(o.garments)}<br>Legacy ticket · no prices recorded</p>`}
      ${o.notes?`<p class="pre">${html(o.notes)}</p>`:""}
      ${+o.stage===4 ? "<strong>Cancelled · no balance due</strong>" : `<div class="box">
      ${+o.discount ? pair("Discount","− "+fmt(o.discount)):""}
      ${pair("Total",fmt(o.total))}${pair("Received",fmt(o.paid))}
      <h3>${pair("Balance",fmt(due/100))}</h3></div>`}
    </div>`;
  }
  // A4 printing: the PDF in a modal. Phones that cannot show a PDF in a page see the same sheet, ready to print.
  async function a4(o,tags){
    const address=format=>`/api/laundry.php?business=${state.bid}&document=${o.id}&tags=${tags?1:""}&format=${format}`;
    const fetched=async format=>{
      const response=await fetch(address(format),{cache:"no-store"});
      if(!response.ok) throw new Error("Could not prepare the printout.");
      return response.blob();
    };
    const box=openPopup(`${tags?"Tags":"Receipt"} ${ticket(o)}`,`<div class="stack a4">
      <iframe title="A4 printout"></iframe>
      <div class="actions"><a class="action-link" download="${html(ticket(o))}${tags?"-tags":""}.pdf">Download PDF</a><button type="button" class="primary" disabled>Print</button></div></div>`);
    const frame=$("iframe",box), link=$("a",box), button=$("button",box);
    const pdf=URL.createObjectURL(await fetched("pdf"));
    link.href=pdf;
    frame.onload=()=>{ button.disabled=false; };
    frame.src=navigator.pdfViewerEnabled ? pdf : URL.createObjectURL(await fetched("html"));
    button.onclick=()=>{ frame.contentWindow.focus(); frame.contentWindow.print(); };
  }
  async function print(o,tags){
    if(state.printer==="a4") return a4(o,tags).catch(error);
    const root=$("#print");
    root.innerHTML=tags ? (o.items.length?o.items:[{garment:o.garments,qty:1,unit:"pc"}]).map((line,index)=>{
      const count=line.unit==="pc"?Number(line.qty):1;
      return Array.from({length:count},(_,n)=>`<div class="tag">
        <small>${html(state.name)}</small><strong>${ticket(o)} · ${index+1}.${n+1}</strong>
        <p>${html(line.garment)} ${line.unit==="kg"?`${+line.qty} kg`:""} · ${html(line.service)}</p>
        <p>${html(line.details)}</p><p>${pickup(o)} · ${html(o.rack)}</p></div>`).join("");
    }).join("") : `<h2>${html(state.name)}</h2><h3>Laundry · ${ticket(o)}</h3>
      <p>Received ${html(o.created_at)}</p>${receipt(o)}
      ${o.events.filter(e=>+e.amount).map(e=>`<p>${html(e.created_at)} · ${html(e.account||"Wallet")} · ${money(e.amount,o.currency)}</p>`).join("")}
      ${o.qr?`<div class="track"><img src="${html(o.qr)}" alt="QR code"><br><small>Scan to check your order status<br>${html(o.track)}</small></div>`:""}
      <div class="tag">Bring this ticket when collecting your order.</div>`;
    // The QR picture must be ready before the print window takes the page.
    await $("img",root)?.decode().catch(()=>{});
    sheet.close();
    window.print();
    sheet.showModal();
  }
  async function payment(o,remaining){
    const requestKey=key();
    const wallet=cents((o.phone && walletOn() ? await api({wallet:o.phone}) : {balance:0}).balance);
    show(`Payment · ${ticket(o)}`,`<form class="stack">
      <h3>${html(o.customer)}</h3>${pair("Outstanding",money(remaining,o.currency))}
      ${wallet ? `<label class="wallet-use"><input type="checkbox" name="wallet" value="1"> <span>Use wallet balance (${money(wallet/100,o.currency)})</span></label>` : ""}
      ${paymentFields(remaining)}
      <div id="wallet-sums"></div>
      <small>Record only payments you have received. This posts to Bank &amp; Cash.</small>
      <div class="actions"><button type="button">Back</button><button class="primary">Record payment</button></div>
    </form>`);
    const form=$("form",content);
    $("button",form).onclick=()=>detail(o.id).catch(error);
    const owing=cents(remaining), amount=form.elements.amount;
    const sums=()=>{
      const received=cents(plain(amount.value)), use=form.elements.wallet?.checked;
      const used=use ? Math.max(0,Math.min(wallet,owing-received)) : 0;
      const extra=Math.max(0,received-owing);
      amount.setCustomValidity(extra && !walletOn() ? "The amount is more than what is owed." : extra && !o.phone ? "Add the customer's phone number to this order to keep the extra money." : "");
      $("#wallet-sums").innerHTML=(used ? pair("From wallet",money(used/100,o.currency)) : "")
        +(extra && walletOn() ? pair("Kept in wallet",money(extra/100,o.currency)) : "")
        +(used+received<owing ? pair("Still owing",money((owing-used-received)/100,o.currency)) : "");
    };
    // Ticking the wallet leaves only the rest to take in cash.
    if(form.elements.wallet) form.elements.wallet.onchange=()=>{
      amount.value=shown((form.elements.wallet.checked ? Math.max(0,owing-wallet) : owing)/100);
      sums();
    };
    form.oninput=sums;
    form.onsubmit=e=>{
      e.preventDefault();
      save({...values(form),action:"pay",key:requestKey,id:o.id,revision:o.revision});
    };
  }
  function notifications(o){
    const labels = {
      queued: "Waiting to send", accepted: "Accepted by MegaSMS",
      sending: "Sending · 1 credit reserved",
      unknown: "Gateway result unclear · 1 credit held for SaaS review",
      no_credit: "Not sent · top up your SMS wallet",
      no_gateway: "Not sent · configure MegaSMS",
      no_phone: "Not sent · valid mobile number required",
      rejected: "Gateway rejected the message · credit returned",
      opted_out: "Customer SMS disabled", superseded: "Order changed before sending"
    };
    const rows = (o.sms || []).map(n=>{
      const current = Number(n.milestone) === Number(o.stage) && Number(o.sms_enabled);
      const retry = current && ["queued","no_credit","no_gateway","rejected","no_phone"].includes(n.status);
      const tone = n.status === "accepted" ? "green" : retry || n.status==="unknown" ? "danger" : "muted";
      return `<div class="sms-row">
        <details><summary>${stages[n.milestone]} · <span class="${tone}">${html(labels[n.status] || n.status)}</span></summary>
        <small>${html(n.updated_at)} · ${html(n.recipient || "No recipient")}</small>
        <p>${html(n.message)}</p>
        ${n.provider_id ? "<small>Gateway reference: "+html(n.provider_id)+"</small>" : ""}</details>
        ${retry ? '<button class="link" data-sms="'+n.id+'">Retry SMS</button>' : ""}
      </div>`;
    }).join("");
    return rows ? '<section class="box"><h3>Customer SMS</h3>'+rows+'</section>' : "";
  }
  // After one form made several orders: each with its own number, date and balance.
  async function created(ids){
    const orders=[];
    for(const id of ids) orders.push((await api({id})).order);
    show(`${orders.length} orders received`,`<div class="stack"><p class="muted">Each pickup date has its own order number. Tap one to print its receipt or tags.</p>
      <div class="rate-card">${orders.map(o=>`<button type="button" class="person" data-made="${o.id}">
        <span><strong>${html(ticket(o))} · ${html([...new Set(o.items.map(i=>i.service))].join(", "))}</strong><small>${pickup(o)}</small></span>
        <span><strong>${money(o.total,o.currency)}</strong><small>${+o.paid ? money(o.paid,o.currency)+" paid" : "Not paid"}</small></span></button>`).join("")}</div></div>`, true);
    content.querySelectorAll("[data-made]").forEach(b=>b.onclick=()=>detail(b.dataset.made).catch(error));
  }
  // A yes-or-no question in the app's own pop-up.
  function ask(title,message,yes,done){
    const box=openPopup(title,`<div class="stack price-form"><p class="muted">${message}</p>
      <div class="actions"><button type="button">Back</button><button type="button" class="primary">${yes}</button></div></div>`);
    const [no,ok]=box.querySelectorAll(".actions button");
    no.onclick=()=>popup.close();
    ok.onclick=done;
  }
  function collectForm(o){
    const requestKey=key();
    const box=openPopup(`Collect ${ticket(o)}`,`<form class="stack price-form">
      <p class="muted">${html(o.garments)}</p>
      <label>Who received the garments?<input name="collector" required maxlength="120" autocomplete="off" value="${html(o.customer)}"></label>
      <div class="actions"><button type="button">Back</button><button class="primary">Confirm collection</button></div></form>`);
    const form=$("form",box);
    $('.actions button[type="button"]',form).onclick=()=>popup.close();
    form.onsubmit=e=>{
      e.preventDefault();
      const collector=form.elements.collector.value.trim();
      if(!collector){ form.elements.collector.value=""; form.reportValidity(); return; }
      save({action:"advance",collector,id:o.id,revision:o.revision,key:requestKey});
    };
  }
  function cancelForm(o){
    const requestKey=key(), paid=cents(o.paid);
    // Money taken from the wallet goes back there; only the rest is handed back as cash.
    const fromWallet=cents(o.events.filter(e=>!e.account && +e.amount).reduce((sum,e)=>sum+Number(e.amount),0));
    const cash=paid-fromWallet;
    const box=openPopup(`Cancel ${ticket(o)}?`,`<form class="stack price-form">
      <p class="muted">This closes ${html(o.customer)}'s order. It cannot be reopened.</p>
      ${cash>0 ? `<div class="box">${pair("Give back to the customer",money(cash/100,o.currency))}</div>` : ""}
      ${fromWallet>0 ? `<div class="box">${pair("Returned to their wallet",money(fromWallet/100,o.currency))}</div>` : ""}
      <label>Reason<textarea name="reason" required maxlength="180" rows="3" placeholder="Why is this order cancelled?"></textarea></label>
      <div class="actions"><button type="button">Keep order</button><button class="danger">Cancel order</button></div></form>`);
    const form=$("form",box);
    $('.actions button[type="button"]',form).onclick=()=>popup.close();
    form.onsubmit=e=>{
      e.preventDefault();
      const reason=form.elements.reason.value.trim();
      if(!reason){ form.elements.reason.value=""; form.reportValidity(); return; }
      save({action:"cancel",reason,id:o.id,revision:o.revision,key:requestKey});
    };
  }
  async function detail(id){
    const {order:o}=await api({id});
    const stage=Number(o.stage), remaining=(cents(o.total)-cents(o.paid))/100;
    const open=stage<3;
    show(ticket(o),`<div class="stack">
      ${receipt(o)}
      ${open ? `<div class="actions">
        <button id="edit">Edit order</button>
        ${remaining>0?`<button id="payment" class="primary">Record payment</button>`:""}
        ${stage===2 && remaining>0 ? "" : `<button class="primary" id="advance">${["Start cleaning","Mark ready","Collect order"][stage]}</button>`}
        </div>`:""}
      ${stage===2 && remaining>0?`<p class="muted">Settle the balance before handing over this order.</p>`:""}
      <div class="actions">
        <button id="receipt">Print receipt</button>
        ${o.whatsapp?`<a class="action-link" href="${html(o.whatsapp)}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>`:""}
        ${open?`<button id="tags">Print tags</button>`:""}
        ${stage===2?`<button id="copy">Copy pickup message</button>`:""}
      </div>
      ${notifications(o)}
      <h3>Order history</h3>
      ${o.events.map(e=>`<div class="row"><strong>${html(e.description)}</strong>
        ${+e.amount ? `${pair(html(e.account||"Wallet"),money(e.amount,o.currency))}<small>${html(e.reference||"")}</small>`:""}
        <small>${html(e.created_at)} · ${html(e.full_name||"Staff")}</small></div>`).join("")||`<small>Received ${html(o.created_at)}</small>`}
      ${open && state.admin?`<button class="danger" id="cancel">Cancel order</button>`:""}
    </div>`, true);
    back=returnTo;
    $("#receipt").onclick=()=>print(o,false);
    content.querySelectorAll("[data-sms]").forEach(btn=>btn.onclick=()=>{
      const n = o.sms.find(row=>String(row.id)===btn.dataset.sms);
      ask("Send SMS?",`Send the current status of ${html(ticket(o))} to <strong>${html(o.phone || "the customer")}</strong>. This uses 1 SMS credit.`,"Send SMS",
        ()=>save({action:"retry_sms",id:o.id,sms_id:n.id,attempts:n.attempts}));
    });
    if(!open)return;
    $("#edit").onclick=()=>editor(o);
    $("#tags").onclick=()=>{
      const count=o.items.reduce((sum,l)=>sum+(l.unit==="pc"?Number(l.qty):1),0);
      if (count<=50) return print(o,true);
      ask(`Print ${count} tags?`,`${html(ticket(o))} has ${count} pieces, so ${count} tags will be printed.`,"Print tags",
        ()=>{ popup.close(); print(o,true); });
    };
    if($("#payment"))$("#payment").onclick=()=>payment(o,remaining).catch(error);
    const change=(action,more)=>save({action,...more,id:o.id,revision:o.revision,key:key()});
    if($("#advance"))$("#advance").onclick=()=>stage===2 ? collectForm(o) : change("advance",{});
    if($("#cancel"))$("#cancel").onclick=()=>cancelForm(o);
    if($("#copy"))$("#copy").onclick=async e=>{
      const text=`Hello ${o.customer}, your order ${ticket(o)} is ready for pickup at ${state.name}. Balance: ${o.currency} ${remaining.toLocaleString("en-US")}.`;
      try { await navigator.clipboard.writeText(text);e.target.textContent="Copied"; }
      catch { prompt("Copy pickup message",text); }
    };
  }
  load().then(() => {
    if (new URLSearchParams(location.search).has("new")) {
      history.replaceState(null,"",location.pathname);
      editor();
    }
  }).catch(error);
})();
