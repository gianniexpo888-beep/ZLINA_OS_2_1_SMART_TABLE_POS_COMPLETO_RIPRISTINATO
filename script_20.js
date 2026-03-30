
(function(){
  const K_TABLES='marina_sala_tables_v1';
  const K_ORDERS='marina_sala_orders_v1';
  let activeTable = localStorage.getItem('marina_sala_active_table') || '';
  let editMode=false, dragId=null, dragDx=0, dragDy=0, loadingTable=false;
  const DEFAULT_TABLES=[
    {id:'T01',x:105,y:145,seats:2,zone:'Finestra'},{id:'T02',x:190,y:125,seats:2,zone:'Finestra'},{id:'T03',x:280,y:110,seats:4,zone:'Finestra'},{id:'T04',x:375,y:105,seats:2,zone:'Finestra'},{id:'T05',x:470,y:105,seats:4,zone:'Finestra'},{id:'T06',x:565,y:110,seats:2,zone:'Finestra'},{id:'T07',x:660,y:125,seats:4,zone:'Finestra'},{id:'T08',x:755,y:145,seats:2,zone:'Finestra'},{id:'T09',x:845,y:175,seats:4,zone:'Finestra'},
    {id:'T10',x:185,y:305,seats:2,zone:'Centro'},{id:'T11',x:300,y:295,seats:4,zone:'Centro'},{id:'T12',x:415,y:295,seats:2,zone:'Centro'},{id:'T13',x:250,y:385,seats:4,zone:'Centro'},{id:'T14',x:365,y:385,seats:2,zone:'Centro'},{id:'T15',x:480,y:385,seats:4,zone:'Centro'},
    {id:'T16',x:185,y:535,seats:2,zone:'Interno'},{id:'T17',x:300,y:535,seats:4,zone:'Interno'},{id:'T18',x:415,y:535,seats:2,zone:'Interno'},{id:'T19',x:530,y:535,seats:4,zone:'Interno'},
    {id:'D01',x:930,y:385,seats:6,zone:'Divano'},{id:'D02',x:1030,y:385,seats:6,zone:'Divano'},{id:'D03',x:930,y:475,seats:6,zone:'Divano'},{id:'D04',x:1030,y:475,seats:6,zone:'Divano'}
  ];
  function load(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v));}
  function tables(){let t=load(K_TABLES,null); if(!Array.isArray(t)||!t.length){t=DEFAULT_TABLES; save(K_TABLES,t);} return t;}
  function setTables(t){save(K_TABLES,t||[]);}
  function orders(){return load(K_ORDERS,{});}
  function setOrders(o){save(K_ORDERS,o||{});}
  function money(v){try{return euro(v);}catch(e){return Number(v||0).toFixed(2).replace('.',',');}}
  function orderTotal(list){return (list||[]).reduce((s,x)=>s+((x&&x.haus)?0:Number(x&&x.price||0)),0);}
  function cloneCart(){try{return JSON.parse(JSON.stringify(window.cart||cart||[]));}catch(e){return [];}}
  function setCart(list){try{cart=Array.isArray(list)?JSON.parse(JSON.stringify(list)):[];}catch(e){cart=[];}}
  function saveCurrentTable(){
    if(loadingTable) return;
    if(!activeTable) return;
    const o=orders();
    const lines=cloneCart();
    const old=o[activeTable]||{};
    const oldHasOrder=(old.lines&&old.lines.length)||(old.openLines&&old.openLines.length)||(old.sentLines&&old.sentLines.length)||(old.sentLinesV142&&old.sentLinesV142.length)||(old.sentLinesV143&&old.sentLinesV143.length)||(old.sentLinesV151&&old.sentLinesV151.length)||old.sentAt||old.sentAtV143||old.sentAtV151;
    if(lines.length){
      // v15.2 LOGICA ZLINA: il carrello NON è lo storico del tavolo.
      // Se il tavolo ha già comande inviate, le righe nuove restano in pendingLines
      // e verranno inviate come FASE successiva; il conto storico resta in old.lines.
      if(oldHasOrder){
        o[activeTable]={...old,id:activeTable,status:old.status==='conto'?'conto':'occupato',pendingLines:lines,updatedAt:new Date().toISOString()};
      } else {
        o[activeTable]={...old,id:activeTable,status:'occupato',lines:[],pendingLines:lines,updatedAt:new Date().toISOString()};
      }
    } else if(oldHasOrder){
      // NON liberare automaticamente un tavolo già inviato.
      const keep={...old,id:activeTable,status:old.status||'occupato',updatedAt:new Date().toISOString()};
      delete keep.pendingLines;
      o[activeTable]=keep;
    } else {
      delete o[activeTable];
    }
    setOrders(o);
  }
  function loadTable(id){
    saveCurrentTable();
    activeTable=id;
    localStorage.setItem('marina_sala_active_table',id||'');
    const o=orders();
    loadingTable=true;
    // v15.2: entrando in un tavolo già inviato il carrello resta vuoto.
    // Si carica solo una bozza pending non ancora inviata, mai lo storico old.lines.
    setCart((o[id]&&o[id].pendingLines)||[]);
    loadingTable=false;
    try{renderComanda();}catch(e){}
    updateSalaHeader();
    renderSala();
  }
  function tableStatus(id){
    const o=orders()[id];
    const hasLocal=!!(o&&((o.lines||[]).length||(o.pendingLines||[]).length||(o.openLines||[]).length||(o.sentLines||[]).length||(o.sentLinesV142||[]).length||(o.sentLinesV143||[]).length||(o.sentLinesV151||[]).length));
    if(!hasLocal) return 'libero';
    if(o.status==='conto'||o.contoRequested===true) return 'conto';
    // v14.9: colori ispirati a Zlina: nuovo/preparazione/pronto/servito/conto.
    try{
      const all=[];
      ['zlina_kds','kdc_orders_v142'].forEach(k=>{ const arr=load(k,[]); if(Array.isArray(arr)) all.push(...arr); });
      const rel=all.filter(x=>String(x&&(x.table||x.salaTable||x.label||'')).trim()===String(id));
      if(rel.length){
        const sts=rel.map(x=>String(x.status||'new').toLowerCase());
        if(sts.some(x=>x==='new')) return 'nuovo';
        if(sts.some(x=>x==='preparing'||x==='preparazione')) return 'preparazione';
        if(sts.some(x=>x==='ready'||x==='pronto')) return 'pronto';
        if(sts.every(x=>x==='served'||x==='done'||x==='servito')) return 'servito';
      }
    }catch(e){}
    return 'occupato';
  }
  function updateSalaHeader(){ const v=document.getElementById('abholPanelValue'); const d=document.getElementById('abholPanelDisplay'); if(d&&v){ if(activeTable){ d.innerHTML='TAVOLO <span id="abholPanelValue" style="margin-left:14px">'+activeTable+'</span>'; } else { d.innerHTML='ABHOLNUMMER <span id="abholPanelValue" style="margin-left:14px">'+(window.abholNumber||abholNumber||0)+'</span>'; } } const lab=document.getElementById('salaActiveLabel'); if(lab) lab.textContent=activeTable||'Nessuno'; const inf=document.getElementById('salaActiveInfo'); if(inf){ const o=orders()[activeTable]||{}; const n=(o.lines||[]).length; inf.textContent=activeTable ? (n+' righe • '+money(orderTotal(o.lines))+' €') : 'Seleziona un tavolo per aprire/continuare ordine.'; } }
  function fillTableForm(t){ const $=id=>document.getElementById(id); if(!t) return; $('salaEditId').value=t.id||''; $('salaEditSeats').value=t.seats||2; $('salaEditZone').value=t.zone||''; $('salaEditNote').value=t.note||''; }
  window.openSalaRistorante=function(){
  try{ saveCurrentTable(); }catch(e){}
  try{
    if(window.parent && window.parent!==window && typeof window.parent.showModule==='function'){
      window.parent.showModule('sala');
      return;
    }
  }catch(e){}
  window.location.href='sala_aurich_os2.html';
};
  
window.zlinaSharedTableAPI={
  ordersKey:'marina_sala_orders_v1',
  activeKey:'marina_sala_active_table',
  getOrders:function(){
    try{return JSON.parse(localStorage.getItem(this.ordersKey)||'{}')}catch(e){return {}}
  },
  getTable:function(id){
    const all=this.getOrders();
    return all[String(id||'').trim().toUpperCase()]||null;
  },
  open:function(id){
    return window.zlinaOpenExternalTable ? window.zlinaOpenExternalTable(id) : false;
  }
};

window.zlinaOpenExternalTable=function(tableId){
  const id=String(tableId||'').trim().toUpperCase();
  if(!id) return false;
  try{
    loadTable(id);
    const oldOverlay=document.getElementById('salaRistoranteOverlay');
    if(oldOverlay) oldOverlay.classList.remove('open');
    return true;
  }catch(e){
    console.error('[ZLINA OS 2.1] apertura tavolo esterno fallita',e);
    return false;
  }
};
  window.closeSalaRistorante=function(){ saveCurrentTable(); document.getElementById('salaRistoranteOverlay').classList.remove('open'); };
  window.salaToggleEdit=function(){ editMode=!editMode; const b=document.getElementById('salaEditBtn'); if(b) b.textContent=editMode?'Fine modifica':'Modifica layout'; renderSala(); };
  window.salaSalvaLayout=function(){ saveCurrentTable(); setTables(tables()); alert('Sala salvata'); renderSala(); };
  window.salaNuovoTavolo=function(){ const t=tables(); let n=1; while(t.some(x=>x.id==='N'+String(n).padStart(2,'0'))) n++; const nt={id:'N'+String(n).padStart(2,'0'),x:620,y:540,seats:2,zone:'Nuovo'}; t.push(nt); setTables(t); activeTable=nt.id; fillTableForm(nt); renderSala(); };
  window.salaSalvaTavolo=function(){ const $=id=>document.getElementById(id); const old=activeTable; const id=String($('salaEditId').value||'').trim().toUpperCase(); if(!id){alert('ID tavolo obbligatorio');return;} const t=tables(); let idx=t.findIndex(x=>x.id===old); if(idx<0) idx=t.findIndex(x=>x.id===id); const rec={...(idx>=0?t[idx]:{}),id,seats:Number($('salaEditSeats').value||2),zone:$('salaEditZone').value||'Sala',note:$('salaEditNote').value||'',x:(idx>=0?t[idx].x:620),y:(idx>=0?t[idx].y:540)}; if(idx>=0) t[idx]=rec; else t.push(rec); if(old&&old!==id){ const o=orders(); if(o[old]){o[id]=o[old]; delete o[old]; setOrders(o);} } activeTable=id; localStorage.setItem('marina_sala_active_table',id); setTables(t); renderSala(); updateSalaHeader(); };
  window.salaEliminaTavolo=function(){ if(!activeTable) return; if(!confirm('Eliminare tavolo '+activeTable+'?')) return; setTables(tables().filter(x=>x.id!==activeTable)); const o=orders(); delete o[activeTable]; setOrders(o); activeTable=''; setCart([]); try{renderComanda();}catch(e){} renderSala(); updateSalaHeader(); };
  window.salaSetConto=function(){ if(!activeTable) return; saveCurrentTable(); const o=orders(); if(o[activeTable]){o[activeTable].status='conto'; setOrders(o);} renderSala(); updateSalaHeader(); };
  window.salaLiberaTavolo=function(){ if(!activeTable) return; if(!confirm('Liberare '+activeTable+' e svuotare ordine?')) return; const o=orders(); delete o[activeTable]; setOrders(o); setCart([]); try{renderComanda();}catch(e){} renderSala(); updateSalaHeader(); };
  window.renderSala=function(){ const map=document.getElementById('salaMap'); if(!map) return; map.querySelectorAll('.salaTable').forEach(x=>x.remove()); const ord=orders(); tables().forEach(t=>{ const el=document.createElement('div'); const st=tableStatus(t.id); el.className='salaTable '+st+(t.id===activeTable?' attivo':''); el.style.left=(t.x||0)+'px'; el.style.top=(t.y||0)+'px'; const rec=ord[t.id]||{}; const lines=[].concat(rec.lines||[], rec.pendingLines||[]); el.innerHTML='<div>'+t.id+'<small>'+((t.seats||2)+' posti')+'</small>'+(lines.length?'<small>'+money(orderTotal(lines))+' €</small>':'')+'</div>'; el.onclick=()=>{ if(!editMode) loadTable(t.id); else {activeTable=t.id; fillTableForm(t); renderSala(); updateSalaHeader();} }; el.onpointerdown=(ev)=>{ if(!editMode) return; dragId=t.id; const r=map.getBoundingClientRect(); dragDx=ev.clientX-r.left-(t.x||0); dragDy=ev.clientY-r.top-(t.y||0); el.setPointerCapture(ev.pointerId); }; el.onpointermove=(ev)=>{ if(!editMode||dragId!==t.id) return; const r=map.getBoundingClientRect(); t.x=Math.max(0,Math.min(r.width-80,ev.clientX-r.left-dragDx)); t.y=Math.max(0,Math.min(r.height-65,ev.clientY-r.top-dragDy)); el.style.left=t.x+'px'; el.style.top=t.y+'px'; }; el.onpointerup=()=>{ if(dragId===t.id){dragId=null; setTables(tables());} }; map.appendChild(el); }); const list=document.getElementById('salaOrderList'); if(list){ const rec=orders()[activeTable]||{}; const lines=[].concat(rec.lines||[], rec.pendingLines||cloneCart()||[]); list.innerHTML=lines.length?lines.map(x=>'<div class="salaListRow"><span>'+String(x.label||x.name||'')+'</span><b>'+money(x.price||0)+'</b></div>').join(''):'<div class="salaMuted">Ordine vuoto</div>'; } const tt=tables().find(x=>x.id===activeTable); if(tt) fillTableForm(tt); };
  // Patch functions without touching POS flow
  window.marinaSalaAPI = {
    getActive:function(){return activeTable || localStorage.getItem('marina_sala_active_table') || '';},
    setActive:function(id){activeTable=id||''; localStorage.setItem('marina_sala_active_table',activeTable); updateSalaHeader(); renderSala();},
    clearActive:function(){activeTable=''; localStorage.setItem('marina_sala_active_table',''); updateSalaHeader(); renderSala();},
    getOrders:function(){return orders();},
    setOrders:function(o){setOrders(o);},
    getOrder:function(id){return orders()[id]||null;},
    setOrder:function(id,order){const o=orders(); if(order){o[id]=order;} else {delete o[id];} setOrders(o); renderSala(); updateSalaHeader();},
    saveCurrent:function(){saveCurrentTable();},
    render:function(){renderSala(); updateSalaHeader();},
    money:money,
    orderTotal:orderTotal
  };
  const oldRender=window.renderComanda; if(typeof oldRender==='function'){ window.renderComanda=function(){ const r=oldRender.apply(this,arguments); updateSalaHeader(); if(activeTable&&!loadingTable) saveCurrentTable(); return r; }; }
  const oldConfirm=window.confirmIncassoBar; if(typeof oldConfirm==='function'){ window.confirmIncassoBar=function(){ const tid=activeTable; const r=oldConfirm.apply(this,arguments); if(tid){ const o=orders(); delete o[tid]; setOrders(o); activeTable=''; localStorage.setItem('marina_sala_active_table',''); updateSalaHeader(); renderSala(); } return r; }; }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(function(){ updateSalaHeader(); renderSala(); },300); });
})();
