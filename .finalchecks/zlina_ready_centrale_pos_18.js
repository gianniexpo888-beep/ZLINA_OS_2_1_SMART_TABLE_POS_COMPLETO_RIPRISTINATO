
(function(){
  if(window.__STORNO_MULTI_ARTICOLI_FIX__) return;
  window.__STORNO_MULTI_ARTICOLI_FIX__ = true;

  function getQty(){
    try{
      var raw = '';
      if(typeof qtyBuffer !== 'undefined') raw = qtyBuffer;
      else if(window.qtyBuffer) raw = window.qtyBuffer;
      var n = parseInt(String(raw || '').replace(/\D/g,''), 10);
      return (!isNaN(n) && n > 0) ? n : 1;
    }catch(e){ return 1; }
  }

  function clearQty(){
    try{ qtyBuffer = ''; }catch(e){}
    try{ window.qtyBuffer = ''; }catch(e){}
    try{ if(typeof updateQtyDisplay === 'function') updateQtyDisplay(); }catch(e){}
  }

  // Funzione centrale storno multi: sostituisce lo storno singolo solo quando serve.
  function stornMultiIndex(i){
    try{
      if(i < 0 || typeof groupedRows === 'undefined' || !groupedRows || !groupedRows[i]) return false;

      var grp = groupedRows[i];
      var q = Math.min(getQty(), grp.indices.length);
      var removeSet = new Set(grp.indices.slice(-q));

      cart = cart.filter(function(_, idx){ return !removeSet.has(idx); });

      selectedGroupIndex = -1;
      stornMode = false;
      clearQty();

      if(typeof renderComanda === 'function') renderComanda();
      return true;
    }catch(e){
      return false;
    }
  }

  // Sostituisce la funzione chiamata quando tocchi una riga in modalità storno.
  try{
    stornGroupedRowByIndex = function(i){ stornMultiIndex(i); };
    window.stornGroupedRowByIndex = stornGroupedRowByIndex;
  }catch(e){
    window.stornGroupedRowByIndex = function(i){ stornMultiIndex(i); };
  }

  // Ripristino del bottone STORN: deve sempre attivarsi.
  // Se una riga è già selezionata, STORN esegue lo storno multi su quella riga.
  try{
    toggleStornMode = function(){
      if(typeof selectedGroupIndex !== 'undefined' && selectedGroupIndex !== -1){
        stornMultiIndex(selectedGroupIndex);
        return;
      }
      stornMode = !stornMode;
      selectedGroupIndex = -1;
      if(typeof renderComanda === 'function') renderComanda();
    };
    window.toggleStornMode = toggleStornMode;
  }catch(e){
    window.toggleStornMode = function(){
      try{
        if(window.selectedGroupIndex !== -1){
          stornMultiIndex(window.selectedGroupIndex);
          return;
        }
        window.stornMode = !window.stornMode;
        window.selectedGroupIndex = -1;
        if(typeof window.renderComanda === 'function') window.renderComanda();
      }catch(err){}
    };
  }

  // Aggancio diretto al bottone, anche se l'onclick HTML non prende la funzione giusta.
  function bindStornButton(){
    var buttons = Array.prototype.slice.call(document.querySelectorAll('button,div'));
    buttons.forEach(function(el){
      var txt = (el.textContent || '').trim().toLowerCase();
      if(txt === 'storn'){
        el.onclick = function(ev){
          if(ev) ev.preventDefault();
          window.toggleStornMode();
          return false;
        };
        el.style.cursor = 'pointer';
      }
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', bindStornButton);
  }else{
    bindStornButton();
  }
  setTimeout(bindStornButton, 300);
})();
