
(function(){
  const CAL_KEY='marina_turni_monthly_calendar_v207';
  const MONTH_KEY='marina_turni_planner_month_v207';
  const ACCOUNT_KEY='marina_worker_accounts_v209';
  const MOV_KEY='marina_worker_account_movements_v209';
  let activeWorkerId=null;
  const $id=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const hfmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const nfmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const month=()=>localStorage.getItem(MONTH_KEY)||new Date().toISOString().slice(0,7);
  function safe(v,d){try{return JSON.parse(v||'')}catch(e){return d}}
  function workers(){return (window.turniLoadWorkers?window.turniLoadWorkers():[])||[]}
  function cal(){const v=safe(localStorage.getItem(CAL_KEY),[]);return Array.isArray(v)?v:[]}
  function accounts(){const v=safe(localStorage.getItem(ACCOUNT_KEY),{});return v&&typeof v==='object'?v:{}}
  function saveAccounts(v){localStorage.setItem(ACCOUNT_KEY,JSON.stringify(v||{}))}
  function moves(){const v=safe(localStorage.getItem(MOV_KEY),[]);return Array.isArray(v)?v:[]}
  function saveMoves(v){localStorage.setItem(MOV_KEY,JSON.stringify((v||[]).slice(0,1200)))}
  function ensureAccount(w){const a=accounts();if(!a[w.id]){a[w.id]={workerId:w.id,contractHoursMonthly:Number(w.contractHoursMonthly||160),hourlyRate:Number(w.hourlyRate||0),vacationMatured:0,vacationUsed:0,vacationAdvanceManual:0,baseHourBalance:0,notes:''};saveAccounts(a)}return accounts()[w.id]}
  function mins(t){const p=String(t||'00:00').split(':').map(Number);return (p[0]||0)*60+(p[1]||0)}
  function shiftHours(s){if(!s||s.status!=='work')return 0;let d=mins(s.end)-mins(s.start);if(d<0)d+=1440;return Math.max(0,d/60-Number(s.pause||0)/60)}
  function monthShifts(workerId){const m=month();return cal().filter(s=>String(s.date||'').startsWith(m)&&String(s.workerId)===String(workerId))}
  function profileStats(w){const acc=ensureAccount(w);const shifts=monthShifts(w.id);let planned=0, absence=0, perm=0, sick=0, rest=0, free=0;shifts.forEach(s=>{if(s.status==='work')planned+=shiftHours(s);if(s.status==='leave')perm++;if(s.status==='sick')sick++;if(s.status==='rest')rest++;if(s.status==='free')free++;if(['leave','sick','rest','free'].includes(s.status))absence++;});
    const mov=moves().filter(x=>String(x.workerId)===String(w.id)&&String(x.month||'')===month());
    const adjHours=mov.reduce((a,x)=>a+(x.kind==='hours'?Number(x.value||0):0),0)+Number(acc.baseHourBalance||0);
    const worked=planned+adjHours; const contract=Number(acc.contractHoursMonthly||w.contractHoursMonthly||160); const balance=worked-contract;
    const extra=Math.max(0,balance); const recover=Math.max(0,-balance);
    const vacMatured=Number(acc.vacationMatured||0)+mov.reduce((a,x)=>a+(x.kind==='vacation_matured'?Number(x.value||0):0),0);
    const vacUsed=Number(acc.vacationUsed||0)+mov.reduce((a,x)=>a+(x.kind==='vacation_used'?Number(x.value||0):0),0);
    const vacBalance=vacMatured-vacUsed; const vacAdvanced=Math.max(0,-vacBalance)+Number(acc.vacationAdvanceManual||0); const vacToDeduct=vacAdvanced;
    return {acc,shifts,mov,planned,adjHours,worked,contract,balance,extra,recover,absence,perm,sick,rest,free,vacMatured,vacUsed,vacBalance,vacAdvanced,vacToDeduct};}
  function addMove(workerId,kind,label,value,note){const w=workers().find(x=>String(x.id)===String(workerId));const arr=moves();arr.unshift({id:'MOV-'+Date.now(),workerId:w?w.id:workerId,workerName:w?w.name:'',month:month(),date:new Date().toISOString().slice(0,10),time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),kind,label,value:Number(value)||0,note:note||''});saveMoves(arr)}
  function row(label,val,cls,sub){return '<div class="turniProfileLine"><span>'+esc(label)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><b class="'+(cls||'')+'">'+val+'</b></div>'}
  function renderProfile(workerId){const w=workers().find(x=>String(x.id)===String(workerId));if(!w)return;activeWorkerId=w.id;const st=profileStats(w);$id('turniProfileTitle').textContent='Profilo operaio · '+w.name;$id('turniProfileSub').textContent=(w.role||'Operaio')+' · '+(w.location||'')+' · mese '+month();
    const balCls=st.balance>0?'good':(st.balance<0?'bad':'cyan');
    $id('turniProfileMain').innerHTML='<div class="turniProfileCards">'+
      '<div class="turniProfileCard cyan"><span>Ore pianificate</span><b>'+hfmt(st.planned)+'h</b></div>'+
      '<div class="turniProfileCard"><span>Contratto mese</span><b>'+hfmt(st.contract)+'h</b></div>'+
      '<div class="turniProfileCard '+balCls+'"><span>Saldo ore</span><b>'+(st.balance>=0?'+':'')+hfmt(st.balance)+'h</b></div>'+
      '<div class="turniProfileCard '+(st.vacBalance>=0?'good':'bad')+'"><span>Saldo ferie</span><b>'+(st.vacBalance>=0?'+':'')+nfmt(st.vacBalance)+'g</b></div>'+
      '</div>'+
      '<div class="turniProfilePanel"><h4>Banca ore</h4>'+row('Ore totali lavorate / pianificate',hfmt(st.worked)+'h','cyan','turni mese + rettifiche')+row('Ore in esubero',hfmt(st.extra)+'h',st.extra?'good':'','credito operaio')+row('Ore da recuperare',hfmt(st.recover)+'h',st.recover?'bad':'','debito ore rispetto al contratto')+row('Rettifiche manuali',hfmt(st.adjHours)+'h',st.adjHours>=0?'good':'bad','correzioni / extra / recuperi')+'</div>'+
      '<div class="turniProfilePanel"><h4>Ferie e assenze</h4>'+row('Ferie maturate',nfmt(st.vacMatured)+' g','good')+row('Ferie usate',nfmt(st.vacUsed)+' g','warn')+row('Ferie anticipate',nfmt(st.vacAdvanced)+' g',st.vacAdvanced?'bad':'')+row('Giorni ferie da scontare',nfmt(st.vacToDeduct)+' g',st.vacToDeduct?'bad':'')+row('Malattia / Permessi / Riposi',st.sick+' / '+st.perm+' / '+st.rest,'','conteggi dal calendario')+'</div>'+
      '<div class="turniProfilePanel"><h4>Turni mese</h4><table class="turniProfileTable"><thead><tr><th>Data</th><th>Turno</th><th>Sede</th><th>Ore/Stato</th></tr></thead><tbody>'+(st.shifts.length?st.shifts.map(s=>'<tr><td>'+esc(s.date)+'</td><td>'+esc((s.start||'')+'-'+(s.end||''))+'</td><td>'+esc(s.location||'')+'</td><td>'+((s.status==='work')?hfmt(shiftHours(s))+'h':esc(s.status))+'</td></tr>').join(''):'<tr><td colspan="4">Nessun turno pianificato nel mese</td></tr>')+'</tbody></table></div>';
    const hist=moves().filter(x=>String(x.workerId)===String(w.id)).slice(0,18);
    $id('turniProfileSide').innerHTML='<div class="turniProfilePanel"><h4>Azioni operaio</h4><div class="turniProfileBtns"><button class="turniBtn" onclick="turniAddHourMove(\''+w.id+'\')">Ore +/-</button><button class="turniBtn alt" onclick="turniAddVacationMove(\''+w.id+'\')">Ferie +/-</button><button class="turniBtn ghost" onclick="turniEditWorkerContract(\''+w.id+'\')">Contratto</button><button class="turniBtn danger" onclick="turniResetWorkerAccount(\''+w.id+'\')">Reset saldo</button></div></div>'+ 
      '<div class="turniProfilePanel"><h4>Dati base</h4>'+row('Nome',esc(w.name),'')+row('Sede',esc(w.location||''),'')+row('Ruolo',esc(w.role||''),'')+row('Paga oraria',st.acc.hourlyRate?('€ '+nfmt(st.acc.hourlyRate)):'-','')+'</div>'+ 
      '<div class="turniProfilePanel"><h4>Storico movimenti</h4>'+(hist.length?hist.map(m=>'<div class="turniProfileLine"><span>'+esc(m.date+' '+m.time)+'<small>'+esc(m.label+(m.note?' · '+m.note:''))+'</small></span><b class="'+(Number(m.value)>=0?'good':'bad')+'">'+(Number(m.value)>=0?'+':'')+nfmt(m.value)+(m.kind==='hours'?'h':'g')+'</b></div>').join(''):'<div class="glass-empty">Nessun movimento manuale</div>')+'</div>';
  }
  window.openTurniWorkerProfile=function(workerId){renderProfile(workerId);$id('turniProfileOverlay').classList.add('show')}
  window.closeTurniWorkerProfile=function(){$id('turniProfileOverlay').classList.remove('show')}
  window.turniAddHourMove=function(workerId){const v=prompt('Ore da aggiungere o sottrarre (es: 2 oppure -1.5)','1');if(v===null)return;const note=prompt('Motivo movimento ore','Ore extra / recupero / correzione')||'';addMove(workerId,'hours','Movimento ore',String(v).replace(',','.'),note);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniAddVacationMove=function(workerId){const type=prompt('Tipo ferie: maturate oppure usate','usate');if(type===null)return;const v=prompt('Giorni ferie (+/-)','1');if(v===null)return;const kind=String(type).toLowerCase().startsWith('mat')?'vacation_matured':'vacation_used';const note=prompt('Nota ferie','')||'';addMove(workerId,kind,kind==='vacation_matured'?'Ferie maturate':'Ferie usate',String(v).replace(',','.'),note);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniEditWorkerContract=function(workerId){const w=workers().find(x=>String(x.id)===String(workerId));if(!w)return;const acc=ensureAccount(w);const c=prompt('Ore contratto mese',String(acc.contractHoursMonthly||160));if(c===null)return;const rate=prompt('Paga oraria opzionale',String(acc.hourlyRate||''));const a=accounts();a[w.id]=Object.assign(acc,{contractHoursMonthly:Number(String(c).replace(',','.'))||160,hourlyRate:Number(String(rate).replace(',','.'))||0});saveAccounts(a);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniResetWorkerAccount=function(workerId){if(!confirm('Azzerare movimenti manuali di questo operaio?'))return;saveMoves(moves().filter(x=>String(x.workerId)!==String(workerId)));const a=accounts();delete a[workerId];saveAccounts(a);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.printTurniWorkerProfile=function(){window.print()}
  function enhanceProfileButtons(){
    const ws=workers();
    const blocks=[...document.querySelectorAll('.turniPlannerSideBlock')];
    const oreBlock=blocks.find(b=>(b.querySelector('h4')||{}).textContent&&b.querySelector('h4').textContent.toLowerCase().includes('ore per operaio'));
    if(oreBlock){[...oreBlock.querySelectorAll('.turniWorkerHoursLine')].forEach((line,i)=>{const w=ws[i];if(!w||line.dataset.profileReady)return;line.dataset.profileReady='1';line.setAttribute('onclick','openTurniWorkerProfile(\''+w.id+'\')');const btn=document.createElement('button');btn.className='turniWorkerProfileBtn';btn.textContent='Scheda';btn.onclick=function(ev){ev.stopPropagation();openTurniWorkerProfile(w.id)};line.appendChild(btn);});}
    const actionBlock=blocks.find(b=>(b.querySelector('h4')||{}).textContent&&b.querySelector('h4').textContent.toLowerCase().includes('azioni'));
    if(actionBlock && !actionBlock.querySelector('#turniOpenProfilesBtn')){const b=document.createElement('button');b.id='turniOpenProfilesBtn';b.className='turniBtn ghost';b.style.width='100%';b.style.marginTop='8px';b.textContent='Pannello operai / banca ore';b.onclick=function(){const first=workers()[0]; if(first)openTurniWorkerProfile(first.id)};actionBlock.appendChild(b);}
  }
  const oldRender=window.renderTurniBericht;
  window.renderTurniBericht=function(){if(oldRender)oldRender.apply(this,arguments);setTimeout(enhanceProfileButtons,30)};
  setTimeout(enhanceProfileButtons,100);
})();
