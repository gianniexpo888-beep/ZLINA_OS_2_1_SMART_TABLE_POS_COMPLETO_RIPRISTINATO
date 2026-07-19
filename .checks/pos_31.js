
/* v16.5 — Ripristino comunicazione tra Magazzino centrale, Admin leggero e vecchio storage Zlina.
   Mantiene sincronizzate le chiavi marina_inventory_* e zl_manual_inventory_* senza toccare vendita/KDC. */
(function(){
  if(window.__marinaMagazziniBridgeV165) return;
  window.__marinaMagazziniBridgeV165 = true;

  const PAIRS = [
    ['marina_inventory_products_v1','zl_manual_inventory_products_v1'],
    ['marina_inventory_movements_v1','zl_manual_inventory_movements_v1'],
    ['marina_inventory_purchase_orders_v1','zl_manual_inventory_purchase_orders_v1'],
    ['marina_inventory_suppliers_v1','zl_manual_inventory_suppliers_v1'],
    ['marina_inventory_categories_v1','zl_manual_inventory_categories_v1'],
    ['marina_inventory_autoseeded_v1','zl_manual_inventory_autoseeded_v1']
  ];
  const IMG_PAIRS = [
    ['marina_inventory_product_images_v1','zl_manual_inventory_product_images_v1'],
    ['marina_inventory_category_images_v1','zl_manual_inventory_category_images_v1']
  ];
  const PING_KEYS = ['marina_inventory_ping','zl_manual_inventory_ping','marina_realtime_ping','zlina_realtime_ping'];

  function read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      if(raw === null || raw === undefined || raw === '') return fallback;
      return JSON.parse(raw);
    }catch(e){ return fallback; }
  }
  function write(key, value){
    try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){}
  }
  function now(){ return new Date().toISOString(); }
  function stamp(){
    const t = String(Date.now());
    PING_KEYS.forEach(k=>{try{localStorage.setItem(k,t)}catch(e){}});
  }
  function recTime(x){
    const t = Date.parse((x && (x.updatedAt || x.createdAt || x.time || x.ts)) || '');
    return isFinite(t) ? t : 0;
  }
  function keyOf(rec, i){
    if(!rec || typeof rec !== 'object') return 'idx:' + i;
    return String(rec.sku || rec.id || rec.raw || rec.name || rec.code || rec.key || ('idx:'+i));
  }
  function mergeArrays(a,b){
    a = Array.isArray(a) ? a : [];
    b = Array.isArray(b) ? b : [];
    const map = new Map();
    [...a, ...b].forEach((rec,i)=>{
      if(!rec || typeof rec !== 'object') return;
      const k = keyOf(rec,i);
      const old = map.get(k);
      if(!old){ map.set(k, rec); return; }
      const newer = recTime(rec) >= recTime(old) ? rec : old;
      const older = newer === rec ? old : rec;
      map.set(k, Object.assign({}, older, newer));
    });
    return Array.from(map.values());
  }
  function mergeObjects(a,b){ return Object.assign({}, (a&&typeof a==='object'?a:{}), (b&&typeof b==='object'?b:{})); }
  function syncPair(main, legacy){
    const a = read(main, null), b = read(legacy, null);
    if(Array.isArray(a) || Array.isArray(b)){
      const m = mergeArrays(a,b);
      write(main,m); write(legacy,m); return m;
    }
    if((a && typeof a === 'object') || (b && typeof b === 'object')){
      const m = mergeObjects(a,b);
      write(main,m); write(legacy,m); return m;
    }
    if(a !== null && b === null){ write(legacy,a); return a; }
    if(b !== null && a === null){ write(main,b); return b; }
    return a;
  }

  window.marinaMagazziniBridgeSync = function(){
    PAIRS.forEach(p=>syncPair(p[0],p[1]));
    IMG_PAIRS.forEach(p=>syncPair(p[0],p[1]));
    stamp();
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
    try{ if(window.marinaAdminApplyOverrides) window.marinaAdminApplyOverrides(); }catch(e){}
    try{ if(window.refreshMenuImagesEverywhere) window.refreshMenuImagesEverywhere(); }catch(e){}
    return true;
  };

  // Patch dei setter principali: ogni salvataggio da Admin leggero aggiorna anche il Magazzino centrale/legacy.
  function patchSetter(name, main, legacy){
    const original = window[name];
    window[name] = function(value){
      try{ if(typeof original === 'function') original(value); }catch(e){}
      try{ write(main, value); write(legacy, value); stamp(); }catch(e){}
      try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
      return value;
    };
  }
  // Se i setter sono già esposti dal magazzino, li rinforziamo; se non lo sono ancora, li creiamo.
  if(!window.marinaInventoryProducts) window.marinaInventoryProducts = function(){ return read('marina_inventory_products_v1', []); };
  if(!window.marinaInventorySetProducts) window.marinaInventorySetProducts = function(v){ write('marina_inventory_products_v1', v||[]); stamp(); };
  patchSetter('marinaInventorySetProducts','marina_inventory_products_v1','zl_manual_inventory_products_v1');

  // Aggancio pulsanti che modificano dati: subito dopo il click risincronizza e ridisegna.
  document.addEventListener('click', function(ev){
    const id = ev && ev.target && ev.target.id;
    if(!id) return;
    if(['zl-save-product','zl-clear-form','zl-save-category','zl-reset-category','zl-save-supplier','zl-delete-supplier','zl-inv-sync','zl-inv-import','zl-admin-save','zl-admin-duplicate','zl-admin-delete','adminSave','adminDuplicate','adminDelete'].includes(id)){
      setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 120);
      setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 600);
    }
  }, true);

  // Import/Export e scelta immagini aggiornano spesso localStorage in modo asincrono.
  document.addEventListener('change', function(ev){
    const id = ev && ev.target && ev.target.id;
    if(!id) return;
    if(['zl-inv-import-file','zl-img-product-file','zl-img-category-file'].includes(id)){
      setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 500);
      setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 1500);
    }
  }, true);

  window.addEventListener('storage', function(e){
    if(!e || !e.key) return;
    const watched = PAIRS.flat().concat(IMG_PAIRS.flat()).concat(PING_KEYS);
    if(watched.includes(e.key)) setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(err){} }, 80);
  });

  // Sincronizzazione iniziale e quando la pagina torna visibile.
  setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 250);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) setTimeout(()=>{ try{ window.marinaMagazziniBridgeSync(); }catch(e){} }, 80); });
})();
