
(function(){
  function applyPressedFX(){
    document.querySelectorAll('.btn,.item,.scrollBtn,.printBtn,.pizzaBtn,.berichtOriginalBtn').forEach(el=>{
      if(el.dataset.zlBound === '1') return;
      el.dataset.zlBound = '1';
      ['pointerdown','mousedown','touchstart'].forEach(evt=>el.addEventListener(evt, ()=>el.classList.add('is-pressed'), {passive:true}));
      ['pointerup','mouseleave','touchend','touchcancel'].forEach(evt=>el.addEventListener(evt, ()=>el.classList.remove('is-pressed'), {passive:true}));
    });
  }

  function syncModes(){
    const map = [
      ['hausBtn', !!window.hausMode, 'is-on'],
      ['wrBtn', !!window.wrMode, 'is-info-on'],
      ['togoBtn', !!window.togoMode, 'is-warn-on'],
      ['stornBtn', !!window.stornMode, 'is-danger-on']
    ];
    map.forEach(([id, enabled, cls])=>{
      const el = document.getElementById(id);
      if(!el) return;
      el.classList.remove('is-on','is-info-on','is-warn-on','is-danger-on');
      if(enabled) el.classList.add(cls);
      if(!enabled){ el.style.background=''; el.style.color=''; }
    });
  }

  function enhanceLabels(){
    document.querySelectorAll('#catPanel .btn, #itemGrid .item').forEach(el=>{
      const txt = (el.textContent || '').trim().toLowerCase();
      if(!txt) return;
      if(/pizza|pinsa/.test(txt)) el.style.boxShadow += ', 0 0 18px rgba(255,138,0,.18)';
      if(/bar|cola|sprite|mirinda|bier|wein|caff|espresso/.test(txt)) el.style.boxShadow += ', 0 0 18px rgba(0,229,255,.12)';
    });
  }

  const originalRenderComanda = window.renderComanda;
  if (typeof originalRenderComanda === 'function') {
    window.renderComanda = function(){
      const out = originalRenderComanda.apply(this, arguments);
      syncModes();
      applyPressedFX();
      return out;
    };
  }

  const originalRenderCats = window.renderCats;
  if (typeof originalRenderCats === 'function') {
    window.renderCats = function(){
      const out = originalRenderCats.apply(this, arguments);
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  }

  const originalRenderGrid = window.renderGrid;
  if (typeof originalRenderGrid === 'function') {
    window.renderGrid = function(){
      const out = originalRenderGrid.apply(this, arguments);
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  }

  const originalRenderRecentOrders = window.renderRecentOrders;
  if (typeof originalRenderRecentOrders === 'function') {
    window.renderRecentOrders = function(){
      const out = originalRenderRecentOrders.apply(this, arguments);
      applyPressedFX();
      return out;
    };
  }

  const originalInit = window.init;
  if (typeof originalInit === 'function') {
    window.init = function(){
      const out = originalInit.apply(this, arguments);
      syncModes();
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  } else {
    document.addEventListener('DOMContentLoaded', ()=>{ syncModes(); applyPressedFX(); enhanceLabels(); });
  }
  try{ syncModes(); applyPressedFX(); enhanceLabels(); }catch(e){}
})();
