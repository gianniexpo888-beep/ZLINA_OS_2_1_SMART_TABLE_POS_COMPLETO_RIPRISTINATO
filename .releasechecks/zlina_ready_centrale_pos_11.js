
(function(){
  document.addEventListener('DOMContentLoaded', function(){
    const homeNodes = Array.from(document.querySelectorAll('button, a, .btn')).filter(el => ((el.textContent || '').trim().toUpperCase() === 'HOME'));
    if (homeNodes.length > 1) {
      homeNodes.slice(1).forEach(el => el.remove());
    }
    const greenHome = homeNodes[0] || null;
    if (greenHome) {
      greenHome.onclick = function(e){
        e.preventDefault();
        e.stopPropagation();
        window.location.replace('zlina_ready_centrale_pos.html');
      };
      if (greenHome.tagName === 'A') greenHome.setAttribute('href', 'zlina_ready_centrale_pos.html');
    }
  });
})();
