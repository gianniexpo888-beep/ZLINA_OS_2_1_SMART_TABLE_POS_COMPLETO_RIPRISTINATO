
const KEY='zlina_hub_boxes';
function load(){
  let rows=[];try{rows=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
  if(!Array.isArray(rows)||rows.length!==30)rows=Array.from({length:30},(_,i)=>({id:i+1,status:'READY'}));
  return rows;
}
function cls(s){s=String(s||'READY').toUpperCase();if(s.includes('GUAST')||s.includes('FAULT'))return'fault';if(s.includes('USO')||s.includes('RICARICA'))return'busy';return'ready'}
function render(){
  const rows=load();
  const status=rows.map(x=>String(x.status||'READY').toUpperCase());
  document.getElementById('free').textContent=status.filter(s=>s==='READY'||s==='LIBERO').length;
  document.getElementById('busy').textContent=status.filter(s=>s.includes('USO')||s.includes('RICARICA')).length;
  document.getElementById('booked').textContent=status.filter(s=>s.includes('PRENOT')).length;
  document.getElementById('fault').textContent=status.filter(s=>s.includes('GUAST')||s.includes('FAULT')).length;
  document.getElementById('grid').innerHTML=rows.map(b=>`<div class="box"><div class="n">BOX ${String(b.id).padStart(2,'0')}</div><div class="${cls(b.status)}">${b.status||'READY'}</div>${b.table?`<small>Tavolo ${b.table}</small>`:''}</div>`).join('');
}
window.addEventListener('storage',e=>{if(e.key===KEY)render()});setInterval(render,1000);render();
