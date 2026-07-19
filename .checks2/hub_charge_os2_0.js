
const key='zlina_hub_boxes';let rows=[];
try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
if(rows.length!==30)rows=Array.from({length:30},(_,i)=>({id:i+1,status:'READY'}));
function save(){localStorage.setItem(key,JSON.stringify(rows))}
function navigate(module,file,name){try{if(window.parent&&window.parent!==window&&typeof window.parent.showModule==='function'){window.parent.showModule(module);return}}catch(e){}open(file,name)}
function render(){document.getElementById('boxes').innerHTML=rows.map((b,i)=>`<div class="box ${b.status==='READY'?'':'busy'}" role="button" tabindex="0" data-testid="hub-charge-box-${String(b.id).padStart(2,'0')}-button" onclick="toggle(${i})"><div class="n">${String(b.id).padStart(2,'0')}</div><div class="ready">${b.status}</div></div>`).join('')}
function toggle(i){rows[i].status=rows[i].status==='READY'?'IN USO':'READY';save();render();let events=[];try{events=JSON.parse(localStorage.getItem('zlina_os2_databus_events')||'[]')}catch(e){}events.unshift({id:'HUB-'+Date.now(),type:'HUB_BOX_CHANGED',payload:{box:rows[i].id,status:rows[i].status},createdAt:new Date().toISOString()});localStorage.setItem('zlina_os2_databus_events',JSON.stringify(events.slice(0,300)))}
render();save();
