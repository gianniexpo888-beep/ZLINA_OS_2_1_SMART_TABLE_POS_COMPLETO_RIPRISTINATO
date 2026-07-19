
(function(){
  if(window.__MARINA_TOP_SELLER_ALL_PRODUCTS_FIX_V1851__) return;
  window.__MARINA_TOP_SELLER_ALL_PRODUCTS_FIX_V1851__ = true;
  var KEY_PRODUCTS='marina_inventory_products_v1';
  var KEY_MOVS='marina_inventory_movements_v1';
  function read(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();}
  function cleanName(x){try{return (typeof normalizeMenuLabel==='function') ? normalizeMenuLabel(x||'') : String(x||'').trim();}catch(e){return String(x||'').trim();}}
  function inferCat(name){try{ if(typeof marinaInvSaleCategory==='function') return marinaInvSaleCategory(name)||''; }catch(e){} return '';}
  function hash(s){var h=0; s=String(s||''); for(var i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i); h|=0;} return Math.abs(h).toString(36).toUpperCase();}
  function pseudoSku(name,cat){return 'POSONLY-' + hash((cat||'')+'|'+(name||''));}
  function findProduct(inv,item){
    var raw=cleanName((item&&(item.label||item.name))||'');
    var cat=(item&&item.category)||inferCat(raw)||'';
    var sku=String((item&&(item.inventorySku||item.sku))||'').trim();
    if(sku){var by=inv.find(function(p){return String(p&&p.sku)===sku;}); if(by) return by;}
    var n=norm(raw), c=norm(cat);
    if(!n) return null;
    var found=null;
    found=inv.find(function(p){return norm(p&&(p.menuName||p.name))===n && (!c || norm(p&&(p.menuCategory||p.category))===c);});
    if(found) return found;
    var same=inv.filter(function(p){return norm(p&&(p.menuName||p.name))===n;});
    if(same.length===1) return same[0];
    var price=Number(item&&item.price||0);
    found=same.find(function(p){return Math.abs(Number(p&&p.price||0)-price)<0.001;});
    return found||null;
  }
  function enrich(rec){
    var now=new Date();
    return Object.assign({
      id:'mov_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),
      at:now.toISOString(),
      date:now.toISOString().slice(0,10),
      type:'sale',
      origin:'POS',
      operator:'CASSA'
    },rec||{});
  }
  window.marinaDecrementInventoryFromCart = function(cartLines, refId){
    try{
      var inv = (window.marinaInventoryProducts?window.marinaInventoryProducts():read(KEY_PRODUCTS,[])).slice();
      var movs = (window.marinaInventoryMovements?window.marinaInventoryMovements():read(KEY_MOVS,[])).slice();
      var ref = refId || ('POS-'+Date.now());
      var merged = new Map();
      (cartLines||[]).forEach(function(item){
        if(!item || item.haus || item.wr) return;
        var name=cleanName(item.label||item.name||'');
        if(!name) return;
        var cat=item.category || inferCat(name) || '';
        var p=findProduct(inv,item);
        var linked=!!(p&&p.sku);
        var sku=linked ? String(p.sku) : pseudoSku(name,cat);
        var qty=Number(item.qty||1); if(!qty) return;
        var price=Number(item.price || (p&&p.price) || 0);
        var cur=merged.get(sku)||{sku:sku,qty:0,saleValue:0,name:(p&&(p.name||p.menuName))||name,category:(p&&(p.category||p.menuCategory))||cat,unit:(p&&p.unit)||'pz',linked:linked};
        cur.qty += qty;
        cur.saleValue += price*qty;
        cur.linked = cur.linked || linked;
        merged.set(sku,cur);
      });
      if(!merged.size) return;
      var changedStock=false, added=false;
      merged.forEach(function(data,sku){
        var exists=movs.some(function(m){return String(m&&m.ref)===String(ref) && String(m&&m.sku)===String(sku) && String(m&&m.type).toLowerCase()==='sale';});
        if(exists) return;
        var qty=Number(data.qty||0);
        var idx=inv.findIndex(function(p){return String(p&&p.sku)===String(sku);});
        var before=null, after=null, unitCost=0;
        if(idx>=0){
          before=Number(inv[idx].qty||0);
          after=before-qty;
          unitCost=Number(inv[idx].cost||inv[idx].avgCost||inv[idx].lastCost||0);
          inv[idx]=Object.assign({},inv[idx],{qty:after,updatedAt:new Date().toISOString()});
          changedStock=true;
        }
        var salePrice=qty ? Number(data.saleValue||0)/qty : 0;
        movs.unshift(enrich({
          sku:sku,
          type:'sale',
          qty:qty,
          ref:ref,
          origin:'POS',
          operator:'CASSA',
          name:data.name,
          category:data.category,
          unit:data.unit,
          beforeQty:before,
          afterQty:after,
          salePrice:salePrice,
          saleValue:Number(data.saleValue||0),
          unitCost:unitCost,
          costValue:unitCost*qty,
          marginValue:Number(data.saleValue||0)-(unitCost*qty),
          linkedInventory: idx>=0,
          note: idx>=0 ? ('Vendita POS / scarico automatico ('+before+' → '+after+')') : 'Vendita POS registrata per Top Seller (prodotto senza SKU magazzino)'
        }));
        added=true;
      });
      if(changedStock){
        if(window.marinaInventorySetProducts) window.marinaInventorySetProducts(inv); else write(KEY_PRODUCTS,inv);
      }
      if(added){
        if(window.marinaInventorySetMovements) window.marinaInventorySetMovements(movs.slice(0,10000)); else write(KEY_MOVS,movs.slice(0,10000));
        localStorage.setItem('marina_inventory_ping',String(Date.now()));
        localStorage.setItem('marina_realtime_ping',String(Date.now()));
        try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
        try{ if(window.renderTopSeller) window.renderTopSeller(); }catch(e){}
      }
    }catch(e){console.log('Top Seller all-products sale journal failed',e);}
  };
})();
