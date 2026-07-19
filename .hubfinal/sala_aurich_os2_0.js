
const DEFAULT_TABLES = [{"id": "T01", "zone": "Lato sinistro", "seats": 2, "x": 11, "y": 26, "status": "free", "amount": 0.0, "smartId": "ST-01", "qr": "QR-ST-01", "nfc": "NFC-ST-01", "hubReady": true}, {"id": "T02", "zone": "Lato sinistro", "seats": 2, "x": 19, "y": 26, "status": "free", "amount": 0.0, "smartId": "ST-02", "qr": "QR-ST-02", "nfc": "NFC-ST-02", "hubReady": true}, {"id": "T03", "zone": "Lato sinistro", "seats": 2, "x": 11, "y": 41, "status": "free", "amount": 0.0, "smartId": "ST-03", "qr": "QR-ST-03", "nfc": "NFC-ST-03", "hubReady": true}, {"id": "T04", "zone": "Lato sinistro", "seats": 2, "x": 19, "y": 41, "status": "free", "amount": 0.0, "smartId": "ST-04", "qr": "QR-ST-04", "nfc": "NFC-ST-04", "hubReady": true}, {"id": "T05", "zone": "Lato sinistro", "seats": 2, "x": 11, "y": 56, "status": "free", "amount": 0.0, "smartId": "ST-05", "qr": "QR-ST-05", "nfc": "NFC-ST-05", "hubReady": true}, {"id": "T06", "zone": "Lato sinistro", "seats": 2, "x": 19, "y": 56, "status": "free", "amount": 0.0, "smartId": "ST-06", "qr": "QR-ST-06", "nfc": "NFC-ST-06", "hubReady": true}, {"id": "T07", "zone": "Centro", "seats": 4, "x": 44, "y": 26, "status": "free", "amount": 0.0, "smartId": "ST-07", "qr": "QR-ST-07", "nfc": "NFC-ST-07", "hubReady": true}, {"id": "T08", "zone": "Centro", "seats": 4, "x": 44, "y": 41, "status": "free", "amount": 0.0, "smartId": "ST-08", "qr": "QR-ST-08", "nfc": "NFC-ST-08", "hubReady": true}, {"id": "T09", "zone": "Centro", "seats": 4, "x": 44, "y": 56, "status": "free", "amount": 0.0, "smartId": "ST-09", "qr": "QR-ST-09", "nfc": "NFC-ST-09", "hubReady": true}, {"id": "T10", "zone": "Lato destro", "seats": 2, "x": 68, "y": 24, "status": "free", "amount": 0.0, "smartId": "ST-10", "qr": "QR-ST-10", "nfc": "NFC-ST-10", "hubReady": true}, {"id": "T11", "zone": "Lato destro", "seats": 2, "x": 76, "y": 24, "status": "free", "amount": 0.0, "smartId": "ST-11", "qr": "QR-ST-11", "nfc": "NFC-ST-11", "hubReady": true}, {"id": "T12", "zone": "Lato destro", "seats": 2, "x": 68, "y": 36, "status": "free", "amount": 0.0, "smartId": "ST-12", "qr": "QR-ST-12", "nfc": "NFC-ST-12", "hubReady": true}, {"id": "T13", "zone": "Lato destro", "seats": 2, "x": 76, "y": 36, "status": "free", "amount": 0.0, "smartId": "ST-13", "qr": "QR-ST-13", "nfc": "NFC-ST-13", "hubReady": true}, {"id": "T14", "zone": "Lato destro", "seats": 2, "x": 68, "y": 48, "status": "free", "amount": 0.0, "smartId": "ST-14", "qr": "QR-ST-14", "nfc": "NFC-ST-14", "hubReady": true}, {"id": "T15", "zone": "Lato destro", "seats": 2, "x": 76, "y": 48, "status": "free", "amount": 0.0, "smartId": "ST-15", "qr": "QR-ST-15", "nfc": "NFC-ST-15", "hubReady": true}, {"id": "T16", "zone": "Lato destro", "seats": 2, "x": 68, "y": 60, "status": "free", "amount": 0.0, "smartId": "ST-16", "qr": "QR-ST-16", "nfc": "NFC-ST-16", "hubReady": true}, {"id": "T17", "zone": "Lato destro", "seats": 2, "x": 76, "y": 60, "status": "free", "amount": 0.0, "smartId": "ST-17", "qr": "QR-ST-17", "nfc": "NFC-ST-17", "hubReady": true}, {"id": "T18", "zone": "Terrazza", "seats": 4, "x": 10, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-18", "qr": "QR-ST-18", "nfc": "NFC-ST-18", "hubReady": true}, {"id": "T19", "zone": "Terrazza", "seats": 4, "x": 24, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-19", "qr": "QR-ST-19", "nfc": "NFC-ST-19", "hubReady": true}, {"id": "T20", "zone": "Terrazza", "seats": 4, "x": 38, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-20", "qr": "QR-ST-20", "nfc": "NFC-ST-20", "hubReady": true}, {"id": "T21", "zone": "Terrazza", "seats": 4, "x": 52, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-21", "qr": "QR-ST-21", "nfc": "NFC-ST-21", "hubReady": true}, {"id": "T22", "zone": "Terrazza", "seats": 4, "x": 66, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-22", "qr": "QR-ST-22", "nfc": "NFC-ST-22", "hubReady": true}, {"id": "T23", "zone": "Terrazza", "seats": 4, "x": 80, "y": 81, "status": "free", "amount": 0.0, "smartId": "ST-23", "qr": "QR-ST-23", "nfc": "NFC-ST-23", "hubReady": true}];
const KEY_TABLES = "zlina_os2_sala_aurich_tables";
const KEY_BUS = "zlina_os2_databus_events";
const KEY_ORDERS = "marina_sala_orders_v1";
let selected = "T01";

function loadTables(){
  try{
    const v = JSON.parse(localStorage.getItem(KEY_TABLES) || "null");
    return Array.isArray(v) && v.length ? v : structuredClone(DEFAULT_TABLES);
  }catch(e){ return structuredClone(DEFAULT_TABLES); }
}
function saveTables(t){ localStorage.setItem(KEY_TABLES, JSON.stringify(t)); }
function loadBus(){ try{return JSON.parse(localStorage.getItem(KEY_BUS)||"[]")}catch(e){return[]} }
function pushBus(type,payload){
  const a = loadBus();
  a.unshift({id:"EV-"+Date.now(),type,payload,createdAt:new Date().toISOString()});
  localStorage.setItem(KEY_BUS,JSON.stringify(a.slice(0,200)));
  renderBus();
}
function loadOrders(){
  try{return JSON.parse(localStorage.getItem(KEY_ORDERS)||"{}")}catch(e){return {}}
}
function saveOrders(v){
  localStorage.setItem(KEY_ORDERS,JSON.stringify(v||{}));
}
function allOrderLines(o){
  if(!o)return [];
  const keys=["lines","pendingLines","openLines","sentLines","sentLinesV142","sentLinesV143","sentLinesV151"];
  let best=[];
  keys.forEach(k=>{ if(Array.isArray(o[k]) && o[k].length>best.length) best=o[k]; });
  return best;
}
function lineValue(x){
  if(!x || x.haus)return 0;
  const qty=Math.max(1,Number(x.qty||x.quantity||1));
  return Number(x.price||x.unitPrice||0)*qty;
}
function orderTotal(o){
  return allOrderLines(o).reduce((s,x)=>s+lineValue(x),0);
}
function sharedState(id){
  const o=loadOrders()[id];
  if(!o)return {status:"free",amount:0,order:null};
  const lines=allOrderLines(o);
  const hasOrder=lines.length>0 || o.sentAt || o.sentAtV143 || o.sentAtV151;
  if(!hasOrder)return {status:"free",amount:0,order:o};
  if(o.status==="conto" || o.contoRequested===true)return {status:"bill",amount:orderTotal(o),order:o};
  return {status:"occupied",amount:orderTotal(o),order:o};
}
function render(){
  const map = document.getElementById("map");
  map.querySelectorAll(".table").forEach(x=>x.remove());
  const tables = loadTables();
  tables.forEach(t=>{
    const live=sharedState(t.id);
    const el=document.createElement("div");
    el.className="table "+live.status;
    el.dataset.tableId=t.id;
    el.dataset.testid="sala-table-"+t.id.toLowerCase()+"-button";
    el.style.left=t.x+"%"; el.style.top=t.y+"%";
    const amount=live.amount>0 ? "<small>€ "+live.amount.toFixed(2)+"</small>" : "<small>"+t.seats+" posti</small>";
    el.innerHTML="<div>"+t.id+"</div>"+amount;
    el.onclick=()=>selectTable(t.id);
    map.appendChild(el);
  });
  selectTable(selected,false);
}
function selectTable(id,emit=true){
  selected=id;
  const t=loadTables().find(x=>x.id===id);
  if(!t)return;
  const live=sharedState(id);
  const labels={free:"Libero",occupied:"Occupato",bill:"Conto"};
  document.getElementById("activeId").textContent=t.id;
  document.getElementById("activeMeta").innerHTML=`${t.zone} · ${t.seats} posti<br>Stato: ${labels[live.status]||live.status} · Importo: € ${live.amount.toFixed(2)}`;
  document.getElementById("smartMeta").innerHTML=`Smart ID: <b>${t.smartId}</b><br>QR: ${t.qr}<br>NFC: ${t.nfc}<br>Hub Charge: ${t.hubReady?"READY":"OFF"}`;
  renderHubChargeForSelected();
  document.querySelectorAll(".table").forEach(el=>el.classList.toggle("active",el.dataset.tableId===id));
  if(emit){
    pushBus("TABLE_SELECTED",{tableId:id});
    localStorage.setItem("marina_sala_active_table",id);
    try{
      if(window.parent && window.parent!==window && typeof window.parent.openTableInPOS==="function"){
        window.parent.openTableInPOS(id);
      }
    }catch(e){
      console.error("[ZLINA OS 2.1] apertura tavolo nel POS fallita",e);
    }
  }
}
function setStatus(status){
  const id=selected;
  if(!id)return;
  const orders=loadOrders();
  if(status==="free"){
    delete orders[id];
  }else{
    const old=orders[id]||{id:id,lines:[],pendingLines:[]};
    old.id=id;
    old.status=status==="bill" ? "conto" : "occupato";
    old.contoRequested=status==="bill";
    old.updatedAt=new Date().toISOString();
    orders[id]=old;
  }
  saveOrders(orders);
  pushBus("TABLE_STATUS_CHANGED",{tableId:id,status:status});
  render();
}
function saveAll(){ saveTables(loadTables()); pushBus("SALA_SAVED",{count:loadTables().length}); alert("Sala Aurich salvata"); }
function resetSala(){ if(!confirm("Ripristinare la sala Aurich?"))return; saveTables(structuredClone(DEFAULT_TABLES)); pushBus("SALA_RESET",{}); render(); }
function exportData(){
  const data={tables:loadTables(),events:loadBus(),exportedAt:new Date().toISOString()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="zlina_os2_sala_aurich.json"; a.click();
}
function renderBus(){ document.getElementById("busLog").innerHTML=loadBus().slice(0,20).map(e=>`<div>${new Date(e.createdAt).toLocaleTimeString()} · ${e.type}</div>`).join(""); }
let lastRemoteOrders="";
let hubDashboard={summary:{},activeSessions:[]};
function renderHubChargeForSelected(){
  const related=(hubDashboard.activeSessions||[]).filter(x=>String(x.tableNumber||'').toUpperCase()===String(selected).toUpperCase());
  const statusNames={reserved:'prenotata',charging:'in ricarica',completed:'completata · ritiro'};
  const text=related.length?related.map(x=>`${x.lockerId} · ${statusNames[x.status]||x.status} · ${x.batteryId}`).join('<br>'):'Nessuna ricarica associata';
  const el=document.getElementById('hubMeta');if(el)el.innerHTML=`${text}<br><small>${hubDashboard.summary.available||0} locker disponibili · ${hubDashboard.summary.active||0} sessioni attive</small>`;
}
async function syncRemoteOrders(){
  if(location.protocol==="file:")return;
  try{
    const response=await fetch("/api/table-orders",{cache:"no-store"});
    if(!response.ok)return;
    const data=await response.json();
    const stamp=JSON.stringify(data.orders||{});
    if(stamp!==lastRemoteOrders){lastRemoteOrders=stamp;const local=loadOrders();Object.keys(data.orders||{}).forEach(id=>{const a=data.orders[id],b=local[id];if(!b||(Date.parse(a.updatedAt||0)||0)>(Date.parse(b.updatedAt||0)||0))local[id]=a});saveOrders(local);render()}
  }catch(e){}
}
async function syncHubCharge(){
  try{
    const response=await fetch('/api/hub/dashboard',{cache:'no-store'});if(!response.ok)return;
    hubDashboard=await response.json();
    renderHubChargeForSelected();
    const wall=document.querySelector('.service-wall .service small');if(wall)wall.textContent=`${hubDashboard.summary.lockerCount||0} BOX · ${hubDashboard.summary.available||0} LIBERI · E-MOBILITY`;
  }catch(e){}
}
function openPOS(){
  try{
    if(window.parent && window.parent!==window && typeof window.parent.showModule==='function'){
      window.parent.showModule('pos');
      return;
    }
  }catch(e){}
  window.location.href='zlina_ready_centrale_pos.html';
}
document.addEventListener("DOMContentLoaded",()=>{
  if(!localStorage.getItem(KEY_TABLES))saveTables(structuredClone(DEFAULT_TABLES));
  render();
  renderBus();
  window.addEventListener("storage",e=>{
    if(e.key===KEY_ORDERS || e.key===KEY_TABLES || e.key==="marina_sala_active_table")render();
  });
  syncRemoteOrders();
  syncHubCharge();
  setInterval(syncRemoteOrders,1500);
  setInterval(syncHubCharge,2000);
});
