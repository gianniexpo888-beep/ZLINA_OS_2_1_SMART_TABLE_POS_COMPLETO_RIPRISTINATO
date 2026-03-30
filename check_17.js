
(function(){
  if(window.__POS_REALTIME_BROADCAST_FAST__) return;
  window.__POS_REALTIME_BROADCAST_FAST__ = true;

  var bc = null;
  try{ bc = new BroadcastChannel('zlina-pos-realtime'); }catch(e){}

  function ping(){
    try{ localStorage.setItem('zlina_realtime_ping', String(Date.now())); }catch(e){}
    try{ if(bc) bc.postMessage({type:'orders-updated', t:Date.now()}); }catch(e){}
  }

  try{
    var oldSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k, v){
      var r = oldSetItem(k, v);
      try{
        var key = String(k).toLowerCase();
        if(key !== 'zlina_realtime_ping' && (key.includes('zlina') || key.includes('kdc') || key.includes('order') || key.includes('comanda') || key.includes('marina') || key.includes('recent'))){
          setTimeout(ping, 0);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}

  function wrap(name){
    try{
      if(typeof window[name] !== 'function' || window[name].__rtWrapped) return;
      var old = window[name];
      window[name] = function(){
        var res = old.apply(this, arguments);
        setTimeout(ping, 0);
        setTimeout(ping, 120);
        return res;
      };
      window[name].__rtWrapped = true;
    }catch(e){}
  }

  setTimeout(function(){
    [
      'sendToKDC','sendOrderToKDC','inviaComanda','erogaComanda','stampaComanda',
      'printKitchen','confirmOrder','confermaComanda','incassaBar','renderComanda'
    ].forEach(wrap);
  }, 200);

  window.zlinaRealtimePing = ping;
})();
