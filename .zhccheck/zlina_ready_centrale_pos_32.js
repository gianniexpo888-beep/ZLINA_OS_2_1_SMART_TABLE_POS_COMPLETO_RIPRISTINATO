
(function(){
  if(window.__MANAGER_MOBILE_BERICHT_V179__) return;
  window.__MANAGER_MOBILE_BERICHT_V179__ = true;

  const KEY_MOVS='marina_inventory_movements_v1';
  const KEY_PRODUCTS='marina_inventory_products_v1';
  let lastManagerSnapshot=null;

  function safeJSON(v,fb){try{return JSON.parse(v||JSON.stringify(fb));}catch(e){return fb;}}
  function read(k,fb){return safeJSON(localStorage.getItem(k),fb);}
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim();}
  function eur(n){return Number(n||0).toLocaleString('it-IT',{style:'currency',currency:'EUR'});}
  function qty(n){return (Math.round(Number(n||0)*100)/100).toString().replace('.',',');}
  function startOfDay(d){const x=new Date(d);x.setHours(0,0,0,0);return x;}
  function endOfDay(d){const x=new Date(d);x.setHours(23,59,59,999);return x;}
  function movementDate(m){return new Date((m&&(m.at||m.createdAt||m.date||m.updatedAt))||0);}
  function isSale(m){const t=norm(m&&m.type), ref=String((m&&m.ref)||'').toUpperCase(), note=norm(m&&m.note);return t.includes('sale')||t.includes('vendita')||t.includes('scarico')||ref.startsWith('POS-')||note.includes('vendita pos')||note.includes('scarico automatico');}
  function isLoad(m){const t=norm(m&&m.type);return t.includes('load')||t.includes('carico')||t.includes('purchase')||t.includes('fornitore');}
  function valueOf(m,q){const direct=Number(m&&(m.saleValue||m.value||m.total)); if(direct) return direct; const unit=Number(m&&(m.salePrice||m.unitPrice||m.price)); return unit?unit*(q||Math.abs(Number(m.qty||0))):0;}
  function b64enc(obj){return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));}
  function escCSV(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}

  function collectForDay(dateISO){
    const d=dateISO?new Date(dateISO+'T00:00:00'):new Date();
    const start=startOfDay(d), end=endOfDay(d);
    const products=read(KEY_PRODUCTS,[]);
    const pmap=new Map(products.map(p=>[String(p.sku||''),p]));
    const movs=read(KEY_MOVS,[]).filter(m=>{const md=movementDate(m);return md>=start&&md<=end;});
    const sales=movs.filter(isSale);
    const loads=movs.filter(isLoad);
    const items=new Map(), cats=new Map();
    let totalQty=0,totalValue=0;
    sales.forEach(m=>{
      const q=Math.abs(Number(m.qty||m.quantity||0)); if(!q) return;
      const p=pmap.get(String(m.sku||''))||{};
      const name=String(m.name||m.label||p.name||p.menuName||m.sku||'Articolo');
      const cat=String(m.category||m.menuCategory||p.category||p.menuCategory||'Senza categoria');
      const val=valueOf(m,q);
      const key=String(m.sku||cat+'|'+name);
      const r=items.get(key)||{sku:String(m.sku||''),name,category:cat,qty:0,value:0,unit:m.unit||p.unit||'pz'};
      r.qty+=q; r.value+=val; items.set(key,r);
      const c=cats.get(cat)||{category:cat,qty:0,value:0}; c.qty+=q; c.value+=val; cats.set(cat,c);
      totalQty+=q; totalValue+=val;
    });
    const rows=Array.from(items.values()).sort((a,b)=>b.qty-a.qty||b.value-a.value||a.name.localeCompare(b.name));
    const catRows=Array.from(cats.values()).sort((a,b)=>b.value-a.value||b.qty-a.qty);
    const lowStock=products.filter(p=>Number(p.min||0)>0 && Number(p.qty||0)<=Number(p.min||0)).slice(0,25).map(p=>({sku:p.sku,name:p.name||p.menuName,qty:Number(p.qty||0),min:Number(p.min||0),unit:p.unit||'pz'}));
    const tablesObj=safeJSON(localStorage.getItem('zlina_tables'),{});
    const tables=Object.entries(tablesObj||{}).filter(([k,t])=>t&&t.open!==false&&(t.lines||[]).length).map(([id,t])=>({id:id,qty:(t.lines||[]).reduce((a,l)=>a+Number(l.qty||1),0),total:(t.lines||[]).reduce((a,l)=>a+Number(l.price||0)*Number(l.qty||1),0),contoRequested:!!t.contoRequested,lines:(t.lines||[]).slice(0,20)}));
    const kds=(safeJSON(localStorage.getItem('zlina_kds'),[])||[]).filter(o=>!['done','served','deleted','paid'].includes(String(o.status||''))).slice(-80);
    return {version:'manager_mobile_v18_2_live_server',createdAt:new Date().toISOString(),dateISO:(dateISO||new Date().toISOString().slice(0,10)),start:start.toISOString(),end:end.toISOString(),totals:{items:rows.length,qty:totalQty,value:totalValue,saleMovements:sales.length,loadMovements:loads.length},topSeller:rows.slice(0,50),pKombi:rows,categories:catRows,lowStock, tables, kds, movements:movs.slice(-80).reverse()};
  }

  function buildReportText(snap){
    let out='MARINA POS - MANAGER BERICHT\n';
    out+='Data: '+snap.dateISO+'\n';
    out+='Creato: '+new Date(snap.createdAt).toLocaleString('it-IT')+'\n';
    out+='================================\n';
    out+='CASSA / USCITE\n';
    out+='Incasso stimato: '+eur(snap.totals.value)+'\n';
    out+='Pezzi usciti: '+qty(snap.totals.qty)+'\n';
    out+='Articoli: '+snap.totals.items+'\n';
    out+='Movimenti vendita: '+snap.totals.saleMovements+'\n\n';
    out+='TOP SELLER\n';
    if(!snap.topSeller.length) out+='Nessuna vendita.\n';
    snap.topSeller.forEach((r,i)=>{out+=String(i+1).padStart(2,'0')+'. '+String(r.name).padEnd(24,' ').slice(0,24)+' '+String(qty(r.qty)+'x').padStart(8,' ')+' '+eur(r.value)+'\n';});
    out+='\nP-KOMBI / PRODOTTI USCITI\n';
    let last='';
    snap.pKombi.forEach(r=>{if(r.category!==last){last=r.category; out+='\n['+last+']\n';} out+='- '+String(r.name).padEnd(26,' ').slice(0,26)+' '+qty(r.qty)+'x\n';});
    out+='\nLOW STOCK\n';
    if(!snap.lowStock.length) out+='Nessun articolo sotto scorta.\n';
    snap.lowStock.forEach(r=>{out+='- '+r.name+': '+qty(r.qty)+' / min '+qty(r.min)+' '+(r.unit||'')+'\n';});
    return out;
  }

  function cleanHost(v){
    return String(v||'').trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'').replace(/:8080$/,'');
  }
  function managerHost(){
    const saved=cleanHost(localStorage.getItem('marina_manager_host_v1')||'');
    if(location.protocol === 'http:' || location.protocol === 'https:') return location.host.replace(/:8080$/,'');
    return saved || '192.168.1.44';
  }
  function managerBaseURL(){
    const fileName='manager_mobile_bericht.html';
    if(location.protocol === 'http:' || location.protocol === 'https:'){
      return location.href.replace(/[^\/]*$/, fileName).replace(/#.*$/,'');
    }
    return 'http://' + managerHost() + ':8080/' + fileName;
  }
  function managerURL(){
    // Link corto: il telefono legge i dati live da /api/latest del server locale.
    return managerBaseURL() + '?live=1&t=' + Date.now();
  }
  function fallbackSnapshotURL(snap){
    // Solo fallback se il server non è avviato. Non è usato nel QR perché rende il QR troppo denso.
    return managerBaseURL()+'#snapshot='+encodeURIComponent(b64enc(snap));
  }
  async function pushManagerSnapshot(snap){
    const status=document.getElementById('managerMobileQrStatus');
    const url=(location.protocol === 'file:' ? 'http://' + managerHost() + ':8080' : location.origin)+'/api/snapshot';
    try{
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snap)});
      if(!res.ok) throw new Error('HTTP '+res.status);
      if(status) status.textContent='Dati aggiornati sul server locale: '+new Date().toLocaleTimeString('it-IT');
      return true;
    }catch(e){
      if(status) status.textContent='Server non raggiunto: avvia START_MANAGER_SERVER.bat e controlla IP.';
      return false;
    }
  }
  function setManagerQR(link){
    const qr=document.getElementById('managerMobileQr');
    const cap=document.getElementById('managerMobileQrCaption');
    const warn=document.getElementById('managerMobileWarning');
    if(qr){
      // QR nitido da servizio esterno solo per generare immagine. Il contenuto è breve.
      qr.src='https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=20&ecc=M&data='+encodeURIComponent(link);
      qr.onerror=function(){
        // Fallback visivo: niente schermata vuota, l’indirizzo resta copiabile.
        qr.removeAttribute('src');
        qr.alt='QR non caricato: usa il link testuale';
      };
    }
    if(cap) cap.textContent='Scansiona dal telefono';
    if(warn){
      warn.style.display='block';
      warn.innerHTML='Avvia <b>START_MANAGER_SERVER.bat</b>. Il QR ora è corto e si aggiorna leggendo <b>/api/latest</b>. Se il QR non si carica, copia il link sotto.';
    }
  }
  window.refreshManagerMobileQR=async function(){
    const hostEl=document.getElementById('managerMobileHost');
    if(hostEl && hostEl.value.trim()) localStorage.setItem('marina_manager_host_v1', cleanHost(hostEl.value));
    const snap=collectForDay();
    lastManagerSnapshot=snap;
    await pushManagerSnapshot(snap);
    const link=managerURL();
    const linkEl=document.getElementById('managerMobileLink'); if(linkEl) linkEl.value=link;
    setManagerQR(link);
  };

  window.openManagerMobileBericht=function(){
    const snap=collectForDay();
    lastManagerSnapshot=snap;
    const text=buildReportText(snap);
    const hostEl=document.getElementById('managerMobileHost'); if(hostEl) hostEl.value=localStorage.getItem('marina_manager_host_v1')||'';
    const txtEl=document.getElementById('managerMobileText'); if(txtEl) txtEl.value=text;
    const ov=document.getElementById('managerMobileOverlay'); if(ov) ov.classList.add('show');
    setTimeout(()=>refreshManagerMobileQR(),50);
  };
  window.closeManagerMobileBericht=function(){const ov=document.getElementById('managerMobileOverlay'); if(ov) ov.classList.remove('show');};
  window.openManagerMobileWindow=function(){
    const snap=lastManagerSnapshot||collectForDay();
    pushManagerSnapshot(snap).then(()=>window.open(managerURL(),'_blank'));
  };
  window.copyManagerMobileReport=function(){
    const text=(document.getElementById('managerMobileText')||{}).value||buildReportText(lastManagerSnapshot||collectForDay());
    if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>alert('Bericht copiato'));
    else {prompt('Copia Bericht', text);}
  };
  window.shareManagerMobileReport=function(){
    const snap=lastManagerSnapshot||collectForDay();
    const text=buildReportText(snap);
    const url=managerURL();
    if(navigator.share){navigator.share({title:'Manager Bericht '+snap.dateISO,text:text,url:url}).catch(()=>{});} else {prompt('Copia e invia sul telefono', text+'\n\n'+url);}
  };
  window.downloadManagerMobileCSV=function(){
    const snap=lastManagerSnapshot||collectForDay();
    const lines=['categoria;sku;articolo;quantita;incasso'].concat(snap.pKombi.map(r=>[r.category,r.sku,r.name,r.qty,r.value].map(escCSV).join(';')));
    const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='manager-bericht-'+snap.dateISO+'.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };

  // === MANAGER MOBILE STABILE v18.4 ===
  // 1) il POS pubblica uno snapshot reale sul server locale;
  // 2) il telefono legge /api/latest;
  // 3) i comandi CONTROL dal telefono vengono messi in coda e il POS li applica.
  let __managerLastPush=0;
  let __managerLastCommandId=localStorage.getItem('marina_manager_last_command_id_v1')||'';

  async function managerServerPing(){
    try{
      const res=await fetch((location.protocol === 'file:' ? 'http://' + managerHost() + ':8080' : location.origin)+'/api/ping?ts=' + Date.now(), {cache:'no-store'});
      return !!(res && res.ok);
    }catch(e){ return false; }
  }

  async function pushManagerSnapshotAuto(force){
    const now=Date.now();
    if(!force && now-__managerLastPush<2500) return;
    __managerLastPush=now;
    try{ await pushManagerSnapshot(collectForDay()); }catch(e){}
  }

  function applyManagerCommand(cmd){
    if(!cmd || !cmd.action) return false;
    if(cmd.action === 'kds_status'){
      const orderId=String(cmd.orderId||cmd.kdsId||cmd.ticketId||cmd.id||'');
      const status=String(cmd.status||'');
      if(!orderId || !status) return false;
      const kds=safeJSON(localStorage.getItem('zlina_kds'),[]);
      let changed=false;
      kds.forEach(o=>{
        if(String(o.id)===orderId || String(o.ticketId||'')===orderId){
          o.status=status;
          o.updatedAt=new Date().toISOString();
          changed=true;
        }
      });
      if(changed){
        localStorage.setItem('zlina_kds', JSON.stringify(kds));
        try{ window.dispatchEvent(new StorageEvent('storage',{key:'zlina_kds'})); }catch(e){ try{ window.dispatchEvent(new Event('storage')); }catch(_){} }
        try{ if(typeof renderKDS==='function') renderKDS(); }catch(e){}
        try{ if(typeof renderTables==='function') renderTables(); }catch(e){}
        return true;
      }
    }
    return false;
  }

  async function pollManagerCommands(){
    try{
      const url=(location.protocol === 'file:' ? 'http://' + managerHost() + ':8080' : location.origin)+'/api/commands?after=' + encodeURIComponent(__managerLastCommandId) + '&ts=' + Date.now();
      const res=await fetch(url,{cache:'no-store'});
      if(!res.ok) return;
      const data=await res.json();
      const cmds=Array.isArray(data.commands)?data.commands:[];
      cmds.forEach(cmd=>{
        if(cmd && cmd.id){
          applyManagerCommand(cmd);
          __managerLastCommandId=String(cmd.id);
          localStorage.setItem('marina_manager_last_command_id_v1', __managerLastCommandId);
        }
      });
    }catch(e){}
  }

  function startManagerMobileStableBus(){
    setTimeout(()=>pushManagerSnapshotAuto(true),800);
    setInterval(()=>pushManagerSnapshotAuto(false),3000);
    setInterval(pollManagerCommands,1200);
    window.addEventListener('storage', ()=>pushManagerSnapshotAuto(true));
    document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) pushManagerSnapshotAuto(true); });
    managerServerPing().then(ok=>{
      const st=document.getElementById('managerMobileQrStatus');
      if(st && ok) st.textContent='Server Manager collegato: snapshot e comandi attivi';
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', startManagerMobileStableBus);
  else startManagerMobileStableBus();
})();
