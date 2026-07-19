
const CATS=[{"id":"GETRAENKE","label":"Getränke","cls":"w"},{"id":"KUCHEN","label":"Kuchen","cls":"y"},{"id":"ALKOHOL","label":"Drink mit Alkohol","cls":"p small"},{"id":"SPEISEN","label":"Speisen","cls":"b"},{"id":"SNACKS","label":"Snack","cls":"r"},{"id":"BACKKARTOFFEL","label":"Backkartoffel","cls":"y small"},{"id":"FISCHBROETCHEN","label":"Fischbrötchen","cls":"g small"},{"id":"BURGER","label":"Burger","cls":"g"},{"id":"COMBO","label":"Combo","cls":"g"},{"id":"BACKWAREN","label":"Backwaren","cls":"r"},{"id":"ABHOL_CAT","label":"Bericht","cls":"g"},{"id":"EIS","label":"Eis","cls":"b"}];
const LAYOUTS={"GETRAENKE":[["Pepsi","white"],["Pepsi Zero","white"],["Mirinda","white"],["7Up","white"],["Apfelschorle","white"],["Bionade","white"],["Eistee Pfirsich","white"],["Eistee Zitrone","white"],["Wasser Still","white"],["Wasser Sprudel","white"]],"KUCHEN":[["Käsekuchen","yellow"],["Mandarinenkuchen","yellow"],["Apfelkuchen","yellow"],["Schokokuchen","yellow"],["Muffin Schoko","yellow"],["Muffin Vanille","yellow"],["Donut Schoko","yellow"],["Donut Zucker","yellow"]],"ALKOHOL":[["Jever 0,33","purple"],["Jever 0,50","purple"],["Jever Alkoholfrei","purple"],["Radeberger","purple"],["Krombacher","purple"],["Krombacher Radler","purple"],["Büble","purple"],["Weizen","purple"],["Weißwein","purple"],["Rotwein","purple"],["Hugo","purple"],["Aperol Spritz","purple"],["Prosecco","purple"]],"SPEISEN":[["Jäger Schnitzel mit Pommes","blue"],["Ungarisches Schnitzel mit Pommes","blue"],["Hähnchenfilet paniert mit Pommes","blue"],["Hähnchenkeule mit Kartoffeln","blue"],["2 Hähnchenspieße mit Pommes","blue"],["Frikadelle mit Pommes","blue"],["Backfisch mit Pommes","blue"],["Backfisch mit Gemüse","blue"],["Matjes mit Kartoffeln","blue"],["Backkartoffel mit Matjes","blue"],["Backkartoffel mit Stremellachs","blue"],["Backkartoffel mit mariniertem Lachs","blue"],["Fischfrikadelle mit Kartoffelsalat","blue"],["Fischfrikadelle mit Pommes","blue"]],"SNACKS":[["Pommes Klein 100 g","red"],["Pommes Mittel 200 g","red"],["Pommes Groß 300 g","red"],["Kringel Klein 200 g","red"],["Kringel Groß 300 g","red"],["Fisch Frikadelle","red"],["Nuggets 4","red"],["Nuggets 6","red"],["Nuggets 8","red"],["Chicken Sticks 2","red"],["Chicken Sticks 4","red"],["Chicken Sticks 6","red"],["Chicken Wings 6","red"],["Chicken Wings 12","red"],["Chicken Tender 2","red"],["Chicken Tender 4","red"],["Chicken Tender 8","red"],["Nuggets + Pommes","red"]],"BACKKARTOFFEL":[["Backkartoffel Classic","yellow"],["Backkartoffel Chicken","yellow"],["Backkartoffel Shrimps","yellow"],["Backkartoffel Matjes","yellow"],["Backkartoffel Stremellachs","yellow"],["Backkartoffel Marinierter Lachs","yellow"]],"FISCHBROETCHEN":[["Matjesbrötchen","green"],["Stremellachsbrötchen","green"],["Marinierter Lachsbrötchen","green"],["Shrimpsbrötchen","green"],["Fischfrikadellenbrötchen","green"]],"BURGER":[["Frikadellenbrötchen","green"],["Hamburger","green"],["Cheeseburger","green"],["Star Burger","green"],["Chicken Burger","green"],["Double Star Burger","green"]],"COMBO":[["6 Wings Menü","green"],["12 Wings Menü","green"],["18 Wings Menü","green"],["Chicken Burger Menü","green"],["Star Burger Menü","green"],["Double Star Burger Menü","green"],["Matjes Menü","green"],["Backfisch Menü","green"],["Schnitzel Menü","green"],["Kids Hamburger Menü","green"],["Kids Chicken Burger Menü","green"],["Kids Nuggets Menü","green"]],"BACKWAREN":[["Croissant","red"],["Brezel","red"],["Käsestange","red"],["Baguette","red"],["Brot","red"]],"EIS":[["Viennetta Kirsch","purple"],["Viennetta Erdbeer","purple"],["Viennetta Waldfrucht","purple"],["Viennetta Schoko","purple"],["Magnum Classic","purple"],["Magnum Mandel","purple"],["Magnum White","purple"],["Cornetto Nuss","purple"],["Cornetto Zitrone","purple"],["Cornetto Erdbeer","purple"],["Cornetto King","purple"],["Nogger","purple"],["Calippo Cola","purple"],["Calippo Limette","purple"],["Flutschfinger","purple"],["Push Up Haribo","purple"]]};
const PRICES={"GETRAENKE":{"Pepsi":3,"Pepsi Zero":3,"Mirinda":3,"7Up":3,"Apfelschorle":3,"Bionade":3,"Eistee Pfirsich":3,"Eistee Zitrone":3,"Wasser Still":3,"Wasser Sprudel":3},"KUCHEN":{"Käsekuchen":3,"Mandarinenkuchen":3,"Apfelkuchen":3,"Schokokuchen":3,"Muffin Schoko":0,"Muffin Vanille":0,"Donut Schoko":0,"Donut Zucker":0},"ALKOHOL":{"Jever 0,33":3.5,"Jever 0,50":3.5,"Jever Alkoholfrei":3.5,"Radeberger":3.5,"Krombacher":3.5,"Krombacher Radler":3.5,"Büble":3.5,"Weizen":4,"Weißwein":6,"Rotwein":6,"Hugo":6,"Aperol Spritz":6,"Prosecco":6},"SPEISEN":{"Jäger Schnitzel mit Pommes":10.5,"Ungarisches Schnitzel mit Pommes":10.5,"Hähnchenfilet paniert mit Pommes":9.9,"Hähnchenkeule mit Kartoffeln":8.5,"2 Hähnchenspieße mit Pommes":8.9,"Frikadelle mit Pommes":9.5,"Backfisch mit Pommes":9.5,"Backfisch mit Gemüse":9.9,"Matjes mit Kartoffeln":8.9,"Backkartoffel mit Matjes":11.5,"Backkartoffel mit Stremellachs":12.5,"Backkartoffel mit mariniertem Lachs":12.5,"Fischfrikadelle mit Kartoffelsalat":13.5,"Fischfrikadelle mit Pommes":0},"SNACKS":{"Pommes Klein 100 g":2.7,"Pommes Mittel 200 g":3.6,"Pommes Groß 300 g":4,"Kringel Klein 200 g":3.5,"Kringel Groß 300 g":5,"Fisch Frikadelle":6,"Nuggets 4":0,"Nuggets 6":0,"Nuggets 8":0,"Chicken Sticks 2":0,"Chicken Sticks 4":0,"Chicken Sticks 6":0,"Chicken Wings 6":0,"Chicken Wings 12":0,"Chicken Wings 18":0,"Chicken Tender 2":0,"Chicken Tender 4":0,"Chicken Tender 8":0,"Chicken Box XXL":0,"Frikadelle + Pommes":9.5,"Fisch Frikadelle + Pommes":0,"Nuggets + Pommes":6.5},"BACKKARTOFFEL":{"Backkartoffel Classic":0,"Backkartoffel Chicken":0,"Backkartoffel Shrimps":0,"Backkartoffel Matjes":11.5,"Backkartoffel Stremellachs":12.5,"Backkartoffel Marinierter Lachs":12.5},"FISCHBROETCHEN":{"Matjesbrötchen":5,"Stremellachsbrötchen":6,"Marinierter Lachsbrötchen":0,"Shrimpsbrötchen":6,"Fischfrikadellenbrötchen":6},"BURGER":{"Frikadellenbrötchen":0,"Hamburger":0,"Cheeseburger":0,"Star Burger":6,"Chicken Burger":5.5,"Double Star Burger":8},"COMBO":{"6 Wings Menü":0,"12 Wings Menü":0,"18 Wings Menü":0,"Chicken Burger Menü":0,"Star Burger Menü":0,"Double Star Burger Menü":0,"Matjes Menü":0,"Backfisch Menü":0,"Schnitzel Menü":0,"Kids Hamburger Menü":7,"Kids Chicken Burger Menü":7,"Kids Nuggets Menü":7},"BACKWAREN":{"Croissant":3.5,"Brezel":3.5,"Käsestange":3.5,"Baguette":0,"Brot":0},"EIS":{"Viennetta Kirsch":6,"Viennetta Erdbeer":6,"Viennetta Waldfrucht":6,"Viennetta Schoko":6,"Magnum Classic":4,"Magnum Mandel":4,"Magnum White":4,"Cornetto Nuss":3.5,"Cornetto Zitrone":3.5,"Cornetto Erdbeer":3.5,"Cornetto King":4.5,"Nogger":3.5,"Calippo Cola":2.5,"Calippo Limette":2.5,"Flutschfinger":2.5,"Push Up Haribo":3}};
try{ window.PRICES = PRICES; window.CATS = CATS; window.LAYOUTS = LAYOUTS; }catch(e){}
const PIZZA_AUSWAHL={PIZZA:[['Salami',1],['Prosciutto',1],['Tonno',1],['Fungi',1],['Paprica',1],['Cipolla',1],['Ananas',1],['Pizza',0],['ben cotta',0],['tagliata',0]],PIZZA_MINI:[['Salami',1],['Prosciutto',1],['Tonno',1],['Fungi',1],['Paprica',1],['Cipolla',1],['Ananas',1],['Pizza mini',0],['ben cotta',0],['tagliata',0]]};
const SAUCE_AUSWAHL={
Pommes:[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1]],
Kringel:[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1]],
Crossies:[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1]],
Frikadele:[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1]],
'Fisch Frikadele':[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1]]
};
const SPEISEN_BEILAGE=[['Pommes',5],['Kringel',6],['Ins. Patate',5],['Verdure',5]];
const SPEISEN_SALSE=[['Majo +',0.5],['Ketchup +',0.5],['Senf +',0.5],['Remoula +',0.5],['Majo + Ketchup',1],['no salsa',0],['salsa separata',0],['salsa doppia',0]];


let current='GETRAENKE',cart=[],qtyBuffer='',abholNumber=0,stornMode=false,hausMode=false,wrMode=false,togoMode=false,selectedGroupIndex=-1,groupedRows=[],pizzaPopupType=null,pizzaSelections=[],saucePopupType=null,sauceSelections=[],speisenPopupType=null,speisenSelections=[],pendingSpeisenProduct=null,pendingSpeisenSide=null,recentOrders=[],selectedRecentOrderId=null,selectedRecentLineIndex=-1,orderSeq=1,dailySalesTotal=0,finanzberichtX=1,finanzberichtZ=1,pendingReportType='X';
function euro(v){return Number(v||0).toFixed(2).replace('.',',')}

function taxSplit(total){
  const net19 = total * 0.44635;
  const vat19 = net19 * 0.19;
  const gross19 = net19 + vat19;
  const net7 = total * 0.42619;
  const vat7 = net7 * 0.07;
  const gross7 = net7 + vat7;
  return {net19,vat19,gross19,net7,vat7,gross7};
}
function buildDailyReportText(type){
  const total = dailySalesTotal;
  const t = taxSplit(total);
  const now = new Date();
  const ds = String(now.getDate()).padStart(2,'0')+'.'+String(now.getMonth()+1).padStart(2,'0')+'.'+String(now.getFullYear()).slice(-2);
  const ts = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  const n = type==='X' ? finanzberichtX : finanzberichtZ;
  let out = '';
  out += 'Strandgastro 2024 GmbH\n';
  out += 'Strandstraße 1 26553 Dornum\n\n';
  out += '------------------------------\n';
  out += '      Finanzbericht <'+type+strPad(n)+'>\n';
  out += '------------------------------\n\n';
  out += 'Grand Total\n';
  out += '----------\n\n';
  out += type+'-Zähler\n';
  out += '----------\n';
  out += 'Finanzbericht '+n+'                '+n+'\n\n';
  out += 'Gesamtumsatz               '+money(total)+'\n';
  out += 'Umsatz auf Rechnung        '+money(total)+'\n\n';
  out += 'Steuern\n';
  out += '----------\n';
  out += 'Umsatz 19% exkl.           '+money(t.net19)+'\n';
  out += 'MwSt 19%                   '+money(t.vat19)+'\n';
  out += 'Umsatz 19% inkl.           '+money(t.gross19)+'\n\n';
  out += 'Umsatz 7% exkl.            '+money(t.net7)+'\n';
  out += 'MwSt 7%                    '+money(t.vat7)+'\n';
  out += 'Umsatz 7% inkl.            '+money(t.gross7)+'\n\n';
  out += 'Im Haus / Außer Haus\n';
  out += '-------------------\n';
  out += 'Im Haus                    '+money(total)+'\n\n';
  out += 'Finanzwege\n';
  out += '----------\n';
  out += 'Bar\n';
  out += 'Umsatz (mit Steuern)       '+money(total)+'\n';
  out += 'Soll                       '+money(total)+'\n\n';
  out += 'Währungen\n';
  out += '----------\n';
  out += 'Euro Bar                   '+money(total)+'\n\n';
  out += '------------------------------\n';
  out += 'Kasse 1 1\n';
  out += 'Bediener 1, BED. 1\n';
  out += ds+'   '+ts+'\n';
  out += '------------------------------\n';
  return out;
}
function strPad(n){ return String(n); }
function money(v){ return euro(Number(v||0)).padStart(8,' '); }
function openDailyPartialReport(){
  pendingReportType='X';
  const rpX=document.getElementById('reportPaper'); rpX.textContent = buildDailyReportText('X'); rpX.style.width='min(440px,92vw)'; rpX.style.maxHeight=''; rpX.style.overflow='';
  document.getElementById('reportConfirmBtn').textContent = 'Conferma';
  document.getElementById('reportOverlay').classList.add('show');
}
function openDailyZReport(){
  pendingReportType='Z';
  const rpZ=document.getElementById('reportPaper'); rpZ.textContent = buildDailyReportText('Z'); rpZ.style.width='min(440px,92vw)'; rpZ.style.maxHeight=''; rpZ.style.overflow='';
  document.getElementById('reportConfirmBtn').textContent = 'Conferma Z';
  document.getElementById('reportOverlay').classList.add('show');
}
function closeDailyReport(){
  document.getElementById('reportOverlay').classList.remove('show');
}
function confirmDailyReport(){
  if(pendingReportType==='STOCK'){
    exportStockDateReport();
    return;
  }
  if(pendingReportType==='PKOMBI'){
    exportPKombiBerichtCSV();
    return;
  }
  if(pendingReportType==='TURNI'){
    exportTurniCSV();
    return;
  }
  if(pendingReportType==='X'){
    finanzberichtX += 1;
  }else{
    finanzberichtZ += 1;
    dailySalesTotal = 0;
  }
  closeDailyReport();
}

/* =====================================================
   Bericht > Daten auf Stick
   Report magazzino per data: carichi, scarichi/vendite,
   rettifiche e giacenza finale. Non modifica il magazzino.
===================================================== */
var marinaLastStockReport = null;
function marinaSafeJSON(v, fallback){ try{return JSON.parse(v)}catch(e){return fallback} }
function marinaISODate(d){
  const x = d instanceof Date ? d : new Date(d || Date.now());
  return String(x.getFullYear())+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
}
function marinaDateIT(iso){
  const a = String(iso||'').split('-');
  return a.length===3 ? (a[2]+'.'+a[1]+'.'+a[0]) : String(iso||'');
}
function marinaStockReportData(dateIso){
  const products = marinaSafeJSON(localStorage.getItem('marina_inventory_products_v1') || '[]', []);
  const movements = marinaSafeJSON(localStorage.getItem('marina_inventory_movements_v1') || '[]', []);
  const dayMovs = movements.filter(m => marinaISODate(m.at || m.date || m.updatedAt) === dateIso);
  const rows = [];
  products.forEach(p => {
    const sku = String(p.sku||'');
    if(!sku) return;
    const movs = dayMovs.filter(m => String(m.sku||'') === sku);
    const carico = movs.filter(m => m.type === 'carico').reduce((s,m)=>s+Number(m.qty||0),0);
    const scarico = movs.filter(m => m.type === 'scarico').reduce((s,m)=>s+Number(m.qty||0),0);
    const rettifiche = movs.filter(m => m.type === 'rettifica');
    const rettifica = rettifiche.length ? Number(rettifiche[0].qty||0) : null;
    const venduto = movs.filter(m => String(m.ref||'').startsWith('POS-') || String(m.note||'').toLowerCase().includes('pos')).reduce((s,m)=>s+Number(m.qty||0),0);
    const finale = Number(p.qty||0);
    const delta = carico - scarico;
    const iniziale = rettifica !== null ? null : (finale - delta);
    if(movs.length || finale <= Number(p.min||0)){
      rows.push({
        sku, name:p.name || p.menuName || sku, category:p.category || p.menuCategory || '',
        initial:iniziale, carico, scarico, venduto, rettifica, final:finale,
        min:Number(p.min||0), unit:p.unit || 'pz', movements:movs.length,
        low: finale <= Number(p.min||0)
      });
    }
  });
  rows.sort((a,b)=>String(a.category).localeCompare(String(b.category)) || String(a.name).localeCompare(String(b.name)));
  const totals = rows.reduce((t,r)=>{t.carico+=r.carico;t.scarico+=r.scarico;t.venduto+=r.venduto;if(r.low)t.low++;return t},{carico:0,scarico:0,venduto:0,low:0});
  return {date:dateIso, createdAt:new Date().toISOString(), rows, totals, movementCount:dayMovs.length};
}
function marinaPadRight(s,n){ s=String(s||''); return s.length>=n?s.slice(0,n):s+' '.repeat(n-s.length); }
function marinaPadLeft(s,n){ s=String(s||''); return s.length>=n?s.slice(0,n):' '.repeat(n-s.length)+s; }
function buildStockDateReportText(dateIso){
  const data = marinaStockReportData(dateIso);
  marinaLastStockReport = data;
  let out='';
  out+='Strandgastro 2024 GmbH\n';
  out+='Magazzino / Daten auf Stick\n';
  out+='Data: '+marinaDateIT(dateIso)+'\n';
  out+='Creato: '+new Date().toLocaleString('it-IT')+'\n';
  out+='----------------------------------------\n';
  out+='Movimenti giorno: '+data.movementCount+'\n';
  out+='Carichi:  '+data.totals.carico+'\n';
  out+='Scarichi: '+data.totals.scarico+'\n';
  out+='Vendite POS: '+data.totals.venduto+'\n';
  out+='Sotto scorta: '+data.totals.low+'\n';
  out+='----------------------------------------\n';
  out+=marinaPadRight('ARTICOLO',20)+marinaPadLeft('INI',6)+marinaPadLeft('CAR',6)+marinaPadLeft('SCA',6)+marinaPadLeft('FIN',6)+'\n';
  out+='----------------------------------------\n';
  if(!data.rows.length){
    out+='Nessun movimento o prodotto sotto scorta.\n';
  }else{
    data.rows.forEach(r=>{
      const ini = r.initial===null ? 'RET' : r.initial;
      out+=marinaPadRight(r.name,20)+marinaPadLeft(ini,6)+marinaPadLeft(r.carico,6)+marinaPadLeft(r.scarico,6)+marinaPadLeft(r.final,6)+'\n';
      if(r.low) out+='  ! SOTTO SCORTA min '+r.min+' '+r.unit+'\n';
    });
  }
  out+='----------------------------------------\n';
  out+='Conferma = esporta file JSON\n';
  return out;
}
function openStockDateReport(){
  const def = marinaISODate(new Date());
  const dateIso = prompt('Data report magazzino (YYYY-MM-DD)', def) || def;
  pendingReportType='STOCK';
  const paper=document.getElementById('reportPaper');
  if(paper){
    paper.textContent = buildStockDateReportText(dateIso);
    paper.style.width = 'min(760px,94vw)';
    paper.style.maxHeight = '78vh';
    paper.style.overflow = 'auto';
  }
  const btn=document.getElementById('reportConfirmBtn');
  if(btn) btn.textContent = 'Esporta JSON';
  document.getElementById('reportOverlay').classList.add('show');
}
function exportStockDateReport(){
  const data = marinaLastStockReport || marinaStockReportData(marinaISODate(new Date()));
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'marina-stock-report-' + data.date + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
  closeDailyReport();
}


/* =====================================================
   Bericht > P-Kombi Bericht / Warenausgang
   Report parziale prodotti usciti: SOLO quantità prodotti,
   senza incasso. Usa il journal movimenti reale e deduplica
   i movimenti legacy scarico/sale dello stesso articolo/ref.
===================================================== */
var marinaLastPKombiReport = null;
function marinaPKombiIsSaleMovement(m){
  const type = String((m && m.type) || '').toLowerCase();
  const note = String((m && m.note) || '').toLowerCase();
  const ref = String((m && m.ref) || '').toUpperCase();
  const origin = String((m && m.origin) || '').toUpperCase();
  return type === 'sale' || type === 'vendita' ||
         ((type === 'scarico' || type === 'out') && (ref.indexOf('POS') === 0 || ref.indexOf('VENDITA') === 0 || origin === 'POS' || note.indexOf('pos') >= 0 || note.indexOf('automatico') >= 0));
}
function marinaPKombiMovementDate(m){ return new Date((m && (m.at || m.createdAt || m.date || m.updatedAt)) || 0); }
function marinaPKombiStartOfDay(d){ const x=new Date(d); x.setHours(0,0,0,0); return x; }
function marinaPKombiEndOfDay(d){ const x=new Date(d); x.setHours(23,59,59,999); return x; }
function marinaPKombiStartOfWeek(d){ const x=marinaPKombiStartOfDay(d); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return x; }
function marinaPKombiStartOfMonth(d){ const x=marinaPKombiStartOfDay(d); x.setDate(1); return x; }
function marinaPKombiPeriodRange(period){
  const now = new Date();
  const p = String(period || 'oggi').trim().toLowerCase();
  if(/^\d{4}-\d{2}-\d{2}$/.test(p)){
    const d = new Date(p+'T00:00:00');
    return {label:p, start:marinaPKombiStartOfDay(d), end:marinaPKombiEndOfDay(d)};
  }
  if(p === 'settimana' || p === 'woche' || p === 'week') return {label:'SETTIMANA', start:marinaPKombiStartOfWeek(now), end:now};
  if(p === 'mese' || p === 'monat' || p === 'month') return {label:'MESE', start:marinaPKombiStartOfMonth(now), end:now};
  if(p === 'tutto' || p === 'all') return {label:'TUTTO', start:new Date(0), end:new Date(8640000000000000)};
  return {label:'OGGI', start:marinaPKombiStartOfDay(now), end:now};
}
function marinaPKombiReportData(period){
  const range = marinaPKombiPeriodRange(period);
  const products = marinaSafeJSON(localStorage.getItem('marina_inventory_products_v1') || '[]', []);
  const pmap = new Map(products.map(p=>[String(p.sku||''), p]));
  const movements = marinaSafeJSON(localStorage.getItem('marina_inventory_movements_v1') || '[]', []);
  const raw = movements.filter(m=>marinaPKombiIsSaleMovement(m)).filter(m=>{ const d=marinaPKombiMovementDate(m); return d>=range.start && d<=range.end; });

  // deduplica: se per stesso ref+sku esiste sia type=sale sia legacy type=scarico, tiene sale.
  const byKey = new Map();
  raw.forEach(m=>{
    const sku = String(m.sku || m.name || m.label || '');
    const ref = String(m.ref || m.orderId || m.id || 'NOREF');
    const day = marinaISODate(marinaPKombiMovementDate(m));
    const key = ref+'|'+sku+'|'+day;
    const old = byKey.get(key);
    if(!old || String(m.type).toLowerCase()==='sale') byKey.set(key, m);
  });

  const rows = new Map();
  Array.from(byKey.values()).forEach(m=>{
    const sku = String(m.sku || '');
    const prod = pmap.get(sku) || {};
    const name = String(m.name || m.label || prod.name || prod.menuName || sku || 'Articolo');
    const category = String(m.category || m.menuCategory || prod.category || prod.menuCategory || 'Senza categoria');
    const qty = Math.abs(Number(m.qty || m.quantity || 0));
    if(!qty) return;
    const key = sku || category+'|'+name;
    const r = rows.get(key) || {sku:sku, name:name, category:category, qty:0, movements:0, unit:m.unit || prod.unit || 'pz'};
    r.qty += qty;
    r.movements += 1;
    rows.set(key,r);
  });
  const list = Array.from(rows.values()).sort((a,b)=>String(a.category).localeCompare(String(b.category)) || b.qty-a.qty || String(a.name).localeCompare(String(b.name)));
  const totalQty = list.reduce((s,r)=>s+Number(r.qty||0),0);
  return {type:'PKOMBI', createdAt:new Date().toISOString(), period:range.label, start:range.start.toISOString(), end:range.end.toISOString(), rows:list, movementCount:Array.from(byKey.values()).length, totalQty:totalQty};
}
function buildPKombiBerichtText(period){
  const data = marinaPKombiReportData(period);
  marinaLastPKombiReport = data;
  const start = new Date(data.start), end = new Date(data.end);
  let out='';
  out+='Strandgastro 2024 GmbH\n';
  out+='P-KOMBI BERICHT / WARENAUSGANG\n';
  out+='================================\n';
  out+='Periodo: '+data.period+'\n';
  out+='Da: '+start.toLocaleString('it-IT')+'\n';
  out+='A : '+end.toLocaleString('it-IT')+'\n';
  out+='Movimenti: '+data.movementCount+'\n';
  out+='Totale pezzi usciti: '+data.totalQty+'\n';
  out+='--------------------------------\n';
  if(!data.rows.length){ out+='Nessun prodotto uscito nel periodo.\n'; return out; }
  let lastCat='';
  data.rows.forEach(r=>{
    if(r.category !== lastCat){ lastCat = r.category; out+='\n['+lastCat+']\n'; }
    out+=marinaPadRight(r.name,24)+' '+marinaPadLeft(r.qty+'x',8)+'\n';
  });
  out+='\n--------------------------------\n';
  out+='Solo quantità prodotti. Nessun incasso.\n';
  return out;
}
function openPKombiBericht(){
  const period = prompt('P-Kombi Bericht periodo: OGGI / SETTIMANA / MESE / TUTTO oppure YYYY-MM-DD', 'OGGI') || 'OGGI';
  pendingReportType='PKOMBI';
  const paper=document.getElementById('reportPaper');
  if(paper){
    paper.textContent = buildPKombiBerichtText(period);
    paper.style.width = 'min(760px,94vw)';
    paper.style.maxHeight = '78vh';
    paper.style.overflow = 'auto';
  }
  const btn=document.getElementById('reportConfirmBtn');
  if(btn) btn.textContent='Esporta CSV';
  document.getElementById('reportOverlay').classList.add('show');
}
function exportPKombiBerichtCSV(){
  const data = marinaLastPKombiReport || marinaPKombiReportData('OGGI');
  const lines = ['categoria;sku;articolo;quantita;unita;movimenti'].concat(data.rows.map(r=>[r.category,r.sku,r.name,r.qty,r.unit,r.movements].map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(';')));
  const blob = new Blob([lines.join('\n')], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'p-kombi-bericht-' + String(data.period||'oggi').toLowerCase() + '-' + new Date().toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}
function currentReportText(){
  const paper=document.getElementById('reportPaper');
  return paper ? String(paper.textContent || '') : '';
}
function saveCurrentReportText(){
  const txt=currentReportText();
  const blob = new Blob([txt], {type:'text/plain;charset=utf-8'});
  const name = pendingReportType==='PKOMBI' ? 'p-kombi-bericht.txt' : (pendingReportType==='STOCK' ? 'daten-auf-stick.txt' : 'bericht.txt');
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function printCurrentReport(){
  const txt=currentReportText();
  const w=window.open('', '_blank', 'width=420,height=700');
  if(!w){ window.print(); return; }
  w.document.write('<!doctype html><html><head><title>Bericht</title><style>body{font-family:Courier New,monospace;white-space:pre-wrap;padding:18px;font-size:13px}</style></head><body>'+String(txt).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];})+'</body></html>');
  w.document.close(); w.focus(); setTimeout(()=>w.print(),250);
}




/* =====================================================
   Bericht > Turni Operai
   Logica isolata: localStorage personale + journal ore.
===================================================== */
const MARINA_WORKERS_KEY='marina_workers_v1';
const MARINA_SHIFTS_KEY='marina_shift_journal_v1';
function turniDefaultWorkers(){return [
  {id:1,name:'Luigi',location:'Snack Bar',role:'Operaio',schedule:'11:00 - 21:00',singleShift:'09:00 - 20:00',worksAloneDay:'1 giorno / settimana',status:'In turno',startedAt:null},
  {id:2,name:'Raffaele',location:'Snack Bar',role:'Operaio',schedule:'08:00 - 18:00',singleShift:'-',worksAloneDay:'-',status:'In turno',startedAt:null},
  {id:3,name:'Paolo',location:'Marina',role:'Operaio',schedule:'10:00 - 20:00',singleShift:'Giorno da solo al forno',worksAloneDay:'1 giorno / settimana',status:'Pianificato',startedAt:null},
  {id:4,name:'Gianni',location:'Marina',role:'Operaio',schedule:'10:00 - 20:00',singleShift:'09:00 - 20:00',worksAloneDay:'1 giorno / settimana',status:'Pianificato',startedAt:null}
];}
function turniSafeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
function turniLoadWorkers(){let w=turniSafeJSON(localStorage.getItem(MARINA_WORKERS_KEY)||'[]',[]);if(!Array.isArray(w)||!w.length){w=turniDefaultWorkers();localStorage.setItem(MARINA_WORKERS_KEY,JSON.stringify(w));}return w;}
function turniSaveWorkers(w){localStorage.setItem(MARINA_WORKERS_KEY,JSON.stringify(w||[]));}
function turniLoadJournal(){return turniSafeJSON(localStorage.getItem(MARINA_SHIFTS_KEY)||'[]',[])}
function turniSaveJournal(j){localStorage.setItem(MARINA_SHIFTS_KEY,JSON.stringify(j||[]));}
function turniNowTime(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function turniTodayISO(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function turniStatusClass(st){if(st==='In turno')return 'inTurno';if(st==='Pianificato')return 'pianificato';if(st==='Riposo')return 'riposo';if(st==='Assente')return 'assente';return 'pianificato'}
function turniLog(worker,action){const j=turniLoadJournal();j.unshift({id:'SH-'+Date.now(),at:new Date().toISOString(),date:turniTodayISO(),time:turniNowTime(),workerId:worker.id,workerName:worker.name,location:worker.location,action:action,status:worker.status});turniSaveJournal(j.slice(0,500));}
function openTurniBericht(){const ov=document.getElementById('turniOverlay');if(ov)ov.classList.add('show');renderTurniBericht();}
function closeTurniBericht(){const ov=document.getElementById('turniOverlay');if(ov)ov.classList.remove('show');}
function setTurniStatus(id,status){const w=turniLoadWorkers();const idx=w.findIndex(x=>String(x.id)===String(id));if(idx<0)return;w[idx].status=status;if(status==='In turno'&&!w[idx].startedAt)w[idx].startedAt=new Date().toISOString();if(status!=='In turno')w[idx].startedAt=null;turniSaveWorkers(w);turniLog(w[idx],status==='In turno'?'INIZIO TURNO':status.toUpperCase());renderTurniBericht();}
function resetTurniLIVE(){turniSaveWorkers(turniDefaultWorkers());turniSaveJournal([]);renderTurniBericht();}
function renderTurniBericht(){const workers=turniLoadWorkers();const journal=turniLoadJournal();const byStatus=(s)=>workers.filter(w=>w.status===s).length;const el=(id)=>document.getElementById(id);if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');if(el('turniStatPlan'))el('turniStatPlan').textContent=byStatus('Pianificato');if(el('turniStatSolo'))el('turniStatSolo').textContent=workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length;
  const list=el('turniList');if(list){list.innerHTML=workers.map(w=>{const c=turniStatusClass(w.status);return '<div class="turniCard '+c+'"><div class="turniWorkerTop"><div><div class="turniName">'+w.name+'</div><div class="turniRole">'+w.role+' · '+w.location+'</div></div><span class="turniBadge '+c+'">'+w.status+'</span></div><div class="turniInfoGrid"><div class="turniInfo"><span>Sede</span><b>'+w.location+'</b></div><div class="turniInfo"><span>Turno</span><b>'+w.schedule+'</b></div><div class="turniInfo"><span>Da solo</span><b>'+w.singleShift+'</b></div><div class="turniInfo"><span>Frequenza</span><b>'+w.worksAloneDay+'</b></div></div><div class="turniActions"><button class="turniBtn" onclick="setTurniStatus('+w.id+',\'In turno\')">Inizia</button><button class="turniBtn alt" onclick="setTurniStatus('+w.id+',\'Pianificato\')">Pianifica</button><button class="turniBtn ghost" onclick="setTurniStatus('+w.id+',\'Riposo\')">Riposo</button><button class="turniBtn danger" onclick="setTurniStatus('+w.id+',\'Assente\')">Assente</button></div></div>'}).join('')}
  const jr=el('turniJournal');if(jr){jr.innerHTML=(journal.slice(0,12).map(m=>'<div class="turniJournalLine"><span>'+m.time+'</span><b>'+m.workerName+'</b><span>'+m.action+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')}
}
function buildTurniReportText(){const workers=turniLoadWorkers();const journal=turniLoadJournal().filter(j=>j.date===turniTodayISO());let out='MARINA POS - TURNI OPERAI\n';out+='Data: '+turniTodayISO()+'   Ora: '+turniNowTime()+'\n';out+='--------------------------------\n\n';out+='RIEPILOGO\n';out+='Operai totali: '+workers.length+'\n';out+='In turno: '+workers.filter(w=>w.status==='In turno').length+'\n';out+='Pianificati: '+workers.filter(w=>w.status==='Pianificato').length+'\n';out+='Giorni da solo: '+workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length+'\n\n';out+='DETTAGLIO OPERAI\n';workers.forEach(w=>{out+='- '+w.name+' | '+w.location+' | '+w.schedule+' | '+w.status+'\n';});out+='\nMOVIMENTI OGGI\n';if(!journal.length)out+='Nessun movimento registrato.\n';journal.slice().reverse().forEach(j=>{out+=j.time+'  '+j.workerName+'  '+j.action+'\n';});out+='\n--------------------------------\n';out+='Bericht Turni Operai\n';return out;}
function openTurniDailyReport(){pendingReportType='TURNI';const rp=document.getElementById('reportPaper');rp.textContent=buildTurniReportText();rp.style.width='min(560px,92vw)';rp.style.maxHeight='82vh';rp.style.overflow='auto';document.getElementById('reportConfirmBtn').textContent='CSV Turni';document.getElementById('reportOverlay').classList.add('show');}
function exportTurniCSV(){const workers=turniLoadWorkers();const rows=[['id','nome','sede','ruolo','turno','turno_da_solo','frequenza','stato']];workers.forEach(w=>rows.push([w.id,w.name,w.location,w.role,w.schedule,w.singleShift,w.worksAloneDay,w.status]));const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');downloadTextFile('turni_operai_'+turniTodayISO()+'.csv',csv,'text/csv');}


/* =====================================================
   TURNI CALENDARIO v20.3
   Calendario manuale settimanale + conteggio ore.
   Modulo isolato: non tocca POS, KDC, App Cameriere.
===================================================== */
const MARINA_SHIFT_CAL_KEY='marina_shift_calendar_v203';
let marinaTurniWeekOffset=Number(localStorage.getItem('marina_turni_week_offset_v203')||'0')||0;
function turniPad(n){return String(n).padStart(2,'0')}
function turniISODate(d){return d.getFullYear()+'-'+turniPad(d.getMonth()+1)+'-'+turniPad(d.getDate())}
function turniDateFromISO(s){const a=String(s||'').split('-').map(Number);return new Date(a[0]||2026,(a[1]||1)-1,a[2]||1)}
function turniMonday(offset){const d=new Date();d.setHours(0,0,0,0);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day+(offset*7));return d}
function turniWeekDates(offset=marinaTurniWeekOffset){const m=turniMonday(offset);return Array.from({length:7},(_,i)=>{const x=new Date(m);x.setDate(m.getDate()+i);return x})}
function turniLoadCalendar(){let a=turniSafeJSON(localStorage.getItem(MARINA_SHIFT_CAL_KEY)||'[]',[]);return Array.isArray(a)?a:[]}
function turniSaveCalendar(a){localStorage.setItem(MARINA_SHIFT_CAL_KEY,JSON.stringify(a||[]))}
function turniMinutes(t){const m=String(t||'').match(/(\d{1,2})[:.](\d{2})/);if(!m)return 0;return Math.max(0,Math.min(24*60,Number(m[1])*60+Number(m[2])))}
function turniShiftHours(sh){let a=turniMinutes(sh.start),b=turniMinutes(sh.end);if(!a&&!b)return 0;if(b<a)b+=24*60;return Math.max(0,(b-a)/60)}
function turniHoursFmt(n){return (Math.round((Number(n)||0)*10)/10).toFixed(1).replace('.',',')+'h'}
function turniFindWorker(id){return turniLoadWorkers().find(w=>String(w.id)===String(id))}
function turniWeekRangeText(){const ds=turniWeekDates();return turniISODate(ds[0])+' → '+turniISODate(ds[6])}
function turniSetWeek(delta){marinaTurniWeekOffset+=delta;localStorage.setItem('marina_turni_week_offset_v203',String(marinaTurniWeekOffset));renderTurniBericht()}
function turniWeekToday(){marinaTurniWeekOffset=0;localStorage.setItem('marina_turni_week_offset_v203','0');renderTurniBericht()}
function turniEscape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function turniDefaultCalendarSeed(){
  const cal=turniLoadCalendar();
  if(cal.length)return;
  const workers=turniLoadWorkers();const ds=turniWeekDates(0).map(turniISODate);
  const seed=[];
  if(workers[0]) seed.push({id:'TC-'+Date.now()+'-1',date:ds[0],workerId:workers[0].id,workerName:workers[0].name,location:workers[0].location,role:workers[0].role,start:'11:00',end:'21:00',status:'coperto',notes:''});
  if(workers[1]) seed.push({id:'TC-'+Date.now()+'-2',date:ds[0],workerId:workers[1].id,workerName:workers[1].name,location:workers[1].location,role:workers[1].role,start:'08:00',end:'18:00',status:'coperto',notes:''});
  seed.push({id:'TC-'+Date.now()+'-3',date:ds[5],workerId:null,workerName:'SCOPERTO',location:'Marina',role:'Operaio',start:'18:00',end:'22:00',status:'scoperto',notes:'Turno da coprire'});
  turniSaveCalendar(seed);
}
function turniPromptShift(workerId,date){
  const w=turniFindWorker(workerId); if(!w)return;
  const start=prompt('Inizio turno per '+w.name+' ('+date+')','10:00'); if(start===null)return;
  const end=prompt('Fine turno per '+w.name+' ('+date+')','18:00'); if(end===null)return;
  const loc=prompt('Sede / reparto',w.location||'Marina'); if(loc===null)return;
  const note=prompt('Note turno (opzionale)','')||'';
  const cal=turniLoadCalendar();
  cal.push({id:'TC-'+Date.now()+'-'+Math.floor(Math.random()*9999),date,workerId:w.id,workerName:w.name,location:loc||w.location,role:w.role,start,end,status:'coperto',notes:note});
  turniSaveCalendar(cal);turniLog(w,'TURNO CALENDARIO '+date+' '+start+'-'+end);renderTurniBericht();
}
function turniAddManualShift(){
  const workers=turniLoadWorkers();
  const msg=workers.map(w=>w.id+' = '+w.name+' ('+w.location+')').join('\n');
  const id=prompt('Scegli operaio:\n'+msg,workers[0]?.id||'1'); if(id===null)return;
  const date=prompt('Data turno YYYY-MM-DD',turniTodayISO()); if(!date)return;
  turniPromptShift(id,date);
}
function turniAddUncoveredShift(){
  const date=prompt('Data turno scoperto YYYY-MM-DD',turniTodayISO()); if(!date)return;
  const loc=prompt('Sede / reparto','Marina'); if(loc===null)return;
  const start=prompt('Inizio turno','18:00'); if(start===null)return;
  const end=prompt('Fine turno','22:00'); if(end===null)return;
  const role=prompt('Ruolo richiesto','Operaio')||'Operaio';
  const cal=turniLoadCalendar();
  cal.push({id:'TC-'+Date.now()+'-'+Math.floor(Math.random()*9999),date,workerId:null,workerName:'SCOPERTO',location:loc||'Marina',role,start,end,status:'scoperto',notes:'Turno da coprire'});
  turniSaveCalendar(cal);renderTurniBericht();
}
function turniAssignShift(shiftId){
  const workers=turniLoadWorkers();const msg=workers.map(w=>w.id+' = '+w.name+' ('+w.location+')').join('\n');
  const id=prompt('Assegna turno a:\n'+msg,workers[0]?.id||'1'); if(id===null)return;
  const w=turniFindWorker(id); if(!w)return alert('Operaio non trovato');
  const cal=turniLoadCalendar();const sh=cal.find(x=>x.id===shiftId);if(!sh)return;
  sh.workerId=w.id;sh.workerName=w.name;sh.role=w.role;sh.status='coperto'; if(!sh.location)sh.location=w.location;
  turniSaveCalendar(cal);turniLog(w,'ASSEGNATO TURNO '+sh.date+' '+sh.start+'-'+sh.end);renderTurniBericht();
}
function turniDeleteShift(shiftId,ev){if(ev)ev.stopPropagation(); if(!confirm('Eliminare questo turno?'))return; const cal=turniLoadCalendar().filter(x=>x.id!==shiftId);turniSaveCalendar(cal);renderTurniBericht()}
function turniRenderShift(sh){
  const cls=sh.status||'coperto'; const h=turniHoursFmt(turniShiftHours(sh));
  const label=(sh.workerId?turniEscape(sh.start+'-'+sh.end):turniEscape('SCOPERTO '+sh.start+'-'+sh.end));
  const onclick=sh.workerId?'':' onclick="turniAssignShift(\''+sh.id+'\')"';
  return '<div class="turniShiftPill '+cls+'"'+onclick+'><span class="x" onclick="turniDeleteShift(\''+sh.id+'\',event)">×</span><div>'+label+'</div><small>'+turniEscape(sh.location||'')+' · '+h+'</small></div>';
}
function turniWorkerWeekHours(workerId,dates){const set=new Set(dates.map(turniISODate));return turniLoadCalendar().filter(s=>String(s.workerId)===String(workerId)&&set.has(s.date)).reduce((a,s)=>a+turniShiftHours(s),0)}
function turniWorkerMonthHours(workerId){const now=new Date();const ym=now.getFullYear()+'-'+turniPad(now.getMonth()+1);return turniLoadCalendar().filter(s=>String(s.workerId)===String(workerId)&&String(s.date).startsWith(ym)).reduce((a,s)=>a+turniShiftHours(s),0)}
function turniRenderCalendar(workers,dates){
  const today=turniTodayISO(); const cal=turniLoadCalendar();
  let html='<div class="turniCalendarToolbar"><div><div class="turniWeekTitle">Calendario turni · '+turniWeekRangeText()+'</div><div class="turniSub">Click su una cella per inserire manualmente un turno. Rosso = turno da coprire.</div></div><div class="turniMiniActions"><button class="turniBtn ghost" onclick="turniSetWeek(-1)">← Settimana</button><button class="turniBtn ghost" onclick="turniWeekToday()">Oggi</button><button class="turniBtn ghost" onclick="turniSetWeek(1)">Settimana →</button><button class="turniBtn" onclick="turniAddManualShift()">+ Turno</button><button class="turniBtn danger" onclick="turniAddUncoveredShift()">+ Da coprire</button></div></div>';
  html+='<div class="turniCalendarGrid"><div class="turniCalHead">Operaio</div>';
  const dayNames=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
  dates.forEach((d,i)=>{const iso=turniISODate(d);html+='<div class="turniCalHead '+(iso===today?'today':'')+'">'+dayNames[i]+'<br>'+turniPad(d.getDate())+'/'+turniPad(d.getMonth()+1)+'</div>'});
  workers.forEach(w=>{html+='<div class="turniCalWorker">'+turniEscape(w.name)+'<small>'+turniEscape(w.location)+' · '+turniEscape(w.role)+'</small><small>Settimana '+turniHoursFmt(turniWorkerWeekHours(w.id,dates))+'</small></div>';dates.forEach(d=>{const iso=turniISODate(d);const shifts=cal.filter(s=>String(s.workerId)===String(w.id)&&s.date===iso);html+='<div class="turniCalCell" onclick="turniPromptShift('+w.id+',\''+iso+'\')">'+(shifts.map(turniRenderShift).join('')||'<small style="color:#64748b;font-weight:800">+</small>')+'</div>'})});
  const unassigned=cal.filter(s=>!s.workerId && dates.map(turniISODate).includes(s.date));
  if(unassigned.length){html+='<div class="turniCalWorker">DA COPRIRE<small>turni senza operaio</small></div>';dates.forEach(d=>{const iso=turniISODate(d);const shifts=unassigned.filter(s=>s.date===iso);html+='<div class="turniCalCell">'+(shifts.map(turniRenderShift).join('')||'')+'</div>'})}
  html+='</div>';return html;
}
function turniRenderSidePanel(workers,dates){
  const cal=turniLoadCalendar(); const dateSet=new Set(dates.map(turniISODate));
  const week=cal.filter(s=>dateSet.has(s.date)); const uncovered=week.filter(s=>!s.workerId||s.status==='scoperto');
  const covered=week.filter(s=>s.workerId&&s.status!=='scoperto'); const hours=covered.reduce((a,s)=>a+turniShiftHours(s),0);
  let html='<div class="turniPanelTitle">Copertura settimana</div><div class="turniCoverageBox"><div class="turniCoverageCard"><span>Turni</span><b>'+week.length+'</b></div><div class="turniCoverageCard"><span>Coperti</span><b style="color:#39ff14">'+covered.length+'</b></div><div class="turniCoverageCard"><span>Scoperti</span><b style="color:#ff8a8a">'+uncovered.length+'</b></div></div>';
  html+='<div class="turniPanelTitle">Ore settimana / mese</div>';
  workers.forEach(w=>{const wh=turniWorkerWeekHours(w.id,dates), mh=turniWorkerMonthHours(w.id); const cl=wh>45?'bad':(wh>=35?'ok':'warn'); html+='<div class="turniHoursRow"><b>'+turniEscape(w.name)+'</b><span class="'+cl+'">'+turniHoursFmt(wh)+'</span><span>'+turniHoursFmt(mh)+'</span></div>'});
  if(uncovered.length){html+='<div class="turniPanelTitle" style="margin-top:10px">Turni da coprire</div>';uncovered.forEach(s=>{html+='<div class="turniUncoveredLine"><b>'+turniEscape(s.date)+' '+turniEscape(s.start)+'-'+turniEscape(s.end)+'</b><br>'+turniEscape(s.location||'')+' · '+turniEscape(s.role||'')+'<button class="turniBtn sm" onclick="turniAssignShift(\''+s.id+'\')">Assegna operaio</button></div>'})}
  return html;
}
function renderTurniBericht(){
  turniDefaultCalendarSeed();
  const workers=turniLoadWorkers();const journal=turniLoadJournal();const dates=turniWeekDates();const cal=turniLoadCalendar();const dateSet=new Set(dates.map(turniISODate));
  const week=cal.filter(s=>dateSet.has(s.date));const uncovered=week.filter(s=>!s.workerId||s.status==='scoperto');const byStatus=(s)=>workers.filter(w=>w.status===s).length;const el=(id)=>document.getElementById(id);
  const box=document.querySelector('.turniBox'); if(box)box.classList.add('turniCalendarBox');
  if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
  if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
  if(el('turniStatPlan'))el('turniStatPlan').textContent=week.length;
  if(el('turniStatSolo'))el('turniStatSolo').textContent=uncovered.length;
  const list=el('turniList'); if(list){list.classList.add('turniCalendarMode'); list.innerHTML=turniRenderCalendar(workers,dates)}
  const panels=document.querySelectorAll('.turniSide .turniPanel');
  if(panels[0]){panels[0].innerHTML='<div class="turniPanelTitle">Azioni calendario</div><div style="display:grid;gap:8px"><button class="turniBtn" onclick="turniAddManualShift()">Inserisci turno manuale</button><button class="turniBtn danger" onclick="turniAddUncoveredShift()">Inserisci turno da coprire</button><button class="turniBtn alt" onclick="exportTurniCSV()">Esporta CSV calendario</button><button class="turniBtn ghost" onclick="resetTurniLIVE()">Ripristina live</button></div>'}
  if(panels[1]){panels[1].innerHTML=turniRenderSidePanel(workers,dates)+'<div class="turniPanelTitle" style="margin-top:12px">Ultimi movimenti</div><div id="turniJournal">'+(journal.slice(0,8).map(m=>'<div class="turniJournalLine"><span>'+m.time+'</span><b>'+turniEscape(m.workerName)+'</b><span>'+turniEscape(m.action)+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')+'</div>'}
}
function resetTurniLIVE(){turniSaveWorkers(turniDefaultWorkers());turniSaveJournal([]);localStorage.removeItem(MARINA_SHIFT_CAL_KEY);turniDefaultCalendarSeed();renderTurniBericht();}
function buildTurniReportText(){const workers=turniLoadWorkers();const dates=turniWeekDates();const cal=turniLoadCalendar();const dateSet=new Set(dates.map(turniISODate));const week=cal.filter(s=>dateSet.has(s.date));let out='MARINA POS - CALENDARIO TURNI\n';out+='Settimana: '+turniWeekRangeText()+'   Stampa: '+turniTodayISO()+' '+turniNowTime()+'\n';out+='--------------------------------\n\n';out+='RIEPILOGO SETTIMANA\n';out+='Operai: '+workers.length+'\n';out+='Turni pianificati: '+week.length+'\n';out+='Turni da coprire: '+week.filter(s=>!s.workerId||s.status==='scoperto').length+'\n\n';out+='ORE PER OPERAIO\n';workers.forEach(w=>{out+='- '+w.name+' | settimana '+turniHoursFmt(turniWorkerWeekHours(w.id,dates))+' | mese '+turniHoursFmt(turniWorkerMonthHours(w.id))+'\n'});out+='\nDETTAGLIO TURNI\n';week.sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).forEach(s=>{out+=s.date+'  '+s.start+'-'+s.end+'  '+(s.workerName||'SCOPERTO')+'  '+(s.location||'')+'  '+turniHoursFmt(turniShiftHours(s))+'\n'});out+='\n--------------------------------\n';out+='Bericht Calendario Turni\n';return out;}
function exportTurniCSV(){const workers=turniLoadWorkers();const cal=turniLoadCalendar();const rows=[['id','data','nome','sede','ruolo','inizio','fine','ore','stato','note']];cal.forEach(s=>rows.push([s.id,s.date,s.workerName||'SCOPERTO',s.location||'',s.role||'',s.start||'',s.end||'',String(turniShiftHours(s)).replace('.',','),s.status||'',s.notes||'']));const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');downloadTextFile('calendario_turni_'+turniTodayISO()+'.csv',csv,'text/csv');}


/* =====================================================
   v20.6 - CALENDARIO TURNI MENSILE REALE
   Override sicuro: rende il calendario visibile subito in Bericht > Turni Operai.
===================================================== */
const MARINA_TURNI_MONTH_OFFSET_KEY='marina_turni_month_offset_v206';
let marinaTurniMonthOffset=Number(localStorage.getItem(MARINA_TURNI_MONTH_OFFSET_KEY)||'0')||0;
function turniMonthBase(offset=marinaTurniMonthOffset){const d=new Date();return new Date(d.getFullYear(),d.getMonth()+offset,1)}
function turniMonthLabel(){const d=turniMonthBase();return d.toLocaleDateString('it-IT',{month:'long',year:'numeric'}).toUpperCase()}
function turniMonthYM(){const d=turniMonthBase();return d.getFullYear()+'-'+turniPad(d.getMonth()+1)}
function turniMonthGridDates(){const first=turniMonthBase();const start=new Date(first);const day=(first.getDay()+6)%7;start.setDate(first.getDate()-day);return Array.from({length:42},(_,i)=>{const x=new Date(start);x.setDate(start.getDate()+i);return x})}
function turniSetMonth(delta){marinaTurniMonthOffset+=delta;localStorage.setItem(MARINA_TURNI_MONTH_OFFSET_KEY,String(marinaTurniMonthOffset));renderTurniBericht()}
function turniMonthToday(){marinaTurniMonthOffset=0;localStorage.setItem(MARINA_TURNI_MONTH_OFFSET_KEY,'0');renderTurniBericht()}
function turniMonthHoursForDate(date){return turniLoadCalendar().filter(s=>s.date===date && s.workerId && !['riposo','libero','malattia','permesso','scoperto'].includes(String(s.status||''))).reduce((a,s)=>a+turniShiftHours(s),0)}
function turniWorkerMonthHoursByYM(workerId,ym){return turniLoadCalendar().filter(s=>String(s.workerId)===String(workerId)&&String(s.date).startsWith(ym)&&!['riposo','libero','malattia','permesso','scoperto'].includes(String(s.status||''))).reduce((a,s)=>a+turniShiftHours(s),0)}
function turniAddShiftForDate(date){
  const workers=turniLoadWorkers();
  const msg='0 = TURNO DA COPRIRE\n'+workers.map(w=>w.id+' = '+w.name+' ('+w.location+')').join('\n');
  const id=prompt('Data '+date+'\nScegli operaio o 0 per turno da coprire:\n'+msg,workers[0]?.id||'1'); if(id===null)return;
  const status=prompt('Tipo turno: coperto / scoperto / libero / riposo / malattia / permesso','coperto')||'coperto';
  let start='',end='';
  if(!['libero','riposo','malattia','permesso'].includes(status)){start=prompt('Inizio turno','10:00'); if(start===null)return; end=prompt('Fine turno','18:00'); if(end===null)return;}
  const loc=prompt('Sede / reparto','Marina')||'Marina';
  const notes=prompt('Note turno','')||'';
  const cal=turniLoadCalendar();
  if(String(id)==='0' || status==='scoperto'){
    cal.push({id:'TC-'+Date.now()+'-'+Math.floor(Math.random()*9999),date,workerId:null,workerName:'SCOPERTO',location:loc,role:'Operaio',start:start||'00:00',end:end||'00:00',status:'scoperto',notes:notes||'Turno da coprire'});
  }else{
    const w=turniFindWorker(id); if(!w)return alert('Operaio non trovato');
    cal.push({id:'TC-'+Date.now()+'-'+Math.floor(Math.random()*9999),date,workerId:w.id,workerName:w.name,location:loc||w.location,role:w.role,start:start||'',end:end||'',status,notes});
    turniLog(w,'CALENDARIO '+date+' '+status.toUpperCase());
  }
  turniSaveCalendar(cal);renderTurniBericht();
}
function turniDeleteMonthShift(id,ev){if(ev)ev.stopPropagation(); if(!confirm('Eliminare turno dal calendario?'))return;turniSaveCalendar(turniLoadCalendar().filter(s=>s.id!==id));renderTurniBericht()}
function turniRenderMonthShift(s){
  const st=String(s.status||'coperto');
  const time=(s.start&&s.end&&!['riposo','libero','malattia','permesso'].includes(st))?(s.start+'-'+s.end):st.toUpperCase();
  const name=s.workerName||'SCOPERTO';
  const h=turniShiftHours(s)?(' · '+turniHoursFmt(turniShiftHours(s))):'';
  const click=!s.workerId?' onclick="turniAssignShift(\''+s.id+'\')"':'';
  return '<div class="turniMonthShift '+st+'"'+click+'><span class="del" onclick="turniDeleteMonthShift(\''+s.id+'\',event)">×</span><div>'+turniEscape(name)+'</div><small>'+turniEscape(time)+' '+turniEscape(s.location||'')+h+'</small></div>';
}
function turniRenderMonthlyCalendar(){
  const dates=turniMonthGridDates();const today=turniTodayISO();const ym=turniMonthYM();const cal=turniLoadCalendar();const month=turniMonthBase().getMonth();const dayNames=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
  let html='<div class="turniMonthToolbar"><div><div class="turniMonthTitle">Calendario turni · '+turniMonthLabel()+'</div><div class="turniMonthSub">Click sul giorno per aggiungere manualmente turno, libero, riposo, malattia, permesso o turno da coprire.</div><div class="turniMonthLegend"><span><i class="turniLegendDot" style="background:#22c55e"></i>Coperto</span><span><i class="turniLegendDot" style="background:#ef4444"></i>Da coprire / malattia</span><span><i class="turniLegendDot" style="background:#94a3b8"></i>Libero / riposo</span><span><i class="turniLegendDot" style="background:#facc15"></i>Permesso</span></div></div><div class="turniMonthActions"><button class="turniBtn ghost" onclick="turniSetMonth(-1)">← Mese</button><button class="turniBtn ghost" onclick="turniMonthToday()">Oggi</button><button class="turniBtn ghost" onclick="turniSetMonth(1)">Mese →</button><button class="turniBtn" onclick="turniAddShiftForDate(turniTodayISO())">+ Turno oggi</button><button class="turniBtn danger" onclick="turniAddUncoveredShift()">+ Da coprire</button></div></div>';
  html+='<div class="turniMonthGrid">'+dayNames.map(d=>'<div class="turniMonthHead">'+d+'</div>').join('');
  dates.forEach(d=>{const iso=turniISODate(d);const shifts=cal.filter(s=>s.date===iso);const out=d.getMonth()!==month;const hours=turniMonthHoursForDate(iso);html+='<div class="turniMonthDay '+(out?'out ':'')+(iso===today?'today':'')+'" onclick="turniAddShiftForDate(\''+iso+'\')"><div class="turniDayNum"><span>'+turniPad(d.getDate())+'</span><span class="turniDayHours">'+(hours?turniHoursFmt(hours):'')+'</span></div><div class="turniDayShifts">'+(shifts.map(turniRenderMonthShift).join('')||'<small style="color:#64748b;font-weight:900">+ aggiungi</small>')+'</div></div>'});
  html+='</div>';return html;
}
function turniRenderMonthlySide(){
  const workers=turniLoadWorkers();const cal=turniLoadCalendar();const ym=turniMonthYM();const monthShifts=cal.filter(s=>String(s.date).startsWith(ym));const covered=monthShifts.filter(s=>s.workerId && !['scoperto'].includes(String(s.status||'')));const uncovered=monthShifts.filter(s=>!s.workerId||s.status==='scoperto');const totalHours=covered.reduce((a,s)=>a+turniShiftHours(s),0);
  let html='<div class="turniPanelTitle">Riepilogo mese</div><div class="turniCoverageBig"><div class="turniCoverageCard"><span>Turni</span><b>'+monthShifts.length+'</b></div><div class="turniCoverageCard"><span>Ore</span><b style="color:#7dd3fc">'+turniHoursFmt(totalHours)+'</b></div><div class="turniCoverageCard"><span>Coperti</span><b style="color:#39ff14">'+covered.length+'</b></div><div class="turniCoverageCard"><span>Scoperti</span><b style="color:#ff8a8a">'+uncovered.length+'</b></div></div>';
  html+='<div class="turniPanelTitle">Ore operai mese</div>';
  workers.forEach(w=>{const mh=turniWorkerMonthHoursByYM(w.id,ym);const contract=Number(w.contractMonth||w.contractHours||160)||160;let cl=mh>=contract?'ok':(mh>=contract*.75?'warn':'bad');html+='<div class="turniHoursRow"><b>'+turniEscape(w.name)+'</b><span class="'+cl+'">'+turniHoursFmt(mh)+'</span><span>'+turniHoursFmt(contract)+'</span></div>'});
  if(uncovered.length){html+='<div class="turniPanelTitle" style="margin-top:10px">Turni da coprire</div>';uncovered.slice(0,12).forEach(s=>{html+='<div class="turniUncoveredLine"><b>'+turniEscape(s.date)+' '+turniEscape(s.start||'')+'-'+turniEscape(s.end||'')+'</b><br>'+turniEscape(s.location||'')+' · '+turniEscape(s.role||'')+'<button class="turniBtn sm" onclick="turniAssignShift(\''+s.id+'\')">Assegna operaio</button></div>'})}
  return html;
}
function renderTurniBericht(){
  turniDefaultCalendarSeed();
  const workers=turniLoadWorkers();const journal=turniLoadJournal();const ym=turniMonthYM();const cal=turniLoadCalendar();const month=cal.filter(s=>String(s.date).startsWith(ym));const uncovered=month.filter(s=>!s.workerId||s.status==='scoperto');const byStatus=(s)=>workers.filter(w=>w.status===s).length;const el=(id)=>document.getElementById(id);
  const box=document.querySelector('.turniBox'); if(box)box.classList.add('turniCalendarBox');
  const sub=document.querySelector('.turniSub'); if(sub)sub.textContent='Calendario mensile turni · inserimento manuale settimanale/mensile · ore automatiche';
  if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
  if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
  if(el('turniStatPlan'))el('turniStatPlan').textContent=month.length;
  if(el('turniStatSolo'))el('turniStatSolo').textContent=uncovered.length;
  const list=el('turniList'); if(list){list.classList.add('turniCalendarMode'); list.innerHTML=turniRenderMonthlyCalendar();}
  const panels=document.querySelectorAll('.turniSide .turniPanel');
  if(panels[0]){panels[0].innerHTML='<div class="turniPanelTitle">Azioni calendario</div><div style="display:grid;gap:8px"><button class="turniBtn" onclick="turniAddShiftForDate(turniTodayISO())">Inserisci turno oggi</button><button class="turniBtn" onclick="turniAddManualShift()">Inserisci turno con data</button><button class="turniBtn danger" onclick="turniAddUncoveredShift()">Inserisci turno da coprire</button><button class="turniBtn alt" onclick="exportTurniCSV()">Esporta CSV calendario</button><button class="turniBtn ghost" onclick="resetTurniLIVE()">Ripristina live</button></div>'}
  if(panels[1]){panels[1].innerHTML=turniRenderMonthlySide()+'<div class="turniPanelTitle" style="margin-top:12px">Ultimi movimenti</div><div id="turniJournal">'+(journal.slice(0,8).map(m=>'<div class="turniJournalLine"><span>'+m.time+'</span><b>'+turniEscape(m.workerName)+'</b><span>'+turniEscape(m.action)+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')+'</div>'}
}
function buildTurniReportText(){const workers=turniLoadWorkers();const ym=turniMonthYM();const cal=turniLoadCalendar();const month=cal.filter(s=>String(s.date).startsWith(ym));let out='MARINA POS - CALENDARIO TURNI MENSILE\n';out+='Mese: '+turniMonthLabel()+'   Stampa: '+turniTodayISO()+' '+turniNowTime()+'\n';out+='--------------------------------\n\n';out+='RIEPILOGO MESE\n';out+='Operai: '+workers.length+'\n';out+='Turni pianificati: '+month.length+'\n';out+='Turni da coprire: '+month.filter(s=>!s.workerId||s.status==='scoperto').length+'\n\n';out+='ORE PER OPERAIO\n';workers.forEach(w=>{out+='- '+w.name+' | mese '+turniHoursFmt(turniWorkerMonthHoursByYM(w.id,ym))+'\n'});out+='\nDETTAGLIO TURNI\n';month.sort((a,b)=>(a.date+(a.start||'')).localeCompare(b.date+(b.start||''))).forEach(s=>{out+=s.date+'  '+(s.start||'')+'-'+(s.end||'')+'  '+(s.workerName||'SCOPERTO')+'  '+(s.location||'')+'  '+(s.status||'')+'  '+turniHoursFmt(turniShiftHours(s))+'\n'});return out;}

function openBerichtOriginal(){
  document.getElementById('berichtOriginalOverlay').classList.add('show');
  document.getElementById('berichtBottomTotal').textContent=document.getElementById('totalBox').textContent || '0,00';
}
function closeBerichtOriginal(){
  document.getElementById('berichtOriginalOverlay').classList.remove('show');
}

function clsMap(c){return c?' '+c:''}
function normalizeLabel(t){return String(t).replace(/\n/g,' ').trim()}
function updateClock(){const d=new Date();const t=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');const tb=document.getElementById('timeBox');if(tb&&!tb.classList.contains('deliverySendBtn'))tb.textContent=t;const bo=document.getElementById('berichtOriginalTime');if(bo)bo.textContent=t}

function marinaMenuImageUrl(url){return String(url||'').replace(/"/g,'%22').replace(/\)/g,'%29')}
function marinaApplyMenuImage(el,img){if(!el||!img)return;el.classList.add('has-menu-image');var isItem=el.classList&&el.classList.contains('item');var bg=isItem?'url("'+marinaMenuImageUrl(img)+'")':'linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,.62)), url("'+marinaMenuImageUrl(img)+'")';el.style.setProperty('background-image',bg,'important');el.style.setProperty('background-size','cover','important');el.style.setProperty('background-position','center','important');el.style.setProperty('background-repeat','no-repeat','important');el.style.setProperty('filter','none','important');el.style.setProperty('opacity','1','important')}
const ZLINA_CAT_IMAGES={"GETRAENKE": "assets/menu_clear/categories/getraenke.png", "KUCHEN": "assets/menu_clear/categories/kuchen.png", "ALKOHOL": "assets/menu_clear/categories/alkohol.png", "SPEISEN": "assets/menu_clear/categories/speisen.png", "SNACKS": "assets/menu_clear/categories/snacks.png", "BACKKARTOFFEL": "assets/menu_clear/categories/backkartoffel.png", "FISCHBROETCHEN": "assets/menu_clear/categories/fischbroetchen.png", "BURGER": "assets/menu_clear/categories/burger.png", "COMBO": "assets/menu_clear/categories/combo.png", "BACKWAREN": "assets/menu_clear/categories/backwaren.png", "EIS": "assets/menu_clear/categories/eis.png"};
const ZLINA_PROD_IMAGES={"GETRAENKE|Pepsi": "assets/menu_clear/getraenke/pepsi.png", "GETRAENKE|Pepsi Zero": "assets/menu_clear/getraenke/pepsi-zero.png", "GETRAENKE|Mirinda": "assets/menu_clear/getraenke/mirinda.png", "GETRAENKE|7Up": "assets/menu_clear/getraenke/7up.png", "GETRAENKE|Apfelschorle": "assets/menu_clear/getraenke/apfelschorle.png", "GETRAENKE|Bionade": "assets/menu_clear/getraenke/bionade.png", "GETRAENKE|Eistee Pfirsich": "assets/menu_clear/getraenke/eistee-pfirsich.png", "GETRAENKE|Eistee Zitrone": "assets/menu_clear/getraenke/eistee-zitrone.png", "GETRAENKE|Wasser Still": "assets/menu_clear/getraenke/wasser-still.png", "GETRAENKE|Wasser Sprudel": "assets/menu_clear/getraenke/wasser-sprudel.png", "KUCHEN|Käsekuchen": "assets/menu_clear/kuchen/kaesekuchen.png", "KUCHEN|Mandarinenkuchen": "assets/menu_clear/kuchen/mandarinenkuchen.png", "KUCHEN|Apfelkuchen": "assets/menu_clear/kuchen/apfelkuchen.png", "KUCHEN|Schokokuchen": "assets/menu_clear/kuchen/schokokuchen.png", "KUCHEN|Muffin Schoko": "assets/menu_clear/kuchen/muffin-schoko.png", "KUCHEN|Muffin Vanille": "assets/menu_clear/kuchen/muffin-vanille.png", "KUCHEN|Donut Schoko": "assets/menu_clear/kuchen/donut-schoko.png", "KUCHEN|Donut Zucker": "assets/menu_clear/kuchen/donut-zucker.png", "ALKOHOL|Jever 0,33": "assets/menu_clear/alkohol/jever-0-33.png", "ALKOHOL|Jever 0,50": "assets/menu_clear/alkohol/jever-0-50.png", "ALKOHOL|Jever Alkoholfrei": "assets/menu_clear/alkohol/jever-alkoholfrei.png", "ALKOHOL|Radeberger": "assets/menu_clear/alkohol/radeberger.png", "ALKOHOL|Krombacher": "assets/menu_clear/alkohol/krombacher.png", "ALKOHOL|Krombacher Radler": "assets/menu_clear/alkohol/krombacher-radler.png", "ALKOHOL|Büble": "assets/menu_clear/alkohol/bueble.png", "ALKOHOL|Weizen": "assets/menu_clear/alkohol/weizen.png", "ALKOHOL|Weißwein": "assets/menu_clear/alkohol/weisswein.png", "ALKOHOL|Rotwein": "assets/menu_clear/alkohol/rotwein.png", "ALKOHOL|Hugo": "assets/menu_clear/alkohol/hugo.png", "ALKOHOL|Aperol Spritz": "assets/menu_clear/alkohol/aperol-spritz.png", "ALKOHOL|Prosecco": "assets/menu_clear/alkohol/prosecco.png", "SPEISEN|Jäger Schnitzel mit Pommes": "assets/menu_clear/speisen/jaeger-schnitzel-mit-pommes.png", "SPEISEN|Ungarisches Schnitzel mit Pommes": "assets/menu_clear/speisen/ungarisches-schnitzel-mit-pommes.png", "SPEISEN|Hähnchenfilet paniert mit Pommes": "assets/menu_clear/speisen/haehnchenfilet-paniert-mit-pommes.png", "SPEISEN|Hähnchenkeule mit Kartoffeln": "assets/menu_clear/speisen/haehnchenkeule-mit-kartoffeln.png", "SPEISEN|2 Hähnchenspieße mit Pommes": "assets/menu_clear/speisen/2-haehnchenspiesse-mit-pommes.png", "SPEISEN|Frikadelle mit Pommes": "assets/menu_clear/speisen/frikadelle-mit-pommes.png", "SPEISEN|Backfisch mit Pommes": "assets/menu_clear/speisen/backfisch-mit-pommes.png", "SPEISEN|Backfisch mit Gemüse": "assets/menu_clear/speisen/backfisch-mit-gemuese.png", "SPEISEN|Matjes mit Kartoffeln": "assets/menu_clear/speisen/matjes-mit-kartoffeln.png", "SPEISEN|Backkartoffel mit Matjes": "assets/menu_clear/speisen/backkartoffel-mit-matjes.png", "SPEISEN|Backkartoffel mit Stremellachs": "assets/menu_clear/speisen/backkartoffel-mit-stremellachs.png", "SPEISEN|Backkartoffel mit mariniertem Lachs": "assets/menu_clear/speisen/backkartoffel-mit-mariniertem-lachs.png", "SPEISEN|Fischfrikadelle mit Kartoffelsalat": "assets/menu_clear/speisen/fischfrikadelle-mit-kartoffelsalat.png", "SPEISEN|Fischfrikadelle mit Pommes": "assets/menu_clear/speisen/fischfrikadelle-mit-pommes.png", "SNACKS|Pommes Klein 100 g": "assets/menu_clear/snacks/pommes-klein-100-g.png", "SNACKS|Pommes Mittel 200 g": "assets/menu_clear/snacks/pommes-mittel-200-g.png", "SNACKS|Pommes Groß 300 g": "assets/menu_clear/snacks/pommes-gross-300-g.png", "SNACKS|Kringel Klein 200 g": "assets/menu_clear/snacks/kringel-klein-200-g.png", "SNACKS|Kringel Groß 300 g": "assets/menu_clear/snacks/kringel-gross-300-g.png", "SNACKS|Fisch Frikadelle": "assets/menu_clear/snacks/fisch-frikadelle.png", "SNACKS|Nuggets 4": "assets/menu_clear/snacks/nuggets-4.png", "SNACKS|Nuggets 6": "assets/menu_clear/snacks/nuggets-6.png", "SNACKS|Nuggets 8": "assets/menu_clear/snacks/nuggets-8.png", "SNACKS|Chicken Sticks 2": "assets/menu_clear/snacks/chicken-sticks-2.png", "SNACKS|Chicken Sticks 4": "assets/menu_clear/snacks/chicken-sticks-4.png", "SNACKS|Chicken Sticks 6": "assets/menu_clear/snacks/chicken-sticks-6.png", "SNACKS|Chicken Wings 6": "assets/menu_clear/snacks/chicken-wings-6.png", "SNACKS|Chicken Wings 12": "assets/menu_clear/snacks/chicken-wings-12.png", "SNACKS|Chicken Wings 18": "assets/menu_clear/snacks/chicken-wings-18.png", "SNACKS|Chicken Tender 2": "assets/menu_clear/snacks/chicken-tender-2.png", "SNACKS|Chicken Tender 4": "assets/menu_clear/snacks/chicken-tender-4.png", "SNACKS|Chicken Tender 8": "assets/menu_clear/snacks/chicken-tender-8.png", "SNACKS|Chicken Box XXL": "assets/menu_clear/snacks/chicken-box-xxl.png", "SNACKS|Frikadelle + Pommes": "assets/menu_clear/snacks/frikadelle-pommes.png", "SNACKS|Fisch Frikadelle + Pommes": "assets/menu_clear/snacks/fisch-frikadelle-pommes.png", "SNACKS|Nuggets + Pommes": "assets/menu_clear/snacks/nuggets-pommes.png", "BACKKARTOFFEL|Backkartoffel Classic": "assets/menu_clear/backkartoffel/backkartoffel-classic.png", "BACKKARTOFFEL|Backkartoffel Chicken": "assets/menu_clear/backkartoffel/backkartoffel-chicken.png", "BACKKARTOFFEL|Backkartoffel Shrimps": "assets/menu_clear/backkartoffel/backkartoffel-shrimps.png", "BACKKARTOFFEL|Backkartoffel Matjes": "assets/menu_clear/backkartoffel/backkartoffel-matjes.png", "BACKKARTOFFEL|Backkartoffel Stremellachs": "assets/menu_clear/backkartoffel/backkartoffel-stremellachs.png", "BACKKARTOFFEL|Backkartoffel Marinierter Lachs": "assets/menu_clear/backkartoffel/backkartoffel-marinierter-lachs.png", "FISCHBROETCHEN|Matjesbrötchen": "assets/menu_clear/fischbroetchen/matjesbroetchen.png", "FISCHBROETCHEN|Stremellachsbrötchen": "assets/menu_clear/fischbroetchen/stremellachsbroetchen.png", "FISCHBROETCHEN|Marinierter Lachsbrötchen": "assets/menu_clear/fischbroetchen/marinierter-lachsbroetchen.png", "FISCHBROETCHEN|Shrimpsbrötchen": "assets/menu_clear/fischbroetchen/shrimpsbroetchen.png", "FISCHBROETCHEN|Fischfrikadellenbrötchen": "assets/menu_clear/fischbroetchen/fischfrikadellenbroetchen.png", "BURGER|Frikadellenbrötchen": "assets/menu_clear/burger/frikadellenbroetchen.png", "BURGER|Hamburger": "assets/menu_clear/burger/hamburger.png", "BURGER|Cheeseburger": "assets/menu_clear/burger/cheeseburger.png", "BURGER|Star Burger": "assets/menu_clear/burger/star-burger.png", "BURGER|Chicken Burger": "assets/menu_clear/burger/chicken-burger.png", "BURGER|Double Star Burger": "assets/menu_clear/burger/double-star-burger.png", "COMBO|6 Wings Menü": "assets/menu_clear/combo/6-wings-menue.png", "COMBO|12 Wings Menü": "assets/menu_clear/combo/12-wings-menue.png", "COMBO|18 Wings Menü": "assets/menu_clear/combo/18-wings-menue.png", "COMBO|Chicken Burger Menü": "assets/menu_clear/combo/chicken-burger-menue.png", "COMBO|Star Burger Menü": "assets/menu_clear/combo/star-burger-menue.png", "COMBO|Double Star Burger Menü": "assets/menu_clear/combo/double-star-burger-menue.png", "COMBO|Matjes Menü": "assets/menu_clear/combo/matjes-menue.png", "COMBO|Backfisch Menü": "assets/menu_clear/combo/backfisch-menue.png", "COMBO|Schnitzel Menü": "assets/menu_clear/combo/schnitzel-menue.png", "COMBO|Kids Hamburger Menü": "assets/menu_clear/combo/kids-hamburger-menue.png", "COMBO|Kids Chicken Burger Menü": "assets/menu_clear/combo/kids-chicken-burger-menue.png", "COMBO|Kids Nuggets Menü": "assets/menu_clear/combo/kids-nuggets-menue.png", "BACKWAREN|Croissant": "assets/menu_clear/backwaren/croissant.png", "BACKWAREN|Brezel": "assets/menu_clear/backwaren/brezel.png", "BACKWAREN|Käsestange": "assets/menu_clear/backwaren/kaesestange.png", "BACKWAREN|Baguette": "assets/menu_clear/backwaren/baguette.png", "BACKWAREN|Brot": "assets/menu_clear/backwaren/brot.png", "EIS|Viennetta Kirsch": "assets/menu_clear/eis/viennetta-kirsch.png", "EIS|Viennetta Erdbeer": "assets/menu_clear/eis/viennetta-erdbeer.png", "EIS|Viennetta Waldfrucht": "assets/menu_clear/eis/viennetta-waldfrucht.png", "EIS|Viennetta Schoko": "assets/menu_clear/eis/viennetta-schoko.png", "EIS|Magnum Classic": "assets/menu_clear/eis/magnum-classic.png", "EIS|Magnum Mandel": "assets/menu_clear/eis/magnum-mandel.png", "EIS|Magnum White": "assets/menu_clear/eis/magnum-white.png", "EIS|Cornetto Nuss": "assets/menu_clear/eis/cornetto-nuss.png", "EIS|Cornetto Zitrone": "assets/menu_clear/eis/cornetto-zitrone.png", "EIS|Cornetto Erdbeer": "assets/menu_clear/eis/cornetto-erdbeer.png", "EIS|Cornetto King": "assets/menu_clear/eis/cornetto-king.png", "EIS|Nogger": "assets/menu_clear/eis/nogger.png", "EIS|Calippo Cola": "assets/menu_clear/eis/calippo-cola.png", "EIS|Calippo Limette": "assets/menu_clear/eis/calippo-limette.png", "EIS|Flutschfinger": "assets/menu_clear/eis/flutschfinger.png", "EIS|Push Up Haribo": "assets/menu_clear/eis/push-up-haribo.png"};
function marinaGetCategoryImage(cat){
  try{
    return ZLINA_CAT_IMAGES[String(cat||'')] || (window.marinaInventoryCategoryImage?window.marinaInventoryCategoryImage(cat):null) || null;
  }catch(e){return null}
}
function marinaGetProductImage(label,cat){
  try{
    const clean=String(label||'').replace(/\n/g,' ').trim();
    return ZLINA_PROD_IMAGES[String(cat||'')+'|'+clean] || (window.marinaInventoryProductImageForMenu?window.marinaInventoryProductImageForMenu(clean,cat):null) || null;
  }catch(e){return null}
}
function renderCats(){const p=document.getElementById('catPanel');p.innerHTML='';CATS.forEach(c=>{const d=document.createElement('div');d.className='btn '+c.cls+(c.id===current?' active':'');const img=(c.id==='ABHOL_CAT')?(window.MARINA_BERICHT_FIXED_IMAGE||''):marinaGetCategoryImage(c.id);if(c.id==='ABHOL_CAT'){d.innerHTML='Bericht';d.classList.add('berichtCat');marinaApplyMenuImage(d,img);d.onclick=()=>openBerichtOriginal()}else{d.innerHTML=c.label;marinaApplyMenuImage(d,img);d.onclick=()=>selectCategory(c.id)}p.appendChild(d)})}
let marinaProductSearchTerm='';
function marinaNormalizeSearchText(v){return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function marinaProductSearchInput(v){marinaProductSearchTerm=String(v||'');renderGrid()}
function marinaClearProductSearch(){marinaProductSearchTerm='';const i=document.getElementById('marinaProductSearch');if(i)i.value='';renderGrid()}
function marinaProductSearchKey(ev){if(ev&&ev.key==='Escape'){ev.preventDefault();marinaClearProductSearch();marinaToggleProductSearch(false);}}
function marinaToggleProductSearch(open){
  const bar=document.getElementById('marinaProductSearchBar');
  const kb=document.getElementById('marinaTouchKeyboard');
  if(open){
    if(bar)bar.classList.add('open');
    if(kb)kb.classList.add('open');
    setTimeout(()=>{const i=document.getElementById('marinaProductSearch');if(i)i.focus();},40);
  }else{
    if(bar)bar.classList.remove('open');
    if(kb)kb.classList.remove('open');
    const i=document.getElementById('marinaProductSearch');if(i)i.blur();
  }
}
function marinaTouchKey(k){const i=document.getElementById('marinaProductSearch');if(!i){return;}i.value=(i.value||'')+String(k||'');marinaProductSearchInput(i.value);}
function marinaTouchBack(){const i=document.getElementById('marinaProductSearch');if(!i){return;}i.value=(i.value||'').slice(0,-1);marinaProductSearchInput(i.value);} 
function marinaAllSearchableProducts(){const rows=[];Object.keys(LAYOUTS||{}).forEach(cat=>{(LAYOUTS[cat]||[]).forEach(spec=>{const text=spec&&spec[0]?String(spec[0]).replace(/\n/g,' ').trim():'';if(!text)return;if(window.marinaAdminIsMenuHidden&&window.marinaAdminIsMenuHidden(text,cat))return;const price=(PRICES[cat]&&PRICES[cat][text])||0;rows.push({text,cat,cls:(spec[1]||''),price});});});const seen=new Set();return rows.filter(r=>{const k=marinaNormalizeSearchText(r.cat+'|'+r.text);if(seen.has(k))return false;seen.add(k);return true;});}
function renderGrid(){
  const g=document.getElementById('itemGrid');
  if(!g)return;
  g.innerHTML='';
  const escHtml=(v)=>String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const cleanLabel=(v)=>String(v||'').replace(/\n/g,' ').replace(/\s+/g,' ').trim();
  const cardMarkup=(label,cat,price,sub)=>{
    const clean=cleanLabel(label);
    const priceHtml=Number(price)>0?'<span class="zl-card-price">'+euro(price)+' €</span>':'';
    const subHtml=sub?'<span class="zl-card-sub">'+escHtml(sub)+'</span>':'';
    return '<div class="zl-card-caption"><span class="zl-card-name">'+escHtml(clean)+'</span>'+subHtml+priceHtml+'</div>';
  };
  const term=marinaNormalizeSearchText(marinaProductSearchTerm);
  if(term){
    g.classList.add('marinaSearchResults');
    const matches=marinaAllSearchableProducts().filter(r=>marinaNormalizeSearchText(r.text+' '+r.cat).includes(term)).slice(0,18);
    if(!matches.length){
      const c=document.createElement('div');c.className='item searchEmpty zl-empty-slot';c.innerHTML='<span class="zl-empty-message">Nessun prodotto trovato</span>';g.appendChild(c);
      for(let i=1;i<18;i++){const e=document.createElement('div');e.className='item zl-empty-slot';g.appendChild(e)}
      return;
    }
    for(let i=0;i<18;i++){
      const r=matches[i];const c=document.createElement('div');
      if(!r){c.className='item zl-empty-slot';g.appendChild(c);continue;}
      c.className='item searchResult zl-product-card'+clsMap(r.cls);
      c.innerHTML=cardMarkup(r.text,r.cat,r.price,r.cat);
      marinaApplyMenuImage(c,marinaGetProductImage(r.text,r.cat));
      c.onclick=()=>{current=r.cat;renderCats();addToComanda(r.text);};
      g.appendChild(c);
    }
    return;
  }
  g.classList.remove('marinaSearchResults');
  const items=LAYOUTS[current]||[];
  for(let i=0;i<18;i++){
    const spec=items[i]||['',''];const text=spec[0]||'';const cls=spec[1]||'';const c=document.createElement('div');
    if(!text){c.className='item zl-empty-slot';g.appendChild(c);continue;}
    if(window.marinaAdminIsMenuHidden&&window.marinaAdminIsMenuHidden(text,current)){
      c.className='item hidden-pos-item zl-empty-slot';g.appendChild(c);continue;
    }
    const clean=cleanLabel(text);
    const price=(PRICES[current]&&((PRICES[current][text]!==undefined?PRICES[current][text]:PRICES[current][clean])))||0;
    c.className='item zl-product-card'+clsMap(cls);
    c.innerHTML=cardMarkup(text,current,price,'');
    marinaApplyMenuImage(c,marinaGetProductImage(text,current));
    c.onclick=()=>addToComanda(text);
    g.appendChild(c);
  }
}
function getQty(){const n=parseInt(qtyBuffer,10);return(!isNaN(n)&&n>0)?n:1}
function updateQtyDisplay(){
  const el=document.getElementById('qtyBuffer');
  if(el) el.textContent=qtyBuffer||'1';
}
function qtyKey(k){if(k==='00')qtyBuffer=qtyBuffer?qtyBuffer+'00':'100';else qtyBuffer+=k;qtyBuffer=qtyBuffer.replace(/^0+(?=\d)/,'');if(qtyBuffer.length>3)qtyBuffer=qtyBuffer.slice(0,3);updateQtyDisplay()}
function resetQty(){qtyBuffer='';updateQtyDisplay()}
function toggleWRMode(){wrMode=!wrMode;renderComanda()}
function toggleTogo(){togoMode=!togoMode;renderComanda()}

function getStornoNumericoQty(){
  const n = parseInt(String(qtyBuffer || '').replace(/\D/g,''), 10);
  return (!isNaN(n) && n > 0) ? n : 1;
}

function toggleHausMode(){hausMode=!hausMode;stornMode=false;selectedGroupIndex=-1;renderComanda()}
function toggleStornMode(){if(selectedGroupIndex!==-1){stornGroupedRowByIndex(selectedGroupIndex);return}stornMode=!stornMode;selectedGroupIndex=-1;renderComanda()}
function assignAbhol(){const n=parseInt(qtyBuffer,10);if(!isNaN(n)&&n>0){abholNumber=n;resetQty();renderComanda()}}
function addBasePizza(label,price){marinaResetScaricoVendita();const qty=getQty();const cat=(label==='Pizza mini'?'PIZZA_MINI':'PIZZA');for(let i=0;i<qty;i++)cart.push({label,name:label,category:cat,...marinaInventoryMetaForMenuItem(label,cat),price:hausMode?0:price,haus:hausMode,wr:wrMode,togo:togoMode});resetQty();renderComanda()}
function normalizePizzaPopupLabel(label){const map={'Fungi':'Champions','Paprica':'Paprika','Cipolla':'Cipolla','Pizza':'PIZZA'};return map[label]||label}
function normalizeSauceLabel(label){return label}
function openSpeisenAuswahl(productLabel){
  pendingSpeisenProduct=productLabel;
  pendingSpeisenSide=null;
  speisenPopupType='BEILAGE';
  speisenSelections=[];
  document.getElementById('pizzaHeadText').textContent=productLabel+': Beilage';
  const vbtn=document.querySelector('#pizzaHead .pizzaBtn');
  if(vbtn) vbtn.style.display='none';
  renderSpeisenAuswahlList();
  document.getElementById('pizzaOverlay').classList.add('show');
}
function renderSpeisenAuswahlList(){
  const list=document.getElementById('pizzaList');
  list.innerHTML='';
  const rows = speisenPopupType==='BEILAGE' ? SPEISEN_BEILAGE : SPEISEN_SALSE;
  rows.forEach((row,idx)=>{
    const count = speisenSelections.filter(x=>x===row[0]).length;
    const d=document.createElement('div');
    d.className='pizzaRow'+(count>0?' sel':'');
    d.innerHTML='<span>'+(idx+1)+'</span><span>'+row[0]+'</span><span style="text-align:right">'+row[1].toFixed(2).replace('.',',')+(count>0?'   '+count:'')+'</span>';
    d.onclick=()=>toggleSpeisenSelection(row[0]);
    list.appendChild(d);
  });
}
function toggleSpeisenSelection(label){
  if(speisenPopupType==='BEILAGE'){
    speisenSelections=[label];
    confirmSpeisenAuswahl();
    return;
  }else{
    speisenSelections=[label];
    confirmSpeisenAuswahl();
    return;
  }
}
function confirmSpeisenAuswahl(){
  if(!pendingSpeisenProduct){closePizzaAuswahl();return}
  if(speisenPopupType==='BEILAGE'){
    pendingSpeisenSide = speisenSelections[0] || null;
    speisenPopupType='SALSE';
    speisenSelections=[];
    document.getElementById('pizzaHeadText').textContent=pendingSpeisenProduct+': Salse';
    renderSpeisenAuswahlList();
    return;
  }
  if(pendingSpeisenSide){
    const sidePrice = 0; // 1 contorno incluso nel prezzo Speisen
    cart.push({label:pendingSpeisenSide,name:pendingSpeisenSide,category:'SPEISEN',...marinaInventoryMetaForMenuItem(pendingSpeisenSide,'SPEISEN'),price:hausMode?0:sidePrice,haus:hausMode,wr:wrMode,togo:togoMode});
  }
  for(const label of speisenSelections){
    let price=(PRICES['SPEISEN']&&PRICES['SPEISEN'][label]!=null)?PRICES['SPEISEN'][label]:0;
    cart.push({label,name:label,category:'SPEISEN',...marinaInventoryMetaForMenuItem(label,'SPEISEN'),price:hausMode?0:price,haus:hausMode,wr:wrMode,togo:togoMode});
  }
  speisenSelections=[];
  pendingSpeisenProduct=null;
  pendingSpeisenSide=null;
  closePizzaAuswahl();
  renderComanda();
}
function openSauceAuswahl(type){
  saucePopupType=type;
  sauceSelections=[];
  document.getElementById('pizzaHeadText').textContent='* '+type+': Dip zu Snacks';
  const vbtn=document.querySelector('#pizzaHead .pizzaBtn');
  if(vbtn) vbtn.style.display='none';
  renderSauceAuswahlList();
  document.getElementById('pizzaOverlay').classList.add('show');
}
function renderSauceAuswahlList(){
  const list=document.getElementById('pizzaList');
  list.innerHTML='';
  (SAUCE_AUSWAHL[saucePopupType]||[]).forEach((row,idx)=>{
    const count = sauceSelections.filter(x=>x===row[0]).length;
    const d=document.createElement('div');
    d.className='pizzaRow'+(count>0?' sel':'');
    d.innerHTML='<span>'+(idx+1)+'</span><span>'+row[0]+'</span><span style="text-align:right">'+row[1].toFixed(2).replace('.',',')+(count>0?'   '+count:'')+'</span>';
    d.onclick=()=>toggleSauceSelection(row[0]);
    list.appendChild(d);
  });
}
function toggleSauceSelection(label){
  sauceSelections=[label];
  confirmSauceAuswahl();
}
function openPizzaAuswahl(type){
  pizzaPopupType=type;
  pizzaSelections=[];
  document.getElementById('pizzaHeadText').textContent='99* '+(type==='PIZZA'?'PIZZA':'Pizza mini')+': Pizza AuswahlFenster';
  const vbtn=document.querySelector('#pizzaHead .pizzaBtn');
  if(vbtn) vbtn.style.display='inline-flex';
  renderPizzaAuswahlList();
  document.getElementById('pizzaOverlay').classList.add('show');
}
function renderPizzaAuswahlList(){
  const list=document.getElementById('pizzaList');
  list.innerHTML='';
  (PIZZA_AUSWAHL[pizzaPopupType]||[]).forEach((row,idx)=>{
    const count = pizzaSelections.filter(x=>x===row[0]).length;
    const d=document.createElement('div');
    d.className='pizzaRow'+(count>0?' sel':'');
    d.innerHTML='<span>'+(idx+1)+'</span><span>'+row[0]+'</span><span style="text-align:right">'+row[1].toFixed(2).replace('.',',')+(count>0?'   '+count:'')+'</span>';
    d.onclick=()=>togglePizzaSelection(row[0]);
    list.appendChild(d);
  });
}
function togglePizzaSelection(label){
  const idx = pizzaSelections.indexOf(label);
  if(idx===-1) pizzaSelections.push(label);
  else pizzaSelections.splice(idx,1);
  renderPizzaAuswahlList();
}
function confirmPizzaAuswahl(){
  if(!pizzaPopupType){closePizzaAuswahl();return}
  for(const label of pizzaSelections){
    const mapped=normalizePizzaPopupLabel(label);
    let price=0;
    if(pizzaPopupType&&PRICES[pizzaPopupType]&&PRICES[pizzaPopupType][mapped]!=null) price=PRICES[pizzaPopupType][mapped];
    cart.push({label:mapped,name:mapped,category:pizzaPopupType,...marinaInventoryMetaForMenuItem(mapped,pizzaPopupType),price:hausMode?0:price,haus:hausMode,wr:wrMode,togo:togoMode});
  }
  pizzaSelections=[];
  closePizzaAuswahl();
  renderComanda();
}
function confirmSauceAuswahl(){
  if(!saucePopupType){closePizzaAuswahl();return}
  for(const label of sauceSelections){
    const mapped=normalizeSauceLabel(label);
    let price=0;
    if(current&&PRICES[current]&&PRICES[current][mapped]!=null) price=PRICES[current][mapped];
    cart.push({label:mapped,name:mapped,category:current,...marinaInventoryMetaForMenuItem(mapped,current),price:hausMode?0:price,haus:hausMode,wr:wrMode,togo:togoMode});
  }
  sauceSelections=[];
  closePizzaAuswahl();
  renderComanda();
}
function confirmCurrentAuswahl(){
  if(pizzaPopupType) return confirmPizzaAuswahl();
  if(saucePopupType) return confirmSauceAuswahl();
  if(speisenPopupType) return confirmSpeisenAuswahl();
  closePizzaAuswahl();
}
function closePizzaAuswahl(){
  document.getElementById('pizzaOverlay').classList.remove('show');
  pizzaPopupType=null;
  pizzaSelections=[];
  saucePopupType=null;
  sauceSelections=[];
  speisenPopupType=null;
  speisenSelections=[];
  pendingSpeisenProduct=null;
  pendingSpeisenSide=null;
}
function selectCategory(id){if(id==='ABHOL_CAT'){assignAbhol();return}marinaProductSearchTerm='';const psi=document.getElementById('marinaProductSearch');if(psi)psi.value='';current=id;if(id==='PIZZA'){addBasePizza('PIZZA',11);openPizzaAuswahl('PIZZA')}if(id==='PIZZA_MINI'){addBasePizza('Pizza mini',8);openPizzaAuswahl('PIZZA_MINI')}renderCats();renderGrid()}
function addToComanda(text){
  marinaResetScaricoVendita();
  const label=normalizeLabel(text);
  if((current==='PIZZA'&&label==='PIZZA')||(current==='PIZZA_MINI'&&label==='Pizza mini')) return;
  const price=(PRICES[current]&&PRICES[current][label]!=null)?PRICES[current][label]:0;
  const qty=getQty();
  const invMeta = marinaInventoryMetaForMenuItem(label, current);
  for(let i=0;i<qty;i++) cart.push({label,name:label,category:current,...invMeta,price:hausMode?0:price,haus:hausMode,wr:wrMode,togo:togoMode});
  resetQty();
  renderComanda();
  if(current==='SNACKS'){
    const snackName=String(label||'').toLowerCase();
    if(snackName.startsWith('pommes')){
      openSauceAuswahl('Pommes');
      return;
    }
    if(snackName.startsWith('kringel')){
      openSauceAuswahl('Kringel');
      return;
    }
    if(['crossies','frikadele','fisch frikadele'].includes(snackName)){
      const map={crossies:'Crossies',frikadele:'Frikadele','fisch frikadele':'Fisch Frikadele'};
      openSauceAuswahl(map[snackName]);
      return;
    }
  }
  if(current==='SPEISEN' && ['Pollo spiess','Pollo pailert','Jäger schnitzel','Ungar schnitzel','Backfisch','Scholle','Lachs'].includes(label)){
    openSpeisenAuswahl(label);
    return;
  }
}
function buildGroupedRows(items){const grouped=[];for(let i=0;i<items.length;i++){const row=items[i];const last=grouped[grouped.length-1];if(last&&last.label===row.label&&last.price===row.price&&String(last.sku||'')===String(row.sku||'')&&!!last.haus===!!row.haus&&!!last.wr===!!row.wr&&!!last.togo===!!row.togo){last.qty+=1;last.total+=row.price;last.indices.push(i)}else grouped.push({label:row.label,price:row.price,sku:row.sku||'',haus:!!row.haus,wr:!!row.wr,togo:!!row.togo,qty:1,total:row.price,indices:[i]})}return grouped}

function nowStamp(){
  const d=new Date();
  return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
function cloneLine(x){
  return {label:x.label, name:x.name||x.label, sku:x.sku||'', price:x.price, haus:!!x.haus, wr:!!x.wr, togo:!!x.togo, manual:!!x.manual, storned:false};
}
function renderRecentOrders(){
  const host=document.getElementById('recentOrders');
  if(host) host.innerHTML='';
  const v=document.getElementById('abholPanelValue');
  if(v) v.textContent=abholNumber;
}
function selectRecentLine(orderId, idx){selectedRecentOrderId=orderId;selectedRecentLineIndex=idx;renderRecentOrders();if(stornMode)stornFromRecentIfSelected();}
function pushCurrentOrderToRecent(){
  if(!cart.length) return;
  recentOrders.unshift({
    id: orderSeq++,
    abhol: abholNumber || 0,
    time: nowStamp(),
    archived: true,
    lines: cart.map(cloneLine)
  });
  recentOrders = recentOrders.slice(0,5);
  selectedRecentOrderId=null;
  selectedRecentLineIndex=-1;
}
function stornFromRecentIfSelected(){
  if(!stornMode || selectedRecentOrderId==null || selectedRecentLineIndex<0) return false;
  const order = recentOrders.find(x=>x.id===selectedRecentOrderId);
  if(!order || !order.lines[selectedRecentLineIndex]) return false;
  const baseLine = order.lines[selectedRecentLineIndex];
  if(baseLine.storned) return true;
  let q = getStornoNumericoQty();
  for(let i=selectedRecentLineIndex;i<order.lines.length && q>0;i++){
    const line=order.lines[i];
    if(line.storned) continue;
    if(line.label===baseLine.label && Number(line.price)===Number(baseLine.price) && !!line.haus===!!baseLine.haus){
      line.storned = true;
      q--;
    }
  }
  for(let i=selectedRecentLineIndex+1;i<order.lines.length;i++){
    const line=order.lines[i];
    if(line.storned) continue;
    const isNextMain = line.price >= 5 && !line.haus && !line.label.includes('+') && !['Pommes','Kringel','Ins. Patate','Verdure'].includes(line.label);
    if(isNextMain) break;
    line.storned = true;
  }
  selectedRecentOrderId=null;
  selectedRecentLineIndex=-1;
  stornMode=false;
  qtyBuffer='';
  if(typeof updateQtyDisplay==='function')updateQtyDisplay();
  renderComanda();
  renderRecentOrders();
  return true;
}

function renderComanda(){
groupedRows=buildGroupedRows(cart);const el=document.getElementById('cmdList');let html='';groupedRows.forEach((row,idx)=>{let left=row.qty>1?(row.qty+'x '+row.label):row.label;if(row.haus)left+=' [Haus]';if(row.wr)left+=' [WR]';if(row.togo)left+=' [TOGO]';html+='<div class="cmdRow'+(idx===selectedGroupIndex?' sel':'')+'" onclick="selectGroupedRow('+idx+')"><span>'+left+'</span><span style="text-align:right">'+euro(row.total)+'</span></div>'});el.innerHTML=html;const total=cart.reduce((s,x)=>s+((x.haus)?0:x.price),0);document.getElementById('totalBox').textContent=euro(total);document.getElementById('verkaufVal').textContent=euro(total);document.getElementById('payBox').textContent=stornMode?'STORN':(hausMode?'HAUS':(wrMode?'WR':(togoMode?'TOGO':'Bar')));document.getElementById('hausBtn').style.background=hausMode?'#2e35f1':'';document.getElementById('hausBtn').style.color=hausMode?'#fff':'';document.getElementById('wrBtn').style.background=wrMode?'#2e35f1':'';document.getElementById('wrBtn').style.color=wrMode?'#fff':'';document.getElementById('togoBtn').style.background=togoMode?'#2e35f1':'';document.getElementById('togoBtn').style.color=togoMode?'#fff':'';document.getElementById('stornBtn').style.background=stornMode?'#ff0000':'';
document.getElementById('stornBtn').style.color=stornMode?'#fff':'';const abv=document.getElementById('abholPanelValue');if(abv)abv.textContent=abholNumber;}
function selectGroupedRow(i){selectedGroupIndex=i;renderComanda();if(stornMode)stornGroupedRowByIndex(i)}
function stornGroupedRowByIndex(i){if(i<0||!groupedRows[i])return;const grp=groupedRows[i];const q=Math.min(getStornoNumericoQty(),grp.indices.length);const removeSet=new Set(grp.indices.slice(-q));cart=cart.filter((_,idx)=>!removeSet.has(idx));selectedGroupIndex=-1;stornMode=false;qtyBuffer='';if(typeof updateQtyDisplay==='function')updateQtyDisplay();renderComanda()}
function escapeAction(){if(document.getElementById('pizzaOverlay').classList.contains('show')){closePizzaAuswahl();return}if(qtyBuffer){resetQty();return}if(selectedRecentOrderId!==null){selectedRecentOrderId=null;selectedRecentLineIndex=-1;renderRecentOrders();return}if(selectedGroupIndex!==-1){selectedGroupIndex=-1;renderComanda();return}if(stornMode){stornMode=false;renderComanda();return}if(hausMode){hausMode=false;renderComanda();return}if(wrMode){wrMode=false;renderComanda();return}if(togoMode){togoMode=false;renderComanda();return}}
function showSubtotal(){alert('MAG📦: '+euro(cart.reduce((s,x)=>s+((x.haus)?0:x.price),0))+' €')}
function isDrinkLabel(label){return ['Ws natur.','Cola','ws medium','Cola zero','Mirinda','A.schorle','Seven up','Jever','Jv zitro','Radeberge','Jv AF','Radler Alster','Weizen','Wz AF','Prosecco','Spritz','Weißwein.','Hugo','Rotwein','Rabarber','Eistee','Holunder','Esp. dop.','Kaffee','Cappucci','Milchkafe','Macchiato','Kakao','Espresso','Tee','Calippo Lime','Calippo cola','Capri','Flutsch','Haribo','Nogger','Cornetto nuss','Cornetto zitrone','Cornetto caramel','Magnum classic','Magnum mandel','Magnum caramel','Magnum sunlover','Magnum euphoria','King cone','Eis','Eis Schoko','Eis Amarena','Eis Vov','Sahne'].includes(label)}
function buildPrinterText(kind){let items;if(kind==='food')items=cart.filter(x=>!isDrinkLabel(x.label));else if(kind==='drink')items=cart.filter(x=>isDrinkLabel(x.label));else items=cart.slice();const grouped=buildGroupedRows(items);const now=new Date();const ds=String(now.getDate()).padStart(2,'0')+'.'+String(now.getMonth()+1).padStart(2,'0')+'.'+String(now.getFullYear()).slice(-2);const ts=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');let title='CASSA';if(kind==='food')title='CUCINA';if(kind==='drink')title='BAR';let out='************************\n'+title.padStart(16,' ')+'\n************************\nMARINA\nCAFE * RESTAURANT\n\n';if(!grouped.length)out+='(vuoto)\n';else grouped.forEach(row=>{let label=row.qty>1?(row.qty+'x '+row.label):row.label;if(row.haus)label+=' [Haus]';if(row.wr)label+=' [WR]';if(row.togo)label+=' [TOGO]';out+=label+'\n';if(kind==='cash')out+=euro(row.total).padStart(24,' ')+'\n'});out+='\n------------------------\n';if(kind==='cash'){const total=items.reduce((s,x)=>s+((x.haus)?0:x.price),0);out+='TOTALE: '+euro(total)+' €\nPAGAMENTO: BAR\n'}out+='ABHOLNUMMER: '+String(abholNumber).padStart(3,'0')+'\n'+ds+'   '+ts+'\n************************\n';return out}
function incassaBar(){if(!cart.length)return;marinaEnsureScaricoVendita('POS-' + Date.now());document.getElementById('foodPrint').textContent=buildPrinterText('food');document.getElementById('drinkPrint').textContent=buildPrinterText('drink');document.getElementById('cashPrint').textContent=buildPrinterText('cash');document.getElementById('printOverlay').classList.add('show')}
function closePrintOverlay(){document.getElementById('printOverlay').classList.remove('show')}


function notifyKDSRealtime(reason){
  try {
    const payload = { type:'KDS_UPDATE', reason: reason || 'orders', ts: Date.now() };
    localStorage.setItem('zlina_kds_signal', JSON.stringify(payload));
    try { window.dispatchEvent(new CustomEvent('zlina:kds-update', { detail: payload })); } catch(e) {}
    try { window.dispatchEvent(new Event('storage')); } catch(e) {}
    try {
      const bc = new BroadcastChannel('zlina_kds_sync');
      bc.postMessage(payload);
      setTimeout(() => { try { bc.close(); } catch(e){} }, 250);
    } catch(e) {}
  } catch(e) {}
}

function safeParseLS(key, fallback){
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch(e){ return fallback; }
}
function saveLS(key, value){
  localStorage.setItem(key, JSON.stringify(value));
  if(String(key) === 'zlina_kds') notifyKDSRealtime('saveLS:zlina_kds');
  else { try { window.dispatchEvent(new Event('storage')); } catch(e){} }
}
function zNowISO(){ return new Date().toISOString(); }
function zNowLabel(){ return new Date().toLocaleString(); }
function zId(prefix){ return prefix + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random()*9999); }

const EXCLUDED_FROM_KITCHEN = new Set(['GETRAENKE','KUCHEN','LANGNESE','EIS']);

function normalizePosCategory(cat){
  return String(cat || '')
    .trim()
    .toUpperCase()
    .replaceAll('Ä', 'AE')
    .replaceAll('Ö', 'OE')
    .replaceAll('Ü', 'UE');
}

function normalizeMenuLabel(name){
  return String(name || '')
    .replace(/\s+/g, ' ')
    .replace(/\n/g, ' ')
    .trim();
}

function inferPosCategoryByName(name){
  const normalizedName = normalizeMenuLabel(name);
  if(!normalizedName) return '';

  for(const [catId, items] of Object.entries(PRICES || {})){
    if(items && Object.prototype.hasOwnProperty.call(items, normalizedName)){
      return normalizePosCategory(catId);
    }
  }

  return '';
}

function inferBarCategory(name){
  const cat = inferPosCategoryByName(name);
  if(cat === 'GETRAENKE') return 'BEVANDE';
  return '';
}

function isKitchenFoodCategory(category){
  const cat = normalizePosCategory(category);
  return !!cat && !EXCLUDED_FROM_KITCHEN.has(cat);
}

function isBarLineByName(line){
  const cat = normalizePosCategory(line.category || line.cat || line.group || '');
  if(cat) return !isKitchenFoodCategory(cat);
  const inferred = inferPosCategoryByName(line.name);
  if(inferred) return !isKitchenFoodCategory(inferred);
  const n = String(line.name || '').toLowerCase();
  return /caff|espresso|cappucci|latte|macchiato|kakao|the|tè|spritz|birra|vino|prosecco|hugo|acqua|cola|mirinda|seven up|eistee|holunder|schorle|jever|radler|weizen/.test(n);
}

function cartToMergedLines(){
  const map = new Map();
  (cart || []).forEach(item => {
    const name = normalizeMenuLabel(item.label || item.name || '');
    if(!name) return;
    const price = Number(item.price || 0);
    const itemCat = item.menuCategory || item.category || item.cat || item.group || '';
    const category = normalizePosCategory(itemCat) || inferPosCategoryByName(name) || inferBarCategory(name);
    const skuPrefix = isKitchenFoodCategory(category) ? 'FOOD-' : 'BAR-';
    const sku = item.inventorySku || item.sku || (skuPrefix + name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
    const key = String(sku) + '|' + price.toFixed(2);
    const cur = map.get(key) || { sku, inventorySku: sku, name, price, qty: 0, category };
    cur.qty += Number(item.qty || 1);
    if(!cur.category && category) cur.category = category;
    map.set(key, cur);
  });
  return Array.from(map.values());
}
function pushOrderToZlinaAll(){
  try{
    const LS_KDS = 'zlina_kds';
    const LS_TAKE = 'zlina_takeaway';
    const LS_TABLES = 'zlina_tables';
    const KDS_SERVER_KEY = 'kdc_server_url';
    const KDS_SERVER_DEFAULT = location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin;

    const kds = safeParseLS(LS_KDS, []);
    const take = safeParseLS(LS_TAKE, []);
    const tables = safeParseLS(LS_TABLES, {});
    const remoteServerUrl = (localStorage.getItem(KDS_SERVER_KEY) || KDS_SERVER_DEFAULT).replace(/\/$/, '');

    function syncOrderToServer(ord){
      try{
        fetch(remoteServerUrl + '/api/kds/orders', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify(ord)
        }).catch(err => console.log('KDS remote sync error', err));
      }catch(err){
        console.log('KDS remote sync error', err);
      }
    }

    const mergedLines = cartToMergedLines().map(line => {
      const realCategory = normalizePosCategory(line.category) || inferPosCategoryByName(line.name);
      return {
        ...line,
        category: realCategory,
        group: realCategory
      };
    });
    if(!mergedLines.length) return { kitchenId:null, barId:null };

    const salaActiveKey = String(localStorage.getItem('marina_sala_active_table') || '').trim();
    const tableKey = salaActiveKey || (abholNumber ? ('ABHOL ' + abholNumber) : (togoMode ? 'TOGO' : 'KASSE'));
    const orderType = salaActiveKey ? 'dine' : ((abholNumber || togoMode) ? 'takeaway' : 'dine');
    const baseLabel = tableKey;

    const kitchenLines = mergedLines.filter(l => isKitchenFoodCategory(l.category));
    const barLines = mergedLines.filter(l => !isKitchenFoodCategory(l.category));

    function pushStationOrder(station, lines){
      if(!lines.length) return null;
      const ord = {
        id: zId('KDS'),
        time: zNowLabel(),
        table: tableKey,
        type: orderType,
        label: baseLabel,
        phase: 1,
        round: 1,
        station: station,
        lines: lines.map(l => ({
          sku: l.sku,
          name: l.name,
          price: Number(l.price || 0),
          qty: Number(l.qty || 1),
          category: l.category || '',
          group: l.category || '',
          station: station,
          phase: 1
        })),
        status: 'new',
        createdAt: zNowISO(),
        updatedAt: zNowISO(),
        source: 'vectron',
        abholNumber: abholNumber || null
      };
      if(station === 'bar') ord.barStatus = 'new';
      kds.push(ord);
      syncOrderToServer(ord);
      return ord.id;
    }

    const kitchenId = pushStationOrder('kitchen', kitchenLines);
    const barId = pushStationOrder('bar', barLines);
    saveLS(LS_KDS, kds);

    tables[tableKey] = {
      lines: mergedLines.map(l => ({
        sku: l.sku,
        name: l.name,
        price: Number(l.price || 0),
        qty: Number(l.qty || 1)
      })),
      open: true,
      contoRequested: false,
      paidAt: null,
      updatedAt: Date.now(),
      source: 'vectron',
      type: orderType
    };
    saveLS(LS_TABLES, tables);

    if(abholNumber || togoMode){
      take.push({
        id: String(abholNumber || ('TOGO-' + Date.now())),
        createdAt: zNowISO(),
        label: baseLabel,
        customer: baseLabel,
        status: 'new',
        table: tableKey,
        type: 'takeaway',
        kitchenId: kitchenId,
        barId: barId
      });
      saveLS(LS_TAKE, take);
    }

    return { kitchenId, barId };
  }catch(e){
    console.log('Zlina full sync error', e);
    return { kitchenId:null, barId:null };
  }
}

function marinaInvNorm(v){
  return String(v || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss')
    .replace(/[^a-z0-9]+/g,' ')
    .trim();
}
function marinaInvCatKey(v){
  const n = marinaInvNorm(v).replace(/\s+/g,'');
  const map = {getranke:'GETRAENKE',getraenke:'GETRAENKE',fischbrotchen:'FISCHBROETCHEN',fischbroetchen:'FISCHBROETCHEN',backwaren:'BACKWAREN',pizza:'PIZZA',pizze:'PIZZA',snacks:'SNACKS',speisen:'SPEISEN',kuchen:'KUCHEN',eis:'EIS',langnese:'LANGNESE'};
  return map[n] || String(v || '').trim().toUpperCase();
}
function marinaInvSaleCategory(label){
  try{
    const clean = normalizeMenuLabel(label || '');
    if(typeof PRICES !== 'undefined' && PRICES && typeof PRICES === 'object'){
      for(const [cat, rows] of Object.entries(PRICES || {})){
        if(rows && Object.prototype.hasOwnProperty.call(rows, clean)) return cat;
      }
    }
    return inferPosCategoryByName(clean) || inferBarCategory(clean) || '';
  }catch(e){ return ''; }
}
function marinaInvMatchKey(name, category){
  return marinaInvCatKey(category) + '|' + marinaInvNorm(name);
}

function marinaInventoryMetaForMenuItem(label, category){
  try{
    const name = (typeof normalizeMenuLabel === 'function') ? normalizeMenuLabel(label || '') : String(label || '').trim();
    const cat = category || marinaInvSaleCategory(name);
    const inv = (window.marinaInventoryProducts ? window.marinaInventoryProducts() : JSON.parse(localStorage.getItem('marina_inventory_products_v1') || '[]'));
    const saleKey = marinaInvMatchKey(name, cat);
    let p = inv.find(x => String(x.matchKey || '') === saleKey);
    if(!p) p = inv.find(x => marinaInvMatchKey(x.menuName || x.name, x.menuCategory || x.category) === saleKey);
    if(!p){
      const n = marinaInvNorm(name);
      const sameName = inv.filter(x => marinaInvNorm(x.menuName || x.name) === n);
      if(sameName.length === 1) p = sameName[0];
    }
    if(!p) return { name:name, category:cat || '' };
    return { name:name, category:p.menuCategory || cat || p.category || '', inventorySku:p.sku, sku:p.sku };
  }catch(e){ return { name:String(label||''), category:category || '' }; }
}

function marinaFindInventoryProduct(inv, sale){
  const rawName = sale.label || sale.name || '';
  const name = (typeof normalizeMenuLabel === 'function') ? normalizeMenuLabel(rawName) : String(rawName || '').trim();
  const cat = sale.category || marinaInvSaleCategory(name);
  const sku = String(sale.inventorySku || sale.sku || '').trim();
  if(sku){
    const bySku = inv.find(p => String(p.sku) === sku);
    if(bySku) return bySku;
  }
  const saleKey = marinaInvMatchKey(name, cat);
  let found = inv.find(p => String(p.matchKey || '') === saleKey);
  if(found) return found;
  found = inv.find(p => marinaInvMatchKey(p.menuName || p.name, p.menuCategory || p.category) === saleKey);
  if(found) return found;
  const n = marinaInvNorm(name);
  const sameName = inv.filter(p => marinaInvNorm(p.menuName || p.name) === n);
  if(sameName.length === 1) return sameName[0];
  const price = Number(sale.price || 0);
  found = sameName.find(p => Math.abs(Number(p.price || 0) - price) < 0.001);
  return found || null;
}
function marinaDecrementInventoryFromCart(cartLines, refId){
  try{
    const getP = window.marinaInventoryProducts || function(){ return JSON.parse(localStorage.getItem('marina_inventory_products_v1') || '[]'); };
    const setP = window.marinaInventorySetProducts || function(v){ localStorage.setItem('marina_inventory_products_v1', JSON.stringify(v)); };
    const getM = window.marinaInventoryMovements || function(){ return JSON.parse(localStorage.getItem('marina_inventory_movements_v1') || '[]'); };
    const setM = window.marinaInventorySetMovements || function(v){ localStorage.setItem('marina_inventory_movements_v1', JSON.stringify(v)); };
    const inv = getP().slice();
    const movs = getM().slice();
    const merged = new Map();
    (cartLines || []).forEach(item => {
      if(item.haus || item.wr) return;
      const p = marinaFindInventoryProduct(inv, item);
      if(!p) return;
      const sku = String(p.sku || '').trim();
      if(!sku) return;
      const qty = Number(item.qty || 1);
      const cur = merged.get(sku) || {qty:0, saleValue:0};
      cur.qty += qty;
      cur.saleValue += Number(item.price || p.price || 0) * qty;
      merged.set(sku, cur);
    });
    let changed = 0;
    merged.forEach((data, sku) => {
      const qty = Number(data.qty || 0);
      const idx = inv.findIndex(p => String(p.sku) === String(sku));
      if(idx < 0) return;
      const beforeQty = Number(inv[idx].qty || 0);
      const afterQty = beforeQty - qty;
      const unitCost = Number(inv[idx].cost || inv[idx].avgCost || inv[idx].lastCost || 0);
      const salePrice = qty ? Number(data.saleValue || 0) / qty : Number(inv[idx].price || 0);
      inv[idx] = {...inv[idx], qty: afterQty};
      changed++;
      movs.unshift({ id:'mov_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,7), sku, type:'scarico', qty:qty, ref:refId || 'VENDITA-POS', salePrice:salePrice, saleValue:Number(data.saleValue || 0), unitCost:unitCost, costValue:unitCost * qty, marginValue:Number(data.saleValue || 0) - (unitCost * qty), note:'Scarico automatico da carrello POS (' + beforeQty + ' → ' + afterQty + ')', at:new Date().toISOString() });
    });
    if(changed){ setP(inv); setM(movs.slice(0,300)); localStorage.setItem('marina_inventory_ping', String(Date.now())); try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){} }
  }catch(e){ console.log('Scarico magazzino non riuscito', e); }
}

var marinaCurrentSaleRefDone = null;
function marinaEnsureScaricoVendita(refId){
  try{
    if(!Array.isArray(cart) || !cart.length) return;
    if(marinaCurrentSaleRefDone) return;
    const ref = refId || ('POS-' + Date.now());
    marinaDecrementInventoryFromCart(cart, ref);
    marinaCurrentSaleRefDone = ref;
  }catch(e){ console.log('Scarico vendita non riuscito', e); }
}
function marinaResetScaricoVendita(){
  marinaCurrentSaleRefDone = null;
}

window.addInventoryProductToCart = function(sku){
  try{
    marinaResetScaricoVendita();
    const list = (window.marinaInventoryProducts ? window.marinaInventoryProducts() : JSON.parse(localStorage.getItem('marina_inventory_products_v1') || '[]'));
    const p = list.find(x => String(x.sku) === String(sku));
    if(!p){ alert('SKU non trovato in magazzino: ' + sku); return; }
    const qty = (typeof getQty === 'function') ? getQty() : 1;
    for(let i=0;i<qty;i++) cart.push({ label:p.name, name:p.name, category:p.menuCategory || p.category || '', sku:p.sku, inventorySku:p.sku, price:Number(p.price||0), manual:true, haus:hausMode, wr:wrMode, togo:togoMode });
    resetQty(); renderComanda();
  }catch(e){ alert('Errore aggiunta prodotto da magazzino'); }
};

function confirmIncassoBar(){
  const saleRef = marinaCurrentSaleRefDone || ('POS-' + Date.now());
  const __zlSync = pushOrderToZlinaAll();
  marinaEnsureScaricoVendita(saleRef);
  pushCurrentOrderToRecent();dailySalesTotal += cart.reduce((s,x)=>s+((x.haus)?0:x.price),0);cart=[];marinaResetScaricoVendita();qtyBuffer='';abholNumber=0;stornMode=false;hausMode=false;wrMode=false;togoMode=false;selectedGroupIndex=-1;selectedRecentOrderId=null;selectedRecentLineIndex=-1;updateQtyDisplay();renderComanda();renderRecentOrders();closePrintOverlay()}
function init(){renderCats();renderGrid();renderComanda();renderRecentOrders();updateQtyDisplay();updateClock();setInterval(updateClock, 5000)}
init();
