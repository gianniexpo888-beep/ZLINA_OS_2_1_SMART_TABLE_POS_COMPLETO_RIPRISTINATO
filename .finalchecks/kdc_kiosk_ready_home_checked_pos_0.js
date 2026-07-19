
(function(){
  if (window.__MONITOR_STABILIZED__) return;
  window.__MONITOR_STABILIZED__ = true;

  function goToPOSHome(){
    try{
      if (window.opener && !window.opener.closed){
        window.opener.focus();
        window.close();
        return;
      }
    }catch(e){}
    window.location.href = 'home_launcher_pos.html';
  }

  document.addEventListener('DOMContentLoaded', function(){
    if (!document.getElementById('btnBackPOS')){
      const btn = document.createElement('div');
      btn.id = 'btnBackPOS';
      btn.title = 'Torna alla home POS';
      btn.textContent = '↺';
      btn.onclick = goToPOSHome;
      document.body.appendChild(btn);
    }
  });

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
      goToPOSHome();
    }
  }, true);
})();
