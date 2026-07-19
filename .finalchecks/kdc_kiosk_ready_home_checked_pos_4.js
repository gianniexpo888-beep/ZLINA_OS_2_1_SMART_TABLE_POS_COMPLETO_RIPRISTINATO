
document.addEventListener('keydown', function(e){
  if (e.key === 'F5') e.preventDefault();
  if (e.ctrlKey && (e.key === 'r' || e.key === 'R')) e.preventDefault();
  if (e.key === 'Escape') window.location.href = 'home_launcher_pos.html';
}, true);
