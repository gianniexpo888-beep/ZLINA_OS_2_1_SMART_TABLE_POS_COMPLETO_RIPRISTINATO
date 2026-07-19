
(function(){
  if(window.__CEO360_G22A_OPERATOR_LIVE_DATA__) return;
  window.__CEO360_G22A_OPERATOR_LIVE_DATA__ = true;

  var WORKER_KEYS = [
    'marina_workers_v1',
    'zlina_operator360',
    'zlina_operators',
    'operator360_workers',
    'zlina_operator360_workers',
    'marina_operatori_v1',
    'turni_operai_workers'
  ];

  var SHIFT_KEYS = [
    'marina_shift_calendar_v203',
    'marina_turni_monthly_calendar_v207',
    'zlina_turni_operai_v1',
    'zlina_operator_shifts_v1',
    'operator360_shifts',
    'zlina_shift_events_v1',
    'turni_operai_events',
    'turni_operai_calendar'
  ];

  var VAC_KEYS = [
    'zlina_operator_vacation_v1',
    'zlina_ceo360_absence_events_v1',
    'operator360_absences',
    'zlina_absenze_v1'
  ];

  function readLS(k, fb){
    try{
      var raw = localStorage.getItem(k);
      if(!raw) return fb;
      var v = JSON.parse(raw);
      return v == null ? fb : v;
    }catch(e){ return fb; }
  }

  function flatAny(v){
    var out=[];
    if(Array.isArray(v)) return v;
    if(v && typeof v === 'object'){
      Object.keys(v).forEach(function(k){
        var x=v[k];
        if(Array.isArray(x)) out=out.concat(x);
        else if(x && typeof x==='object') out.push(Object.assign({id:k}, x));
      });
    }
    return out;
  }

  function collect(keys){
    var rows=[];
    keys.forEach(function(k){
      var v=readLS(k, null);
      var arr=flatAny(v);
      arr.forEach(function(x){
        if(x && typeof x==='object'){
          x.__sourceKey = k;
          rows.push(x);
        }
      });
    });
    return rows;
  }

  function nameOf(x){
    return String(x.name || x.nome || x.workerName || x.operatore || x.operator || x.label || x.id || '').trim();
  }

  function idOf(x){
    return String(x.id || x.workerId || x.operatorId || x.codice || nameOf(x)).trim().toLowerCase();
  }

  function siteOf(x){
    return String(x.site || x.sede || x.location || x.store || x.branch || x.reparto || 'Marina').trim();
  }

  function num(v, d){
    var n = Number(v);
    return isFinite(n) ? n : (d || 0);
  }

  function minutesFromTime(t){
    var m = String(t||'').match(/(\d{1,2})[:.](\d{2})/);
    if(!m) return null;
    return Number(m[1])*60 + Number(m[2]);
  }

  function hoursFromShift(s){
    var direct = num(s.hours, NaN);
    if(!isNaN(direct) && direct > 0) return direct;
    direct = num(s.ore, NaN);
    if(!isNaN(direct) && direct > 0) return direct;
    direct = num(s.durationHours, NaN);
    if(!isNaN(direct) && direct > 0) return direct;
    var mins = num(s.minutes || s.minuti || s.durationMinutes, NaN);
    if(!isNaN(mins) && mins > 0) return mins/60;

    var a = minutesFromTime(s.start || s.inizio || s.from || s.da || s.entrata || s.startTime);
    var b = minutesFromTime(s.end || s.fine || s.to || s.a || s.uscita || s.endTime);
    if(a == null || b == null) return 0;
    if(b < a) b += 1440;
    var gross = Math.max(0, b-a);
    var pause = num(s.pauseMinutes || s.pausaMinuti || s.breakMinutes, 0);
    if(!pause && gross === 420) pause = 20; // 7h turno con pausa 20m = 6h40
    return Math.max(0, (gross-pause)/60);
  }

  function monthKey(){
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
  }

  function shiftDate(s){
    return String(s.date || s.day || s.data || s.giorno || s.when || '').slice(0,10);
  }

  function workerMatches(worker, row){
    var wn = nameOf(worker).toLowerCase();
    var wi = idOf(worker);
    var rn = String(row.workerName || row.nome || row.name || row.operatore || row.operator || '').trim().toLowerCase();
    var ri = String(row.workerId || row.operatorId || row.idOperaio || row.id || '').trim().toLowerCase();
    return (ri && (ri === wi || ri === wn)) || (rn && rn === wn);
  }

  function ceoContractPatchForG22(w){try{var id=String((w&&w.id)||'');var name=String((w&&(w.name||w.nome))||'').toLowerCase();var c=load('zlina_operator_contracts_v25',{});var a=load('marina_worker_accounts_v209',{});var own=(c&&((id&&c[id])||(name&&c[name])))||{};var acc=(a&&((id&&a[id])||(name&&a[name])))||{};var contract=num(own.contractHoursMonthly||own.monthHours||acc.contractHoursMonthly||w.contract||w.contratto||w.contractHoursMonthly||w.contractHours||w.oreContratto||160,160);var rate=num(own.hourlyRate||acc.hourlyRate||w.hourlyRate||w.pagaOraria||w.rate||0,0);if(!rate&&own.targetSalary&&contract)rate=Number(own.targetSalary)/contract;if(!rate&&acc.targetSalary&&contract)rate=Number(acc.targetSalary)/contract;if(!rate)rate=10;return {contract:contract,hourlyRate:rate};}catch(e){return {contract:160,hourlyRate:10};}}

  function buildWorkers(){
    var raw=collect(WORKER_KEYS);
    var map={};
    raw.forEach(function(w){
      var n=nameOf(w);
      if(!n) return;
      var key=n.toLowerCase();
      if(!map[key]){
        var cc=ceoContractPatchForG22(Object.assign({},w,{id:w.id||w.workerId||key,name:n}));
        map[key]={
          id: w.id || w.workerId || key,
          name: n,
          site: siteOf(w),
          role: w.role || w.ruolo || 'Operaio',
          contract: cc.contract,
          hourlyRate: cc.hourlyRate,
          baseHours: num(w.hours || w.oreMese || w.monthHours || w.ore || w.workedHours || 0, 0),
          holiday: num(w.holiday || w.ferieResidue || w.ferie || 30, 30),
          permits: num(w.permits || w.permessi || 0, 0),
          sick: num(w.sick || w.malattie || 0, 0),
          source: w.__sourceKey || 'live'
        };
      }
    });

    var fallback = [
      {id:'luigi', name:'Luigi', site:'Snack Bar', role:'Operaio', contract:160, hourlyRate:10, baseHours:0, holiday:30, permits:0, sick:0, source:'fallback'},
      {id:'raffaele', name:'Raffaele', site:'Snack Bar', role:'Operaio', contract:160, hourlyRate:10, baseHours:0, holiday:30, permits:0, sick:0, source:'fallback'},
      {id:'paolo', name:'Paolo', site:'Marina', role:'Operaio', contract:160, hourlyRate:10, baseHours:0, holiday:30, permits:0, sick:0, source:'fallback'},
      {id:'gianni', name:'Gianni', site:'Marina', role:'Operaio', contract:160, hourlyRate:10, baseHours:0, holiday:30, permits:0, sick:0, source:'fallback'}
    ];

    if(!Object.keys(map).length){
      fallback.forEach(function(w){ map[w.name.toLowerCase()] = w; });
    }else{
      fallback.forEach(function(f){
        if(!map[f.name.toLowerCase()]) map[f.name.toLowerCase()] = f;
      });
    }
    return Object.keys(map).map(function(k){return map[k];});
  }

  function buildLiveBusG22A(){
    var workers = buildWorkers();
    var shifts = collect(SHIFT_KEYS);
    var absences = collect(VAC_KEYS);
    var mk = monthKey();

    var ops = workers.map(function(w){
      var ws = shifts.filter(function(s){
        var d=shiftDate(s);
        if(d && d.slice(0,7) !== mk) return false;
        var st = String(s.status || s.stato || '').toLowerCase();
        if(st === 'riposo' || st === 'scoperto') return false;
        return workerMatches(w, s);
      });

      var h = ws.reduce(function(a,s){ return a + hoursFromShift(s); }, 0);
      if(!h) h = num(w.baseHours, 0);

      var evs = absences.filter(function(e){ return workerMatches(w, e); });
      var ferieUsate = 0, permessi = num(w.permits,0), malattie = num(w.sick,0);
      evs.forEach(function(e){
        var type = String(e.type || e.tipo || e.kind || '').toLowerCase();
        var days = num(e.days || e.giorni, 0);
        if(!days){
          var start = String(e.start || e.date || e.data || '').slice(0,10);
          var end = String(e.end || e.fine || start).slice(0,10);
          if(start){
            var a=new Date(start+'T00:00:00'), b=new Date((end||start)+'T00:00:00');
            if(!isNaN(a) && !isNaN(b)) days = Math.max(1, Math.round((b-a)/86400000)+1);
          }
        }
        if(type.indexOf('ferie')>=0) ferieUsate += days;
        if(type.indexOf('permess')>=0) permessi += 1;
        if(type.indexOf('malatt')>=0) malattie += 1;
      });

      var contract = num(w.contract,160);
      var recognized = h;
      var balance = recognized - contract;
      var earned = recognized * num(w.hourlyRate,10);
      var holiday = Math.max(0, num(w.holiday,30) - ferieUsate);

      return {
        id:w.id, name:w.name, site:w.site, role:w.role,
        hours:h, recognized:recognized, contract:contract,
        hourlyRate:num(w.hourlyRate,10),
        balance:balance, earned:earned,
        holiday:holiday, holidayUsed:ferieUsate,
        permits:permessi, sick:malattie,
        planned:ws.length, events:evs,
        source:(ws.length || evs.length || w.source !== 'fallback') ? 'LIVE G2.2A' : 'SNAPSHOT SAFE'
      };
    });

    var totals = {
      operators: ops.length,
      contract: ops.reduce(function(a,o){return a+num(o.contract,0)},0),
      worked: ops.reduce(function(a,o){return a+num(o.hours,0)},0),
      recognized: ops.reduce(function(a,o){return a+num(o.recognized,0)},0),
      balance: ops.reduce(function(a,o){return a+num(o.balance,0)},0),
      earned: ops.reduce(function(a,o){return a+num(o.earned,0)},0),
      payrollTarget: ops.reduce(function(a,o){return a+(num(o.contract,0)*num(o.hourlyRate,10))},0),
      holidayRemaining: ops.reduce(function(a,o){return a+num(o.holiday,0)},0),
      events: ops.reduce(function(a,o){return a+(Array.isArray(o.events)?o.events.length:0)},0)
    };

    var liveCount = ops.filter(function(o){return o.source === 'LIVE G2.2A'}).length;
    var bus = {
      version:'CEO360G2.2A_OPERATOR_LIVE_DATA',
      month:mk,
      updatedAt:new Date().toISOString(),
      source: liveCount ? 'LIVE G2.2A' : 'SNAPSHOT SAFE',
      operators: ops,
      totals: totals,
      debug:{
        workerKeys:WORKER_KEYS,
        shiftKeys:SHIFT_KEYS,
        vacationKeys:VAC_KEYS,
        shiftsFound:shifts.length,
        absencesFound:absences.length,
        liveOperators:liveCount
      }
    };

    try{
      localStorage.setItem('zlina_ceo360_databus_v1', JSON.stringify(bus));
      localStorage.setItem('zlina_ceo360_g22a_debug', JSON.stringify(bus.debug));
    }catch(e){}
    return bus;
  }

  function patchRender(){
    if(typeof window.buildDataBus === 'function' && !window.buildDataBus.__g22aWrapped){
      var old = window.buildDataBus;
      var wrapped = function(){
        try{
          var bus = buildLiveBusG22A();
          return bus;
        }catch(e){
          console.warn('[CEO360 G2.2A] Live Data fallback:', e);
          return old.apply(this, arguments);
        }
      };
      wrapped.__g22aWrapped = true;
      window.buildDataBus = wrapped;
    }
    try{
      if(typeof window.renderOperators === 'function'){
        window.renderOperators();
      }
    }catch(e){}
  }

  document.addEventListener('DOMContentLoaded', function(){ setTimeout(patchRender, 250); });
  setTimeout(patchRender, 600);
  setInterval(patchRender, 5000);
})();
