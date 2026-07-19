
(function(){
if(window.__TOP_SELLER_ANALYTICS_QUICK_RELOAD_V183__) return;
window.__TOP_SELLER_ANALYTICS_QUICK_RELOAD_V183__ = true;

const KEY_MOVS = 'marina_inventory_movements_v1';
const KEY_PRODUCTS = 'marina_inventory_products_v1';
let currentRange = 'today';
let currentMode = 'qty';
let currentView = 'quick';
let lastData = null;

function isBerichtOpen(){
  const ov=document.getElementById('berichtOriginalOverlay');
  return !!(ov && ov.classList.contains('show'));
}
function syncTopSellerBerichtVisibility(){
  const visible=isBerichtOpen();
  document.body.classList.toggle('topSellerBerichtVisible', visible);
  if(!visible){
    const panel=document.getElementById('topSellerPanel');
    const door=document.getElementById('topSellerDoor');
    if(panel){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); }
    if(door){ door.setAttribute('aria-expanded','false'); }
  }
}

function esc(s){return String(s||'').replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c];});}
function readJSON(k, fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
function eur(n){return Number(n||0).toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:2});}
function niceNum(n){return (Math.round(Number(n||0)*100)/100).toString().replace('.',',');}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();}
function startOfDay(d){const x=new Date(d); x.setHours(0,0,0,0); return x;}
function endOfDay(d){const x=new Date(d); x.setHours(23,59,59,999); return x;}
function startOfWeek(d){const x=startOfDay(d); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return x;}
function startOfMonth(d){const x=startOfDay(d); x.setDate(1); return x;}
function rangeFor(kind, offset){
  const now=new Date(); let s,e;
  if(kind==='yesterday'){const y=new Date(now); y.setDate(y.getDate()-1); s=startOfDay(y); e=endOfDay(y);}
  else if(kind==='week'){s=startOfWeek(now); e=now; if(offset){e=new Date(s.getTime()-1); s=startOfWeek(e);}}
  else if(kind==='month'){s=startOfMonth(now); e=now; if(offset){e=new Date(s.getTime()-1); s=startOfMonth(e);}}
  else if(kind==='all'){s=new Date(0); e=new Date(8640000000000000);}
  else {s=startOfDay(now); e=now; if(offset){const y=new Date(now); y.setDate(y.getDate()-1); s=startOfDay(y); e=endOfDay(y);}}
  return {start:s,end:e};
}
function isSale(m){
  const t=norm(m && m.type), n=norm(m && m.note), r=String((m&&m.ref)||'').toUpperCase();
  return t.includes('sale') || t.includes('vendita') || t.includes('scarico') || r.startsWith('POS-') || n.includes('vendita pos') || n.includes('scarico automatico');
}
function movementDate(m){return new Date((m && (m.at||m.createdAt||m.date)) || 0);}
function movementQty(m){return Math.abs(Number((m && (m.qty || m.quantity)) || 0));}
function movementValue(m, qty){
  const direct=Number(m && (m.saleValue || m.value || m.total));
  if(direct) return direct;
  const unit=Number(m && (m.salePrice || m.unitPrice || m.price));
  return unit ? unit * (qty||movementQty(m)) : 0;
}
function labelOf(m){return String((m && (m.name || m.label || m.menuName || m.sku)) || 'Articolo');}
function catOf(m){return String((m && (m.category || m.menuCategory)) || 'Senza categoria');}
function productMap(){
  const map=new Map();
  readJSON(KEY_PRODUCTS,[]).forEach(p=>{
    if(!p) return;
    const sku=String(p.sku||''); if(sku) map.set('sku:'+sku,p);
    const key=norm((p.menuCategory||p.category||'')+'|'+(p.menuName||p.name||'')); if(key) map.set('name:'+key,p);
    const key2=norm(p.menuName||p.name||''); if(key2 && !map.has('plain:'+key2)) map.set('plain:'+key2,p);
  });
  return map;
}
function findProductForRow(row, pmap){
  if(row.sku && pmap.has('sku:'+row.sku)) return pmap.get('sku:'+row.sku);
  const key=norm((row.category||'')+'|'+(row.name||''));
  if(key && pmap.has('name:'+key)) return pmap.get('name:'+key);
  const plain=norm(row.name||'');
  return pmap.get('plain:'+plain)||{};
}
function reloadArea(row){
  const s=norm((row.category||'')+' '+(row.name||'')+' '+(row.sku||''));
  if(s.includes('langnese')||s.includes('magnum')||s.includes('calippo')||s.includes('cornetto')||s.includes('flutsch')||s.includes('nogger')) return 'Gelati';
  if(s.includes('getraenke')||s.includes('getranke')||s.includes('cola')||s.includes('bier')||s.includes('jever')||s.includes('weizen')||s.includes('wasser')||s.includes('espresso')||s.includes('kaffee')||s.includes('spritz')) return 'Bar';
  if(s.includes('speisen')||s.includes('snacks')||s.includes('pommes')||s.includes('backfisch')||s.includes('schnitzel')||s.includes('pollo')||s.includes('lachs')) return 'Cucina';
  return 'Banco';
}
function collect(kind, offset){
  const range=rangeFor(kind, offset);
  const movs=readJSON(KEY_MOVS,[]).filter(m=>isSale(m)).filter(m=>{const d=movementDate(m); return d>=range.start && d<=range.end;});
  const items=new Map(), cats=new Map(); let totalQty=0,totalValue=0;
  movs.forEach(m=>{
    const qty=movementQty(m); if(!qty) return;
    const value=movementValue(m, qty);
    const key=String(m.sku || catOf(m)+'|'+labelOf(m));
    const old=items.get(key)||{sku:String(m.sku||''), name:labelOf(m), category:catOf(m), qty:0, value:0, count:0};
    old.qty+=qty; old.value+=value; old.count+=1;
    if(!old.name || old.name===old.sku) old.name=labelOf(m);
    items.set(key, old);
    const ckey=catOf(m);
    const co=cats.get(ckey)||{name:ckey, qty:0, value:0};
    co.qty+=qty; co.value+=value; cats.set(ckey,co);
    totalQty+=qty; totalValue+=value;
  });
  const itemRows=Array.from(items.values()).sort((a,b)=> currentMode==='value' ? (b.value-a.value || b.qty-a.qty) : (b.qty-a.qty || b.value-a.value));
  const catRows=Array.from(cats.values()).sort((a,b)=>b.value-a.value || b.qty-a.qty);
  return {range, items:itemRows, cats:catRows, totalQty, totalValue, movementCount:movs.length};
}
function withTrend(data){
  if(currentRange==='all') return data.items.map(x=>Object.assign({trend:null},x));
  const prev=collect(currentRange,true);
  const pmap=new Map(prev.items.map(x=>[x.sku||x.name,x]));
  return data.items.map(x=>{
    const p=pmap.get(x.sku||x.name); const base=currentMode==='value' ? Number(p&&p.value||0) : Number(p&&p.qty||0);
    const cur=currentMode==='value' ? Number(x.value||0) : Number(x.qty||0);
    let trend=null; if(base>0) trend=((cur-base)/base)*100; else if(cur>0) trend=100;
    return Object.assign({trend},x);
  });
}
function reloadRows(data){
  const pmap=productMap();
  return data.items.map(row=>{
    const p=findProductForRow(row,pmap);
    const stock=Number(p.qty||0), min=Number(p.min||0), unit=p.unit||row.unit||'pz';
    const target = min>0 ? Math.max(min*2, row.qty) : row.qty;
    const suggest = Math.max(0, Math.ceil(target - stock));
    const urgent = min>0 && stock <= min;
    const warn = urgent || row.qty >= Math.max(8, min || 8) || suggest>0;
    return Object.assign({}, row, {stock,min,unit,target,suggest,urgent,warn,area:reloadArea(row)});
  }).filter(r=>r.warn || r.qty>=5).sort((a,b)=>(b.urgent-a.urgent)||(b.suggest-a.suggest)||(b.qty-a.qty));
}
function setText(id,v){const el=document.getElementById(id); if(el) el.textContent=v;}
function renderTopSeller(){
  const panel=document.getElementById('topSellerPanel'); if(panel) panel.setAttribute('data-view', currentView);
  const rows=document.getElementById('topSellerRows'); if(!rows) return;
  const data=collect(currentRange,false); lastData=data;
  const items=withTrend(data);
  setText('topSellerKpiItems', String(data.items.length));
  setText('topSellerKpiQty', niceNum(data.totalQty));
  setText('topSellerKpiValue', currentView==='quick' ? '—' : eur(data.totalValue));
  const subtitle=document.querySelector('.topSellerSubtitle');
  if(subtitle) subtitle.textContent = currentView==='reload' ? 'Ricarica consigliata da uscite + stock' : (currentView==='quick' ? 'Graduatoria prodotti singoli in tempo reale' : 'Analytics da journal movimenti inventario');
  if(!items.length){ rows.innerHTML='<div style="opacity:.72;padding:12px;text-align:center;border:1px dashed rgba(255,255,255,.18);border-radius:12px">Nessuna vendita nel periodo selezionato</div>'; }
  else{
    rows.innerHTML=items.map((x,i)=>{
      let t='', cls='flat';
      if(typeof x.trend==='number' && isFinite(x.trend)){
        if(x.trend>1){cls='up'; t='↑ '+Math.round(x.trend)+'%';}
        else if(x.trend<-1){cls='down'; t='↓ '+Math.abs(Math.round(x.trend))+'%';}
        else {cls='flat'; t='→';}
      }
      return `<div class="topSellerRow"><div class="topSellerRank">${i+1}</div><div class="topSellerName" title="${esc(x.name)}">${esc(x.name)}</div><div class="topSellerQty">${niceNum(x.qty)}x</div><div class="topSellerValue">${eur(x.value)}</div><div class="topSellerTrend ${cls}">${t}</div></div>`;
    }).join('');
  }
  const cats=document.getElementById('topSellerCategories');
  if(cats){ cats.innerHTML=data.cats.length ? data.cats.map(c=>`<div class="topSellerCatRow"><div class="topSellerCatName" title="${esc(c.name)}">${esc(c.name)}</div><div class="topSellerCatQty">${niceNum(c.qty)}x</div><div class="topSellerCatValue">${eur(c.value)}</div></div>`).join('') : '<div style="opacity:.65;padding:8px;text-align:center">Nessuna categoria</div>'; }
  const rel=document.getElementById('topSellerReloadRows');
  if(rel){
    const rr=reloadRows(data);
    rel.innerHTML = rr.length ? rr.map(r=>`<div class="topSellerReloadRow ${r.urgent?'urgent':'warn'}"><div><div class="topSellerReloadName" title="${esc(r.name)}">${esc(r.name)}</div><div class="topSellerReloadMeta"><span class="topSellerReloadArea">${esc(r.area)}</span> • stock ${niceNum(r.stock)} / min ${niceNum(r.min)} ${esc(r.unit)}</div></div><div class="topSellerReloadSold">${niceNum(r.qty)}x usc.</div><div class="topSellerReloadQty">${r.suggest>0?('+'+niceNum(r.suggest)):'controlla'}</div></div>`).join('') : '<div style="opacity:.72;padding:12px;text-align:center;border:1px dashed rgba(255,255,255,.18);border-radius:12px">Nessuna ricarica critica nel periodo</div>';
  }
  const meta=document.getElementById('topSellerMeta');
  if(meta){
    const r=data.range; meta.textContent='Periodo: '+r.start.toLocaleDateString('it-IT')+' '+r.start.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+' → '+(currentRange==='all'?'tutto':r.end.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}))+' • Movimenti vendita: '+data.movementCount+' • Vista: '+currentView.toUpperCase()+' • Live 1,2s';
  }
}
function setOpen(open){
  syncTopSellerBerichtVisibility();
  if(open && !isBerichtOpen()) open=false;
  const panel=document.getElementById('topSellerPanel'); const door=document.getElementById('topSellerDoor');
  if(!panel||!door) return;
  panel.classList.toggle('open', !!open);
  panel.setAttribute('aria-hidden', open?'false':'true');
  door.setAttribute('aria-expanded', open?'true':'false');
  if(open) renderTopSeller();
}
function exportCSV(){
  const data=lastData || collect(currentRange,false);
  const rows = currentView==='reload' ? reloadRows(data) : data.items;
  const head=currentView==='reload' ? ['rank','sku','articolo','area','venduti','stock','min','ricarica'] : ['rank','sku','articolo','categoria','quantita','incasso'];
  const bodyRows = rows.map((x,i)=> currentView==='reload' ? [i+1,x.sku,x.name,x.area,x.qty,x.stock,x.min,x.suggest] : [i+1,x.sku,x.name,x.category,x.qty,x.value]);
  const lines=[head.join(';')].concat(bodyRows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(';')));
  const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(currentView==='reload'?'reload':'top-seller')+'-'+currentRange+'-'+new Date().toISOString().slice(0,10)+'.csv'; document.body.appendChild(a); a.click();
  setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){} a.remove();},1000);
}
document.addEventListener('DOMContentLoaded',function(){
  const door=document.getElementById('topSellerDoor'); const close=document.getElementById('topSellerClose'); const exp=document.getElementById('topSellerExport');
  const panel=document.getElementById('topSellerPanel'); if(panel) panel.setAttribute('data-view', currentView);
  if(door) door.addEventListener('click',function(){ const panel=document.getElementById('topSellerPanel'); setOpen(!(panel&&panel.classList.contains('open'))); });
  if(close) close.addEventListener('click',function(){ setOpen(false); });
  if(exp) exp.addEventListener('click',exportCSV);
  const bericht=document.getElementById('berichtOriginalOverlay');
  if(bericht){ try{ new MutationObserver(syncTopSellerBerichtVisibility).observe(bericht,{attributes:true,attributeFilter:['class','style']}); }catch(e){} }
  syncTopSellerBerichtVisibility();
  document.querySelectorAll('.topSellerView').forEach(btn=>btn.addEventListener('click',function(){currentView=btn.getAttribute('data-view')||'quick'; document.querySelectorAll('.topSellerView').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  document.querySelectorAll('.topSellerTab').forEach(btn=>btn.addEventListener('click',function(){currentRange=btn.getAttribute('data-range')||'today'; document.querySelectorAll('.topSellerTab').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  document.querySelectorAll('.topSellerMode').forEach(btn=>btn.addEventListener('click',function(){currentMode=btn.getAttribute('data-mode')||'qty'; document.querySelectorAll('.topSellerMode').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  renderTopSeller();
});
window.addEventListener('storage',function(e){ if(!e || !e.key || e.key===KEY_MOVS || e.key===KEY_PRODUCTS || e.key==='marina_inventory_ping') renderTopSeller(); });
setInterval(renderTopSeller,1200);
})();
