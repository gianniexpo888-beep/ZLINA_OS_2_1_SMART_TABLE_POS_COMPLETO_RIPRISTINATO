
(function(){
  if(window.__HUB_MONGO_PRIMARY__) return;
  var KEY = "zlina_hub_charge_1_0_native";
  var LOG = "zlina_hub_charge_log_native";
  var RATE_KWH_H = 0.35;
  var RATE_EUR_H = 1.00;
  var activeBox = 1;
  function q(sel){ return document.querySelector(sel); }
  function pad(n){ return String(n).padStart(2,"0"); }
  function toNum(v){ var n = Number(v); return isFinite(n) ? n : 0; }
  function fmt(sec){ sec=Math.max(0,Math.floor(sec||0)); return pad(Math.floor(sec/3600))+":"+pad(Math.floor((sec%3600)/60))+":"+pad(sec%60); }
  function elapsed(b){ return b && b.startedAt ? Math.max(0, Math.floor((Date.now()-Number(b.startedAt))/1000)) : 0; }
  function isHubFieldFocused(){
    var a=document.activeElement;
    return !!(a && a.closest && a.closest('.hub-side') && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(a.tagName));
  }
  function makeBoxes(){
    return Array.from({length:30}, function(_,i){return {no:i+1,status:"free",service:"e-bike",client:"",start:"",end:"",mode:"free",table:"",order:"",key:"",startedAt:null,energy:0,amount:0};});
  }
  function normalizeBox(b,i){
    b=b||{}; b.no=Number(b.no||i+1); b.status=b.status||"free"; b.service=b.service||"e-bike"; b.client=b.client||""; b.start=b.start||""; b.end=b.end||"";
    b.mode=b.mode||"free"; b.table=b.table||""; b.order=b.order||""; b.key=b.key||""; b.startedAt=b.startedAt||null; b.energy=toNum(b.energy); b.amount=toNum(b.amount);
    if(b.status==="charging") calc(b);
    return b;
  }
  function load(){
    var arr=null; try{ arr=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
    if(!Array.isArray(arr) || !arr.length) arr=makeBoxes();
    arr = arr.slice(0,30).map(normalizeBox);
    while(arr.length<30) arr.push(normalizeBox(null,arr.length));
    save(arr); return arr;
  }
  function save(arr){ try{ localStorage.setItem(KEY, JSON.stringify(arr)); }catch(e){} }
  function calc(b){ var h=elapsed(b)/3600; b.energy=+(h*RATE_KWH_H).toFixed(2); b.amount=+(h*RATE_EUR_H).toFixed(2); return b; }
  function label(s){ return {free:"LIBERO",charging:"IN RICARICA",booked:"PRENOTATO",fault:"GUASTO"}[s]||String(s||''); }
  function makeKey(b){
    var r=Math.floor(1000+Math.random()*9000), n=pad(b.no);
    if(b.mode==="table" && b.table) return "TAV"+b.table+"-BOX"+n+"-"+r;
    if(b.mode==="order" && b.order) return "ORD"+b.order+"-BOX"+n+"-"+r;
    if(b.mode==="consumption") return "CONS-BOX"+n+"-"+r;
    return "BOX"+n+"-Q"+r;
  }
  function log(msg){
    var arr=[]; try{ arr=JSON.parse(localStorage.getItem(LOG)||'[]'); }catch(e){}
    arr.unshift(new Date().toLocaleString()+" — "+msg);
    try{ localStorage.setItem(LOG, JSON.stringify(arr.slice(0,100))); }catch(e){}
  }
  function setValue(id,val){ var el=q(id); if(el) el.value = val == null ? '' : val; }
  function setText(id,val){ var el=q(id); if(el) el.textContent = val == null ? '' : val; }
  function renderGrid(){
    var boxes=load(), grid=q('#hubGrid');
    setText('#hubFree', boxes.filter(function(b){return b.status==='free'}).length);
    setText('#hubCharging', boxes.filter(function(b){return b.status==='charging'}).length);
    setText('#hubBooked', boxes.filter(function(b){return b.status==='booked'}).length);
    setText('#hubFault', boxes.filter(function(b){return b.status==='fault'}).length);
    setText('#hubKwh', boxes.reduce(function(a,b){return a+toNum(b.energy)},0).toFixed(2)+' kWh');
    setText('#hubRevenue', '€ '+boxes.reduce(function(a,b){return a+toNum(b.amount)},0).toFixed(2));
    if(grid){
      grid.innerHTML = boxes.map(function(b){
        return '<div class="hub-box '+b.status+'" data-box="'+b.no+'" onclick="hubOpenBox('+b.no+')">'+
          '<div class="boxno">BOX '+pad(b.no)+'</div><div class="state">'+label(b.status)+'</div>'+
          '<div class="info">'+(b.service||'-')+'<br>'+(b.client?('Cliente: '+b.client):'Disponibile')+'<br>'+(b.key?('Q: '+b.key+'<br>'):'')+(b.status==='charging'?('Timer: '+fmt(elapsed(b))):'Orario non impostato')+'</div></div>';
      }).join('');
    }
    var logs=[]; try{ logs=JSON.parse(localStorage.getItem(LOG)||'[]'); }catch(e){}
    var logEl=q('#hubLog'); if(logEl) logEl.innerHTML = logs.map(function(x){return '<div>'+String(x).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c]})+'</div>';}).join('');
  }
  function fillForm(no){
    var boxes=load(), b=boxes.find(function(x){return x.no===Number(no);}) || boxes[0]; if(!b) return;
    activeBox=b.no;
    setText('#hubPanelTitle','BOX '+pad(b.no));
    setValue('#hubBoxNo', b.no); setValue('#hubStatus', b.status); setValue('#hubService', b.service||'e-bike'); setValue('#hubClient', b.client||'');
    setValue('#hubStart', b.start||''); setValue('#hubEnd', b.end||''); setValue('#hubAmount', toNum(b.amount).toFixed(2));
    setValue('#hubMode', b.mode||'free'); setValue('#hubTable', b.table||''); setValue('#hubOrder', b.order||''); setValue('#hubKey', b.key||'');
    setText('#hubTimerLive', fmt(elapsed(b))); setText('#hubAutoEnergy', toNum(b.energy).toFixed(2)+' kWh'); setText('#hubAutoAmount', '€ '+toNum(b.amount).toFixed(2));
  }
  window.hubLoad = load;
  window.hubSave = save;
  window.hubLabel = label;
  window.hubLogAdd = log;
  window.hubRender = function(){ renderGrid(); if(!isHubFieldFocused()) fillForm(activeBox); };
  window.hubOpenBox = function(no){ activeBox=Number(no)||1; renderGrid(); if(!isHubFieldFocused()) fillForm(activeBox); };
  window.hubSaveBox = function(){
    var no=Number((q('#hubBoxNo')||{}).value)||activeBox||1, boxes=load(), b=boxes.find(function(x){return x.no===no;}); if(!b) return;
    b.status=(q('#hubStatus')||{}).value||'free'; b.service=(q('#hubService')||{}).value||'e-bike'; b.client=(q('#hubClient')||{}).value||''; b.start=(q('#hubStart')||{}).value||''; b.end=(q('#hubEnd')||{}).value||'';
    b.mode=(q('#hubMode')||{}).value||'free'; b.table=(q('#hubTable')||{}).value||''; b.order=(q('#hubOrder')||{}).value||'';
    if(b.status==='charging'){ if(!b.startedAt) b.startedAt=Date.now(); if(!b.key) b.key=makeKey(b); calc(b); } else { b.startedAt=null; }
    save(boxes); log('BOX '+pad(no)+' salvato: '+label(b.status)); renderGrid(); fillForm(no);
  };
  window.hubStartCharge = function(){
    var no=Number((q('#hubBoxNo')||{}).value)||activeBox||1, boxes=load(), b=boxes.find(function(x){return x.no===no;}); if(!b) return;
    b.status='charging'; b.service=(q('#hubService')||{}).value||'e-bike'; b.client=(q('#hubClient')||{}).value||''; b.start=(q('#hubStart')||{}).value||new Date().toTimeString().slice(0,5); b.end=(q('#hubEnd')||{}).value||'';
    b.mode=(q('#hubMode')||{}).value||'free'; b.table=(q('#hubTable')||{}).value||''; b.order=(q('#hubOrder')||{}).value||''; b.startedAt=Date.now(); b.energy=0; b.amount=0; b.key=makeKey(b);
    save(boxes); log('BOX '+pad(no)+' avviato: '+b.key); renderGrid(); fillForm(no);
  };
  window.hubCloseService = function(){
    var no=Number((q('#hubBoxNo')||{}).value)||activeBox||1, boxes=load(), b=boxes.find(function(x){return x.no===no;}); if(!b) return;
    calc(b); log('BOX '+pad(no)+' chiuso. Q '+(b.key||'-')+' · € '+toNum(b.amount).toFixed(2));
    b.status='free'; b.client=''; b.start=''; b.end=''; b.mode='free'; b.table=''; b.order=''; b.key=''; b.startedAt=null; b.energy=0; b.amount=0;
    save(boxes); renderGrid(); fillForm(no);
  };
  window.hubNewCharge = function(){ var b=load().find(function(x){return x.status==='free'}); activeBox=b?b.no:1; renderGrid(); fillForm(activeBox); setValue('#hubStatus','charging'); var client=q('#hubClient'); if(client) client.focus(); };
  window.hubMarkFault = function(){ setValue('#hubStatus','fault'); window.hubSaveBox(); };
  window.hubResetDay = function(){ localStorage.removeItem(KEY); log('Reset giornata'); activeBox=1; renderGrid(); fillForm(1); };
  window.hubExport = function(){
    var payload={boxes:load(), log:JSON.parse(localStorage.getItem(LOG)||'[]'), exportedAt:new Date().toISOString()};
    var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='zlina_hub_charge_export.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  };
  window.showHubCharge = function(){
    var hub=q('#hubChargeSection'); if(!hub){ alert('Hub Charge non trovato'); return; }
    Array.from(document.body.children).forEach(function(el){ if(el===hub || el.tagName==='SCRIPT' || el.tagName==='STYLE') return; if(el.id!=='hubChargeSection') el.style.display='none'; });
    hub.style.display='block'; hub.style.visibility='visible'; hub.style.opacity='1'; hub.style.position='relative'; hub.style.zIndex='20';
    document.documentElement.style.overflowY='auto'; document.body.style.overflowY='auto'; document.body.style.height='auto'; hub.style.overflow='visible'; hub.style.minHeight='1500px'; hub.style.paddingBottom='140px';
    renderGrid(); fillForm(activeBox); window.scrollTo(0,0);
  };
  document.addEventListener('DOMContentLoaded', function(){ renderGrid(); fillForm(activeBox); });
  setInterval(function(){ renderGrid(); if(!isHubFieldFocused()) fillForm(activeBox); }, 1000);
})();
