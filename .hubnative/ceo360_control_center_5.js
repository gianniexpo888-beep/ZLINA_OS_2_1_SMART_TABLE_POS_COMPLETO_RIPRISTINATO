
(function(){
  if(window.__CEO360_G22B_PAYROLL_LIVE_DATA__) return;
  window.__CEO360_G22B_PAYROLL_LIVE_DATA__ = true;

  var PAYROLL_KEY = 'zlina_ceo360_payroll_live_v1';
  var AUDIT_KEY = 'zlina_ceo360_payroll_audit_v1';

  function money(n){
    return '€ ' + Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  }
  function hours(n){
    return Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}) + 'h';
  }
  function read(k,fb){
    try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?fb:v; }catch(e){ return fb; }
  }
  function save(k,v){
    try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){}
  }
  function nowMonth(){
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
  }
  function payrollStatus(op){
    var saldo = Number(op.balance||0);
    if(saldo < -40) return {label:'CRITICO', cls:'statusDanger'};
    if(saldo < -10) return {label:'ATTENZIONE', cls:'statusWarn'};
    if(saldo < 0) return {label:'DA COMPLETARE', cls:'statusWarn'};
    if(saldo > 0) return {label:'BANK ORE', cls:'statusWarn'};
    return {label:'OK', cls:'statusOk'};
  }
  function buildPayrollLive(){
    var bus = null;
    try{
      if(typeof window.buildDataBus === 'function') bus = window.buildDataBus();
    }catch(e){}
    if(!bus){
      bus = read('zlina_ceo360_databus_v1', {operators:[], totals:{}, month:nowMonth(), source:'SNAPSHOT SAFE'});
    }
    var ops = Array.isArray(bus.operators) ? bus.operators : [];
    var rows = ops.map(function(op){
      var rate = Number(op.hourlyRate || op.rate || 10);
      var contract = Number(op.contract || 160);
      var recognized = Number(op.recognized || op.hours || 0);
      var worked = Number(op.hours || 0);
      var balance = recognized - contract;
      var payableHours = Math.min(recognized, contract);
      var extraHours = Math.max(0, recognized - contract);
      var earned = payableHours * rate;
      var bankValue = extraHours * rate;
      var target = contract * rate;
      var st = payrollStatus({balance:balance});
      return {
        id: op.id || op.name,
        name: op.name || 'Operaio',
        site: op.site || 'Marina',
        role: op.role || 'Operaio',
        contract: contract,
        worked: worked,
        recognized: recognized,
        payableHours: payableHours,
        extraHours: extraHours,
        bankOre: extraHours,
        bankValue: bankValue,
        balance: balance,
        hourlyRate: rate,
        earned: earned,
        target: target,
        status: extraHours>0 ? 'BANK ORE +' + hours(extraHours) : st.label,
        statusClass: extraHours>0 ? 'statusWarn' : st.cls,
        source: op.source || bus.source || 'SAFE'
      };
    });

    var totals = {
      operators: rows.length,
      contract: rows.reduce(function(a,r){return a+r.contract},0),
      worked: rows.reduce(function(a,r){return a+r.worked},0),
      recognized: rows.reduce(function(a,r){return a+r.recognized},0),
      balance: rows.reduce(function(a,r){return a+r.balance},0),
      earned: rows.reduce(function(a,r){return a+r.earned},0),
      bankOre: rows.reduce(function(a,r){return a+Number(r.bankOre||0)},0),
      bankValue: rows.reduce(function(a,r){return a+Number(r.bankValue||0)},0),
      target: rows.reduce(function(a,r){return a+r.target},0),
      delta: rows.reduce(function(a,r){return a+(r.target-r.earned)},0)
    };

    var payroll = {
      version:'CEO360G2.2B_PAYROLL_LIVE_DATA',
      month: bus.month || nowMonth(),
      source: bus.source || 'SAFE',
      updatedAt: new Date().toISOString(),
      rows: rows,
      totals: totals
    };
    save(PAYROLL_KEY, payroll);
    return payroll;
  }
  function setText(id,v){
    var el=document.getElementById(id);
    if(el) el.textContent = v;
  }
  function ensurePayrollExtraPanel(){
    var tab = document.getElementById('tab-payroll');
    if(!tab || document.getElementById('payrollLiveExtraG22B')) return;
    var box = document.createElement('div');
    box.id = 'payrollLiveExtraG22B';
    box.className = 'panel';
    box.innerHTML = '<h2>📊 Payroll LIVE DATA — G2.2B</h2>'+
      '<div class="payrollKpis">'+
      '<div class="miniKpi"><span>Target stipendi</span><b id="g22bTarget">€ 0,00</b></div>'+
      '<div class="miniKpi"><span>Paga base</span><b id="g22bEarned">€ 0,00</b></div>'+
      '<div class="miniKpi"><span>Bank Ore €</span><b id="g22bDelta">€ 0,00</b></div>'+
      '<div class="miniKpi"><span>Fonte dati</span><b id="g22bSource">SAFE</b></div>'+
      '</div>'+
      '<div class="actions"><button class="action green" onclick="ceoG22BExportPayrollCsv()">Export Payroll LIVE CSV</button><button class="action gold" onclick="ceoG22BPrintPayroll()">Stampa Payroll LIVE</button><button class="action" onclick="ceoG22BRecalcPayroll()">Ricalcola ora</button></div>'+
      '<p class="smallNote">G2.2B calcola il payroll direttamente dal Data Bus Operator LIVE DATA. I rider privati restano separati dal payroll operai.</p>';
    tab.appendChild(box);
  }
  function renderPayrollLive(){
    var p = buildPayrollLive();
    ensurePayrollExtraPanel();

    setText('payrollContractTotal', hours(p.totals.contract));
    setText('payrollWorkedTotal', hours(p.totals.recognized));
    setText('payrollBalanceTotal', hours(p.totals.balance));
    setText('payrollEarnedTotal', money(p.totals.earned));
    setText('kpiPayroll', money(p.totals.target));
    setText('dashEarned', money(p.totals.earned));
    setText('kpiBoxEarned', money(p.totals.earned));

    setText('g22bTarget', money(p.totals.target));
    setText('g22bEarned', money(p.totals.earned));
    setText('g22bDelta', hours(p.totals.bankOre||0)+' / '+money(p.totals.bankValue||0));
    setText('g22bSource', p.source);

    var table = document.getElementById('payrollTable');
    if(table){
      table.innerHTML = '<div class="payrollHead"><div>Operatore</div><div>Contratto</div><div>Ore ricon.</div><div>Bank Ore</div><div>Paga base</div><div>Stato</div></div>' +
        p.rows.map(function(r){
          return '<div class="payrollLine">'+
            '<div><div class="payrollName">'+escapeHtml(r.name)+'</div><div class="payrollSub">'+escapeHtml(r.site)+' · '+escapeHtml(r.source)+'</div></div>'+
            '<div>'+hours(r.contract)+'</div>'+
            '<div>'+hours(r.recognized)+'</div>'+
            '<div class="'+r.statusClass+'">'+hours(r.bankOre||0)+'</div>'+
            '<div>'+money(r.earned)+'</div>'+
            '<div class="'+r.statusClass+'">'+r.status+'</div>'+
          '</div>';
        }).join('');
    }
  }
  function escapeHtml(v){
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }

  window.ceoG22BRecalcPayroll = function(){
    renderPayrollLive();
    if(typeof window.toast === 'function') window.toast('Payroll LIVE ricalcolato');
  };
  window.ceoG22BExportPayrollCsv = function(){
    var p = buildPayrollLive();
    var rows = ['Operatore;Sede;Contratto;Ore riconosciute;Ore pagate;Bank Ore;Paga oraria;Paga base;Target;Stato;Fonte'];
    p.rows.forEach(function(r){
      rows.push([r.name,r.site,hours(r.contract),hours(r.recognized),hours(r.payableHours),hours(r.bankOre||0),money(r.hourlyRate),money(r.earned),money(r.target),r.status,r.source].join(';'));
    });
    var blob = new Blob([rows.join('\n')], {type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='ceo360-payroll-live-'+p.month+'.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  };
  window.ceoG22BPrintPayroll = function(){
    var p = buildPayrollLive();
    var txt = 'CEO360 PAYROLL LIVE '+p.month+'\n\n' +
      p.rows.map(function(r){return r.name+' | '+r.site+' | '+hours(r.recognized)+' | '+money(r.earned)+' | '+r.status}).join('\n') +
      '\n\nTotale maturato: '+money(p.totals.earned)+'\nTarget: '+money(p.totals.target);
    var w=window.open('','_blank','width=520,height=720');
    if(!w){ window.print(); return; }
    var html = '<!doctype html><html><head><title>Payroll Live</title>'+
      '<style>body{font-family:Arial,sans-serif;background:#081225;color:#f4fbff;padding:24px}pre{white-space:pre-wrap;background:#101a32;border:1px solid #293a66;border-radius:16px;padding:18px;font-size:14px;line-height:1.5}</style>'+
      '</head><body><h1>CEO360 Payroll Live</h1><pre>'+escapeHtml(txt)+'</pre></body></html>';
    w.document.open();
    w.document.write(html);
    w.document.close();
  };
})();
    