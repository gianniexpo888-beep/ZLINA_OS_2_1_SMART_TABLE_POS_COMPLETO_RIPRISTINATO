
(function(){
  function cleanQty(){
    var el=document.getElementById('qtyBuffer');
    if(!el) return;
    var t=String(el.textContent||'');
    if(t.indexOf('[object')!==-1 || t.indexOf('HTMLDivElement')!==-1) el.textContent='1';
  }
  function forceBootMenu(){
    try{ if(typeof renderCats==='function') renderCats(); }catch(e){}
    try{ if(typeof renderGrid==='function') renderGrid(); }catch(e){}
    try{ if(typeof renderComanda==='function') renderComanda(); }catch(e){}
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(forceBootMenu, 50);
    setTimeout(forceBootMenu, 400);
    setTimeout(cleanQty, 80);
    setInterval(cleanQty, 300);
  });
})();
