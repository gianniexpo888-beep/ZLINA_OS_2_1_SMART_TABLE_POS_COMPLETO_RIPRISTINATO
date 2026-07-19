
(function(){
  if(window.__ZLINA_ABHOLNUMBER_RESTORE_V4_CLEAN__) return;
  window.__ZLINA_ABHOLNUMBER_RESTORE_V4_CLEAN__ = true;

  function onlyDigits(v){ return String(v == null ? '' : v).replace(/\D/g,''); }
  function readBuf(){ try{ return String(qtyBuffer || ''); }catch(e){ return String(window.qtyBuffer || ''); } }
  function writeBuf(v){ try{ qtyBuffer = String(v || ''); }catch(e){} window.qtyBuffer = String(v || ''); }
  function readAbhol(){ try{ return Number(abholNumber || 0); }catch(e){ return Number(window.abholNumber || 0); } }
  function writeAbhol(n){ try{ abholNumber = n; }catch(e){} window.abholNumber = n; }

  function isMoneyMode(){
    try{ if(typeof opsMode !== 'undefined' && (opsMode === 'divers' || opsMode === 'divers_speisen' || opsMode === 'rabatt')) return true; }catch(e){}
    return false;
  }
  function moneyText(d){
    var s = onlyDigits(d); if(!s) return '0,00';
    var n = Number(s) / 100;
    return n.toFixed(2).replace('.', ',');
  }
  window.updateQtyDisplay = function(){
    var el = document.getElementById('qtyBuffer');
    if(!el) return;
    var b = readBuf();
    el.textContent = isMoneyMode() ? (b ? moneyText(b) : '0,00') : (b || '1');
  };
  window.qtyKey = function(k){
    k = String(k);
    var b = onlyDigits(readBuf());
    if(isMoneyMode()){
      b = (k === '00') ? ((b || '0') + '00') : (b + onlyDigits(k));
      b = b.replace(/^0+(?=\d)/,'').slice(0,6);
    }else{
      b = (k === '00') ? (b ? b + '00' : '100') : (b + onlyDigits(k));
      b = b.replace(/^0+(?=\d)/,'').slice(0,3);
    }
    writeBuf(b);
    window.updateQtyDisplay();
    return false;
  };
  window.resetQty = function(){ writeBuf(''); window.updateQtyDisplay(); return false; };

  function clearSalaContextIfEmpty(){
    try{
      var empty = (typeof cart !== 'undefined' && Array.isArray(cart)) ? cart.length === 0 : true;
      if(!empty) return;
      if(window.marinaSalaAPI && typeof window.marinaSalaAPI.clearActive === 'function') window.marinaSalaAPI.clearActive();
      localStorage.setItem('marina_sala_active_table','');
    }catch(e){}
  }
  function refreshAbholVisual(){
    var n = readAbhol() || 0;
    var box = document.getElementById('abholPanelDisplay');
    if(box && !/^ABHOLNUMMER\b/.test(String(box.textContent||'').trim())){
      box.innerHTML = 'ABHOLNUMMER <span id="abholPanelValue" style="margin-left:14px">'+String(n)+'</span>';
    }
    var v = document.getElementById('abholPanelValue');
    if(v) v.textContent = String(n);
  }

  window.assignAbhol = function(){
    clearSalaContextIfEmpty();
    var b = onlyDigits(readBuf()).slice(0,3);
    var n = parseInt(b,10);
    if(!isNaN(n) && n > 0){
      writeAbhol(n);
      writeBuf('');
      try{ if(typeof opsMode !== 'undefined') opsMode = 'normal'; }catch(e){}
      window.updateQtyDisplay();
      refreshAbholVisual();
      try{ if(typeof renderComanda === 'function') renderComanda(); }catch(e){}
      try{ if(typeof renderRecentOrders === 'function') renderRecentOrders(); }catch(e){}
      try{
        var payload = {number:n, abhol:n, at:new Date().toISOString(), source:'POS'};
        localStorage.setItem('marina_abholnummer_chiamata_v1', JSON.stringify(payload));
        localStorage.setItem('zlina_abhol_call', JSON.stringify(payload));
        localStorage.setItem('zlina_realtime_ping', String(Date.now()));
        if(window.BroadcastChannel){
          var bc = new BroadcastChannel('zlina-pos-realtime');
          bc.postMessage({type:'abholnummer', data:payload});
          setTimeout(function(){ try{bc.close();}catch(e){} }, 250);
        }
      }catch(e){}
    }else{
      window.updateQtyDisplay();
      refreshAbholVisual();
    }
    return false;
  };
  window.callAbholnummer = window.assignAbhol;
  window.ripristinaAbholnummer = window.assignAbhol;

  function bind(){
    var b = document.getElementById('btnAbholSide');
    if(b){ b.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.assignAbhol(); }; }
    document.querySelectorAll('.btn.num[onclick]').forEach(function(el){
      var oc = String(el.getAttribute('onclick') || '');
      var m = oc.match(/qtyKey\(['\"]?([^'\")]+)['\"]?\)/);
      if(m){ el.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.qtyKey(m[1]); }; }
      else if(/resetQty\(/.test(oc)){ el.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.resetQty(); }; }
    });
  }
  function boot(){ bind(); window.updateQtyDisplay(); refreshAbholVisual(); setTimeout(bind,300); setTimeout(function(){bind(); refreshAbholVisual();},1200); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
