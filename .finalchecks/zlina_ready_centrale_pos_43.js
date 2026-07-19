
(function(){
  const CAL_KEY='marina_turni_monthly_calendar_v207';
  const MONTH_KEY='marina_turni_planner_month_v207';
  let currentMonth=localStorage.getItem(MONTH_KEY)||new Date().toISOString().slice(0,7);
  const $=id=>document.getElementById(id);
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function esc(s){return String(s==null?'':s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
  function pad(n){return String(n).padStart(2,'0')}
  function todayISO(){return new Date().toISOString().slice(0,10)}
  function loadCal(){const a=safeJSON(localStorage.getItem(CAL_KEY)||'[]',[]);return Array.isArray(a)?a:[]}
  function saveCal(a){localStorage.setItem(CAL_KEY,JSON.stringify(a||[]));}
  function workers(){return typeof window.turniLoadWorkers==='function'?window.turniLoadWorkers():[]}
  function log(worker,action,note){try{if(typeof window.turniLog==='function')window.turniLog(worker||{name:'Calendario',id:0},action,{note:note||''});else{const k='marina_workers_journal_v1';const a=safeJSON(localStorage.getItem(k)||'[]',[]);a.unshift({time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),date:todayISO(),workerName:(worker&&worker.name)||'Calendario',action,note:note||''});localStorage.setItem(k,JSON.stringify(a.slice(0,500)));}}catch(e){}}
  function monthName(ym){const [y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'}).toUpperCase()}
  function setMonth(delta){const [y,m]=currentMonth.split('-').map(Number);const d=new Date(y,m-1+delta,1);currentMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);localStorage.setItem(MONTH_KEY,currentMonth);renderTurniBericht();}
  function min(t){const [h,m]=String(t||'00:00').split(':').map(Number);return (h||0)*60+(m||0)}
  function hours(s){if(!s||!s.start||!s.end)return 0;let d=min(s.end)-min(s.start);if(d<0)d+=1440;d=Math.max(0,d-Number(s.pause||0));return Math.round(d/60*100)/100}
  function hfmt(n){return (Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function daysOfMonth(ym){const [y,m]=ym.split('-').map(Number);const first=new Date(y,m-1,1);const start=new Date(first);const monday=(first.getDay()+6)%7;start.setDate(first.getDate()-monday);let arr=[];for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);arr.push(d)}return arr}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function seedIfEmpty(){let cal=loadCal();if(cal.length)return;const ws=workers();if(!ws.length)return;const base=daysOfMonth(currentMonth).filter(d=>iso(d).startsWith(currentMonth)).slice(0,14);let out=[];base.forEach((d,i)=>{const w=ws[i%ws.length]; if(d.getDay()!==0) out.push({id:'S'+Date.now()+i,date:iso(d),workerId:w.id,workerName:w.name,location:w.location||'Marina',role:w.role||'Operaio',start:i%2?'14:00':'10:00',end:i%2?'20:00':'14:00',pause:0,status:'work',note:''});});saveCal(out)}
  function shiftClass(s){if(!s.workerId||s.status==='open')return 'open'; if(s.status==='free')return 'free'; if(s.status==='rest')return 'rest'; if(s.status==='sick')return 'sick'; if(s.status==='leave')return 'leave'; return 'work'}
  function statusLabel(s){return ({work:'Turno',open:'Da coprire',free:'Libero',rest:'Riposo',sick:'Malattia',leave:'Permesso'}[s.status]||'Turno')}
  function addShift(date, existingId){
    const ws=workers(); const current=existingId?loadCal().find(x=>x.id===existingId):null;
    const list='0) TURNO DA COPRIRE\n'+ws.map((w,i)=>(i+1)+') '+w.name+' - '+(w.location||'')).join('\n');
    const n=prompt('Seleziona operaio per '+date+'\n'+list, current&&current.workerId?String(ws.findIndex(w=>String(w.id)===String(current.workerId))+1):'1'); if(n===null)return;
    const idx=Number(n)-1; const w=Number(n)===0?null:ws[idx]; if(Number(n)!==0&&!w){alert('Operaio non valido');return;}
    const type=prompt('Tipo: turno / libero / riposo / malattia / permesso / coprire', current?statusLabel(current).toLowerCase():(w?'turno':'coprire')); if(type===null)return;
    let status=String(type).toLowerCase().trim(); status=status.includes('cop')?'open':status.includes('lib')?'free':status.includes('rip')?'rest':status.includes('mal')?'sick':status.includes('perm')?'leave':'work';
    let start=current&&current.start||'10:00', end=current&&current.end||'18:00';
    if(status==='work'||status==='open'){start=prompt('Inizio turno',start)||start; end=prompt('Fine turno',end)||end;}
    const location=prompt('Sede / reparto', (current&&current.location)||(w&&w.location)||'Marina')||((w&&w.location)||'Marina');
    const note=prompt('Note', current&&current.note||'')||'';
    const cal=loadCal();
    const obj={id:existingId||('CAL-'+Date.now()),date,workerId:w?w.id:null,workerName:w?w.name:'DA COPRIRE',location,role:w?w.role:'Turno da coprire',start,end,pause:0,status,note};
    const pos=cal.findIndex(x=>x.id===obj.id); if(pos>=0)cal[pos]=obj; else cal.push(obj); saveCal(cal);
    log(w||{id:0,name:'Da coprire'}, existingId?'MODIFICA CALENDARIO':'NUOVO TURNO CALENDARIO', date+' '+start+'-'+end+' '+location);
    renderTurniBericht();
  }
  function delShift(id,ev){if(ev)ev.stopPropagation(); if(!confirm('Eliminare questo turno?'))return; const cal=loadCal();const s=cal.find(x=>x.id===id);saveCal(cal.filter(x=>x.id!==id));log({id:s&&s.workerId,name:s&&s.workerName||'Calendario'},'ELIMINA TURNO',s?(s.date+' '+s.start+'-'+s.end):'');renderTurniBericht();}
  function monthHoursByWorker(){const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const map={};cal.forEach(s=>{if(s.workerId&&s.status==='work')map[s.workerId]=(map[s.workerId]||0)+hours(s)});return map}
  function renderMonthGrid(){
    const cal=loadCal(); const arr=daysOfMonth(currentMonth); const names=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
    let html='<div class="turniPlannerToolbar"><div><div class="turniPlannerTitle">Calendario turni · '+esc(monthName(currentMonth))+'</div><div class="turniPlannerSub">Click su un giorno per aggiungere turno, libero, riposo, malattia, permesso o turno da coprire.</div><div class="turniLegend"><span>🟢 Turno</span><span>🔴 Da coprire</span><span>🔵 Libero</span><span>⚪ Riposo</span><span>🟡 Assenza</span></div></div><div class="turniPlannerActions"><button class="turniBtn ghost" onclick="turniPlannerMonth(-1)">← Mese</button><button class="turniBtn ghost" onclick="turniPlannerToday()">Oggi</button><button class="turniBtn ghost" onclick="turniPlannerMonth(1)">Mese →</button><button class="turniBtn" onclick="turniPlannerAddToday()">+ Turno oggi</button><button class="turniBtn danger" onclick="turniPlannerAddOpenToday()">+ Da coprire</button></div></div>';
    html+='<div class="turniMonthGrid">'+names.map(n=>'<div class="turniMonthHead">'+n+'</div>').join('');
    arr.forEach(d=>{const date=iso(d);const inMonth=date.startsWith(currentMonth);const dayShifts=cal.filter(s=>s.date===date).sort((a,b)=>(a.start||'').localeCompare(b.start||''));const total=dayShifts.reduce((a,s)=>a+(s.status==='work'?hours(s):0),0);html+='<div class="turniDayCell '+(!inMonth?'other ':'')+(date===todayISO()?'today':'')+'" onclick="turniPlannerAdd(\''+date+'\')"><div class="turniDayTop"><span class="turniDayNum">'+d.getDate()+'</span><span class="turniDayHours">'+(total?hfmt(total)+'h':'')+'</span></div>';
      dayShifts.slice(0,4).forEach(s=>{html+='<div class="turniShiftTag '+shiftClass(s)+'" onclick="event.stopPropagation();turniPlannerEdit(\''+s.id+'\')"><b>'+esc(s.workerName||'DA COPRIRE')+'</b><br>'+esc(s.start||'')+'-'+esc(s.end||'')+' · '+esc(s.location||'')+'<span class="del" onclick="turniPlannerDelete(\''+s.id+'\',event)">×</span></div>'});
      if(dayShifts.length>4)html+='<div class="turniMore">+'+(dayShifts.length-4)+' altri</div>'; html+='</div>';});
    html+='</div>'; return html;
  }
  function renderSide(){
    const ws=workers();const mh=monthHoursByWorker();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const open=cal.filter(s=>!s.workerId||s.status==='open');
    let total=0,contract=0; ws.forEach(w=>{total+=mh[w.id]||0;contract+=Number(w.contractHoursMonthly||160)});
    let html='<div class="turniPlannerSideBlock"><h4>Riepilogo mese</h4><div class="turniCoverageLine work"><span>Ore pianificate</span><b>'+hfmt(total)+'h</b></div><div class="turniCoverageLine"><span>Contratto totale</span><b>'+hfmt(contract)+'h</b></div><div class="turniCoverageLine '+(open.length?'open':'work')+'"><span>Turni scoperti</span><b>'+open.length+'</b></div></div>';
    html+='<div class="turniPlannerSideBlock"><h4>Ore per operaio</h4>'+ws.map(w=>{const h=mh[w.id]||0;const c=Number(w.contractHoursMonthly||160);const cls=h<c?'bad':h>c?'warn':'ok';return '<div class="turniWorkerHoursLine"><span>'+esc(w.name)+'<br><small>'+esc(w.location||'')+'</small></span><b class="'+cls+'">'+hfmt(h)+' / '+hfmt(c)+'h</b></div>'}).join('')+'</div>';
    html+='<div class="turniPlannerSideBlock"><h4>Da coprire</h4>'+(open.length?open.slice(0,12).map(s=>'<div class="turniCoverageLine open"><span>'+esc(s.date)+' '+esc(s.start)+'-'+esc(s.end)+'<br><small>'+esc(s.location||'')+'</small></span><b>scoperto</b></div>').join(''):'<div class="turniCoverageLine work"><span>Tutti i turni risultano coperti</span><b>OK</b></div>')+'</div>';
    html+='<div class="turniPlannerSideBlock"><h4>Azioni</h4><button class="turniBtn" style="width:100%;margin-bottom:8px" onclick="openTurniDailyReport()">Stampa planning</button><button class="turniBtn alt" style="width:100%;margin-bottom:8px" onclick="exportTurniCSV()">Esporta CSV calendario</button><button class="turniBtn ghost" style="width:100%" onclick="resetTurniLIVE()">Reset live</button></div>';
    return html;
  }
  window.turniPlannerMonth=setMonth;
  window.turniPlannerToday=function(){currentMonth=new Date().toISOString().slice(0,7);localStorage.setItem(MONTH_KEY,currentMonth);renderTurniBericht();}
  window.turniPlannerAdd=addShift;
  window.turniPlannerEdit=function(id){const s=loadCal().find(x=>x.id===id);if(s)addShift(s.date,id)};
  window.turniPlannerDelete=delShift;
  window.turniPlannerAddToday=function(){addShift(todayISO())};
  window.turniPlannerAddOpenToday=function(){const cal=loadCal();cal.push({id:'OPEN-'+Date.now(),date:todayISO(),workerId:null,workerName:'DA COPRIRE',location:'Marina',role:'Turno da coprire',start:'10:00',end:'18:00',pause:0,status:'open',note:''});saveCal(cal);log({id:0,name:'Da coprire'},'TURNO DA COPRIRE',todayISO());renderTurniBericht();};
  const oldReset=window.resetTurniLIVE;
  window.resetTurniLIVE=function(){if(oldReset)oldReset();localStorage.removeItem(CAL_KEY);seedIfEmpty();renderTurniBericht();}
  window.renderTurniBericht=function(){
    seedIfEmpty();
    const ws=workers();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const open=cal.filter(s=>!s.workerId||s.status==='open');const el=id=>$(id);
    const box=document.querySelector('.turniBox');if(box)box.classList.add('turniPlannerBox');
    const main=document.querySelector('.turniMain');if(main)main.classList.add('turniPlannerMain');
    if(el('turniStatTot'))el('turniStatTot').textContent=ws.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=cal.filter(s=>s.status==='work').length;
    if(el('turniStatPlan'))el('turniStatPlan').textContent=cal.length;
    if(el('turniStatSolo'))el('turniStatSolo').textContent=open.length;
    const list=el('turniList'); if(list){list.className='turniList turniPlannerList';list.innerHTML=renderMonthGrid();}
    const side=document.querySelector('.turniSide'); if(side){side.innerHTML=renderSide();}
    const sub=document.querySelector('.turniSub'); if(sub)sub.textContent='Calendario mensile turni · inserimento manuale settimanale · liberi, riposi, assenze e copertura';
  };
  window.buildTurniReportText=function(){const ws=workers();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));const mh=monthHoursByWorker();let out='MARINA POS - CALENDARIO TURNI MENSILE\nMese: '+monthName(currentMonth)+'\n--------------------------------\n\nORE PER OPERAIO\n';ws.forEach(w=>{out+='- '+w.name+' | '+(w.location||'')+' | '+hfmt(mh[w.id]||0)+'h / '+hfmt(Number(w.contractHoursMonthly||160))+'h\n'});out+='\nDETTAGLIO TURNI\n';cal.forEach(s=>{out+=s.date+'  '+(s.start||'')+'-'+(s.end||'')+'  '+(s.workerName||'DA COPRIRE')+'  '+(s.location||'')+'  '+statusLabel(s)+'  '+hfmt(hours(s))+'h\n'});return out;}
  window.exportTurniCSV=function(){const cal=loadCal();const rows=[['data','nome','sede','ruolo','inizio','fine','ore','stato','note']];cal.forEach(s=>rows.push([s.date,s.workerName||'DA COPRIRE',s.location||'',s.role||'',s.start||'',s.end||'',String(hours(s)).replace('.',','),statusLabel(s),s.note||'']));const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');if(window.downloadTextFile)downloadTextFile('calendario_turni_mensile_'+currentMonth+'.csv',csv,'text/csv');}
})();
