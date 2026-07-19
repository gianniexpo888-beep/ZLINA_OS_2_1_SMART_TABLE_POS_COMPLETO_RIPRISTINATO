
const TABLE=(new URLSearchParams(location.search).get('table')||localStorage.getItem('marina_sala_active_table')||'T01').toUpperCase();
document.getElementById('welcome').textContent='Willkommen am Tisch '+TABLE;
let catalog=[],category='',cart=[];
const euro=v=>Number(v||0).toFixed(2).replace('.',',')+' €';
const escapeHTML=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function imageFor(p){return (window.ZLINA_PRODUCT_IMAGES||{})[p.name]||''}
function notice(text,error=false){const el=document.getElementById('notice');el.textContent=text;el.style.background=error?'#b91c1c':'#047857';el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3200)}
async function boot(){
  try{const r=await fetch('/api/catalog',{cache:'no-store'});if(!r.ok)throw new Error('catalog');const j=await r.json();catalog=(j.products||[]).filter(p=>p.available!==false)}catch(e){
    try{const pos=window.parent&&window.parent.document.getElementById('pos');catalog=((pos&&pos.contentWindow.ZLINA_OFFICIAL_CATALOG||{}).products||[]).filter(p=>p.available!==false)}catch(_){catalog=[]}
  }
  if(catalog.length)localStorage.setItem('zlina_customer_catalog_v1',JSON.stringify(catalog));
  if(!catalog.length){try{catalog=JSON.parse(localStorage.getItem('zlina_customer_catalog_v1')||'[]')}catch(_){catalog=[]}}
  const cats=[...new Set(catalog.map(p=>p.category))];category=cats[0]||'';renderTabs();render();
}
function renderTabs(){document.getElementById('tabs').innerHTML=[...new Set(catalog.map(p=>p.category))].map((c,i)=>`<button class="tab ${c===category?'active':''}" data-testid="smart-table-category-${i}-button" onclick='showCat(${JSON.stringify(c)})'>${escapeHTML(c)}</button>`).join('')}
function showCat(c){category=c;renderTabs();render()}
function render(){const rows=catalog.filter(p=>p.category===category);document.getElementById('grid').innerHTML=rows.length?rows.map((p,i)=>`<article class="card" data-testid="smart-table-product-${i}-card" style="animation-delay:${Math.min(i,8)*35}ms"><div class="photo" style="background-image:url('${imageFor(p)}')"></div><div class="body"><h3 data-testid="smart-table-product-${i}-name">${escapeHTML(p.name)}</h3><div class="desc">${escapeHTML(p.description||'Frisch zubereitet')}</div><div class="bottom"><span class="price" data-testid="smart-table-product-${i}-price">${euro(p.price)}</span><button class="add" aria-label="${escapeHTML(p.name)} hinzufügen" data-testid="smart-table-product-${i}-add-button" onclick='add(${JSON.stringify(p.sku)})'>+</button></div></div></article>`).join(''):'<div class="empty" data-testid="smart-table-empty-menu-message">Menü wird geladen. Bitte versuchen Sie es gleich erneut.</div>'}
function add(sku){const p=catalog.find(x=>x.sku===sku);if(p){const row=cart.find(x=>x.sku===sku);if(row)row.qty+=1;else cart.push({...p,qty:1});update()}}
function update(){const qty=cart.reduce((s,x)=>s+x.qty,0);document.getElementById('count').textContent=qty+' Artikel';document.getElementById('total').textContent=euro(cart.reduce((s,x)=>s+Number(x.price||0)*x.qty,0));document.getElementById('sendButton').disabled=!cart.length}
async function sendOrder(){
  if(!cart.length)return;const button=document.getElementById('sendButton');button.disabled=true;button.textContent='Wird gesendet…';
  const lines=cart.map(x=>({name:x.name,price:x.price,qty:x.qty,sku:x.sku,category:x.category,station:x.station,source:'SMART_TABLE'}));
  let orders={};try{orders=JSON.parse(localStorage.getItem('marina_sala_orders_v1')||'{}')}catch(e){}
  const o=orders[TABLE]||{id:TABLE,lines:[],pendingLines:[]};o.status='occupato';o.updatedAt=new Date().toISOString();o.lines=(o.lines||[]).concat(lines);orders[TABLE]=o;localStorage.setItem('marina_sala_orders_v1',JSON.stringify(orders));localStorage.setItem('zlina_smart_table_signal',String(Date.now()));
  try{const response=await fetch('/api/table-orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({table:TABLE,lines,requestId:'SMART-'+TABLE+'-'+Date.now()})});if(!response.ok)throw new Error('sync');notice('Bestellung für '+TABLE+' gesendet.')}catch(e){notice('Lokal gespeichert. Serververbindung wird erneut versucht.',true)}
  cart=[];update();button.textContent='Bestellung senden';
}
boot();
