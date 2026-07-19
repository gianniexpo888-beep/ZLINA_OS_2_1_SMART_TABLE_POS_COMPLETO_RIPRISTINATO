
const labels={
  pos:"POS — Cassa",sala:"Sala Aurich",smart:"Smart Table",hub:"ZHC — Hub Charge",
  ceo:"CEO360",kdc:"KDC",cameriere:"Cameriere",manager:"Manager",drk:"DRK Monitor"
};
const KEY="zlina_os2_last_module";

window.showModule = function showModule(id){
  document.querySelectorAll(".frame").forEach(f=>f.classList.toggle("active",f.id===id));
  document.querySelectorAll("button[data-target]").forEach(b=>b.classList.toggle("active",b.dataset.target===id));
  document.getElementById("currentModule").textContent=labels[id]||id;
  localStorage.setItem(KEY,id);

  // Event bus shared among all modules.
  let events=[];
  try{events=JSON.parse(localStorage.getItem("zlina_os2_databus_events")||"[]")}catch(e){}
  events.unshift({id:"NAV-"+Date.now(),type:"MODULE_OPENED",payload:{module:id},createdAt:new Date().toISOString()});
  localStorage.setItem("zlina_os2_databus_events",JSON.stringify(events.slice(0,300)));
}


window.openTableInPOS = function(tableId){
  const posFrame=document.getElementById('pos');
  if(!posFrame) return false;
  try{
    const ok=posFrame.contentWindow &&
             typeof posFrame.contentWindow.zlinaOpenExternalTable==='function' &&
             posFrame.contentWindow.zlinaOpenExternalTable(tableId);
    if(ok){
      window.showModule('pos');
      return true;
    }
  }catch(e){
    console.error('[ZLINA OS 2.1] ponte Sala-POS fallito',e);
  }
  return false;
};


document.querySelectorAll("button[data-target]").forEach(b=>{
  b.addEventListener("click",()=>showModule(b.dataset.target));
});

document.addEventListener("DOMContentLoaded",()=>{
  const saved=localStorage.getItem(KEY);
  if(saved && document.getElementById(saved)) showModule(saved);
});
