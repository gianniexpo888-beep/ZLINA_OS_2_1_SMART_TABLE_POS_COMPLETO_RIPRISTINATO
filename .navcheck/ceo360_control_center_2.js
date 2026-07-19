
(function(){
  window.toast = window.toast || function(txt){ console.log('[CEO360]', txt); };
  if(typeof window.renderGlobalAbsenceCalendar !== 'function'){
    window.renderGlobalAbsenceCalendar = function(bus){
      try{
        if(typeof renderOperators === 'function'){ renderOperators(); }
      }catch(e){ console.log('[CEO360F3.1] fallback calendar render', e); }
    };
  }
  window.addEventListener('error', function(e){
    if(String(e.message||'').indexOf('toast is not a function')>=0){
      window.toast = function(txt){ console.log('[CEO360]', txt); };
      e.preventDefault();
    }
  });
  try{
    if(window.__ceoPendingAbsenceRender && typeof window.renderGlobalAbsenceCalendar === 'function'){
      window.renderGlobalAbsenceCalendar(window.__ceoBus || null);
      window.__ceoPendingAbsenceRender = false;
    }
  }catch(e){}
})();
