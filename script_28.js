
(function(){
  if(window.__SALA_V155_ABHOL_QUICK_EXIT_TABLE__) return;
  window.__SALA_V155_ABHOL_QUICK_EXIT_TABLE__ = true;

  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(window.marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function cartCount(){
    try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return cart.length; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length; }catch(e){}
    return 0;
  }
  function leaveTableContextForQuickAbhol(){
    const tid=activeTable();
    if(!tid) return false;
    // Se il carrello POS è vuoto, il prossimo numero deve essere Abhol/self-service,
    // non un'aggiunta al tavolo rimasto selezionato.
    if(cartCount()===0){
      try{ if(window.marinaSalaAPI && marinaSalaAPI.clearActive) window.marinaSalaAPI.clearActive(); }catch(e){}
      try{ localStorage.setItem('marina_sala_active_table',''); }catch(e){}
      try{ if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
      return true;
    }
    return false;
  }

  const oldAssign = window.assignAbhol;
  window.assignAbhol = function(){
    leaveTableContextForQuickAbhol();
    if(typeof oldAssign === 'function') return oldAssign.apply(this, arguments);
    const n=parseInt((typeof qtyBuffer!=='undefined'?qtyBuffer:''),10);
    if(!isNaN(n)&&n>0){
      try{ abholNumber=n; window.abholNumber=n; }catch(e){ window.abholNumber=n; }
      try{ qtyBuffer=''; updateQtyDisplay(); }catch(e){}
      try{ renderComanda(); }catch(e){}
    }
  };

  // Anche il tasto laterale Abhol deve uscire dal tavolo se non c'è una nuova comanda tavolo in corso.
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(function(){
      const b=document.getElementById('btnAbholSide');
      if(b){ b.onclick=function(){ window.assignAbhol(); }; }
    },80);
  });

  // Premendo Escape con carrello vuoto esce dalla modalità tavolo e torna ad Abholnummer.
  const oldEsc = window.escapeAction;
  window.escapeAction = function(){
    const did = leaveTableContextForQuickAbhol();
    if(did){
      try{ renderComanda(); }catch(e){}
      return;
    }
    if(typeof oldEsc==='function') return oldEsc.apply(this, arguments);
  };
})();
