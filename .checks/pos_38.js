
(function(){
  if(window.__MARINA_DELIVERY_ISOLATED__) return;
  window.__MARINA_DELIVERY_ISOLATED__=true;
  const LS_R='marina_delivery_riders_v1';
  const LS_O='marina_delivery_orders_v1';
  const LS_Z='marina_delivery_config_v1';
  // v21.8 micro fix: tutte le rotte delivery partono da Aurich Zentrum.
  const DELIVERY_HUB={name:'AURICH ZENTRUM',lat:53.46919,lng:7.48232,color:'#a855f7'};
  const ZONES={
    ZENTRUM:{name:'AURICH ZENTRUM',lat:53.46919,lng:7.48232,color:'#a855f7'},
    SANDHORST:{name:'SANDHORST',lat:53.4870,lng:7.4890,color:'#22c55e'},
    RAHE:{name:'RAHE',lat:53.4680,lng:7.4520,color:'#38bdf8'},
    POPENS:{name:'POPENS',lat:53.4530,lng:7.4880,color:'#f59e0b'},
    EXTUM:{name:'EXTUM',lat:53.4620,lng:7.5110,color:'#ec4899'},
    WALLE:{name:'WALLE',lat:53.4910,lng:7.4630,color:'#06b6d4'}
  };
  const LEGACY_ZONE_MAP={DORNUM:'ZENTRUM',HAGE:'SANDHORST',NORDEN:'ZENTRUM',AURICH:'ZENTRUM'};
  function normalizeZone(z){ z=String(z||'ZENTRUM').toUpperCase(); return ZONES[z]?z:(LEGACY_ZONE_MAP[z]||'ZENTRUM'); }
  function zoneOptions(selected){ selected=normalizeZone(selected); return Object.keys(ZONES).map(k=>`<option value="${k}" ${k===selected?'selected':''}>${ZONES[k].name}</option>`).join(''); }
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function load(k,f){return safeJSON(localStorage.getItem(k)||'',f)}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v)); try{window.dispatchEvent(new Event('storage'))}catch(e){}}
  function uid(p){return p+'-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*9999)}
  function now(){return new Date().toISOString()}
  function fmt(t){try{return new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
  function riders(){let r=load(LS_R,null); if(!Array.isArray(r)||!r.length){r=[{id:'BK-01',name:'Bike 01',phone:'',zone:'ZENTRUM',status:'available',lat:53.46919,lng:7.48232,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-02',name:'Bike 02',phone:'',zone:'SANDHORST',status:'available',lat:53.4870,lng:7.4890,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-03',name:'Bike 03',phone:'',zone:'RAHE',status:'available',lat:53.4680,lng:7.4520,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-04',name:'Bike 04',phone:'',zone:'POPENS',status:'available',lat:53.4530,lng:7.4880,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name}]; save(LS_R,r)} let changed=false; r.forEach(x=>{const nz=normalizeZone(x.zone); if(x.zone!==nz){x.zone=nz;changed=true} if(!x.base){x.base=DELIVERY_HUB.name;changed=true}}); if(changed)save(LS_R,r); return r}
  function orders(){let o=load(LS_O,[]); if(!Array.isArray(o)) o=[]; let changed=false; o.forEach(x=>{const nz=normalizeZone(x.zone); if(x.zone!==nz){x.zone=nz;changed=true} if(!x.originName){x.originName=DELIVERY_HUB.name;x.originLat=DELIVERY_HUB.lat;x.originLng=DELIVERY_HUB.lng;changed=true}}); if(changed)save(LS_O,o); return o}
  function kdsReady(){
    const keys=['zlina_kds','marina_kds_orders_v1','kds_orders','marina_kds'];
    let out=[];
    keys.forEach(k=>{ const arr=load(k,[]); if(Array.isArray(arr)) arr.forEach(o=>{ const st=String(o.status||o.state||'').toLowerCase(); const type=String(o.type||o.mode||o.channel||'').toLowerCase(); if((st.includes('ready')||st.includes('pronto')) && (type.includes('delivery')||o.delivery||o.address)){ out.push(o); } }); });
    const seen=new Set(); return out.filter(o=>{const id=String(o.id||o.orderId||JSON.stringify(o).slice(0,60)); if(seen.has(id)) return false; seen.add(id); return true;});
  }
  function ensureDom(){
    if(!document.getElementById('marinaDeliveryDoor')){
      const door=document.createElement('div'); door.id='marinaDeliveryDoor'; door.title='Delivery interno'; door.textContent=''; door.onclick=open; document.body.appendChild(door);
    }
    if(!document.getElementById('marinaDeliveryOverlay')){
      const ov=document.createElement('div'); ov.id='marinaDeliveryOverlay'; ov.innerHTML=`
        <div id="marinaDeliveryPanel" role="dialog" aria-label="Delivery Interno">
          <div class="mdi-head">
            <div><div class="mdi-title"><img src="bike_link_logo_round.png" style="width:34px;height:34px;border-radius:50%;vertical-align:middle;margin-right:8px;box-shadow:0 0 18px rgba(34,197,94,.55)"> BIKE LINK — AURICH DELIVERY HUB</div><div class="mdi-sub">Aurich Zentrum · Zentrum / Sandhorst / Rahe / Popens / Extum / Walle · GPS ready.</div></div>
            <div class="mdi-actions"><button class="mdi-btn green" id="mdiAuto">Auto assegna pronti</button><button class="mdi-btn orange" id="mdiNewOrder">+ Nuovo cliente</button><button class="mdi-btn blue" id="mdiNewRider">+ Rider</button><button class="mdi-btn" id="mdiClose">Chiudi</button></div>
          </div>
          <div class="mdi-body">
            <div class="mdi-stats"><div class="mdi-stat"><b id="mdiStatRiders">0</b><span>Fattorini attivi</span></div><div class="mdi-stat"><b id="mdiStatFree">0</b><span>Disponibili</span></div><div class="mdi-stat"><b id="mdiStatReady">0</b><span>Ordini pronti</span></div><div class="mdi-stat"><b id="mdiStatRun">0</b><span>In consegna</span></div><div class="mdi-stat"><b id="mdiStatDone">0</b><span>Completati oggi</span></div></div>
            <div class="mdi-main">
              <div class="mdi-card"><h3>🗺️ Mappa consegne attive</h3><div class="mdi-map" id="mdiMap"></div><div class="mdi-zonegrid" id="mdiZones"></div></div>
              <div class="mdi-card"><div class="mdi-tabs"><button class="mdi-tab active" data-tab="orders">Ordini</button><button class="mdi-tab" data-tab="riders">Rider Manager</button><button class="mdi-tab" data-tab="ready">KDC pronti</button></div><div class="mdi-list" id="mdiList"></div></div>
            </div>
          </div>
        </div>`; document.body.appendChild(ov);
      document.getElementById('mdiClose').onclick=close; document.getElementById('mdiAuto').onclick=autoAssign; document.getElementById('mdiNewOrder').onclick=()=>showClientForm(); document.getElementById('mdiNewRider').onclick=()=>showRiderForm();
      ov.addEventListener('click',e=>{ if(e.target===ov) close(); });
      ov.querySelectorAll('.mdi-tab').forEach(b=>b.onclick=()=>{ov.querySelectorAll('.mdi-tab').forEach(x=>x.classList.remove('active')); b.classList.add('active'); render(b.dataset.tab);});
    }
  }
  let map=null, markers=[];
  let activeZoneFilter=null;
  function loadLeaflet(cb){
    if(window.L && window.L.map) return cb();
    if(!document.getElementById('leaflet-css-mdi')){const l=document.createElement('link');l.id='leaflet-css-mdi';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l)}
    const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=cb;s.onerror=()=>cb();document.head.appendChild(s);
  }
  function open(){ensureDom();document.getElementById('marinaDeliveryOverlay').classList.add('open');render();setTimeout(initMap,100)}
  function close(){const o=document.getElementById('marinaDeliveryOverlay'); if(o)o.classList.remove('open')}
  function initMap(){ loadLeaflet(()=>{ const el=document.getElementById('mdiMap'); if(!el) return; if(!window.L){el.innerHTML='<div class="mdi-empty">Mappa online non disponibile. Delivery operativo in lista.</div>';return;} if(!map){map=L.map(el,{zoomControl:true}).setView([DELIVERY_HUB.lat,DELIVERY_HUB.lng],10); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map); L.circle([DELIVERY_HUB.lat,DELIVERY_HUB.lng],{radius:900,color:DELIVERY_HUB.color,fillColor:DELIVERY_HUB.color,fillOpacity:.20,weight:3}).addTo(map).bindTooltip('PARTENZA DELIVERY: '+DELIVERY_HUB.name); Object.values(ZONES).forEach(z=>{L.circle([z.lat,z.lng],{radius:3800,color:z.color,fillColor:z.color,fillOpacity:.12,weight:2}).addTo(map).bindTooltip(z.name);});} setTimeout(()=>map.invalidateSize(),100); paintMap(); }); }
  function paintMap(){ if(!map||!window.L)return; markers.forEach(m=>{try{map.removeLayer(m)}catch(e){}}); markers=[]; const hubIcon=L.divIcon({className:'',html:`<div style="font-size:30px;filter:drop-shadow(0 4px 8px #000)">🏁</div><div style="background:#020617;color:white;border:1px solid ${DELIVERY_HUB.color};border-radius:999px;padding:2px 8px;font-size:10px;font-weight:1000;white-space:nowrap">AURICH</div>`,iconSize:[64,58],iconAnchor:[32,29]}); markers.push(L.marker([DELIVERY_HUB.lat,DELIVERY_HUB.lng],{icon:hubIcon}).addTo(map).bindPopup('Partenza consegne<br>'+DELIVERY_HUB.name)); riders().forEach(r=>{const z=ZONES[r.zone]||ZONES.ZENTRUM; const lat=r.lat||DELIVERY_HUB.lat, lng=r.lng||DELIVERY_HUB.lng; const html=`<div style="width:34px;height:34px;border-radius:999px;background:radial-gradient(circle at 35% 25%,#93c5fd,#2563eb 55%,#0f172a 100%);border:2px solid ${r.status==='available'?'#39ff14':'#f59e0b'};box-shadow:0 0 14px rgba(56,189,248,.75),0 6px 12px #0008;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:1000">📍</div><div style="background:#020617;color:white;border:1px solid ${r.status==='available'?'#39ff14':'#f59e0b'};border-radius:999px;padding:2px 7px;font-size:10px;font-weight:900">${r.id}</div>`; const ic=L.divIcon({className:'',html,iconSize:[54,54],iconAnchor:[27,27]}); markers.push(L.marker([lat,lng],{icon:ic}).addTo(map).bindPopup(`${r.name}<br>Base: ${DELIVERY_HUB.name}<br>Zona: ${r.zone}<br>${r.status}`)); }); orders().filter(o=>o.status==='in_delivery').forEach(o=>{const z=ZONES[o.zone]||ZONES.ZENTRUM; const destLat=o.lat||z.lat+.01, destLng=o.lng||z.lng+.01; markers.push(L.polyline([[DELIVERY_HUB.lat,DELIVERY_HUB.lng],[destLat,destLng]],{color:DELIVERY_HUB.color,weight:4,opacity:.78,dashArray:'8,8'}).addTo(map).bindTooltip('Rotta da '+DELIVERY_HUB.name)); markers.push(L.circleMarker([destLat,destLng],{radius:10,color:'#ef4444',fillColor:'#ef4444',fillOpacity:.8}).addTo(map).bindPopup(`${o.customer||o.id}<br>Partenza: ${DELIVERY_HUB.name}<br>${o.address||''}`));}); }
  function setText(id,v){const e=document.getElementById(id); if(e)e.textContent=String(v)}
  function render(tab){ensureDom(); const r=riders(), o=orders(), ready=kdsReady(); const today=new Date().toISOString().slice(0,10); setText('mdiStatRiders',r.length); setText('mdiStatFree',r.filter(x=>x.status==='available').length); setText('mdiStatReady',ready.length); setText('mdiStatRun',o.filter(x=>x.status==='in_delivery').length); setText('mdiStatDone',o.filter(x=>String(x.completedAt||'').slice(0,10)===today).length); const zg=document.getElementById('mdiZones'); if(zg){ const zoneHtml=Object.keys(ZONES).map(k=>{ const z=ZONES[k]; const activeOrders=o.filter(x=>x.zone===k&&x.status!=='done'); const riderList=r.filter(x=>x.zone===k).map(x=>x.id).join(', ')||'---'; const color=z.color||'#38bdf8'; return `<div class="mdi-zone ${activeZoneFilter===k?'active':''}" onclick="window.MarinaDelivery.filterZone('${k}')"><div class="mdi-zone-top"><b>📍 ${k}</b><span class="mdi-zone-count" style="background:${activeOrders.length?color:'rgba(148,163,184,.28)'};color:${activeOrders.length?'#04130a':'#e5e7eb'}">${activeOrders.length}</span></div><span>Ordini attivi</span><div class="mdi-zone-rider">Rider: ${riderList}</div></div>`; }).join(''); const activeTotal=o.filter(x=>x.status!=='done').length; const running=o.filter(x=>x.status==='in_delivery').length; zg.innerHTML='<div class="mdi-livebar"><span>🚚 Attive: '+activeTotal+'</span><span>📦 Pronti: '+ready.length+'</span><span>🛵 In consegna: '+running+'</span><span>✅ Oggi: '+o.filter(x=>String(x.completedAt||'').slice(0,10)===today).length+'</span></div>'+zoneHtml; } const active=(document.querySelector('#marinaDeliveryOverlay .mdi-tab.active')||{}).dataset?.tab||tab||'orders'; const list=document.getElementById('mdiList'); if(!list)return; if(active==='riders'){ list.innerHTML='<div class="mdi-empty" style="padding:10px 12px"><b>🛵 RIDER MANAGER</b><br><span>Gestisci disponibilità rider prima del GPS live.</span></div>' + (r.map(x=>{ const st=x.status||'available'; const label=st==='available'?'🟢 Online':(st==='busy'?'🔵 In consegna':(st==='paused'?'🟡 Pausa':'🔴 Offline')); return `<div class="mdi-row ${st==='available'?'ready':'busy'}"><div class="mdi-row-title"><span>🛵 ${x.id} — ${x.name}</span><span class="mdi-rider-status ${st}">${label}</span></div><div class="mdi-small">Zona: ${x.zone} • Tel: ${x.phone||'senza telefono'} • completate oggi ${x.doneToday||0}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','available')">🟢 Online</button><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','paused')">🟡 Pausa</button><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','offline')">🔴 Offline</button></div></div>`; }).join('')||'<div class="mdi-empty">Nessun rider</div>'); }
    else if(active==='ready'){ list.innerHTML=ready.map((x,i)=>`<div class="mdi-row ready"><div class="mdi-row-title"><span>✅ ${x.table||x.label||x.id||('KDC '+(i+1))}</span><span class="mdi-pill">pronto</span></div><div class="mdi-small">${(x.lines||x.items||[]).slice(0,4).map(l=>(l.qty||1)+'x '+(l.name||l.label||'')).join(' · ')||'Ordine pronto'}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.importReady(${i})">Crea consegna</button></div></div>`).join('')||'<div class="mdi-empty">Nessun ordine delivery pronto in KDC</div>'; }
    else { const visible=o.filter(x=>x.status!=='done').filter(x=>!activeZoneFilter||x.zone===activeZoneFilter); list.innerHTML=(activeZoneFilter?`<div class="mdi-empty" style="padding:10px 12px">Filtro zona: <b>${activeZoneFilter}</b> <button class="mdi-mini" onclick="window.MarinaDelivery.filterZone(null)" style="margin-left:10px">Tutte</button></div>`:'') + (visible.map(x=>`<div class="mdi-row ${x.status==='in_delivery'?'busy':'ready'}"><div class="mdi-row-title"><span>📦 ${x.customer||x.id}</span><span class="mdi-pill">${x.status}</span></div><div class="mdi-small">${ZONES[x.zone]?.name||x.zone} • ${x.address||'indirizzo non inserito'} • ${x.clientLocation?'📍 posizione OK • ':''}${x.riderId?'Rider '+x.riderId:'non assegnato'} • ${fmt(x.createdAt)}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.assignDialog('${x.id}')">Assegna rider</button><button class="mdi-mini" onclick="window.MarinaDelivery.done('${x.id}')">Consegnata</button><button class="mdi-mini" onclick="window.MarinaDelivery.remove('${x.id}')">Elimina</button></div></div>`).join('')||'<div class="mdi-empty">Nessuna consegna interna</div>'); }
    paintMap(); }
  const LS_CLIENTS='zlina_delivery_clienti_v1';
  const LS_GECAS_CLIENTS='gecas_clienti';
  function normPhone(v){return String(v||'').replace(/[^0-9+]/g,'').replace(/^00/,'+');}
  function clientFullName(c){return String(((c.nome||'')+' '+(c.cognome||'')).trim() || c.name || c.customer || '');}
  function splitName(full){ const parts=String(full||'').trim().split(/\s+/).filter(Boolean); return {nome:parts[0]||'',cognome:parts.slice(1).join(' ')}; }
  function deliveryClients(){
    const local=load(LS_CLIENTS,[]); const gecas=load(LS_GECAS_CLIENTS,[]); const map={};
    if(Array.isArray(gecas)) gecas.forEach(c=>{ const ph=normPhone(c.telefono||c.phone); if(ph) map[ph]={id:c.id||uid('CLI'),codiceCliente:c.tessera||'',nome:c.nome||'',cognome:c.cognome||'',telefono:c.telefono||'',email:c.email||'',indirizzo:c.indirizzo||'',zonaAurich:normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'),posizioneMaps:c.posizioneMaps||c.clientLocation||'',note:c.note||'',source:'GECAS',storicoConsegne:[]}; });
    if(Array.isArray(local)) local.forEach(c=>{ const ph=normPhone(c.telefono||c.phone); if(ph) map[ph]={...(map[ph]||{}),...c,telefono:c.telefono||c.phone||ph,source:c.source||map[ph]?.source||'ZLINA'}; });
    return Object.values(map);
  }
  function customerMetrics(c){
    const hist=Array.isArray(c.storicoConsegne)?c.storicoConsegne:[];
    const realHist=hist.filter(h=>String(h.id||'')!=='CLIENTE-MANUALE');
    const ord=Number(c.ordini_totali||c.ordiniTotali||realHist.length||0);
    const spend=Number(c.spesa_totale||c.spesaTotale||realHist.reduce((a,h)=>a+Number(h.total||0),0)||0);
    const points=Number(c.punti||Math.floor(spend)||0);
    const level=points>=5000?'LEGEND':points>=2500?'VIP PLUS':points>=1000?'VIP':points>=500?'GOLD':points>=250?'SILVER':'BRONZE';
    return {ord,spend,points,level,hist:realHist};
  }
  function loyaltyLevels(){
    return [
      {name:'BRONZE',min:0,coupon:0,months:0,free:false},
      {name:'SILVER',min:250,coupon:10,months:6,free:false,code:'SILVER10'},
      {name:'GOLD',min:500,coupon:30,months:6,free:false,code:'GOLD30'},
      {name:'VIP',min:1000,coupon:50,months:12,free:true,code:'VIP50'},
      {name:'VIP PLUS',min:2500,coupon:150,months:12,free:true,code:'VIP150'},
      {name:'LEGEND',min:5000,coupon:300,months:12,free:true,code:'LEGEND300'}
    ];
  }
  function customerFidelityInfo(points){
    points=Number(points||0);
    const levels=loyaltyLevels();
    let cur=levels[0];
    for(const l of levels){ if(points>=l.min) cur=l; }
    const next=levels.find(l=>l.min>points)||null;
    const prevMin=cur.min||0;
    const nextMin=next?next.min:cur.min;
    const progress=next?Math.max(0,Math.min(100,Math.round(((points-prevMin)/(nextMin-prevMin))*100))):100;
    return {level:cur.name,current:cur,next:next?.min||null,nextName:next?.name||'MAX',nextMissing:next?Math.max(0,next.min-points):0,progress,freeDelivery:points>=1000};
  }
  function addMonthsISO(date, months){ const d=new Date(date||Date.now()); d.setMonth(d.getMonth()+months); return d.toISOString(); }
  function customerCoupons(c){
    const m=customerMetrics(c); const codeBase=String(c.codiceCliente||c.id||'000000').replace(/[^A-Z0-9]/gi,'').slice(-6).toUpperCase();
    const now=new Date();
    return loyaltyLevels().filter(l=>l.coupon>0 && m.points>=l.min).map(l=>{
      const emitted=c.dataRegistrazione||new Date().toISOString();
      const expires=addMonthsISO(emitted,l.months);
      return {level:l.name,code:`${l.code}-${codeBase}`,value:l.coupon,months:l.months,emitted,expires,active:new Date(expires)>=now};
    });
  }
  function renderLoyaltyEngineBox(c){
    const m=customerMetrics(c); const f=customerFidelityInfo(m.points); const coupons=customerCoupons(c);
    const nextText=f.next?`${f.nextMissing} € mancanti a ${f.nextName}`:'Livello massimo raggiunto';
    const wallet=coupons.length?coupons.map(cp=>`<div class="customerCouponRow"><div><div class="code">${escapeHtml(cp.code)}</div><div class="sub">${escapeHtml(cp.level)} · validità ${cp.months} mesi · scade ${new Date(cp.expires).toLocaleDateString('it-IT')}</div></div><div class="value">${fmtEuro(cp.value)}</div><div class="state">${cp.active?'ATTIVO':'SCADUTO'}</div></div>`).join(''):'<div class="customerTopEmpty">Nessun coupon ancora disponibile. I coupon vengono generati automaticamente al raggiungimento soglia.</div>';
    const rules=loyaltyLevels().filter(l=>l.coupon>0).map(l=>`<div class="customerLoyaltyRule ${m.points>=l.min?'ok':''}">${l.min}€ → ${l.coupon}€${l.free?' + Free Delivery':''}<br><span>${l.months} mesi</span></div>`).join('');
    return `<div class="customerLoyaltyBox"><div class="customerLoyaltyHead"><b>🚀 Loyalty Engine Unlimited</b><span>1 € = 1 punto · punti senza scadenza</span></div><div class="customerLoyaltyGrid"><div class="customerLoyaltyKpi"><span>Livello</span><b>${escapeHtml(f.level)}</b></div><div class="customerLoyaltyKpi"><span>Punti</span><b>${m.points}</b></div><div class="customerLoyaltyKpi"><span>Spesa totale</span><b>${fmtEuro(m.spend)}</b></div><div class="customerLoyaltyKpi free"><span>Free Delivery</span><b>${f.freeDelivery?'ATTIVO':'NO'}</b></div></div><div class="customerLoyaltyProgress"><span style="width:${f.progress}%"></span></div><div class="customerLoyaltyNote">${escapeHtml(nextText)} · i punti continuano oltre 5000.</div><div class="customerWallet"><div class="customerWalletTitle">🎁 Wallet Premi / Coupon</div>${wallet}</div><div class="customerLoyaltyRules">${rules}</div></div>`;
  }

  function physicalCardBaseId(c){
    const raw=String(c.codiceCliente||c.id||'000001').replace(/[^0-9]/g,'')||'1';
    return 'ZLC-'+String(raw).slice(-6).padStart(6,'0');
  }
  function physicalCardInfo(c){
    const m=customerMetrics(c);
    const card=c.physicalCard||{};
    const eligible=m.points>=250;
    const status=!eligible?'NON IDONEA':(card.status||'IDONEA');
    return {eligible,status,cardId:card.cardId||physicalCardBaseId(c),card,m};
  }
  function updatePhysicalCard(clienteId, action){
    const current=deliveryClients().find(x=>String(x.id)===String(clienteId));
    if(!current){alert('Cliente non trovato');return;}
    const phone=normPhone(current.telefono||current.phone);
    let list=load(LS_CLIENTS,[]);
    let idx=list.findIndex(c=>String(c.id)===String(clienteId) || (phone&&normPhone(c.telefono)===phone));
    let rec=idx>=0?{...list[idx]}:{...current,id:current.id||uid('CLI')};
    const info=physicalCardInfo(rec);
    if(!info.eligible){alert('Card fisica disponibile da 250 punti / 250 € spesi.');return;}
    const nowIso=now();
    const old=rec.physicalCard||{};
    let status=old.status||'IDONEA';
    if(action==='generate') status='DA SPEDIRE';
    if(action==='delivered') status='CONSEGNATA';
    if(action==='activate') status='ATTIVA';
    if(action==='scan') status=old.status||'ATTIVA';
    if(action==='rider_request') status='RICHIESTA RIDER';
    rec.physicalCard={...old,cardId:old.cardId||info.cardId,status:status,requestDate:old.requestDate||nowIso,issueDate:old.issueDate||(action==='generate'?nowIso:''),deliveryAddress:rec.indirizzo||old.deliveryAddress||'',deliveredAt:action==='delivered'?(nowIso):(old.deliveredAt||''),activatedAt:action==='activate'?(nowIso):(old.activatedAt||''),lastScan:(action==='scan'||action==='activate')?nowIso:(old.lastScan||''),updateMethod:action==='rider_request'?'RIDER':(old.updateMethod||'HUB')};
    if(idx>=0) list[idx]=rec; else list.push(rec);
    save(LS_CLIENTS,list);
    selectClienteBericht(rec.id);
  }
  function renderPhysicalCardBox(c){
    const info=physicalCardInfo(c); const pc=info.card||{}; const status=info.status;
    const statusClass=!info.eligible?'off':(status==='ATTIVA'?'ok':'warn');
    const eligibleText=info.eligible?'Card fisica sbloccata':'Sblocco a 250 punti / 250 €';
    const scan=pc.lastScan?new Date(pc.lastScan).toLocaleString('it-IT'):'mai';
    const issue=pc.issueDate?new Date(pc.issueDate).toLocaleDateString('it-IT'):'-';
    const delivered=pc.deliveredAt?new Date(pc.deliveredAt).toLocaleDateString('it-IT'):'-';
    return `<div class="customerPhysicalCardBox"><div class="customerPhysicalHead"><div><b>💳 ZLINA PHYSICAL CARD ENGINE</b><span>${escapeHtml(eligibleText)} · la card identifica il cliente, i dati restano in ZLINA.</span></div><div class="customerPhysicalStatus ${statusClass}">${escapeHtml(status)}</div></div><div class="customerPlasticCard"><div class="plasticBrand">ZLINA AURICH</div><div class="plasticSub">Customer Card fisica</div><div class="plasticCode">${escapeHtml(info.cardId)}</div><div class="plasticName">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="plasticQr" title="QR cliente ${escapeHtml(info.cardId)}"></div></div><div class="customerPhysicalGrid"><div class="physicalKV"><span>Card ID</span><b>${escapeHtml(info.cardId)}</b></div><div class="physicalKV"><span>Stato</span><b>${escapeHtml(status)}</b></div><div class="physicalKV"><span>Emissione</span><b>${escapeHtml(issue)}</b></div><div class="physicalKV"><span>Consegna</span><b>${escapeHtml(delivered)}</b></div><div class="physicalKV"><span>Ultima scansione</span><b>${escapeHtml(scan)}</b></div><div class="physicalKV"><span>Metodo update</span><b>${escapeHtml(pc.updateMethod||'HUB / RIDER')}</b></div></div><div class="physicalActions"><button class="gold" onclick="updatePhysicalCard('${c.id}','generate')">📦 Genera card</button><button class="blue" onclick="updatePhysicalCard('${c.id}','rider_request')">🚚 Richiesta rider</button><button onclick="updatePhysicalCard('${c.id}','delivered')">✅ Consegnata</button><button class="green" onclick="updatePhysicalCard('${c.id}','activate')">🟢 Attiva</button><button onclick="updatePhysicalCard('${c.id}','scan')">📲 Scan hub</button></div><div class="physicalHint"><strong>Regola:</strong> la card fisica è gratuita dopo 250 punti. La plastica contiene solo ID/QR cliente; punti, coupon, free delivery e storico vengono aggiornati nel Customer 360 dopo ogni pagamento.</div></div>`;
  }

  function renderFidelityCard(c){ return renderLoyaltyEngineBox(c); }
  function copyPromoText(clienteId,type){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); if(!c)return;
    const name=(c.nome||clientFullName(c)||'cliente').split(' ')[0];
    const msg=type==='vip'?`Ciao ${name}, sei cliente VIP ZLINA. Abbiamo una promo speciale per te sul prossimo ordine Bike Link Aurich.`:(type==='15'?`Ciao ${name}, hai una promo ZLINA da 15€ valida sul prossimo ordine. Rispondi a questo messaggio per usarla.`:`Ciao ${name}, hai una promo ZLINA da 5€ valida sul prossimo ordine. Rispondi a questo messaggio per usarla.`);
    try{navigator.clipboard.writeText(msg); alert('Messaggio promo copiato negli appunti.');}catch(e){prompt('Copia messaggio promo:',msg)}
  }
  window.copyPromoText=copyPromoText;
  function fmtEuro(n){return Number(n||0).toFixed(2).replace('.',',')+' €';}
  function orderItemsFromAny(o){
    const src=o?.items||o?.lines||o?.prodotti||o?.cart||[];
    if(!Array.isArray(src)) return [];
    return src.map(x=>({
      qty:Number(x.qty||x.quantita||x.quantity||1),
      name:String(x.name||x.label||x.articolo||x.title||'Prodotto'),
      price:Number(x.price||x.prezzo||x.total||x.value||0)
    }));
  }
  function orderTotalFromAny(o, items){
    const t=Number(o?.total||o?.totale||o?.amount||o?.value||0);
    if(t) return t;
    return (items||[]).reduce((a,x)=>a+Number(x.price||0)*Number(x.qty||1),0);
  }
  function escapeHtml(v){return String(v??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));}
  function openCustomerHistoryDetail(clienteId, histIndex){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); if(!c)return;
    const m=customerMetrics(c); const h=m.hist[Number(histIndex)]; if(!h)return;
    const items=Array.isArray(h.items)?h.items:[];
    const rows=items.length?items.map(it=>`<div class="clienteHistoryLine"><span>${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}</span><b>${fmtEuro(Number(it.price||0)*Number(it.qty||1))}</b></div>`).join(''):'<div class="clienteHistoryLine">Nessun prodotto salvato in questo ordine</div>';
    const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0);
    const payment=h.payment||h.metodoPagamento||h.payMode||h.pagamento||'Non indicato';
    const operatore=h.operator||h.operatore||h.cashier||'ZLINA';
    const rider=h.riderId||h.rider||'-';
    modal('📜 Dettaglio ordine Customer 360',`<div class="clienteCardBig"><div class="customerOrderDetailHead"><div><h3>${escapeHtml(h.id||'Ordine')} · ${escapeHtml(h.canale||'DELIVERY')}</h3><div style="color:#aeb9d5;font-weight:900">${escapeHtml(clientFullName(c))} · ${h.data?new Date(h.data).toLocaleString('it-IT'):'-'}</div></div><div class="customerOrderTotal">${fmtEuro(h.total||0)}</div></div><div class="customerOrderGrid"><div class="clienteKV"><span>Zona</span><b>${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'-')}</b></div><div class="clienteKV"><span>Prodotti</span><b>${cnt}</b></div><div class="clienteKV"><span>Pagamento</span><b>${escapeHtml(payment)}</b></div><div class="clienteKV"><span>Operatore</span><b>${escapeHtml(operatore)}</b></div><div class="clienteKV"><span>Rider</span><b>${escapeHtml(rider)}</b></div><div class="clienteKV"><span>Stato</span><b>${escapeHtml(h.status||'salvato')}</b></div></div><h3 style="margin-top:14px">Prodotti acquistati</h3>${rows}${h.note?`<div class="clienteKV" style="margin-top:14px"><span>Note</span><b>${escapeHtml(h.note)}</b></div>`:''}</div>`,null);
    const btn=document.getElementById('mdiSave'); if(btn) btn.style.display='none';
  }
  window.openCustomerHistoryDetail=openCustomerHistoryDetail;
  function findClientByPhone(phone){ const ph=normPhone(phone); if(!ph) return null; return deliveryClients().find(c=>normPhone(c.telefono||c.phone)===ph || normPhone(c.telefono||c.phone).endsWith(ph) || ph.endsWith(normPhone(c.telefono||c.phone))); }
  function fillClient(c){ if(!c)return; const name=clientFullName(c); const z=normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'); if(document.getElementById('mdiCustomer')) document.getElementById('mdiCustomer').value=name; if(document.getElementById('mdiPhone')) document.getElementById('mdiPhone').value=c.telefono||c.phone||''; if(document.getElementById('mdiAddress')) document.getElementById('mdiAddress').value=c.indirizzo||c.address||''; if(document.getElementById('mdiClientLocation')) document.getElementById('mdiClientLocation').value=c.posizioneMaps||c.clientLocation||''; if(document.getElementById('mdiZone')) document.getElementById('mdiZone').value=z; if(document.getElementById('mdiNote') && c.note && !document.getElementById('mdiNote').value) document.getElementById('mdiNote').value=c.note; const box=document.getElementById('mdiClientHint'); if(box){ box.className='mdi-client-hint ok'; box.innerHTML='✅ Cliente trovato '+(c.source==='GECAS'?'da GECAS':'in ZLINA')+': <b>'+name+'</b>'; } }
  function setupClientAutocomplete(){
    const ph=document.getElementById('mdiPhone'), name=document.getElementById('mdiCustomer');
    const list=document.getElementById('mdiClientiDatalist'); if(list){ list.innerHTML=deliveryClients().slice(0,250).map(c=>`<option value="${String(c.telefono||'').replace(/"/g,'&quot;')}">${clientFullName(c)} — ${c.indirizzo||''}</option>`).join(''); }
    function lookup(){ const c=findClientByPhone(ph&&ph.value); if(c) fillClient(c); }
    if(ph){ ph.setAttribute('list','mdiClientiDatalist'); ph.addEventListener('change',lookup); ph.addEventListener('blur',lookup); ph.addEventListener('input',()=>{ const c=findClientByPhone(ph.value); if(c && normPhone(ph.value).length>=5) fillClient(c); }); }
    if(name){ name.addEventListener('blur',()=>{ if(ph && ph.value) lookup(); }); }
  }
  function lookupClientFromForm(){
    const ph=val('mdiPhone'); const box=document.getElementById('mdiClientHint');
    const c=findClientByPhone(ph);
    if(c){ fillClient(c); if(box){box.className='mdi-client-hint ok';} return c; }
    if(box){ box.className='mdi-client-hint warn'; box.innerHTML='⚠️ Cliente non trovato: compila i dati e premi <b>+ Salva cliente</b>'; }
    return null;
  }
  function saveClientNowFromForm(){
    const phone=val('mdiPhone'); const name=val('mdiCustomer');
    const box=document.getElementById('mdiClientHint');
    if(!normPhone(phone)){ if(box){box.className='mdi-client-hint warn'; box.textContent='⚠️ Inserisci prima un telefono valido';} return; }
    if(!name){ if(box){box.className='mdi-client-hint warn'; box.textContent='⚠️ Inserisci nome cliente';} return; }
    const z=normalizeZone(val('mdiZone')||'ZENTRUM');
    saveDeliveryClientFromForm({id:'CLIENTE-MANUALE',customer:name,phone:phone,address:val('mdiAddress'),clientLocation:val('mdiClientLocation'),zone:z,note:val('mdiNote'),createdAt:now(),total:0});
    setupClientAutocomplete();
    const c=findClientByPhone(phone);
    if(c) fillClient(c);
    if(box){ box.className='mdi-client-hint ok'; box.innerHTML='✅ Cliente salvato / aggiornato in rubrica ZLINA'; }
  }
  function saveDeliveryClientFromForm(order){
    const phone=normPhone(order.phone); if(!phone) return;
    const full=String(order.customer||'').trim(); const sn=splitName(full); const list=load(LS_CLIENTS,[]); const idx=list.findIndex(c=>normPhone(c.telefono)===phone);
    const old=idx>=0?list[idx]:{};
    const isRealOrder=String(order.id||'')!=='CLIENTE-MANUALE' && String(order.id||'').trim();
    const oldHist=Array.isArray(old.storicoConsegne)?old.storicoConsegne:[];
    const cleanItems=orderItemsFromAny(order);
    const orderTotal=orderTotalFromAny(order, cleanItems);
    const historyRecord={
      id:order.id,
      data:order.createdAt||now(),
      canale:order.canale||order.channel||'DELIVERY',
      zone:order.zone,
      total:Number(orderTotal||0),
      status:order.status||'ready_for_dispatch',
      sourceOrderId:order.sourceOrderId||order.kdcId||'',
      payment:order.payment||'',
      items:cleanItems
    };
    const newHist=isRealOrder?[...oldHist.filter(h=>String(h.id)!==String(order.id)),historyRecord]:oldHist;
    const spesa=newHist.reduce((a,h)=>a+Number(h.total||0),0);
    const punti=Math.floor(spesa);
    const livello=punti>=5000?'LEGEND':punti>=2500?'VIP PLUS':punti>=1000?'VIP':punti>=500?'GOLD':punti>=250?'SILVER':'BRONZE';
    const rec={...old,
      id:old.id||uid('CLI'),
      codiceCliente:old.codiceCliente||('ZL-'+String(list.length+1).padStart(6,'0')),
      nome:sn.nome||old.nome||full,
      cognome:sn.cognome||old.cognome||'',
      telefono:order.phone,
      whatsapp:old.whatsapp||order.phone,
      email:old.email||'',
      indirizzo:order.address||old.indirizzo||'',
      zonaAurich:order.zone||old.zonaAurich||'ZENTRUM',
      posizioneMaps:order.clientLocation||old.posizioneMaps||'',
      note:order.note||old.note||'',
      dataRegistrazione:old.dataRegistrazione||now(),
      ultima_visita:isRealOrder?(order.createdAt||now()):(old.ultima_visita||''),
      ultimoOrdine:isRealOrder?order.id:(old.ultimoOrdine||''),
      ordini_totali:newHist.filter(h=>String(h.id||'')!=='CLIENTE-MANUALE').length,
      spesa_totale:spesa,
      punti:punti,
      livello:livello,
      storicoConsegne:newHist
    };
    if(idx>=0) list[idx]=rec; else list.push(rec); save(LS_CLIENTS,list);
  }
  function showClientForm(seed){
    seed=seed||{};
    modal('👤 Nuovo Cliente Delivery',`<datalist id="mdiClientiDatalist"></datalist><div id="mdiClientHint" class="mdi-client-hint">📇 Nuovo cliente: inserisci i dati e premi <b>Salva cliente</b>. Non viene creata nessuna consegna.</div><label>Telefono</label><div class="mdi-client-row"><input id="mdiPhone" value="${seed?.phone||''}" placeholder="333-1234567 / +49..." autocomplete="off"><button type="button" class="mdi-client-btn" onclick="window.MarinaDelivery.lookupClient()">🔍 Cerca cliente</button><button type="button" class="mdi-client-btn green only-save" onclick="window.MarinaDelivery.saveClientNow()">+ Salva cliente</button></div><label>Nome cliente<input id="mdiCustomer" value="${seed?.customer||''}" placeholder="Nome e cognome"></label><label>Indirizzo<textarea id="mdiAddress" placeholder="Via, numero, Aurich...">${seed?.address||''}</textarea></label><label>📍 Posizione Cliente / Google Maps<input id="mdiClientLocation" value="${seed?.clientLocation||''}" placeholder="Incolla link Google Maps o coordinate"></label><label>Zona Aurich<select id="mdiZone">${zoneOptions(seed?.zone||'ZENTRUM')}</select></label><label>Note<textarea id="mdiNote" placeholder="Note cliente / consegna">${seed?.note||''}</textarea></label>`,()=>{ saveClientNowFromForm(); });
    const saveBtn=document.getElementById('mdiSave'); if(saveBtn) saveBtn.textContent='Salva cliente';
    setupClientAutocomplete();
  }
  function showOrderForm(seed){
    const seedClient=seed?.phone?findClientByPhone(seed.phone):null;
    if(seedClient){ seed={...seed,customer:seed.customer||clientFullName(seedClient),phone:seed.phone||seedClient.telefono,address:seed.address||seedClient.indirizzo,clientLocation:seed.clientLocation||seedClient.posizioneMaps,zone:seed.zone||seedClient.zonaAurich,note:seed.note||seedClient.note}; }
    modal('🛵 Configura Nuova Consegna',`<datalist id="mdiClientiDatalist"></datalist><div id="mdiClientHint" class="mdi-client-hint">📇 Rubrica clienti ZLINA/GECAS pronta: inserisci telefono e premi Cerca cliente.</div><label>Telefono</label><div class="mdi-client-row"><input id="mdiPhone" value="${seed?.phone||''}" placeholder="333-1234567 / +49..." autocomplete="off"><button type="button" class="mdi-client-btn" onclick="window.MarinaDelivery.lookupClient()">🔍 Cerca cliente</button><button type="button" class="mdi-client-btn green" onclick="window.MarinaDelivery.saveClientNow()">+ Salva cliente</button></div><label>Nome cliente<input id="mdiCustomer" value="${seed?.customer||''}" placeholder="Nome e cognome"></label><label>Indirizzo<textarea id="mdiAddress" placeholder="Via, numero, Aurich...">${seed?.address||''}</textarea></label><label>📍 Posizione Cliente / Google Maps<input id="mdiClientLocation" value="${seed?.clientLocation||''}" placeholder="Incolla link Google Maps o coordinate"></label><label>Zona Aurich<select id="mdiZone">${zoneOptions(seed?.zone||'ZENTRUM')}</select></label><label>Base partenza<input value="Aurich Zentrum" disabled></label><label>Note<textarea id="mdiNote" placeholder="Note consegna">${seed?.note||''}</textarea></label>`,()=>{const z=normalizeZone(document.getElementById('mdiZone').value); const zz=ZONES[z]||ZONES.ZENTRUM; const loc=val('mdiClientLocation'); const order={id:uid('DEL'),customer:val('mdiCustomer')||'Cliente',phone:val('mdiPhone'),address:val('mdiAddress'),clientLocation:loc,zone:z,note:val('mdiNote'),status:'ready_for_dispatch',createdAt:now(),originName:DELIVERY_HUB.name,originLat:DELIVERY_HUB.lat,originLng:DELIVERY_HUB.lng,lat:zz.lat,lng:zz.lng,total:Number(seed?.total||0),items:orderItemsFromAny(seed||{}),sourceOrderId:seed?.sourceOrderId||seed?.id||'',canale:seed?.canale||'DELIVERY'}; const list=orders(); list.push(order); save(LS_O,list); saveDeliveryClientFromForm(order); render();});
    setupClientAutocomplete();
  }
    function showRiderForm(){ modal('➕ Nuovo Fattorino',`<label>Nome fattorino<input id="mdiRName" placeholder="Nome e cognome"></label><label>Telefono<input id="mdiRPhone" placeholder="333-1234567"></label><label>Zona preferita Aurich<select id="mdiRZone">${zoneOptions('ZENTRUM')}</select></label><label>Base partenza<input value="Aurich Zentrum" disabled></label>`,()=>{const z=normalizeZone(val('mdiRZone')||'ZENTRUM'); const zz=ZONES[z]||ZONES.ZENTRUM; const list=riders(); list.push({id:'BK-'+String(list.length+1).padStart(2,'0'),name:val('mdiRName')||('Bike '+(list.length+1)),phone:val('mdiRPhone'),zone:z,status:'available',lat:zz.lat,lng:zz.lng,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name}); save(LS_R,list); render('riders');}); }
    function modal(title,html,onSave){ let m=document.getElementById('mdiModal'); if(!m){m=document.createElement('div');m.id='mdiModal';m.className='mdi-modal';document.body.appendChild(m)} m.innerHTML=`<div class="mdi-dialog"><div class="mdi-dialog-head">${title}</div><div class="mdi-form">${html}</div><div class="mdi-form-actions"><button class="mdi-btn" id="mdiCancel">Annulla</button><button class="mdi-btn green" id="mdiSave">Salva</button></div></div>`; m.classList.add('open'); m.querySelector('#mdiCancel').onclick=()=>m.classList.remove('open'); m.querySelector('#mdiSave').onclick=()=>{onSave&&onSave();m.classList.remove('open')}; }
  function val(id){const e=document.getElementById(id); return e?e.value.trim():''}
  function pickRider(zone){const r=riders().filter(x=>x.status==='available'); return r.find(x=>x.zone===zone)||r[0]||null;}
  function assignDialog(id){ const o=orders().find(x=>x.id===id); if(!o)return; const rs=riders(); const options=rs.map(r=>`<option value="${r.id}" ${r.zone===o.zone?'selected':''}>${r.id} — ${r.name} (${r.zone}) ${r.status==='available'?'🟢':r.status==='busy'?'🔵':r.status==='paused'?'🟡':'🔴'}</option>`).join(''); modal('🛵 Assegna Rider',`<label>Consegna<input value="${o.customer||o.id} • ${(ZONES[o.zone]?.name||o.zone)}" disabled></label><label>Rider<select id="mdiAssignRider">${options}</select></label><label>Stato<input value="Il rider passa automaticamente in consegna" disabled></label>`,()=>assign(id, val('mdiAssignRider'))); }
  function assign(id,riderId){let os=orders(); const o=os.find(x=>x.id===id); if(!o)return; let rr=null; if(riderId){ rr=riders().find(x=>x.id===riderId); } else { rr=pickRider(o.zone); } if(!rr){alert('Nessun rider disponibile');return;} o.riderId=rr.id;o.status='in_delivery';o.assignedAt=now(); let rs=riders(); const r=rs.find(x=>x.id===rr.id); if(r){r.status='busy'; r.zone=o.zone||r.zone;} save(LS_R,rs); save(LS_O,os); render();}
  function autoAssign(){orders().filter(o=>o.status==='ready_for_dispatch').forEach(o=>assign(o.id)); render();}
  function done(id){let os=orders(); const o=os.find(x=>x.id===id); if(!o)return; o.status='done';o.completedAt=now(); let rs=riders(); const r=rs.find(x=>x.id===o.riderId); if(r){r.status='available';r.doneToday=(r.doneToday||0)+1;} save(LS_R,rs); save(LS_O,os); render();}
  function remove(id){save(LS_O,orders().filter(x=>x.id!==id)); render();}
  function filterZone(zone){activeZoneFilter=zone||null; const t=document.querySelector('#marinaDeliveryOverlay .mdi-tab[data-tab="orders"]'); if(t){document.querySelectorAll('#marinaDeliveryOverlay .mdi-tab').forEach(x=>x.classList.remove('active')); t.classList.add('active');} render('orders');}
  function setRider(id,status){let rs=riders(); const r=rs.find(x=>x.id===id); if(r)r.status=status; save(LS_R,rs); render('riders');}
  function importReady(i){const r=kdsReady()[i]; if(!r)return; const items=orderItemsFromAny(r); showOrderForm({customer:r.customer||r.table||r.label||'Cliente',phone:r.phone||'',address:r.address||'',note:'Da KDC pronto '+(r.id||''),items:items,total:orderTotalFromAny(r,items),sourceOrderId:r.id||r.orderId||'',canale:'DELIVERY'});}
  function exportCSVRows(rows, filename){
    const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function renderClientiBericht(){
    const listEl=document.getElementById('clientiBerichtList'); if(!listEl) return;
    const detail=document.getElementById('clientiBerichtDetail');
    const q=String(document.getElementById('clientiSearchInput')?.value||'').toLowerCase().trim();
    const allClients=deliveryClients();
    const list=allClients.filter(c=>{const hay=[c.codiceCliente,clientFullName(c),c.telefono,c.indirizzo,c.zonaAurich,c.note].join(' ').toLowerCase(); return !q||hay.includes(q);});
    const totals=allClients.reduce((a,c)=>{const m=customerMetrics(c); a.ord+=m.ord; a.spend+=m.spend; a.points+=m.points; return a;},{ord:0,spend:0,points:0});
    const byId=id=>document.getElementById(id);
    if(byId('clientiStatTot')) byId('clientiStatTot').textContent=allClients.length;
    if(byId('clientiStatOrd')) byId('clientiStatOrd').textContent=totals.ord;
    if(byId('clientiStatSpend')) byId('clientiStatSpend').textContent=fmtEuro(totals.spend);
    if(byId('clientiStatPoints')) byId('clientiStatPoints').textContent=totals.points;
    if(!list.length){listEl.innerHTML='<div class="clientiEmpty">Nessun cliente trovato.</div>'; if(detail) detail.innerHTML='<div class="clientiEmpty">Rubrica vuota o nessuna corrispondenza.</div>'; return;}
    listEl.innerHTML=list.map(c=>{const m=customerMetrics(c);return `<div class="clienteRow" onclick="selectClienteBericht('${c.id}')"><div><div class="clienteRowName">${c.codiceCliente||'ZL-000000'} · ${clientFullName(c)||'Cliente senza nome'}</div><div class="clienteRowMeta">${c.telefono||''} · ${ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM'} · ${c.indirizzo||'indirizzo non inserito'}</div></div><div class="clienteBadge">${m.level}<br>${m.points} pt</div></div>`}).join('');
    if(detail && detail.querySelector('.clientiEmpty')) selectClienteBericht(list[0].id);
  }
  function customerTopProducts(c){
    const m=customerMetrics(c);
    const items={};
    m.hist.forEach(h=>{
      (Array.isArray(h.items)?h.items:[]).forEach(it=>{
        const name=String(it.name||'Prodotto').trim()||'Prodotto';
        const qty=Number(it.qty||1)||1;
        const unit=Number(it.price||0)||0;
        if(!items[name]) items[name]={name,qty:0,value:0,orders:0};
        items[name].qty+=qty;
        items[name].value+=unit*qty;
        items[name].orders+=1;
      });
    });
    return Object.values(items).sort((a,b)=>b.qty-a.qty || b.value-a.value);
  }
  function customerInsights(c, top){
    const m=customerMetrics(c); const txt=[];
    const channels={}; m.hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase();channels[k]=(channels[k]||0)+1});
    const bestChannel=Object.entries(channels).sort((a,b)=>b[1]-a[1])[0];
    if(bestChannel) txt.push({label:'Cliente '+bestChannel[0],cls:'purple'});
    const names=(top||[]).slice(0,8).map(x=>x.name.toLowerCase()).join(' ');
    if(/cola|pepsi|mirinda|seven|eistee|wasser|apfelschorle|bionade|jever|radler|weizen|prosecco|wein|spritz|hugo/.test(names)) txt.push({label:'Profilo BEVANDE',cls:'green'});
    if(/pommes|currywurst|bratwurst|frikadelle|burger|backfisch|pizza|schnitzel|matjes|lachs|shrimp/.test(names)) txt.push({label:'Profilo FOOD',cls:'gold'});
    if(m.points>=500) txt.push({label:'VIP',cls:'gold'}); else if(m.points>=250) txt.push({label:'GOLD',cls:'gold'}); else if(m.points>=100) txt.push({label:'SILVER',cls:'green'});
    if(!txt.length) txt.push({label:'Profilo in costruzione',cls:''});
    return txt.slice(0,5);
  }
  function renderCustomerTopSeller(c){
    const top=customerTopProducts(c); const max=top[0]?.qty||1; const insights=customerInsights(c,top);
    const medals=['🥇','🥈','🥉','4','5','6','7','8'];
    const rows=top.slice(0,8).map((x,i)=>`<div class="customerTopRow"><div class="customerTopRank">${medals[i]||i+1}</div><div><div class="customerTopName">${escapeHtml(x.name)}</div><div class="customerTopSub">acquistato in ${x.orders} ordine/i<div class="customerMiniChart"><span style="width:${Math.max(8,Math.round((x.qty/max)*100))}%"></span></div></div></div><div class="customerTopQty">x${x.qty}</div><div class="customerTopValue">${fmtEuro(x.value)}</div></div>`).join('');
    return `<div class="customerTopBox"><div class="customerTopHead"><span>🏆 Top Seller Cliente</span><span>${top.length} prodotti</span></div><div class="customerInsightWrap">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div>${rows||'<div class="customerTopEmpty">Top prodotti disponibile dal prossimo acquisto registrato.</div>'}</div>`;
  }
  function selectClienteBericht(id){
    const c=deliveryClients().find(x=>String(x.id)===String(id)); const detail=document.getElementById('clientiBerichtDetail'); if(!c||!detail)return;
    const m=customerMetrics(c); const hist=m.hist.slice().reverse().slice(0,18);
    const top=customerTopProducts(c); const insights=customerInsights(c,top);
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):'';
    const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    const avg=m.ord?m.spend/m.ord:0;
    const channels={DELIVERY:0,ABHOL:0,TAVOLO:0,TOGO:0};
    m.hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase(); if(k.includes('ABHOL'))channels.ABHOL++; else if(k.includes('TAVOLO')||k.includes('BAR'))channels.TAVOLO++; else if(k.includes('TOGO')||k.includes('TO-GO'))channels.TOGO++; else channels.DELIVERY++;});
    const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const topRows=top.slice(0,5).map((x,i)=>`<div class="customer360TopItem"><div class="customer360TopRank">${i+1}</div><div><div class="customer360TopName">${escapeHtml(x.name)}</div><div class="customer360TopSub">${x.orders} ordine/i</div></div><div class="customer360TopQty">x${x.qty}</div><div class="customer360TopValue">${fmtEuro(x.value)}</div></div>`).join('') || '<div class="clientiEmpty" style="padding:28px 10px">Top prodotti disponibile dal prossimo acquisto.</div>';
    const historyRows=hist.length?hist.map((h,idx)=>{const realIndex=m.hist.length-1-idx; const items=Array.isArray(h.items)?h.items:[]; const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0); const preview=items.slice(0,3).map(it=>`${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}`).join(' · '); return `<div class="customerHistoryCard" onclick="openCustomerHistoryDetail('${c.id}',${realIndex})"><div class="customerHistoryMain"><b>${escapeHtml(h.id||'Ordine')}</b><div class="customerHistoryMeta">${escapeHtml(h.canale||'DELIVERY')} · ${h.data?new Date(h.data).toLocaleString('it-IT'):''} · ${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'')}</div><div class="customerHistoryProducts">${cnt} prodotti${preview?' · '+preview:''}</div></div><div><div class="customerHistoryTotal">${fmtEuro(h.total||0)}</div><button class="customerHistoryBtn" type="button">Apri dettaglio</button></div></div>`}).join(''):'<div class="clientiEmpty" style="padding:30px 10px">Nessun acquisto salvato.</div>';
    detail.innerHTML=`<div class="customer360Layout">
      <div class="customer360Compact">
        <div class="customer360CompactTop">
          <div><div class="customer360Code">${escapeHtml(c.codiceCliente||'ZL-000000')} · CUSTOMER CARD PRO — STEP 7B</div><div class="customer360Name">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="customer360Pills"><span class="customer360Pill">📱 ${escapeHtml(c.telefono||'-')}</span><span class="customer360Pill">💬 ${escapeHtml(c.whatsapp||c.telefono||'-')}</span><span class="customer360Pill">📍 ${escapeHtml(zoneName)}</span><span class="customer360Pill">🗓 ${escapeHtml(lastVisit)}</span></div><div class="customer360Pills">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div></div>
          <div class="customer360Level"><span>Livello</span><b>${m.level}</b><span>${m.points} punti</span></div>
        </div>
        <div class="customer360Kpis"><div class="customer360Kpi"><span>Ordini</span><b>${m.ord}</b></div><div class="customer360Kpi"><span>Spesa</span><b>${fmtEuro(m.spend)}</b></div><div class="customer360Kpi"><span>Ticket medio</span><b>${fmtEuro(avg)}</b></div><div class="customer360Kpi"><span>Punti</span><b>${m.points}</b></div></div>
        <div class="customer360Kpis"><div class="customer360Kpi"><span>Delivery</span><b>${channels.DELIVERY}</b></div><div class="customer360Kpi"><span>Abhol</span><b>${channels.ABHOL}</b></div><div class="customer360Kpi"><span>Sala/Bar</span><b>${channels.TAVOLO}</b></div><div class="customer360Kpi"><span>To-Go</span><b>${channels.TOGO}</b></div></div>
        <div class="customer360Actions"><button class="blue" onclick="openCustomerFullscreenDashboard('${c.id}')">Apri Dashboard</button><button onclick="editClienteBericht('${c.id}')">Modifica</button><button class="green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button><button class="gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Promo</button><button onclick="deleteClienteBericht('${c.id}')">Elimina</button></div>
      </div>
      <div class="customer360Body">
        <div class="customer360Box">${renderLoyaltyEngineBox(c)}</div>
        <div class="customer360Box">${renderPhysicalCardBox(c)}</div>
        <div class="customer360Box"><h3>🏆 Top prodotti cliente</h3><div class="customer360TopMini">${topRows}</div></div>
        <div class="customer360Box"><h3>📜 Storico ordini avanzato — cliccabile</h3><div class="customerHistoryPro">${historyRows}</div></div>
      </div>
    </div>`;
  }

  function customerFullscreenRows(c){
    const m=customerMetrics(c); const hist=(m.hist||[]).slice().reverse();
    if(!hist.length) return '<div class="customerFullDetailEmpty">Nessun acquisto salvato per questo cliente.</div>';
    return '<div class="customerFullHistory">'+hist.map((h,idx)=>{const realIndex=m.hist.length-1-idx; const items=Array.isArray(h.items)?h.items:[]; const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0); const preview=items.slice(0,3).map(it=>`${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}`).join(' · '); return `<div class="customerHistoryCard" onclick="renderCustomerFullscreenOrder('${c.id}',${realIndex})"><div class="customerHistoryMain"><b>${escapeHtml(h.id||'Ordine')}</b><div class="customerHistoryMeta">${escapeHtml(h.canale||'DELIVERY')} · ${h.data?new Date(h.data).toLocaleString('it-IT'):''} · ${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'')}</div><div class="customerHistoryProducts">${cnt} prodotti${preview?' · '+preview:''}</div></div><div><div class="customerHistoryTotal">${fmtEuro(h.total||0)}</div><button class="customerHistoryBtn" type="button">Apri</button></div></div>`}).join('')+'</div>';
  }
  function renderCustomerFullscreenOrder(clienteId, histIndex){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); const box=document.getElementById('customerFullOrderDetail'); if(!c||!box) return;
    const m=customerMetrics(c); const h=m.hist[histIndex]; if(!h){box.innerHTML='<div class="customerFullDetailEmpty">Ordine non trovato.</div>';return;}
    const items=Array.isArray(h.items)?h.items:[];
    const rows=items.length?items.map(it=>`<div class="customerFullProductRow"><b>${escapeHtml(it.name||'Prodotto')}</b><span>x${Number(it.qty||1)}</span><b>${fmtEuro(Number(it.total ?? (Number(it.price||0)*Number(it.qty||1))))}</b></div>`).join(''):'<div class="customerFullDetailEmpty" style="height:auto;padding:20px">Nessun prodotto salvato in questo ordine.</div>';
    const payment=h.payment||h.pagamento||'Non indicato'; const rider=h.rider||h.riderId||'-'; const operatore=h.operatore||h.operator||'ZLINA';
    box.innerHTML=`<h3>📦 ${escapeHtml(h.id||'Ordine')} · ${escapeHtml(h.canale||'DELIVERY')}</h3><div class="customerFullMiniGrid"><div class="customerFullMiniBox"><span>Data</span><b>${h.data?new Date(h.data).toLocaleString('it-IT'):'-'}</b></div><div class="customerFullMiniBox"><span>Totale</span><b>${fmtEuro(h.total||0)}</b></div><div class="customerFullMiniBox"><span>Pagamento</span><b>${escapeHtml(payment)}</b></div><div class="customerFullMiniBox"><span>Rider / Operatore</span><b>${escapeHtml(rider)} · ${escapeHtml(operatore)}</b></div></div><div class="customerFullOrderDetail">${rows}</div>${h.note?`<div class="customerFullMiniBox" style="margin-top:10px"><span>Note</span><b>${escapeHtml(h.note)}</b></div>`:''}`;
  }
  function openCustomerFullscreenDashboard(id){
    const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c) return;
    const m=customerMetrics(c); const avg=m.ord?m.spend/m.ord:0; const top=customerTopProducts(c); const insights=customerInsights(c,top); const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):''; const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    let ov=document.getElementById('customerFullOverlay'); if(ov) ov.remove();
    const tabs=['Profilo','Storico','Top Seller','Fidelity','Card fisica','Promo','Analytics'];
    const tabButtons=tabs.map((t,i)=>`<button class="customerFullTabBtn ${i===0?'active':''}" onclick="customerFullSwitchTab('${t.replace(/'/g,'')}')">${escapeHtml(t)}</button>`).join('');
    document.body.insertAdjacentHTML('beforeend',`<div class="customerFullOverlay show" id="customerFullOverlay"><div class="customerFullShell"><div class="customerFullHead"><div><div class="customerFullTitle">Customer Dashboard Enterprise</div><div class="customerFullSub">${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')} · modulo isolato STEP 9A</div></div><div class="customerFullActions"><button class="customerFullBtn green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button><button class="customerFullBtn gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Promo</button><button class="customerFullBtn blue" onclick="editClienteBericht('${c.id}')">Modifica</button><button class="customerFullBtn" onclick="closeCustomerFullscreenDashboard()">Chiudi</button></div></div><div class="customerFullTabs" id="customerFullTabs">${tabButtons}</div><div class="customerFullTabBody" id="customerFullTabBody"></div></div></div>`);
    window.__customerFullCurrentId=String(c.id);
    customerFullSwitchTab('Profilo');
  }

  function customerFullSwitchTab(tab){
    const id=window.__customerFullCurrentId; const c=deliveryClients().find(x=>String(x.id)===String(id)); const body=document.getElementById('customerFullTabBody'); if(!c||!body) return;
    document.querySelectorAll('.customerFullTabBtn').forEach(b=>b.classList.toggle('active',b.textContent.trim()===tab));
    const m=customerMetrics(c); const avg=m.ord?m.spend/m.ord:0; const top=customerTopProducts(c); const insights=customerInsights(c,top); const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):''; const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    if(tab==='Profilo'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><div class="customerFullHero"><div class="customerFullCode">${escapeHtml(c.codiceCliente||'ZL-000000')}</div><div class="customerFullName">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="customerFullPills"><span class="customerFullPill">📱 ${escapeHtml(c.telefono||'-')}</span><span class="customerFullPill">💬 ${escapeHtml(c.whatsapp||c.telefono||'-')}</span><span class="customerFullPill">📍 ${escapeHtml(zoneName)}</span><span class="customerFullPill">🗓 ${escapeHtml(lastVisit)}</span></div><div class="customerFullPills">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div><div class="customerFullLevel"><span>Livello</span><b>${escapeHtml(m.level)}</b><span>${m.points} punti</span></div></div></div><div class="customerShellMain"><h3>👤 Profilo cliente</h3><div class="customerFullKpis"><div class="customerFullKpi"><span>Ordini</span><b>${m.ord}</b></div><div class="customerFullKpi"><span>Spesa</span><b>${fmtEuro(m.spend)}</b></div><div class="customerFullKpi"><span>Ticket medio</span><b>${fmtEuro(avg)}</b></div><div class="customerFullKpi"><span>Punti</span><b>${m.points}</b></div></div><div class="customerShellHint">Dashboard isolata: questa finestra non modifica Home, categorie, prodotti, KDC o Delivery. Le prossime schede verranno riempite una alla volta.</div></div></div>`;
      return;
    }
    if(tab==='Storico'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🧾 Storico ordini</h3><div class="customerShellHint">Lista ordini cliccabile collegata allo storico cliente.</div></div><div class="customerShellMain">${customerFullscreenRows(c)}<div id="customerFullOrderDetail"><div class="customerFullDetailEmpty">Seleziona un ordine per vedere prodotti, pagamento, operatore e rider.</div></div></div></div>`;
      return;
    }
    if(tab==='Top Seller'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🍔 Top prodotti</h3><div class="customerShellHint">Prodotti acquistati più spesso dal cliente.</div></div><div class="customerShellMain"><div class="customer360TopMini">${top.slice(0,12).map((x,i)=>`<div class="customer360TopItem"><div class="customer360TopRank">${i+1}</div><div><div class="customer360TopName">${escapeHtml(x.name)}</div><div class="customer360TopSub">${x.orders} ordine/i</div></div><div class="customer360TopQty">x${x.qty}</div><div class="customer360TopValue">${fmtEuro(x.value)}</div></div>`).join('')||'<div class="clientiEmpty" style="padding:30px 10px">Top prodotti disponibile dal prossimo acquisto.</div>'}</div></div></div>`;
      return;
    }
    if(tab==='Fidelity'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🎁 Fidelity / Coupon</h3><div class="customerShellHint">Punti illimitati, coupon e free delivery vengono gestiti qui.</div></div><div class="customerShellMain">${renderLoyaltyEngineBox(c)}</div></div>`;
      return;
    }
    if(tab==='Card fisica'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>💳 Card fisica</h3><div class="customerShellHint">Card fisica gratuita dopo 250 punti. La card è solo chiave cliente; i dati restano in ZLINA.</div></div><div class="customerShellMain">${renderPhysicalCardBox(c)}</div></div>`;
      return;
    }
    if(tab==='Promo'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>📣 Promo</h3><div class="customerShellHint">Azioni rapide marketing per il cliente selezionato.</div></div><div class="customerShellMain"><div class="customer360Actions"><button class="gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Apri Promo Manager</button><button class="green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button></div></div></div>`;
      return;
    }
    body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>📊 Analytics</h3><div class="customerShellHint">Analisi cliente pronta per STEP successivi.</div></div><div class="customerShellMain"><div class="customerFullKpis"><div class="customerFullKpi"><span>Delivery</span><b>${(m.channels&&m.channels.DELIVERY)||0}</b></div><div class="customerFullKpi"><span>Abhol</span><b>${(m.channels&&m.channels.ABHOL)||0}</b></div><div class="customerFullKpi"><span>Sala / Bar</span><b>${(m.channels&&m.channels.TAVOLO)||0}</b></div><div class="customerFullKpi"><span>To-Go</span><b>${(m.channels&&m.channels.TOGO)||0}</b></div></div></div></div>`;
  }
  window.customerFullSwitchTab=customerFullSwitchTab;

  function closeCustomerFullscreenDashboard(){ const ov=document.getElementById('customerFullOverlay'); if(ov) ov.remove(); }
  window.openCustomerFullscreenDashboard=openCustomerFullscreenDashboard;
  window.closeCustomerFullscreenDashboard=closeCustomerFullscreenDashboard;
  window.renderCustomerFullscreenOrder=renderCustomerFullscreenOrder;

  function editClienteBericht(id){ const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c)return; showClientForm({phone:c.telefono,customer:clientFullName(c),address:c.indirizzo,clientLocation:c.posizioneMaps,zone:c.zonaAurich,note:c.note}); }
  function deleteClienteBericht(id){ if(!confirm('Eliminare questo cliente dalla rubrica ZLINA?'))return; save(LS_CLIENTS,deliveryClients().filter(c=>String(c.id)!==String(id))); renderClientiBericht(); }
  function startDeliveryForCliente(id){ const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c)return; closeClientiBericht(); showOrderForm({phone:c.telefono,customer:clientFullName(c),address:c.indirizzo,clientLocation:c.posizioneMaps,zone:c.zonaAurich,note:c.note}); }
  function openClientiBericht(){ const ov=document.getElementById('clientiOverlay'); if(ov){ov.classList.add('show'); renderClientiBericht();} }
  function closeClientiBericht(){ const ov=document.getElementById('clientiOverlay'); if(ov) ov.classList.remove('show'); }
  function openClienteManualeFromBericht(){ showClientForm(); }

  function promoCustomerKind(c){
    const m=customerMetrics(c); const top=customerTopProducts(c); const topNames=top.slice(0,8).map(x=>String(x.name||'').toLowerCase()).join(' ');
    const hist=m.hist||[]; const last=hist.length?new Date(hist[hist.length-1].data||hist[hist.length-1].createdAt||Date.now()):null;
    const daysInactive=last?Math.floor((Date.now()-last.getTime())/86400000):9999;
    const channels={}; hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase(); channels[k]=(channels[k]||0)+1;});
    return {m,top,topNames,daysInactive,channels};
  }
  function promoFilters(){
    const clients=deliveryClients();
    const map={
      all:{label:'Tutti i clienti',test:c=>true},
      vip:{label:'Clienti VIP',test:c=>customerMetrics(c).level==='VIP'},
      gold:{label:'Clienti Gold',test:c=>['GOLD','VIP'].includes(customerMetrics(c).level)},
      inactive30:{label:'Inattivi 30 giorni',test:c=>promoCustomerKind(c).daysInactive>=30},
      delivery:{label:'Clienti Delivery',test:c=>(promoCustomerKind(c).channels.DELIVERY||0)>0},
      abhol:{label:'Clienti Abhol',test:c=>(promoCustomerKind(c).channels.ABHOL||0)>0 || (promoCustomerKind(c).channels.ABHOLNUMMER||0)>0},
      tavolo:{label:'Clienti Tavolo',test:c=>(promoCustomerKind(c).channels.TAVOLO||0)>0 || (promoCustomerKind(c).channels.BAR||0)>0},
      drinks:{label:'Soft drink / birra',test:c=>/cola|pepsi|mirinda|seven|eistee|wasser|apfelschorle|bionade|jever|radler|weizen|prosecco|wein|spritz|hugo/.test(promoCustomerKind(c).topNames)},
      food:{label:'Food / snack / pizza',test:c=>/pommes|currywurst|bratwurst|frikadelle|burger|backfisch|pizza|schnitzel|matjes|lachs|shrimp|kuchen|eis/.test(promoCustomerKind(c).topNames)},
      topspend:{label:'Top spesa',test:c=>customerMetrics(c).spend>=50}
    };
    return Object.entries(map).map(([id,o])=>({id,label:o.label,count:clients.filter(o.test).length,test:o.test}));
  }
  let promoState={filter:'all',clientId:null,coupon:'WELCOME10'};
  function promoCouponText(code){
    const map={WELCOME10:'10% sul prossimo ordine',VIP20:'20% coupon VIP',FREEDELIVERY:'Consegna gratis Aurich',PIZZA15:'15% su pizza/menu',CUSTOM:'Promo personalizzata'};
    return map[code]||map.WELCOME10;
  }
  function buildPromoMessage(c){
    const name=(clientFullName(c)||'cliente').split(' ')[0];
    const code=promoState.coupon||'WELCOME10';
    return `Ciao ${name} 👋\n\nPromo ZLINA Aurich per te: ${promoCouponText(code)}.\nCodice: ${code}\n\nValido per il prossimo ordine / ritiro.\nA presto! 🛵`;
  }
  function openPromoManager(){
    let ov=document.getElementById('promoManagerOverlay');
    if(!ov){
      document.body.insertAdjacentHTML('beforeend',`<div class="promoOverlay" id="promoManagerOverlay"><div class="promoBox"><div class="promoHead"><div><div class="promoTitle">📣 PROMO MANAGER</div><div class="promoSub">Customer 360° · coupon, segmenti clienti e WhatsApp marketing</div></div><button class="promoBtn" onclick="closePromoManager()">Chiudi</button></div><div class="promoStats"><div class="promoStat"><span>Clienti raggiungibili</span><b id="promoStatClients">0</b></div><div class="promoStat"><span>Filtro attivo</span><b id="promoStatFilter">Tutti</b></div><div class="promoStat"><span>Campagne simulate</span><b id="promoStatCampaigns">0</b></div><div class="promoStat"><span>Coupon attivo</span><b id="promoStatCoupon">WELCOME10</b></div></div><div class="promoMain"><div class="promoPanel"><h3>Filtri</h3><div id="promoFilters"></div></div><div class="promoPanel"><h3>Clienti selezionati</h3><div id="promoClientList"></div></div><div class="promoPanel promoForm"><h3>Messaggio WhatsApp</h3><label>Coupon</label><select id="promoCoupon" onchange="promoState.coupon=this.value;renderPromoManager()"><option>WELCOME10</option><option>VIP20</option><option>FREEDELIVERY</option><option>PIZZA15</option><option>CUSTOM</option></select><label>Testo promo</label><textarea id="promoMessage"></textarea><div class="promoActions"><button class="promoBtn green" onclick="copyPromoMessage()">Copia messaggio</button><button class="promoBtn blue" onclick="savePromoCampaign()">Salva campagna</button><button class="promoBtn orange" onclick="openWhatsAppPromo()">Apri WhatsApp</button></div><div id="promoClientInfo" style="margin-top:12px"></div></div></div></div></div>`);
      ov=document.getElementById('promoManagerOverlay');
    }
    ov.classList.add('show'); renderPromoManager();
  }
  function closePromoManager(){const ov=document.getElementById('promoManagerOverlay'); if(ov) ov.classList.remove('show');}
  function renderPromoManager(){
    const clients=deliveryClients(); const filters=promoFilters(); const f=filters.find(x=>x.id===promoState.filter)||filters[0]; const selected=clients.filter(f.test);
    if(!promoState.clientId && selected[0]) promoState.clientId=selected[0].id;
    const current=selected.find(c=>String(c.id)===String(promoState.clientId))||selected[0]; if(current) promoState.clientId=current.id;
    const pf=document.getElementById('promoFilters'); if(pf) pf.innerHTML=filters.map(x=>`<div class="promoFilter ${x.id===promoState.filter?'active':''}" onclick="promoState.filter='${x.id}';promoState.clientId=null;renderPromoManager()"><span>${escapeHtml(x.label)}</span><small>${x.count}</small></div>`).join('');
    const pl=document.getElementById('promoClientList'); if(pl) pl.innerHTML=selected.length?selected.map(c=>{const m=customerMetrics(c); const top=customerTopProducts(c)[0]; return `<div class="promoClient ${current&&c.id===current.id?'active':''}" onclick="promoState.clientId='${c.id}';renderPromoManager()"><b>${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')}</b><span>${escapeHtml(c.telefono||'')} · ${m.level} · ${m.points} pt · ${fmtEuro(m.spend)}${top?' · Top: '+escapeHtml(top.name):''}</span></div>`}).join(''):'<div class="promoEmpty">Nessun cliente in questo segmento.</div>';
    const coupon=document.getElementById('promoCoupon'); if(coupon) coupon.value=promoState.coupon;
    const msg=document.getElementById('promoMessage'); if(msg) msg.value=current?buildPromoMessage(current):'Seleziona un cliente.';
    const info=document.getElementById('promoClientInfo'); if(info && current){const m=customerMetrics(current); info.innerHTML=`<div class="promoEmpty"><b>${escapeHtml(clientFullName(current)||'Cliente')}</b><br>${escapeHtml(current.telefono||'')}<br>Livello: ${m.level} · Punti: ${m.points} · Spesa: ${fmtEuro(m.spend)}</div>`;}
    const campaigns=JSON.parse(localStorage.getItem('zlina_promo_campaigns_v1')||'[]');
    const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=v;}; set('promoStatClients',selected.length); set('promoStatFilter',f.label.replace('Clienti ','')); set('promoStatCampaigns',campaigns.length); set('promoStatCoupon',promoState.coupon);
  }
  function copyPromoMessage(){const msg=document.getElementById('promoMessage')?.value||''; navigator.clipboard?.writeText(msg).then(()=>alert('Messaggio promo copiato.')).catch(()=>{prompt('Copia messaggio:',msg)});}
  function savePromoCampaign(){const list=JSON.parse(localStorage.getItem('zlina_promo_campaigns_v1')||'[]'); const c=deliveryClients().find(x=>String(x.id)===String(promoState.clientId)); list.push({id:'PROMO-'+Date.now().toString(36),date:new Date().toISOString(),filter:promoState.filter,coupon:promoState.coupon,clientId:c?.id||'',client:clientFullName(c)||'',message:document.getElementById('promoMessage')?.value||''}); localStorage.setItem('zlina_promo_campaigns_v1',JSON.stringify(list)); alert('Campagna promo salvata nello storico.'); renderPromoManager();}
  function openWhatsAppPromo(){const c=deliveryClients().find(x=>String(x.id)===String(promoState.clientId)); const phone=String(c?.whatsapp||c?.telefono||'').replace(/[^0-9]/g,''); const msg=encodeURIComponent(document.getElementById('promoMessage')?.value||''); if(phone) window.open('https://wa.me/'+phone+'?text='+msg,'_blank'); else alert('Telefono WhatsApp non disponibile.');}


  
/* CUSTOMER 360 STEP 7D - LOYALTY ENGINE UNLIMITED CSS */
(function(){
  if(document.getElementById('customer360-loyalty-style')) return;
  const st=document.createElement('style');
  st.id='customer360-loyalty-style';
  st.textContent = `.customerLoyaltyBox{border:1px solid rgba(251,191,36,.32);background:linear-gradient(180deg,rgba(88,28,135,.23),rgba(15,23,42,.88));border-radius:18px;padding:14px;color:#eef5ff}
.customerLoyaltyHead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.customerLoyaltyHead b{font-size:18px;text-transform:uppercase}.customerLoyaltyHead span{color:#fde68a;font-weight:1000;font-size:12px;text-transform:uppercase}
.customerLoyaltyGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:12px}.customerLoyaltyKpi{background:#0b1326;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px}.customerLoyaltyKpi span{display:block;color:#9fb3d9;text-transform:uppercase;font-size:10px;font-weight:1000}.customerLoyaltyKpi b{font-size:21px;color:#fff}.customerLoyaltyKpi.free b{color:#86efac}
.customerLoyaltyProgress{height:14px;border-radius:999px;background:#020617;border:1px solid rgba(255,255,255,.16);overflow:hidden;margin:8px 0 8px}.customerLoyaltyProgress span{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#eab308,#f97316,#a855f7);border-radius:999px}
.customerWallet{margin-top:12px}.customerWalletTitle{font-weight:1000;color:#fde68a;margin-bottom:8px;text-transform:uppercase}.customerCouponRow{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;background:#0b1326;border:1px solid rgba(255,255,255,.12);border-left:5px solid #fbbf24;border-radius:14px;padding:10px;margin:7px 0}.customerCouponRow .code{font-weight:1000;color:#fff}.customerCouponRow .sub{color:#9fb3d9;font-size:11px;font-weight:800}.customerCouponRow .value{font-size:20px;font-weight:1000;color:#86efac}.customerCouponRow .state{padding:6px 10px;border-radius:999px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.4);font-weight:1000;color:#bbf7d0;font-size:11px}
.customerLoyaltyNote{font-size:12px;color:#bfdbfe;font-weight:900;margin-top:8px}.customerLoyaltyRules{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px}.customerLoyaltyRule{border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px;background:rgba(255,255,255,.04);font-size:11px;font-weight:900;color:#dbeafe}.customerLoyaltyRule.ok{border-color:rgba(34,197,94,.45);background:rgba(22,101,52,.18)}

`;
  document.head.appendChild(st);
})();

/* CUSTOMER 360 STEP 6 - AURICH HEAT MAP + CUSTOMER INTELLIGENCE */
  let heatState={zone:'ALL'};
  function heatZoneStats(){
    const out={}; Object.keys(ZONES).forEach(k=>out[k]={zone:k,name:ZONES[k].name,color:ZONES[k].color,clients:0,orders:0,spend:0,vip:0,gold:0,withPos:0});
    deliveryClients().forEach(c=>{
      const z=normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'); const m=customerMetrics(c); const row=out[z]||out.ZENTRUM;
      row.clients+=1; row.orders+=m.ord; row.spend+=Number(m.spend||0); row.withPos += c.posizioneMaps?1:0;
      if(m.level==='VIP') row.vip+=1; if(['GOLD','VIP'].includes(m.level)) row.gold+=1;
    });
    return out;
  }
  function customerScore(c){
    const m=customerMetrics(c); const hist=m.hist||[];
    const last=hist.length?new Date(hist[hist.length-1].data||hist[hist.length-1].createdAt||Date.now()):null;
    const days=last?Math.floor((Date.now()-last.getTime())/86400000):9999;
    if(m.level==='VIP' || m.spend>=500 || m.ord>=25) return {label:'VIP', cls:'vip', detail:'alto valore'};
    if(days>60) return {label:'Perso', cls:'risk', detail:'inattivo '+days+'g'};
    if(days>30) return {label:'A rischio', cls:'risk', detail:'inattivo '+days+'g'};
    if(m.ord>=3 || m.spend>=50) return {label:'Attivo', cls:'active', detail:'cliente ricorrente'};
    return {label:'Nuovo', cls:'', detail:'primi ordini'};
  }
  function heatZonePos(k){
    const p={ZENTRUM:[50,52],SANDHORST:[58,31],RAHE:[32,56],POPENS:[51,74],EXTUM:[69,59],WALLE:[35,29]}; return p[k]||[50,52];
  }
  function openHeatMapManager(){
    let ov=document.getElementById('heatMapOverlay');
    if(!ov){
      document.body.insertAdjacentHTML('beforeend',`<div class="heatOverlay" id="heatMapOverlay"><div class="heatBox"><div class="heatHead"><div><div class="heatTitle">🗺️ AURICH HEAT MAP</div><div class="heatSub">Customer 360° · clienti, fatturato, ordini, VIP e zone più forti</div></div><div style="display:flex;gap:8px"><button class="heatBtn green" onclick="heatState.zone='ALL';renderHeatMapManager()">Tutte le zone</button><button class="heatBtn" onclick="closeHeatMapManager()">Chiudi</button></div></div><div class="heatStats"><div class="heatStat"><span>Clienti</span><b id="heatStatClients">0</b></div><div class="heatStat"><span>Ordini</span><b id="heatStatOrders" class="blue">0</b></div><div class="heatStat"><span>Fatturato</span><b id="heatStatSpend" class="gold">0,00 €</b></div><div class="heatStat"><span>VIP/Gold</span><b id="heatStatVip" class="pink">0</b></div><div class="heatStat"><span>Con GPS</span><b id="heatStatPos">0</b></div></div><div class="heatMain"><div class="heatPanel"><h3>Mappa zone Aurich</h3><div class="heatMap" id="heatMapBoard"></div><div class="heatZoneGrid" id="heatZoneGrid"></div><h3 style="margin-top:14px">Zone più redditizie</h3><div class="heatTopZones" id="heatTopZones"></div></div><div class="heatPanel"><h3 id="heatClientTitle">Clienti nella zona</h3><div class="heatClients" id="heatClientList"></div></div></div></div></div>`);
      ov=document.getElementById('heatMapOverlay');
    }
    ov.classList.add('show'); renderHeatMapManager();
  }
  function closeHeatMapManager(){const ov=document.getElementById('heatMapOverlay'); if(ov) ov.classList.remove('show');}
  function renderHeatMapManager(){
    const stats=heatZoneStats(); const zones=Object.keys(ZONES); const all=deliveryClients();
    const zoneClients=heatState.zone==='ALL'?all:all.filter(c=>normalizeZone(c.zonaAurich||c.zone||'ZENTRUM')===heatState.zone);
    const totals=zoneClients.reduce((a,c)=>{const m=customerMetrics(c); a.clients++; a.orders+=m.ord; a.spend+=Number(m.spend||0); a.points+=m.points; a.pos+=c.posizioneMaps?1:0; if(['GOLD','VIP'].includes(m.level)) a.vip++; return a;},{clients:0,orders:0,spend:0,points:0,pos:0,vip:0});
    const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=v;}; set('heatStatClients',totals.clients); set('heatStatOrders',totals.orders); set('heatStatSpend',fmtEuro(totals.spend)); set('heatStatVip',totals.vip); set('heatStatPos',totals.pos);
    const maxClients=Math.max(1,...zones.map(k=>stats[k].clients));
    const board=document.getElementById('heatMapBoard'); if(board){ board.innerHTML=`<div class="heatHub"><div class="heatHubIcon">🏁</div><div class="heatHubLabel">AURICH HUB</div></div>`+zones.map(k=>{const z=ZONES[k], st=stats[k], pos=heatZonePos(k), size=74+Math.min(58,st.clients/maxClients*58); return `<div class="heatZoneBubble ${heatState.zone===k?'active':''}" onclick="heatState.zone='${k}';renderHeatMapManager()" style="--zc:${z.color};left:${pos[0]}%;top:${pos[1]}%;width:${size}px;height:${size}px"><div><div class="n">${st.clients}</div><div class="z">${z.name.replace('AURICH ','')}</div></div></div>`}).join(''); }
    const zg=document.getElementById('heatZoneGrid'); if(zg) zg.innerHTML=zones.map(k=>{const z=ZONES[k], st=stats[k]; return `<div class="heatZoneCard ${heatState.zone===k?'active':''}" onclick="heatState.zone='${k}';renderHeatMapManager()" style="--zc:${z.color}"><b>📍 ${z.name}</b><span><strong>${st.clients}</strong> clienti · ${st.orders} ordini · ${fmtEuro(st.spend)}</span><span>Gold/VIP: ${st.gold} · GPS: ${st.withPos}</span></div>`}).join('');
    const top=document.getElementById('heatTopZones'); if(top){const maxSpend=Math.max(1,...zones.map(k=>stats[k].spend)); top.innerHTML=zones.slice().sort((a,b)=>stats[b].spend-stats[a].spend).map(k=>{const st=stats[k], pct=Math.min(100,Math.round(st.spend/maxSpend*100)); return `<div class="heatTopZone"><div><b>${ZONES[k].name}</b><div class="heatBar"><span style="width:${pct}%"></span></div><span style="color:#aab7d1;font-size:12px">${st.clients} clienti · ${st.orders} ordini</span></div><b>${fmtEuro(st.spend)}</b></div>`}).join('');}
    const title=document.getElementById('heatClientTitle'); if(title) title.textContent=heatState.zone==='ALL'?'Clienti Aurich · tutte le zone':'Clienti · '+(ZONES[heatState.zone]?.name||heatState.zone);
    const list=document.getElementById('heatClientList'); if(list){ list.innerHTML=zoneClients.length?zoneClients.slice().sort((a,b)=>customerMetrics(b).spend-customerMetrics(a).spend).map(c=>{const m=customerMetrics(c), sc=customerScore(c), top=customerTopProducts(c)[0]; return `<div class="heatClientRow" onclick="closeHeatMapManager();selectClienteBericht('${c.id}')"><b>${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')}</b><span>${escapeHtml(c.telefono||'')} · ${ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM'} · ${m.ord} ordini · ${fmtEuro(m.spend)}${top?' · Top: '+escapeHtml(top.name):''}</span><span class="heatScore ${sc.cls}">${sc.label} · ${sc.detail}</span></div>`}).join(''):'<div class="promoEmpty">Nessun cliente in questa zona.</div>'; }
  }

  function exportClientiZlinaCSV(){ const rows=[['codice','nome','cognome','telefono','whatsapp','indirizzo','zona','posizione','note','ordini','spesa_totale','punti','livello','prossimo_livello','punti_mancanti','top_prodotto_1','top_quantita_1']]; deliveryClients().forEach(c=>{const m=customerMetrics(c); const top=customerTopProducts(c)[0]||{}; const f=customerFidelityInfo(m.points); rows.push([c.codiceCliente||'',c.nome||'',c.cognome||'',c.telefono||'',c.whatsapp||c.telefono||'',c.indirizzo||'',c.zonaAurich||'',c.posizioneMaps||'',c.note||'',m.ord,m.spend,m.points,m.level,f.next||'MAX',f.nextMissing||0,top.name||'',top.qty||0])}); exportCSVRows(rows,'zlina_customer360_step6_heatmap.csv'); }
  window.openHeatMapManager=openHeatMapManager; window.closeHeatMapManager=closeHeatMapManager; window.renderHeatMapManager=renderHeatMapManager; window.heatState=heatState; window.openPromoManager=openPromoManager; window.closePromoManager=closePromoManager; window.renderPromoManager=renderPromoManager; window.copyPromoMessage=copyPromoMessage; window.savePromoCampaign=savePromoCampaign; window.openWhatsAppPromo=openWhatsAppPromo; window.promoState=promoState; window.openClientiBericht=openClientiBericht; window.closeClientiBericht=closeClientiBericht; window.renderClientiBericht=renderClientiBericht; window.selectClienteBericht=selectClienteBericht; window.editClienteBericht=editClienteBericht; window.deleteClienteBericht=deleteClienteBericht; window.startDeliveryForCliente=startDeliveryForCliente; window.openClienteManualeFromBericht=openClienteManualeFromBericht; window.exportClientiZlinaCSV=exportClientiZlinaCSV;
  window.MarinaDelivery={open,close,render,assign,assignDialog,done,remove,setRider,importReady,filterZone,showClientForm,lookupClient:lookupClientFromForm,saveClientNow:saveClientNowFromForm};
  document.addEventListener('DOMContentLoaded',()=>{ensureDom();riders();render();});
  window.addEventListener('storage',()=>{try{render()}catch(e){}});
})();
