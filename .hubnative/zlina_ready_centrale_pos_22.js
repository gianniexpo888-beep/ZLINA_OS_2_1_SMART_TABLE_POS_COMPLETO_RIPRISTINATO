
(function(){
  if(window.__SALA_V14_KDS_DEFINITIVO__) return;
  window.__SALA_V14_KDS_DEFINITIVO__ = true;

  const LS_KDS = 'zlina_kds';
  const LS_TABLES = 'zlina_tables';
  const LS_TAKE = 'zlina_takeaway';
  const LS_LOG = 'marina_kds_delivery_log_v14';
  const KDS_SERVER_KEY = 'kdc_server_url';
  const KDS_SERVER_DEFAULT = location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin;

  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function loadLS(k, fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function saveLSv14(k, v){
    try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){}
    if(k === LS_KDS) notifyKDSv14('save:'+k);
    else { try{ window.dispatchEvent(new Event('storage')); }catch(e){} }
  }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ try{return new Date().toLocaleString('it-IT');}catch(e){return new Date().toString();} }
  function uid(prefix){ return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7); }
  function normTxt(s){ return String(s||'').replace(/\s+/g,' ').trim(); }
  function getCartV14(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCartV14(lines){ try{ cart = clone(lines); window.cart = cart; }catch(e){} try{ renderComanda(); }catch(e){} }
  function moneyV14(lines){ return (lines||[]).reduce((s,x)=>s+((x&&x.haus)?0:Number((x&&x.price)||0)*Number((x&&x.qty)||1)),0); }
  function lineName(x){ return normTxt((x&&(x.label||x.name||x.menuName))||''); }
  function lineKey(x){ return [lineName(x).toLowerCase(), Number((x&&x.price)||0).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function cartSignature(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{const k=lineKey(x); m.set(k,(m.get(k)||0)+Number((x&&x.qty)||1));});
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function diffLines(current, alreadySent){
    const remain=new Map();
    (alreadySent||[]).forEach(x=>{const k=lineKey(x); remain.set(k,(remain.get(k)||0)+Number((x&&x.qty)||1));});
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); const left=remain.get(k)||0; const qty=Number((x&&x.qty)||1);
      if(left>0){ remain.set(k, Math.max(0,left-qty)); }
      else out.push(x);
    });
    return out;
  }
  function normalizeCat(cat){
    try{ if(typeof normalizePosCategory === 'function') return normalizePosCategory(cat); }catch(e){}
    return String(cat||'').trim().toUpperCase().replaceAll('Ä','AE').replaceAll('Ö','OE').replaceAll('Ü','UE');
  }
  function inferCatForLine(line){
    const raw = line && (line.menuCategory || line.category || line.cat || line.group || '');
    let cat = normalizeCat(raw);
    if(cat) return cat;
    const name = lineName(line);
    try{ if(typeof inferPosCategoryByName === 'function') cat = normalizeCat(inferPosCategoryByName(name)); }catch(e){}
    if(cat) return cat;
    try{ if(typeof marinaInvSaleCategory === 'function') cat = normalizeCat(marinaInvSaleCategory(name)); }catch(e){}
    return cat || '';
  }
  function isKitchenLineV14(line){
    const cat = inferCatForLine(line);
    try{ if(typeof isKitchenFoodCategory === 'function' && cat) return isKitchenFoodCategory(cat); }catch(e){}
    if(['GETRAENKE','KUCHEN','LANGNESE','EIS'].includes(cat)) return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN'].includes(cat)) return true;
    const n=lineName(line).toLowerCase();
    if(/caff|kaffee|espresso|cappucci|milch|macchiato|kakao|tee|spritz|hugo|wein|jever|radler|weizen|cola|schorle|seven|wasser|eistee|holunder|prosecco|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|eis|kuchen|apfel|käse|kase|erdbeer|kirsch|birne|sahne/.test(n)) return false;
    return true;
  }
  function mergeLinesForKds(lines){
    const m = new Map();
    (lines||[]).forEach(x=>{
      const name=lineName(x); if(!name) return;
      const price=Number((x&&x.price)||0);
      const cat=inferCatForLine(x);
      const sku=String((x&&(x.inventorySku||x.sku))||'').trim() || ((isKitchenLineV14(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
      const key=[sku,name,price.toFixed(2),cat].join('|');
      const cur=m.get(key)||{sku, inventorySku:sku, name, price, qty:0, category:cat, original:x};
      cur.qty += Number((x&&x.qty)||1);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function notifyKDSv14(reason){
    const payload={type:'KDS_UPDATE', reason:reason||'v14', ts:Date.now(), source:'POS_V14'};
    try{ localStorage.setItem('zlina_kds_signal', JSON.stringify(payload)); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update', {detail:payload})); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{
      const bc=new BroadcastChannel('zlina_kds_sync');
      bc.postMessage(payload);
      setTimeout(()=>{try{bc.close();}catch(e){}},250);
    }catch(e){}
    try{
      const bc2=new BroadcastChannel('zlina-pos-realtime');
      bc2.postMessage(payload);
      setTimeout(()=>{try{bc2.close();}catch(e){}},250);
    }catch(e){}
  }
  function syncRemoteV14(order){
    try{
      const remote=(localStorage.getItem(KDS_SERVER_KEY)||KDS_SERVER_DEFAULT).replace(/\/$/,'');
      fetch(remote + '/api/kds/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(order)}).catch(()=>{});
    }catch(e){}
  }
  function appendKdsOrdersV14(lines, tableId, opts){
    const merged=mergeLinesForKds(lines);
    if(!merged.length) return {kitchenId:null, barId:null, totalLines:0};
    const kds=loadLS(LS_KDS, []);
    const take=loadLS(LS_TAKE, []);
    const tables=loadLS(LS_TABLES, {});
    const tableKey=String(tableId||'').trim() || (window.abholNumber ? ('ABHOL '+window.abholNumber) : (window.togoMode ? 'TOGO' : 'KASSE'));
    const type=String(tableId||'').trim() ? 'dine' : ((window.abholNumber||window.togoMode)?'takeaway':'dine');
    const kitchen=merged.filter(x=>isKitchenLineV14(x.original));
    const bar=merged.filter(x=>!isKitchenLineV14(x.original));
    function makeOrder(station, rows){
      if(!rows.length) return null;
      const ord={
        id:uid('KDS'),
        time:nowLabel(),
        table:tableKey,
        type:type,
        label:tableKey,
        phase:1,
        round:1,
        station:station,
        lines:rows.map(l=>({sku:l.sku, inventorySku:l.inventorySku, name:l.name, price:Number(l.price||0), qty:Number(l.qty||1), category:l.category||'', group:l.category||'', station:station, phase:1})),
        status:'new',
        createdAt:nowISO(),
        updatedAt:nowISO(),
        source:'vectron-v14',
        salaTable:tableKey,
        abholNumber:window.abholNumber||null
      };
      if(station==='bar') ord.barStatus='new';
      kds.push(ord);
      syncRemoteV14(ord);
      return ord.id;
    }
    const kitchenId=makeOrder('kitchen', kitchen);
    const barId=makeOrder('bar', bar);
    saveLSv14(LS_KDS, kds);
    tables[tableKey]={
      lines:merged.map(l=>({sku:l.sku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||''})),
      open:true,
      contoRequested:false,
      paidAt:null,
      updatedAt:Date.now(),
      source:'vectron-v14',
      type:type,
      kitchenId:kitchenId,
      barId:barId
    };
    saveLSv14(LS_TABLES, tables);
    if(type==='takeaway'){
      take.push({id:String(window.abholNumber||('TOGO-'+Date.now())),createdAt:nowISO(),label:tableKey,customer:tableKey,status:'new',table:tableKey,type:'takeaway',kitchenId,barId});
      saveLSv14(LS_TAKE, take);
    }
    const log=loadLS(LS_LOG, []);
    log.unshift({at:nowISO(), table:tableKey, kitchenId, barId, count:merged.reduce((s,l)=>s+Number(l.qty||1),0), names:merged.map(l=>l.name), source:'v14'});
    saveLSv14(LS_LOG, log.slice(0,80));
    notifyKDSv14('appendKdsOrdersV14:'+tableKey);
    return {kitchenId, barId, totalLines:merged.length};
  }
  function resetModesV14(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function showPrintForCurrentCartV14(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }
  function markSentVisual(tableId, result){
    try{
      const info=document.getElementById('salaActiveInfo');
      if(info) info.textContent='Comanda inviata subito a KDC/DRK/ZMC • '+(result.kitchenId?'Cucina OK':'Solo bar/DRK')+' • '+new Date().toLocaleTimeString('it-IT');
    }catch(e){}
    try{
      const v=document.getElementById('abholPanelDisplay');
      if(v) v.innerHTML='INVIATO <span id="abholPanelValue" style="margin-left:14px">'+tableId+'</span>';
    }catch(e){}
  }

  const oldIncassaBarV14 = window.incassaBar;
  window.incassaBar = function(){
    const api=window.marinaSalaAPI;
    const tid=api&&api.getActive?String(api.getActive()||'').trim():String(localStorage.getItem('marina_sala_active_table')||'').trim();
    const current=getCartV14();
    if(!tid || !current.length){
      return oldIncassaBarV14 ? oldIncassaBarV14.apply(this, arguments) : undefined;
    }
    const existing=(api&&api.getOrder)?(api.getOrder(tid)||{}):{};
    const currentSig=cartSignature(current);
    const sentSig=String(existing.sentSignature||'');
    if(existing.sentAt && sentSig && sentSig===currentSig){
      window.__salaCheckoutTable=tid;
      showPrintForCurrentCartV14();
      return;
    }
    const sentLines=Array.isArray(existing.sentLines)?existing.sentLines:[];
    const delta=diffLines(current, sentLines);
    if(!delta.length){
      window.__salaCheckoutTable=tid;
      showPrintForCurrentCartV14();
      return;
    }
    const fullOrder={...existing,id:tid,status:'occupato',lines:clone(current),sentLines:clone(current),sentSignature:currentSig,sentAt:existing.sentAt||nowISO(),updatedAt:nowISO(),kdsMode:'v14'};
    if(api&&api.setOrder) api.setOrder(tid, fullOrder);

    // V14: invio KDS immediato e indipendente dal vecchio pushOrderToZlinaAll.
    const result=appendKdsOrdersV14(delta, tid, {mode:'table'});

    // Scarico magazzino sulle sole nuove righe inviate.
    const oldCart=current;
    setCartV14(delta);
    try{ marinaEnsureScaricoVendita('TAVOLO-'+tid+'-'+Date.now()); }catch(e){}
    showPrintForCurrentCartV14();

    // Il tavolo resta occupato, il carrello si svuota subito come richiesto.
    setCartV14([]);
    resetModesV14();
    if(api&&api.clearActive) api.clearActive();
    markSentVisual(tid, result);
    try{ renderRecentOrders(); }catch(e){}
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
  };

  const oldConfirmV14 = window.confirmIncassoBar;
  window.confirmIncassoBar = function(){
    const tid=window.__salaCheckoutTable || (window.marinaSalaAPI&&window.marinaSalaAPI.getActive?window.marinaSalaAPI.getActive():'');
    if(tid){
      const api=window.marinaSalaAPI;
      try{ pushCurrentOrderToRecent(); }catch(e){}
      try{ dailySalesTotal += moneyV14(getCartV14()); }catch(e){}
      if(api&&api.setOrder) api.setOrder(tid, null);
      if(api&&api.clearActive) api.clearActive();
      setCartV14([]);
      resetModesV14();
      window.__salaCheckoutTable='';
      try{ renderRecentOrders(); }catch(e){}
      try{ closePrintOverlay(); }catch(e){}
      return;
    }
    return oldConfirmV14 ? oldConfirmV14.apply(this, arguments) : undefined;
  };

  window.marinaKDSV14Test = function(){
    const sample=[{label:'Backfisch',name:'Backfisch',price:17.5,qty:1,category:'SPEISEN'}];
    return appendKdsOrdersV14(sample, 'TEST-KDC', {mode:'test'});
  };
})();
