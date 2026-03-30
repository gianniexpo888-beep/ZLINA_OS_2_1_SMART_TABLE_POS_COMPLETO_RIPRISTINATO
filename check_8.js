
(function(){
  const KEY_PRODUCTS = 'marina_inventory_products_v1';
  const KEY_AUTOSEEDED = 'marina_inventory_autoseeded_v1';
  const KEY_MOVS = 'marina_inventory_movements_v1';
  const KEY_ORDERS = 'marina_inventory_purchase_orders_v1';
  const KEY_SUPPLIERS = 'marina_inventory_suppliers_v1';
  const KEY_CATEGORIES = 'marina_inventory_categories_v1';
  const KEY_PRODUCT_IMAGES = 'marina_inventory_product_images_v1';
  const KEY_CATEGORY_IMAGES = 'marina_inventory_category_images_v1';
  const $ = (id) => document.getElementById(id);
  const euroFmt = (n) => new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(Number(n||0));
  const esc = (s) => String(s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const uid = (p='id') => p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,7);
  const norm = (v) => String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const catKey = (v) => { const n = norm(v).replace(/\s+/g,''); const map={getranke:'GETRAENKE',getraenke:'GETRAENKE',fischbrotchen:'FISCHBROETCHEN',fischbroetchen:'FISCHBROETCHEN',backwaren:'BACKWAREN',pizza:'PIZZA',pizze:'PIZZA',snacks:'SNACKS',speisen:'SPEISEN',kuchen:'KUCHEN',eis:'EIS',langnese:'LANGNESE'}; return map[n] || String(v||'').trim().toUpperCase(); };
  const matchKey = (name, category) => catKey(category) + '|' + norm(name);
  const skuFromMenu = (name, category) => ((['GETRAENKE','KUCHEN','LANGNESE','EIS'].includes(catKey(category)) ? 'BAR-' : 'FOOD-') + String(name||'')).toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  let editingSku = null;

  function migrateOldInventoryKeys(){
    try{
      [['zl_manual_inventory_products_v1',KEY_PRODUCTS],['zl_manual_inventory_movements_v1',KEY_MOVS],['zl_manual_inventory_purchase_orders_v1',KEY_ORDERS],['zl_manual_inventory_autoseeded_v1',KEY_AUTOSEEDED],['zl_manual_inventory_suppliers_v1',KEY_SUPPLIERS],['zl_manual_inventory_categories_v1',KEY_CATEGORIES]].forEach(function(pair){
        if(localStorage.getItem(pair[1]) == null && localStorage.getItem(pair[0]) != null) localStorage.setItem(pair[1], localStorage.getItem(pair[0]));
      });
    }catch(e){}
  }

  function load(key, fb){ try{ return JSON.parse(localStorage.getItem(key) || JSON.stringify(fb)); }catch(e){ return fb; } }
  let persistFileHandle = null;
  let persistSaveTimer = null;
  function persistentSnapshot(){
    const data = {version:"PRO_v9_2_images_persistent", savedAt:new Date().toISOString(), localStorage:{}, images:{products:{}, categories:{}}};
    try{
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i); if(!k) continue;
        if(k.startsWith("marina_inventory_") || k.startsWith("zl_manual_inventory_") || k==="zlina_kds_signal" || k==="zlina_realtime_ping" || k==="marina_single_pos"){
          data.localStorage[k]=localStorage.getItem(k);
        }
      }
      data.images.products = JSON.parse(localStorage.getItem("marina_inventory_product_images_v1") || "{}");
      data.images.categories = JSON.parse(localStorage.getItem("marina_inventory_category_images_v1") || "{}");
    }catch(e){}
    return data;
  }
  function schedulePersistentSave(){ if(!persistFileHandle) return; clearTimeout(persistSaveTimer); persistSaveTimer=setTimeout(saveToPersistentFile,350); }
  async function saveToPersistentFile(){ if(!persistFileHandle || !persistFileHandle.createWritable) return; try{ const writable=await persistFileHandle.createWritable(); await writable.write(JSON.stringify(persistentSnapshot(),null,2)); await writable.close(); }catch(e){ console.warn("Archivio permanente non salvato",e); } }
  async function bindPersistentFile(){ if(!window.showSaveFilePicker){ alert("Archivio permanente automatico non supportato da questo browser. Usa Esporta dati / Importa dati. Consigliato: Chrome o Edge."); return; } try{ persistFileHandle=await window.showSaveFilePicker({suggestedName:"marina-pos-dati-permanenti.json",types:[{description:"Archivio dati POS Marina",accept:{"application/json":[".json"]}}]}); await saveToPersistentFile(); toast("💾 Archivio permanente collegato. Da ora ogni modifica viene salvata anche su file JSON."); }catch(e){} }
  function exportPersistentJSON(){ const data=persistentSnapshot(); const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="marina-pos-dati-permanenti-"+new Date().toISOString().slice(0,10)+".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); }
  function applyPersistentSnapshot(data){
    if(!data) return false;
    const store=data.localStorage || data; let n=0;
    Object.keys(store||{}).forEach(k=>{ const v=store[k]; if(typeof v==="string") localStorage.setItem(k,v); else localStorage.setItem(k,JSON.stringify(v)); n++; });
    if(data.images){
      if(data.images.products){ localStorage.setItem("marina_inventory_product_images_v1", JSON.stringify(data.images.products)); n++; }
      if(data.images.categories){ localStorage.setItem("marina_inventory_category_images_v1", JSON.stringify(data.images.categories)); n++; }
    }
    try{ localStorage.setItem("marina_inventory_ping",String(Date.now())); }catch(e){}
    migrateOldInventoryKeys(); ensureCategoryRegistry(); renderAll(); try{ renderCats(); renderGrid(); }catch(e){}
    toast("✅ Dati ripristinati: "+n+" chiavi caricate (incluse immagini)"); return true;
  }
  function importPersistentFile(file){ if(!file) return; const r=new FileReader(); r.onload=function(){ try{ applyPersistentSnapshot(JSON.parse(r.result)); }catch(e){ alert("File dati non valido"); } }; r.readAsText(file); }
  function save(key, val){ localStorage.setItem(key, JSON.stringify(val)); schedulePersistentSave(); }
  function products(){ return load(KEY_PRODUCTS, []); }
  function movements(){ return load(KEY_MOVS, []); }
  function purchaseOrders(){ return load(KEY_ORDERS, []); }
  function suppliers(){ return load(KEY_SUPPLIERS, []); }
  function categories(){ return load(KEY_CATEGORIES, []); }
  function productImages(){ return load(KEY_PRODUCT_IMAGES, {}); }
  function setProductImages(v){ save(KEY_PRODUCT_IMAGES, v || {}); }
  function categoryImages(){ return load(KEY_CATEGORY_IMAGES, {}); }
  function setCategoryImages(v){ save(KEY_CATEGORY_IMAGES, v || {}); }
  function imageKeyForMenu(label, cat){ return matchKey(String(label||'').replace(/\n/g,' '), cat); }
  function productImageForMenu(label, cat){
    try{
      const inv = products(); const clean = String(label||'').replace(/\n/g,' ').trim(); const key = imageKeyForMenu(clean, cat); const imgs = productImages();
      let p = inv.find(x => String(x.matchKey||'') === key) || inv.find(x => matchKey(x.menuName||x.name, x.menuCategory||x.category) === key);
      if(!p){ const n = norm(clean); const same = inv.filter(x => norm(x.menuName||x.name) === n); if(same.length === 1) p = same[0]; }
      // v15.9: priorità assoluta all'immagine collegata al PULSANTE POS reale.
      // Prima lo SKU magazzino poteva sovrascrivere il pulsante: es. GETRÄNKE / Cola
      // continuava a mostrare l'immagine salvata su BAR-PEPSI-ZERO-X24.
      return imgs[key] || (p && imgs[String(p.sku||'')]) || null;
    }catch(e){ return null; }
  }
  function categoryImage(raw){ return categoryImages()[String(raw||'')] || null; }

  // v15.8 FIX IMMAGINI DEFINITIVO
  // Le immagini prodotto possono essere collegate direttamente al pulsante reale del POS
  // (categoria + etichetta del bottone), non solo allo SKU di magazzino. Questo evita
  // il problema classico: SKU = BAR-PEPSI-ZERO-X24 ma pulsante POS = Cola zero.
  function menuImageValueFor(label, cat){ return 'MK::' + matchKey(String(label||'').replace(/\n/g,' '), cat); }
  function menuImageKeyFromValue(v){ return String(v||'').replace(/^MK::/,''); }
  function isMenuImageValue(v){ return String(v||'').startsWith('MK::'); }
  function menuImageOptions(){
    const out=[], seen=new Set();
    try{
      const cats = (typeof CATS !== 'undefined' ? CATS : []).filter(c=>c.id !== 'ABHOL_CAT');
      cats.forEach(c=>{
        const rows = (typeof LAYOUTS !== 'undefined' && LAYOUTS && LAYOUTS[c.id]) ? LAYOUTS[c.id] : [];
        rows.forEach(spec=>{
          const label = String((spec && spec[0]) || '').replace(/\n/g,' ').trim();
          if(!label) return;
          const key = matchKey(label, c.id);
          if(seen.has(key)) return;
          seen.add(key);
          out.push({value:'MK::'+key, label:categoryLabel(c.id)+' / '+label, key, cat:c.id, name:label});
        });
      });
    }catch(e){}
    return out.sort((a,b)=>a.label.localeCompare(b.label));
  }
  function selectedProductImageValue(){ return $('zl-img-product-select') ? $('zl-img-product-select').value : ''; }
  function productImageBySelectValue(v){
    const imgs = productImages();
    if(!v) return '';
    if(isMenuImageValue(v)) return imgs[menuImageKeyFromValue(v)] || '';
    return imgs[String(v)] || '';
  }
  function setProductImageBySelectValue(v, data){
    const imgs = productImages();
    if(isMenuImageValue(v)) imgs[menuImageKeyFromValue(v)] = data;
    else {
      imgs[String(v)] = data;
      try{
        const p = products().find(x=>String(x.sku||'')===String(v));
        if(p){
          const mk = String(p.matchKey||'') || matchKey(p.menuName||p.name, p.menuCategory||p.category);
          if(mk) imgs[mk] = data;
        }
      }catch(e){}
    }
    setProductImages(imgs);
  }
  function clearProductImageBySelectValue(v){
    const imgs = productImages();
    if(isMenuImageValue(v)) delete imgs[menuImageKeyFromValue(v)];
    else {
      delete imgs[String(v)];
      try{
        const p = products().find(x=>String(x.sku||'')===String(v));
        if(p){
          const mk = String(p.matchKey||'') || matchKey(p.menuName||p.name, p.menuCategory||p.category);
          if(mk) delete imgs[mk];
        }
      }catch(e){}
    }
    setProductImages(imgs);
  }
  function refreshMenuImagesEverywhere(){
    try{ localStorage.setItem('marina_inventory_ping', String(Date.now())); }catch(e){}
    try{ renderCats(); renderGrid(); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('marina:images-updated')); }catch(e){}
  }
  function setSuppliers(list){ save(KEY_SUPPLIERS, list); }
  function setCategories(list){ save(KEY_CATEGORIES, list); }
  function setProducts(list){ save(KEY_PRODUCTS, list); }
  function setMovements(list){ save(KEY_MOVS, list); }
  function setPurchaseOrders(list){ save(KEY_ORDERS, list); }

  function categoryLabel(raw){
    const r = String(raw || '').trim();
    const found = categories().find(c => String(c.raw) === r);
    if(found && found.display) return found.display;
    try{
      const c = (typeof CATS !== 'undefined' ? CATS : []).find(x => String(x.id) === r);
      if(c && c.label) return String(c.label).replace(/<br\s*\/?\>/gi, ' ');
    }catch(e){}
    return r;
  }
  function ensureCategoryRegistry(){
    const list = categories().slice();
    const byRaw = new Map(list.map(c => [String(c.raw), c]));
    const addRaw = (raw, label) => {
      raw = String(raw || '').trim();
      if(!raw || raw === 'ABHOL_CAT') return;
      if(!byRaw.has(raw)){
        const rec = {raw, display: label || raw, updatedAt:new Date().toISOString()};
        list.push(rec); byRaw.set(raw, rec);
      }
    };
    try{ (typeof CATS !== 'undefined' ? CATS : []).forEach(c => addRaw(c.id, String(c.label || c.id).replace(/<br\s*\/?\>/gi, ' '))); }catch(e){}
    try{ if(typeof PRICES !== 'undefined' && PRICES && typeof PRICES === 'object') Object.keys(PRICES).forEach(raw => addRaw(raw, categoryLabel(raw))); }catch(e){}
    setCategories(list);
    return list;
  }
  function supplierName(v){
    const key = String(v || '').trim();
    const s = suppliers().find(x => String(x.id||'').trim() === key || String(x.name||'').trim() === key || String(x.code||'').trim() === key);
    return s ? (s.name || s.code || key) : key;
  }
  function compressImageFile(file, cb){
    if(!file || !String(file.type||'').startsWith('image/')){ toast('Seleziona un file immagine'); return; }
    const reader = new FileReader();
    reader.onload = function(ev){ const img = new Image(); img.onload = function(){ const maxW=760,maxH=440; let w=img.width||maxW,h=img.height||maxH; const sc=Math.min(1,maxW/Math.max(1,w),maxH/Math.max(1,h)); w=Math.max(1,Math.round(w*sc)); h=Math.max(1,Math.round(h*sc)); const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h; canvas.getContext('2d').drawImage(img,0,0,w,h); cb(canvas.toDataURL('image/jpeg',.70)); }; img.onerror=function(){toast('Immagine non valida')}; img.src=ev.target.result; };
    reader.readAsDataURL(file);
  }
  function updateProductImagePreview(){ const box=$('zl-img-product-preview'); if(!box)return; const v=selectedProductImageValue(); const img=productImageBySelectValue(v); box.innerHTML=img?`<img src="${img}" alt="preview">`:'Nessuna immagine prodotto'; }
  function updateCategoryImagePreview(){ const box=$('zl-img-category-preview'); if(!box)return; const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; const img=raw?categoryImages()[raw]:''; box.innerHTML=img?`<img src="${img}" alt="preview">`:'Nessuna immagine categoria'; }
  function renderImageManagers(all){
    all=all||products(); const catSel=$('zl-img-category-select');
    if(catSel){ const cur=catSel.value; const cats=(typeof CATS!=='undefined'?CATS:[]).filter(c=>c.id!=='ABHOL_CAT'); catSel.innerHTML='<option value="">Categoria POS</option>'+cats.map(c=>`<option value="${esc(c.id)}">${esc(String(c.label||c.id).replace(/<br\s*\/?\>/gi,' '))}</option>`).join(''); if(cur)catSel.value=cur; updateCategoryImagePreview(); }
    const prodSel=$('zl-img-product-select');
    if(prodSel){
      const cur=prodSel.value;
      const menuOpts = menuImageOptions();
      const rows=all.slice().sort((a,b)=>String(a.category||'').localeCompare(String(b.category||''))||String(a.name||'').localeCompare(String(b.name||'')));
      prodSel.innerHTML='<option value="">Pulsante POS / Prodotto</option>'
        + '<optgroup label="PULSANTI POS REALI">'
        + menuOpts.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')
        + '</optgroup><optgroup label="SKU MAGAZZINO">'
        + rows.map(p=>`<option value="${esc(p.sku)}">${esc(p.sku)} - ${esc(p.name)}${p.menuCategory?' ('+esc(p.menuCategory)+')':''}</option>`).join('')
        + '</optgroup>';
      if(cur) prodSel.value=cur;
      updateProductImagePreview();
    }
  }
  function saveSelectedProductImage(file){ const v=selectedProductImageValue(); if(!v){toast('Seleziona prima un pulsante POS o prodotto');return;} compressImageFile(file,function(data){setProductImageBySelectValue(v,data); refreshMenuImagesEverywhere(); updateProductImagePreview(); toast('Immagine prodotto salvata e sincronizzata nel POS');}); }
  function saveSelectedCategoryImage(file){ const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; if(!raw){toast('Seleziona prima una categoria');return;} compressImageFile(file,function(data){const imgs=categoryImages(); imgs[raw]=data; setCategoryImages(imgs); refreshMenuImagesEverywhere(); updateCategoryImagePreview(); toast('Immagine categoria salvata e sincronizzata nel POS');}); }
  window.clearInventoryProductImage=function(){ const v=selectedProductImageValue(); if(!v){toast('Seleziona prima un pulsante POS o prodotto');return;} clearProductImageBySelectValue(v); refreshMenuImagesEverywhere(); updateProductImagePreview(); toast('Immagine prodotto rimossa dal POS'); };
  window.clearInventoryCategoryImage=function(){ const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; if(!raw){toast('Seleziona prima una categoria');return;} const imgs=categoryImages(); delete imgs[raw]; setCategoryImages(imgs); refreshMenuImagesEverywhere(); updateCategoryImagePreview(); toast('Immagine categoria rimossa dal POS'); };
  function upsertSupplierFromName(name){
    name = String(name || '').trim();
    if(!name) return;
    const list = suppliers().slice();
    if(list.some(s => String(s.id||'').trim() === name || String(s.name||'').trim().toLowerCase() === name.toLowerCase() || String(s.code||'').trim().toLowerCase() === name.toLowerCase())) return;
    list.push({id:uid('sup'), code:'', name, vat:'', contact:'', phone:'', email:'', address:'', note:'', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()});
    setSuppliers(list);
  }

  function inferMenuProducts(){
    const out = [];
    const defaultMinByCat = {
      GETRAENKE: 12,
      KUCHEN: 4,
      LANGNESE: 6,
      SPEISEN: 2,
      SNACKS: 4,
      BACKKARTOFFEL: 3,
      PIZZA: 3,
      FISCHBROETCHEN: 4,
      EIS: 6,
      PIZZA_MINI: 3,
      BACKWAREN: 8
    };
    const unitByCat = {
      GETRAENKE: 'pz',
      KUCHEN: 'pz',
      LANGNESE: 'pz',
      SPEISEN: 'pz',
      SNACKS: 'pz',
      BACKKARTOFFEL: 'pz',
      PIZZA: 'pz',
      FISCHBROETCHEN: 'pz',
      EIS: 'pz',
      PIZZA_MINI: 'pz',
      BACKWAREN: 'pz'
    };
    try{
      if(typeof PRICES !== 'undefined' && PRICES && typeof PRICES === 'object'){
        Object.entries(PRICES).forEach(([cat, rows]) => {
          Object.entries(rows || {}).forEach(([name, price]) => {
            const cleanCat = String(cat || '').trim();
            const cleanName = String(name || '').trim();
            if(!cleanName) return;
            const normCat = (typeof normalizePosCategory === 'function') ? normalizePosCategory(cleanCat) : cleanCat.toUpperCase();
            const isKitchen = (typeof isKitchenFoodCategory === 'function') ? isKitchenFoodCategory(normCat) : !['GETRAENKE','KUCHEN','LANGNESE','EIS'].includes(normCat);
            const skuPrefix = isKitchen ? 'FOOD-' : 'BAR-';
            out.push({
              sku: (skuPrefix + cleanName).toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''),
              name: cleanName,
              category: categoryLabel(cleanCat),
              menuName: cleanName,
              menuCategory: cleanCat,
              matchKey: matchKey(cleanName, cleanCat),
              supplier: '',
              price: Number(price || 0),
              cost: 0,
              avgCost: 0,
              lastCost: 0,
              qty: 0,
              min: Number(defaultMinByCat[cleanCat] ?? 0),
              unit: String(unitByCat[cleanCat] || 'pz')
            });
          });
        });
      }
    }catch(e){}
    return out;
  }

  
  function autoSeedInventoryFromMenu(){
    try{
      const alreadySeeded = load(KEY_AUTOSEEDED, false);
      const current = products();
      if(alreadySeeded || (Array.isArray(current) && current.length > 0)) return;

      const menu = inferMenuProducts();
      if(!menu.length) return;

      setProducts(menu);
      save(KEY_AUTOSEEDED, true);
    }catch(e){}
  }

function syncFromMenu(){
    const menu = inferMenuProducts();
    const list = products().slice();
    let changed = 0;
    menu.forEach(item => {
      let idx = list.findIndex(x => String(x.sku) === String(item.sku));
      if(idx === -1 && item.matchKey) idx = list.findIndex(x => String(x.matchKey || '') === String(item.matchKey));
      if(idx === -1){ list.push(item); changed++; }
      else {
        const prev = list[idx];
        const next = {...prev, name:item.name, category:prev.category || item.category, price:item.price, menuName:item.menuName, menuCategory:item.menuCategory, matchKey:item.matchKey};
        if(JSON.stringify(prev) !== JSON.stringify(next)){ list[idx] = next; changed++; }
      }
    });
    setProducts(list);
    autoSeedInventoryFromMenu();
  renderAll();
    toast('📦 Sincronizzazione menu completata: ' + changed + ' record aggiornati');
  }

  function toast(msg){
    if(typeof window.showNotification === 'function') window.showNotification(msg, 'success');
    else alert(msg);
  }

  function openOverlay(){ $('zl-inv-overlay').classList.add('open'); renderAll(); }
  function closeOverlay(){ $('zl-inv-overlay').classList.remove('open'); }

  function statusOf(p){
    const q = Number(p.qty||0), m = Number(p.min||0);
    if(q <= 0) return {cls:'bad', label:'Esaurito'};
    if(q <= m) return {cls:'low', label:'Scorta bassa'};
    return {cls:'ok', label:'OK'};
  }

  function clearForm(){ editingSku = null; ['sku','name','category','supplier','price','cost','qty','min','unit'].forEach(k => $('zl-form-' + k).value = ''); if($('zl-form-menu-category')) $('zl-form-menu-category').value=''; if($('zl-form-menu-product')) $('zl-form-menu-product').innerHTML='<option value="">Prodotto menu automatico</option>'; }

  function fillForm(p){
    editingSku = p.sku;
    $('zl-form-sku').value = p.sku || '';
    $('zl-form-name').value = p.name || '';
    $('zl-form-category').value = p.category || '';
    $('zl-form-supplier').value = p.supplier || '';
    $('zl-form-price').value = Number(p.price||0);
    $('zl-form-cost').value = Number(p.cost || p.avgCost || p.lastCost || 0);
    $('zl-form-qty').value = Number(p.qty||0);
    $('zl-form-min').value = Number(p.min||0);
    $('zl-form-unit').value = p.unit || 'pz';
    if($('zl-form-menu-category')){ $('zl-form-menu-category').value = p.menuCategory || p.category || ''; renderMenuProductSelect(); $('zl-form-menu-product').value = p.menuName || p.name || ''; }
  }

  function saveProduct(){
    const menuCategory = $('zl-form-menu-category') ? $('zl-form-menu-category').value.trim() : '';
    const menuName = $('zl-form-menu-product') ? $('zl-form-menu-product').value.trim() : '';
    const item = {
      sku: $('zl-form-sku').value.trim().toUpperCase(),
      name: $('zl-form-name').value.trim(),
      category: $('zl-form-category').value.trim() || categoryLabel(menuCategory),
      supplier: $('zl-form-supplier').value.trim(),
      price: Number($('zl-form-price').value || 0),
      cost: Number($('zl-form-cost').value || 0),
      avgCost: Number($('zl-form-cost').value || 0),
      qty: Number($('zl-form-qty').value || 0),
      min: Number($('zl-form-min').value || 0),
      unit: $('zl-form-unit').value.trim() || 'pz',
      menuName: menuName || $('zl-form-name').value.trim(),
      menuCategory: menuCategory || $('zl-form-category').value.trim()
    };
    item.matchKey = matchKey(item.menuName || item.name, item.menuCategory || item.category);
    if(!item.sku || !item.name){ alert('Inserisci almeno SKU e nome articolo'); return; }
    upsertSupplierFromName(item.supplier);
    const list = products().slice();
    const idx = list.findIndex(x => String(x.sku) === String(item.sku));
    if(idx >= 0) list[idx] = {...list[idx], ...item};
    else list.push(item);
    setProducts(list);
    clearForm();
    renderAll();
    toast('✅ Articolo salvato');
  }

  function deleteProduct(sku){
    if(!confirm('Eliminare ' + sku + ' dal magazzino?')) return;
    setProducts(products().filter(x => String(x.sku) !== String(sku)));
    renderAll();
  }

  function addMovement(){
    const sku = $('zl-mov-sku').value;
    const type = $('zl-mov-type').value;
    const qty = Number($('zl-mov-qty').value || 0);
    const ref = $('zl-mov-ref').value.trim();
    const note = $('zl-mov-note').value.trim();
    if(!sku || !qty){ alert('Seleziona articolo e quantità'); return; }
    const list = products().slice();
    const idx = list.findIndex(x => String(x.sku) === String(sku));
    if(idx === -1){ alert('Articolo non trovato'); return; }
    const p = {...list[idx]};
    if(type === 'carico') p.qty = Number(p.qty||0) + qty;
    else if(type === 'scarico') p.qty = Math.max(0, Number(p.qty||0) - qty);
    else p.qty = qty;
    list[idx] = p;
    setProducts(list);
    const movs = movements();
    movs.unshift({id:uid('mov'), sku, type, qty, ref, note, at:new Date().toISOString()});
    setMovements(movs.slice(0,200));
    $('zl-mov-qty').value = ''; $('zl-mov-ref').value = ''; $('zl-mov-note').value='';
    renderAll();
    toast('✅ Movimento registrato');
  }

  function createPO(){
    const order = {
      id: uid('po'),
      supplier: $('zl-po-supplier').value.trim(),
      sku: $('zl-po-sku').value,
      qty: Number($('zl-po-qty').value || 0),
      unitCost: Number($('zl-po-price').value || 0),
      note: $('zl-po-note').value.trim(),
      status: 'aperto',
      createdAt: new Date().toISOString()
    };
    if(!order.sku || !order.qty){ alert('Compila articolo e quantità ordine'); return; }
    upsertSupplierFromName(order.supplier);
    const list = purchaseOrders();
    list.unshift(order);
    setPurchaseOrders(list.slice(0,200));
    if(order.supplier){ const prods = products().slice(); const idx = prods.findIndex(x => String(x.sku) === String(order.sku)); if(idx >= 0 && !prods[idx].supplier){ prods[idx] = {...prods[idx], supplier: order.supplier}; setProducts(prods); } }
    $('zl-po-qty').value=''; $('zl-po-price').value=''; $('zl-po-note').value='';
    renderAll();
    toast('✅ Ordine merce creato');
  }

  function receivePO(id){
    const list = purchaseOrders().slice();
    const idx = list.findIndex(x => x.id === id);
    if(idx === -1) return;
    const po = {...list[idx]};
    if(po.status === 'ricevuto') return;
    po.status = 'ricevuto';
    po.receivedAt = new Date().toISOString();
    list[idx] = po;
    setPurchaseOrders(list);
    const prods = products().slice();
    const pidx = prods.findIndex(x => String(x.sku) === String(po.sku));
    if(pidx >= 0){
      const oldQty = Number(prods[pidx].qty||0);
      const addQty = Number(po.qty||0);
      const oldCost = Number(prods[pidx].avgCost || prods[pidx].cost || prods[pidx].lastCost || 0);
      const newCost = Number(po.unitCost || 0);
      prods[pidx].qty = oldQty + addQty;
      prods[pidx].lastCost = newCost;
      prods[pidx].cost = newCost || oldCost;
      prods[pidx].avgCost = (oldQty > 0 && addQty > 0) ? (((oldQty * oldCost) + (addQty * newCost)) / (oldQty + addQty)) : (newCost || oldCost);
      setProducts(prods);
    }
    const movs = movements();
    movs.unshift({id:uid('mov'), sku:po.sku, type:'carico', qty:Number(po.qty||0), ref:po.id, note:'Ricezione ordine merce', at:new Date().toISOString()});
    setMovements(movs.slice(0,200));
    renderAll();
    toast('📥 Ordine ricevuto e caricato');
  }

  function exportJSON(){ exportPersistentJSON(); }

  function renderStats(list){
    const total = list.length;
    const low = list.filter(x => Number(x.qty||0) <= Number(x.min||0) && Number(x.qty||0) > 0).length;
    const out = list.filter(x => Number(x.qty||0) <= 0).length;
    const stock = list.reduce((s,x)=>s+Number(x.qty||0),0);
    const val = list.reduce((s,x)=>s+(Number(x.qty||0)*Number(x.price||0)),0);
    $('zl-inv-stats').innerHTML = [
      ['Articoli', total], ['Scorte basse', low], ['Esauriti', out], ['Pezzi totali', stock], ['Valore stock', euroFmt(val)]
    ].map(([k,v]) => `<div class="zl-inv-stat"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
  }

  function filteredProducts(){
    let list = products().slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
    const q = $('zl-search').value.trim().toLowerCase();
    const st = $('zl-filter-status').value;
    const cat = $('zl-filter-category').value;
    if(q) list = list.filter(p => [p.sku,p.name,p.supplier].some(v => String(v||'').toLowerCase().includes(q)));
    if(st === 'low') list = list.filter(p => Number(p.qty||0) > 0 && Number(p.qty||0) <= Number(p.min||0));
    if(st === 'out') list = list.filter(p => Number(p.qty||0) <= 0);
    if(cat !== 'all') list = list.filter(p => String(p.category||'') === cat);
    return list;
  }

  function renderCategoryFilter(list){
    const cats = ['all', ...Array.from(new Set(list.map(x => String(x.category||'').trim()).filter(Boolean))).sort((a,b)=>a.localeCompare(b))];
    const prev = $('zl-filter-category').value || 'all';
    $('zl-filter-category').innerHTML = cats.map(c => `<option value="${esc(c)}">${c === 'all' ? 'Tutte le categorie' : esc(c)}</option>`).join('');
    $('zl-filter-category').value = cats.includes(prev) ? prev : 'all';
  }

  function menuProducts(){ return inferMenuProducts(); }
  function renderMenuCategorySelect(){
    ensureCategoryRegistry();
    const el = $('zl-form-menu-category'); if(!el) return;
    const prev = el.value;
    let cats = Array.from(new Set(menuProducts().map(x => String(x.menuCategory || '').trim()).filter(Boolean)));
    if(!cats.length) cats = categories().map(c => c.raw).filter(Boolean);
    cats.sort((a,b)=>categoryLabel(a).localeCompare(categoryLabel(b)));
    el.innerHTML = '<option value="">Categoria POS</option>' + cats.map(c => `<option value="${esc(c)}">${esc(categoryLabel(c))}</option>`).join('');
    el.value = cats.includes(prev) ? prev : '';
  }
  function renderMenuProductSelect(){
    const cat = $('zl-form-menu-category') ? $('zl-form-menu-category').value : '';
    const el = $('zl-form-menu-product'); if(!el) return;
    const prev = el.value;
    const rows = menuProducts().filter(x => !cat || String(x.menuCategory || x.category) === String(cat));
    el.innerHTML = '<option value="">Prodotto menu automatico</option>' + rows.map(x => `<option value="${esc(x.menuName || x.name)}" data-cat="${esc(x.menuCategory || x.category)}" data-price="${esc(x.price)}" data-sku="${esc(x.sku)}">${esc(x.menuName || x.name)} • ${euroFmt(x.price)}</option>`).join('');
    el.value = rows.some(x => String(x.menuName || x.name) === prev) ? prev : '';
  }
  function applySelectedMenuProduct(){
    const cat = $('zl-form-menu-category') ? $('zl-form-menu-category').value : '';
    const name = $('zl-form-menu-product') ? $('zl-form-menu-product').value : '';
    if(!name) return;
    const item = menuProducts().find(x => String(x.menuName || x.name) === String(name) && (!cat || String(x.menuCategory || x.category) === String(cat)));
    if(!item) return;
    if(!$('zl-form-sku').value.trim()) $('zl-form-sku').value = item.sku;
    $('zl-form-name').value = item.name;
    $('zl-form-category').value = categoryLabel(item.menuCategory || item.category);
    $('zl-form-price').value = Number(item.price || 0);
    if(!$('zl-form-unit').value.trim()) $('zl-form-unit').value = item.unit || 'pz';
    if(!$('zl-form-min').value.trim()) $('zl-form-min').value = Number(item.min || 0);
  }
  function renderSupplierList(list){
    const fromRegistry = suppliers().slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
    const options = '<option value="">Fornitore registrato</option>' + fromRegistry.map(s => `<option value="${esc(s.id)}">${esc(s.name || s.code)}${s.code ? ' • ' + esc(s.code) : ''}</option>`).join('');
    ['zl-form-supplier','zl-po-supplier'].forEach(id => {
      const el = $(id); if(!el) return;
      const prev = el.value;
      el.innerHTML = options;
      el.value = fromRegistry.some(s => String(s.id) === String(prev)) ? prev : '';
    });
    const dl = $('zl-supplier-list');
    if(dl){ dl.innerHTML = fromRegistry.map(s => `<option value="${esc(s.name || s.code)}"></option>`).join(''); }
  }

  function renderSupplierManager(){
    const sel = $('zl-supplier-manager-select'); if(!sel) return;
    const list = suppliers().slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
    const prev = sel.value;
    sel.innerHTML = '<option value="">Nuovo fornitore</option>' + list.map(s => `<option value="${esc(s.id)}">${esc(s.name || s.code)}${s.code ? ' • ' + esc(s.code) : ''}</option>`).join('');
    sel.value = list.some(s => String(s.id) === prev) ? prev : '';
  }
  function fillSupplierForm(id){ const s = suppliers().find(x => String(x.id) === String(id)) || {}; ['name','code','vat','contact','phone','email','address','note'].forEach(k => { const el=$('zl-sup-' + k); if(el) el.value = s[k] || ''; }); }
  function clearSupplierForm(){ if($('zl-supplier-manager-select')) $('zl-supplier-manager-select').value = ''; ['name','code','vat','contact','phone','email','address','note'].forEach(k => { const el=$('zl-sup-' + k); if(el) el.value = ''; }); }
  function saveSupplier(){
    const currentId = $('zl-supplier-manager-select') ? $('zl-supplier-manager-select').value : '';
    const rec = {id: currentId || uid('sup'), name:$('zl-sup-name').value.trim(), code:$('zl-sup-code').value.trim(), vat:$('zl-sup-vat').value.trim(), contact:$('zl-sup-contact').value.trim(), phone:$('zl-sup-phone').value.trim(), email:$('zl-sup-email').value.trim(), address:$('zl-sup-address').value.trim(), note:$('zl-sup-note').value.trim(), updatedAt:new Date().toISOString()};
    if(!rec.name){ alert('Inserisci la ragione sociale/nome del fornitore'); return; }
    const list = suppliers().slice(); const idx = list.findIndex(x => String(x.id) === String(rec.id));
    if(idx >= 0){ rec.createdAt = list[idx].createdAt || rec.updatedAt; list[idx] = rec; } else { rec.createdAt = rec.updatedAt; list.push(rec); }
    setSuppliers(list); renderAll(); if($('zl-supplier-manager-select')) $('zl-supplier-manager-select').value = rec.id; fillSupplierForm(rec.id); toast('✅ Fornitore salvato');
  }
  function deleteSupplier(){ const id = $('zl-supplier-manager-select') ? $('zl-supplier-manager-select').value : ''; if(!id) return clearSupplierForm(); const rec = suppliers().find(x => String(x.id) === String(id)); if(!rec || !confirm('Eliminare il fornitore ' + (rec.name || rec.code) + '?')) return; setSuppliers(suppliers().filter(x => String(x.id) !== String(id))); clearSupplierForm(); renderAll(); }

  function renderCategoryManager(){
    ensureCategoryRegistry();
    const list = categories().slice().sort((a,b)=>String(a.display||a.raw).localeCompare(String(b.display||b.raw)));
    const sel = $('zl-cat-manager-select');
    if(sel){
      const prev = sel.value;
      sel.innerHTML = '<option value="">Seleziona categoria POS</option>' + list.map(c => `<option value="${esc(c.raw)}">${esc(c.raw)} → ${esc(c.display || c.raw)}</option>`).join('');
      sel.value = list.some(c => String(c.raw) === prev) ? prev : '';
    }
    const formCat = $('zl-form-category');
    if(formCat){
      const prev = formCat.value;
      formCat.innerHTML = '<option value="">Categoria magazzino</option>' + list.map(c => `<option value="${esc(c.display || c.raw)}">${esc(c.display || c.raw)}</option>`).join('');
      formCat.value = Array.from(formCat.options).some(o => o.value === prev) ? prev : '';
    }
  }
  function fillCategoryForm(raw){ const rec = categories().find(c => String(c.raw) === String(raw)); if($('zl-cat-display')) $('zl-cat-display').value = rec ? (rec.display || rec.raw) : ''; }
  function saveCategoryName(){
    const raw = $('zl-cat-manager-select') ? $('zl-cat-manager-select').value : ''; const display = $('zl-cat-display') ? $('zl-cat-display').value.trim() : '';
    if(!raw){ alert('Seleziona una categoria POS'); return; }
    const list = categories().slice(); const idx = list.findIndex(c => String(c.raw) === String(raw)); const rec = {raw, display:display || raw, updatedAt:new Date().toISOString()};
    if(idx >= 0) list[idx] = {...list[idx], ...rec}; else list.push(rec); setCategories(list);
    setProducts(products().map(p => String(p.menuCategory||'') === String(raw) ? {...p, category:rec.display} : p));
    renderAll(); if($('zl-cat-manager-select')) $('zl-cat-manager-select').value = raw; if($('zl-cat-display')) $('zl-cat-display').value = rec.display; toast('✅ Categoria aggiornata');
  }
  function resetCategoryName(){ const raw = $('zl-cat-manager-select') ? $('zl-cat-manager-select').value : ''; if(!raw) return; $('zl-cat-display').value = raw; saveCategoryName(); }

  function renderProductSelectors(list){
    const opts = ['<option value="">Seleziona articolo</option>'].concat(list.map(p => `<option value="${esc(p.sku)}">${esc(p.sku)} • ${esc(p.name)}</option>`));
    $('zl-mov-sku').innerHTML = opts.join('');
    $('zl-po-sku').innerHTML = opts.join('');
  }

  function renderTable(list){
    $('zl-inv-tbody').innerHTML = list.map(p => {
      const st = statusOf(p);
      return `<tr>
        <td class="zl-nowrap"><strong>${esc(p.sku)}</strong></td>
        <td><strong>${esc(p.name)}</strong><div class="zl-small">${esc(p.unit||'pz')}${p.menuName ? ' • menu: ' + esc(p.menuCategory || p.category) + ' / ' + esc(p.menuName) : ''}</div></td>
        <td>${esc(p.category||'—')}</td>
        <td>${esc(supplierName(p.supplier)||'—')}</td>
        <td class="zl-right">${euroFmt(p.price)}</td>
        <td class="zl-right">${euroFmt(p.cost || p.avgCost || p.lastCost || 0)}</td>
        <td class="zl-right ${Number(p.price||0)-Number(p.cost||p.avgCost||p.lastCost||0) >= 0 ? 'zl-profit-good' : 'zl-profit-bad'}">${euroFmt(Number(p.price||0)-Number(p.cost||p.avgCost||p.lastCost||0))}</td>
        <td class="zl-right"><strong>${esc(p.qty)}</strong></td>
        <td class="zl-right">${esc(p.min)}</td>
        <td><span class="zl-tag ${st.cls}">${esc(st.label)}</span></td>
        <td class="zl-nowrap">
          <button class="zl-inv-btn" data-sell="${esc(p.sku)}">+ Carrello</button>
          <button class="zl-inv-btn ghost" data-edit="${esc(p.sku)}">Modifica</button>
          <button class="zl-inv-btn danger" data-del="${esc(p.sku)}">X</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="11" class="zl-muted">Nessun articolo</td></tr>';
    $('zl-inv-tbody').querySelectorAll('[data-sell]').forEach(btn => btn.onclick = () => { if(typeof window.addInventoryProductToCart === 'function') window.addInventoryProductToCart(btn.dataset.sell); });
    $('zl-inv-tbody').querySelectorAll('[data-edit]').forEach(btn => btn.onclick = () => fillForm(products().find(x => x.sku === btn.dataset.edit))); 
    $('zl-inv-tbody').querySelectorAll('[data-del]').forEach(btn => btn.onclick = () => deleteProduct(btn.dataset.del));
  }

  function renderMovements(){
    $('zl-inv-movements').innerHTML = movements().slice(0,12).map(m => `<div class="zl-history-item"><strong>${esc(m.type.toUpperCase())}</strong> • ${esc(m.sku)} • ${esc(m.qty)}<div class="zl-small">${new Date(m.at).toLocaleString('it-IT')} ${m.ref ? '• ' + esc(m.ref) : ''}</div><div class="zl-small">${esc(m.note||'')}</div></div>`).join('') || '<div class="zl-muted">Nessun movimento</div>';
  }

  function renderOrders(){
    const bySku = new Map(products().map(p => [String(p.sku), p]));
    $('zl-inv-orders').innerHTML = purchaseOrders().slice(0,12).map(po => {
      const p = bySku.get(String(po.sku)) || {};
      return `<div class="zl-history-item"><div style="display:flex;justify-content:space-between;gap:8px"><strong>${esc(po.id)}</strong><span class="zl-tag ${po.status==='ricevuto'?'ok':'low'}">${esc(po.status)}</span></div><div>${esc(p.name || po.sku)} • ${esc(po.qty)} x ${euroFmt(po.unitCost)}</div><div class="zl-small">${esc(supplierName(po.supplier) || 'Fornitore non indicato')} • ${new Date(po.createdAt).toLocaleString('it-IT')}</div><div class="zl-small">${esc(po.note||'')}</div>${po.status!=='ricevuto' ? `<div class="zl-inv-row-actions"><button class="zl-inv-btn" data-receive="${esc(po.id)}">Segna ricevuto</button></div>` : ''}</div>`;
    }).join('') || '<div class="zl-muted">Nessun ordine merce</div>';
    $('zl-inv-orders').querySelectorAll('[data-receive]').forEach(btn => btn.onclick = () => receivePO(btn.dataset.receive));
  }


  function periodStart(period){
    const now = new Date();
    if(period === 'all') return null;
    if(period === 'today') return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Number(period || 30);
    return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  }
  function productCost(p){ return Number(p.cost || p.avgCost || p.lastCost || 0); }
  function renderAnalytics(){
    const periodEl = $('zl-analytics-period');
    const start = periodStart(periodEl ? periodEl.value : '30');
    const bySku = new Map(products().map(p => [String(p.sku), p]));
    const sales = movements().filter(m => String(m.type).toLowerCase() === 'scarico' && String(m.note||'').toLowerCase().includes('automatico'))
      .filter(m => !start || new Date(m.at) >= start);
    const rows = new Map();
    let units=0, revenue=0, cost=0;
    sales.forEach(m => {
      const sku = String(m.sku || '');
      const p = bySku.get(sku) || {};
      const qty = Number(m.qty || 0);
      const salePrice = Number(m.salePrice || p.price || 0);
      const unitCost = Number(m.unitCost || productCost(p) || 0);
      const rev = Number(m.saleValue || (salePrice * qty));
      const cst = Number(m.costValue || (unitCost * qty));
      units += qty; revenue += rev; cost += cst;
      const cur = rows.get(sku) || {sku, name:p.name || sku, qty:0, revenue:0, cost:0};
      cur.qty += qty; cur.revenue += rev; cur.cost += cst; rows.set(sku, cur);
    });
    const profit = revenue - cost;
    const margin = revenue ? (profit / revenue * 100) : 0;
    const poInPeriod = purchaseOrders().filter(po => !start || new Date(po.createdAt) >= start);
    const poSpend = poInPeriod.reduce((sum,po)=>sum+(Number(po.qty||0)*Number(po.unitCost||0)),0);
    if($('zl-analytics-kpis')) $('zl-analytics-kpis').innerHTML = [
      ['Venduto', euroFmt(revenue)], ['Costo merce', euroFmt(cost)], ['Margine lordo', euroFmt(profit)], ['Margine %', margin.toFixed(1) + '%'], ['Pezzi venduti', units], ['Ordini fornitori', euroFmt(poSpend)], ['Movimenti vendita', sales.length], ['Articoli esauriti', products().filter(p => Number(p.qty||0)<=0).length]
    ].map(([k,v]) => `<div class="zl-kpi"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
    const top = Array.from(rows.values()).sort((a,b)=>(b.revenue-a.revenue)).slice(0,8);
    if($('zl-analytics-top')) $('zl-analytics-top').innerHTML = top.length ? `<table class="zl-analytics-table"><thead><tr><th>Articolo</th><th>Q.tà</th><th>Vendite</th><th>Margine</th></tr></thead><tbody>${top.map(r => { const prof=r.revenue-r.cost; return `<tr><td><strong>${esc(r.name)}</strong><div class="zl-small">${esc(r.sku)}</div></td><td>${esc(r.qty)}</td><td>${euroFmt(r.revenue)}</td><td class="${prof>=0?'zl-profit-good':'zl-profit-bad'}">${euroFmt(prof)}</td></tr>`; }).join('')}</tbody></table>` : '<div class="zl-muted">Nessuna vendita registrata nel periodo</div>';
    const reorder = products().filter(p => Number(p.qty||0) <= Number(p.min||0)).sort((a,b)=>Number(a.qty||0)-Number(b.qty||0)).slice(0,8);
    if($('zl-analytics-reorder')) $('zl-analytics-reorder').innerHTML = reorder.length ? reorder.map(p => { const need = Math.max(0, Number(p.min||0) - Number(p.qty||0)); const suggested = Math.max(1, need || Number(p.min||0) || 1); return `<div class="zl-history-item"><strong>${esc(p.name)}</strong><div class="zl-small">${esc(p.sku)} • ${esc(p.category||'')} • fornitore: ${esc(supplierName(p.supplier)||'—')}</div><div style="display:flex;justify-content:space-between;margin-top:6px"><span>Giacenza <b>${esc(p.qty||0)}</b> / Min ${esc(p.min||0)}</span><span class="zl-tag ${Number(p.qty||0)<=0?'bad':'low'}">Ordina ${esc(suggested)} ${esc(p.unit||'pz')}</span></div><div class="zl-bar"><i style="width:${Math.max(0,Math.min(100, Number(p.qty||0) / Math.max(1, Number(p.min||0)) * 100))}%"></i></div></div>`; }).join('') : '<div class="zl-muted">Nessun riordino necessario</div>';
  }

  window.marinaInventoryProducts = products;
  window.marinaInventorySetProducts = setProducts;
  window.marinaInventoryMovements = movements;
  window.marinaInventorySetMovements = setMovements;
  window.marinaInventoryProductImageForMenu = productImageForMenu;
  window.marinaInventoryCategoryImage = categoryImage;
  window.marinaRefreshMenuImagesEverywhere = refreshMenuImagesEverywhere;
  window.marinaInventoryRenderAll = renderAll;
  window.zlInvRenderAll = renderAll;
  try{
    window.addEventListener('storage', function(e){
      if(e && (e.key === KEY_PRODUCT_IMAGES || e.key === KEY_CATEGORY_IMAGES || e.key === 'marina_inventory_ping')){
        try{ renderCats(); renderGrid(); }catch(_e){}
        try{ updateProductImagePreview(); updateCategoryImagePreview(); }catch(_e){}
      }
    });
    window.addEventListener('marina:images-updated', function(){
      try{ renderCats(); renderGrid(); }catch(_e){}
    });
  }catch(e){}
  function renderAll(){
    const all = products();
    renderCategoryFilter(all);
    renderMenuCategorySelect();
    renderMenuProductSelect();
    renderSupplierList(all);
    renderSupplierManager();
    renderCategoryManager();
    renderProductSelectors(all);
    renderImageManagers(all);
    const list = filteredProducts();
    renderStats(all);
    renderTable(list);
    renderMovements();
    renderOrders();
    renderAnalytics();
  }

  function bind(){
    const on = (id, ev, fn) => { const el = $(id); if(el) el.addEventListener(ev, fn); };
    // In questo nuovo progetto il pulsante reale è btnMagazzino; zl-inv-fab può non esistere.
    // Prima si bloccava qui e quindi Salva articolo non veniva mai collegato.
    on('zl-inv-fab', 'click', openOverlay);
    on('btnMagazzino', 'click', openOverlay);
    on('zl-inv-close', 'click', closeOverlay);
    on('zl-inv-sync', 'click', syncFromMenu);
    on("zl-inv-export", "click", exportJSON);
    on("zl-inv-import", "click", function(){ const f=$("zl-inv-import-file"); if(f) f.click(); });
    on("zl-inv-import-file", "change", function(){ importPersistentFile(this.files && this.files[0]); this.value=""; });
    on("zl-inv-bind-file", "click", bindPersistentFile);
    on('zl-save-product', 'click', saveProduct);
    on('zl-img-product-select','change', updateProductImagePreview);
    on('zl-img-category-select','change', updateCategoryImagePreview);
    on('zl-img-product-choose','click', function(){ const f=$('zl-img-product-file'); if(f) f.click(); });
    on('zl-img-category-choose','click', function(){ const f=$('zl-img-category-file'); if(f) f.click(); });
    on('zl-img-product-file','change', function(){ saveSelectedProductImage(this.files && this.files[0]); this.value=''; });
    on('zl-img-category-file','change', function(){ saveSelectedCategoryImage(this.files && this.files[0]); this.value=''; });
    on('zl-img-product-clear','click', window.clearInventoryProductImage);
    on('zl-img-category-clear','click', window.clearInventoryCategoryImage);
    on('zl-clear-form', 'click', clearForm);
    on('zl-form-menu-category', 'change', function(){ renderMenuProductSelect(); const raw=$('zl-form-menu-category').value; if(raw && !$('zl-form-category').value.trim()) $('zl-form-category').value = categoryLabel(raw); });
    on('zl-form-menu-product', 'change', applySelectedMenuProduct);
    on('zl-add-movement', 'click', addMovement);
    on('zl-supplier-manager-select', 'change', function(){ fillSupplierForm(this.value); });
    on('zl-save-supplier', 'click', saveSupplier);
    on('zl-clear-supplier', 'click', clearSupplierForm);
    on('zl-delete-supplier', 'click', deleteSupplier);
    on('zl-cat-manager-select', 'change', function(){ fillCategoryForm(this.value); });
    on('zl-save-category', 'click', saveCategoryName);
    on('zl-reset-category', 'click', resetCategoryName);
    on('zl-create-po', 'click', createPO);
    on('zl-po-sku', 'change', function(){ const p = products().find(x => String(x.sku) === String($('zl-po-sku').value)); if(p){ if(p.supplier && !$('zl-po-supplier').value) $('zl-po-supplier').value = p.supplier; if(!$('zl-po-price').value) $('zl-po-price').value = Number(p.cost || p.avgCost || p.lastCost || 0); } });
    on('zl-search', 'input', renderAll);
    on('zl-filter-status', 'change', renderAll);
    on('zl-filter-category', 'change', renderAll);
    on('zl-analytics-period', 'change', renderAll);
    on('zl-inv-overlay', 'click', (e)=>{ if(e.target.id === 'zl-inv-overlay') closeOverlay(); });
    window.addEventListener('storage', (e)=>{ if([KEY_PRODUCTS,KEY_MOVS,KEY_ORDERS,KEY_SUPPLIERS,KEY_CATEGORIES,KEY_PRODUCT_IMAGES,KEY_CATEGORY_IMAGES,'marina_inventory_ping'].includes(e.key)) renderAll(); });
    document.addEventListener('keydown', (e)=>{ const ov=$('zl-inv-overlay'); if(e.key === 'Escape' && ov && ov.classList.contains('open')) closeOverlay(); });
  }

  document.addEventListener('DOMContentLoaded', function(){ migrateOldInventoryKeys(); ensureCategoryRegistry(); bind(); autoSeedInventoryFromMenu(); renderAll(); });
})();
