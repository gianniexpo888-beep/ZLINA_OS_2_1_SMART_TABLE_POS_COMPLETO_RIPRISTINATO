
(function(){
  function openMagazzinoFromHash(){
    try{
      if(String(location.hash||'').toLowerCase() !== '#magazzino') return;
      var tries=0;
      var timer=setInterval(function(){
        tries++;
        var btn=document.getElementById('btnMagazzino');
        if(btn){ btn.click(); clearInterval(timer); }
        if(tries>25) clearInterval(timer);
      },200);
    }catch(e){console.warn('HOTFIX magazzino hash',e);}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',openMagazzinoFromHash);
  else openMagazzinoFromHash();
})();
