
(function(){
  if(window.__HUB_MONGO_PRIMARY__) return;
  const KEY="zlina_hub_charge_1_0_native";
  const LOG="zlina_hub_charge_log_native";
  function q(s){return document.querySelector(s)}
  window.hubLoad=function(){
    let data=localStorage.getItem(KEY);
    if(data){try{return JSON.parse(data)}catch(e){}}
    let boxes=Array.from({length:30},(_,i)=>({no:i+1,status:"free",service:"e-bike",client:"",start:"",end:"",energy:0,amount:0}));
    localStorage.setItem(KEY,JSON.stringify(boxes));
    return boxes;
  };
  window.hubSave=function(boxes){localStorage.setItem(KEY,JSON.stringify(boxes));};
  window.hubLabel=function(s){return {free:"LIBERO",charging:"IN RICARICA",booked:"PRENOTATO",fault:"GUASTO"}[s]||s};
  window.hubLogAdd=function(msg){
    let arr=[];try{arr=JSON.parse(localStorage.getItem(LOG)||"[]")}catch(e){}
    arr.unshift(new Date().toLocaleString()+" — "+msg);
    localStorage.setItem(LOG,JSON.stringify(arr.slice(0,80)));
  };
  window.hubRender=function(){
    const boxes=hubLoad(), grid=q("#hubGrid"); if(!grid)return;
    const count=s=>boxes.filter(b=>b.status===s).length;
    q("#hubFree").textContent=count("free");
    q("#hubCharging").textContent=count("charging");
    q("#hubBooked").textContent=count("booked");
    q("#hubFault").textContent=count("fault");
    q("#hubKwh").textContent=boxes.reduce((a,b)=>a+(+b.energy||0),0).toFixed(1)+" kWh";
    q("#hubRevenue").textContent="€ "+boxes.reduce((a,b)=>a+(+b.amount||0),0).toFixed(2);
    grid.innerHTML=boxes.map(b=>`<div class="hub-box ${b.status}" onclick="hubOpenBox(${b.no})">
      <div class="boxno">BOX ${String(b.no).padStart(2,"0")}</div>
      <div class="state">${hubLabel(b.status)}</div>
      <div class="info">${b.service||"-"}<br>${b.client?("Cliente: "+b.client):"Disponibile"}<br>${b.start&&b.end?("Ora: "+b.start+" → "+b.end):"Orario non impostato"}</div>
    </div>`).join("");
    let logs=[];try{logs=JSON.parse(localStorage.getItem(LOG)||"[]")}catch(e){}
    q("#hubLog").innerHTML=logs.map(x=>"<div>"+x+"</div>").join("");
  };
  window.hubOpenBox=function(no){
    const b=hubLoad().find(x=>x.no===no); if(!b)return;
    q("#hubPanelTitle").textContent="BOX "+String(no).padStart(2,"0");
    q("#hubBoxNo").value=b.no; q("#hubStatus").value=b.status; q("#hubService").value=b.service||"e-bike";
    q("#hubClient").value=b.client||""; q("#hubStart").value=b.start||""; q("#hubEnd").value=b.end||"";
    q("#hubEnergy").value=b.energy||0; q("#hubAmount").value=b.amount||0;
  };
  window.hubSaveBox=function(){
    const no=+q("#hubBoxNo").value||1; const boxes=hubLoad(); const b=boxes.find(x=>x.no===no);
    b.status=q("#hubStatus").value; b.service=q("#hubService").value; b.client=q("#hubClient").value;
    b.start=q("#hubStart").value; b.end=q("#hubEnd").value; b.energy=+q("#hubEnergy").value||0; b.amount=+q("#hubAmount").value||0;
    hubSave(boxes); hubLogAdd("BOX "+no+" salvato: "+hubLabel(b.status)); hubRender(); hubOpenBox(no);
  };
  window.hubCloseService=function(){
    const no=+q("#hubBoxNo").value||1; const boxes=hubLoad(); const b=boxes.find(x=>x.no===no);
    b.status="free"; b.client=""; b.start=""; b.end=""; b.energy=0; b.amount=0;
    hubSave(boxes); hubLogAdd("BOX "+no+" servizio chiuso"); hubRender(); hubOpenBox(no);
  };
  window.hubNewCharge=function(){const b=hubLoad().find(x=>x.status==="free"); if(b){hubOpenBox(b.no); q("#hubStatus").value="charging";}};
  window.hubMarkFault=function(){q("#hubStatus").value="fault"; hubSaveBox();};
  window.hubResetDay=function(){localStorage.removeItem(KEY); hubLogAdd("Reset giornata"); hubRender(); hubOpenBox(1);};
  window.hubExport=function(){
    const payload={boxes:hubLoad(),log:JSON.parse(localStorage.getItem(LOG)||"[]")};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="zlina_hub_charge_export.json"; a.click();
  };
  window.showHubCharge=function(){
    const hub=q("#hubChargeSection"); if(!hub){alert("Hub Charge non trovato");return;}
    const parent=hub.parentElement;
    Array.from(parent.children).forEach(el=>{ if(el!==hub && !el.matches("script,style")) el.style.display="none"; });
    hub.style.display="block";
    document.querySelectorAll(".zlina-hub-menu-btn").forEach(b=>b.classList.add("active"));
    hubRender(); hubOpenBox(1);
    window.scrollTo(0,0);
  };
  document.addEventListener("DOMContentLoaded",()=>{setTimeout(hubRender,200);});
})();
