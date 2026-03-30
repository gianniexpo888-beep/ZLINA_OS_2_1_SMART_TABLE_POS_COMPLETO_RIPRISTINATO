(function(){
  'use strict';
  var BUS_KEY='zlina_ceo360_databus_v1';
  var BACKUP_KEY='zlina_ceo360_d4_last_good_snapshot';
  function $(id){return document.getElementById(id);}
  function safeJson(key,fb){try{var raw=localStorage.getItem(key); if(!raw)return fb; return JSON.parse(raw);}catch(e){return fb;}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function now(){return new Date().toISOString();}
  function toast(msg){var t=$('toast'); if(t){t.textContent=msg;t.style.display='block';setTimeout(function(){t.style.display='none';},1800);}else alert(msg);}
  function bus(){return window.__ceoBus||safeJson(BUS_KEY,null);}
  function validBus(b){return !!(b&&typeof b==='object'&&Array.isArray(b.operators)&&b.totals);}
  function score(b){
    if(!validBus(b))return {score:0,label:'Bus non valido',cls:'danger'};
    var s=30;
    if(b.operators.length>0)s+=20;
    if(Number(b.totals.contract||0)>0)s+=10;
    if(Number(b.totals.recognized||0)>0)s+=15;
    if(Number(b.totals.earned||0)>0)s+=10;
    if(String(b.source||'').toUpperCase().indexOf('LIVE')>=0)s+=15;
    if(s>=80)return {score:s,label:'Stabile',cls:'ok'};
    if(s>=50)return {score:s,label:'Parziale',cls:'warn'};
    return {score:s,label:'Da verificare',cls:'warn'};
  }
  function ensureStyle(){
    if($('ceo360d4-style'))return;
    var css='\n#tab-databus .d4Guard{border:1px solid rgba(57,255,20,.32);border-radius:18px;background:rgba(4,24,18,.42);padding:18px;margin-top:16px}\n#tab-databus .d4Guard h3{margin:0 0 12px;font-size:22px}\n#tab-databus .d4Grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:12px 0}\n#tab-databus .d4Box{border:1px solid rgba(120,160,255,.25);border-radius:16px;background:rgba(10,19,42,.80);padding:13px}\n#tab-databus .d4Box span{display:block;color:#b8c2dd;font-size:12px;text-transform:uppercase}\n#tab-databus .d4Box b{display:block;margin-top:7px;font-size:22px;color:#9dffae}\n#tab-databus .d4Box b.warn{color:#ffd65b}\n#tab-databus .d4Box b.danger{color:#ffaaa5}\n#tab-databus .d4Actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}\n#tab-databus .d4Log{font-size:13px;color:#b8c2dd;line-height:1.45;margin-top:10px}\n@media(max-width:1100px){#tab-databus .d4Grid{grid-template-columns:1fr}}\n';
    var s=document.createElement('style');s.id='ceo360d4-style';s.textContent=css;document.head.appendChild(s);
  }
  function ensureGuard(){
    if($('ceo360d4Guard'))return;
    var panel=document.querySelector('#tab-databus .panel');
    if(!panel)return;
    var div=document.createElement('div');
    div.id='ceo360d4Guard';
    div.className='d4Guard';
    div.innerHTML=''+
      '<h3>🛡 Data Bus Guard — CEO360D.4</h3>'+
      '<div class="d4Grid">'+
        '<div class="d4Box"><span>Stato bus</span><b id="d4Status">—</b></div>'+
        '<div class="d4Box"><span>Ultimo backup</span><b id="d4BackupAt">—</b></div>'+
        '<div class="d4Box"><span>Operatori backup</span><b id="d4BackupOps">0</b></div>'+
        '<div class="d4Box"><span>Modalità</span><b id="d4Mode">SAFE</b></div>'+
      '</div>'+
      '<div class="d4Actions">'+
        '<button class="action green" onclick="ceo360D4SaveSnapshot()">Salva snapshot buono</button>'+
        '<button class="action gold" onclick="ceo360D4RestoreSnapshot()">Ripristina snapshot</button>'+
        '<button class="action primary" onclick="ceo360D4ValidateNow()">Valida bus</button>'+
        '<button class="action" onclick="ceo360D4ExportGuard()">Export guard JSON</button>'+
      '</div>'+
      '<div class="d4Log" id="d4Log">D4 protegge CEO360: salva l\'ultimo Data Bus valido e permette ripristino SAFE se il browser file:// non condivide i dati live.</div>';
    panel.appendChild(div);
  }
  function backup(){return safeJson(BACKUP_KEY,null);}
  function render(){
    ensureStyle(); ensureGuard();
    var b=bus(); var q=score(b); var bak=backup();
    if($('d4Status')){$('d4Status').textContent=q.label+' '+q.score+'%'; $('d4Status').className=q.cls==='danger'?'danger':(q.cls==='warn'?'warn':'');}
    if($('d4BackupAt'))$('d4BackupAt').textContent=bak&&bak.savedAt?new Date(bak.savedAt).toLocaleString('it-IT'):'—';
    if($('d4BackupOps'))$('d4BackupOps').textContent=bak&&bak.bus&&Array.isArray(bak.bus.operators)?String(bak.bus.operators.length):'0';
    if($('d4Mode'))$('d4Mode').textContent=validBus(b)?(b.source||'LIVE/SAFE'):'NO BUS';
    var sub=document.querySelector('.header .sub'); if(sub)sub.textContent='ZLINA SAFE4 · CEO360D.4 · Data Bus Guard';
    var foot=document.querySelector('.footer div'); if(foot)foot.textContent='CEO360D.4 · Data Bus Guard SAFE · Core POS non modificato';
    document.title='ZLINA CEO 360D.4 — Data Bus Guard';
  }
  window.ceo360D4SaveSnapshot=function(){
    var b=bus();
    if(!validBus(b)){toast('Data Bus non valido: impossibile salvare snapshot');return;}
    var payload={savedAt:now(),bus:b,version:'CEO360D.4'};
    try{localStorage.setItem(BACKUP_KEY,JSON.stringify(payload));toast('Snapshot D4 salvato');render();}catch(e){alert('Errore salvataggio snapshot: '+e.message);}
  };
  window.ceo360D4RestoreSnapshot=function(){
    var bak=backup();
    if(!bak||!bak.bus){toast('Nessuno snapshot disponibile');return;}
    if(!confirm('Ripristinare lo snapshot Data Bus D4?'))return;
    try{localStorage.setItem(BUS_KEY,JSON.stringify(bak.bus));window.__ceoBus=bak.bus;localStorage.setItem('zlina_ceo360_databus_ping',String(Date.now()));toast('Snapshot D4 ripristinato');if(typeof window.ceo360D3ForceRefresh==='function')window.ceo360D3ForceRefresh();render();}catch(e){alert('Errore ripristino: '+e.message);}
  };
  window.ceo360D4ValidateNow=function(){
    var b=bus(); var q=score(b);
    if($('d4Log'))$('d4Log').innerHTML='Validazione: <b>'+esc(q.label)+' '+q.score+'%</b> · operatori: '+(b&&Array.isArray(b.operators)?b.operators.length:0)+' · aggiornato: '+esc(b&&b.updatedAt?new Date(b.updatedAt).toLocaleString('it-IT'):'—');
    toast('Validazione D4 completata');render();
  };
  window.ceo360D4ExportGuard=function(){
    var payload={version:'CEO360D.4',exportedAt:now(),currentBus:bus(),lastGoodSnapshot:backup()};
    var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ceo360_d4_guard_export.json';document.body.appendChild(a);a.click();a.remove();
  };
  function boot(){render();setInterval(render,5000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
