
(function(){
  if(window.__SALA_V139_FIX__) return;
  window.__SALA_V139_FIX__ = true;

  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function normLineName(x){ return String((x && (x.label || x.name)) || '').replace(/\s+/g,' ').trim(); }
  function lineKey(x){ return [normLineName(x), Number((x&&x.price)||0).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function cartSignature(lines){
    const m = new Map();
    (lines||[]).forEach(x=>{ const k=lineKey(x); m.set(k,(m.get(k)||0)+Number((x&&x.qty)||1)); });
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function diffLines(current, alreadySent){
    const remain = new Map();
    (alreadySent||[]).forEach(x=>{ const k=lineKey(x); remain.set(k,(remain.get(k)||0)+Number((x&&x.qty)||1)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x);
      const left=remain.get(k)||0;
      if(left>0){ remain.set(k,left-Number((x&&x.qty)||1)); }
      else out.push(x);
    });
    return out;
  }
  function getCart(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCartSafe(lines){ try{ cart = clone(lines); window.cart = cart; }catch(e){} try{ renderComanda(); }catch(e){} }
  function resetWorkModesKeepTable(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function buildAndShowPrint(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }

  const oldIncassaBar = window.incassaBar;
  window.incassaBar = function(){
    const api = window.marinaSalaAPI;
    const tid = api && api.getActive ? String(api.getActive()||'').trim() : String(localStorage.getItem('marina_sala_active_table')||'').trim();
    const current = getCart();
    if(!tid || !current.length){
      return oldIncassaBar ? oldIncassaBar.apply(this, arguments) : undefined;
    }

    const existing = (api && api.getOrder) ? (api.getOrder(tid) || {}) : {};
    const currentSig = cartSignature(current);
    const sentSig = String(existing.sentSignature || '');

    // Se il tavolo è già stato mandato e non ci sono nuove righe, Bar = incasso/chiusura conto.
    if(existing.sentAt && sentSig && sentSig === currentSig){
      window.__salaCheckoutTable = tid;
      buildAndShowPrint();
      return;
    }

    // Altrimenti Bar = INVIA COMANDA al tavolo: manda solo le nuove righe, poi svuota il carrello.
    const sentLines = Array.isArray(existing.sentLines) ? existing.sentLines : [];
    const delta = diffLines(current, sentLines);
    if(!delta.length){
      window.__salaCheckoutTable = tid;
      buildAndShowPrint();
      return;
    }

    const fullOrder = {
      ...existing,
      id: tid,
      status: 'occupato',
      lines: clone(current),
      sentLines: clone(current),
      sentSignature: currentSig,
      sentAt: existing.sentAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if(api && api.setOrder) api.setOrder(tid, fullOrder);

    const originalCart = current;
    setCartSafe(delta);
    try{ marinaEnsureScaricoVendita('TAVOLO-' + tid + '-' + Date.now()); }catch(e){}
    try{ pushOrderToZlinaAll(); }catch(e){ console.log('Invio tavolo a KDS non riuscito', e); }
    buildAndShowPrint();

    // Torna al flusso di vendita: il tavolo resta occupato, il carrello si svuota.
    setCartSafe([]);
    resetWorkModesKeepTable();
    if(api && api.clearActive) api.clearActive();
    try{ renderRecentOrders(); }catch(e){}
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
  };

  const oldConfirm = window.confirmIncassoBar;
  window.confirmIncassoBar = function(){
    const tid = window.__salaCheckoutTable || (window.marinaSalaAPI && window.marinaSalaAPI.getActive ? window.marinaSalaAPI.getActive() : '');
    if(tid){
      const api = window.marinaSalaAPI;
      const lines = getCart();
      try{ pushCurrentOrderToRecent(); }catch(e){}
      try{ dailySalesTotal += lines.reduce((s,x)=>s+((x&&x.haus)?0:Number((x&&x.price)||0)),0); }catch(e){}
      if(api && api.setOrder) api.setOrder(tid, null);
      if(api && api.clearActive) api.clearActive();
      setCartSafe([]);
      resetWorkModesKeepTable();
      window.__salaCheckoutTable = '';
      try{ renderRecentOrders(); }catch(e){}
      try{ closePrintOverlay(); }catch(e){}
      return;
    }
    return oldConfirm ? oldConfirm.apply(this, arguments) : undefined;
  };
})();
