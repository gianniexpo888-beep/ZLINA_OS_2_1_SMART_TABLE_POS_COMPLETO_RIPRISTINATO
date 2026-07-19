
(function(){
  const OLD_LOAD = window.turniLoadWorkers;
  const OLD_SAVE = window.turniSaveWorkers;
  const SESS_KEY = 'marina_worker_shift_sessions_v1';
  let activeKbEl = null;
  const $ = id => document.getElementById(id);
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function today(){return window.turniTodayISO?window.turniTodayISO():(new Date()).toISOString().slice(0,10)}
  function weekKey(d){const dt=new Date(d+'T12:00:00');const onejan=new Date(dt.getFullYear(),0,1);const week=Math.ceil((((dt-onejan)/86400000)+onejan.getDay()+1)/7);return dt.getFullYear()+'-W'+String(week).padStart(2,'0')}
  function monthKey(d){return String(d||today()).slice(0,7)}
  function parseSchedule(schedule){const m=String(schedule||'').match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);return m?[m[1],m[2]]:['10:00','20:00']}
  function minDiff(a,b){const [ah,am]=String(a||'00:00').split(':').map(Number);const [bh,bm]=String(b||'00:00').split(':').map(Number);let d=(bh*60+bm)-(ah*60+am);if(d<0)d+=1440;return d}
  function hoursFmt(n){return (Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function loadSessions(){return safeJSON(localStorage.getItem(SESS_KEY)||'[]',[])}
  function saveSessions(v){localStorage.setItem(SESS_KEY,JSON.stringify((v||[]).slice(0,2000)))}
  window.turniLoadWorkers = function(){
    let w = OLD_LOAD ? OLD_LOAD() : [];
    w = (w||[]).map(x=>{const [st,en]=parseSchedule(x.schedule);return Object.assign({note:'',absenceReason:'',shiftStart:st,shiftEnd:en,totalHours:0},x,{shiftStart:x.shiftStart||st,shiftEnd:x.shiftEnd||en});});
    if(OLD_SAVE) OLD_SAVE(w);
    return w;
  };
  window.turniSaveWorkers = function(w){ if(OLD_SAVE) OLD_SAVE(w||[]); };
  function log(worker,action,extra){
    const j = window.turniLoadJournal ? window.turniLoadJournal() : [];
    j.unshift(Object.assign({id:'SH-'+Date.now(),at:new Date().toISOString(),date:today(),time:window.turniNowTime?window.turniNowTime():'',workerId:worker.id,workerName:worker.name,location:worker.location,action:action,status:worker.status,note:worker.note||worker.absenceReason||''},extra||{}));
    if(window.turniSaveJournal) window.turniSaveJournal(j.slice(0,700));
  }
  function closeOpenSession(worker, reason){
    if(!worker.startedAt) return;
    const start = new Date(worker.startedAt);
    const end = new Date();
    const hrs = Math.max(0,(end-start)/36e5);
    const sessions=loadSessions();
    sessions.unshift({id:'TS-'+Date.now(),workerId:worker.id,workerName:worker.name,date:today(),startAt:worker.startedAt,endAt:end.toISOString(),hours:hrs,reason:reason||'FINE TURNO',location:worker.location});
    saveSessions(sessions);
    worker.totalHours = Number(worker.totalHours||0)+hrs;
    worker.startedAt = null;
  }
  window.setTurniStatus = function(id,status){
    const w=window.turniLoadWorkers();const idx=w.findIndex(x=>String(x.id)===String(id));if(idx<0)return;
    const old=w[idx].status;
    if(status==='In turno'){
      if(!w[idx].startedAt) w[idx].startedAt=new Date().toISOString();
    } else if(old==='In turno') {
      closeOpenSession(w[idx],status);
    }
    w[idx].status=status;
    if(['Assente','Malattia','Permesso','Libero'].includes(status) && !w[idx].note){w[idx].note=status;}
    window.turniSaveWorkers(w);
    log(w[idx],status==='In turno'?'INIZIO TURNO':status.toUpperCase());
    window.renderTurniBericht();
  };
  window.finishTurni = function(id){ window.setTurniStatus(id,'Pianificato'); };
  function statsForWorker(id){
    const sessions=loadSessions().filter(s=>String(s.workerId)===String(id));
    const t=today(), wk=weekKey(t), mo=monthKey(t);
    let day=0,week=0,month=0;
    sessions.forEach(s=>{if(s.date===t)day+=Number(s.hours||0); if(weekKey(s.date)===wk)week+=Number(s.hours||0); if(monthKey(s.date)===mo)month+=Number(s.hours||0);});
    return {day,week,month};
  }
  function plannedHours(w){return minDiff(w.shiftStart||parseSchedule(w.schedule)[0],w.shiftEnd||parseSchedule(w.schedule)[1])/60}
  window.renderTurniBericht = function(){
    const workers=window.turniLoadWorkers();const journal=window.turniLoadJournal?window.turniLoadJournal():[];const byStatus=s=>workers.filter(w=>w.status===s).length;const el=id=>$(id);
    if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
    if(el('turniStatPlan'))el('turniStatPlan').textContent=byStatus('Pianificato');
    if(el('turniStatSolo'))el('turniStatSolo').textContent=workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length;
    const list=el('turniList');
    if(list){list.innerHTML=workers.map(w=>{const c=window.turniStatusClass?window.turniStatusClass(w.status):'pianificato';const h=statsForWorker(w.id);const note=(w.note||w.absenceReason||'').trim();return '<div class="turniCard '+c+'"><div class="turniWorkerTop"><div><div class="turniName">'+w.name+'</div><div class="turniRole">'+w.role+' · '+w.location+'</div></div><span class="turniBadge '+c+'">'+w.status+'</span></div><div class="turniInfoGrid"><div class="turniInfo"><span>Sede</span><b>'+w.location+'</b></div><div class="turniInfo"><span>Turno</span><b>'+(w.shiftStart||'')+' - '+(w.shiftEnd||'')+'</b></div><div class="turniInfo"><span>Da solo</span><b>'+w.singleShift+'</b></div><div class="turniInfo"><span>Ore previste</span><b>'+hoursFmt(plannedHours(w))+'</b></div></div><div class="turniHoursMini"><div><b>'+hoursFmt(h.day)+'</b><span>oggi</span></div><div><b>'+hoursFmt(h.week)+'</b><span>sett.</span></div><div><b>'+hoursFmt(h.month)+'</b><span>mese</span></div></div><div class="turniNoteBox">'+(note?('📝 '+note):'Nessuna nota assenza / permesso')+'</div><div class="turniActions"><button class="turniBtn" onclick="setTurniStatus('+w.id+',\'In turno\')">Inizia</button><button class="turniBtn blue" onclick="finishTurni('+w.id+')">Fine</button><button class="turniBtn alt" onclick="setTurniStatus('+w.id+',\'Pianificato\')">Pianifica</button><button class="turniBtn ghost" onclick="setTurniStatus('+w.id+',\'Riposo\')">Riposo</button><button class="turniBtn sick" onclick="setTurniStatus('+w.id+',\'Malattia\')">Malattia</button><button class="turniBtn leave" onclick="setTurniStatus('+w.id+',\'Permesso\')">Permesso</button><button class="turniBtn free" onclick="setTurniStatus('+w.id+',\'Libero\')">Libero</button><button class="turniBtn purple" onclick="openTurniEdit('+w.id+')">Modifica</button></div></div>'}).join('')}
    const jr=el('turniJournal');
    if(jr){jr.innerHTML=(journal.slice(0,16).map(m=>'<div class="turniJournalLine"><span>'+m.time+'</span><b>'+m.workerName+'</b><span>'+m.action+(m.note?(' · '+m.note):'')+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')}
  };
  window.openTurniEdit=function(id){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return;
    $('turniEditId').value=w.id;$('turniEditName').value=w.name||'';$('turniEditLocation').value=w.location||'';$('turniEditRole').value=w.role||'';$('turniEditStatus').value=w.status||'Pianificato';$('turniEditStart').value=w.shiftStart||parseSchedule(w.schedule)[0];$('turniEditEnd').value=w.shiftEnd||parseSchedule(w.schedule)[1];$('turniEditSingle').value=w.singleShift||'';$('turniEditFreq').value=w.worksAloneDay||'';$('turniEditNote').value=w.note||w.absenceReason||'';
    $('turniEditOverlay').classList.add('show');
  };
  window.closeTurniEdit=function(){hideTurniKeyboard();$('turniEditOverlay').classList.remove('show')};
  window.saveTurniEdit=function(){
    const id=$('turniEditId').value;const w=window.turniLoadWorkers();const idx=w.findIndex(x=>String(x.id)===String(id));if(idx<0)return;
    const oldStatus=w[idx].status;const newStatus=$('turniEditStatus').value;
    if(oldStatus==='In turno'&&newStatus!=='In turno')closeOpenSession(w[idx],newStatus);
    if(oldStatus!=='In turno'&&newStatus==='In turno'&&!w[idx].startedAt)w[idx].startedAt=new Date().toISOString();
    w[idx].name=$('turniEditName').value.trim()||w[idx].name;w[idx].location=$('turniEditLocation').value.trim()||w[idx].location;w[idx].role=$('turniEditRole').value.trim()||w[idx].role;w[idx].status=newStatus;w[idx].shiftStart=$('turniEditStart').value||'10:00';w[idx].shiftEnd=$('turniEditEnd').value||'20:00';w[idx].schedule=w[idx].shiftStart+' - '+w[idx].shiftEnd;w[idx].singleShift=$('turniEditSingle').value.trim()||'-';w[idx].worksAloneDay=$('turniEditFreq').value.trim()||'-';w[idx].note=$('turniEditNote').value.trim();w[idx].absenceReason=w[idx].note;
    window.turniSaveWorkers(w);log(w[idx],'MODIFICA TURNO',{note:w[idx].note});window.closeTurniEdit();window.renderTurniBericht();
  };
  window.buildTurniReportText=function(){
    const workers=window.turniLoadWorkers();const journal=(window.turniLoadJournal?window.turniLoadJournal():[]).filter(j=>j.date===today());const sessions=loadSessions().filter(s=>s.date===today());let out='MARINA POS - TURNI OPERAI PRO\n';out+='Data: '+today()+'   Ora: '+(window.turniNowTime?window.turniNowTime():'')+'\n';out+='--------------------------------\n\n';out+='RIEPILOGO\n';out+='Operai totali: '+workers.length+'\n';out+='In turno: '+workers.filter(w=>w.status==='In turno').length+'\n';out+='Pianificati: '+workers.filter(w=>w.status==='Pianificato').length+'\n';out+='Malattia: '+workers.filter(w=>w.status==='Malattia').length+'\n';out+='Permesso: '+workers.filter(w=>w.status==='Permesso').length+'\n';out+='Libero: '+workers.filter(w=>w.status==='Libero').length+'\n';out+='Ore lavorate oggi: '+hoursFmt(sessions.reduce((a,s)=>a+Number(s.hours||0),0))+'\n\n';out+='DETTAGLIO OPERAI\n';workers.forEach(w=>{const h=statsForWorker(w.id);out+='- '+w.name+' | '+w.location+' | '+(w.shiftStart||'')+'-'+(w.shiftEnd||'')+' | '+w.status+' | oggi '+hoursFmt(h.day)+'h | settimana '+hoursFmt(h.week)+'h | mese '+hoursFmt(h.month)+'h'; if(w.note)out+=' | nota: '+w.note; out+='\n';});out+='\nMOVIMENTI OGGI\n';if(!journal.length)out+='Nessun movimento registrato.\n';journal.slice().reverse().forEach(j=>{out+=j.time+'  '+j.workerName+'  '+j.action+(j.note?('  '+j.note):'')+'\n';});out+='\nSTORICO ORE OGGI\n';if(!sessions.length)out+='Nessuna ora chiusa oggi.\n';sessions.slice().reverse().forEach(s=>{out+=s.workerName+'  '+hoursFmt(s.hours)+'h  '+s.reason+'\n';});out+='\n--------------------------------\nBericht Turni Operai PRO\n';return out;
  };
  window.exportTurniCSV=function(){
    const workers=window.turniLoadWorkers();const rows=[['id','nome','sede','ruolo','inizio','fine','ore_previste','stato','note','ore_oggi','ore_settimana','ore_mese']];workers.forEach(w=>{const h=statsForWorker(w.id);rows.push([w.id,w.name,w.location,w.role,w.shiftStart,w.shiftEnd,hoursFmt(plannedHours(w)),w.status,w.note||'',hoursFmt(h.day),hoursFmt(h.week),hoursFmt(h.month)]);});const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');if(window.downloadTextFile)downloadTextFile('turni_operai_pro_'+today()+'.csv',csv,'text/csv');
  };
  function kbRows(){return [['1','2','3','4','5','6','7','8','9','0'],['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L','-']];}
  function initKb(){const r=kbRows();['turniKbRow1','turniKbRow2','turniKbRow3'].forEach((id,i)=>{const el=$(id);if(el)el.innerHTML=r[i].map(k=>'<button class="turniKbKey" onclick="turniKbInsert(\''+k+'\')">'+k+'</button>').join('')});document.addEventListener('focusin',e=>{if(e.target&&e.target.matches('[data-turni-kb]')){activeKbEl=e.target;showTurniKeyboard();}})}
  window.showTurniKeyboard=function(){const k=$('turniKeyboard');if(k)k.classList.add('show')};
  window.hideTurniKeyboard=function(){const k=$('turniKeyboard');if(k)k.classList.remove('show')};
  window.turniKbInsert=function(ch){if(!activeKbEl)return;const s=activeKbEl.selectionStart??activeKbEl.value.length;const e=activeKbEl.selectionEnd??s;activeKbEl.value=activeKbEl.value.slice(0,s)+ch+activeKbEl.value.slice(e);activeKbEl.focus();activeKbEl.selectionStart=activeKbEl.selectionEnd=s+ch.length};
  window.turniKbBackspace=function(){if(!activeKbEl)return;const s=activeKbEl.selectionStart??activeKbEl.value.length;const e=activeKbEl.selectionEnd??s;if(s!==e){activeKbEl.value=activeKbEl.value.slice(0,s)+activeKbEl.value.slice(e);activeKbEl.selectionStart=activeKbEl.selectionEnd=s}else if(s>0){activeKbEl.value=activeKbEl.value.slice(0,s-1)+activeKbEl.value.slice(s);activeKbEl.selectionStart=activeKbEl.selectionEnd=s-1}activeKbEl.focus()};
  window.turniKbClear=function(){if(activeKbEl){activeKbEl.value='';activeKbEl.focus()}};
  initKb();
})();
