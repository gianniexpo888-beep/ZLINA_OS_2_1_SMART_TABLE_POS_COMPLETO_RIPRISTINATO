
/* =========================================================
   STORAGE (coerente con POS)
   ========================================================= */
const LS_KDS = "zlina_kds";
const LS_INV = "marina_inventory_products_v1";
const LS_INV_OLD = "zlina_inventory";
const LS_BAR_CFG = "zlina_bar_monitor_cfg_v1";

/* =========================================================
   DRK FILTER — categorie considerate DRK
   (le trovi anche nelle tue UI: Bevande, Bevande Calde, Birre, Vini, Bollicine, Alcolici…)
   ========================================================= */
const DEFAULT_DRINK_CATEGORIES = [
  "GETRAENKE",
  "BEVANDE",
  "BEVANDE CALDE",
  "BEVANDE_CALDE",
  "ALCOLICI",
  "BIRRE",
  "VINI",
  "BOLLICINE",
  "COCKTAIL",
  "BAR",
  "KUCHEN",
  "TORTE",
  "TORTEN",
  "DOLCI",
  "LANGNESE",
  "EIS",
  "GELATI",
  "GELATO",
  "ICE_CREAM"
];

/* =========================================================
   STATE
   ========================================================= */
const state = {
  soundEnabled: true,
  drinkCats: new Set(DEFAULT_DRINK_CATEGORIES.map(s => normCat(s))),
  invMap: new Map(), // sku -> category (normalized)
  lastSeenNewIds: new Set(), // per beep
  remoteOrders: [],
};

function $(id){ return document.getElementById(id); }
function euro(n){
  const x = Number(n||0);
  return x.toLocaleString("it-IT",{style:"currency",currency:"EUR"});
}
function normCat(s){
  return String(s||"").trim().toUpperCase()
    .replaceAll('Ä','AE').replaceAll('Ö','OE').replaceAll('Ü','UE').replaceAll('ß','SS')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/\s+/g,"_");
}
function safeJSON(str, fallback){
  try{ return JSON.parse(str); }catch(e){ return fallback; }
}

function toast(msg){
  const wrap = $("toast");
  const el = document.createElement("div");
  el.className = "t";
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(()=>{ el.style.opacity="0"; el.style.transform="translateY(6px)"; }, 2600);
  setTimeout(()=>{ el.remove(); }, 3200);
}

/* =========================================================
   LOAD/SAVE
   ========================================================= */
function loadKDS(){
  const local=safeJSON(localStorage.getItem(LS_KDS) || "[]", []);
  const map=new Map();
  local.forEach(order=>map.set(String(order.id),order));
  state.remoteOrders.forEach(order=>map.set(String(order.id),order));
  return Array.from(map.values());
}
function saveKDS(list){
  localStorage.setItem(LS_KDS, JSON.stringify(list || []));
  try { window.dispatchEvent(new Event("storage")); } catch(e){}
}
function loadINV(){
  // inventario: array prodotti con sku + categoria (nel tuo POS è LS_INV = "marina_inventory_products_v1") :contentReference[oaicite:2]{index=2}
  return safeJSON(localStorage.getItem(LS_INV) || localStorage.getItem(LS_INV_OLD) || "[]", []);
}

function loadCfg(){
  const cfg = safeJSON(localStorage.getItem(LS_BAR_CFG) || "{}", {});
  if(cfg && Array.isArray(cfg.drinkCats) && cfg.drinkCats.length){
    state.drinkCats = new Set(cfg.drinkCats.map(normCat));
  }
  if(typeof cfg.soundEnabled === "boolean") state.soundEnabled = cfg.soundEnabled;
}
function saveCfg(){
  localStorage.setItem(LS_BAR_CFG, JSON.stringify({
    drinkCats: Array.from(state.drinkCats),
    soundEnabled: state.soundEnabled
  }));
}

/* =========================================================
   INVENTORY MAP: sku -> category
   ========================================================= */
function buildInvMap(){
  const inv = loadINV();
  const m = new Map();
  inv.forEach(p=>{
    const sku = String(p.sku || p.id || "").trim();
    if(!sku) return;
    const cat = normCat(p.categoria || p.category || p.cat || "");
    if(cat) m.set(sku, cat);
  });
  state.invMap = m;

  $("inv-pill").textContent = "INV: " + (inv.length ? (inv.length + " prodotti") : "vuoto");
}

/* =========================================================
   CONFIG UI (checkbox categorie)
   ========================================================= */
function renderCfg(){
  // mostra categorie disponibili dall'inventario + default
  const allCats = new Set(Array.from(state.drinkCats));
  state.invMap.forEach(cat => { if(cat) allCats.add(cat); });

  // ordina
  const cats = Array.from(allCats).sort((a,b)=>a.localeCompare(b));

  const root = $("cfg");
  root.innerHTML = "";
  cats.forEach(cat=>{
    const id = "c_" + cat;
    const lab = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = id;
    cb.checked = state.drinkCats.has(cat);
    cb.addEventListener("change", ()=>{
      if(cb.checked) state.drinkCats.add(cat);
      else state.drinkCats.delete(cat);
      saveCfg();
      renderAll();
    });
    const span = document.createElement("span");
    span.textContent = cat.replaceAll("_"," ");
    lab.appendChild(cb);
    lab.appendChild(span);
    root.appendChild(lab);
  });

  $("btn-sound").textContent = state.soundEnabled ? "🔊 Suono ON" : "🔇 Suono OFF";
}

/* =========================================================
   BAR LOGIC
   - non tocca order.status (cucina)
   - aggiunge order.barStatus: new|preparing|ready|served
   - filtra righe drink usando inventario
   ========================================================= */
function lineIsDrink(line){
  if(!line) return false;
  if(line.__type === "FASE_SEP") return false;

  const sku = String(line.sku || "").trim();
  const cat = state.invMap.get(sku);

  // se abbiamo categoria da inventario, usala
  if(cat) return state.drinkCats.has(cat);

  // fallback: euristica su SKU se inventario non ha info
  const s = sku.toUpperCase();
  if(s.startsWith("BEV-") || s.startsWith("DRK-") || s.startsWith("BAR-") || s.startsWith("ALC-")) return true;

  // fallback: nomi tipici (ultimo fallback)
  const name = String(line.name || "").toLowerCase();
  const keys = ["caff", "cappucc", "latte", "the", "tè", "spritz", "birra", "vino", "acqua", "cola", "fanta", "sprite", "succo", "cocktail"];
  return keys.some(k => name.includes(k));
}

function getBarLines(order){
  const lines = Array.isArray(order.lines) ? order.lines : [];
  const selected = String(order.station||'').toLowerCase()==='bar' ? lines.filter(l=>l&&l.__type!=="FASE_SEP") : lines.filter(lineIsDrink);
  return selected.map(l=>({
    sku: String(l.sku||""),
    name: String(l.name||""),
    qty: Number(l.qty||0) || 0,
    price: Number(l.price||0) || 0,
    note: String(l.note || l.notes || "")
  })).filter(x=>x.qty>0);
}

function inferWhere(order){
  // compat: table può essere numero o "TOGO"
  const t = order.table;
  if(t === "TOGO") return "Takeaway";
  if(order.channel) return String(order.channel);
  if(order.type) return String(order.type);
  if(order.isDelivery) return "Delivery";
  if(typeof t === "number") return "Tavolo " + t;
  return (t ? ("Tavolo " + t) : "—");
}

function inferTime(order){
  const dt = order.createdAt || order.time || order.ts;
  if(!dt) return "—";
  try{
    const d = new Date(dt);
    return d.toLocaleTimeString("it-IT",{hour:"2-digit", minute:"2-digit"});
  }catch(e){
    return "—";
  }
}

function barStatus(order){
  // se non esiste, lo inizializziamo SOLO se l’ordine ha righe drink
  const s = String(order.barStatus || "").trim();
  if(s) return s;
  return "new";
}

function isOrderOnlyBar(order){
  const lines = Array.isArray(order.lines) ? order.lines : [];
  const hasDrink = lines.some(lineIsDrink);
  const hasNonDrink = lines.some(l => l && l.__type!=="FASE_SEP" && !lineIsDrink(l));
  return hasDrink && !hasNonDrink;
}

function setBarStatus(orderId, newStatus){
  const kds = loadKDS();
  const o = kds.find(x => String(x.id) === String(orderId));
  if(!o) return;

  o.barStatus = newStatus;
  o.barUpdatedAt = new Date().toISOString();

  // se è un ordine SOLO BAR, allinea anche order.status (così Cameriera vede pronto/servito)
  if(isOrderOnlyBar(o)){
    if(newStatus === "preparing") o.status = "preparing";
    if(newStatus === "ready") o.status = "ready";
    if(newStatus === "served") o.status = "served";
  }

  saveKDS(kds);
  renderAll();
  fetch('/api/kds/orders/'+encodeURIComponent(orderId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:newStatus,barStatus:newStatus})}).then(()=>syncRemoteDRK()).catch(()=>{});
}

/* =========================================================
   SOUND
   ========================================================= */
let audioCtx = null;
function beep(){
  if(!state.soundEnabled) return;
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = 740;
    g.gain.value = 0.03;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    setTimeout(()=>{ o.stop(); }, 160);
  }catch(e){}
}

/* =========================================================
   RENDER
   ========================================================= */
function ticketHTML(order, lines){
  const where = inferWhere(order);
  const time = inferTime(order);
  const note = String(order.note || order.notes || order.customerNote || "");
  const id = String(order.id || "");
  const st = barStatus(order);

  const linesHtml = lines.map(l=>{
    const name = l.name || l.sku;
    return `
      <div class="line">
        <div class="ln">
          <div class="qty">${l.qty}x</div>
          <div class="name" title="${escapeHTML(name)}">${escapeHTML(name)}</div>
        </div>
        <div style="font-weight:950; color:rgba(255,255,255,.75)">${euro(l.price)}</div>
      </div>
      ${l.note ? `<div class="note">📝 ${escapeHTML(l.note)}</div>` : ``}
    `;
  }).join("");

  const actions = (() => {
    if(st === "new"){
      return `
        <button class="mini prep" onclick="setBarStatus('${id}','preparing')">Accetta → In Prep.</button>
      `;
    }
    if(st === "preparing"){
      return `
        <button class="mini ready" onclick="setBarStatus('${id}','ready')">Segna Pronto</button>
      `;
    }
    if(st === "ready"){
      return `
        <button class="mini served" onclick="setBarStatus('${id}','served')">Segna Servito</button>
      `;
    }
    // served
    return `
      <button class="mini" onclick="removeBarTicket('${id}')">Rimuovi dal Monitor</button>
    `;
  })();

  return `
    <div class="ticket">
      <div class="tbar">
        <div class="tmeta">
          <div class="top">
            <div class="where">${escapeHTML(where)}</div>
            <div class="id">${escapeHTML(id)}</div>
          </div>
          <div class="time">⏱ ${escapeHTML(time)}</div>
          ${order.takeaway ? `<div class="tag">TAKEAWAY</div>` : ``}
          ${order.delivery ? `<div class="tag">DELIVERY</div>` : ``}
        </div>
        <div class="tag">${st.toUpperCase()}</div>
      </div>
      <div class="titems">
        ${linesHtml}
        ${note ? `<div class="note note-alert">🧾 <b>NOTA:</b> ${escapeHTML(note)}</div>` : ``}
      </div>
      <div class="tactions">${actions}</div>
    </div>
  `;
}

function escapeHTML(s){
  return String(s||"").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

function removeBarTicket(orderId){
  // NON eliminiamo l'ordine dal KDS (perché serve alla cucina/storico)
  // segniamo solo un flag "barHidden" se è già served
  const kds = loadKDS();
  const o = kds.find(x => String(x.id) === String(orderId));
  if(!o) return;
  o.barHidden = true;
  o.barUpdatedAt = new Date().toISOString();
  saveKDS(kds);
  renderAll();
  fetch('/api/kds/orders/'+encodeURIComponent(orderId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'served',barStatus:'served',barHidden:true})}).then(()=>syncRemoteDRK()).catch(()=>{});
}

function clearServed(){
  const kds = loadKDS();
  let n = 0;
  kds.forEach(o=>{
    if(o && o.barStatus === "served"){
      o.barHidden = true;
      n++;
    }
  });
  saveKDS(kds);
  state.remoteOrders.filter(o=>(o.barStatus||o.status)==='served').forEach(o=>fetch('/api/kds/orders/'+encodeURIComponent(o.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({barHidden:true})}).catch(()=>{}));
  toast(n ? `🧹 Nascosti ${n} ticket DRK serviti` : "Nessun ticket servito da pulire");
  renderAll();
}

function renderAll(){
  buildInvMap(); // aggiorna anche pill inv
  const kds = loadKDS();

  // crea “DRK tickets” dagli ordini KDS
  const barOrders = [];
  kds.forEach(o=>{
    if(!o) return;
    if(o.barHidden) return;

    const lines = getBarLines(o);
    if(!lines.length) return;

    // inizializza barStatus se non presente
    if(!o.barStatus) o.barStatus = "new";

    barOrders.push({ order: o, lines });
  });

  // stats
  const groups = { new:[], preparing:[], ready:[], served:[] };
  barOrders.forEach(x=>{
    const st = barStatus(x.order);
    (groups[st] || groups.new).push(x);
  });

  // suono: se arrivano nuovi id che non avevamo visto
  const nowNewIds = new Set(groups.new.map(x => String(x.order.id||"")));
  let hasNew = false;
  nowNewIds.forEach(id=>{
    if(!state.lastSeenNewIds.has(id)) hasNew = true;
  });
  state.lastSeenNewIds = nowNewIds;
  if(hasNew) beep();

  $("st-new").textContent = groups.new.length;
  $("st-prep").textContent = groups.preparing.length;
  $("st-ready").textContent = groups.ready.length;
  $("st-served").textContent = groups.served.length;
  $("st-total").textContent = barOrders.length;

  $("b-new").textContent = groups.new.length;
  $("b-prep").textContent = groups.preparing.length;
  $("b-ready").textContent = groups.ready.length;
  $("b-served").textContent = groups.served.length;

  // render columns (ordina per createdAt)
  const sortByTime = (a,b) => {
    const ta = new Date(a.order.createdAt || a.order.time || a.order.ts || 0).getTime();
    const tb = new Date(b.order.createdAt || b.order.time || b.order.ts || 0).getTime();
    return ta - tb;
  };

  renderCol("col-new", groups.new.sort(sortByTime));
  renderCol("col-prep", groups.preparing.sort(sortByTime));
  renderCol("col-ready", groups.ready.sort(sortByTime));
  renderCol("col-served", groups.served.sort(sortByTime));

  // sync pill
  $("sync-pill").textContent = "SYNC: " + new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
}

function renderCol(id, list){
  const root = $(id);
  if(!list.length){
    root.innerHTML = `<div class="empty">Nessun ticket</div>`;
    return;
  }
  root.innerHTML = list.map(x => ticketHTML(x.order, x.lines)).join("");
}

async function syncRemoteDRK(){
  try{
    const response=await fetch('/api/kds/orders?station=bar',{cache:'no-store'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const data=await response.json();
    state.remoteOrders=(data.orders||[]).map(order=>({...order,barStatus:order.barStatus||order.status||'new'}));
    renderAll();
  }catch(error){
    $("sync-pill").textContent='SYNC: OFFLINE';
  }
}

/* =========================================================
   EVENTS
   ========================================================= */
$("btn-refresh").addEventListener("click", ()=>{
  renderAll();
  toast("🔄 Aggiornato");
});

$("btn-sound").addEventListener("click", ()=>{
  state.soundEnabled = !state.soundEnabled;
  saveCfg();
  renderCfg();
  toast(state.soundEnabled ? "🔊 Suono attivato" : "🔇 Suono disattivato");
});

$("btn-clear-served").addEventListener("click", clearServed);

// auto refresh ogni 2.5s + ascolto storage
setInterval(renderAll, 2500);
setInterval(syncRemoteDRK, 2500);
window.addEventListener("storage", (e)=>{ if(!e.key || e.key === LS_KDS || e.key === 'zlina_kds_signal') renderAll(); });
try{
  const bc = new BroadcastChannel('zlina_kds_sync');
  bc.onmessage = () => renderAll();
}catch(e){}
window.addEventListener('message', (e)=>{ if(e.data && e.data.type === 'KDS_UPDATE') renderAll(); });

/* =========================================================
   INIT
   ========================================================= */
loadCfg();
buildInvMap();
renderCfg();
renderAll();
syncRemoteDRK();
toast("🍰 Monitor DRK pronto");

