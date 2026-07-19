
(function(){
  if(window.__ZLINA_OS21_SHARED_ORDER_BRIDGE__) return;
  window.__ZLINA_OS21_SHARED_ORDER_BRIDGE__=true;
  const ORDERS_KEY='marina_sala_orders_v1';
  let lastServerStamp='';
  function safe(v,fb){try{return JSON.parse(v)}catch(e){return fb}}
  function mergeServerOrders(remote){
    const local=safe(localStorage.getItem(ORDERS_KEY)||'{}',{});let changed=false;
    Object.keys(remote||{}).forEach(id=>{
      const incoming=remote[id];const current=local[id];
      const incomingTime=Date.parse(incoming&&incoming.updatedAt||0)||0;
      const currentTime=Date.parse(current&&current.updatedAt||0)||0;
      if(!current || incomingTime>currentTime){
        if(incoming&&incoming.source==='SMART_TABLE'){
          const pendingLines=[];
          (incoming.lines||incoming.pendingLines||[]).forEach(item=>{
            const label=String(item&&(item.label||item.name||item.menuName)||'Prodotto');
            const qty=Math.max(1,Math.round(Number(item&&item.qty||1)));
            for(let index=0;index<qty;index++) pendingLines.push({...item,label,name:item.name||label,price:Number(item.price||0),qty:1});
          });
          local[id]={...incoming,lines:[],pendingLines};
        }else local[id]=incoming;
        changed=true;
      }
    });
    if(changed){localStorage.setItem(ORDERS_KEY,JSON.stringify(local));try{window.dispatchEvent(new StorageEvent('storage',{key:ORDERS_KEY}))}catch(e){window.dispatchEvent(new Event('storage'))}try{if(window.marinaSalaAPI&&marinaSalaAPI.render)marinaSalaAPI.render()}catch(e){}}
  }
  async function sync(){
    if(location.protocol==='file:')return;
    try{const response=await fetch('/api/table-orders',{cache:'no-store'});if(!response.ok)return;const data=await response.json();const stamp=JSON.stringify(data.orders||{});if(stamp!==lastServerStamp){lastServerStamp=stamp;mergeServerOrders(data.orders||{})}}catch(e){}
  }
  function tagUI(){
    let n=0;document.querySelectorAll('button,.btn,.item,.scrollBtn,input,select,textarea,[onclick]').forEach(el=>{if(!el.dataset.testid){const base=(el.id||el.textContent||el.getAttribute('aria-label')||el.tagName).trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,42)||'control';el.dataset.testid='pos-'+base+'-'+n++}});
    [['totalBox','pos-order-total'],['cmdList','pos-order-lines'],['abholPanelDisplay','pos-active-order-label']].forEach(([id,test])=>{const el=document.getElementById(id);if(el)el.dataset.testid=test});
  }
  document.addEventListener('DOMContentLoaded',()=>{tagUI();sync();setInterval(sync,1500);new MutationObserver(tagUI).observe(document.body,{childList:true,subtree:true})});
})();
