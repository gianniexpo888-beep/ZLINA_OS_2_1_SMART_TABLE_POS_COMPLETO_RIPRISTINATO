
(function(){
  if(window.__KDC_V150_SYNC_BOTH_KEYS_FIX__) return;
  window.__KDC_V150_SYNC_BOTH_KEYS_FIX__ = true;
  const KEYS=['zlina_kds','kdc_orders_v142'];
  function parse(k){try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v||[]));}
  function normStatus(s){s=String(s||'new').toLowerCase(); if(['preparing','in preparazione','preparazione'].includes(s))return'preparing'; if(['ready','pronto','pronta'].includes(s))return'ready'; if(['served','done','servito','completato'].includes(s))return'served'; return'new';}
  function normalize(o){return {...o,status:normStatus(o&&o.status),updatedAt:(o&&o.updatedAt)||new Date().toISOString(),lines:Array.isArray(o&&o.lines)?o.lines:[]};}
  function upsertBoth(order){
    const o=normalize(order);
    KEYS.forEach(k=>{const a=parse(k); const i=a.findIndex(x=>String(x&&x.id)===String(o.id)); if(i>=0)a[i]={...a[i],...o}; else a.push(o); save(k,a);});
    try{localStorage.setItem('zlina_kds_signal',JSON.stringify({type:'KDS_STATUS',source:'KDC_V15',ts:Date.now(),orderId:o.id,status:o.status,table:o.table}));}catch(e){}
    try{window.dispatchEvent(new Event('storage'));}catch(e){}
    try{const bc=new BroadcastChannel('zlina_kds_sync');bc.postMessage({type:'KDS_STATUS',source:'KDC_V15',orderId:o.id,status:o.status,table:o.table});setTimeout(()=>bc.close(),200);}catch(e){}
  }
  function removeBoth(orderId){
    KEYS.forEach(k=>save(k,parse(k).filter(o=>String(o&&o.id)!==String(orderId))));
    try{localStorage.setItem('zlina_kds_signal',JSON.stringify({type:'KDS_DELETE',source:'KDC_V15',ts:Date.now(),orderId}));}catch(e){}
    try{window.dispatchEvent(new Event('storage'));}catch(e){}
  }
  function latest(a,b){const ta=Date.parse((a&&a.updatedAt)||(a&&a.createdAt)||0)||0; const tb=Date.parse((b&&b.updatedAt)||(b&&b.createdAt)||0)||0; return tb>=ta?b:a;}
  window.kdcV150LoadMerged=function(){
    const m=new Map();
    KEYS.forEach(k=>parse(k).forEach(o=>{if(!o)return; const id=String(o.id||(o.table+'-'+o.createdAt)); m.set(id,m.has(id)?latest(m.get(id),o):o);}));
    return Array.from(m.values()).map(normalize).filter(o=>!o.station || o.station==='kitchen');
  };
  // Patch funzioni già definite dal monitor: status e cancellazioni devono aggiornare entrambi gli storage.
  const install=function(){
    if(typeof window.patchOrder==='function' && !window.patchOrder.__v150){
      const old=window.patchOrder;
      window.patchOrder=async function(orderId,patch){
        const list=(window.state&&Array.isArray(state.orders))?state.orders:window.kdcV150LoadMerged();
        const cur=list.find(o=>String(o.id)===String(orderId));
        if(cur) upsertBoth({...cur,...patch,status:normStatus((patch||{}).status??cur.status),updatedAt:new Date().toISOString()});
        return old.apply(this,arguments);
      };
      window.patchOrder.__v150=true;
    }
    if(typeof window.deleteOrder==='function' && !window.deleteOrder.__v150){
      const old=window.deleteOrder;
      window.deleteOrder=async function(orderId){ removeBoth(orderId); return old.apply(this,arguments); };
      window.deleteOrder.__v150=true;
    }
  };
  setTimeout(install,0); setTimeout(install,500);
  window.addEventListener('DOMContentLoaded',install);
})();
