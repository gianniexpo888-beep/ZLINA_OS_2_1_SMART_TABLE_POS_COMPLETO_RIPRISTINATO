
(function(){
  if(window.__SALA_V157_BAR_DIRETTO__) return;
  window.__SALA_V157_BAR_DIRETTO__ = true;

  function clone(v){ try { return JSON.parse(JSON.stringify(v || [])); } catch(e){ return []; } }
  function getApi(){ return window.marinaSalaAPI || null; }
  function getActiveTable(){
    try { return (getApi() && getApi().getActive && getApi().getActive()) || localStorage.getItem('marina_sala_active_table') || ''; }
    catch(e){ return localStorage.getItem('marina_sala_active_table') || ''; }
  }
  function getOrders(){
    try { return (getApi() && getApi().getOrders && getApi().getOrders()) || JSON.parse(localStorage.getItem('marina_sala_orders_v1') || '{}') || {}; }
    catch(e){ return {}; }
  }
  function setCartNoRender(lines){
    try { cart = clone(lines); window.cart = cart; } catch(e){}
  }
  function total(lines){
    return (lines || []).reduce(function(s,x){ return s + ((x && x.haus) ? 0 : Number((x && x.price) || 0) * Number((x && x.qty) || 1)); }, 0);
  }
  function money(v){
    try { return euro(v); } catch(e){ return Number(v || 0).toFixed(2).replace('.', ','); }
  }
  function showCashOverlayForTable(tid, lines){
    setCartNoRender(lines);
    window.__salaCheckoutTable = tid;
    try { document.getElementById('foodPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('food') : ''; } catch(e){}
    try { document.getElementById('drinkPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('drink') : ''; } catch(e){}
    try { document.getElementById('cashPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('cash') : ('TAVOLO '+tid+'\nTOTALE: '+money(total(lines))+' €\nPAGAMENTO: BAR'); } catch(e){}
    try { document.getElementById('printOverlay').classList.add('show'); } catch(e){}
  }

  window.salaIncassaBarDiretto = function(){
    const tid = String(getActiveTable() || '').trim();
    if(!tid){ alert('Seleziona prima un tavolo.'); return; }
    try { if(getApi() && getApi().saveCurrent) getApi().saveCurrent(); } catch(e){}
    const rec = getOrders()[tid] || {};
    const lines = clone([].concat(rec.lines || [], rec.pendingLines || []));
    if(!lines.length){ alert('Nessun conto da incassare per '+tid); return; }
    const ok = confirm('Incassare '+tid+' con BAR per '+money(total(lines))+' €?');
    if(!ok) return;
    showCashOverlayForTable(tid, lines);
  };
})();
