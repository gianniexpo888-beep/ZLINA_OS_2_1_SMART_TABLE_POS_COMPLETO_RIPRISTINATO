
(function(){
  if(window.__CEO360_G24_BANK_ORE__) return;
  window.__CEO360_G24_BANK_ORE__ = true;

  var BANK_KEY='zlina_ceo360_bank_ore_v1';
  var RECOVERY_KEY='zlina_ceo360_recovery_actions_v1';

  function read(k,fb){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?fb:v}catch(e){return fb}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function h(n){return Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'h'}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function month(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
  function realRows(){var real=read('zlina_ceo360_real_hours_engine_v1',null);return real&&Array.isArray(real.rows)?real.rows:[]}
  function recoveryRows(){var r=read(RECOVERY_KEY,[]);return Array.isArray(r)?r:[]}

  function buildBank(){
    var rows=realRows();
    var rec=recoveryRows();
    var mk=month();

    var bankRows=rows.map(function(r){
      var operator=String(r.name||'Operaio');
      var balance=Number(r.balance||0);
      var positive=Math.max(0,balance);
      var missing=Math.max(0,-balance);
      var myRec=rec.filter(function(x){return String(x.operator||'')===operator && String(x.month||mk)===mk});
      var recovered=myRec.filter(function(x){return x.type==='RECUPERO_ORE'||x.type==='PERMESSO_SPECIALE'}).reduce(function(a,x){return a+Number(x.hours||0)},0);
      var paidExtra=myRec.filter(function(x){return x.type==='STRAORDINARIO_AUTORIZZATO'}).reduce(function(a,x){return a+Number(x.hours||0)},0);
      var bankAvailable=Math.max(0,positive-recovered-paidExtra);
      var specialPermits=myRec.filter(function(x){return x.type==='PERMESSO_SPECIALE'}).length;
      return {id:r.id||operator,operator:operator,site:r.site||'Marina',contract:Number(r.contract||160),realHours:Number(r.realHours||r.recognized||0),balance:balance,bankPositive:positive,recovered:recovered,paidExtra:paidExtra,bankAvailable:bankAvailable,missing:missing,specialPermits:specialPermits,actions:myRec};
    });

    var totals={
      operators:bankRows.length,
      bankPositive:bankRows.reduce(function(a,r){return a+r.bankPositive},0),
      recovered:bankRows.reduce(function(a,r){return a+r.recovered},0),
      paidExtra:bankRows.reduce(function(a,r){return a+r.paidExtra},0),
      bankAvailable:bankRows.reduce(function(a,r){return a+r.bankAvailable},0),
      missing:bankRows.reduce(function(a,r){return a+r.missing},0),
      specialPermits:bankRows.reduce(function(a,r){return a+r.specialPermits},0)
    };
    var bank={version:'CEO360G2.4_BANK_ORE_RECOVERY_ENGINE',month:mk,updatedAt:new Date().toISOString(),rows:bankRows,totals:totals};
    save(BANK_KEY,bank);
    return bank;
  }

  function ensurePanel(){
    var tab=document.getElementById('tab-payroll');
    if(!tab || document.getElementById('bankOreG24Panel')) return;
    var p=document.createElement('div');
    p.id='bankOreG24Panel';
    p.className='panel';
    p.innerHTML='<h2>🏦 Bank Ore & Recovery Engine — G2.4</h2>'+
      '<div class="payrollKpis">'+
      '<div class="miniKpi"><span>Bank Ore totale</span><b id="g24BankTotal">0,00h</b></div>'+
      '<div class="miniKpi"><span>Da recuperare</span><b id="g24Available">0,00h</b></div>'+
      '<div class="miniKpi"><span>Permessi speciali</span><b id="g24Permits">0</b></div>'+
      '<div class="miniKpi"><span>Straordinari autorizzati</span><b id="g24PaidExtra">0,00h</b></div>'+
      '</div>'+
      '<div id="g24Table" class="payrollTable"></div>'+
      '<div class="actions" style="margin-top:14px">'+
      '<button class="action green" onclick="ceoG24AddRecovery()">+ Permesso / Recupero CEO</button>'+
      '<button class="action gold" onclick="ceoG24AuthorizeExtra()">Autorizza straordinario</button>'+
      '<button class="action" onclick="ceoG24ExportCsv()">Export Bank Ore CSV</button>'+
      '</div>'+
      '<p class="smallNote">G2.4 separa il payroll base dalla banca ore. Gli extra non aumentano lo stipendio automaticamente: il CEO li recupera come permessi speciali o li autorizza come straordinario.</p>';
    tab.appendChild(p);
  }

  function render(){
    var bank=buildBank();
    ensurePanel();
    var e;
    e=document.getElementById('g24BankTotal'); if(e)e.textContent=h(bank.totals.bankPositive);
    e=document.getElementById('g24Available'); if(e)e.textContent=h(bank.totals.bankAvailable);
    e=document.getElementById('g24Permits'); if(e)e.textContent=String(bank.totals.specialPermits);
    e=document.getElementById('g24PaidExtra'); if(e)e.textContent=h(bank.totals.paidExtra);
    var table=document.getElementById('g24Table');
    if(table){
      table.innerHTML='<div class="payrollHead"><div>Operatore</div><div>Ore reali</div><div>Saldo</div><div>Bank Ore</div><div>Recuperate</div><div>Disponibili</div></div>'+
        bank.rows.map(function(r){
          var cls=r.balance>=0?'statusOk':'statusDanger';
          return '<div class="payrollLine"><div><div class="payrollName">'+esc(r.operator)+'</div><div class="payrollSub">'+esc(r.site)+' · permessi '+r.specialPermits+'</div></div><div>'+h(r.realHours)+'</div><div class="'+cls+'">'+h(r.balance)+'</div><div class="statusOk">'+h(r.bankPositive)+'</div><div>'+h(r.recovered)+'</div><div class="statusWarn">'+h(r.bankAvailable)+'</div></div>';
        }).join('');
    }
  }

  function pickOperator(){
    var rows=buildBank().rows;
    var names=rows.map(function(r){return r.operator}).join(', ');
    var op=prompt('Operatore ('+names+')');
    if(!op) return null;
    var hit=rows.find(function(r){return r.operator.toLowerCase()===op.toLowerCase()});
    return hit?hit.operator:op;
  }

  window.ceoG24AddRecovery=function(){
    var op=pickOperator(); if(!op)return;
    var type=prompt('Tipo: RECUPERO_ORE oppure PERMESSO_SPECIALE','PERMESSO_SPECIALE');
    if(!type)return;
    type=String(type).toUpperCase().replace(/\s+/g,'_');
    if(type!=='RECUPERO_ORE' && type!=='PERMESSO_SPECIALE') type='PERMESSO_SPECIALE';
    var hrs=Number(prompt('Ore da scalare dalla banca ore','8')||0);
    if(!hrs || hrs<=0)return;
    var rows=recoveryRows();
    rows.push({id:'REC-'+Date.now(),month:month(),operator:op,type:type,hours:hrs,createdAt:new Date().toISOString(),createdBy:'CEO',note:'Recovery autorizzato CEO'});
    save(RECOVERY_KEY,rows); render();
    if(typeof window.toast==='function') window.toast('Recovery salvato: '+op+' '+h(hrs));
  };

  window.ceoG24AuthorizeExtra=function(){
    var op=pickOperator(); if(!op)return;
    var hrs=Number(prompt('Ore straordinario da autorizzare','1')||0);
    if(!hrs || hrs<=0)return;
    var rows=recoveryRows();
    rows.push({id:'EXT-'+Date.now(),month:month(),operator:op,type:'STRAORDINARIO_AUTORIZZATO',hours:hrs,createdAt:new Date().toISOString(),createdBy:'CEO',note:'Straordinario autorizzato CEO'});
    save(RECOVERY_KEY,rows); render();
    if(typeof window.toast==='function') window.toast('Straordinario autorizzato: '+op+' '+h(hrs));
  };

  window.ceoG24ExportCsv=function(){
    var bank=buildBank();
    var csv=['Operatore;Sede;Contratto;Ore reali;Saldo;Bank Ore;Recuperate;Straordinario autorizzato;Disponibili;Permessi speciali'];
    bank.rows.forEach(function(r){csv.push([r.operator,r.site,h(r.contract),h(r.realHours),h(r.balance),h(r.bankPositive),h(r.recovered),h(r.paidExtra),h(r.bankAvailable),r.specialPermits].join(';'))});
    var blob=new Blob([csv.join('\n')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ceo360-bank-ore-'+bank.month+'.csv'; document.body.appendChild(a); a.click(); a.remove();
  };

  function boot(){try{render()}catch(e){console.warn('[CEO360 G2.4] fallback',e)}}
  document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,700)});
  setTimeout(boot,1200);
  setInterval(boot,6000);
})();
