(function laundry(){
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const sheet = $("#sheet"), content = $("#content");
  const stages = ["Received", "Cleaning", "Ready", "Collected", "Cancelled"];
  let back = null; // where closing the sheet returns to
  let state, filter = "open", offset = 0, loading = 0, busy = false, timer;
  const html = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = (amount, currency=state.currency) => `${html(currency)} ${Number(amount).toLocaleString("en-US",{maximumFractionDigits:2})}`;
  const cents = n => Math.round(Number(n || 0)*100);
  const ticket = id => "L-" + String(id).padStart(5,"0");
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
      if (data.action === "add_customer") await directory();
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
    for (const id of ["new","rates","customers","report"]) $("#"+id).disabled = false;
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
        <span><strong>${html(o.customer)}</strong><small>${ticket(o.id)} ${html(o.phone)}</small></span>
        <span>${html(o.garments)}${o.rack ? `<small>Rack ${html(o.rack)}</small>`:""}</span>
        <span class="${+o.overdue?"danger":""}">${pickup(o)}${+o.overdue?"<small class='danger'>Overdue</small>":""}</span>
        ${badge(o.stage)}
        <span>${+o.stage===4?"—":`<strong>${due ? money(due/100,o.currency) : +o.total ? "Paid" : "Unpriced"}</strong><small>${money(o.total,o.currency)} total</small>`}</span>
      </button>`;
    }).join("") || `<p class="empty">${$("#search").value || filter!=="open" ? "No matching orders." : "No open orders. Choose New order to receive garments."}</p>`;
    $("#pages").hidden = !offset && !state.more;
    $("#prev").disabled=!offset;
    $("#next").disabled=!state.more;
    $("#page").textContent=`${offset+1}–${offset+state.orders.length}`;
  }
  const refresh=()=>load().catch(error);
  document.querySelectorAll("[data-filter]").forEach(btn=>btn.onclick=()=>{
    filter=btn.dataset.filter; offset=0;
    if (btn.closest(".metrics")) $("#search").value="";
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
        <span><strong>${html(c.customer)}</strong><small>${html(c.phone||"No phone")} · ${+c.orders ? `${Number(c.orders)} order${+c.orders===1?"":"s"}` : "No orders yet"}</small></span>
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
      <div class="box stack">
        ${pair("Phone",html(c.phone||"Not saved"))}${pair("Orders",Number(c.orders))}${pair("Open orders",Number(c.open_orders))}
        ${pair("Paid",money(c.paid,currency))}${pair("Owing",money(c.balance,currency))}
        ${c.last_visit ? pair("Last visit",day(c.last_visit)) : ""}
      </div>
      <button class="primary" id="person-order">New order</button>
      ${+c.orders ? '<button id="person-orders">View orders</button>' : ""}
      ${c.phone ? `<a class="action-link" href="tel:${html(c.phone)}">Call</a>` : ""}
    </div>`, true);
    $("#person-order").onclick=()=>editor(null,{customer:c.customer,phone:c.phone});
    back = () => directory().catch(error);
    if($("#person-orders")) $("#person-orders").onclick=()=>{
      sheet.close(); filter="all"; offset=0;
      $("#search").value=c.phone||c.customer;
      refresh();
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
  function paymentFields(balance){
    return `<div class="grid"><label>${balance ? "Amount received" : "Deposit received"}<input type="text" name="amount" value="${shown(balance)}" required inputmode="decimal" autocomplete="off"></label>
      <label>Receive into<select name="account">${state.accounts.map(a=>`<option value="${a.id}">${html(a.name)} · ${html(a.type)}</option>`).join("")}</select></label></div>
      <label>Payment reference (optional)<input name="reference" maxlength="100" placeholder="Cash or transaction reference"></label>`;
  }
  function editor(order=null, start={}){
    const requestKey=key(), o=order||start;
    show(order ? `Edit ${ticket(o.id)}`:"New laundry order",`<form id="editor" class="stack">
      <h3>Customer</h3>
      <div class="grid"><label>Name<input name="customer" autocomplete="off" value="${html(o.customer)}" required maxlength="120" placeholder="Find or add"></label>
      <label>Phone<input name="phone" type="tel" value="${html(o.phone)}" maxlength="30" placeholder="+255…"></label></div>
      <div id="matches" hidden></div>
      <label class="sms-switch box"><input type="checkbox" name="sms_enabled" ${Number(o.sms_enabled ?? 1)?"checked":""}>
        <span>Text the customer about this order
        <small>Received, ready for collection and collected. Each message uses 1 vendor SMS credit. Only enable this for customers who want updates.</small></span>
      </label>
      <div class="grid"><label>Pickup date<input name="due" type="date" required value="${o.due_date||state.tomorrow}"></label>
      <label>Pickup time<input name="time" type="time" required value="${o.pickup_time?.slice(0,5)||"17:00"}"></label></div>
      <label>Rack or bag number<input name="rack" maxlength="50" value="${html(o.rack)}" placeholder="e.g. A12"></label>
      <h3>Garments & services</h3>${services}
      <div class="stack" id="lines"></div>
      <button type="button" id="add">＋ Add another line</button>
      <label>Care instructions and notes<textarea name="notes" maxlength="600" placeholder="Stains, damage, handling or delivery details">${html(o.notes || (!o.items?.length ? o.garments : ""))}</textarea></label>
      <div class="grid"><label>Discount (${html(o.currency||state.currency)})<input type="text" name="discount" value="${shown(o.discount)}" inputmode="decimal" autocomplete="off"></label>
      <label>Subtotal<strong id="subtotal"></strong></label></div>
      ${order?pair("Already paid",money(o.paid,o.currency)):paymentFields(0)}
      <div class="box stack"><h3 id="total"></h3><div id="due"></div></div>
      <div class="actions sticky"><button class="primary">${order?"Save changes":"Receive order"}</button></div></form>`);
    const form=$("#editor"), lines=$("#lines");
    const itemValues = row=>Object.fromEntries([...row.querySelectorAll("[name]")].map(e=>[e.name,e.name==="price"?plain(e.value):e.value]));
    const calculate=()=>{
      let subtotal=0;
      for(const row of lines.children){
        const line=itemValues(row);
        const amount=Math.round(cents(line.qty)*cents(line.price)/100);
        subtotal+=amount;
        $(".lineTotal",row).innerHTML=money(amount/100,o.currency);
        $("[name=qty]",row).step=line.unit==="pc"?"1":"0.01";
        $("[name=qty]",row).min=line.unit==="pc"?"1":"0.01";
      }
      const total=subtotal-cents(plain(form.elements.discount.value));
      const due=total-cents(o.paid||plain(form.elements.amount?.value));
      $("#subtotal").innerHTML=money(subtotal/100,o.currency);
      $("#total").innerHTML=pair("Total",money(total/100,o.currency));
      $("#due").innerHTML=pair("Balance",money(due/100,o.currency));
      $("#due").className=due<0?"danger":"";
    };
    const addLine=(item={})=>{
      const row=document.createElement("section");
      row.className="box stack";
      row.innerHTML=`<div class="pair"><strong class="lineTotal"></strong><button type="button" class="link">Remove</button></div>
        ${state.rates.length?`<label>Apply saved rate<select class="preset"><option value="">Custom price</option>${state.rates.map(r=>`<option value="${r.id}">${html(r.garment)} · ${html(r.service)} · ${money(r.price)} / ${r.unit}</option>`).join("")}</select></label>`:""}
        ${basicFields(item)}<div class="three"><label>Quantity<input name="qty" type="number" max="1000" inputmode="decimal" required value="${html(+item.qty||1)}"></label>
        ${units(item.unit)}${price(item)}</div>
        <label>Colour, brand or marks<input name="details" maxlength="160" value="${html(item.details)}" placeholder="Blue, embroidered collar…"></label>`;
      lines.append(row);
      $("button",row).onclick=()=>{if(lines.children.length>1){row.remove();calculate();}else error(new Error("Keep at least one line."));};
      const select=$(".preset",row);
      if(select) select.onchange=()=>{
        const r=state.rates.find(r=>r.id==select.value);
        if(!r)return;
        for(const k of ["garment","service","price","unit"]) $(`[name=${k}]`,row).value=k==="price"?grouped(Number(r[k])):r[k];
        calculate();
      };
      calculate();
    };
    (o.items?.length?o.items:[{}]).forEach(addLine);
    $("#add").onclick=()=>{addLine();$("input",lines.lastElementChild).focus();};
    form.oninput=calculate;
    let searchTimer,sequence=0;
    for(const field of [form.elements.customer,form.elements.phone]){
      field.oninput=()=>{
        const seq=++sequence, q=field.value.trim(), matches=$("#matches");
        matches.hidden=true;clearTimeout(searchTimer);
        if(q.length<2)return;
        searchTimer=setTimeout(async()=>{
          try{
            const {customers}=await api({customers:q});
            if(seq!==sequence || !form.isConnected)return;
            matches.replaceChildren(...customers.map(c=>{
              const b=document.createElement("button");
              b.type="button";b.textContent=`${c.full_name} ${c.phone||""}`;
              b.onclick=()=>{form.elements.customer.value=c.full_name;form.elements.phone.value=c.phone||"";matches.hidden=true;};
              return b;
            }));
            matches.hidden=!customers.length;
          }catch(err){error(err);}
        },250);
      };
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const data=values(form);
      data.sms_enabled = form.elements.sms_enabled.checked;
      save({...data,action:order?"edit":"create",id:o.id,revision:o.revision,key:requestKey,items:[...lines.children].map(itemValues)});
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
  function print(o,tags){
    const root=$("#print");
    root.innerHTML=tags ? (o.items.length?o.items:[{garment:o.garments,qty:1,unit:"pc"}]).map((line,index)=>{
      const count=line.unit==="pc"?Number(line.qty):1;
      return Array.from({length:count},(_,n)=>`<div class="tag">
        <small>${html(state.name)}</small><strong>${ticket(o.id)} · ${index+1}.${n+1}</strong>
        <p>${html(line.garment)} ${line.unit==="kg"?`${+line.qty} kg`:""} · ${html(line.service)}</p>
        <p>${html(line.details)}</p><p>${pickup(o)} · ${html(o.rack)}</p></div>`).join("");
    }).join("") : `<h2>${html(state.name)}</h2><h3>Laundry · ${ticket(o.id)}</h3>
      <p>Received ${html(o.created_at)}</p>${receipt(o)}
      ${o.events.filter(e=>+e.amount).map(e=>`<p>${html(e.created_at)} · ${html(e.account)} · ${money(e.amount,o.currency)}</p>`).join("")}
      <div class="tag">Bring this ticket when collecting your order.</div>`;
    sheet.close();
    window.print();
    sheet.showModal();
  }
  function payment(o,remaining){
    const requestKey=key();
    show(`Payment · ${ticket(o.id)}`,`<form class="stack">
      <h3>${html(o.customer)}</h3>${pair("Outstanding",money(remaining,o.currency))}
      ${paymentFields(remaining)}
      <small>Record only payments you have received. This posts to Bank &amp; Cash.</small>
      <div class="actions"><button type="button">Back</button><button class="primary">Record payment</button></div>
    </form>`);
    const form=$("form",content);
    $("button",form).onclick=()=>detail(o.id).catch(error);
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
  async function detail(id){
    const {order:o}=await api({id});
    const stage=Number(o.stage), remaining=(cents(o.total)-cents(o.paid))/100;
    const open=stage<3;
    show(ticket(o.id),`<div class="stack">
      ${receipt(o)}
      ${open ? `<div class="actions">
        <button id="edit">Edit order</button>
        ${remaining>0?`<button id="payment" class="primary">Record payment</button>`:""}
        ${stage===2 && remaining>0 ? "" : `<button class="primary" id="advance">${["Start cleaning","Mark ready","Collect order"][stage]}</button>`}
        </div>`:""}
      ${stage===2 && remaining>0?`<p class="muted">Settle the balance before handing over this order.</p>`:""}
      <div class="actions">
        <button id="receipt">Print receipt</button>
        ${open?`<button id="tags">Print tags</button>`:""}
        ${stage===2?`<button id="copy">Copy pickup message</button>`:""}
      </div>
      ${notifications(o)}
      <h3>Order history</h3>
      ${o.events.map(e=>`<div class="row"><strong>${html(e.description)}</strong>
        ${+e.amount ? `${pair(html(e.account),money(e.amount,o.currency))}<small>${html(e.reference)}</small>`:""}
        <small>${html(e.created_at)} · ${html(e.full_name||"Staff")}</small></div>`).join("")||`<small>Received ${html(o.created_at)}</small>`}
      ${open && !+o.paid?`<button class="danger" id="cancel">Cancel order</button>`:""}
    </div>`);
    $("#receipt").onclick=()=>print(o,false);
    content.querySelectorAll("[data-sms]").forEach(btn=>btn.onclick=()=>{
      const n = o.sms.find(row=>String(row.id)===btn.dataset.sms);
      if (confirm("Send the current status to " + (o.phone || "the customer") + " using 1 SMS credit?")) {
        save({action:"retry_sms",id:o.id,sms_id:n.id,attempts:n.attempts});
      }
    });
    if(!open)return;
    $("#edit").onclick=()=>editor(o);
    $("#tags").onclick=()=>{
      const count=o.items.reduce((sum,l)=>sum+(l.unit==="pc"?Number(l.qty):1),0);
      if (count<=50 || confirm(`Print ${count} tags?`)) print(o,true);
    };
    if($("#payment"))$("#payment").onclick=()=>payment(o,remaining);
    const change=(action,more)=>save({action,...more,id:o.id,revision:o.revision,key:key()});
    if($("#advance"))$("#advance").onclick=()=>{
      const collector=stage===2 ? prompt("Confirm collection. Who received the garments?",o.customer) : null;
      if(stage===2 && !collector?.trim())return;
      change("advance",{collector});
    };
    if($("#cancel"))$("#cancel").onclick=()=>{
      const reason=prompt("Why are you cancelling this unpaid order? This will close the ticket.");
      if(reason?.trim())change("cancel",{reason});
    };
    if($("#copy"))$("#copy").onclick=async e=>{
      const text=`Hello ${o.customer}, your order ${ticket(o.id)} is ready for pickup at ${state.name}. Balance: ${o.currency} ${remaining.toLocaleString("en-US")}.`;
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
