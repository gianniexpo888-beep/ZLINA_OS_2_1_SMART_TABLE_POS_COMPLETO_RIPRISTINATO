
(function(){
  if(window.__MARINA_DATE_OF_STOCKS_PRO_V174__) return;
  window.__MARINA_DATE_OF_STOCKS_PRO_V174__ = true;

  const KEY_PRODUCTS = 'marina_inventory_products_v1';
  const KEY_MOVS = 'marina_inventory_movements_v1';
  const KEY_PING = 'marina_inventory_ping';
  let suppressSetProductJournal = false;

  function readJSON(k, fb){ try{ return JSON.parse(localStorage.getItem(k) || JSON.stringify(fb)); }catch(e){ return fb; } }
  function writeJSON(k, v){ localStorage.setItem(k, JSON.stringify(v || [])); }
  function nowISO(){ return new Date().toISOString(); }
  function uid(prefix){ return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8); }
  function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim(); }
  function isoDate(v){ const d = v instanceof Date ? v : new Date(v || Date.now()); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function itDate(iso){ const a=String(iso||'').split('-'); return a.length===3 ? a[2]+'.'+a[1]+'.'+a[0] : String(iso||''); }
  function productMap(){ const m=new Map(); readJSON(KEY_PRODUCTS,[]).forEach(p=>{ if(p && p.sku) m.set(String(p.sku), p); }); return m; }
  function products(){ return readJSON(KEY_PRODUCTS,[]); }
  function movements(){ return readJSON(KEY_MOVS,[]); }
  function saveMovements(list){ writeJSON(KEY_MOVS, (list||[]).slice(0,5000)); try{ localStorage.setItem(KEY_PING,String(Date.now())); }catch(e){} }
  function movKind(m){
    const t = norm(m && m.type);
    const ref = String((m && m.ref) || '').toUpperCase();
    const note = norm((m && m.note) || '');
    if(t.includes('sale') || t.includes('vendita') || t.includes('scarico') || ref.startsWith('POS-') || note.includes('pos')) return 'sale';
    if(t.includes('load') || t.includes('carico') || t.includes('purchase') || t.includes('ordine') || t.includes('fornitore')) return 'load';
    if(t.includes('waste') || t.includes('scarto') || t.includes('perdita')) return 'waste';
    if(t.includes('correction') || t.includes('rettifica') || t.includes('manual')) return 'correction';
    return t || 'movement';
  }
  function signedDelta(m){
    const q = Math.abs(Number((m && m.qty) || 0));
    const k = movKind(m);
    if(k === 'load') return q;
    if(k === 'sale' || k === 'waste') return -q;
    if(k === 'correction') return Number((m && m.qty) || 0);
    return Number((m && m.qty) || 0);
  }
  function enrichMovement(rec){
    const pm = productMap();
    const p = pm.get(String(rec.sku||'')) || {};
    return Object.assign({
      id: uid('mov'),
      at: nowISO(),
      date: isoDate(new Date()),
      operator: 'POS',
      origin: 'POS',
      name: p.name || p.menuName || rec.name || rec.sku || '',
      category: p.category || p.menuCategory || rec.category || '',
      unit: p.unit || rec.unit || 'pz'
    }, rec || {});
  }
  function addMovement(rec){
    if(!rec || !rec.sku) return null;
    const list = movements();
    const full = enrichMovement(rec);
    list.unshift(full);
    saveMovements(list);
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
    return full;
  }
  window.marinaAddInventoryMovement = addMovement;

  function findProduct(inv, sale){
    const sku = String((sale && (sale.inventorySku || sale.sku)) || '').trim();
    if(sku){ const p = inv.find(x=>String(x.sku)===sku); if(p) return p; }
    const raw = String((sale && (sale.label || sale.name)) || '').trim();
    const n = norm(raw);
    if(!n) return null;
    let found = inv.find(p => norm(p.menuName || p.name) === n);
    if(found) return found;
    const cat = norm(sale && sale.category);
    if(cat) found = inv.find(p => norm(p.menuName || p.name) === n && norm(p.menuCategory || p.category) === cat);
    return found || null;
  }

  window.marinaDecrementInventoryFromCart = function(cartLines, refId){
    try{
      const inv = products().slice();
      const merged = new Map();
      (cartLines || []).forEach(item=>{
        if(item && (item.haus || item.wr)) return;
        const p = findProduct(inv, item);
        if(!p || !p.sku) return;
        const sku = String(p.sku);
        const qty = Number((item && item.qty) || 1);
        const cur = merged.get(sku) || {qty:0, saleValue:0, name:p.name||p.menuName||sku, category:p.category||p.menuCategory||'', unit:p.unit||'pz'};
        cur.qty += qty;
        cur.saleValue += Number((item && item.price) || p.price || 0) * qty;
        merged.set(sku, cur);
      });
      if(!merged.size) return;
      const movs = movements();
      suppressSetProductJournal = true;
      merged.forEach((data, sku)=>{
        const idx = inv.findIndex(p=>String(p.sku)===String(sku));
        if(idx < 0) return;
        const before = Number(inv[idx].qty || 0);
        const qty = Number(data.qty || 0);
        const after = before - qty;
        const unitCost = Number(inv[idx].cost || inv[idx].avgCost || inv[idx].lastCost || 0);
        const salePrice = qty ? Number(data.saleValue || 0) / qty : Number(inv[idx].price || 0);
        inv[idx] = Object.assign({}, inv[idx], {qty: after, updatedAt: nowISO()});
        movs.unshift(enrichMovement({
          sku: sku,
          type: 'sale',
          qty: qty,
          ref: refId || ('POS-' + Date.now()),
          origin: 'POS',
          operator: 'CASSA',
          name: data.name,
          category: data.category,
          unit: data.unit,
          beforeQty: before,
          afterQty: after,
          salePrice: salePrice,
          saleValue: Number(data.saleValue || 0),
          unitCost: unitCost,
          costValue: unitCost * qty,
          marginValue: Number(data.saleValue || 0) - (unitCost * qty),
          note: 'Vendita POS / scarico automatico (' + before + ' → ' + after + ')'
        }));
      });
      localStorage.setItem(KEY_PRODUCTS, JSON.stringify(inv));
      saveMovements(movs);
      suppressSetProductJournal = false;
    }catch(e){ suppressSetProductJournal = false; console.log('Date of Stocks PRO scarico vendita non riuscito', e); }
  };

  function wrapProductSetter(){
    const previousSetter = window.marinaInventorySetProducts;
    window.marinaInventorySetProducts = function(next){
      const before = products();
      if(typeof previousSetter === 'function') previousSetter(next || []); else localStorage.setItem(KEY_PRODUCTS, JSON.stringify(next || []));
      if(suppressSetProductJournal) return;
      try{
        const beforeMap = new Map(before.map(p=>[String(p.sku), p]));
        const after = Array.isArray(next) ? next : products();
        const movs = movements();
        after.forEach(p=>{
          if(!p || !p.sku) return;
          const old = beforeMap.get(String(p.sku));
          if(!old) return;
          const b = Number(old.qty || 0), a = Number(p.qty || 0);
          if(a === b) return;
          const diff = a - b;
          movs.unshift(enrichMovement({
            sku: p.sku,
            name: p.name || p.menuName || p.sku,
            category: p.category || p.menuCategory || '',
            unit: p.unit || 'pz',
            type: diff > 0 ? 'load' : 'correction',
            qty: Math.abs(diff),
            signedQty: diff,
            beforeQty: b,
            afterQty: a,
            origin: 'ADMIN/MAGAZZINO',
            operator: 'MANAGER',
            ref: 'MANUAL-' + Date.now(),
            note: diff > 0 ? 'Carico manuale da Admin/Magazzino' : 'Rettifica/scarico manuale da Admin/Magazzino'
          }));
        });
        saveMovements(movs);
      }catch(e){ console.log('Journal manuale non riuscito', e); }
    };
  }
  wrapProductSetter();

  function reportData(dateIso){
    const allProducts = products();
    const allMovs = movements().map(m=>enrichMovement(m));
    const pm = new Map(allProducts.map(p=>[String(p.sku), p]));
    const start = new Date(dateIso+'T00:00:00');
    const end = new Date(dateIso+'T23:59:59.999');
    const dayMovs = allMovs.filter(m=>{ const d=new Date(m.at || m.date || 0); return d>=start && d<=end; });
    const afterMovs = allMovs.filter(m=>{ const d=new Date(m.at || m.date || 0); return d>end; });
    const skus = new Set();
    dayMovs.forEach(m=>m.sku && skus.add(String(m.sku)));
    allProducts.forEach(p=>{ if(Number(p.qty||0) <= Number(p.min||0)) skus.add(String(p.sku)); });
    const rows = [];
    skus.forEach(sku=>{
      const p = pm.get(String(sku)) || {};
      const curQty = Number(p.qty || 0);
      const afterDelta = afterMovs.filter(m=>String(m.sku)===String(sku)).reduce((s,m)=>s+signedDelta(m),0);
      const endQty = curQty - afterDelta;
      const movs = dayMovs.filter(m=>String(m.sku)===String(sku));
      const sum = {load:0, sale:0, correction:0, waste:0, movement:0, saleValue:0, costValue:0, marginValue:0};
      movs.forEach(m=>{
        const k = movKind(m); const q = Math.abs(Number(m.qty||0));
        if(sum[k] === undefined) sum.movement += Number(m.qty||0); else sum[k] += q;
        sum.saleValue += Number(m.saleValue||0);
        sum.costValue += Number(m.costValue||0);
        sum.marginValue += Number(m.marginValue||0);
      });
      const dayDelta = movs.reduce((s,m)=>s+signedDelta(m),0);
      const initial = endQty - dayDelta;
      rows.push({
        sku, name:p.name || p.menuName || (movs[0] && movs[0].name) || sku,
        category:p.category || p.menuCategory || (movs[0] && movs[0].category) || '',
        unit:p.unit || (movs[0] && movs[0].unit) || 'pz',
        initial, load:sum.load, sale:sum.sale, correction:sum.correction, waste:sum.waste, end:endQty, current:curQty,
        saleValue:sum.saleValue, costValue:sum.costValue, marginValue:sum.marginValue,
        min:Number(p.min||0), low: curQty <= Number(p.min||0), movementCount:movs.length
      });
    });
    rows.sort((a,b)=>String(a.category).localeCompare(String(b.category)) || String(a.name).localeCompare(String(b.name)));
    const totals = rows.reduce((t,r)=>{ t.load+=r.load; t.sale+=r.sale; t.correction+=r.correction; t.waste+=r.waste; t.saleValue+=r.saleValue; t.marginValue+=r.marginValue; if(r.low)t.low++; return t; }, {load:0,sale:0,correction:0,waste:0,saleValue:0,marginValue:0,low:0});
    return {version:'DATE_OF_STOCKS_PRO_v17_4', date:dateIso, createdAt:nowISO(), movementCount:dayMovs.length, rows, movements:dayMovs, totals};
  }

  function padR(s,n){ s=String(s==null?'':s); return s.length>=n?s.slice(0,n):s+' '.repeat(n-s.length); }
  function padL(s,n){ s=String(s==null?'':s); return s.length>=n?s.slice(0,n):' '.repeat(n-s.length)+s; }
  function eur(n){ return Number(n||0).toLocaleString('it-IT',{style:'currency',currency:'EUR'}); }
  function textReport(dateIso){
    const data = reportData(dateIso);
    window.marinaLastStockReport = data;
    let out='';
    out+='Strandgastro 2024 GmbH\n';
    out+='DATE OF STOCKS PRO / Warenbewegung\n';
    out+='Data: '+itDate(dateIso)+'\n';
    out+='Creato: '+new Date().toLocaleString('it-IT')+'\n';
    out+='-----------------------------------------------\n';
    out+='Movimenti: '+data.movementCount+'\n';
    out+='Carichi: '+data.totals.load+' | Vendite: '+data.totals.sale+' | Rettifiche: '+data.totals.correction+' | Scarti: '+data.totals.waste+'\n';
    out+='Venduto valore: '+eur(data.totals.saleValue)+' | Margine stimato: '+eur(data.totals.marginValue)+'\n';
    out+='Sotto scorta: '+data.totals.low+'\n';
    out+='-----------------------------------------------\n';
    out+=padR('ARTICOLO',18)+padL('INI',6)+padL('CAR',6)+padL('VEN',6)+padL('RET',6)+padL('FIN',6)+'\n';
    out+='-----------------------------------------------\n';
    if(!data.rows.length) out+='Nessun movimento per la data selezionata.\n';
    data.rows.forEach(r=>{
      out+=padR(r.name,18)+padL(r.initial,6)+padL(r.load,6)+padL(r.sale,6)+padL(r.correction || r.waste,6)+padL(r.end,6)+'\n';
      if(r.saleValue) out+='  Valore venduto: '+eur(r.saleValue)+' | Margine: '+eur(r.marginValue)+'\n';
      if(r.low) out+='  ! SOTTO SCORTA min '+r.min+' '+r.unit+' / attuale '+r.current+'\n';
    });
    out+='-----------------------------------------------\n';
    out+='Conferma = esporta JSON + CSV\n';
    return out;
  }
  function csvEscape(v){ v=String(v==null?'':v); return '"'+v.replace(/"/g,'""')+'"'; }
  function csvReport(data){
    const head=['date','sku','name','category','initial','load','sale','correction','waste','end','current','min','unit','saleValue','marginValue','low'];
    const lines=[head.join(';')];
    data.rows.forEach(r=>lines.push(head.map(k=>csvEscape(r[k])).join(';')));
    return lines.join('\n');
  }
  function download(name, text, type){
    const blob = new Blob([text], {type:type || 'text/plain'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click();
    setTimeout(()=>{ try{URL.revokeObjectURL(a.href)}catch(e){} a.remove(); }, 1200);
  }

  window.marinaStockReportData = reportData;
  window.buildStockDateReportText = textReport;
  window.openStockDateReport = function(){
    const def = isoDate(new Date());
    const dateIso = prompt('Data report magazzino PRO (YYYY-MM-DD)', def) || def;
    window.pendingReportType = 'STOCK_PRO';
    const paper=document.getElementById('reportPaper');
    if(paper){
      paper.textContent = textReport(dateIso);
      paper.style.width = 'min(860px,94vw)';
      paper.style.maxHeight = '78vh';
      paper.style.overflow = 'auto';
    }
    const btn=document.getElementById('reportConfirmBtn');
    if(btn) btn.textContent = 'Esporta JSON + CSV';
    const ov=document.getElementById('reportOverlay');
    if(ov) ov.classList.add('show');
  };
  window.exportStockDateReport = function(){
    const data = window.marinaLastStockReport || reportData(isoDate(new Date()));
    download('marina-date-of-stocks-pro-'+data.date+'.json', JSON.stringify(data,null,2), 'application/json');
    setTimeout(()=>download('marina-date-of-stocks-pro-'+data.date+'.csv', csvReport(data), 'text/csv;charset=utf-8'), 250);
    try{ if(typeof closeDailyReport==='function') closeDailyReport(); }catch(e){}
  };

  const oldConfirm = window.confirmDailyReport;
  window.confirmDailyReport = function(){
    if(window.pendingReportType === 'STOCK' || window.pendingReportType === 'STOCK_PRO') return window.exportStockDateReport();
    if(typeof oldConfirm === 'function') return oldConfirm.apply(this, arguments);
  };
})();
