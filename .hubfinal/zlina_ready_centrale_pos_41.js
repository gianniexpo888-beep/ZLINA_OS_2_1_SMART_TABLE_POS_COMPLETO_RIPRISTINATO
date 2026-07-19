
(function(){
  if(window.__TURNI_V20_2_HOURS_BALANCE__) return;
  window.__TURNI_V20_2_HOURS_BALANCE__ = true;
  const SESS_KEY='marina_worker_shift_sessions_v1';
  const WORKERS_KEY='marina_workers_v1';
  const $=id=>document.getElementById(id);
  const pad=n=>String(n).padStart(2,'0');
  function today(){return new Date().toISOString().slice(0,10)}
  function monthKey(d){return String(d||today()).slice(0,7)}
  function weekKey(d){const x=new Date(d+'T12:00:00');const jan=new Date(x.getFullYear(),0,1);return x.getFullYear()+'-W'+pad(Math.ceil((((x-jan)/86400000)+jan.getDay()+1)/7));}
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function loadSessions(){return safeJSON(localStorage.getItem(SESS_KEY)||'[]',[])}
  function saveSessions(a){localStorage.setItem(SESS_KEY,JSON.stringify((a||[]).slice(-5000)))}
  function hfmt(n){n=Number(n||0);return (Math.round(n*100)/100).toFixed(2).replace('.',',')}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  const oldLoad=window.turniLoadWorkers;
  const oldSave=window.turniSaveWorkers;
  function normalizeWorker(w){
    const schedule=String(w.schedule||'10:00 - 20:00');
    const parts=schedule.split('-').map(x=>x.trim());
    if(!w.shiftStart) w.shiftStart=parts[0]||'10:00';
    if(!w.shiftEnd) w.shiftEnd=parts[1]||'20:00';
    if(w.contractHoursMonthly==null) w.contractHoursMonthly=160;
    if(w.pauseMinutes==null) w.pauseMinutes=0;
    return w;
  }
  window.turniLoadWorkers=function(){
    let arr=[];
    try{ arr=oldLoad?oldLoad():safeJSON(localStorage.getItem(WORKERS_KEY)||'[]',[]); }catch(e){ arr=[]; }
    if(!Array.isArray(arr)) arr=[];
    arr=arr.map(normalizeWorker);
    try{ localStorage.setItem(WORKERS_KEY,JSON.stringify(arr)); }catch(e){}
    return arr;
  };
  window.turniSaveWorkers=function(arr){
    arr=(Array.isArray(arr)?arr:[]).map(normalizeWorker);
    if(oldSave) oldSave(arr); else localStorage.setItem(WORKERS_KEY,JSON.stringify(arr));
  };
  function stats(id){
    const ss=loadSessions().filter(s=>String(s.workerId)===String(id));
    const t=today(), wk=weekKey(t), mo=monthKey(t);
    let day=0, week=0, month=0;
    ss.forEach(s=>{const h=Number(s.hours||0); if(s.date===t)day+=h; if(weekKey(s.date)===wk)week+=h; if(monthKey(s.date)===mo)month+=h;});
    return {day,week,month,items:ss.filter(s=>monthKey(s.date)===mo).slice(-6).reverse()};
  }
  function plannedHours(w){
    function mins(t){const m=String(t||'00:00').match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):0}
    let v=(mins(w.shiftEnd)-mins(w.shiftStart)-Number(w.pauseMinutes||0))/60;
    if(v<0) v+=24;
    return Math.max(0,v);
  }
  function balanceClass(v){ if(v>=0) return 'ok'; if(v>=-8) return 'warn'; return 'bad'; }
  function balanceLabel(v){ if(v>0.01) return '+'+hfmt(v)+'h straordinario'; if(v<-0.01) return hfmt(Math.abs(v))+'h da recuperare'; return 'in pari'; }
  function globalSummary(workers){
    const lines=workers.map(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;return {w,st,contract,bal};});
    const alerts=lines.sort((a,b)=>Math.abs(b.bal)-Math.abs(a.bal)).slice(0,5);
    const totalMonth=lines.reduce((a,x)=>a+x.st.month,0);
    const totalContract=lines.reduce((a,x)=>a+x.contract,0);
    return '<div class="turniMonthlySummary"><div class="turniMonthlySummaryTitle">Controllo ore mese '+esc(monthKey(today()))+'</div>'+
      '<div class="turniBalanceWrap"><div class="turniBalanceBox"><b>'+hfmt(totalMonth)+'h</b><span>lavorate</span></div><div class="turniBalanceBox"><b>'+hfmt(totalContract)+'h</b><span>contratto</span></div><div class="turniBalanceBox '+balanceClass(totalMonth-totalContract)+'"><b>'+balanceLabel(totalMonth-totalContract)+'</b><span>saldo totale</span></div></div>'+
      (alerts.length?alerts.map(x=>'<div class="turniAlertLine '+(x.bal>0?'plus':x.bal<0?'minus':'neutral')+'"><span>'+esc(x.w.name)+' · '+hfmt(x.st.month)+'h / '+hfmt(x.contract)+'h</span><b>'+balanceLabel(x.bal)+'</b></div>').join(''):'<div class="turniAlertLine neutral"><span>Nessun operaio configurato</span><b>-</b></div>')+'</div>';
  }
  function log(worker, action, extra){
    try{
      if(typeof window.turniLog==='function') window.turniLog(worker,action,extra||{});
      else { const key='marina_workers_journal_v1'; const a=safeJSON(localStorage.getItem(key)||'[]',[]); a.unshift({workerId:worker.id,workerName:worker.name,action,date:today(),time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),...(extra||{})}); localStorage.setItem(key,JSON.stringify(a.slice(0,1000))); }
    }catch(e){}
  }
  function addManualHours(id, hours, reason){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w) return;
    const list=loadSessions();
    list.push({id:'MAN-'+Date.now(),workerId:w.id,workerName:w.name,date:today(),start:null,end:null,hours:Number(hours||0),reason:reason||'Rettifica manuale',manual:true,createdAt:new Date().toISOString()});
    saveSessions(list);
    log(w,'RETTIFICA ORE',{note:(reason||'')+' '+hfmt(hours)+'h'});
    window.renderTurniBericht();
  }
  window.turniAddManualHours=function(id){
    const h=prompt('Ore da aggiungere o togliere. Esempio: 2 oppure -1.5');
    if(h===null) return;
    const val=Number(String(h).replace(',','.'));
    if(!isFinite(val) || val===0){alert('Valore ore non valido.');return;}
    const reason=prompt('Motivo / nota', val>0?'Ore extra':'Recupero / correzione')||'Rettifica manuale';
    addManualHours(id,val,reason);
  };
  window.turniOpenHistory=function(id){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return;
    const st=stats(id); const contract=Number(w.contractHoursMonthly||160); const bal=st.month-contract;
    const rows=st.items.length?st.items.map(s=>`${s.date}  ${hfmt(s.hours)}h  ${s.reason||''}`).join('\n'):'Nessuno storico questo mese.';
    alert(`${w.name}\nMese: ${monthKey(today())}\nContratto: ${hfmt(contract)}h\nLavorate: ${hfmt(st.month)}h\nSaldo: ${balanceLabel(bal)}\n\nSTORICO:\n${rows}`);
  };
  const oldOpen=window.openTurniEdit;
  window.openTurniEdit=function(id){
    if(oldOpen) oldOpen(id);
    setTimeout(()=>{const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return; if($('turniEditContract'))$('turniEditContract').value=w.contractHoursMonthly||160; if($('turniEditPause'))$('turniEditPause').value=w.pauseMinutes||0;},30);
  };
  const oldSaveEdit=window.saveTurniEdit;
  window.saveTurniEdit=function(){
    const id=$('turniEditId')?$('turniEditId').value:null;
    if(oldSaveEdit) oldSaveEdit();
    if(id){ const arr=window.turniLoadWorkers(); const idx=arr.findIndex(x=>String(x.id)===String(id)); if(idx>=0){ if($('turniEditContract'))arr[idx].contractHoursMonthly=Number($('turniEditContract').value||160); if($('turniEditPause'))arr[idx].pauseMinutes=Number($('turniEditPause').value||0); window.turniSaveWorkers(arr); } }
    setTimeout(()=>window.renderTurniBericht(),60);
  };
  window.renderTurniBericht=function(){
    const workers=window.turniLoadWorkers();const journal=window.turniLoadJournal?window.turniLoadJournal():[];const el=id=>$(id);const byStatus=s=>workers.filter(w=>w.status===s).length;
    if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
    if(el('turniStatPlan'))el('turniStatPlan').textContent=byStatus('Pianificato');
    if(el('turniStatSolo'))el('turniStatSolo').textContent=workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length;
    const list=el('turniList');
    if(list){
      list.innerHTML=globalSummary(workers)+workers.map(w=>{const c=window.turniStatusClass?window.turniStatusClass(w.status):'pianificato';const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;const note=(w.note||w.absenceReason||'').trim();const history=st.items.length?'<div class="turniHistoryBox">'+st.items.map(s=>'<div class="turniHistoryLine"><span>'+esc(s.date)+' · '+esc(s.reason||'turno')+'</span><b>'+hfmt(s.hours)+'h</b></div>').join('')+'</div>':'';
        return '<div class="turniCard '+c+'"><div class="turniWorkerTop"><div><div class="turniName">'+esc(w.name)+'</div><div class="turniRole">'+esc(w.role)+' · '+esc(w.location)+'</div></div><span class="turniBadge '+c+'">'+esc(w.status)+'</span></div><div class="turniInfoGrid"><div class="turniInfo"><span>Sede</span><b>'+esc(w.location)+'</b></div><div class="turniInfo"><span>Turno</span><b>'+esc(w.shiftStart||'')+' - '+esc(w.shiftEnd||'')+'</b></div><div class="turniInfo"><span>Pausa</span><b>'+esc(w.pauseMinutes||0)+' min</b></div><div class="turniInfo"><span>Contratto mese</span><b>'+hfmt(contract)+'h</b></div></div><div class="turniHoursMini"><div><b>'+hfmt(st.day)+'</b><span>oggi</span></div><div><b>'+hfmt(st.week)+'</b><span>sett.</span></div><div><b>'+hfmt(st.month)+'</b><span>mese</span></div></div><div class="turniBalanceWrap"><div class="turniBalanceBox"><b>'+hfmt(plannedHours(w))+'h</b><span>prev. giorno</span></div><div class="turniBalanceBox"><b>'+hfmt(contract)+'h</b><span>contratto mese</span></div><div class="turniBalanceBox '+balanceClass(bal)+'"><b>'+balanceLabel(bal)+'</b><span>saldo</span></div></div><div class="turniNoteBox">'+(note?('📝 '+esc(note)):'Nessuna nota assenza / permesso')+'</div>'+history+'<div class="turniActions"><button class="turniBtn" onclick="setTurniStatus('+w.id+',\'In turno\')">Inizia</button><button class="turniBtn blue" onclick="finishTurni('+w.id+')">Fine</button><button class="turniBtn alt" onclick="setTurniStatus('+w.id+',\'Pianificato\')">Pianifica</button><button class="turniBtn ghost" onclick="setTurniStatus('+w.id+',\'Riposo\')">Riposo</button><button class="turniBtn sick" onclick="setTurniStatus('+w.id+',\'Malattia\')">Malattia</button><button class="turniBtn leave" onclick="setTurniStatus('+w.id+',\'Permesso\')">Permesso</button><button class="turniBtn free" onclick="setTurniStatus('+w.id+',\'Libero\')">Libero</button><button class="turniBtn purple" onclick="openTurniEdit('+w.id+')">Modifica</button><button class="turniBtn alt" onclick="turniAddManualHours('+w.id+')">Ore +/-</button><button class="turniBtn ghost" onclick="turniOpenHistory('+w.id+')">Storico</button></div></div>'}).join('');
    }
    const jr=el('turniJournal'); if(jr){jr.innerHTML=(journal.slice(0,16).map(m=>'<div class="turniJournalLine"><span>'+esc(m.time)+'</span><b>'+esc(m.workerName)+'</b><span>'+esc(m.action)+(m.note?(' · '+esc(m.note)):'')+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')}
  };
  window.buildTurniReportText=function(){
    const workers=window.turniLoadWorkers(); const sessions=loadSessions().filter(s=>monthKey(s.date)===monthKey(today())); const journal=(window.turniLoadJournal?window.turniLoadJournal():[]).filter(j=>j.date===today());
    let out='MARINA POS - TURNI OPERAI ORE MENSILI\n'; out+='Data: '+today()+'   Ora: '+(window.turniNowTime?window.turniNowTime():new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}))+'\n'; out+='Mese: '+monthKey(today())+'\n--------------------------------\n\n';
    let totalMonth=0,totalContract=0; workers.forEach(w=>{const st=stats(w.id); totalMonth+=st.month; totalContract+=Number(w.contractHoursMonthly||160);});
    out+='RIEPILOGO MENSILE\n'; out+='Ore lavorate mese: '+hfmt(totalMonth)+'h\n'; out+='Ore contratto mese: '+hfmt(totalContract)+'h\n'; out+='Saldo totale: '+balanceLabel(totalMonth-totalContract)+'\n\n';
    out+='DETTAGLIO OPERAI\n'; workers.forEach(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;out+='- '+w.name+' | '+w.location+' | contratto '+hfmt(contract)+'h | mese '+hfmt(st.month)+'h | '+balanceLabel(bal)+' | stato '+w.status; if(w.note) out+=' | nota: '+w.note; out+='\n';});
    out+='\nSTORICO ORE MESE\n'; if(!sessions.length) out+='Nessuna ora registrata nel mese.\n'; sessions.slice().reverse().forEach(s=>{out+=s.date+'  '+s.workerName+'  '+hfmt(s.hours)+'h  '+(s.reason||'')+'\n';});
    out+='\nMOVIMENTI OGGI\n'; if(!journal.length) out+='Nessun movimento oggi.\n'; journal.slice().reverse().forEach(j=>{out+=j.time+'  '+j.workerName+'  '+j.action+(j.note?('  '+j.note):'')+'\n';});
    return out+'\n--------------------------------\nBericht Turni Ore Mensili\n';
  };
  window.exportTurniCSV=function(){
    const workers=window.turniLoadWorkers(); const rows=[['id','nome','sede','ruolo','inizio','fine','pausa_min','contratto_mese','stato','note','ore_oggi','ore_settimana','ore_mese','saldo_mese']];
    workers.forEach(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);rows.push([w.id,w.name,w.location,w.role,w.shiftStart,w.shiftEnd,w.pauseMinutes||0,hfmt(contract),w.status,w.note||'',hfmt(st.day),hfmt(st.week),hfmt(st.month),hfmt(st.month-contract)]);});
    const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n'); if(window.downloadTextFile)downloadTextFile('turni_ore_mensili_'+monthKey(today())+'.csv',csv,'text/csv');
  };
  setTimeout(()=>{try{window.turniSaveWorkers(window.turniLoadWorkers());}catch(e){}},100);
})();
