
(function(){
  let dashboard={config:{lockerCount:30},summary:{},activeSessions:[],history:[]};
  let activeBox=1;
  const q=s=>document.querySelector(s);
  const statuses={free:'LIBERO',reserved:'PRENOTATO',charging:'IN RICARICA',completed:'COMPLETATO',collected:'RITIRATO'};
  const boxClass=s=>s==='reserved'?'booked':s;
  const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const selectedSession=()=>dashboard.activeSessions.find(x=>Number(x.lockerNumber)===Number(activeBox));
  const fieldFocused=()=>q('#hubChargeSection')?.contains(document.activeElement)&&['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName);
  const hhmm=value=>{if(!value)return'';const date=new Date(value);return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`};
  function payload(status){
    const feeMode=q('#hubFeeMode').value;
    const amount=Math.max(0,Number(q('#hubAmount').value||0));
    return {customerType:q('#hubMode').value,tableNumber:q('#hubTable').value,batteryId:q('#hubOrder').value,batteryType:q('#hubService').value,lockerNumber:Number(q('#hubBoxNo').value||activeBox),status,feeMode,flatFee:feeMode==='flat'?amount:0,hourlyRate:feeMode==='time'?amount:0,customerReference:q('#hubClient').value,notes:''};
  }
  function renderGrid(){
    const s=dashboard.summary||{};q('#hubFree').textContent=s.available||0;q('#hubCharging').textContent=s.charging||0;q('#hubBooked').textContent=s.reserved||0;q('#hubFault').textContent=s.completedTotal||0;q('#hubKwh').textContent=s.historyCount||0;q('#hubRevenue').textContent='€'+Number(s.revenueTotal||0).toFixed(2);
    q('#hubChargeSection>.sub').textContent=`${s.lockerCount||30} locker e-mobility · ${s.active||0} sessioni attive · MongoDB multi-device`;
    const byLocker=new Map((dashboard.activeSessions||[]).map(x=>[Number(x.lockerNumber),x]));
    q('#hubGrid').innerHTML=Array.from({length:Number(s.lockerCount||30)},(_,i)=>{const no=i+1,x=byLocker.get(no),state=x?.status||'free';return `<button class="hub-box ${boxClass(state)}" data-testid="ceo-hub-locker-${String(no).padStart(2,'0')}-button" onclick="hubOpenBox(${no})"><div class="boxno">BOX ${String(no).padStart(2,'0')}</div><span class="state">${statuses[state]||state}</span><div class="info">${x?`${esc(x.tableNumber||'WALK-IN')} · ${esc(x.batteryId)}<br>${esc(x.customerReference||x.batteryType)} · € ${Number(x.amount||0).toFixed(2)}`:'Disponibile per una nuova sessione'}</div></button>`}).join('');
    const rows=[...(dashboard.activeSessions||[]),...(dashboard.history||[]).slice(0,20)];q('#hubLog').innerHTML=rows.map(x=>`<div><b>${esc(x.lockerId)} · ${esc(x.tableNumber||'WALK-IN')}</b> · ${statuses[x.status]||x.status} · ${esc(x.batteryId)} · € ${Number(x.amount||0).toFixed(2)}</div>`).join('')||'Nessuna sessione registrata.';
  }
  function fillForm(){
    const x=selectedSession();q('#hubPanelTitle').textContent=`BOX ${String(activeBox).padStart(2,'0')}`;q('#hubBoxNo').value=activeBox;q('#hubStatus').value=x?.status||'free';q('#hubService').value=x?.batteryType||'e-bike';q('#hubClient').value=x?.customerReference||'';q('#hubStart').value=hhmm(x?.startTime);q('#hubEnd').value=hhmm(x?.endTime);q('#hubMode').value=x?.customerType||'table';q('#hubTable').value=x?.tableNumber||'';q('#hubOrder').value=x?.batteryId||'';q('#hubKey').value=x?.id||'';q('#hubFeeMode').value=x?.feeMode||'free';q('#hubAmount').value=x?.feeMode==='time'?Number(x.hourlyRate||0):Number(x?.flatFee||x?.amount||0);updateTimer();
  }
  function updateTimer(){const x=selectedSession();let seconds=0;if(x?.startTime&&x.status==='charging')seconds=Math.max(0,Math.floor((Date.now()-new Date(x.startTime).getTime())/1000));const h=String(Math.floor(seconds/3600)).padStart(2,'0'),m=String(Math.floor(seconds%3600/60)).padStart(2,'0'),s=String(seconds%60).padStart(2,'0');q('#hubTimerLive').textContent=`${h}:${m}:${s}`;q('#hubAutoEnergy').textContent=(seconds/3600*.15).toFixed(2)+' kWh';q('#hubAutoAmount').textContent='€ '+Number(x?.amount||0).toFixed(2)}
  async function sync(){try{const r=await fetch('/api/hub/dashboard',{cache:'no-store'});if(!r.ok)throw new Error();dashboard=await r.json();window.__hubDashboard=dashboard;renderGrid();if(!fieldFocused())fillForm()}catch(e){q('#hubLog').textContent='Backend Hub Charge non raggiungibile.'}}
  async function request(url,options){const r=await fetch(url,options);const d=await r.json();if(!r.ok)throw new Error(d.detail||'Operazione non riuscita');await sync();return d}
  window.hubOpenBox=no=>{activeBox=no;fillForm()};
  window.hubNewCharge=()=>window.open('zhc_monitor.html','ZHC');
  window.hubSaveBox=()=>window.open('zhc_monitor.html','ZHC');
  window.hubStartCharge=()=>window.open('zhc_monitor.html','ZHC');
  window.hubCloseService=()=>window.open('zhc_monitor.html','ZHC');
  window.hubExport=()=>{const blob=new Blob([JSON.stringify(dashboard,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='zlina_hub_charge_mongodb.json';a.click();URL.revokeObjectURL(a.href)};
  window.hubResetDay=()=>window.open('zhc_monitor.html','ZHC');
  window.hubMarkFault=()=>window.open('zlina_ready_centrale_pos.html','ZLINA_POS');
  window.showHubCharge=()=>{const hub=q('#hubChargeSection');Array.from(document.body.children).forEach(el=>{if(el===hub||el.tagName==='SCRIPT'||el.tagName==='STYLE')return;el.dataset.hubPreviousDisplay=el.style.display||'';el.style.display='none'});hub.style.display='block';q('.zlina-hub-menu-btn')?.classList.add('active');window.scrollTo(0,0);sync()};
  window.hubBackToCEO=()=>{const hub=q('#hubChargeSection');hub.style.display='none';Array.from(document.body.children).forEach(el=>{if(el.dataset.hubPreviousDisplay!==undefined){el.style.display=el.dataset.hubPreviousDisplay;delete el.dataset.hubPreviousDisplay}});q('.zlina-hub-menu-btn')?.classList.remove('active');window.scrollTo(0,0)};
  document.addEventListener('DOMContentLoaded',()=>{sync();if(new URLSearchParams(location.search).get('module')==='hub')showHubCharge()});setInterval(sync,2000);setInterval(updateTimer,1000);
})();
