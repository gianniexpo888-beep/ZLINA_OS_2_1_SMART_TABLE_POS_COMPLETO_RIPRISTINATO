
(function(){
  window.ceoSafeLog = window.ceoSafeLog || [];
  window.toast = window.toast || function(txt){
    try{
      var t=document.getElementById('toast');
      if(t){
        t.textContent=String(txt||'');
        t.style.display='block';
        clearTimeout(window.__ceoToast);
        window.__ceoToast=setTimeout(function(){t.style.display='none';},1800);
      }else{
        console.log('[CEO360]', txt);
      }
    }catch(e){ console.log('[CEO360]', txt); }
  };
  window.renderGlobalAbsenceCalendar = window.renderGlobalAbsenceCalendar || function(bus){
    window.__ceoPendingAbsenceRender = bus || true;
    console.log('[CEO360F3.1] renderGlobalAbsenceCalendar pending until full script is ready');
  };
})();
