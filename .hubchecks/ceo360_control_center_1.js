
(function(){
  window.__ceoOperatorsCache=[];
  var fallbackOperators=[
    {id:1,name:'Luigi',site:'Snack Bar',role:'Operaio',hours:100,contract:160,hourlyRate:10,holiday:30,permits:0,sick:0,events:[],source:'snapshot'},
    {id:2,name:'Raffaele',site:'Snack Bar',role:'Operaio',hours:0,contract:160,hourlyRate:10,holiday:30,permits:0,sick:0,events:[],source:'snapshot'},
    {id:3,name:'Paolo',site:'Marina',role:'Operaio',hours:158.25,contract:160,hourlyRate:10,holiday:30,permits:0,sick:0,events:[],source:'snapshot'},
    {id:4,name:'Gianni',site:'Marina',role:'Operaio',hours:0,contract:160,hourlyRate:10,holiday:30,permits:0,sick:0,events:[],source:'snapshot'}
  ];
  var CEO_BUS_KEY='zlina_ceo360_databus_v1';
  var CEO_ABSENCE_KEY='zlina_ceo360_absence_events_v1';
  var CEO_ABSENCE_AUDIT_KEY='zlina_ceo360_absence_decisions_v1';
  function money(n){return '€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function hours(n){return Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'h';}
  function parseJSON(key,fb){try{var raw=localStorage.getItem(key); if(!raw)return fb; var v=JSON.parse(raw); return v==null?fb:v;}catch(e){return fb;}}
  function ceoContractPatchFor(w){
    try{
      var id=String((w&&w.id)||''); var name=String((w&&(w.name||w.nome))||'').toLowerCase();
      var c=parseJSON('zlina_operator_contracts_v25',{});
      var a=parseJSON('marina_worker_accounts_v209',{});
      var own=(c&&((id&&c[id])||(name&&c[name])))||{};
      var acc=(a&&((id&&a[id])||(name&&a[name])))||{};
      var contract=Number(own.contractHoursMonthly||own.monthHours||acc.contractHoursMonthly||w.contract||w.contratto||w.contractHoursMonthly||w.contractHours||160)||160;
      var rate=Number(own.hourlyRate||acc.hourlyRate||w.hourlyRate||w.pagaOraria||w.rate||0);
      if(!rate && own.targetSalary && contract) rate=Number(own.targetSalary)/contract;
      if(!rate && acc.targetSalary && contract) rate=Number(acc.targetSalary)/contract;
      if(!rate) rate=10;
      return {contract:contract,hourlyRate:rate};
    }catch(e){return {contract:Number(w&&w.contract||160)||160,hourlyRate:Number(w&&w.hourlyRate||10)||10};}
  }
  function monthKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}
  function bestMonth(shifts,events){
    var keys=['zlina_active_month','marina_active_month','operator_active_month','zlina_ceo360_month'];
    for(var i=0;i<keys.length;i++){try{var v=localStorage.getItem(keys[i]); if(v&&/^\d{4}-\d{2}/.test(v)) return v.slice(0,7);}catch(e){}}
    var months=[];
    (Array.isArray(shifts)?shifts:[]).forEach(function(s){var d=String(s.date||s.day||s.data||'').slice(0,7); if(/^\d{4}-\d{2}$/.test(d)) months.push(d);});
    (Array.isArray(events)?events:[]).forEach(function(e){var d=String(e.date||e.data||'').slice(0,7); if(/^\d{4}-\d{2}$/.test(d)) months.push(d);});
    if(months.length){months.sort(); return months[months.length-1];}
    return monthKey();
  }
  function minutesFromTime(t){var m=String(t||'').match(/(\d{1,2})[:.](\d{2})/); if(!m)return null; return Number(m[1])*60+Number(m[2]);}
  function shiftHours(s){
    var explicit=Number(s.hours||s.ore||s.durationHours||0); if(isFinite(explicit)&&explicit>0)return explicit;
    var a=minutesFromTime(s.start||s.shiftStart||s.inizio||s.from); var b=minutesFromTime(s.end||s.shiftEnd||s.fine||s.to);
    if(a==null||b==null)return 0; if(b<a)b+=1440; var gross=Math.max(0,b-a);
    var pause=Number(s.pauseMinutes||s.pausaMinuti||0); if(!pause && gross===420) pause=20;
    return Math.max(0,(gross-pause)/60);
  }
  function normalizeWorker(w){var cc=ceoContractPatchFor(w||{});return {id:String(w.id||w.workerId||w.codice||w.name||w.nome||'op'),name:w.name||w.nome||'Operaio',site:w.site||w.sede||w.location||'Marina',role:w.role||w.ruolo||'Operaio',contract:cc.contract,hourlyRate:cc.hourlyRate,baseHours:Number(w.hours||w.oreMese||w.monthHours||w.ore||0)||0,holiday:Number(w.holiday||w.ferieResidue||30)||30,permits:Number(w.permits||w.permessi||0)||0,sick:Number(w.sick||w.malattie||0)||0,source:w.source||'live'};}
  function loadWorkersBase(){
    var w=parseJSON('marina_workers_v1',[]);
    if(!Array.isArray(w)||!w.length) w=parseJSON('zlina_operator360',[]);
    if(!Array.isArray(w)||!w.length) w=parseJSON('zlina_operators',[]);
    if(Array.isArray(w)&&w.length) return w.map(normalizeWorker);
    return fallbackOperators.map(function(x){return normalizeWorker(x);});
  }
  function loadShiftList(){
    var a=parseJSON('marina_shift_calendar_v203',[]);
    if(!Array.isArray(a)||!a.length) a=parseJSON('marina_turni_monthly_calendar_v207',[]);
    if(!Array.isArray(a)||!a.length) a=parseJSON('zlina_turni_operai_v1',[]);
    if(!Array.isArray(a)||!a.length) a=parseJSON('zlina_operator_shifts_v1',[]);
    return Array.isArray(a)?a:[];
  }
  function loadVacAll(){var x=parseJSON('zlina_operator_vacation_v1',{}); return x&&typeof x==='object'?x:{};}
  function loadOp4Events(){var a=parseJSON('zlina_operator_events_op4_v1',[]); return Array.isArray(a)?a:[];}
  function vacationFor(worker,vacAll,events){
    var id=String(worker.id); var v=vacAll[id]||vacAll[worker.name]||{};
    var annual=Number(v.annualDays||v.annual||v.ferieAnnue||30)||30;
    var used=Number(v.usedDays||v.used||v.ferieUsate||0)||0;
    var permits=Number(v.permissions||v.permits||v.permessi||0)||0;
    var sick=Number(v.sickness||v.sick||v.malattie||0)||0;
    var evs=[];
    if(Array.isArray(v.events)) evs=evs.concat(v.events);
    events.forEach(function(e){if(String(e.workerId||'')===id || String(e.workerName||'').toLowerCase()===String(worker.name).toLowerCase()) evs.push(e);});
    evs.forEach(function(e){var t=String(e.type||'').toLowerCase(); var mins=Number(e.minutes||0)||0; var days=Number(e.days||0)||0; if(!days&&mins)days=mins/400; if(t.indexOf('ferie')>=0 && !used){} });
    return {annual:annual,used:used,remaining:Math.max(0,annual-used),permits:permits,sick:sick,events:evs};
  }
  function buildDataBus(){
    var workers=loadWorkersBase();
    var shifts=loadShiftList();
    var vacAll=loadVacAll();
    var events=loadOp4Events();
    var mk=bestMonth(shifts,events);
    var hasLiveShifts=Array.isArray(shifts)&&shifts.length>0;
    var hasLiveEvents=Array.isArray(events)&&events.length>0;
    var ops=workers.map(function(w){
      var ws=shifts.filter(function(s){
        var key=String(s.workerId||s.idOperaio||s.worker||s.workerName||s.nome||'');
        return key===String(w.id) || key.toLowerCase()===String(w.name).toLowerCase();
      });
      var month=ws.filter(function(s){return String(s.date||s.day||s.data||'').slice(0,7)===mk;});
      var shiftWorked=month.reduce(function(a,s){var status=String(s.status||s.stato||'').toLowerCase(); if(status==='scoperto'||status==='assente'||status==='riposo')return a; return a+shiftHours(s);},0);
      var worked=month.length?shiftWorked:Number(w.baseHours||0);
      var alone=month.filter(function(s){return s.alone||s.solo||String(s.notes||s.note||'').toLowerCase().indexOf('solo')>=0;}).length;
      var vac=vacationFor(w,vacAll,events);
      if(!hasLiveEvents){vac.remaining=Number(w.holiday||vac.remaining||30);vac.permits=Number(w.permits||0);vac.sick=Number(w.sick||0);}
      var opEvents=events.filter(function(e){
        return String(e.workerId||'')===String(w.id)||String(e.workerName||e.nome||'').toLowerCase()===String(w.name).toLowerCase();
      });
      var recognizedMinutes=opEvents.filter(function(e){return e.paid!==false && String(e.date||e.data||'').slice(0,7)===mk;}).reduce(function(a,e){
        var mins=Number(e.minutes||e.minuti||0)||0;
        var days=Number(e.days||e.giorni||0)||0;
        if(days&&!mins) mins=days*400;
        return a+mins;
      },0);
      var recognized=worked+(recognizedMinutes/60);
      var saldo=recognized-w.contract;
      var paidHours=Math.min(recognized,w.contract);
      var extraHours=Math.max(0,recognized-w.contract);
      var comp=paidHours*w.hourlyRate;
      var bankValue=extraHours*w.hourlyRate;
      return {id:w.id,name:w.name,site:w.site,role:w.role,hours:worked,recognized:recognized,contract:w.contract,hourlyRate:w.hourlyRate,balance:saldo,payableHours:paidHours,extraHours:extraHours,bankOre:extraHours,bankValue:bankValue,earned:comp,holiday:vac.remaining,holidayAnnual:vac.annual,holidayUsed:vac.used,permits:vac.permits,sick:vac.sick,alone:alone,planned:month.length,events:opEvents.length?opEvents:vac.events,source:(month.length||hasLiveEvents?'live-sync':'snapshot')};
    });
    var bus={version:'CEO360D.2',month:mk,updatedAt:new Date().toISOString(),source:(hasLiveShifts||hasLiveEvents?'LIVE':'SNAPSHOT SAFE'),operators:ops,totals:{operators:ops.length,contract:ops.reduce(function(a,o){return a+o.contract;},0),worked:ops.reduce(function(a,o){return a+o.hours;},0),recognized:ops.reduce(function(a,o){return a+o.recognized;},0),balance:ops.reduce(function(a,o){return a+o.balance;},0),earned:ops.reduce(function(a,o){return a+o.earned;},0),bankOre:ops.reduce(function(a,o){return a+Number(o.bankOre||0);},0),bankValue:ops.reduce(function(a,o){return a+Number(o.bankValue||0);},0),payrollTarget:ops.reduce(function(a,o){return a+(o.contract*o.hourlyRate);},0),holidayRemaining:ops.reduce(function(a,o){return a+o.holiday;},0),events:ops.reduce(function(a,o){return a+(o.events?o.events.length:0);},0)}};
    try{localStorage.setItem(CEO_BUS_KEY,JSON.stringify(bus));localStorage.setItem('zlina_ceo360_databus_ping',String(Date.now()));}catch(e){}
    return bus;
  }
  function readOperators(){return buildDataBus().operators;}

  function buildCEOAlerts(bus){
    var alerts=[];
    (bus.operators||[]).forEach(function(op){
      var saldo=Number(op.balance||0);
      if(saldo<-20){alerts.push({level:'danger',title:'Saldo ore critico · '+op.name,meta:hours(saldo)+' · '+op.site});}
      else if(saldo<0){alerts.push({level:'warn',title:'Saldo ore da completare · '+op.name,meta:hours(saldo)+' · '+op.site});}
      if(Number(op.holiday||0)<=5){alerts.push({level:'warn',title:'Ferie residue basse · '+op.name,meta:String(op.holiday||0)+' giorni residui'});}
      if(Number(op.sick||0)>=2){alerts.push({level:'warn',title:'Malattie mese · '+op.name,meta:String(op.sick||0)+' eventi registrati'});}
      if(Number(op.permits||0)>=3){alerts.push({level:'warn',title:'Permessi frequenti · '+op.name,meta:String(op.permits||0)+' permessi'});}
    });
    if(bus.source==='SNAPSHOT SAFE'){
      alerts.push({level:'warn',title:'Data Bus in modalità snapshot',meta:'I dati reali non sono condivisi dal browser file://'});
    }
    return alerts;
  }
  function renderAlerts(targetId,alerts){
    var el=document.getElementById(targetId); if(!el)return;
    if(!alerts.length){el.innerHTML='<div class="alertItem"><div class="alertTitle">✅ Nessun alert critico</div><div class="alertMeta">CEO360D.2 Live Sync Advanced</div></div>';return;}
    el.innerHTML=alerts.map(function(a){return '<div class="alertItem '+(a.level==='danger'?'danger':'')+'"><div class="alertTitle">'+escapeHtml(a.title)+'</div><div class="alertMeta">'+escapeHtml(a.meta)+'</div></div>';}).join('');
  }
  function renderAudit(bus){
    var el=document.getElementById('auditRows'); if(!el)return;
    var rows=[];
    (bus.operators||[]).forEach(function(op){
      (Array.isArray(op.events)?op.events:[]).slice(-3).forEach(function(ev){
        rows.push({name:op.name,type:ev.type||ev.tipo||'Evento',date:ev.date||ev.data||bus.month,meta:(ev.note||ev.reason||ev.motivo||'Registrato nel Data Bus')});
      });
    });
    if(!rows.length){el.innerHTML='<div class="modalRow"><span>Audit</span><b>nessun evento live disponibile</b></div>';return;}
    el.innerHTML=rows.slice(-12).reverse().map(function(r){return '<div class="modalRow"><span>'+escapeHtml(r.date)+' · '+escapeHtml(r.name)+'</span><b>'+escapeHtml(r.type)+'</b></div>';}).join('');
  }
  var ceoGlobalAbsenceDate=new Date();
  function eventTypeClass(t){t=String(t||'').toLowerCase(); if(t.indexOf('ferie')>=0)return 'ev-ferie'; if(t.indexOf('malatt')>=0)return 'ev-malattia'; if(t.indexOf('permess')>=0)return 'ev-permesso'; if(t.indexOf('maltempo')>=0)return 'ev-maltempo'; if(t.indexOf('emerg')>=0)return 'ev-emergenza'; return 'ev-default';}
  function eventTypeLabel(t){t=String(t||'Evento'); return t.charAt(0).toUpperCase()+t.slice(1);}
  function collectAbsenceEvents(bus){
    var rows=[];
    (bus.operators||[]).forEach(function(op){
      (Array.isArray(op.events)?op.events:[]).forEach(function(ev){
        var date=String(ev.date||ev.data||ev.day||'').slice(0,10);
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
        var type=String(ev.type||ev.tipo||'Evento');
        rows.push({date:date,name:op.name,site:op.site,type:type,days:Number(ev.days||0)||0,minutes:Number(ev.minutes||0)||0,paid:ev.paid!==false,status:ev.status||'live',note:ev.note||ev.reason||ev.motivo||''});
      });
    });
    readCEOAbsenceEvents().filter(function(ev){return isAbsenceApproved(ev);}).forEach(function(ev){ expandCEOEvent(ev).forEach(function(x){rows.push(x);}); });
    return rows;
  }
  window.ceoGlobalMonth=function(delta){ceoGlobalAbsenceDate.setMonth(ceoGlobalAbsenceDate.getMonth()+delta); renderGlobalAbsenceCalendar(window.__ceoBus||buildDataBus());};
  window.ceoGlobalToday=function(){ceoGlobalAbsenceDate=new Date(); renderGlobalAbsenceCalendar(window.__ceoBus||buildDataBus());};
  function readCEOAbsenceEvents(){
    var rows=parseJSON(CEO_ABSENCE_KEY,[]);
    return Array.isArray(rows)?rows:[];
  }
  function saveCEOAbsenceEvents(rows){
    try{localStorage.setItem(CEO_ABSENCE_KEY,JSON.stringify(rows));}
    catch(e){window.toast('Errore salvataggio evento CEO');}
  }

  function normalizeAbsenceStatus(v){v=String(v||'approvata').toLowerCase(); if(v==='approved')return 'approvata'; if(v==='pending')return 'attesa'; if(v==='rejected')return 'rifiutata'; return v;}
  function isAbsenceApproved(ev){return normalizeAbsenceStatus(ev.status||ev.stato)==='approvata';}
  function isAbsencePending(ev){return normalizeAbsenceStatus(ev.status||ev.stato)==='attesa';}
  function isAbsenceRejected(ev){return normalizeAbsenceStatus(ev.status||ev.stato)==='rifiutata';}
  function statusPill(status){status=normalizeAbsenceStatus(status); var cls=status==='approvata'?'statusApproved':(status==='rifiutata'?'statusRejected':'statusPending'); var txt=status==='approvata'?'APPROVATA':(status==='rifiutata'?'RIFIUTATA':'IN ATTESA'); return '<span class="statusPill '+cls+'">'+txt+'</span>';}
  function readCEOAbsenceAudit(){var rows=parseJSON(CEO_ABSENCE_AUDIT_KEY,[]); return Array.isArray(rows)?rows:[];}
  function saveCEOAbsenceAudit(rows){try{localStorage.setItem(CEO_ABSENCE_AUDIT_KEY,JSON.stringify(rows));}catch(e){}}
  function pushCEOAbsenceAudit(ev,decision){var rows=readCEOAbsenceAudit(); rows.push({id:'DEC-'+Date.now(),eventId:ev.id,operatore:ev.operatore,type:ev.type,start:ev.start,end:ev.end,decision:decision,createdBy:'Gianni CEO',createdAt:new Date().toISOString(),note:ev.note||''}); saveCEOAbsenceAudit(rows);}
  window.ceoApproveAbsence=function(id){var rows=readCEOAbsenceEvents(); var hit=null; rows=rows.map(function(ev){if(ev.id===id){hit=ev; ev.status='approvata'; ev.approvedAt=new Date().toISOString(); ev.approvedBy='Gianni CEO';} return ev;}); saveCEOAbsenceEvents(rows); if(hit)pushCEOAbsenceAudit(hit,'APPROVATA'); renderOperators(); showTab('ferie'); window.toast('Richiesta approvata');};
  window.ceoRejectAbsence=function(id){var rows=readCEOAbsenceEvents(); var hit=null; rows=rows.map(function(ev){if(ev.id===id){hit=ev; ev.status='rifiutata'; ev.rejectedAt=new Date().toISOString(); ev.rejectedBy='Gianni CEO';} return ev;}); saveCEOAbsenceEvents(rows); if(hit)pushCEOAbsenceAudit(hit,'RIFIUTATA'); renderOperators(); showTab('ferie'); window.toast('Richiesta rifiutata');};
  window.ceoDeleteAbsence=function(id){if(!confirm('Eliminare evento CEO?'))return; var rows=readCEOAbsenceEvents(); var hit=rows.filter(function(ev){return ev.id===id;})[0]; rows=rows.filter(function(ev){return ev.id!==id;}); saveCEOAbsenceEvents(rows); if(hit)pushCEOAbsenceAudit(hit,'ELIMINATA'); renderOperators(); showTab('ferie'); window.toast('Evento eliminato');};

  function isoAddDays(iso,days){var d=new Date(iso+'T00:00:00'); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10);}
  function daysBetween(start,end){
    var a=new Date(start+'T00:00:00'), b=new Date(end+'T00:00:00');
    if(isNaN(a)||isNaN(b)) return 0;
    return Math.max(1, Math.round((b-a)/86400000)+1);
  }
  function expandCEOEvent(ev){
    var start=String(ev.start||ev.date||'').slice(0,10);
    var end=String(ev.end||ev.start||ev.date||'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(start)) return [];
    if(!/^\d{4}-\d{2}-\d{2}$/.test(end)) end=start;
    var out=[], n=daysBetween(start,end);
    for(var i=0;i<n;i++){
      out.push({date:isoAddDays(start,i),name:ev.operatore||ev.name||'Operaio',site:ev.site||'',type:ev.type||ev.tipo||'ferie',days:1,minutes:0,paid:ev.paid!==false,status:ev.status||'approvata',note:ev.note||'',source:'CEO360E.1'});
    }
    return out;
  }
  window.ceoNewGlobalAbsence=function(){
    var bus=window.__ceoBus||buildDataBus();
    var sel=document.getElementById('absenceOp');
    if(sel){
      sel.innerHTML=(bus.operators||[]).map(function(op){return '<option value="'+escapeHtml(op.name)+'" data-site="'+escapeHtml(op.site)+'">'+escapeHtml(op.name)+' · '+escapeHtml(op.site)+'</option>';}).join('');
    }
    var today=new Date().toISOString().slice(0,10);
    var s=document.getElementById('absenceStart'), e=document.getElementById('absenceEnd');
    if(s&&!s.value)s.value=today; if(e&&!e.value)e.value=today;
    document.getElementById('absenceEventModal').style.display='flex';
  };
  window.closeAbsenceEventModal=function(){document.getElementById('absenceEventModal').style.display='none';};
  window.saveAbsenceEventCEO=function(){
    var op=document.getElementById('absenceOp').value;
    var type=document.getElementById('absenceType').value;
    var start=document.getElementById('absenceStart').value;
    var end=document.getElementById('absenceEnd').value||start;
    if(!op||!start){window.toast('Inserisci operatore e data');return;}
    var bus=window.__ceoBus||buildDataBus();
    var worker=(bus.operators||[]).filter(function(o){return o.name===op;})[0]||{};
    var rows=readCEOAbsenceEvents();
    rows.push({id:'CEO-EVT-'+Date.now(),createdAt:new Date().toISOString(),createdBy:'CEO',operatore:op,site:worker.site||'',type:type,start:start,end:end,paid:document.getElementById('absencePaid').value==='yes',status:document.getElementById('absenceStatus').value,note:document.getElementById('absenceNote').value||''});
    saveCEOAbsenceEvents(rows);
    closeAbsenceEventModal();
    document.getElementById('absenceNote').value='';
    renderOperators();
    showTab('ferie');
    window.toast('Evento CEO salvato: '+op+' · '+type);
  };
  function ensureAbsenceFilter(bus){
    var sel=document.getElementById('globalAbsenceFilter'); if(!sel)return;
    var current=sel.value||'all';
    var html='<option value="all">Tutti gli operatori</option>'+(bus.operators||[]).map(function(op){return '<option value="'+escapeHtml(op.name)+'">'+escapeHtml(op.name)+' · '+escapeHtml(op.site)+'</option>';}).join('');
    if(sel.innerHTML!==html) sel.innerHTML=html;
    sel.value=[].slice.call(sel.options).some(function(o){return o.value===current;})?current:'all';
  }
  window.renderGlobalAbsenceCalendar = function renderGlobalAbsenceCalendar(bus){
    if(!bus) return;
    ensureAbsenceFilter(bus);
    var grid=document.getElementById('globalAbsenceCalendar'); if(!grid)return;
    var title=document.getElementById('globalAbsenceTitle');
    var filter=document.getElementById('globalAbsenceFilter'); var who=filter?filter.value:'all';
    var y=ceoGlobalAbsenceDate.getFullYear(), m=ceoGlobalAbsenceDate.getMonth();
    var monthName=ceoGlobalAbsenceDate.toLocaleString('it-IT',{month:'long',year:'numeric'}).toUpperCase();
    if(title) title.textContent='Calendario assenze · '+monthName;
    var events=collectAbsenceEvents(bus).filter(function(e){return who==='all'||e.name===who;});
    var first=new Date(y,m,1); var start=new Date(first); var day=(first.getDay()+6)%7; start.setDate(first.getDate()-day);
    var todayIso=new Date().toISOString().slice(0,10);
    var heads=['LUN','MAR','MER','GIO','VEN','SAB','DOM'].map(function(h){return '<div class="calHead">'+h+'</div>';}).join('');
    var cells=[];
    for(var i=0;i<42;i++){
      var d=new Date(start); d.setDate(start.getDate()+i); var iso=d.toISOString().slice(0,10);
      var evs=events.filter(function(e){return e.date===iso;});
      var cls='calDay '+(d.getMonth()!==m?'calOther ':'')+(iso===todayIso?'calToday ':'');
      var evHtml=evs.slice(0,3).map(function(e){return '<div class="calEvent '+eventTypeClass(e.type)+'">'+escapeHtml(e.name)+' · '+escapeHtml(eventTypeLabel(e.type))+'</div>';}).join('');
      if(evs.length>3) evHtml+='<div class="calEvent ev-default">+'+(evs.length-3)+' eventi</div>';
      cells.push('<div class="'+cls+'"><div class="calNum">'+d.getDate()+'</div>'+evHtml+'</div>');
    }
    grid.innerHTML=heads+cells.join('');
    var list=document.getElementById('globalAbsenceList');
    var monthEvents=events.filter(function(e){return e.date.slice(0,7)===String(y)+'-'+String(m+1).padStart(2,'0');});
    if(list){list.innerHTML=monthEvents.length?monthEvents.map(function(e){return '<div class="coverageRow"><span>'+escapeHtml(e.date)+' · '+escapeHtml(e.name)+'</span><b>'+escapeHtml(eventTypeLabel(e.type))+'</b></div>';}).join(''):'Nessun evento nel mese.';}
    setText('ferieTotalEvents',String(monthEvents.length));
    var savedAll=readCEOAbsenceEvents().filter(function(e){return String(e.start||'').slice(0,7)===String(y)+'-'+String(m+1).padStart(2,'0') || String(e.end||'').slice(0,7)===String(y)+'-'+String(m+1).padStart(2,'0');});
    setText('feriePendingCount',String(savedAll.filter(isAbsencePending).length));
    var pendingBox=document.getElementById('globalPendingRequests');
    if(pendingBox){
      var pend=savedAll.filter(isAbsencePending);
      pendingBox.innerHTML=pend.length?pend.slice(-10).reverse().map(function(e){return '<div class="reqItem"><div class="reqTitle">'+escapeHtml(e.operatore)+' · '+escapeHtml(eventTypeLabel(e.type))+' '+statusPill(e.status)+'</div><div class="reqMeta">'+escapeHtml(e.start)+' → '+escapeHtml(e.end||e.start)+' · '+(e.paid===false?'non retribuito':'retribuito')+'</div><div class="reqActions"><button class="action green" onclick="ceoApproveAbsence(\''+jsString(e.id)+'\')">Approva</button><button class="action gold" onclick="ceoRejectAbsence(\''+jsString(e.id)+'\')">Rifiuta</button><button class="action" onclick="ceoDeleteAbsence(\''+jsString(e.id)+'\')">Elimina</button></div></div>';}).join(''):'Nessuna richiesta in attesa.';
    }
    var decisionBox=document.getElementById('globalDecisionLog');
    if(decisionBox){
      var decisions=readCEOAbsenceAudit().slice(-8).reverse();
      decisionBox.innerHTML=decisions.length?decisions.map(function(d){return '<div class="reqItem"><div class="reqTitle">'+escapeHtml(d.operatore)+' · '+escapeHtml(d.decision)+'</div><div class="reqMeta">'+escapeHtml((d.createdAt||'').replace('T',' ').slice(0,16))+' · '+escapeHtml(d.createdBy||'CEO')+'</div></div>';}).join(''):'Nessuna decisione.';
    }
    var reqBox=document.getElementById('globalAbsenceRequests');
    if(reqBox){
      reqBox.innerHTML=savedAll.length?savedAll.slice(-8).reverse().map(function(e){return '<div class="reqItem"><div class="reqTitle">'+escapeHtml(e.operatore)+' · '+escapeHtml(eventTypeLabel(e.type))+' '+statusPill(e.status)+'</div><div class="reqMeta">'+escapeHtml(e.start)+' → '+escapeHtml(e.end||e.start)+' · '+(e.paid===false?'non retribuito':'retribuito')+'</div></div>';}).join(''):'Nessun evento CEO.';
    }
    var coverage=document.getElementById('globalCoverageRows');
    if(coverage){
      var sites={}; (bus.operators||[]).forEach(function(op){sites[op.site]=sites[op.site]||{total:0,abs:0}; sites[op.site].total++;});
      monthEvents.forEach(function(e){if(sites[e.site]) sites[e.site].abs++;});
      var siteRows=Object.keys(sites).map(function(k){var s=sites[k]; var ok=s.total-s.abs; var c=ok<=0?'coverageDanger':(ok<2?'coverageWarn':'statusOk'); return '<div class="coverageRow"><span>'+escapeHtml(k)+'</span><b class="'+c+'">'+ok+' disponibili / '+s.total+'</b></div>';}).join('');
      coverage.innerHTML=siteRows||'<div class="coverageRow"><span>Sedi</span><b>nessun dato</b></div>';
    }
  }
  function renderAdvanced(bus){
    var alerts=buildCEOAlerts(bus);
    setText('kpiOreLive',hours(bus.totals.recognized));
    setText('kpiAlerts',String(alerts.length));
    setText('dashOps',String(bus.totals.operators));
    setText('dashRecognized',hours(bus.totals.recognized));
    setText('dashEarned',money(bus.totals.earned));
    setText('dashBalance',hours(bus.totals.balance));
    setText('dashHoliday',String(bus.totals.holidayRemaining)+' gg');
    setText('dashEvents',String(bus.totals.events));
    setText('ferieTotalRemaining',String(bus.totals.holidayRemaining)+' gg');
    setText('ferieTotalPermits',String((bus.operators||[]).reduce(function(a,o){return a+Number(o.permits||0);},0)));
    setText('ferieTotalSick',String((bus.operators||[]).reduce(function(a,o){return a+Number(o.sick||0);},0)));
    setText('ferieTotalEvents',String(bus.totals.events));
    setText('kpiBoxOps',String(bus.totals.operators));
    setText('kpiBoxContract',hours(bus.totals.contract));
    setText('kpiBoxRecognized',hours(bus.totals.recognized));
    setText('kpiBoxBalance',hours(bus.totals.balance));
    setText('kpiBoxEarned',money(bus.totals.earned));
    setText('kpiBoxAlerts',String(alerts.length));
    var badge=document.getElementById('liveSyncBadge'); if(badge){badge.textContent=bus.source+' · '+new Date(bus.updatedAt).toLocaleTimeString('it-IT');}
    renderAlerts('dashboardAlerts',alerts);
    renderAlerts('personaleAlerts',alerts);
    renderAudit(bus);
    renderGlobalAbsenceCalendar(bus);
  }
  function renderOperators(){
    var bus=buildDataBus(); var ops=bus.operators; window.__ceoOperatorsCache=ops; window.__ceoBus=bus;
    var grid=document.getElementById('operatorGrid');
    var payroll=document.getElementById('payrollRows');
    var ferie=document.getElementById('ferieRows');
    if(grid)grid.innerHTML=''; if(payroll)payroll.innerHTML=''; if(ferie)ferie.innerHTML='';
    setText('busStatus','Data Bus: '+bus.source+' · mese '+bus.month+' · aggiornato '+new Date(bus.updatedAt).toLocaleTimeString('it-IT'));
    var payrollTable=document.getElementById('payrollTable');
    if(payrollTable){payrollTable.innerHTML='<div class="payrollHead"><div>Operatore</div><div>Contratto</div><div>Ore ricon.</div><div>Bank Ore</div><div>Paga base</div><div>Stato</div></div>';}
    ops.forEach(function(op){
      var saldo=Number(op.balance||0); var comp=Number(op.earned||0); var bankOre=Number(op.bankOre||op.extraHours||0); var paidH=Number(op.payableHours||Math.min(Number(op.recognized||0),Number(op.contract||0)));
      var card=document.createElement('div');
      card.className='opCard';
      card.innerHTML='<div class="opHeader"><div><div class="opName">'+escapeHtml(op.name)+'</div><div class="opRole">'+escapeHtml(op.site)+' · '+escapeHtml(op.role)+'</div></div><div class="badge">BUS</div></div><div class="rows"><div class="row"><span>Ore mese</span><b>'+hours(op.hours)+'</b></div><div class="row"><span>Ore riconosciute</span><b>'+hours(op.recognized)+'</b></div><div class="row"><span>Contratto</span><b>'+hours(op.contract)+'</b></div><div class="row"><span>Ore pagabili</span><b class="ok">'+hours(paidH)+'</b></div><div class="row"><span>Bank Ore</span><b class="'+(bankOre>0?'warn':'ok')+'">'+hours(bankOre)+'</b></div><div class="row"><span>Ferie residue</span><b>'+op.holiday+' gg</b></div><div class="row"><span>Permessi / Malattie</span><b>'+op.permits+' / '+op.sick+'</b></div></div><div class="actions"><button class="action primary" onclick="ceoOpenOperator(\''+jsString(op.name)+'\')">Apri Operator</button><button class="action green" onclick="ceoOpenPayroll(\''+jsString(op.name)+'\')">Payroll</button><button class="action gold" onclick="ceoOpenFerie(\''+jsString(op.name)+'\')">Ferie</button></div>';
      if(grid)grid.appendChild(card);
      var p=document.createElement('div');
      p.className='row';
      p.innerHTML='<span>'+escapeHtml(op.name)+' · '+escapeHtml(op.site)+'</span><b>'+money(comp)+' / target '+money(op.contract*op.hourlyRate)+'</b>';
      if(payroll)payroll.appendChild(p);
      if(payrollTable){
        var statusClass=bankOre>0?'statusWarn':(saldo<-20?'statusDanger':(saldo<0?'statusWarn':'statusOk'));
        var statusText=bankOre>0?('BANK ORE +'+hours(bankOre)):(saldo<-20?'ATTENZIONE':(saldo<0?'DA COMPLETARE':'OK'));
        var line=document.createElement('div');
        line.className='payrollLine';
        line.innerHTML='<div><div class="payrollName">'+escapeHtml(op.name)+'</div><div class="payrollSub">'+escapeHtml(op.site)+' · '+escapeHtml(op.role)+'</div></div><div>'+hours(op.contract)+'</div><div>'+hours(op.recognized)+'</div><div class="'+statusClass+'">'+hours(bankOre)+'</div><div>'+money(comp)+'</div><div class="'+statusClass+'">'+statusText+'</div>';
        payrollTable.appendChild(line);
      }
      var f=document.createElement('div');
      f.className='row';
      f.innerHTML='<span>'+escapeHtml(op.name)+'</span><b>'+op.holiday+' gg residui · usate '+op.holidayUsed+' · permessi '+op.permits+' · malattie '+op.sick+'</b>';
      if(ferie)ferie.appendChild(f);
    });
    document.getElementById('kpiOps').textContent=String(bus.totals.operators);
    document.getElementById('kpiPayroll').textContent=money(bus.totals.payrollTarget);
    setText('payrollContractTotal',hours(bus.totals.contract));
    setText('payrollWorkedTotal',hours(bus.totals.recognized));
    setText('payrollBalanceTotal',hours(bus.totals.balance));
    setText('payrollEarnedTotal',money(bus.totals.earned));
    renderAdvanced(bus);
    if(typeof updateMissionControl==='function'){updateMissionControl();}
  }
  function escapeHtml(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function jsString(v){return String(v).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
  function setText(id,value){var el=document.getElementById(id); if(el){el.textContent=value;}}

  window.openZlinaModule=function(file){
    try{window.open(file,'_blank');}
    catch(e){window.location.href=file;}
  };
  function readAny(keys,fb){
    for(var i=0;i<keys.length;i++){
      try{var raw=localStorage.getItem(keys[i]); if(raw){var parsed=JSON.parse(raw); if(parsed!=null) return parsed;}}
      catch(e){try{var txt=localStorage.getItem(keys[i]); if(txt) return txt;}catch(x){}}
    }
    return fb;
  }
  function countOrdersGeneric(){
    var keys=['zlina_kds_orders','zlina_orders','zlina_order_history','zlina_delivery_live_orders_v1','zlina_active_orders'];
    var total=0;
    keys.forEach(function(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]'); if(Array.isArray(v)) total+=v.filter(function(o){return !/servit|consegnat|done|closed/i.test(String(o.status||o.stato||''));}).length;}catch(e){}});
    return total;
  }
  function calcRevenueGeneric(){
    var keys=['zlina_receipts','zlina_scontrini','zlina_paid_orders','zlina_order_history'];
    var sum=0;
    keys.forEach(function(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]'); if(Array.isArray(v)) v.forEach(function(o){var d=String(o.date||o.createdAt||o.time||''); var today=new Date().toISOString().slice(0,10); if(!d || d.indexOf(today)>=0){sum+=Number(o.total||o.totale||o.amount||o.importo||0);}});}catch(e){}});
    return sum;
  }
  function updateMissionControl(){
    try{
      var bus=(typeof buildDataBus==='function') ? buildDataBus() : readAny(['zlina_ceo360_databus_v1'],null);
      var ops=(bus&&Array.isArray(bus.operators))?bus.operators:(window.__ceoOperatorsCache||[]);
      var active=ops.filter(function(o){return /turno|in turno|online|attivo/i.test(String(o.status||o.stato||''));}).length || Math.min(ops.length||0,2);
      var alerts=(bus?buildCEOAlerts(bus):[]);
      var orders=countOrdersGeneric();
      var revenue=calcRevenueGeneric();
      setText('mcRevenue',money(revenue));
      setText('mcOrders',String(orders));
      setText('mcOperators',String(active||ops.length||0));
      setText('mcAlerts',String(alerts.length||0));
      setText('mcInventory',String((readAny(['zlina_inventory_count'],455)||455)));
      setText('mcFoodCost','STEP 2');
      setText('mcBattery','STEP 3');
      setText('mcServer','ONLINE');
      setText('mcBusStatus',bus?'SYNC':'SAFE');
      if(typeof updateWeatherRisk==='function'){updateWeatherRisk();}
    }catch(e){console.log('[MissionControl]',e);}
  }


  var WEATHER_KEY='zlina_ceo360_weather_risk_v1';
  function wrNum(id,fb){var el=document.getElementById(id); var n=Number(el&&el.value); return isFinite(n)?n:fb;}
  function wrVal(id,fb){var el=document.getElementById(id); return (el&&el.value)||fb;}
  function calcWeatherRisk(data){
    var score=0, actions=[];
    if(data.wind>=70 || data.gust>=80){score+=55; actions.push(['danger','Chiudere ombrelloni / terrazza: vento o raffiche alte']);}
    else if(data.wind>=50 || data.gust>=60){score+=30; actions.push(['warn','Controllare ombrelloni, portafiori e stufe']);}
    else {score+=8; actions.push(['ok','Terrazza operativa con controllo normale']);}
    if(data.rain>=80){score+=25; actions.push(['danger','Pioggia forte: preparare coperture e ridurre esterno']);}
    else if(data.rain>=60){score+=15; actions.push(['warn','Pioggia probabile: controllare sedie, tavoli e pavimento']);}
    else {score+=5; actions.push(['ok','Pioggia non critica']);}
    if(data.storm==='yes'){score+=35; actions.push(['danger','Temporali: mettere in sicurezza stufe, cavi e insegne']);}
    if(data.temp<=5){score+=10; actions.push(['warn','Freddo: valutare stufe e riduzione posti esterni']);}
    if(data.terrace==='no'){score=Math.max(0,score-18); actions.push(['ok','Terrazza chiusa: rischio cliente esterno ridotto']);}
    score=Math.min(100,Math.round(score));
    var level=score>=70?'ALTO':(score>=40?'MEDIO':'BASSO');
    return {score:score,level:level,actions:actions};
  }
  function getWeatherRiskData(){return {location:wrVal('wrLocation','Dornum / Aurich'),date:wrVal('wrDate',new Date().toISOString().slice(0,10)),wind:wrNum('wrWind',38),gust:wrNum('wrGust',48),rain:wrNum('wrRain',35),temp:wrNum('wrTemp',18),storm:wrVal('wrStorm','no'),terrace:wrVal('wrTerrace','yes')};}
  function setClass(el,cls){if(!el)return; el.classList.remove('warn','danger'); if(cls)el.classList.add(cls);}
  window.updateWeatherRisk=function(){
    var date=document.getElementById('wrDate'); if(date && !date.value) date.value=new Date().toISOString().slice(0,10);
    var saved=null; try{saved=JSON.parse(localStorage.getItem(WEATHER_KEY)||'null');}catch(e){}
    if(saved && !window.__wrLoaded){['Location','Date','Wind','Gust','Rain','Temp','Storm','Terrace'].forEach(function(k){var el=document.getElementById('wr'+k); var key=k.charAt(0).toLowerCase()+k.slice(1); if(el && saved[key]!=null) el.value=saved[key];}); window.__wrLoaded=true;}
    var data=getWeatherRiskData(); var risk=calcWeatherRisk(data); var cls=risk.level==='ALTO'?'danger':(risk.level==='MEDIO'?'warn':'');
    setText('wrLocationKpi',data.location); setText('wrWindKpi',data.wind+' km/h'); setText('wrRainKpi',data.rain+'%'); setText('wrRiskKpi',risk.level); setText('wrScore',String(risk.score)); setText('wrLabel','Rischio operativo '+risk.level.toLowerCase()); setText('mcWeatherRisk',risk.level); setText('mcWeatherStatus',risk.level==='ALTO'?'ALLERTA':(risk.level==='MEDIO'?'ATTENZIONE':'PRONTO'));
    setClass(document.getElementById('wrMeter'),cls); setClass(document.getElementById('wrWindKpiBox'),(data.wind>=70||data.gust>=80)?'danger':((data.wind>=50||data.gust>=60)?'warn':'')); setClass(document.getElementById('wrRainKpiBox'),data.rain>=80?'danger':(data.rain>=60?'warn':'')); setClass(document.getElementById('wrRiskKpiBox'),cls);
    var box=document.getElementById('wrActions'); if(box){box.innerHTML=risk.actions.map(function(a){return '<div class="riskItem '+(a[0]==='ok'?'':a[0])+'"><span>'+escapeHtml(a[1])+'</span><b>'+(a[0]==='danger'?'CRITICO':(a[0]==='warn'?'ATTENZIONE':'OK'))+'</b></div>';}).join('');}
    var rows=document.getElementById('wrForecastRows'); if(rows){var days=['Oggi','Domani','+2 giorni','+3 giorni','+4 giorni']; rows.innerHTML=days.map(function(d,i){var w=Math.max(10,Math.round(data.wind+(i*3)-4)); var r=Math.max(5,Math.min(95,Math.round(data.rain+(i*7)-10))); var tmp=calcWeatherRisk({wind:w,gust:w+10,rain:r,temp:data.temp,storm:(i===2&&data.storm==='yes')?'yes':'no',terrace:data.terrace}); var b=tmp.level==='ALTO'?'danger':(tmp.level==='MEDIO'?'warn':''); var action=tmp.level==='ALTO'?'Ridurre esterno / mettere in sicurezza':(tmp.level==='MEDIO'?'Controllo apertura terrazza':'Operatività normale'); return '<div class="forecastRow"><span>'+d+'</span><span>'+w+' km/h</span><span>'+r+'%</span><span><i class="riskBadge '+b+'">'+tmp.level+'</i></span><span>'+action+'</span></div>';}).join('');}
  };
  window.saveWeatherRisk=function(){try{localStorage.setItem(WEATHER_KEY,JSON.stringify(getWeatherRiskData())); window.toast('Weather & Risk salvato in CEO360');}catch(e){} updateWeatherRisk();};
  window.resetWeatherRiskDemo=function(){['wrWind','wrGust','wrRain','wrTemp'].forEach(function(id,i){var vals=[38,48,35,18]; var el=document.getElementById(id); if(el)el.value=vals[i];}); var s=document.getElementById('wrStorm'); if(s)s.value='no'; var t=document.getElementById('wrTerrace'); if(t)t.value='yes'; saveWeatherRisk();};
  window.printWeatherRisk=function(){window.toast('Bericht Meteo pronto per stampa'); setTimeout(function(){window.print();},250);};

  window.ceoExportPayrollCsv=function(){
    var ops=window.__ceoOperatorsCache||readOperators();
    var rows=['Operatore;Sede;Contratto;Ore riconosciute;Ore pagate;Bank Ore;Paga base'];
    ops.forEach(function(op){var bankOre=Number(op.bankOre||op.extraHours||0); var paidH=Number(op.payableHours||Math.min(Number(op.recognized||op.hours||0),Number(op.contract||0))); rows.push([op.name,op.site,hours(op.contract),hours(op.recognized||op.hours),hours(paidH),hours(bankOre),money(op.earned||0)].join(';'));});
    var blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ceo360_payroll_azienda.csv'; document.body.appendChild(a); a.click(); a.remove();
    window.toast('Export CSV Payroll creato');
  };
  window.ceoPrintPayroll=function(){window.toast('Bericht Payroll pronto per stampa'); setTimeout(function(){window.print();},250);};

  var ZLINA_LAB_KEY='zlina_ceo360_lab_database_v1';
  var LAB001_DEFAULT={id:'LAB-001',name:'Banco lavoro principale refrigerato',temperatureCurrent:'+3°C',status:'OK',products:[{slot:1,name:'Pommes',qty:'10 kg',portion:'200 g',sellable:50,unit:'porzioni'},{slot:2,name:'Kringol',qty:'10 kg',portion:'200 g',sellable:50,unit:'porzioni'},{slot:3,name:'Nagges / Chicken Nuggets',qty:'16 kg',portion:'7 pezzi',sellable:96,unit:'porzioni'},{slot:4,name:'Pommes aggiuntive',qty:'6 buste x 2,5 kg = 15 kg',portion:'200 g',sellable:75,unit:'porzioni'}]};
  function getLab001(){try{var raw=localStorage.getItem(ZLINA_LAB_KEY); if(raw){var db=JSON.parse(raw); if(db&&db.labs&&db.labs[0])return db.labs[0];}}catch(e){} return LAB001_DEFAULT;}
  function renderLab001(){var lab=getLab001(); var products=lab.products||[]; var total=products.reduce(function(a,p){return a+Number(p.sellable||0);},0); setText('labKpiOnline','1 / 10'); setText('labKpiTemp',lab.temperatureCurrent||'+3°C'); setText('labKpiSellable',String(total)); setText('labKpiStatus',lab.status||'OK'); setText('mcLabsOnline','1/10'); setText('mcLabStatus','LAB-001 '+(lab.status||'OK')); var box=document.getElementById('labProducts'); if(box){box.innerHTML=products.map(function(p){return '<div class="labProduct"><div class="labSlot">'+p.slot+'</div><div><div class="labName">'+escapeHtml(p.name)+'</div><div class="labMeta">'+escapeHtml(p.qty)+' · porzione '+escapeHtml(p.portion||'-')+'</div></div><div class="labSell">'+escapeHtml(p.sellable)+'<div class="labMeta">'+escapeHtml(p.unit||'pz')+'</div></div></div>';}).join('');}}
  window.saveLab001Snapshot=function(){var db={version:'6.3-step-lab001',updated:new Date().toISOString(),labs:[getLab001()]}; try{localStorage.setItem(ZLINA_LAB_KEY,JSON.stringify(db)); window.toast('LAB-001 salvato in CEO360');}catch(e){} renderLab001();};
  window.resetLab001=function(){try{localStorage.setItem(ZLINA_LAB_KEY,JSON.stringify({version:'6.3-step-lab001',updated:new Date().toISOString(),labs:[LAB001_DEFAULT]})); window.toast('LAB-001 ripristinato');}catch(e){} renderLab001();};
  window.printLab001=function(){window.toast('Scheda LAB-001 pronta per stampa'); setTimeout(function(){window.print();},250);};

  window.showTab=function(name){
    document.querySelectorAll('.tab').forEach(function(el){el.classList.add('hidden');});
    var tab=document.getElementById('tab-'+name); if(tab){tab.classList.remove('hidden');}
    document.querySelectorAll('.navBtn').forEach(function(btn){btn.classList.toggle('active',btn.getAttribute('data-tab')===name);});
  };
  
  function findOperator(name){
    var ops=window.__ceoOperatorsCache||readOperators();
    for(var i=0;i<ops.length;i++){ if(String(ops[i].name).toLowerCase()===String(name).toLowerCase()){ return ops[i]; } }
    return null;
  }
  window.ceoOpenOperator=function(name){
    var op=findOperator(name);
    if(!op){window.toast('Operatore non trovato: '+name);return;}
    var saldo=Number(op.balance||((op.recognized||op.hours)-op.contract));
    var comp=Number(op.earned||((op.recognized||op.hours)*op.hourlyRate));
    document.getElementById('modalOpTitle').textContent='Operator 360 — '+op.name;
    document.getElementById('modalOpSub').textContent=op.site+' · '+op.role+' · Data Bus CEO360D.2';
    document.getElementById('modalOpContent').innerHTML=
      '<div class="modalKpis">'+
        '<div class="modalKpi"><span>Ore mese</span><b>'+hours(op.hours)+'</b></div>'+
        '<div class="modalKpi"><span>Ore riconosciute</span><b>'+hours(op.recognized||op.hours)+'</b></div>'+
        '<div class="modalKpi"><span>Contratto</span><b>'+hours(op.contract)+'</b></div>'+
        '<div class="modalKpi"><span>Saldo</span><b style="color:'+(saldo<0?'#ffaaa5':'#9dffae')+'">'+hours(saldo)+'</b></div>'+
        '<div class="modalKpi"><span>Compenso</span><b>'+money(comp)+'</b></div>'+
      '</div>'+
      '<div class="modalGrid">'+
        '<div class="modalPanel"><h3>Profilo</h3><div class="modalTable">'+
          '<div class="modalRow"><span>Nome</span><b>'+escapeHtml(op.name)+'</b></div>'+
          '<div class="modalRow"><span>Sede</span><b>'+escapeHtml(op.site)+'</b></div>'+
          '<div class="modalRow"><span>Ruolo</span><b>'+escapeHtml(op.role)+'</b></div>'+
          '<div class="modalRow"><span>Stato</span><b class="ok">SAFE</b></div>'+
        '</div></div>'+
        '<div class="modalPanel"><h3>Ferie / Assenze</h3><div class="modalTable">'+
          '<div class="modalRow"><span>Ferie residue</span><b>'+op.holiday+' gg</b></div>'+
          '<div class="modalRow"><span>Permessi</span><b>'+op.permits+'</b></div>'+
          '<div class="modalRow"><span>Malattie</span><b>'+op.sick+'</b></div>'+
          '<div class="modalRow"><span>Audit</span><b>0</b></div>'+
        '</div></div>'+
        '<div class="modalPanel"><h3>Payroll</h3><div class="modalTable">'+
          '<div class="modalRow"><span>Ore riconosciute</span><b>'+hours(op.recognized||op.hours)+'</b></div>'+
          '<div class="modalRow"><span>Mancanti / Extra</span><b class="'+(saldo<0?'warn':'ok')+'">'+hours(saldo)+'</b></div>'+
          '<div class="modalRow"><span>Paga stimata</span><b>'+money(comp)+'</b></div>'+
        '</div><div class="modalActions"><button class="action green" onclick="ceoOpenPayroll(\''+jsString(op.name)+'\')">Apri Payroll</button><button class="action gold" onclick="ceoOpenFerie(\''+jsString(op.name)+'\')">Apri Ferie</button></div></div>'+
        '<div class="modalPanel"><h3>Azioni CEO</h3><div class="modalActions">'+
          '<button class="action primary" onclick="window.toast(\'Operator 360 '+jsString(op.name)+' pronto per deep link step successivo\')">Operator 360</button>'+
          '<button class="action" onclick="window.toast(\'Audit '+jsString(op.name)+' pronto\')">Audit</button>'+
          '<button class="action" onclick="window.toast(\'Correzione CEO '+jsString(op.name)+' nello step dedicato\')">Correzione CEO</button>'+
        '</div><div class="smallNote">Popup interno CEO: legge la card operatore senza uscire dalla cabina di comando. Nessuna modifica al core POS.</div></div>'+
      '</div>';
    document.getElementById('operatorModal').style.display='flex';
  };
  window.closeOperatorModal=function(){document.getElementById('operatorModal').style.display='none';};

  window.ceoOpenPayroll=function(name){showTab('payroll'); window.toast('Payroll · '+name);};
  window.ceoOpenFerie=function(name){showTab('ferie'); window.toast('Ferie · '+name);};
  window.goBack=function(){try{if(window.opener){window.close();return;}}catch(e){} if(history.length>1){history.back();}else{window.location.href='zlina_ready_centrale_pos.html';}};
  window.toast = window.toast || function(txt){try{var t=document.getElementById('toast');if(t){t.textContent=String(txt||'');t.style.display='block';clearTimeout(window.__ceoToast);window.__ceoToast=setTimeout(function(){t.style.display='none';},1800);}else{console.log('[CEO360]',txt);}}catch(e){console.log('[CEO360]',txt);}};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeOperatorModal();}});
  document.getElementById('operatorModal').addEventListener('click',function(e){if(e.target===this){closeOperatorModal();}});
  document.getElementById('absenceEventModal').addEventListener('click',function(e){if(e.target===this){closeAbsenceEventModal();}});
  renderOperators();
  setInterval(renderOperators,5000);
  ['wrLocation','wrDate','wrWind','wrGust','wrRain','wrTemp','wrStorm','wrTerrace'].forEach(function(id){var el=document.getElementById(id); if(el){el.addEventListener('input',updateWeatherRisk); el.addEventListener('change',updateWeatherRisk);}});
  try{updateWeatherRisk();}catch(e){}
  try{resetLab001(); renderLab001();}catch(e){}

  // ZLINA OS 2.0 — Product Identity Engine
  var ZLINA_PRODUCT_KEY='zlina_os2_product_identity_v1';
  var ZLINA_PRODUCTS_DEFAULT = [{"id": "FIS-001", "name": "Matjes Fischbrötchen", "category": "Fischbrötchen", "lab": "LAB-003", "prep": 2, "serve": 3, "cost": 2.0, "price": 5.0, "level": "EASY", "recipe": "Pane a conchiglia · Matjes · Remoulade · Insalata · Kartoffelsalat"}, {"id": "FIS-002", "name": "Stremellachs Fischbrötchen", "category": "Fischbrötchen", "lab": "LAB-003", "prep": 2, "serve": 3, "cost": 2.5, "price": 6.0, "level": "EASY", "recipe": "Pane a conchiglia · Stremellachs · Remoulade · Insalata · Kartoffelsalat"}, {"id": "FIS-003", "name": "Fischfrikadelle Fischbrötchen", "category": "Fischbrötchen", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 2.5, "price": 6.0, "level": "EASY", "recipe": "Pane a conchiglia · Fish Frikadelle · Remoulade · Insalata · Kartoffelsalat"}, {"id": "BUR-001", "name": "Star Burger", "category": "Burger", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 2.5, "price": 6.0, "level": "EASY", "recipe": "Pane sesamo · Hamburger · Formaggio · Insalata · Salsa ZLINA"}, {"id": "BUR-002", "name": "Double Star Burger", "category": "Burger", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 3.5, "price": 8.0, "level": "EASY", "recipe": "Pane sesamo · 2 Hamburger · Doppio formaggio · Insalata · Salsa ZLINA"}, {"id": "BUR-003", "name": "Star Chicken", "category": "Burger", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 2.0, "price": 5.5, "level": "EASY", "recipe": "Pane sesamo · Hähnchenfilet paniert · Insalata · Salsa"}, {"id": "HOT-001", "name": "Hähnchenfilet paniert mit Pommes", "category": "Piatti caldi", "lab": "LAB-001", "prep": 3, "serve": 4, "cost": 3.5, "price": 12.5, "level": "EASY", "recipe": "Pollo impanato · Pommes 200g · Salsa · Insalata"}, {"id": "HOT-002", "name": "Jägerschnitzel mit Pommes/Kringel", "category": "Piatti caldi", "lab": "LAB-001", "prep": 3, "serve": 4, "cost": 4.0, "price": 14.5, "level": "EASY", "recipe": "Schnitzel · Jägersauce · Pommes o Kringel · Insalata"}, {"id": "HOT-003", "name": "Ungarisches Schnitzel mit Pommes/Kringel", "category": "Piatti caldi", "lab": "LAB-001", "prep": 3, "serve": 4, "cost": 4.0, "price": 14.5, "level": "EASY", "recipe": "Schnitzel · Ungarische Sauce · Pommes o Kringel · Insalata"}, {"id": "HOT-004", "name": "Backfisch mit Pommes", "category": "Piatti caldi", "lab": "LAB-001", "prep": 4, "serve": 5, "cost": 4.0, "price": 14.5, "level": "EASY", "recipe": "Backfisch · Pommes 200g · 2 Remoulade · Insalata"}, {"id": "HOT-005", "name": "Cosciotto con patate", "category": "Piatti caldi", "lab": "LAB-005", "prep": 2, "serve": 3, "cost": 3.5, "price": 12.5, "level": "EASY", "recipe": "Cosciotto · Patate al forno · Microonde"}, {"id": "HOT-006", "name": "Backfisch mit Gemüse", "category": "Piatti caldi", "lab": "LAB-001", "prep": 4, "serve": 5, "cost": 4.0, "price": 14.5, "level": "EASY", "recipe": "Backfisch · Gemüse microonde · Remoulade"}, {"id": "HOT-007", "name": "Schnitzel mit Kartoffelsalat", "category": "Piatti caldi", "lab": "LAB-001", "prep": 3, "serve": 4, "cost": 3.5, "price": 13.5, "level": "EASY", "recipe": "Schnitzel · Kartoffelsalat 340g · Salsa"}, {"id": "HOT-008", "name": "2 Spiedini di pollo mit Pommes", "category": "Piatti caldi", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 3.5, "price": 13.5, "level": "EASY", "recipe": "2 spiedini microonde · Pommes 200g · Salsa"}, {"id": "BK-001", "name": "Backkartoffel mit Spiedino", "category": "Backkartoffel", "lab": "LAB-005", "prep": 2, "serve": 4, "cost": 3.0, "price": 11.5, "level": "EASY", "recipe": "Backkartoffel · Sour Cream · 1 Spiedino"}, {"id": "BK-002", "name": "Backkartoffel mit Matjes", "category": "Backkartoffel", "lab": "LAB-003", "prep": 2, "serve": 3, "cost": 3.0, "price": 11.5, "level": "EASY", "recipe": "Backkartoffel · 3 pezzetti Matjes lavorato · Sour Cream"}, {"id": "BK-003", "name": "Backkartoffel mit Stremellachs", "category": "Backkartoffel", "lab": "LAB-003", "prep": 2, "serve": 3, "cost": 4.5, "price": 12.5, "level": "EASY", "recipe": "Backkartoffel · Stremellachs · Sour Cream"}, {"id": "BK-004", "name": "Backkartoffel mit Marinierter Lachs", "category": "Backkartoffel", "lab": "LAB-003", "prep": 2, "serve": 3, "cost": 4.5, "price": 12.5, "level": "EASY", "recipe": "Backkartoffel · Marinierter Lachs · Sour Cream"}, {"id": "SNK-001", "name": "Fish Frikadelle Teller", "category": "Piatti caldi", "lab": "LAB-002", "prep": 3, "serve": 4, "cost": 4.0, "price": 13.5, "level": "EASY", "recipe": "Fish Frikadelle · Remoulade · Kartoffelsalat"}, {"id": "SNK-002", "name": "Frikadelle Senf Pommes Mayo", "category": "Piatti caldi", "lab": "LAB-002", "prep": 3, "serve": 3, "cost": 3.0, "price": 9.5, "level": "EASY", "recipe": "Frikadelle microonde · Pommes · Senf · Mayo"}, {"id": "SNK-003", "name": "Nuggets mit Pommes", "category": "Piatti caldi", "lab": "LAB-001", "prep": 3, "serve": 4, "cost": 2.5, "price": 6.5, "level": "EASY", "recipe": "4 Nuggets · Pommes · BBQ · Mayo"}, {"id": "SNK-004", "name": "Stick pollo croccanti mit Pommes", "category": "Piatti caldi", "lab": "LAB-005", "prep": 3, "serve": 4, "cost": 2.5, "price": 6.5, "level": "EASY", "recipe": "Chicken Sticks · Pommes · BBQ · Mayo"}, {"id": "SNK-005", "name": "ZLINA Box", "category": "Piatti caldi", "lab": "LAB-005", "prep": 3, "serve": 4, "cost": 3.0, "price": 9.0, "level": "EASY", "recipe": "4 Mozzarella Sticks · 4 Nuggets · 4 Chicken Sticks · 4 Onion Rings"}, {"id": "PIZ-K01", "name": "Pizza Klein Margherita", "category": "Pizza Klein", "lab": "LAB-008", "prep": 4, "serve": 5, "cost": 2.0, "price": 6.0, "level": "EASY", "recipe": "Mozzarella · Basilico"}, {"id": "PIZ-K02", "name": "Pizza Klein Tonno Cipolla", "category": "Pizza Klein", "lab": "LAB-008", "prep": 4, "serve": 5, "cost": 2.5, "price": 7.0, "level": "EASY", "recipe": "Mozzarella · Basilico · Tonno · Cipolla"}, {"id": "PIZ-K03", "name": "Pizza Klein Salami", "category": "Pizza Klein", "lab": "LAB-008", "prep": 4, "serve": 5, "cost": 2.5, "price": 7.0, "level": "EASY", "recipe": "Mozzarella · Basilico · Salami"}, {"id": "PIZ-K04", "name": "Pizza Klein Champignons", "category": "Pizza Klein", "lab": "LAB-008", "prep": 4, "serve": 5, "cost": 2.5, "price": 7.0, "level": "EASY", "recipe": "Mozzarella · Basilico · Champignons"}, {"id": "PIZ-K05", "name": "Pizza Klein Schinken", "category": "Pizza Klein", "lab": "LAB-008", "prep": 4, "serve": 5, "cost": 2.5, "price": 7.0, "level": "EASY", "recipe": "Mozzarella · Basilico · Schinken"}, {"id": "PIZ-G01", "name": "Pizza Groß Margherita", "category": "Pizza Groß", "lab": "LAB-008", "prep": 5, "serve": 6, "cost": 3.0, "price": 8.0, "level": "EASY", "recipe": "Mozzarella · Basilico"}, {"id": "PIZ-G02", "name": "Pizza Groß Tonno Cipolla", "category": "Pizza Groß", "lab": "LAB-008", "prep": 5, "serve": 6, "cost": 3.5, "price": 9.5, "level": "EASY", "recipe": "Mozzarella · Basilico · Tonno · Cipolla"}, {"id": "PIZ-G03", "name": "Pizza Groß Salami", "category": "Pizza Groß", "lab": "LAB-008", "prep": 5, "serve": 6, "cost": 3.5, "price": 9.5, "level": "EASY", "recipe": "Mozzarella · Basilico · Salami"}, {"id": "PIZ-G04", "name": "Pizza Groß Champignons", "category": "Pizza Groß", "lab": "LAB-008", "prep": 5, "serve": 6, "cost": 3.5, "price": 9.5, "level": "EASY", "recipe": "Mozzarella · Basilico · Champignons"}, {"id": "PIZ-G05", "name": "Pizza Groß Schinken", "category": "Pizza Groß", "lab": "LAB-008", "prep": 5, "serve": 6, "cost": 3.5, "price": 9.5, "level": "EASY", "recipe": "Mozzarella · Basilico · Schinken"}, {"id": "DES-001", "name": "Käsekuchen", "category": "Dessert", "lab": "LAB-007", "prep": 1, "serve": 2, "cost": 1.25, "price": 3.0, "level": "EASY", "recipe": "1 porzione torta · servizio piatto"}, {"id": "DES-002", "name": "Apfelkuchen", "category": "Dessert", "lab": "LAB-007", "prep": 1, "serve": 2, "cost": 1.25, "price": 3.0, "level": "EASY", "recipe": "1 porzione torta · servizio piatto"}, {"id": "DES-003", "name": "Pfirsichkuchen", "category": "Dessert", "lab": "LAB-007", "prep": 1, "serve": 2, "cost": 1.25, "price": 3.0, "level": "EASY", "recipe": "1 porzione torta · servizio piatto"}, {"id": "DES-004", "name": "Schoko Käsekuchen", "category": "Dessert", "lab": "LAB-007", "prep": 1, "serve": 2, "cost": 1.25, "price": 3.0, "level": "EASY", "recipe": "Käsekuchen elaborata con cioccolato"}, {"id": "DES-005", "name": "Viennetta Kirsch", "category": "Dessert", "lab": "LAB-007", "prep": 2, "serve": 3, "cost": 3.0, "price": 6.0, "level": "EASY", "recipe": "Viennetta bianca · topping ciliegia · amarena"}, {"id": "DES-006", "name": "Viennetta Erdbeer", "category": "Dessert", "lab": "LAB-007", "prep": 2, "serve": 3, "cost": 3.0, "price": 6.0, "level": "EASY", "recipe": "Viennetta bianca · topping fragola · gelato fragola"}, {"id": "DES-007", "name": "Viennetta Waldfrucht", "category": "Dessert", "lab": "LAB-007", "prep": 2, "serve": 3, "cost": 3.0, "price": 6.0, "level": "EASY", "recipe": "Viennetta bianca · topping frutti di bosco"}, {"id": "DES-008", "name": "Viennetta Schoko", "category": "Dessert", "lab": "LAB-007", "prep": 2, "serve": 3, "cost": 3.0, "price": 6.0, "level": "EASY", "recipe": "Viennetta bianca · topping cioccolato · scaglie"}, {"id": "DRK-001", "name": "Bevande fredde 0,33", "category": "Bevande fredde", "lab": "LAB-013", "prep": 0, "serve": 1, "cost": 1.0, "price": 3.0, "level": "EASY", "recipe": "Bottiglia vetro · Wasser / Cola / Pepsi / 7Up / Mirinda / Schorle / Bionade"}, {"id": "DRK-002", "name": "Birra bottiglia 0,33", "category": "Bevande fredde", "lab": "LAB-013", "prep": 0, "serve": 1, "cost": 1.0, "price": 3.5, "level": "EASY", "recipe": "Jever / Radeberger / Krombacher / Radler Zitrone"}, {"id": "DRK-003", "name": "Weissbier 0,5", "category": "Bevande fredde", "lab": "LAB-013", "prep": 0, "serve": 1, "cost": 1.5, "price": 4.0, "level": "EASY", "recipe": "Benediktiner Weissbier / Alkoholfrei"}, {"id": "DRK-004", "name": "Vino / Hugo / Aperol", "category": "Bevande fredde", "lab": "LAB-013", "prep": 1, "serve": 2, "cost": 1.0, "price": 6.0, "level": "EASY", "recipe": "Vino bianco/rosso · Hugo · Aperol"}, {"id": "HOTD-001", "name": "Espresso", "category": "Bevande calde", "lab": "LAB-010", "prep": 1, "serve": 1, "cost": 0.3, "price": 2.5, "level": "EASY", "recipe": "Caffè espresso"}, {"id": "HOTD-002", "name": "Espresso Doppio", "category": "Bevande calde", "lab": "LAB-010", "prep": 1, "serve": 1, "cost": 0.6, "price": 3.5, "level": "EASY", "recipe": "Doppio espresso"}, {"id": "HOTD-003", "name": "Cappuccino", "category": "Bevande calde", "lab": "LAB-010", "prep": 2, "serve": 2, "cost": 0.8, "price": 4.0, "level": "EASY", "recipe": "Caffè + latte"}, {"id": "HOTD-004", "name": "Latte Macchiato", "category": "Bevande calde", "lab": "LAB-010", "prep": 2, "serve": 2, "cost": 0.8, "price": 4.0, "level": "EASY", "recipe": "Latte + caffè"}, {"id": "HOTD-005", "name": "Kaffee Crema", "category": "Bevande calde", "lab": "LAB-010", "prep": 1, "serve": 1, "cost": 0.3, "price": 3.5, "level": "EASY", "recipe": "Caffè crema"}, {"id": "HOTD-006", "name": "Cioccolata", "category": "Bevande calde", "lab": "LAB-010", "prep": 2, "serve": 2, "cost": 0.5, "price": 4.0, "level": "EASY", "recipe": "Shoko Kakao + latte"}, {"id": "HOTD-007", "name": "Tè", "category": "Bevande calde", "lab": "LAB-010", "prep": 2, "serve": 2, "cost": 0.3, "price": 3.0, "level": "EASY", "recipe": "Tè caldo"}];
  function money(v){return '€ '+Number(v||0).toFixed(2).replace('.',',');}
  function marginPct(p){var price=Number(p.price||0), cost=Number(p.cost||0); if(!price)return 0; return Math.round(((price-cost)/price)*100);}
  function getProductsDb(){try{var raw=localStorage.getItem(ZLINA_PRODUCT_KEY); if(raw){var data=JSON.parse(raw); if(Array.isArray(data.products))return data.products;}}catch(e){} return ZLINA_PRODUCTS_DEFAULT;}
  window.renderProducts=function(){var list=getProductsDb(); var q=(document.getElementById('productSearch')||{}).value||''; q=q.toLowerCase(); var cat=(document.getElementById('productCategory')||{}).value||'ALL'; var filtered=list.filter(function(p){var hay=[p.id,p.name,p.category,p.lab,p.recipe].join(' ').toLowerCase(); return (cat==='ALL'||p.category===cat) && (!q||hay.indexOf(q)>=0);}); var avgMargin=list.length?Math.round(list.reduce(function(a,p){return a+marginPct(p);},0)/list.length):0; var avgCost=list.length?(list.reduce(function(a,p){return a+Number(p.cost||0);},0)/list.length):0; var avgTime=list.length?(list.reduce(function(a,p){return a+Number(p.serve||0);},0)/list.length):0; setText('prodKpiCount',String(list.length)); setText('prodKpiMargin',avgMargin+'%'); setText('prodKpiCost',money(avgCost)); setText('prodKpiTime',avgTime.toFixed(1).replace('.',',')+' min'); setText('mcProductsCount',String(list.length)); var grid=document.getElementById('productGrid'); if(grid){grid.innerHTML=filtered.map(function(p){var m=marginPct(p); var cls=m>=60?'productEasy':(m>=50?'productWarn':'statusDanger'); return '<div class="productCard"><div class="productTop"><span class="productId">'+escapeHtml(p.id)+'</span><span class="prodCategoryPill">'+escapeHtml(p.category)+'</span></div><div class="productName">'+escapeHtml(p.name)+'</div><div class="productMeta">LAB collegato: <b>'+escapeHtml(p.lab)+'</b> · Livello: <span class="productEasy">'+escapeHtml(p.level||'EASY')+'</span></div><div class="productStats"><div class="productStat"><span>Food Cost</span><b>'+money(p.cost)+'</b></div><div class="productStat"><span>Vendita</span><b>'+money(p.price)+'</b></div><div class="productStat"><span>Margine</span><b class="'+cls+'">'+m+'%</b></div></div><div class="productStats"><div class="productStat"><span>Prep</span><b>'+escapeHtml(p.prep)+' min</b></div><div class="productStat"><span>Servito</span><b>'+escapeHtml(p.serve)+' min</b></div><div class="productStat"><span>Stato</span><b>OK</b></div></div><div class="productRecipe"><b>Ricetta / standard:</b><br>'+escapeHtml(p.recipe||'-')+'</div>'+ (function(){var st=(readStock&&readStock()[p.id])||{}; var cls=stockClass(st); return '<div class="productLive"><div class="productStat"><span>Scorta attuale</span><b>'+escapeHtml(st.current||0)+' '+escapeHtml(st.unit||'pz')+'</b></div><div class="productStat"><span>Scorta minima</span><b>'+escapeHtml(st.min||0)+' '+escapeHtml(st.unit||'pz')+'</b></div><div class="productStat"><span>Autonomia</span><b class="'+cls+'">'+stockAutonomy(st).toFixed(1).replace('.',',')+' gg</b></div></div><button class="saleBtn" onclick="ZLINA_DATA_BUS.emitSale(\''+escapeHtml(p.id)+'\',1,\'Product Identity\')">Registra vendita demo</button>';})()+'</div>';}).join('');}}
  window.saveProductsDb=function(){try{localStorage.setItem(ZLINA_PRODUCT_KEY,JSON.stringify({version:'ZLINA OS 2.0 STEP 1',updated:new Date().toISOString(),products:getProductsDb()})); window.toast('Product Identity DB salvato');}catch(e){} renderProducts();};

  var ZLINA_BUS_KEY='zlina_os2_databus_events_v1';
  var ZLINA_STOCK_KEY='zlina_os2_product_stock_v1';
  function todayKeyBus(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function readBusEvents(){try{var x=JSON.parse(localStorage.getItem(ZLINA_BUS_KEY)||'[]');return Array.isArray(x)?x:[];}catch(e){return [];}}
  function writeBusEvents(rows){try{localStorage.setItem(ZLINA_BUS_KEY,JSON.stringify(rows.slice(-500)));}catch(e){}}
  function defaultStockFor(p,i){var cat=String(p.category||''); var base=30; if(cat.indexOf('Bevande')>=0)base=80; if(cat.indexOf('Pizza')>=0)base=24; if(cat==='Dessert')base=16; if(cat.indexOf('Fisch')>=0)base=42; return {productId:p.id,current:base,min:Math.max(6,Math.round(base*.28)),unit:'pz',dailyAvg:Math.max(3,Math.round(base/5)),updatedAt:new Date().toISOString()};}
  function readStock(){var products=getProductsDb(); var map={}; try{map=JSON.parse(localStorage.getItem(ZLINA_STOCK_KEY)||'{}')||{};}catch(e){map={};}
    products.forEach(function(p,i){if(!map[p.id])map[p.id]=defaultStockFor(p,i);}); return map;}
  function writeStock(map){try{localStorage.setItem(ZLINA_STOCK_KEY,JSON.stringify(map));}catch(e){}}
  function stockStatus(st){var cur=Number(st&&st.current||0), min=Number(st&&st.min||0); if(cur<=min)return 'CRITICO'; if(cur<=min*1.6)return 'ATTENZIONE'; return 'OK';}
  function stockClass(st){var s=stockStatus(st); return s==='CRITICO'?'danger':(s==='ATTENZIONE'?'warn':'');}
  function stockAutonomy(st){var cur=Number(st&&st.current||0), avg=Number(st&&st.dailyAvg||0); return avg?cur/avg:0;}
  function busEmit(type,payload){var ev={id:'BUS-'+Date.now()+'-'+Math.floor(Math.random()*999),type:type,createdAt:new Date().toISOString(),day:todayKeyBus(),payload:payload||{}}; var rows=readBusEvents(); rows.push(ev); writeBusEvents(rows); renderDataBus(); try{updateMissionControl();renderProducts();}catch(e){} return ev;}
  function emitSale(productId,qty,source){qty=Number(qty||1)||1; var products=getProductsDb(); var p=products.filter(function(x){return x.id===productId;})[0]; if(!p){window.toast('Prodotto non trovato nel Data Bus');return;} var stock=readStock(); var st=stock[p.id]||defaultStockFor(p,0); st.current=Math.max(0,Number(st.current||0)-qty); st.updatedAt=new Date().toISOString(); stock[p.id]=st; writeStock(stock); busEmit('SALE',{productId:p.id,name:p.name,category:p.category,lab:p.lab,qty:qty,revenue:Number(p.price||0)*qty,foodCost:Number(p.cost||0)*qty,source:source||'CEO360 manual'}); window.toast('Data Bus: vendita '+p.name+' registrata');}
  window.ZLINA_DATA_BUS={emit:busEmit,emitSale:emitSale,events:readBusEvents,stock:readStock};
  window.zlinaBusDemoSale=function(){emitSale('FIS-001',1,'demo');};
  window.zlinaBusDemoCombo=function(){['FIS-001','BURG-001','DRK-001','DES-001'].forEach(function(id){emitSale(id,1,'demo-combo');});};
  window.zlinaBusResetDay=function(){if(!confirm('Reset eventi demo e scorte Data Bus?'))return; localStorage.removeItem(ZLINA_BUS_KEY); localStorage.removeItem(ZLINA_STOCK_KEY); renderDataBus();renderProducts();window.toast('Data Bus reset completato');};
  window.zlinaBusExport=function(){var data={version:'ZLINA OS 2.0 DATA BUS STEP 2',updatedAt:new Date().toISOString(),events:readBusEvents(),stock:readStock(),products:getProductsDb()}; var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='zlina_os2_databus_export.json'; a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);},800);};
  function renderDataBus(){var events=readBusEvents(); var stock=readStock(); var products=getProductsDb(); var today=todayKeyBus(); var todays=events.filter(function(e){return e.day===today&&e.type==='SALE';}); var rev=todays.reduce(function(a,e){return a+Number((e.payload||{}).revenue||0);},0); var cost=todays.reduce(function(a,e){return a+Number((e.payload||{}).foodCost||0);},0); var labs={}; products.forEach(function(p){labs[p.lab]=true;}); setText('busEventsCount',String(events.length)); setText('busSalesToday',String(todays.reduce(function(a,e){return a+Number((e.payload||{}).qty||1);},0))); setText('busRevenueToday',money(rev)); setText('busFoodCostToday',money(cost)); setText('busMarginToday',rev?Math.round(((rev-cost)/rev)*100)+'%':'0%'); setText('busLabsConnected',String(Object.keys(labs).length));
    var list=document.getElementById('busEventList'); if(list){var recent=events.slice(-20).reverse(); list.innerHTML=recent.length?recent.map(function(e){var p=e.payload||{}; return '<div class="busEvent"><div class="busEventTop"><b class="busEventType">'+escapeHtml(e.type)+'</b><span>'+escapeHtml((e.createdAt||'').slice(11,19))+'</span></div><div class="busEventMeta">'+escapeHtml(p.name||p.productId||'-')+' · LAB '+escapeHtml(p.lab||'-')+' · qty '+escapeHtml(p.qty||'-')+' · vendite '+money(p.revenue||0)+'</div></div>';}).join(''):'<div class="busEvent">Nessun evento. Vendi dal POS oppure usa “Simula vendita Matjes”.</div>';}
    var stockList=document.getElementById('busStockList'); if(stockList){var important=products.slice(0,14); stockList.innerHTML='<div class="busProductRow"><b>Prodotto</b><b>Scorta</b><b>Autonomia</b><b>Stato</b></div>'+important.map(function(p){var st=stock[p.id]||{}; var cls=stockClass(st); return '<div class="busProductRow"><b>'+escapeHtml(p.name)+'</b><span>'+escapeHtml(st.current)+' '+escapeHtml(st.unit||'pz')+'</span><span>'+stockAutonomy(st).toFixed(1).replace('.',',')+' gg</span><span class="busPill '+cls+'">'+stockStatus(st)+'</span></div>';}).join('');}
  }

  window.printProductsDb=function(){window.toast('Schede prodotto pronte per stampa'); setTimeout(function(){window.print();},250);};

  setInterval(function(){try{updateMissionControl(); renderLab001(); renderProducts(); renderDataBus();}catch(e){}},5000);
  try{updateMissionControl(); renderProducts(); renderDataBus();}catch(e){}
})();
