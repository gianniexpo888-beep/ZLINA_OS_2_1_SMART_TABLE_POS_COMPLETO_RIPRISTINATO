
document.addEventListener('DOMContentLoaded', function(){
  const btn = document.getElementById('btnMagazzino');
  const overlay = document.getElementById('zl-inv-overlay');
  const closeBtn = document.getElementById('zl-inv-close');

  if (btn && overlay) {
    btn.style.cursor = 'pointer';
    btn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      overlay.classList.add('open');
      if (typeof window.zlInvRenderAll === 'function') {
        window.zlInvRenderAll();
      }
    });
  }

  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', function(){
      overlay.classList.remove('open');
    });
  }

  overlay?.addEventListener('click', function(e){
    if (e.target === overlay) {
      overlay.classList.remove('open');
    }
  });
});
