
(function(){
 if(window.__HUB_MONGO_PRIMARY__) return;
 const RATE_KWH_H=0.35, RATE_EUR_H=1.00;
 const q=s=>document.querySelector(s), pad=n=>String(n).padStart(2,"0");
 const fmt=sec=>pad(Math.floor(sec/3600))+":"+pad(Math.floor((sec%3600)/60))+":"+pad(sec%60);
 const elapsed=b=>b.startedAt?Math.max(0,Math.floor((Date.now()-Number(b.startedAt))/1000)):0;
 const calc=b=>{let h=elapsed(b)/3600;b.energy=+(h*RATE_KWH_H).toFixed(2);b.amount=+(h*RATE_EUR_H).toFixed(2);return b};
 const key=(b)=>{let r=Math.floor(1000+Math.random()*9000), n=pad(b.no); if(b.mode==="table"&&b.table)return "TAV"+b.table+"-BOX"+n+"-"+r; if(b.mode==="order"&&b.order)return "ORD"+b.order+"-BOX"+n+"-"+r; if(b.mode==="consumption")return "CONS-BOX"+n+"-"+r; return "BOX"+n+"-Q"+r};
 const oldLoad=window.hubLoad;
 window.hubLoad=function(){let boxes=oldLoad?oldLoad():[];boxes.forEach(b=>{b.mode=b.mode||"free";b.table=b.table||"";b.order=b.order||"";b.key=b.key||"";b.startedAt=b.startedAt||null;if(b.status==="charging")calc(b)}); if(window.hubSave)hubSave(boxes); return boxes};
 const oldOpen=window.hubOpenBox;
 window.hubOpenBox=function(no){let b=hubLoad().find(x=>x.no===no); if(!b){if(oldOpen)oldOpen(no);return} 
  q("#hubPanelTitle").textContent="BOX "+pad(no); q("#hubBoxNo").value=b.no; q("#hubStatus").value=b.status; q("#hubService").value=b.service||"e-bike"; q("#hubClient").value=b.client||""; q("#hubStart").value=b.start||""; q("#hubEnd").value=b.end||"";
  if(q("#hubMode"))q("#hubMode").value=b.mode||"free"; if(q("#hubTable"))q("#hubTable").value=b.table||""; if(q("#hubOrder"))q("#hubOrder").value=b.order||""; if(q("#hubKey"))q("#hubKey").value=b.key||"";
  if(q("#hubTimerLive"))q("#hubTimerLive").textContent=fmt(elapsed(b)); if(q("#hubAutoEnergy"))q("#hubAutoEnergy").textContent=(+b.energy||0).toFixed(2)+" kWh"; if(q("#hubAutoAmount"))q("#hubAutoAmount").textContent="€ "+(+b.amount||0).toFixed(2);
  if(q("#hubAmount"))q("#hubAmount").value=(+b.amount||0).toFixed(2);
 };
 const oldRender=window.hubRender;
 window.hubRender=function(){let boxes=hubLoad(), grid=q("#hubGrid"); if(!grid){if(oldRender)oldRender();return}
  const c=s=>boxes.filter(b=>b.status===s).length; q("#hubFree").textContent=c("free"); q("#hubCharging").textContent=c("charging"); q("#hubBooked").textContent=c("booked"); q("#hubFault").textContent=c("fault");
  q("#hubKwh").textContent=boxes.reduce((a,b)=>a+(+b.energy||0),0).toFixed(2)+" kWh"; q("#hubRevenue").textContent="€ "+boxes.reduce((a,b)=>a+(+b.amount||0),0).toFixed(2);
  grid.innerHTML=boxes.map(b=>`<div class="hub-box ${b.status}" onclick="hubOpenBox(${b.no})"><div class="boxno">BOX ${pad(b.no)}</div><div class="state">${hubLabel?hubLabel(b.status):b.status}</div><div class="info">${b.service||"-"}<br>${b.client?("Cliente: "+b.client):"Disponibile"}<br>${b.key?("Q: "+b.key):""}<br>${b.status==="charging"?("Timer: "+fmt(elapsed(b))):"Orario non impostato"}</div></div>`).join("");
 };
 window.hubStartCharge=function(){let no=+q("#hubBoxNo").value||1, boxes=hubLoad(), b=boxes.find(x=>x.no===no);
  b.status="charging"; b.mode=q("#hubMode")?q("#hubMode").value:"free"; b.table=q("#hubTable")?q("#hubTable").value:""; b.order=q("#hubOrder")?q("#hubOrder").value:""; b.client=q("#hubClient").value||""; b.service=q("#hubService").value||"e-bike"; b.start=q("#hubStart").value||new Date().toTimeString().slice(0,5); b.end=q("#hubEnd").value||""; b.startedAt=Date.now(); b.key=key(b); b.energy=0; b.amount=0; hubSave(boxes); if(window.hubLogAdd)hubLogAdd("BOX "+no+" avviato: "+b.key); hubRender(); hubOpenBox(no);
 };
 window.hubSaveBox=function(){let no=+q("#hubBoxNo").value||1, boxes=hubLoad(), b=boxes.find(x=>x.no===no);
  b.status=q("#hubStatus").value;b.service=q("#hubService").value;b.client=q("#hubClient").value;b.start=q("#hubStart").value;b.end=q("#hubEnd").value;b.mode=q("#hubMode")?q("#hubMode").value:"free";b.table=q("#hubTable")?q("#hubTable").value:"";b.order=q("#hubOrder")?q("#hubOrder").value:""; if(b.status==="charging"&&!b.startedAt)b.startedAt=Date.now(); if(b.status==="charging"&&!b.key)b.key=key(b); if(b.status==="charging")calc(b); hubSave(boxes); if(window.hubLogAdd)hubLogAdd("BOX "+no+" salvato"); hubRender(); hubOpenBox(no);
 };
 window.hubCloseService=function(){let no=+q("#hubBoxNo").value||1, boxes=hubLoad(), b=boxes.find(x=>x.no===no); calc(b); if(window.hubLogAdd)hubLogAdd("BOX "+no+" chiuso. Q "+(b.key||"-")+" · € "+(+b.amount||0).toFixed(2)); b.status="free";b.client="";b.start="";b.end="";b.startedAt=null;b.key="";b.energy=0;b.amount=0;b.table="";b.order="";b.mode="free"; hubSave(boxes); hubRender(); hubOpenBox(no)};
 setInterval(()=>{ if(document.activeElement && document.activeElement.closest && document.activeElement.closest(".hub-side")) return; let no=q("#hubBoxNo")?(+q("#hubBoxNo").value||1):1; hubRender(); hubOpenBox(no)},1000);
})();
