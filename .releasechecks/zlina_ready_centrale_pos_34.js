
(function(){
  if(window.__RESTORE_ABHOLNUMMER_CALL_V172__) return;
  window.__RESTORE_ABHOLNUMMER_CALL_V172__ = true;

  function text(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function getActiveTable(){
    try{ if(window.marinaSalaAPI && typeof marinaSalaAPI.getActive==='function') return text(marinaSalaAPI.getActive()); }catch(e){}
    try{ return text(localStorage.getItem('marina_sala_active_table')); }catch(e){}
    return '';
  }
  function cartIsEmpty(){
    try{ if(typeof cart !== 'undefined' && Array.isArray(cart)) return cart.length === 0; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length === 0; }catch(e){}
    return true;
  }
  function leaveTableForAbholIfNeeded(){
    const tid = getActiveTable();
    if(!tid || !cartIsEmpty()) return;
    try{ if(window.marinaSalaAPI && typeof marinaSalaAPI.clearActive==='function') window.marinaSalaAPI.clearActive(); }catch(e){}
    try{ localStorage.setItem('marina_sala_active_table',''); }catch(e){}
    try{ if(typeof renderSala==='function') renderSala(); }catch(e){}
    try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
  }
  function getTypedAbholNumber(){
    try{
      const raw = String(typeof qtyBuffer !== 'undefined' ? qtyBuffer : '').replace(/\D/g,'');
      const n = parseInt(raw,10);
      if(!isNaN(n) && n > 0) return n;
    }catch(e){}
    // Fallback solo se la variabile non è leggibile: non usare il valore visivo "1" di default.
    try{
      const el = document.getElementById('qtyBuffer');
      const raw = el ? String(el.textContent||'').replace(/\D/g,'') : '';
      const n = parseInt(raw,10);
      if(raw && raw !== '1' && !isNaN(n) && n > 0) return n;
    }catch(e){}
    return 0;
  }
  function setAbholNumber(n){
    try{ abholNumber = n; }catch(e){ window.abholNumber = n; }
    try{ window.abholNumber = n; }catch(e){}
    try{ qtyBuffer = ''; }catch(e){}
    try{ if(typeof updateQtyDisplay==='function') updateQtyDisplay(); }catch(e){}
    const v = document.getElementById('abholPanelValue');
    if(v) v.textContent = String(n);
    try{ if(typeof renderComanda==='function') renderComanda(); }catch(e){}
    try{ if(typeof renderRecentOrders==='function') renderRecentOrders(); }catch(e){}
    try{
      const payload = { number:n, abhol:n, at:new Date().toISOString(), source:'POS' };
      localStorage.setItem('marina_abholnummer_chiamata_v1', JSON.stringify(payload));
      localStorage.setItem('zlina_abhol_call', JSON.stringify(payload));
      localStorage.setItem('zlina_realtime_ping', String(Date.now()));
      if(window.BroadcastChannel){
        const bc = new BroadcastChannel('zlina-pos-realtime');
        bc.postMessage({type:'abholnummer', data:payload});
        setTimeout(function(){ try{bc.close();}catch(e){} }, 250);
      }
    }catch(e){}
  }
  window.assignAbhol = function(){
    leaveTableForAbholIfNeeded();
    const n = getTypedAbholNumber();
    if(n > 0) setAbholNumber(n);
    return n;
  };
  window.callAbholnummer = window.assignAbhol;
  window.ripristinaAbholnummer = window.assignAbhol;

  function bindAbholButton(){
    const b = document.getElementById('btnAbholSide');
    if(b){ b.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } window.assignAbhol(); return false; }; }
  }
  document.addEventListener('DOMContentLoaded', function(){ bindAbholButton(); setTimeout(bindAbholButton,120); setTimeout(bindAbholButton,600); });
  setTimeout(bindAbholButton,1000);
})();
