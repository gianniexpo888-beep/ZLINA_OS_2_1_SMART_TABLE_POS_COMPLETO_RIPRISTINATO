
(function(){
  window.__ceoOperatorsCache=[];
  var fallbackOperators=[
    {name:'Luigi',site:'Snack Bar',role:'Operaio',hours:100,contract:160,holiday:30,permits:0,sick:0},
    {name:'Raffaele',site:'Snack Bar',role:'Operaio',hours:0,contract:160,holiday:30,permits:0,sick:0},
    {name:'Paolo',site:'Marina',role:'Operaio',hours:158.25,contract:160,holiday:30,permits:0,sick:0},
    {name:'Gianni',site:'Marina',role:'Operaio',hours:0,contract:160,holiday:30,permits:0,sick:0}
  ];
  function money(n){return '€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function hours(n){return Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'h';}
  function readOperators(){
    try{
      var raw=localStorage.getItem('zlina_operator360')||localStorage.getItem('zlina_operators')||'';
      if(raw){
        var parsed=JSON.parse(raw);
        if(Array.isArray(parsed) && parsed.length){return parsed.map(normalizeOperator);}
      }
    }catch(e){}
    return fallbackOperators;
  }
  function normalizeOperator(op){
    return {name:op.name||op.nome||'Operaio',site:op.site||op.sede||'Marina',role:op.role||op.ruolo||'Operaio',hours:Number(op.hours||op.ore_mese||op.ore||0),contract:Number(op.contract||op.contratto||160),holiday:Number(op.holiday||op.ferie_residue||op.ferie||30),permits:Number(op.permits||op.permessi||0),sick:Number(op.sick||op.malattie||0)};
  }
  function renderOperators(){
    var ops=readOperators(); window.__ceoOperatorsCache=ops;
    var grid=document.getElementById('operatorGrid');
    var payroll=document.getElementById('payrollRows');
    var ferie=document.getElementById('ferieRows');
    var totalPayroll=0;
    var totalWorked=0;
    var totalContract=0;
    var totalBalance=0;
    var totalEarned=0;
    grid.innerHTML=''; payroll.innerHTML=''; ferie.innerHTML='';
    var payrollTable=document.getElementById('payrollTable');
    if(payrollTable){payrollTable.innerHTML='<div class="payrollHead"><div>Operatore</div><div>Contratto</div><div>Ore</div><div>Saldo</div><div>Compenso</div><div>Stato</div></div>';}
    ops.forEach(function(op){
      var saldo=op.hours-op.contract;
      var comp=op.hours*10;
      totalPayroll+=op.contract*10;
      totalWorked+=op.hours;
      totalContract+=op.contract;
      totalBalance+=saldo;
      totalEarned+=comp;
      var card=document.createElement('div');
      card.className='opCard';
      card.innerHTML='<div class="opHeader"><div><div class="opName">'+escapeHtml(op.name)+'</div><div class="opRole">'+escapeHtml(op.site)+' · '+escapeHtml(op.role)+'</div></div><div class="badge">SAFE</div></div><div class="rows"><div class="row"><span>Ore mese</span><b>'+hours(op.hours)+'</b></div><div class="row"><span>Contratto</span><b>'+hours(op.contract)+'</b></div><div class="row"><span>Saldo</span><b class="'+(saldo<0?'warn':'ok')+'">'+hours(saldo)+'</b></div><div class="row"><span>Ferie residue</span><b>'+op.holiday+' gg</b></div><div class="row"><span>Permessi / Malattie</span><b>'+op.permits+' / '+op.sick+'</b></div></div><div class="actions"><button class="action primary" onclick="ceoOpenOperator(\''+jsString(op.name)+'\')">Apri Operator</button><button class="action green" onclick="ceoOpenPayroll(\''+jsString(op.name)+'\')">Payroll</button><button class="action gold" onclick="ceoOpenFerie(\''+jsString(op.name)+'\')">Ferie</button></div>';
      grid.appendChild(card);
      var p=document.createElement('div');
      p.className='row';
      p.innerHTML='<span>'+escapeHtml(op.name)+' · '+escapeHtml(op.site)+'</span><b>'+money(comp)+' / contratto '+money(op.contract*10)+'</b>';
      payroll.appendChild(p);
      if(payrollTable){
        var statusClass=saldo<-20?'statusDanger':(saldo<0?'statusWarn':'statusOk');
        var statusText=saldo<-20?'ATTENZIONE':(saldo<0?'DA COMPLETARE':'OK');
        var line=document.createElement('div');
        line.className='payrollLine';
        line.innerHTML='<div><div class="payrollName">'+escapeHtml(op.name)+'</div><div class="payrollSub">'+escapeHtml(op.site)+' · '+escapeHtml(op.role)+'</div></div><div>'+hours(op.contract)+'</div><div>'+hours(op.hours)+'</div><div class="'+statusClass+'">'+hours(saldo)+'</div><div>'+money(comp)+'</div><div class="'+statusClass+'">'+statusText+'</div>';
        payrollTable.appendChild(line);
      }
      var f=document.createElement('div');
      f.className='row';
      f.innerHTML='<span>'+escapeHtml(op.name)+'</span><b>'+op.holiday+' gg residui · permessi '+op.permits+' · malattie '+op.sick+'</b>';
      ferie.appendChild(f);
    });
    document.getElementById('kpiOps').textContent=String(ops.length);
    document.getElementById('kpiPayroll').textContent=money(totalPayroll);
    setText('payrollContractTotal',hours(totalContract));
    setText('payrollWorkedTotal',hours(totalWorked));
    setText('payrollBalanceTotal',hours(totalBalance));
    setText('payrollEarnedTotal',money(totalEarned));
  }
  function escapeHtml(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function jsString(v){return String(v).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
  function setText(id,value){var el=document.getElementById(id); if(el){el.textContent=value;}}
  window.ceoExportPayrollCsv=function(){
    var ops=window.__ceoOperatorsCache||readOperators();
    var rows=['Operatore;Sede;Contratto;Ore;Saldo;Compenso'];
    ops.forEach(function(op){var saldo=op.hours-op.contract; rows.push([op.name,op.site,hours(op.contract),hours(op.hours),hours(saldo),money(op.hours*10)].join(';'));});
    var blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ceo360_payroll_azienda.csv'; document.body.appendChild(a); a.click(); a.remove();
    toast('Export CSV Payroll creato');
  };
  window.ceoPrintPayroll=function(){toast('Bericht Payroll pronto per stampa'); setTimeout(function(){window.print();},250);};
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
    if(!op){toast('Operatore non trovato: '+name);return;}
    var saldo=op.hours-op.contract;
    var comp=op.hours*10;
    document.getElementById('modalOpTitle').textContent='Operator 360 — '+op.name;
    document.getElementById('modalOpSub').textContent=op.site+' · '+op.role+' · collegamento live CEO360B.1';
    document.getElementById('modalOpContent').innerHTML=
      '<div class="modalKpis">'+
        '<div class="modalKpi"><span>Ore mese</span><b>'+hours(op.hours)+'</b></div>'+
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
          '<div class="modalRow"><span>Ore riconosciute</span><b>'+hours(op.hours)+'</b></div>'+
          '<div class="modalRow"><span>Mancanti / Extra</span><b class="'+(saldo<0?'warn':'ok')+'">'+hours(saldo)+'</b></div>'+
          '<div class="modalRow"><span>Paga stimata</span><b>'+money(comp)+'</b></div>'+
        '</div><div class="modalActions"><button class="action green" onclick="ceoOpenPayroll(\''+jsString(op.name)+'\')">Apri Payroll</button><button class="action gold" onclick="ceoOpenFerie(\''+jsString(op.name)+'\')">Apri Ferie</button></div></div>'+
        '<div class="modalPanel"><h3>Azioni CEO</h3><div class="modalActions">'+
          '<button class="action primary" onclick="toast(\'Operator 360 '+jsString(op.name)+' pronto per deep link step successivo\')">Operator 360</button>'+
          '<button class="action" onclick="toast(\'Audit '+jsString(op.name)+' pronto\')">Audit</button>'+
          '<button class="action" onclick="toast(\'Correzione CEO '+jsString(op.name)+' nello step dedicato\')">Correzione CEO</button>'+
        '</div><div class="smallNote">Popup interno CEO: legge la card operatore senza uscire dalla cabina di comando. Nessuna modifica al core POS.</div></div>'+
      '</div>';
    document.getElementById('operatorModal').style.display='flex';
  };
  window.closeOperatorModal=function(){document.getElementById('operatorModal').style.display='none';};

  window.ceoOpenPayroll=function(name){showTab('payroll'); toast('Payroll · '+name);};
  window.ceoOpenFerie=function(name){showTab('ferie'); toast('Ferie · '+name);};
  window.goBack=function(){try{if(window.opener){window.close();return;}}catch(e){} if(history.length>1){history.back();}else{window.location.href='zlina_ready_centrale_pos.html';}};
  function toast(txt){var t=document.getElementById('toast');t.textContent=txt;t.style.display='block';clearTimeout(window.__ceoToast);window.__ceoToast=setTimeout(function(){t.style.display='none';},1800);}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeOperatorModal();}});
  document.getElementById('operatorModal').addEventListener('click',function(e){if(e.target===this){closeOperatorModal();}});
  renderOperators();
})();
