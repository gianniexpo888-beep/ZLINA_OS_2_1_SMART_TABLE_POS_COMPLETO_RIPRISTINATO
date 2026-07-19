
(function(){
  const CENTRAL_POS = 'zlina_ready_centrale_pos.html';
  try { localStorage.setItem('marina_single_pos', CENTRAL_POS); } catch(e) {}
  document.addEventListener('DOMContentLoaded', function(){
    ['btnHome','homeBtn','backBtn'].forEach(function(id){
      const el = document.getElementById(id);
      if(el){
        el.onclick = function(e){
          e.preventDefault();
          e.stopPropagation();
          window.location.replace(CENTRAL_POS);
        };
      }
    });
    Array.from(document.querySelectorAll('button, .btn, a')).forEach(function(el){
      const txt = (el.textContent || '').trim().toLowerCase();
      if(txt === '↩ home' || txt === 'home' || txt === 'indietro' || txt === 'back'){
        el.onclick = function(e){
          e.preventDefault();
          e.stopPropagation();
          window.location.replace(CENTRAL_POS);
        };
        if(el.tagName === 'A') el.setAttribute('href', CENTRAL_POS);
      }
    });
  });
})();
