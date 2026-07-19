
(function(){
  if(window.__SALA_V154_FIX_FASI_PENDING_REALE__) return;
  window.__SALA_V154_FIX_FASI_PENDING_REALE__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  const KDS_KEYS=['zlina_kds','kdc_orders_v142'];
  const LOG_KEY='marina_kds_delivery_log_v15_4';
  const SERVER_KEY='kdc_server_url';
  const SERVER_DEFAULT=location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin;

  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); }
  function uid(){ return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*999999); }
  function getOrders(){ const o=load(K_ORDERS,{}); return o&&typeof o==='object'?o:{}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v154',String(Date.now()));}catch(e){} }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function realCart(){
    try{ if(typeof cart !== 'undefined' && Array.isArray(cart)) return clone(cart); }catch(e){}
    try{ if(Array.isArray(window.cart)) return clone(window.cart); }catch(e){}
    return [];
  }
  function setCart(lines, render){
    try{ cart=clone(lines); window.cart=cart; }catch(e){ try{window.cart=clone(lines);}catch(_e){} }
    if(render){ try{ renderComanda(); }catch(e){} }
  }
  function lineName(x){ return txt(x && (x.label || x.name || x.menuName || x.title)); }
  function linePrice(x){ return Number((x&&x.price)||0); }
  function lineQty(x){ const q=Number((x&&x.qty)||1); return Number.isFinite(q)&&q>0?q:1; }
  function lineKey(x){ return [lineName(x).toLowerCase(), linePrice(x).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function deltaLines(current, already){
    const sent=new Map();
    (already||[]).forEach(x=>{ const k=lineKey(x); if(k) sent.set(k,(sent.get(k)||0)+lineQty(x)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); if(!k) return;
      const q=lineQty(x); const old=sent.get(k)||0;
      if(old>=q){ sent.set(k,old-q); return; }
      const y=clone([x])[0];
      if(old>0){ y.qty=q-old; sent.set(k,0); }
      out.push(y);
    });
    return out;
  }
  function inferCat(line){
    let cat=txt(line&&(line.menuCategory||line.category||line.cat||line.group)).toUpperCase();
    if(cat) return cat;
    try{ if(typeof inferPosCategoryByName==='function') cat=txt(inferPosCategoryByName(lineName(line))).toUpperCase(); }catch(e){}
    return cat;
  }
  function isKitchen(line){
    const cat=inferCat(line);
    if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat)) return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat)) return true;
    const n=lineName(line).toLowerCase();
    if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n)) return false;
    return true;
  }
  function merge(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{
      const name=lineName(x); if(!name) return;
      const price=linePrice(x); const cat=inferCat(x);
      const sku=txt(x&&(x.inventorySku||x.sku)) || ((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
      const key=[sku,name,price.toFixed(2),cat].join('|');
      const cur=m.get(key)||{sku:sku,inventorySku:sku,name:name,price:price,qty:0,category:cat,original:x};
      cur.qty += lineQty(x);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function nextPhase(tableId, existing){
    let max=Number(existing&&existing.phaseCount||existing&&existing.lastPhase||0)||0;
    KDS_KEYS.forEach(k=>{
      (load(k,[])||[]).forEach(o=>{
        const t=txt(o && (o.table || o.salaTable));
        if(t===txt(tableId)){
          const p=Number(o.phase||o.round||0)||0;
          if(p>max) max=p;
        }
      });
    });
    return max+1;
  }
  function buildOrder(tableId, rows, station, phase){
    return {
      id:uid(),
      time:nowLabel(),
      table:tableId,
      label:String(tableId)+' • FASE '+phase,
      type:'dine',
      station:station,
      status:'new',
      source:'vectron-v15.4-fasi-pending-reale',
      salaTable:tableId,
      phase:phase,
      round:phase,
      createdAt:nowISO(),
      updatedAt:nowISO(),
      lines:rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station:station,status:'new'}))
    };
  }
  function push(order){
    KDS_KEYS.forEach(k=>{
      const list=load(k,[]);
      if(!list.some(o=>String(o.id)===String(order.id))) list.push(order);
      save(k,list);
    });
    const sig={type:'KDS_UPDATE',source:'POS_V15_4',ts:Date.now(),table:order.table,orderId:order.id,phase:order.phase};
    try{ localStorage.setItem('zlina_kds_signal',JSON.stringify(sig)); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{...sig,order:order}})); }catch(e){}
    try{ const bc=new BroadcastChannel('zlina_kds_sync'); bc.postMessage({...sig,order:order}); setTimeout(()=>bc.close(),250); }catch(e){}
    try{ const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,''); fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{}); }catch(e){}
  }
  function chooseFresh(existing){
    const pending=clone(existing&&existing.pendingLines||[]).filter(x=>lineName(x));
    if(pending.length) return pending;
    const c=realCart().filter(x=>lineName(x));
    if(!c.length) return [];
    const historic=clone(existing&&existing.lines||[]);
    if(historic.length){
      const delta=deltaLines(c,historic);
      return delta.length ? delta : [];
    }
    return c;
  }
  function clearModes(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function sendTable(){
    const tid=activeTable();
    if(!tid){ alert('Seleziona prima un tavolo.'); return false; }
    try{ if(window.marinaSalaAPI && marinaSalaAPI.saveCurrent) marinaSalaAPI.saveCurrent(); }catch(e){}
    const orders=getOrders();
    const existing=orders[tid]||{};
    const fresh=chooseFresh(existing);
    if(!fresh.length){ alert('Nessuna nuova riga da inviare.'); return false; }

    const phase=nextPhase(tid,existing);
    const merged=merge(fresh);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const ids=[];
    if(kitchen.length){ const ord=buildOrder(tid,kitchen,'kitchen',phase); push(ord); ids.push(ord.id); }
    if(bar.length){ const ord=buildOrder(tid,bar,'bar',phase); push(ord); ids.push(ord.id); }

    const finalLines=clone(existing.lines||[]).concat(clone(fresh));
    const saved={
      ...existing,
      id:tid,
      status:'occupato',
      lines:finalLines,
      openLines:finalLines,
      pendingLines:[],
      updatedAt:nowISO(),
      lastKdsIds:ids,
      lastPhase:phase,
      phaseCount:phase
    };
    orders[tid]=saved;
    setOrders(orders);
    try{ if(window.marinaSalaAPI && marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,saved); }catch(e){}

    setCart(fresh,false);
    try{ if(typeof marinaEnsureScaricoVendita==='function') marinaEnsureScaricoVendita('TAVOLO-'+tid+'-FASE-'+phase+'-KDC-'+Date.now()); }catch(e){}
    setCart([],true);
    clearModes();
    try{ if(window.marinaSalaAPI && marinaSalaAPI.render) marinaSalaAPI.render(); }catch(e){}
    try{ localStorage.setItem(LOG_KEY,JSON.stringify([{at:nowISO(),table:tid,phase:phase,ids:ids,names:merged.map(x=>x.name)}].concat(load(LOG_KEY,[])).slice(0,200))); }catch(e){}
    alert('Comanda '+tid+' • FASE '+phase+' inviata. Carrello vuoto, conto tavolo aggiornato.');
    return true;
  }
  window.inviaComandaTavolo=function(){ return sendTable(); };
  window.sendActiveTableToKDC=window.inviaComandaTavolo;
  document.addEventListener('DOMContentLoaded',function(){
    setTimeout(function(){
      const b=document.getElementById('btnGoKdcSide');
      if(b){ b.onclick=window.inviaComandaTavolo; b.textContent='Go\nKDC'; }
    },50);
  });
  try{ const b=document.getElementById('btnGoKdcSide'); if(b){ b.onclick=window.inviaComandaTavolo; b.textContent='Go\nKDC'; } }catch(e){}
})();
