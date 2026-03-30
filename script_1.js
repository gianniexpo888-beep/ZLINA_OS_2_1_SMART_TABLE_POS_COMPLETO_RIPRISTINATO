
(function(){
  if (window.__POS_STABILIZED__) return;
  window.__POS_STABILIZED__ = true;

  let winRefs = {
    KDC: null,
    ZMC: null,
    DRK: null
  };

  function safeOpen(kind, fileName){
    try{
      const ref = winRefs[kind];
      if (ref && !ref.closed){
        ref.focus();
        return ref;
      }
    }catch(e){}
    const w = window.open(fileName, kind + '_MONITOR', 'width=1600,height=1000');
    try{ if (w) w.focus(); }catch(e){}
    winRefs[kind] = w || null;
    return w;
  }

  window.openKDCWindow = function(){ return safeOpen('KDC', 'kdc_kiosk_ready_home_checked_pos.html'); };
  window.openZMCWindow = function(){ return safeOpen('ZHC', 'zhc_monitor.html'); };
  window.openDRKWindow = function(){ return safeOpen('DRK', 'monitor_drk_ready_home_checked_pos.html'); };

  // keep MAG as DRK if present
  document.addEventListener('DOMContentLoaded', function(){
    const mag = document.getElementById('magBtn');
    if (mag){
      mag.textContent = 'DRK';
      mag.onclick = window.openDRKWindow;
    }

    // ensure right column buttons exist once only
    const scroll = document.querySelector('.scroll');
    if (scroll){
      if (!document.getElementById('btnOpenKDC')){
        const b1 = document.createElement('div');
        b1.className = 'scrollBtn';
        b1.id = 'btnOpenKDC';
        b1.textContent = 'KDC';
        b1.onclick = window.openKDCWindow;
        scroll.appendChild(b1);
      }
      if (!document.getElementById('btnOpenZMC')){
        const b2 = document.createElement('div');
        b2.className = 'scrollBtn';
        b2.id = 'btnOpenZMC';
        b2.textContent = 'ZHC';
        b2.onclick = window.openZMCWindow;
        scroll.appendChild(b2);
      }
      if (!document.getElementById('btnOpenDRK')){
        const b3 = document.createElement('div');
        b3.className = 'scrollBtn';
        b3.id = 'btnOpenDRK';
        b3.textContent = 'DRK';
        b3.onclick = window.openDRKWindow;
        scroll.appendChild(b3);
      }
    }
  });

  // Prevent destructive ESC
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Clean dead refs periodically, light-weight
  window.setInterval(function(){
    ['KDC','ZMC','DRK'].forEach(function(k){
      try{
        if (winRefs[k] && winRefs[k].closed) winRefs[k] = null;
      }catch(e){
        winRefs[k] = null;
      }
    });
  }, 4000);
})();
