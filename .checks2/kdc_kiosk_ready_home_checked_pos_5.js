
(function(){
  if(window.__MONITOR_REALTIME_FAST_BUS__) return;
  window.__MONITOR_REALTIME_FAST_BUS__ = true;

  var lastKick = 0;
  function callIf(name){
    try{ if(typeof window[name] === 'function') window[name](); }catch(e){}
  }
  function refreshNow(){
    var now = Date.now();
    if(now - lastKick < 80) return;
    lastKick = now;
    requestAnimationFrame(function(){
      [
        'loadOrders','loadComande','loadTickets','loadFromStorage','readOrders',
        'syncOrders','updateOrders','renderOrders','render','renderAll','refresh','aggiorna'
      ].forEach(callIf);
    });
  }

  window.addEventListener('storage', function(e){
    if(!e || !e.key) return;
    var k = String(e.key).toLowerCase();
    if(k.includes('zlina') || k.includes('kdc') || k.includes('order') || k.includes('comanda') || k.includes('marina') || k.includes('recent')){
      refreshNow();
    }
  });

  try{
    var bc = new BroadcastChannel('zlina-pos-realtime');
    bc.onmessage = refreshNow;
    window.__zlinaRealtimeBC = bc;
  }catch(e){}

  setInterval(refreshNow, 300);
  document.addEventListener('visibilitychange', refreshNow);
  window.addEventListener('focus', refreshNow);
  setTimeout(refreshNow, 120);
})();
