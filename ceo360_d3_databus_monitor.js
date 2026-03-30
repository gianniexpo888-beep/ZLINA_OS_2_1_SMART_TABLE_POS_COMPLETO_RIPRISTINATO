(function(){
  'use strict';
  var D3_VERSION='CEO360D.3';
  var BUS_KEY='zlina_ceo360_databus_v1';
  var WATCH_KEYS=[
    'marina_workers_v1',
    'zlina_operator360',
    'zlina_operators',
    'marina_shift_calendar_v203',
    'marina_turni_monthly_calendar_v207',
    'zlina_turni_operai_v1',
    'zlina_operator_shifts_v1',
    'zlina_operator_vacation_v1',
    'zlina_operator_events_op4_v1',
    BUS_KEY,
    'zlina_ceo360_databus_ping'
  ];
  function $(id){return document.getElementById(id);}
  function safeJson(key,fallback){
    try{
      var raw=localStorage.getItem(key);
      if(!raw)return fallback;
      return JSON.parse(raw);
    }catch(e){return fallback;}
  }
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fmtTime(iso){
    if(!iso)return '—';
    try{return new Date(iso).toLocaleString('it-IT');}catch(e){return String(iso);}
  }
  function fmtBytes(v){
    if(!v)return '0 B';
    if(v<1024)return v+' B';
    if(v<1024*1024)return (v/1024).toFixed(1)+' KB';
    return (v/1024/1024).toFixed(1)+' MB';
  }
  function readBus(){
    var bus=window.__ceoBus||safeJson(BUS_KEY,null);
    if(!bus||typeof bus!=='object')return null;
    return bus;
  }
  function calcQuality(bus){
    if(!bus)return {score:0,label:'Nessun bus',cls:'danger'};
    var ops=Array.isArray(bus.operators)?bus.operators:[];
    var score=0;
    if(ops.length)score+=30;
    if(bus.totals)score+=20;
    if(String(bus.source||'').toUpperCase().indexOf('LIVE')>=0)score+=25;
    if(Number(bus.totals&&bus.totals.recognized||0)>0)score+=15;
    if(Number(bus.totals&&bus.totals.events||0)>0)score+=10;
    if(score>=80)return {score:score,label:'Ottima',cls:'ok'};
    if(score>=50)return {score:score,label:'Parziale',cls:'warn'};
    return {score:score,label:'SAFE / Snapshot',cls:'warn'};
  }
  function storageRows(){
    return WATCH_KEYS.map(function(k){
      var raw='';
      try{raw=localStorage.getItem(k)||'';}catch(e){raw='';}
      var present=!!raw;
      var type='—', count='—';
      if(present){
        try{
          var parsed=JSON.parse(raw);
          if(Array.isArray(parsed)){type='Array';count=String(parsed.length);}
          else if(parsed&&typeof parsed==='object'){type='Object';count=String(Object.keys(parsed).length);}
          else {type=typeof parsed;count='1';}
        }catch(e){type='Text';count='1';}
      }
      return {key:k,present:present,type:type,count:count,size:raw.length};
    });
  }
  function ensureStyle(){
    if($('ceo360d3-style'))return;
    var css='\n#tab-databus .d3Grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:18px}\n#tab-databus .d3Kpi{border:1px solid rgba(120,160,255,.28);border-radius:18px;background:rgba(10,19,42,.86);padding:15px}\n#tab-databus .d3Kpi span{display:block;color:#b8c2dd;font-size:12px;text-transform:uppercase;letter-spacing:1px}\n#tab-databus .d3Kpi b{display:block;margin-top:8px;font-size:24px;color:#9dffae}\n#tab-databus .d3Kpi b.warn{color:#ffd65b}\n#tab-databus .d3Kpi b.danger{color:#ffaaa5}\n#tab-databus .d3Table{border:1px solid rgba(120,160,255,.22);border-radius:18px;overflow:hidden;background:rgba(5,12,30,.55)}\n#tab-databus .d3Head,#tab-databus .d3Line{display:grid;grid-template-columns:2.2fr .7fr .8fr .7fr .8fr;gap:10px;align-items:center;padding:12px 16px}\n#tab-databus .d3Head{background:rgba(120,160,255,.13);color:#b8c2dd;text-transform:uppercase;font-size:12px;letter-spacing:.8px}\n#tab-databus .d3Line{border-top:1px solid rgba(120,160,255,.14);font-size:14px}\n#tab-databus .pillOk{color:#9dffae}\n#tab-databus .pillWarn{color:#ffd65b}\n#tab-databus .d3Actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}\n@media(max-width:1100px){#tab-databus .d3Grid{grid-template-columns:1fr}#tab-databus .d3Head,#tab-databus .d3Line{grid-template-columns:1fr}}\n';
    var s=document.createElement('style');s.id='ceo360d3-style';s.textContent=css;document.head.appendChild(s);
  }
  function ensureTab(){
    if(!$('tab-databus')){
      var btn=document.createElement('button');
      btn.className='navBtn';
      btn.setAttribute('data-tab','databus');
      btn.textContent='Data Bus';
      btn.onclick=function(){ if(typeof window.showTab==='function')window.showTab('databus'); };
      var side=document.querySelector('.side'); if(side)side.appendChild(btn);
      var section=document.createElement('section');
      section.id='tab-databus';
      section.className='tab hidden';
      section.innerHTML=''+
        '<div class="panel"><h2>🧠 Data Bus Monitor — CEO360D.3</h2>'+
          '<div class="d3Grid">'+
            '<div class="d3Kpi"><span>Fonte</span><b id="d3Source">—</b></div>'+
            '<div class="d3Kpi"><span>Ultimo sync</span><b id="d3Updated">—</b></div>'+
            '<div class="d3Kpi"><span>Operatori</span><b id="d3Operators">0</b></div>'+
            '<div class="d3Kpi"><span>Qualità dati</span><b id="d3Quality">—</b></div>'+
            '<div class="d3Kpi"><span>Chiavi attive</span><b id="d3Keys">0</b></div>'+
          '</div>'+
          '<div class="d3Actions">'+
            '<button class="action primary" onclick="ceo360D3ForceRefresh()">Forza Sync</button>'+
            '<button class="action green" onclick="ceo360D3ExportBus()">Export DataBus JSON</button>'+
            '<button class="action gold" onclick="ceo360D3CopyReport()">Copia Diagnostica</button>'+
          '</div>'+
          '<p class="smallNote">D3 non modifica il core POS: controlla lo stato del Data Bus, le chiavi localStorage e la qualità dei dati live/snapshot.</p>'+
        '</div>'+
        '<div class="panel"><h2>Chiavi dati ZLINA</h2><div class="d3Table" id="d3StorageTable"></div></div>'+
        '<div class="panel"><h2>Operatori nel Data Bus</h2><div class="payrollTable" id="d3OperatorTable"></div></div>';
      var content=document.querySelector('.content'); if(content)content.appendChild(section);
    }
  }
  function renderStorageTable(){
    var el=$('d3StorageTable'); if(!el)return;
    var rows=storageRows();
    el.innerHTML='<div class="d3Head"><div>Chiave</div><div>Stato</div><div>Tipo</div><div>Record</div><div>Size</div></div>'+rows.map(function(r){
      return '<div class="d3Line"><div>'+esc(r.key)+'</div><div class="'+(r.present?'pillOk':'pillWarn')+'">'+(r.present?'OK':'vuota')+'</div><div>'+esc(r.type)+'</div><div>'+esc(r.count)+'</div><div>'+fmtBytes(r.size)+'</div></div>';
    }).join('');
    var active=rows.filter(function(r){return r.present;}).length;
    if($('d3Keys'))$('d3Keys').textContent=String(active)+'/'+String(rows.length);
  }
  function renderOperatorTable(bus){
    var el=$('d3OperatorTable'); if(!el)return;
    var ops=(bus&&Array.isArray(bus.operators))?bus.operators:[];
    if(!ops.length){el.innerHTML='<div class="payrollLine"><div>Nessun operatore nel Data Bus</div></div>';return;}
    el.innerHTML='<div class="payrollHead"><div>Operaio</div><div>Ore</div><div>Saldo</div><div>Ferie</div><div>Compenso</div><div>Fonte</div></div>'+ops.map(function(o){
      var bal=Number(o.balance||0); var hrs=Number(o.recognized||o.hours||0); var earn=Number(o.earned||0);
      return '<div class="payrollLine"><div><div class="payrollName">'+esc(o.name)+'</div><div class="payrollSub">'+esc(o.site||'')+' · '+esc(o.role||'')+'</div></div><div>'+hrs.toFixed(1)+'h</div><div class="'+(bal<0?'statusWarn':'statusOk')+'">'+bal.toFixed(1)+'h</div><div>'+esc(o.holiday||0)+' gg</div><div>€ '+earn.toFixed(2).replace('.',',')+'</div><div>'+esc(o.source||bus.source||'SAFE')+'</div></div>';
    }).join('');
  }
  function renderD3(){
    var bus=readBus();
    var q=calcQuality(bus);
    if($('d3Source'))$('d3Source').textContent=bus?(bus.source||'SAFE'):'—';
    if($('d3Updated'))$('d3Updated').textContent=bus?fmtTime(bus.updatedAt):'—';
    if($('d3Operators'))$('d3Operators').textContent=bus&&bus.totals?String(bus.totals.operators||0):'0';
    if($('d3Quality')){ $('d3Quality').textContent=q.label+' '+q.score+'%'; $('d3Quality').className=q.cls==='ok'?'':'warn'; }
    renderStorageTable();
    renderOperatorTable(bus);
    var sub=document.querySelector('.header .sub'); if(sub&&sub.textContent.indexOf('CEO360D.3')<0) sub.textContent='ZLINA SAFE4 · CEO360D.3 · Data Bus Monitor';
    document.title='ZLINA CEO 360D.3 — Data Bus Monitor';
  }
  window.ceo360D3ForceRefresh=function(){
    try{
      if(typeof window.showTab==='function')window.showTab('databus');
      // D2 aggiorna il bus ogni 5 secondi; qui forziamo lettura UI e salviamo timestamp diagnostico.
      localStorage.setItem('zlina_ceo360_d3_manual_sync',new Date().toISOString());
      renderD3();
      if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('storage'));
      var t=document.getElementById('toast'); if(t){t.textContent='Data Bus D3 aggiornato'; t.style.display='block'; setTimeout(function(){t.style.display='none';},1600);}
    }catch(e){alert('Errore sync D3: '+e.message);}
  };
  window.ceo360D3ExportBus=function(){
    var bus=readBus()||{error:'Data Bus non disponibile',at:new Date().toISOString()};
    var payload=JSON.stringify(bus,null,2);
    var blob=new Blob([payload],{type:'application/json;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ceo360_databus_snapshot.json'; document.body.appendChild(a); a.click(); a.remove();
  };
  window.ceo360D3CopyReport=function(){
    var bus=readBus(); var rows=storageRows();
    var txt='CEO360D.3 Diagnostic\nFonte: '+(bus?(bus.source||'SAFE'):'NO BUS')+'\nUpdated: '+(bus?(bus.updatedAt||''):'')+'\nOperatori: '+(bus&&bus.totals?bus.totals.operators:0)+'\nChiavi attive: '+rows.filter(function(r){return r.present;}).length+'/'+rows.length;
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt);}else{prompt('Copia diagnostica',txt);}
    var t=document.getElementById('toast'); if(t){t.textContent='Diagnostica copiata'; t.style.display='block'; setTimeout(function(){t.style.display='none';},1600);}
  };
  function boot(){ensureStyle();ensureTab();renderD3();setInterval(renderD3,5000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
