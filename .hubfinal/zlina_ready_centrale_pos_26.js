
(function(){
  if(window.__SALA_V151_ZLINA_FASI_CARRELLO_VUOTO__) return;
  window.__SALA_V151_ZLINA_FASI_CARRELLO_VUOTO__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  const KDS_KEYS=['zlina_kds','kdc_orders_v142'];
  const LOG_KEY='marina_kds_delivery_log_v15_0';
  const SERVER_KEY='kdc_server_url';
  const SERVER_DEFAULT=location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin;

  function load(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v));}
  function clone(v){try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];}}
  function txt(v){return String(v||'').replace(/\s+/g,' ').trim();}
  function nowISO(){return new Date().toISOString();}
  function nowLabel(){return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
  function uid(){return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*999999);}
  function activeTable(){try{if(window.marinaSalaAPI&&marinaSalaAPI.getActive)return txt(marinaSalaAPI.getActive());}catch(e){} return txt(localStorage.getItem('marina_sala_active_table'));}
  function cartLines(){
    // v15.3 FIX FASE 2: il POS usa la variabile globale `cart`, mentre window.cart può restare [] dopo il primo invio.
    // Prima leggiamo SEMPRE cart reale; window.cart è solo fallback di compatibilità.
    try{
      try{ if(typeof cart!=='undefined' && Array.isArray(cart) && cart.length) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart) && window.cart.length) return clone(window.cart); }catch(e){}
      try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart)) return clone(window.cart); }catch(e){}
      return [];
    }catch(e){return [];}
  }
  function setCartDirect(lines,render){try{cart=clone(lines);window.cart=cart;}catch(e){} if(render){try{renderComanda();}catch(e){}}}
  function getOrders(){const o=load(K_ORDERS,{});return o&&typeof o==='object'?o:{};}
  function setOrders(o){save(K_ORDERS,o||{});try{localStorage.setItem('marina_sala_ping_v150',String(Date.now()));}catch(e){}}
  function lineName(x){return txt(x&&(x.label||x.name||x.menuName||x.title));}
  function linePrice(x){return Number((x&&x.price)||0);}
  function lineQty(x){const q=Number((x&&x.qty)||1); return Number.isFinite(q)&&q>0?q:1;}
  function lineKey(x){return [lineName(x).toLowerCase(),linePrice(x).toFixed(2),x&&x.haus?'H':'',x&&x.wr?'W':'',x&&x.togo?'T':''].join('|');}
  function signature(lines){const m=new Map();(lines||[]).forEach(x=>{const k=lineKey(x); if(k) m.set(k,(m.get(k)||0)+lineQty(x));});return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');}

  // FIX fondamentale: se una riga già inviata aumenta da 1x a 2x, invia SOLO la differenza 1x.
  function deltaLines(current,sent){
    const remain=new Map();
    (sent||[]).forEach(x=>{const k=lineKey(x); if(k) remain.set(k,(remain.get(k)||0)+lineQty(x));});
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); if(!k) return;
      const q=lineQty(x);
      const left=remain.get(k)||0;
      if(left>=q){ remain.set(k,left-q); return; }
      if(left>0){ remain.set(k,0); const y=clone([x])[0]; y.qty=q-left; out.push(y); return; }
      out.push(x);
    });
    return out;
  }

  function inferCat(line){let cat=txt(line&&(line.menuCategory||line.category||line.cat||line.group)).toUpperCase(); if(cat)return cat; const n=lineName(line); try{if(typeof inferPosCategoryByName==='function')cat=txt(inferPosCategoryByName(n)).toUpperCase();}catch(e){} return cat;}
  function isKitchen(line){
    const cat=inferCat(line);
    if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat))return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat))return true;
    const n=lineName(line).toLowerCase();
    if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n))return false;
    return true;
  }
  function merge(lines){const m=new Map();(lines||[]).forEach(x=>{const name=lineName(x);if(!name)return;const price=linePrice(x);const cat=inferCat(x);const sku=txt(x&&(x.inventorySku||x.sku))||((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));const key=[sku,name,price.toFixed(2),cat].join('|');const cur=m.get(key)||{sku,inventorySku:sku,name,price,qty:0,category:cat,original:x};cur.qty+=lineQty(x);m.set(key,cur);});return Array.from(m.values());}
  function nextPhase(tableId){let max=0; KDS_KEYS.forEach(k=>(load(k,[])||[]).forEach(o=>{if(o&&String(o.table)===String(tableId)){const p=Number(o.phase||o.round||0)||0;if(p>max)max=p;}})); return max+1;}
  function buildOrder(tableId,rows,station,phase){return{id:uid(),time:nowLabel(),table:tableId,label:String(tableId)+' • FASE '+phase,type:'dine',station,status:'new',source:'vectron-v15-zlina-step',salaTable:tableId,phase,round:phase,createdAt:nowISO(),updatedAt:nowISO(),lines:rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station,status:'new'}))};}
  function push(order){
    KDS_KEYS.forEach(k=>{const list=load(k,[]); if(!list.some(o=>String(o.id)===String(order.id))) list.push(order); save(k,list);});
    const sig={type:'KDS_UPDATE',source:'POS_V15',ts:Date.now(),table:order.table,orderId:order.id};
    try{localStorage.setItem('zlina_kds_signal',JSON.stringify(sig));}catch(e){}
    try{window.dispatchEvent(new Event('storage'));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{...sig,order}}));}catch(e){}
    try{const bc=new BroadcastChannel('zlina_kds_sync');bc.postMessage({...sig,order});setTimeout(()=>bc.close(),250);}catch(e){}
    try{const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,'');fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{});}catch(e){}
  }
  function clearActiveBeforeRender(){try{if(window.marinaSalaAPI&&marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table','');}catch(e){localStorage.setItem('marina_sala_active_table','');}}
  function resetModes(){try{marinaResetScaricoVendita();}catch(e){} try{qtyBuffer='';abholNumber=0;stornMode=false;hausMode=false;wrMode=false;togoMode=false;selectedGroupIndex=-1;selectedRecentOrderId=null;selectedRecentLineIndex=-1;updateQtyDisplay();}catch(e){}}

  function sendTable(forceAll){
    const tid=activeTable();
    if(!tid){alert('Seleziona prima un tavolo.');return false;}
    const orders=getOrders();
    const existing=orders[tid]||{};

    // LOGICA ZLINA CORRETTA:
    // - il carrello corrente contiene SOLO la nuova ordinazione da inviare come nuova FASE
    // - lo storico del tavolo resta in existing.lines e serve per conto/finale
    // - dopo Go KDC il carrello si svuota, ma il tavolo rimane occupato
    const fresh=cartLines();
    if(!fresh.length){alert('Nessuna nuova riga da inviare.');return false;}

    const already=clone(existing.lines||[]);
    const finalLines=already.concat(clone(fresh));
    const phase=nextPhase(tid);
    const merged=merge(fresh);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const ids=[];
    if(kitchen.length){const ord=buildOrder(tid,kitchen,'kitchen',phase);push(ord);ids.push(ord.id);}
    if(bar.length){const ord=buildOrder(tid,bar,'bar',phase);push(ord);ids.push(ord.id);}

    const saved={
      ...existing,
      id:tid,
      status:'occupato',
      lines:clone(finalLines),          // conto finale cumulativo
      openLines:clone(finalLines),
      sentLinesV151:clone(finalLines),  // compatibilità storica, non usata per bloccare le nuove fasi
      sentLinesV150:clone(finalLines),
      sentLinesV143:clone(finalLines),
      sentSignatureV151:signature(finalLines),
      sentAtV151:existing.sentAtV151||nowISO(),
      updatedAt:nowISO(),
      lastKdsIds:ids,
      lastPhase:phase,
      phaseCount:phase
    };
    delete saved.pendingLines;
    orders[tid]=saved;
    setOrders(orders);
    try{if(window.marinaSalaAPI&&marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,saved);}catch(e){}

    // scarico magazzino solo sulla nuova fase; poi pulizia UI senza liberare il tavolo
    setCartDirect(fresh,false);
    try{if(typeof marinaEnsureScaricoVendita==='function')marinaEnsureScaricoVendita('TAVOLO-'+tid+'-FASE-'+phase+'-KDC-'+Date.now());}catch(e){}
    clearActiveBeforeRender();
    setCartDirect([],true);
    resetModes();
    try{if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(window.renderSala) renderSala();}catch(e){}
    try{if(typeof updateSalaHeader==='function')updateSalaHeader();}catch(e){}
    try{localStorage.setItem(LOG_KEY,JSON.stringify([{at:nowISO(),table:tid,phase,ids,names:merged.map(x=>x.name),count:merged.reduce((s,x)=>s+Number(x.qty||1),0)}].concat(load(LOG_KEY,[])).slice(0,150)));}catch(e){}
    alert('Comanda '+tid+' • FASE '+phase+' inviata. Carrello vuoto, conto tavolo aggiornato.');
    return true;
  }

  window.inviaComandaTavolo=function(){return sendTable(false);};
  window.sendActiveTableToKDC=window.inviaComandaTavolo;
  const sideBtn=document.getElementById('btnGoKdcSide'); if(sideBtn){sideBtn.onclick=window.inviaComandaTavolo; sideBtn.textContent='Go\nKDC';}
})();
