
(function(){
  if(window.__MARINA_INVENTORY_JOURNAL_ENTERPRISE_V175__) return;
  window.__MARINA_INVENTORY_JOURNAL_ENTERPRISE_V175__ = true;

  var KEY_PRODUCTS = 'marina_inventory_products_v1';
  var KEY_MOVS = 'marina_inventory_movements_v1';
  var KEY_PING = 'marina_inventory_ping';

  function safeJSON(v, fb){ try{return JSON.parse(v);}catch(e){return fb;} }
  function nowISO(){ return new Date().toISOString(); }
  function uid(prefix){ return (prefix||'mov') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8); }
  function normSku(x){ return String(x && x.sku || x || '').trim(); }
  function productMap(list){
    var m = new Map();
    (Array.isArray(list)?list:[]).forEach(function(p){
      var sku = normSku(p); if(sku) m.set(sku, p);
    });
    return m;
  }
  function loadMovs(){ return safeJSON(localStorage.getItem(KEY_MOVS) || '[]', []); }
  function saveMovs(movs){
    try{ localStorage.setItem(KEY_MOVS, JSON.stringify((movs||[]).slice(0,5000))); }catch(e){}
    try{ localStorage.setItem(KEY_PING, String(Date.now())); }catch(e){}
    try{ window.dispatchEvent(new StorageEvent('storage', {key:KEY_MOVS, newValue:localStorage.getItem(KEY_MOVS)})); }catch(e){ try{ window.dispatchEvent(new Event('storage')); }catch(_){} }
  }
  function recentDuplicate(movs, rec){
    var t = Date.now();
    return (movs||[]).some(function(m){
      var mt = Date.parse(m.at || m.createdAt || 0) || 0;
      return Math.abs(t-mt) < 2500 && String(m.sku||'')===String(rec.sku||'') && String(m.type||'')===String(rec.type||'') && Math.abs(Number(m.qty||0)-Number(rec.qty||0)) < 0.0001;
    });
  }
  function addMovement(rec){
    if(!rec || !rec.sku || !Number(rec.qty)) return null;
    var movs = loadMovs();
    var full = Object.assign({
      id: uid('mov'),
      at: nowISO(),
      operator: rec.operator || 'SYSTEM',
      origin: rec.origin || rec.source || 'POS',
      source: rec.source || rec.origin || 'POS',
      ref: rec.ref || '',
      note: rec.note || '',
      version: 'v17.5-enterprise-journal'
    }, rec);
    if(recentDuplicate(movs, full)) return null;
    movs.unshift(full);
    saveMovs(movs);
    return full;
  }

  window.marinaAddInventoryMovement = addMovement;

  window.marinaRecordInventorySnapshotDiffs = function(beforeList, afterList, opt){
    opt = opt || {};
    var before = productMap(beforeList);
    var after = productMap(afterList);
    var out = [];
    after.forEach(function(p, sku){
      var old = before.get(sku) || {};
      var oldQty = Number(old.qty || 0);
      var newQty = Number(p.qty || 0);
      var diff = newQty - oldQty;
      if(!diff) return;
      var type = opt.type || (diff > 0 ? 'carico' : 'scarico');
      var qty = Math.abs(diff);
      var rec = addMovement({
        sku: sku,
        name: p.name || p.menuName || old.name || old.menuName || sku,
        category: p.category || p.menuCategory || old.category || old.menuCategory || '',
        type: type,
        qty: qty,
        beforeQty: oldQty,
        afterQty: newQty,
        unitCost: Number(p.cost || p.avgCost || p.lastCost || old.cost || 0),
        unitPrice: Number(p.price || old.price || 0),
        source: opt.source || 'AUTO_DIFF',
        origin: opt.origin || 'MAGAZZINO',
        operator: opt.operator || 'SYSTEM',
        ref: opt.ref || 'AUTO-DIFF-' + Date.now(),
        note: opt.note || ('Journal automatico quantità: ' + oldQty + ' → ' + newQty)
      });
      if(rec) out.push(rec);
    });
    return out;
  };

  // Protezione: intercetta modifiche dirette dei prodotti e crea il movimento solo se nessun altro modulo lo ha già scritto.
  var nativeSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(key, value){
    var beforeProducts = null;
    if(String(key) === KEY_PRODUCTS){
      beforeProducts = safeJSON(localStorage.getItem(KEY_PRODUCTS) || '[]', []);
    }
    var res = nativeSetItem(key, value);
    if(String(key) === KEY_PRODUCTS && beforeProducts){
      var afterProducts = safeJSON(String(value || '[]'), []);
      setTimeout(function(){
        try{
          window.marinaRecordInventorySnapshotDiffs(beforeProducts, afterProducts, {
            source:'AUTO_DIFF', origin:'MAGAZZINO', operator:'SYSTEM', ref:'AUTO-DIFF', note:'Movimento ricostruito da variazione quantità'
          });
        }catch(e){}
      }, 350);
    }
    return res;
  };

  // Alias compatibili stile Vectron/Journaling
  window.marinaInventoryJournal = {
    add: addMovement,
    movements: loadMovs,
    recordDiffs: window.marinaRecordInventorySnapshotDiffs,
    exportCSV: function(dateIso){
      var movs = loadMovs();
      if(dateIso){ movs = movs.filter(function(m){ return String(m.at||'').slice(0,10) === dateIso; }); }
      var header = ['data','tipo','sku','articolo','categoria','qty','prima','dopo','origine','operatore','ref','note'];
      var rows = movs.map(function(m){ return [m.at||'',m.type||'',m.sku||'',m.name||'',m.category||'',m.qty||'',m.beforeQty||'',m.afterQty||'',m.origin||m.source||'',m.operator||'',m.ref||'',m.note||'']; });
      var csv = [header].concat(rows).map(function(r){ return r.map(function(v){ return '"' + String(v).replace(/"/g,'""') + '"'; }).join(';'); }).join('\n');
      var blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'marina-inventory-journal-' + (dateIso || new Date().toISOString().slice(0,10)) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
    }
  };
})();
