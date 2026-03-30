
(function(){
  if(window.__safe4BerichtOperaiEditPatch)return; window.__safe4BerichtOperaiEditPatch=true;
  const WORKERS_KEY='marina_workers_v1';
  const CAL_KEYS=['marina_shift_calendar_v203','marina_turni_monthly_calendar_v207'];
  function safeJSON(v,d){try{return JSON.parse(v||'')}catch(e){return d}}
  function workers(){return (window.turniLoadWorkers?window.turniLoadWorkers():safeJSON(localStorage.getItem(WORKERS_KEY),[]))||[]}
  function saveWorkers(a){if(window.turniSaveWorkers)window.turniSaveWorkers(a);else localStorage.setItem(WORKERS_KEY,JSON.stringify(a||[]))}
  function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
  function nextWorkerId(a){return a.reduce((m,w)=>Math.max(m,Number(w.id)||0),0)+1}
  function syncWorkerToCalendars(w){
    CAL_KEYS.forEach(k=>{
      const arr=safeJSON(localStorage.getItem(k),[]); if(!Array.isArray(arr)||!arr.length)return;
      let changed=false; arr.forEach(s=>{if(String(s.workerId)===String(w.id)){s.workerName=w.name;s.location=s.location||w.location;s.role=w.role||s.role;changed=true;}});
      if(changed)localStorage.setItem(k,JSON.stringify(arr));
    });
  }
  function refresh(){try{if(window.renderTurniBericht)window.renderTurniBericht()}catch(e){}}
  window.turniAddWorkerFull=function(){
    const arr=workers();
    const name=prompt('Nome nuovo operaio','Nuovo operaio'); if(!name)return;
    const location=prompt('Sede / reparto','Marina'); if(location===null)return;
    const role=prompt('Ruolo','Operaio'); if(role===null)return;
    const start=prompt('Inizio turno standard','10:00'); if(start===null)return;
    const end=prompt('Fine turno standard','20:00'); if(end===null)return;
    const contract=prompt('Ore contratto mese','160'); if(contract===null)return;
    const id=nextWorkerId(arr);
    const w={id:id,name:name.trim()||('Operaio '+id),location:location||'Marina',role:role||'Operaio',schedule:(start||'10:00')+' - '+(end||'20:00'),shiftStart:start||'10:00',shiftEnd:end||'20:00',singleShift:'-',worksAloneDay:'-',status:'Pianificato',startedAt:null,pauseMinutes:0,contractHoursMonthly:Number(String(contract).replace(',','.'))||160,note:''};
    arr.push(w); saveWorkers(arr);
    try{if(window.turniLog)window.turniLog(w,'NUOVO OPERAIO')}catch(e){}
    refresh();
    setTimeout(()=>{try{if(window.openTurniEdit)window.openTurniEdit(id)}catch(e){}},80);
  };
  window.turniOpenWorkersManager=function(){
    const arr=workers();
    if(!arr.length){window.turniAddWorkerFull();return;}
    const msg=arr.map(w=>w.id+' = '+w.name+' ('+(w.location||'')+')').join('\n');
    const id=prompt('Scegli operaio da modificare:\n'+msg,arr[0].id); if(id===null)return;
    const w=arr.find(x=>String(x.id)===String(id)); if(!w)return alert('Operaio non trovato');
    if(window.openTurniEdit)window.openTurniEdit(w.id);
  };
  window.turniDeleteWorkerFull=function(id){
    const arr=workers(); const w=arr.find(x=>String(x.id)===String(id)); if(!w)return;
    if(!confirm('Eliminare operaio "'+w.name+'" dalla lista Bericht?\nI vecchi turni restano nello storico.'))return;
    saveWorkers(arr.filter(x=>String(x.id)!==String(id)));
    try{if(window.turniLog)window.turniLog(w,'ELIMINATO OPERAIO')}catch(e){}
    refresh();
  };
  const oldSave=window.saveTurniEdit;
  window.saveTurniEdit=function(){
    const id=document.getElementById('turniEditId')?document.getElementById('turniEditId').value:null;
    if(oldSave)oldSave.apply(this,arguments);
    if(id){const w=workers().find(x=>String(x.id)===String(id)); if(w)syncWorkerToCalendars(w);}
    refresh();
  };
  function enhance(){
    const blocks=[...document.querySelectorAll('.turniPlannerSideBlock')];
    const actionBlock=blocks.find(b=>((b.querySelector('h4')||{}).textContent||'').toLowerCase().includes('azioni'));
    if(actionBlock && !actionBlock.querySelector('#turniAddWorkerBtnSafe4')){
      const add=document.createElement('button'); add.id='turniAddWorkerBtnSafe4'; add.className='turniBtn'; add.style.width='100%'; add.style.marginTop='8px'; add.textContent='+ Aggiungi operaio'; add.onclick=window.turniAddWorkerFull; actionBlock.appendChild(add);
      const edit=document.createElement('button'); edit.id='turniEditWorkersBtnSafe4'; edit.className='turniBtn purple'; edit.style.width='100%'; edit.style.marginTop='8px'; edit.textContent='Modifica lista operai'; edit.onclick=window.turniOpenWorkersManager; actionBlock.appendChild(edit);
    }
    const ws=workers();
    const oreBlock=blocks.find(b=>((b.querySelector('h4')||{}).textContent||'').toLowerCase().includes('ore per operaio'));
    if(oreBlock){[...oreBlock.querySelectorAll('.turniWorkerHoursLine')].forEach((line,i)=>{
      const w=ws[i]; if(!w||line.dataset.safe4EditReady)return; line.dataset.safe4EditReady='1';
      const wrap=document.createElement('span'); wrap.style.display='inline-flex'; wrap.style.gap='5px'; wrap.style.marginLeft='6px';
      const e=document.createElement('button'); e.className='turniWorkerProfileBtn'; e.textContent='Modifica'; e.onclick=function(ev){ev.stopPropagation(); if(window.openTurniEdit)window.openTurniEdit(w.id)};
      const d=document.createElement('button'); d.className='turniWorkerProfileBtn'; d.textContent='Elimina'; d.style.borderColor='rgba(239,68,68,.55)'; d.style.color='#fecaca'; d.onclick=function(ev){ev.stopPropagation(); window.turniDeleteWorkerFull(w.id)};
      wrap.appendChild(e); wrap.appendChild(d); line.appendChild(wrap);
    });}
  }
  const oldRender=window.renderTurniBericht;
  window.renderTurniBericht=function(){if(oldRender)oldRender.apply(this,arguments);setTimeout(enhance,40)};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(enhance,150));
  setTimeout(enhance,300);
})();
