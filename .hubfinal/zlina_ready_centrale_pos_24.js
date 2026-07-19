
(function(){
  if(window.__SALA_V142_CUCINA_REALE__) return;
  window.__SALA_V142_CUCINA_REALE__ = true;

  const K_ORDERS = 'marina_sala_orders_v1';
  const KDS_KEYS = ['zlina_kds','kdc_orders_v142'];
  const LOG_KEY = 'marina_kds_delivery_log_v14_2';
  const SERVER_KEY = 'kdc_server_url';
  const SERVER_DEFAULT = location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin;

  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); }
  function uid(){ return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*9999); }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function cartLines(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCart(lines){ try{ cart=clone(lines); window.cart=cart; }catch(e){} try{renderComanda();}catch(e){} }
  function getOrders(){ const o=load(K_ORDERS,{}); return o && typeof o==='object' ? o : {}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v142', String(Date.now()));}catch(e){} }
  function lineName(x){ return txt(x && (x.label || x.name || x.menuName)); }
  function linePrice(x){ return Number((x&&x.price)||0); }
  function lineQty(x){ return Number((x&&x.qty)||1); }
  function lineKey(x){ return [lineName(x).toLowerCase(), linePrice(x).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function signature(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{ const k=lineKey(x); if(k) m.set(k,(m.get(k)||0)+lineQty(x)); });
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function deltaLines(current, sent){
    const remain=new Map();
    (sent||[]).forEach(x=>{ const k=lineKey(x); remain.set(k,(remain.get(k)||0)+lineQty(x)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); const q=lineQty(x); const left=remain.get(k)||0;
      if(left>0){ remain.set(k, Math.max(0,left-q)); }
      else out.push(x);
    });
    return out;
  }
  function inferCat(line){
    let cat = txt(line && (line.menuCategory || line.category || line.cat || line.group)).toUpperCase();
    if(cat) return cat;
    const n=lineName(line);
    try{ if(typeof inferPosCategoryByName==='function') cat=txt(inferPosCategoryByName(n)).toUpperCase(); }catch(e){}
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
      const cur=m.get(key)||{sku,inventorySku:sku,name,price,qty:0,category:cat,original:x};
      cur.qty += lineQty(x);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function pushToKdsStorage(order){
    KDS_KEYS.forEach(k=>{
      const list=load(k,[]);
      if(!list.some(o=>String(o.id)===String(order.id))) list.push(order);
      save(k,list);
    });
    try{ localStorage.setItem('zlina_kds_signal', JSON.stringify({type:'KDS_UPDATE',source:'POS_V14_2',ts:Date.now(),table:order.table,orderId:order.id})); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{type:'KDS_UPDATE',order}})); }catch(e){}
    try{ const bc=new BroadcastChannel('zlina_kds_sync'); bc.postMessage({type:'KDS_UPDATE',source:'POS_V14_2',orderId:order.id,table:order.table}); setTimeout(()=>bc.close(),250); }catch(e){}
    try{ const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,''); fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{}); }catch(e){}
  }
  function buildOrder(tableId, rows, station){
    return {
      id: uid(),
      time: nowLabel(),
      table: tableId,
      label: tableId,
      type: 'dine',
      station,
      status: 'new',
      source: 'vectron-v14.2-cucina-reale',
      salaTable: tableId,
      createdAt: nowISO(),
      updatedAt: nowISO(),
      lines: rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station,status:'new'}))
    };
  }
  function sendActiveTableToKitchen(forceAll){
    const tid=activeTable();
    if(!tid){ alert('Seleziona prima un tavolo.'); return false; }
    const o=getOrders();
    const existing=o[tid]||{};
    const current=cartLines().length ? cartLines() : clone(existing.lines||[]);
    if(!current.length){ alert('Nessuna comanda da inviare per '+tid); return false; }
    const sent=forceAll?[]:clone(existing.sentLinesV142||existing.sentLines||[]);
    const delta=deltaLines(current,sent);
    if(!delta.length){ alert('Nessuna nuova riga da inviare.'); return false; }
    const merged=merge(delta);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const made=[];
    if(kitchen.length){ const ord=buildOrder(tid,kitchen,'kitchen'); pushToKdsStorage(ord); made.push(ord.id); }
    if(bar.length){ const ord=buildOrder(tid,bar,'bar'); pushToKdsStorage(ord); made.push(ord.id); }
    o[tid]={...existing,id:tid,status:'occupato',lines:clone(current),sentLinesV142:clone(current),sentSignatureV142:signature(current),sentAtV142:existing.sentAtV142||nowISO(),updatedAt:nowISO(),lastKdsIds:made};
    setOrders(o);
    try{ if(window.marinaSalaAPI && marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,o[tid]); }catch(e){}
    // scarico magazzino solo sulle nuove righe inviate
    const oldCart=cartLines();
    setCart(delta);
    try{ if(typeof marinaEnsureScaricoVendita==='function') marinaEnsureScaricoVendita('TAVOLO-'+tid+'-KDC-'+Date.now()); }catch(e){}
    setCart([]);
    try{ if(typeof resetQty==='function') resetQty(); }catch(e){}
    try{ if(window.marinaSalaAPI && marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table',''); }catch(e){}
    try{ renderSala(); updateSalaHeader(); }catch(e){}
    try{ renderComanda(); }catch(e){}
    try{ localStorage.setItem(LOG_KEY, JSON.stringify([{at:nowISO(),table:tid,ids:made,names:merged.map(x=>x.name),count:merged.reduce((s,x)=>s+Number(x.qty||1),0)}].concat(load(LOG_KEY,[])).slice(0,100))); }catch(e){}
    alert('Comanda '+tid+' inviata subito a KDC/DRK/ZMC.');
    return true;
  }

  window.inviaComandaTavolo = function(){ return sendActiveTableToKitchen(false); };
  window.sendActiveTableToKDC = window.inviaComandaTavolo;
  window.marinaKDSV142Test = function(){
    const sample=[{label:'Pollo spiess',name:'Pollo spiess',price:13.5,qty:1,category:'SPEISEN'}];
    const ord=buildOrder('TEST-KDC', merge(sample), 'kitchen'); pushToKdsStorage(ord); return ord;
  };

  // BAR su tavolo = invio cucina reale. Fuori dai tavoli resta incasso normale.
  const oldIncassa = window.incassaBar;
  window.incassaBar = function(){
    const tid=activeTable();
    const lines=cartLines();
    if(tid && lines.length){ return sendActiveTableToKitchen(false); }
    return oldIncassa ? oldIncassa.apply(this, arguments) : undefined;
  };

  function installButtons(){
    if(document.getElementById('btnInviaCucinaV142')) return;
    const sideBtn=document.getElementById('btnGoKdcSide');
    if(sideBtn){
      sideBtn.onclick=window.inviaComandaTavolo;
      sideBtn.textContent='Go KDC';
    }
    const sala=document.querySelector('.salaTop,.salaHeader,.salaToolbar');
    if(sala && !document.getElementById('salaInviaKdcV142')){
      const sb=document.createElement('button');
      sb.id='salaInviaKdcV142';
      sb.textContent='Invia cucina';
      sb.onclick=window.inviaComandaTavolo;
      sb.style.cssText='border:0;border-radius:18px;padding:14px 24px;background:linear-gradient(145deg,#ffb84d,#f28b22);font-weight:900;color:#07111f;cursor:pointer;';
      sala.appendChild(sb);
    }
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(installButtons,500); setTimeout(installButtons,1500); });
  setTimeout(installButtons,1000);
})();
