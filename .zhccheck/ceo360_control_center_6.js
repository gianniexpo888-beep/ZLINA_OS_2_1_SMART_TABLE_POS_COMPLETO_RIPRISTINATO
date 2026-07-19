
(function(){
  if(window.__CEO360_G23_REAL_HOURS_ENGINE__) return;
  window.__CEO360_G23_REAL_HOURS_ENGINE__ = true;

  var OUT_KEY = 'zlina_ceo360_real_hours_engine_v1';
  var PAY_KEY = 'zlina_ceo360_payroll_live_v1';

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

  function read(k,fb){
    try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?fb:v; }catch(e){ return fb; }
  }
  function save(k,v){
    try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){}
  }
  function flat(v){
    var out=[];
    if(Array.isArray(v)) return v;
    if(v && typeof v==='object'){
      Object.keys(v).forEach(function(k){
        var x=v[k];
        if(Array.isArray(x)) out=out.concat(x);
        else if(x && typeof x==='object') out.push(Object.assign({id:k},x));
      });
    }
    return out;
  }
  function collect(keys){
    var rows=[];
    keys.forEach(function(k){
      flat(read(k,null)).forEach(function(x){
        if(x && typeof x==='object'){
          x.__sourceKey=k;
          rows.push(x);
        }
      });
    });
    return rows;
  }
  function num(v,d){ var n=Number(v); return isFinite(n)?n:(d||0); }
  function hm(v){
    var m=String(v||'').match(/(\d{1,2})[:.](\d{2})/);
    if(!m) return null;
    return Number(m[1])*60+Number(m[2]);
  }
  function shiftHours(s){
    var direct = num(s.hours, NaN);
    if(!isNaN(direct) && direct>0) return direct;
    direct = num(s.ore, NaN);
    if(!isNaN(direct) && direct>0) return direct;
    direct = num(s.durationHours, NaN);
    if(!isNaN(direct) && direct>0) return direct;

    var start = hm(s.start || s.inizio || s.from || s.da || s.entrata || s.startTime);
    var end = hm(s.end || s.fine || s.to || s.a || s.uscita || s.endTime);
    if(start==null || end==null) return 0;
    if(end < start) end += 1440;
    var gross = end-start;
    var pause = num(s.pauseMinutes || s.pausaMinuti || s.breakMinutes || s.pausa, 0);
    if(!pause && gross >= 420) pause = 20;
    return Math.max(0, (gross-pause)/60);
  }
  function dateOf(s){
    return String(s.date || s.day || s.data || s.giorno || s.when || '').slice(0,10);
  }
  function workerName(s){
    return String(s.workerName || s.nome || s.name || s.operatore || s.operator || s.label || '').trim();
  }
  function workerId(s){
    return String(s.workerId || s.operatorId || s.idOperaio || s.id || workerName(s)).trim().toLowerCase();
  }
  function currentMonth(){
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
  }
  function fmtH(n){
    return Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'h';
  }
  function money(n){
    return '€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  }

  function buildRealHours(){
    var bus = read('zlina_ceo360_databus_v1', null);
    if(!bus && typeof window.buildDataBus==='function'){
      try{ bus=window.buildDataBus(); }catch(e){}
    }
    bus = bus || {operators:[], totals:{}, month:currentMonth()};
    var mk = bus.month || currentMonth();
    var operators = Array.isArray(bus.operators) ? bus.operators : [];
    var shifts = collect(SHIFT_KEYS).filter(function(s){
      var d=dateOf(s);
      if(d && d.slice(0,7)!==mk) return false;
      var st=String(s.status || s.stato || '').toLowerCase();
      return st!=='riposo' && st!=='scoperto' && st!=='libero';
    });

    var rows = operators.map(function(op){
      var on = String(op.name||op.nome||'').trim().toLowerCase();
      var oi = String(op.id||on).trim().toLowerCase();

      var my = shifts.filter(function(s){
        var sn=workerName(s).toLowerCase();
        var si=workerId(s);
        return (sn && sn===on) || (si && (si===oi || si===on));
      });

      var realHours = my.reduce(function(a,s){ return a+shiftHours(s); },0);
      if(!realHours && num(op.hours,0)>0 && String(op.source||'').toLowerCase().indexOf('live')>=0){
        realHours = num(op.hours,0);
      }

      var contract = num(op.contract,160);
      var rate = num(op.hourlyRate,10);
      var balance = realHours - contract;

      return {
        id:op.id || op.name,
        name:op.name || op.nome || 'Operaio',
        site:op.site || op.sede || 'Marina',
        contract:contract,
        realHours:realHours,
        recognized:realHours,
        balance:balance,
        overtime:Math.max(0,balance),
        missing:Math.max(0,-balance),
        hourlyRate:rate,
        earned:realHours*rate,
        shifts:my.length,
        source:my.length ? 'REAL HOURS' : (realHours ? 'LIVE FALLBACK' : 'SAFE ZERO')
      };
    });

    var totals = {
      operators: rows.length,
      contract: rows.reduce(function(a,r){return a+r.contract},0),
      realHours: rows.reduce(function(a,r){return a+r.realHours},0),
      recognized: rows.reduce(function(a,r){return a+r.recognized},0),
      balance: rows.reduce(function(a,r){return a+r.balance},0),
      overtime: rows.reduce(function(a,r){return a+r.overtime},0),
      missing: rows.reduce(function(a,r){return a+r.missing},0),
      earned: rows.reduce(function(a,r){return a+r.earned},0),
      shifts: rows.reduce(function(a,r){return a+r.shifts},0)
    };

    var real = {
      version:'CEO360G2.3_REAL_HOURS_ENGINE',
      month:mk,
      updatedAt:new Date().toISOString(),
      rows:rows,
      totals:totals,
      debug:{shiftRows:shifts.length, keys:SHIFT_KEYS}
    };

    save(OUT_KEY, real);

    // aggiorna payroll live con ore reali
    var payroll = read(PAY_KEY, null);
    if(payroll){
      payroll.version = 'CEO360G2.3_REAL_PAYROLL_FROM_REAL_HOURS';
      payroll.source = 'REAL HOURS ENGINE';
      payroll.updatedAt = real.updatedAt;
      payroll.rows = rows.map(function(r){
        return {
          id:r.id,name:r.name,site:r.site,role:'Operaio',
          contract:r.contract,worked:r.realHours,recognized:r.recognized,
          balance:r.balance,hourlyRate:r.hourlyRate,earned:r.earned,
          target:r.contract*r.hourlyRate,
          status:r.balance>=0?'OK':(r.balance<-40?'CRITICO':'ATTENZIONE'),
          statusClass:r.balance>=0?'statusOk':(r.balance<-40?'statusDanger':'statusWarn'),
          source:r.source
        };
      });
      payroll.totals = {
        operators: totals.operators,
        contract: totals.contract,
        worked: totals.realHours,
        recognized: totals.recognized,
        balance: totals.balance,
        earned: totals.earned,
        target: rows.reduce(function(a,r){return a+r.contract*r.hourlyRate},0),
        delta: rows.reduce(function(a,r){return a+(r.contract*r.hourlyRate)-r.earned},0)
      };
      save(PAY_KEY, payroll);
    }
    return real;
  }

  function ensurePanel(){
    var tab = document.getElementById('tab-payroll');
    if(!tab || document.getElementById('realHoursG23Panel')) return;
    var p=document.createElement('div');
    p.id='realHoursG23Panel';
    p.className='panel';
    p.innerHTML =
      '<h2>⏱️ Real Hours Engine — G2.3</h2>'+
      '<div class="payrollKpis">'+
      '<div class="miniKpi"><span>Ore reali</span><b id="g23RealHours">0,00h</b></div>'+
      '<div class="miniKpi"><span>Extra</span><b id="g23Overtime">0,00h</b></div>'+
      '<div class="miniKpi"><span>Mancanti</span><b id="g23Missing">0,00h</b></div>'+
      '<div class="miniKpi"><span>Turni letti</span><b id="g23Shifts">0</b></div>'+
      '</div>'+
      '<div id="g23Table" class="payrollTable"></div>'+
      '<div class="actions"><button class="action green" onclick="ceoG23Recalc()">Ricalcola ore reali</button><button class="action gold" onclick="ceoG23ExportCsv()">Export Real Hours CSV</button></div>'+
      '<p class="smallNote">G2.3 legge le ore dai turni reali: orario inizio/fine, pausa 20m automatica sui turni lunghi, saldo contratto 160h.</p>';
    tab.appendChild(p);
  }

  function set(id,v){ var e=document.getElementById(id); if(e) e.textContent=v; }

  function render(){
    var real=buildRealHours();
    ensurePanel();

    set('g23RealHours', fmtH(real.totals.realHours));
    set('g23Overtime', fmtH(real.totals.overtime));
    set('g23Missing', fmtH(real.totals.missing));
    set('g23Shifts', String(real.totals.shifts));

    set('kpiRecognized', fmtH(real.totals.recognized));
    set('payrollWorkedTotal', fmtH(real.totals.recognized));
    set('payrollBalanceTotal', fmtH(real.totals.balance));
    set('payrollEarnedTotal', money(real.totals.earned));
    set('g22bEarned', money(real.totals.earned));

    var table=document.getElementById('g23Table');
    if(table){
      table.innerHTML =
        '<div class="payrollHead"><div>Operatore</div><div>Turni</div><div>Ore reali</div><div>Contratto</div><div>Saldo</div><div>Compenso</div></div>'+
        real.rows.map(function(r){
          var cls = r.balance>=0?'statusOk':(r.balance<-40?'statusDanger':'statusWarn');
          return '<div class="payrollLine">'+
            '<div><div class="payrollName">'+esc(r.name)+'</div><div class="payrollSub">'+esc(r.site)+' · '+esc(r.source)+'</div></div>'+
            '<div>'+r.shifts+'</div>'+
            '<div>'+fmtH(r.realHours)+'</div>'+
            '<div>'+fmtH(r.contract)+'</div>'+
            '<div class="'+cls+'">'+fmtH(r.balance)+'</div>'+
            '<div>'+money(r.earned)+'</div>'+
          '</div>';
        }).join('');
    }
  }
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  window.ceoG23Recalc=function(){
    render();
    if(typeof window.toast==='function') window.toast('G2.3 ore reali ricalcolate');
  };
  window.ceoG23ExportCsv=function(){
    var r=buildRealHours();
    var rows=['Operatore;Sede;Turni;Ore reali;Contratto;Saldo;Extra;Mancanti;Paga oraria;Compenso;Fonte'];
    r.rows.forEach(function(x){
      rows.push([x.name,x.site,x.shifts,fmtH(x.realHours),fmtH(x.contract),fmtH(x.balance),fmtH(x.overtime),fmtH(x.missing),money(x.hourlyRate),money(x.earned),x.source].join(';'));
    });
    var blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='ceo360-real-hours-'+r.month+'.csv';
    document.body.appendChild(a); a.click(); a.remove();
  };

  function boot(){try{render();}catch(e){console.warn('[CEO360 G2.3] fallback',e);}}
  document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,500);});
  setTimeout(boot,1000);
  setInterval(boot,6000);
})();
