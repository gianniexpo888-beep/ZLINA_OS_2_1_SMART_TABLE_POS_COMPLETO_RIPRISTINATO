
(function(){
  if(window.__MARINA_DELIVERY_BOTTOM_SEND_V195__) return;
  window.__MARINA_DELIVERY_BOTTOM_SEND_V195__ = true;
  const LS_KDS_KEYS = ['zlina_kds','kdc_orders_v142'];
  const LS_DELIVERY = 'marina_delivery_orders_v1';
  const LS_RECEIPTS = 'marina_delivery_receipts_v1';
  const LS_SETTLED = 'marina_delivery_paid_sales_v1';
  const LS_SEQ = 'marina_delivery_internal_seq_v1';
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function load(k,f){return safeJSON(localStorage.getItem(k)||'',f)}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
  function money(n){try{return Number(n||0).toFixed(2).replace('.',',')}catch(e){return '0,00'}}
  function nowLabel(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
  function todayLabel(){const d=new Date();return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()}
  function receiptPlainText(r){
    const rows=(r.lines||[]).map(l=>{
      const qty=Number(l.qty||1); const name=String(l.name||l.label||'').slice(0,28); const val=money(Number(l.price||0)*qty);
      return String(qty).padStart(2,' ')+'x '+name+'  '+val;
    });
    return [
      'MARINA DELIVERY',
      '------------------------------',
      r.label,
      'Ricevuta: '+r.id,
      'Data: '+r.date+'  Ora: '+r.time,
      'Zona: '+(r.zone||'-'),
      'Pagamento: '+(r.paymentMethod==='cash_on_delivery'?'Contanti alla consegna':r.paymentMethod||'-'),
      'Stato: '+(r.kdcStatus||'new')+' / '+(r.riderStatus||'unassigned'),
      '------------------------------',
      ...rows,
      '------------------------------',
      'TOTALE: '+money(r.total),
      'INCASSO: '+(r.paymentStatus==='paid'?'PAGATO / BERICHT':'NON INCASSATO'),
      '',
      'Ordine preparato per KDC',
      'Assegnazione fattorino in attesa'
    ].join('\n');
  }
  function buildReceipt(order){
    return {
      id:'R-DEL-'+String(order.orderNo).padStart(4,'0'),
      orderId:order.id,
      orderNo:order.orderNo,
      label:order.label,
      type:'delivery_internal_receipt',
      source:'POS_V19_6_DELIVERY_RECEIPT',
      date:todayLabel(),
      time:order.time,
      createdAt:order.createdAt,
      zone:order.zone,
      paymentMethod:order.paymentMethod,
      paymentStatus:order.paymentStatus||'pending',
      kdcStatus:order.kdcStatus,
      riderStatus:order.riderStatus,
      riderId:order.riderId||null,
      lines:(order.lines||[]).map(l=>({name:l.name||l.label||'',label:l.label||l.name||'',qty:Number(l.qty||1),price:Number(l.price||0),category:l.category||'',sku:l.sku||l.inventorySku||''})),
      total:Number(order.total||0),
      status:'prepared'
    };
  }
  function saveReceipt(receipt){
    const list=load(LS_RECEIPTS,[]);
    if(Array.isArray(list)){
      const idx=list.findIndex(x=>String(x.id)===String(receipt.id));
      if(idx>=0) list[idx]=receipt; else list.push(receipt);
      save(LS_RECEIPTS,list.slice(-2000));
    }
    try{localStorage.setItem('marina_last_delivery_receipt',JSON.stringify(receipt));}catch(e){}
  }
  function settleDeliveryReceipt(receiptId){
    const list=load(LS_RECEIPTS,[]);
    if(!Array.isArray(list)){ alert('Nessuna ricevuta delivery trovata.'); return; }
    const idx=list.findIndex(x=>String(x.id)===String(receiptId));
    if(idx<0){ alert('Ricevuta delivery non trovata.'); return; }
    const receipt=list[idx];
    if(receipt.paymentStatus==='paid'){
      alert(receipt.label+' già incassato.');
      return;
    }
    const payRef='DELIVERY-PAY-'+(receipt.orderId||receipt.id)+'-'+Date.now();
    receipt.paymentStatus='paid';
    receipt.paidAt=new Date().toISOString();
    receipt.paidMethod='BAR';
    receipt.status='paid';
    receipt.berichtIncluded=true;
    receipt.saleRef=payRef;
    list[idx]=receipt;
    save(LS_RECEIPTS,list.slice(-2000));

    // Il delivery entra nel Bericht SOLO al momento incasso, non quando va in cucina.
    try{ dailySalesTotal += Number(receipt.total||0); }catch(e){}

    // Registra lo scarico/vendita nel journal usando le righe della ricevuta, senza usare il carrello attuale.
    try{
      if(typeof marinaDecrementInventoryFromCart==='function'){
        marinaDecrementInventoryFromCart((receipt.lines||[]).map(l=>({
          label:l.label||l.name,
          name:l.name||l.label,
          category:l.category||'',
          sku:l.sku||'',
          inventorySku:l.sku||'',
          qty:Number(l.qty||1),
          price:Number(l.price||0),
          haus:false,
          wr:false,
          togo:false
        })), payRef);
      }
    }catch(e){ console.log('Journal delivery incasso non riuscito', e); }

    // Aggiorna ordine delivery e KDC: pagamento registrato, ma lo stato cucina/rider resta separato.
    try{
      const dels=load(LS_DELIVERY,[]);
      if(Array.isArray(dels)){
        dels.forEach(o=>{ if(String(o.id)===String(receipt.orderId)||String(o.receiptId)===String(receipt.id)){ o.paymentStatus='paid'; o.paidAt=receipt.paidAt; o.saleRef=payRef; } });
        save(LS_DELIVERY,dels);
      }
      LS_KDS_KEYS.forEach(k=>{
        const arr=load(k,[]);
        if(Array.isArray(arr)){
          arr.forEach(o=>{ if(String(o.id)===String(receipt.orderId)||String(o.receiptId)===String(receipt.id)){ o.paymentStatus='paid'; o.paidAt=receipt.paidAt; o.saleRef=payRef; } });
          save(k,arr);
        }
      });
      localStorage.setItem('marina_realtime_ping',String(Date.now()));
      localStorage.setItem('marina_inventory_ping',String(Date.now()));
      try{window.dispatchEvent(new Event('storage'));}catch(e){}
    }catch(e){}

    try{ const ov=document.getElementById('deliveryReceiptPreview'); if(ov) ov.remove(); }catch(e){}
    alert(receipt.label+' incassato in BAR. Ora entra nel Bericht.');
  }
  function openReceiptPreview(receipt){
    let ov=document.getElementById('deliveryReceiptPreview');
    if(!ov){
      ov=document.createElement('div');
      ov.id='deliveryReceiptPreview';
      ov.style.cssText='position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;';
      document.body.appendChild(ov);
    }
    const text=receiptPlainText(receipt).replace(/[&<>]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m]));
    ov.innerHTML='<div style="width:min(520px,92vw);max-height:86vh;background:#071126;color:#fff;border:2px solid rgba(56,189,248,.65);border-radius:20px;box-shadow:0 28px 70px rgba(0,0,0,.75);overflow:hidden;font-family:system-ui,-apple-system,Segoe UI,sans-serif">'
      +'<div style="padding:16px 18px;font-size:20px;font-weight:1000;border-bottom:1px solid rgba(148,163,184,.25);display:flex;justify-content:space-between;gap:12px"><span>🧾 Ricevuta '+receipt.label+'</span><button id="drpClose" style="border:0;border-radius:10px;background:#1f2937;color:#fff;padding:8px 12px;font-weight:900">Chiudi</button></div>'
      +'<pre style="margin:0;padding:18px;white-space:pre-wrap;font:15px/1.35 Courier New,monospace;background:#fff;color:#000;max-height:55vh;overflow:auto">'+text+'</pre>'
      +'<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:14px 18px;border-top:1px solid rgba(148,163,184,.25)"><button id="drpPay" style="border:0;border-radius:12px;background:linear-gradient(135deg,#4ade80,#16a34a);color:#04130a;padding:11px 16px;font-weight:1000">Incassa BAR delivery</button><button id="drpPrint" style="border:0;border-radius:12px;background:linear-gradient(135deg,#67e8f9,#2563eb);color:#02121f;padding:11px 16px;font-weight:1000">Stampa ricevuta</button><button id="drpCopy" style="border:1px solid rgba(148,163,184,.35);border-radius:12px;background:#0f172a;color:#fff;padding:11px 16px;font-weight:900">Copia testo</button></div>'
      +'</div>';
    ov.querySelector('#drpClose').onclick=()=>{ov.remove();};
    const payBtn=ov.querySelector('#drpPay'); if(payBtn){ payBtn.onclick=()=>settleDeliveryReceipt(receipt.id); if(receipt.paymentStatus==='paid'){payBtn.textContent='Già incassato'; payBtn.disabled=true; payBtn.style.opacity='.55';} }
    ov.querySelector('#drpCopy').onclick=()=>{try{navigator.clipboard.writeText(receiptPlainText(receipt));}catch(e){};};
    ov.querySelector('#drpPrint').onclick=()=>printReceipt(receipt);
  }
  function printReceipt(receipt){
    const w=window.open('','_blank','width=420,height=700');
    if(!w){alert('Popup bloccato: usa Copia testo o abilita popup per stampare.');return;}
    const txt=receiptPlainText(receipt).replace(/[&<>]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m]));
    w.document.write('<!doctype html><html><head><title>'+receipt.label+'</title><style>body{font:14px Courier New,monospace;margin:18px;color:#000}pre{white-space:pre-wrap}</style>
<style id="zlina-grid-6x3-premium-cards">
/* ZLINA 6x3 - vere card prodotto grandi e visibili */
.productPanelSearch{
  position:relative!important;
  min-height:0!important;
}
.productPanelSearch #itemGrid,
#itemGrid.grid{
  display:grid!important;
  grid-template-columns:repeat(6,minmax(0,1fr))!important;
  grid-template-rows:repeat(3,minmax(0,1fr))!important;
  grid-auto-rows:unset!important;
  grid-auto-flow:row!important;
  width:100%!important;
  height:calc(100% - 58px)!important;
  max-height:calc(100% - 58px)!important;
  min-height:0!important;
  gap:10px!important;
  padding:10px!important;
  align-content:stretch!important;
  align-items:stretch!important;
  overflow:hidden!important;
  box-sizing:border-box!important;
}
#itemGrid .item{
  position:relative!important;
  width:100%!important;
  height:100%!important;
  min-width:0!important;
  min-height:0!important;
  box-sizing:border-box!important;
  display:flex!important;
  align-items:flex-end!important;
  justify-content:center!important;
  padding:12px 9px 13px!important;
  border-radius:19px!important;
  border:2px solid rgba(132,190,235,.82)!important;
  overflow:hidden!important;
  background-color:#101a29!important;
  background-size:cover!important;
  background-position:center!important;
  background-repeat:no-repeat!important;
  color:#fff!important;
  font-size:17px!important;
  line-height:1.05!important;
  font-weight:1000!important;
  text-align:center!important;
  text-shadow:0 2px 4px #000,0 0 11px #000!important;
  box-shadow:inset 0 -86px 64px rgba(0,0,0,.80),inset 0 1px 0 rgba(255,255,255,.16),0 6px 14px rgba(0,0,0,.48)!important;
  transition:transform .12s ease,filter .12s ease,border-color .12s ease!important;
}
#itemGrid .item:not(:empty)::before{
  content:""!important;
  position:absolute!important;
  inset:0!important;
  background:linear-gradient(180deg,rgba(0,0,0,.02) 35%,rgba(1,7,18,.18) 58%,rgba(1,7,18,.93) 100%)!important;
  pointer-events:none!important;
  z-index:0!important;
}
#itemGrid .item:not(:empty){isolation:isolate!important;}
#itemGrid .item:not(:empty)>*,
#itemGrid .item:not(:empty) span,
#itemGrid .item:not(:empty) b,
#itemGrid .item:not(:empty) strong,
#itemGrid .item:not(:empty) small{
  position:relative!important;
  z-index:2!important;
}
#itemGrid .item:hover{
  transform:translateY(-2px) scale(1.012)!important;
  filter:brightness(1.12)!important;
  border-color:#7dd3fc!important;
}
#itemGrid .item:empty{
  background:linear-gradient(180deg,rgba(21,33,49,.55),rgba(7,15,28,.78))!important;
  border:1px solid rgba(116,146,184,.20)!important;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.025)!important;
  opacity:.22!important;
  pointer-events:none!important;
}
#itemGrid.marinaSearchResults{
  grid-template-columns:repeat(6,minmax(0,1fr))!important;
  grid-template-rows:repeat(3,minmax(0,1fr))!important;
}
</style>
</head><body><pre>'+txt+'</pre><script>window.onload=function(){setTimeout(function(){window.print()},250)}<\/script></body></html>');
    w.document.close();
  }
  function nextNo(){let n=parseInt(localStorage.getItem(LS_SEQ)||'0',10); if(!n||isNaN(n)) n=0; n++; localStorage.setItem(LS_SEQ,String(n)); return n;}
  function cloneCart(){try{return (Array.isArray(cart)?cart:[]).map(x=>({label:x.label||x.name||'',name:x.name||x.label||'',sku:x.sku||x.inventorySku||'',inventorySku:x.inventorySku||x.sku||'',category:x.category||'',group:x.category||'',price:Number(x.price||0),qty:Number(x.qty||1)||1,haus:!!x.haus,wr:!!x.wr,togo:!!x.togo,status:'new'}));}catch(e){return []}}
  function pushKds(order){
    LS_KDS_KEYS.forEach(k=>{const list=load(k,[]); if(Array.isArray(list)&&!list.some(o=>String(o.id)===String(order.id))){list.push(order); save(k,list);}});
    try{localStorage.setItem('zlina_kds_signal',JSON.stringify({type:'KDS_UPDATE',source:'DELIVERY_BOTTOM_V19_5',ts:Date.now(),orderId:order.id,table:order.table}));}catch(e){}
    try{window.dispatchEvent(new Event('storage'));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{type:'KDS_UPDATE',order}}));}catch(e){}
    try{const bc=new BroadcastChannel('zlina_kds_sync');bc.postMessage({type:'KDS_UPDATE',source:'DELIVERY_BOTTOM_V19_5',orderId:order.id,order});setTimeout(()=>bc.close(),250);}catch(e){}
  }
  function setCenterLabel(label){
    try{const d=document.getElementById('abholPanelDisplay'); if(d){d.innerHTML=String(label);}}
    catch(e){}
  }
  function resetCartAfterSend(){
    try{ if(typeof marinaEnsureScaricoVendita==='function') marinaEnsureScaricoVendita('DELIVERY-'+Date.now()); }catch(e){}
    try{ if(typeof pushCurrentOrderToRecent==='function') pushCurrentOrderToRecent(); }catch(e){}
    try{ cart=[]; window.cart=cart; }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; if(typeof marinaResetScaricoVendita==='function')marinaResetScaricoVendita(); if(typeof updateQtyDisplay==='function')updateQtyDisplay(); if(typeof renderComanda==='function')renderComanda(); if(typeof renderRecentOrders==='function')renderRecentOrders(); }catch(e){}
  }
  function sendDeliveryInternal(){
    const lines=cloneCart();
    if(!lines.length){ alert('Carrello vuoto: aggiungi prodotti prima di inviare delivery.'); return; }
    const no=nextNo();
    const label='DELIVERY #'+String(no).padStart(4,'0');
    const total=lines.reduce((s,l)=>s+(Number(l.price||0)*Number(l.qty||1)),0);
    const order={
      id:'DEL-'+String(no).padStart(4,'0')+'-'+Date.now().toString(36),
      orderNo:no,
      time:nowLabel(),
      table:label,
      label:label,
      customer:label,
      type:'delivery_internal',
      channel:'pos_internal_bike_link_button',
      source:'POS_V19_5_DELIVERY_BOTTOM',
      station:'kitchen',
      status:'new',
      kdcStatus:'new',
      riderStatus:'unassigned',
      riderId:null,
      delivery:true,
      zone:'ZENTRUM',
      clientLocation:'',
      originName:'AURICH ZENTRUM',
      originLat:53.46919,
      originLng:7.48232,
      paymentMethod:'cash_on_delivery',
      paymentStatus:'pending',
      receiptStatus:'preparing',
      total:total,
      createdAt:new Date().toISOString(),
      updatedAt:new Date().toISOString(),
      lines:lines
    };
    const receipt=buildReceipt(order);
    order.receiptId=receipt.id;
    order.receiptStatus='prepared';
    order.receiptPreparedAt=new Date().toISOString();
    order.deliveryReceipt=receipt;
    saveReceipt(receipt);
    pushKds(order);
    const deliveries=load(LS_DELIVERY,[]); if(Array.isArray(deliveries)){ deliveries.push({...order,status:'ready_for_kdc',receiptId:receipt.id,receiptStatus:'prepared'}); save(LS_DELIVERY,deliveries); }
    setCenterLabel(label);
    resetCartAfterSend();
    setCenterLabel(label);
    try{ if(window.MarinaDelivery && typeof window.MarinaDelivery.render==='function') window.MarinaDelivery.render(); }catch(e){}
    try{ openReceiptPreview(receipt); }catch(e){ alert(label+' inviato a KDC. Ricevuta preparata.'); }
  }
  function bind(){const b=document.getElementById('timeBox'); if(b){b.classList.add('deliverySendBtn'); b.textContent=''; b.title='Invia comanda come DELIVERY interno'; b.onclick=sendDeliveryInternal;}}
  document.addEventListener('DOMContentLoaded',bind);
  setTimeout(bind,300); setTimeout(bind,1200);
  window.MarinaSendDeliveryInternalV195=sendDeliveryInternal;
  window.MarinaSettleDeliveryReceiptV197=settleDeliveryReceipt;
})();
