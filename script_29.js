
(function(){
  if(window.__SALA_V156_CONTO_INCASSO_BAR__) return;
  window.__SALA_V156_CONTO_INCASSO_BAR__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function getOrders(){ const o=load(K_ORDERS,{}); return o&&typeof o==='object'?o:{}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v156',String(Date.now()));}catch(e){} }
  function setCart(lines, render){
    try{ cart=clone(lines); window.cart=cart; }catch(e){ try{window.cart=clone(lines);}catch(_e){} }
    if(render){ try{ renderComanda(); }catch(e){} }
  }
  function cartCount(){
    try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return cart.length; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length; }catch(e){}
    return 0;
  }
  function orderLines(o){
    return clone((o&&o.lines&&o.lines.length?o.lines:(o&&o.openLines&&o.openLines.length?o.openLines:[]))).filter(x=>x && String(x.label||x.name||x.menuName||x.title||'').trim());
  }
  function showPrint(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }
  function prepareTableCheckout(tid){
    const orders=getOrders();
    const o=orders[tid]||{};
    const lines=orderLines(o);
    if(!tid || !lines.length) return false;
    window.__salaCheckoutTable=tid;
    window.__salaCheckoutLoadedFromOrder=true;
    setCart(lines,true);
    showPrint();
    return true;
  }

  const oldSalaSetConto=window.salaSetConto;
  window.salaSetConto=function(){
    const tid=activeTable();
    if(typeof oldSalaSetConto==='function') oldSalaSetConto.apply(this,arguments);
    if(tid){
      const o=getOrders();
      if(o[tid]){ o[tid].status='conto'; o[tid].contoRequested=true; setOrders(o); }
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
    }
  };

  const oldIncassaBar=window.incassaBar;
  window.incassaBar=function(){
    const tid=activeTable();
    if(tid){
      const o=getOrders()[tid]||{};
      const isConto=(o.status==='conto' || o.contoRequested===true);
      if(isConto && cartCount()===0){
        if(prepareTableCheckout(tid)) return;
      }
    }
    return oldIncassaBar ? oldIncassaBar.apply(this,arguments) : undefined;
  };

  const oldConfirm=window.confirmIncassoBar;
  window.confirmIncassoBar=function(){
    const tid=txt(window.__salaCheckoutTable||'');
    if(tid && window.__salaCheckoutLoadedFromOrder){
      const r=oldConfirm ? oldConfirm.apply(this,arguments) : undefined;
      const o=getOrders();
      delete o[tid];
      setOrders(o);
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table',''); }catch(e){ localStorage.setItem('marina_sala_active_table',''); }
      setCart([],true);
      window.__salaCheckoutTable='';
      window.__salaCheckoutLoadedFromOrder=false;
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
      try{ if(typeof closePrintOverlay==='function') closePrintOverlay(); }catch(e){}
      return r;
    }
    return oldConfirm ? oldConfirm.apply(this,arguments) : undefined;
  };
})();
