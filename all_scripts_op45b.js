
(function(){
  const BEV_WORDS = [
    'ws natur','cola','ws medium','cola zero','mirinda','a.schorle','seven up',
    'jever','jv zitro','radeberge','jv af','radler alster','weizen','wz af',
    'prosecco','spritz','weißwein','weißwein.','weibwein','hugo','rotwein','rabarber','eistee',
    'holunder','esp. dop.','kaffee','cappucci','milchkafe','milchkafe','macchiato','kakao','espresso','tee'
  ];

  const EXCEPTIONS = [
    'chocolate',
    'calippo cola'
  ];

  function normalize(s){
    return (s || '')
      .toLowerCase()
      .replace(/\s+/g,' ')
      .trim();
  }

  function getActiveCategoryText(){
    const active = document.querySelector('.cats .btn.active, #catPanel .btn.active');
    return active ? normalize(active.textContent) : '';
  }

  function isDrinksCategory(){
    const txt = getActiveCategoryText();
    return txt.includes('getränke') || txt.includes('getranke') || txt.includes('drinks');
  }

  function recolorBeverages(){
    const onlyDrinks = isDrinksCategory();
    document.querySelectorAll('.grid .item').forEach(el=>{
      const txt = normalize(el.textContent);

      // Always clear previous forced color before recalculating
      el.classList.remove('bev-light');

      // explicit exceptions requested by screenshots
      if (EXCEPTIONS.some(w => txt.includes(w))) return;

      const hasDrinkKeyword = BEV_WORDS.some(w => txt.includes(normalize(w)));
      const isRadlerCase = txt.includes('radler') || txt.includes('alster');
      const isBev = onlyDrinks && (hasDrinkKeyword || isRadlerCase);
      if (isBev) el.classList.add('bev-light');
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    recolorBeverages();
    setTimeout(recolorBeverages, 150);
    setTimeout(recolorBeverages, 500);
    setTimeout(recolorBeverages, 900);
    setInterval(recolorBeverages, 1200);
  });

  const mo = new MutationObserver(()=>recolorBeverages());
  window.addEventListener('load', ()=>{
    const grid = document.querySelector('.grid');
    const cats = document.querySelector('.cats, #catPanel');
    if(grid) mo.observe(grid, {childList:true, subtree:true, characterData:true});
    if(cats) mo.observe(cats, {childList:true, subtree:true, attributes:true, characterData:true});
  });
})();


(function(){
  if (window.__POS_STABILIZED__) return;
  window.__POS_STABILIZED__ = true;

  let winRefs = {
    KDC: null,
    ZMC: null,
    DRK: null
  };

  function safeOpen(kind, fileName){
    try{
      const ref = winRefs[kind];
      if (ref && !ref.closed){
        ref.focus();
        return ref;
      }
    }catch(e){}
    const w = window.open(fileName, kind + '_MONITOR', 'width=1600,height=1000');
    try{ if (w) w.focus(); }catch(e){}
    winRefs[kind] = w || null;
    return w;
  }

  window.openKDCWindow = function(){ return safeOpen('KDC', 'kdc_kiosk_ready_home_checked_pos.html'); };
  window.openZMCWindow = function(){ return safeOpen('ZMC', 'zmc_kiosk_home_checked_pos.html'); };
  window.openDRKWindow = function(){ return safeOpen('DRK', 'monitor_drk_ready_home_checked_pos.html'); };

  // keep MAG as DRK if present
  document.addEventListener('DOMContentLoaded', function(){
    const mag = document.getElementById('magBtn');
    if (mag){
      mag.textContent = 'DRK';
      mag.onclick = window.openDRKWindow;
    }

    // ensure right column buttons exist once only
    const scroll = document.querySelector('.scroll');
    if (scroll){
      if (!document.getElementById('btnOpenKDC')){
        const b1 = document.createElement('div');
        b1.className = 'scrollBtn';
        b1.id = 'btnOpenKDC';
        b1.textContent = 'KDC';
        b1.onclick = window.openKDCWindow;
        scroll.appendChild(b1);
      }
      if (!document.getElementById('btnOpenZMC')){
        const b2 = document.createElement('div');
        b2.className = 'scrollBtn';
        b2.id = 'btnOpenZMC';
        b2.textContent = 'ZMC';
        b2.onclick = window.openZMCWindow;
        scroll.appendChild(b2);
      }
      if (!document.getElementById('btnOpenDRK')){
        const b3 = document.createElement('div');
        b3.className = 'scrollBtn';
        b3.id = 'btnOpenDRK';
        b3.textContent = 'DRK';
        b3.onclick = window.openDRKWindow;
        scroll.appendChild(b3);
      }
    }
  });

  // Prevent destructive ESC
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Clean dead refs periodically, light-weight
  window.setInterval(function(){
    ['KDC','ZMC','DRK'].forEach(function(k){
      try{
        if (winRefs[k] && winRefs[k].closed) winRefs[k] = null;
      }catch(e){
        winRefs[k] = null;
      }
    });
  }, 4000);
})();


const CATS=[{id:'GETRAENKE',label:'Getränke',cls:'w'},{id:'KUCHEN',label:'Kuchen',cls:'y'},{id:'LANGNESE',label:'Langnese',cls:'p'},{id:'SPEISEN',label:'Speisen',cls:'b'},{id:'SNACKS',label:'Snacks',cls:'r'},{id:'BACKKARTOFFEL',label:'Backkartoffel',cls:'y small'},{id:'PIZZA',label:'PIZZA',cls:'y'},{id:'FISCHBROETCHEN',label:'Fischbrötchen',cls:'g small'},{id:'EIS',label:'Eis',cls:'b'},{id:'PIZZA_MINI',label:'Pizza mini',cls:'r'},{id:'ABHOL_CAT',label:'Abhol<br>Nummer',cls:'g small'},{id:'BACKWAREN',label:'Backwaren',cls:'r'}];
const LAYOUTS={
 GETRAENKE:[['Ws natur.','white'],['Cola','white'],['ws medium','white'],['Cola zero','white'],['Mirinda','white'],['A.schorle','white'],['Seven up','white'],['Jever','white'],['Jv zitro','white'],['Radeberge','white'],['Jv AF','white'],['Radler\nAlster','white'],['Weizen','white'],['Wz AF','white'],['Prosecco','white'],['Spritz','white'],['Weißwein.','white'],['Hugo','white'],['Rotwein','white'],['Rabarber','white'],['Eistee','white'],['','',''],['','',''],['','',''],['','',''],['','',''],['Holunder','white'],['Esp. dop.','white'],['Kaffee','white'],['Cappucci','white'],['Milchkafe','white'],['Macchiato','white'],['Kakao','white'],['Espresso','white'],['Tee','white']],
 KUCHEN:[['Apfel','yellow'],['Käse','yellow'],['Erdbeer','yellow'],['Kirsch','yellow'],['Pflaumen','yellow'],['Pfirsich','yellow'],['Blaubeer','yellow'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['Birne','yellow'],['Chocolate','yellow'],['Straubery','yellow'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['Sahne','yellow']],
 LANGNESE:[['Calippo\nLime','purple'],['Calippo\ncola','purple'],['Capri','purple'],['Flutsch','purple'],['Haribo','purple'],['Nogger','purple'],['Cornetto\nnuss','purple'],['Cornetto\nzitrone','purple'],['Cornetto\ncaramel','purple'],['Magnum\nclassic','purple'],['Magnum\nmandel','purple'],['Magnum\ncaramel','purple'],['Magnum\nsunlover','purple'],['Magnum\neuphoria','purple'],['King cone','purple']],
 SPEISEN:[['Pollo\nspiess','blue'],['Pollo\npailert','blue'],['Jäger\nschnitzel','blue'],['Ungar\nschnitzel','blue'],['Backfisch','blue'],['Scholle','blue'],['Lachs','blue'],['','',''],['','',''],['','',''],['','',''],['','',''],['no salsa','blue'],['Gemüse','blue'],['Majo','blue'],['Ketchup','blue'],['Senf','blue'],['Insieme 1\npiatto','blue'],['','',''],['salsa\nseparata','blue'],['salsa\ndoppia','blue'],['','',''],['','',''],['','',''],['','',''],['','',''],['Pommes +','blue'],['Kringel +','blue'],['Majo +','blue'],['Ketchup +','blue'],['Senf +','blue'],['Remoula +','blue'],['','',''],['Salat +','blue'],['Gemüse +','blue']],
 SNACKS:[['Pommes','red'],['Kringel','red'],['Crossies','red'],['Frikadele','red'],['Fisch\nFrikadele','red'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['Majo','red'],['Ketchup','red'],['Senf','red'],['Insieme 1\npiatto','red'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['Majo +\nKetchup','red'],['Majo +','red'],['Ketchup +','red'],['Senf +','red'],['Remoula +','red'],['','',''],['','',''],['','','']],
 BACKKARTOFFEL:[['Kartoffel\nCreme','yellow'],['Kartoffel\nmatjes','yellow'],['Kartoffel\nshrimps','yellow'],['Kartoffel\nsalmone','yellow'],['Kartoffel\nspiedino','yellow']],
 FISCHBROETCHEN:[['Brötchen\nMatjes','green'],['Brötchen\nBratherin','green'],['Brötchen\nBismark','green'],['Brötchen\nShrimps','green'],['Brötchen\nLachs','green'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['no\nzwiebeln','green'],['','',''],['no\neisberg','green'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['zwiebeln','green'],['','',''],['Fisch\nFrikadele','green'],['','',''],['','',''],['','',''],['wenig\nzwiebeln','green']],
 EIS:[['Eis','purple'],['Eis\nSchoko','purple'],['Eis\nAmarena','purple'],['Eis Vov','purple'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['Sahne','yellow']],
 PIZZA:[['PIZZA','yellow'],['Salami','white'],['Prosciutto','white'],['Champions','white'],['Paprika','white'],['Tonno','white'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['ben cotta','white'],['tagliata','white']],
 PIZZA_MINI:[['Pizza mini','red'],['Salami','white'],['Prosciutto','white'],['Champions','white'],['Paprika','white'],['Tonno','white'],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['','',''],['ben cotta','white'],['tagliata','white']],
 BACKWAREN:[['Croissant','red'],['Brezel','red'],['Käsestange','red']]
};
const PRICES={
 GETRAENKE:{'Ws natur.':4,'Cola':4,'ws medium':4,'Cola zero':4,'Mirinda':4,'A.schorle':4,'Seven up':4,'Jever':4,'Jv zitro':4,'Radeberge':4,'Jv AF':4,'Radler Alster':4,'Weizen':6,'Wz AF':6,'Prosecco':7,'Spritz':7,'Weißwein.':7,'Hugo':7,'Rotwein':7,'Rabarber':4,'Eistee':4,'Holunder':4,'Esp. dop.':4,'Kaffee':4,'Cappucci':4,'Milchkafe':4,'Macchiato':4,'Kakao':4,'Espresso':3,'Tee':3.5},
 KUCHEN:{'Apfel':4.5,'Käse':4.5,'Erdbeer':4.5,'Kirsch':4.5,'Pflaumen':4.5,'Pfirsich':4.5,'Blaubeer':4.5,'Birne':4.5,'Chocolate':4.5,'Straubery':4.5,'Sahne':1},
 LANGNESE:{'Calippo Lime':2.5,'Calippo cola':2.5,'Capri':2.5,'Flutsch':2.5,'Haribo':3,'Nogger':3.5,'Cornetto nuss':3.5,'Cornetto zitrone':3.5,'Cornetto caramel':3.5,'Magnum classic':4,'Magnum mandel':4,'Magnum caramel':4,'Magnum sunlover':4,'Magnum euphoria':4,'King cone':4.5},
 SPEISEN:{'Pollo spiess':13.5,'Pollo pailert':14.5,'Jäger schnitzel':17.5,'Ungar schnitzel':17.5,'Backfisch':17.5,'Scholle':17.5,'Lachs':17.5,'no salsa':0,'Gemüse':0,'Majo':0,'Ketchup':0,'Senf':0,'Insieme 1 piatto':0,'salsa separata':0,'salsa doppia':0,'Pommes +':5,'Kringel +':6,'Majo +':0.5,'Ketchup +':0.5,'Senf +':0.5,'Remoula +':0.5,'Salat +':5,'Gemüse +':5},
 SNACKS:{'Pommes':5,'Kringel':6,'Crossies':6,'Frikadele':6,'Fisch Frikadele':7.5,'Majo':0.5,'Ketchup':0.5,'Senf':0.5,'Insieme 1 piatto':0,'Majo +':0.5,'Ketchup +':0.5,'Senf +':0.5,'Remoula +':0.5,'Majo + Ketchup':1},
 BACKKARTOFFEL:{'Kartoffel Creme':7.5,'Kartoffel matjes':12.5,'Kartoffel shrimps':12.5,'Kartoffel salmone':12.5,'Kartoffel spiedino':12.5},
 FISCHBROETCHEN:{'Brötchen Matjes':6.5,'Brötchen Bratherin':6.5,'Brötchen Bismark':6.5,'Brötchen Shrimps':7.5,'Brötchen Lachs':7.5,'no zwiebeln':0,'no eisberg':0,'zwiebeln':0,'Fisch Frikadele':7.5,'wenig zwiebeln':0},
 EIS:{'Eis':5,'Eis Schoko':7,'Eis Amarena':7,'Eis Vov':7,'Sahne':1},
 PIZZA:{'PIZZA':11,'Salami':1,'Prosciutto':1,'Champions':1,'Paprika':1,'Tonno':1,'ben cotta':0,'tagliata':0},
 PIZZA_MINI:{'Pizza mini':8,'Salami':1,'Prosciutto':1,'Champions':1,'Paprika':1,'Tonno':1,'ben cotta':0,'tagliata':0},
 BACKWAREN:{'Croissant':3.5,'Brezel':3.5,'Käsestange':3.5}
};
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
function marinaGetCategoryImage(cat){try{return(window.marinaInventoryCategoryImage?window.marinaInventoryCategoryImage(cat):null)||null}catch(e){return null}}
function marinaGetProductImage(label,cat){try{return(window.marinaInventoryProductImageForMenu?window.marinaInventoryProductImageForMenu(label,cat):null)||null}catch(e){return null}}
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
function renderGrid(){const g=document.getElementById('itemGrid');g.innerHTML='';const term=marinaNormalizeSearchText(marinaProductSearchTerm);if(term){g.classList.add('marinaSearchResults');const matches=marinaAllSearchableProducts().filter(r=>marinaNormalizeSearchText(r.text+' '+r.cat).includes(term)).slice(0,35);if(!matches.length){const c=document.createElement('div');c.className='item searchEmpty';c.innerHTML='Nessun prodotto trovato';g.appendChild(c);for(let i=1;i<35;i++){const e=document.createElement('div');e.className='item';g.appendChild(e)}return;}for(let i=0;i<35;i++){const r=matches[i];const c=document.createElement('div');if(!r){c.className='item';g.appendChild(c);continue;}c.className='item searchResult'+clsMap(r.cls);c.innerHTML='<b>'+String(r.text).replace(/\n/g,'<br>')+'</b><small>'+r.cat+(Number(r.price)>0?' • '+euro(r.price)+' €':'')+'</small>';marinaApplyMenuImage(c,marinaGetProductImage(r.text,r.cat));c.onclick=()=>{current=r.cat;renderCats();addToComanda(r.text);};g.appendChild(c);}return;}g.classList.remove('marinaSearchResults');const items=LAYOUTS[current]||[];for(let i=0;i<35;i++){const spec=items[i]||['',''];const text=spec[0]||'';const cls=spec[1]||'';const c=document.createElement('div');c.className='item'+clsMap(cls);c.innerHTML=String(text).replace(/\n/g,'<br>');if(text){if(window.marinaAdminIsMenuHidden&&window.marinaAdminIsMenuHidden(text,current)){c.className+=' hidden-pos-item';c.innerHTML=''}else{marinaApplyMenuImage(c,marinaGetProductImage(text,current));c.onclick=()=>addToComanda(text)}}g.appendChild(c)}}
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
  if(current==='SNACKS' && ['Pommes','Kringel','Crossies','Frikadele','Fisch Frikadele'].includes(label)){
    openSauceAuswahl(label);
    return;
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

function renderComanda(){groupedRows=buildGroupedRows(cart);const el=document.getElementById('cmdList');let html='';groupedRows.forEach((row,idx)=>{let left=row.qty>1?(row.qty+'x '+row.label):row.label;if(row.haus)left+=' [Haus]';if(row.wr)left+=' [WR]';if(row.togo)left+=' [TOGO]';html+='<div class="cmdRow'+(idx===selectedGroupIndex?' sel':'')+'" onclick="selectGroupedRow('+idx+')"><span>'+left+'</span><span style="text-align:right">'+euro(row.total)+'</span></div>'});el.innerHTML=html;const total=cart.reduce((s,x)=>s+((x.haus)?0:x.price),0);document.getElementById('totalBox').textContent=euro(total);document.getElementById('verkaufVal').textContent=euro(total);document.getElementById('payBox').textContent=stornMode?'STORN':(hausMode?'HAUS':(wrMode?'WR':(togoMode?'TOGO':'Bar')));document.getElementById('hausBtn').style.background=hausMode?'#2e35f1':'';document.getElementById('hausBtn').style.color=hausMode?'#fff':'';document.getElementById('wrBtn').style.background=wrMode?'#2e35f1':'';document.getElementById('wrBtn').style.color=wrMode?'#fff':'';document.getElementById('togoBtn').style.background=togoMode?'#2e35f1':'';document.getElementById('togoBtn').style.color=togoMode?'#fff':'';document.getElementById('stornBtn').style.background=stornMode?'#ff0000':'';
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
    const KDS_SERVER_DEFAULT = 'http://192.168.1.50:3000';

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
function init(){renderCats();renderGrid();renderComanda();renderRecentOrders();updateQtyDisplay();updateClock();setInterval(updateClock,1000)}
init();


(function(){
  function applyPressedFX(){
    document.querySelectorAll('.btn,.item,.scrollBtn,.printBtn,.pizzaBtn,.berichtOriginalBtn').forEach(el=>{
      if(el.dataset.zlBound === '1') return;
      el.dataset.zlBound = '1';
      ['pointerdown','mousedown','touchstart'].forEach(evt=>el.addEventListener(evt, ()=>el.classList.add('is-pressed'), {passive:true}));
      ['pointerup','mouseleave','touchend','touchcancel'].forEach(evt=>el.addEventListener(evt, ()=>el.classList.remove('is-pressed'), {passive:true}));
    });
  }

  function syncModes(){
    const map = [
      ['hausBtn', !!window.hausMode, 'is-on'],
      ['wrBtn', !!window.wrMode, 'is-info-on'],
      ['togoBtn', !!window.togoMode, 'is-warn-on'],
      ['stornBtn', !!window.stornMode, 'is-danger-on']
    ];
    map.forEach(([id, enabled, cls])=>{
      const el = document.getElementById(id);
      if(!el) return;
      el.classList.remove('is-on','is-info-on','is-warn-on','is-danger-on');
      if(enabled) el.classList.add(cls);
      if(!enabled){ el.style.background=''; el.style.color=''; }
    });
  }

  function enhanceLabels(){
    document.querySelectorAll('#catPanel .btn, #itemGrid .item').forEach(el=>{
      const txt = (el.textContent || '').trim().toLowerCase();
      if(!txt) return;
      if(/pizza|pinsa/.test(txt)) el.style.boxShadow += ', 0 0 18px rgba(255,138,0,.18)';
      if(/bar|cola|sprite|mirinda|bier|wein|caff|espresso/.test(txt)) el.style.boxShadow += ', 0 0 18px rgba(0,229,255,.12)';
    });
  }

  const originalRenderComanda = window.renderComanda;
  if (typeof originalRenderComanda === 'function') {
    window.renderComanda = function(){
      const out = originalRenderComanda.apply(this, arguments);
      syncModes();
      applyPressedFX();
      return out;
    };
  }

  const originalRenderCats = window.renderCats;
  if (typeof originalRenderCats === 'function') {
    window.renderCats = function(){
      const out = originalRenderCats.apply(this, arguments);
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  }

  const originalRenderGrid = window.renderGrid;
  if (typeof originalRenderGrid === 'function') {
    window.renderGrid = function(){
      const out = originalRenderGrid.apply(this, arguments);
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  }

  const originalRenderRecentOrders = window.renderRecentOrders;
  if (typeof originalRenderRecentOrders === 'function') {
    window.renderRecentOrders = function(){
      const out = originalRenderRecentOrders.apply(this, arguments);
      applyPressedFX();
      return out;
    };
  }

  const originalInit = window.init;
  if (typeof originalInit === 'function') {
    window.init = function(){
      const out = originalInit.apply(this, arguments);
      syncModes();
      applyPressedFX();
      enhanceLabels();
      return out;
    };
  } else {
    document.addEventListener('DOMContentLoaded', ()=>{ syncModes(); applyPressedFX(); enhanceLabels(); });
  }
  try{ syncModes(); applyPressedFX(); enhanceLabels(); }catch(e){}
})();


(function () {
  function fitKiosk() {
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
  }

  function enterFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement) return;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (fn) {
      try { fn.call(el); } catch (e) {}
    }
  }

  fitKiosk();
  window.addEventListener("resize", fitKiosk);
  window.addEventListener("orientationchange", fitKiosk);

  document.addEventListener("dblclick", enterFullscreen);
  document.addEventListener("keydown", function (e) {
    if (e.key === "F11") {
      e.preventDefault();
      enterFullscreen();
    }
  });
})();


(function(){
  try {
    localStorage.setItem('marina_last_home', 'magazzino_principale_integrato.html');
    localStorage.setItem('marina_last_zmc', 'zmc_kiosk.collegato.html');
    localStorage.setItem('marina_last_kdc', 'kdc_kiosk.collegato.html');
    localStorage.setItem('marina_last_drk', 'monitor_drk.collegato.html');
  } catch(e) {}
})();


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


document.addEventListener('DOMContentLoaded', function(){
  const btn = document.getElementById('btnMagazzino');
  const overlay = document.getElementById('zl-inv-overlay');
  const closeBtn = document.getElementById('zl-inv-close');

  if (btn && overlay) {
    btn.style.cursor = 'pointer';
    btn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      overlay.classList.add('open');
      if (typeof window.zlInvRenderAll === 'function') {
        window.zlInvRenderAll();
      }
    });
  }

  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', function(){
      overlay.classList.remove('open');
    });
  }

  overlay?.addEventListener('click', function(e){
    if (e.target === overlay) {
      overlay.classList.remove('open');
    }
  });
});


(function(){
  try{ localStorage.setItem('marina_single_pos', 'zlina_ready_centrale_pos.html'); }catch(e){}
})();


(function(){
  document.addEventListener('DOMContentLoaded', function(){
    const homeNodes = Array.from(document.querySelectorAll('button, a, .btn')).filter(el => ((el.textContent || '').trim().toUpperCase() === 'HOME'));
    if (homeNodes.length > 1) {
      homeNodes.slice(1).forEach(el => el.remove());
    }
    const greenHome = homeNodes[0] || null;
    if (greenHome) {
      greenHome.onclick = function(e){
        e.preventDefault();
        e.stopPropagation();
        window.location.replace('zlina_ready_centrale_pos.html');
      };
      if (greenHome.tagName === 'A') greenHome.setAttribute('href', 'zlina_ready_centrale_pos.html');
    }
  });
})();


document.addEventListener('keydown', function(e){
  if (e.key === 'F5') e.preventDefault();
  if (e.ctrlKey && (e.key === 'r' || e.key === 'R')) e.preventDefault();
  if (e.key === 'Escape') window.location.href = 'home_launcher_pos.html';
}, true);


(function(){
  const opsState = {
    mode: 'normal', // normal | abhol | divers | divers_speisen | rabatt
    noReceipt: false,
    badMode: false
  };

  function txt(el){ return (el && el.textContent || '').replace(/\s+/g,' ').trim().toUpperCase(); }
  function moneyFromDigits(d){
    const s = String(d || '').replace(/\D/g,'');
    if(!s) return 0;
    return Number(s) / 100;
  }
  function moneyTextFromDigits(d){
    const n = moneyFromDigits(d);
    return n.toFixed(2).replace('.', ',');
  }
  function getButtons(){
    const arr = Array.from(document.querySelectorAll('.btn'));
    const map = {};
    arr.forEach(el => {
      const t = txt(el);
      if(!map[t]) map[t] = [];
      map[t].push(el);
    });
    return map;
  }
  function setActive(){
    const map = getButtons();
    const on = (label, flag) => (map[label] || []).forEach(el => el.classList.toggle('ops-active', !!flag));
    on('DIVERS', opsState.mode === 'divers');
    on('DIVERSE SPEISEN', opsState.mode === 'divers_speisen');
    on('RABATT', opsState.mode === 'rabatt');
    on('BED', opsState.badMode);
    on('MODUS', opsState.badMode);
    on('KEINE RG', opsState.noReceipt);
  }
  function displayBuffer(){
    const el = document.getElementById('qtyBuffer');
    if(!el) return;
    if(opsState.mode === 'divers' || opsState.mode === 'divers_speisen' || opsState.mode === 'rabatt'){
      el.textContent = qtyBuffer ? moneyTextFromDigits(qtyBuffer) : '0,00';
    }else{
      el.textContent = qtyBuffer || '1';
    }
  }
  function resetOpsMode(){
    opsState.mode = 'normal';
    qtyBuffer = '';
    displayBuffer();
    setActive();
  }
  function addManual(label, amount){
    if(!Array.isArray(window.cart)) return;
    const value = Number(amount || 0);
    window.cart.push({
      label: label,
      price: value,
      haus: !!window.hausMode,
      wr: !!window.wrMode,
      togo: !!window.togoMode,
      manual: true
    });
    if(typeof window.renderComanda === 'function') window.renderComanda();
  }
  function addDiscount(amount){
    addManual('Rabatt', -Math.abs(Number(amount || 0)));
  }
  function doRgKopie(){
    if(Array.isArray(window.recentOrders) && window.recentOrders.length){
      const order = window.recentOrders[0];
      const lines = Array.isArray(order.lines) ? order.lines.filter(x => !x.storned) : [];
      const food = document.getElementById('foodPrint');
      const drink = document.getElementById('drinkPrint');
      const cash = document.getElementById('cashPrint');
      const overlay = document.getElementById('printOverlay');
      const abhol = String(order.abhol || 0).padStart(3,'0');
      const total = lines.reduce((s,x)=>s+Number(x.price||0),0);

      const body = lines.map(x => (x.label || '') + '    ' + Number(x.price || 0).toFixed(2).replace('.', ',')).join('\n') || '(vuoto)';
      if(food) food.textContent = 'KOPIE\n\n' + body + '\n\nABHOLNUMMER ' + abhol;
      if(drink) drink.textContent = 'KOPIE\n\n' + body + '\n\nABHOLNUMMER ' + abhol;
      if(cash) cash.textContent = 'KASSA KOPIE\n\n' + body + '\n\nTOTALE ' + total.toFixed(2).replace('.', ',') + ' €\nABHOLNUMMER ' + abhol;
      if(overlay) overlay.classList.add('show');
    } else {
      alert('Nessun ordine recente da copiare');
    }
  }

  // override display/buffer logic
  window.updateQtyDisplay = displayBuffer;

  window.qtyKey = function(k){
    if(opsState.mode === 'divers' || opsState.mode === 'divers_speisen' || opsState.mode === 'rabatt'){
      if(k === '00'){
        qtyBuffer = (qtyBuffer || '0') + '00';
      } else {
        qtyBuffer += String(k).replace(/\D/g,'');
      }
      qtyBuffer = qtyBuffer.replace(/^0+(?=\d)/,'');
      if(qtyBuffer.length > 6) qtyBuffer = qtyBuffer.slice(0,6);
      displayBuffer();
      return;
    }
    if(k === '00') qtyBuffer = qtyBuffer ? qtyBuffer + '00' : '100';
    else qtyBuffer += k;
    qtyBuffer = qtyBuffer.replace(/^0+(?=\d)/,'');
    if(qtyBuffer.length > 3) qtyBuffer = qtyBuffer.slice(0,3);
    displayBuffer();
  };

  window.resetQty = function(){
    qtyBuffer = '';
    displayBuffer();
  };

  window.assignAbhol = function(){
    const n = parseInt(qtyBuffer, 10);
    if(!isNaN(n) && n > 0){
      abholNumber = n;
      qtyBuffer = '';
      opsState.mode = 'normal';
      displayBuffer();
      setActive();
      if(typeof window.renderComanda === 'function') window.renderComanda();
    }
  };

  function confirmEnter(){
    if(opsState.mode === 'divers'){
      const amount = moneyFromDigits(qtyBuffer);
      if(amount > 0){
        addManual('Divers', amount);
      }
      resetOpsMode();
      return;
    }
    if(opsState.mode === 'divers_speisen'){
      const amount = moneyFromDigits(qtyBuffer);
      if(amount > 0){
        addManual('Divers Speisen', amount);
      }
      resetOpsMode();
      return;
    }
    if(opsState.mode === 'rabatt'){
      const amount = moneyFromDigits(qtyBuffer);
      if(amount > 0){
        addDiscount(amount);
      }
      resetOpsMode();
      return;
    }
    // default: assign abhol from existing Enter behavior target
    window.assignAbhol();
  }

  document.addEventListener('DOMContentLoaded', function(){
    const btns = Array.from(document.querySelectorAll('.btn'));
    const byText = {};
    btns.forEach(el => {
      const t = txt(el);
      if(!byText[t]) byText[t] = [];
      byText[t].push(el);
    });

    function bind(label, handler){
      (byText[label] || []).forEach(el => {
        el.onclick = function(e){
          e.preventDefault();
          e.stopPropagation();
          handler(el);
          return false;
        };
      });
    }

    bind('DIVERS', function(){
      opsState.mode = 'divers';
      qtyBuffer = '';
      displayBuffer();
      setActive();
    });

    bind('DIVERSE SPEISEN', function(){
      opsState.mode = 'divers_speisen';
      qtyBuffer = '';
      displayBuffer();
      setActive();
    });

    bind('RABATT', function(){
      opsState.mode = 'rabatt';
      qtyBuffer = '';
      displayBuffer();
      setActive();
    });

    bind('BED', function(){
      opsState.badMode = !opsState.badMode;
      setActive();
    });

    bind('MODUS', function(){
      opsState.badMode = !opsState.badMode;
      setActive();
    });

    bind('KEINE RG', function(){
      opsState.noReceipt = !opsState.noReceipt;
      setActive();
    });

    bind('RG KOPIE', function(){
      doRgKopie();
    });

    bind('ENTER', function(){
      confirmEnter();
    });

    // comma key becomes clear in all modes, keep existing visual
    displayBuffer();
    setActive();
  });
})();


let opsMode = 'normal'; // normal | divers | divers_speisen | rabatt
let badMode = false;
let keineRgMode = false;

function opsMoneyFromDigits(d){
  const s = String(d || '').replace(/\D/g,'');
  if(!s) return 0;
  return Number(s) / 100;
}
function opsMoneyTextFromDigits(d){
  return opsMoneyFromDigits(d).toFixed(2).replace('.', ',');
}
function opsUpdateButtons(){
  const map = [
    ['btnBed', badMode],
    ['btnModus', badMode],
    ['btnDivers', opsMode === 'divers'],
    ['btnDiversSpeisen', opsMode === 'divers_speisen'],
    ['btnRabatt', opsMode === 'rabatt'],
    ['btnKeineRg', keineRgMode]
  ];
  map.forEach(([id,on])=>{
    const el = document.getElementById(id);
    if(el) el.classList.toggle('ops-active', !!on);
  });
}
function updateQtyDisplay(){
  const el = document.getElementById('qtyBuffer');
  if(!el) return;
  if(opsMode === 'divers'){
    el.textContent = 'D ' + (qtyBuffer ? opsMoneyTextFromDigits(qtyBuffer) : '0,00');
  } else if(opsMode === 'divers_speisen'){
    el.textContent = 'DS ' + (qtyBuffer ? opsMoneyTextFromDigits(qtyBuffer) : '0,00');
  } else if(opsMode === 'rabatt'){
    el.textContent = 'R ' + (qtyBuffer ? opsMoneyTextFromDigits(qtyBuffer) : '0,00');
  } else {
    el.textContent = qtyBuffer || '1';
  }
}
function qtyKey(k){
  if(opsMode === 'divers' || opsMode === 'divers_speisen' || opsMode === 'rabatt'){
    if(k === '00') qtyBuffer = qtyBuffer ? qtyBuffer + '00' : '000';
    else qtyBuffer += String(k).replace(/\D/g,'');
    qtyBuffer = qtyBuffer.replace(/^0+(?=\d)/,'');
    if(qtyBuffer.length > 6) qtyBuffer = qtyBuffer.slice(0,6);
    updateQtyDisplay();
    return;
  }
  if(k==='00') qtyBuffer=qtyBuffer?qtyBuffer+'00':'100';
  else qtyBuffer+=k;
  qtyBuffer=qtyBuffer.replace(/^0+(?=\d)/,'');
  if(qtyBuffer.length>3) qtyBuffer=qtyBuffer.slice(0,3);
  updateQtyDisplay();
}
function resetQty(){
  qtyBuffer='';
  updateQtyDisplay();
}
function startDiversMode(){
  opsMode = 'divers';
  qtyBuffer = '';
  updateQtyDisplay();
  opsUpdateButtons();
}
function startDiversSpeisenMode(){
  opsMode = 'divers_speisen';
  qtyBuffer = '';
  updateQtyDisplay();
  opsUpdateButtons();
}
function startRabattMode(){
  opsMode = 'rabatt';
  qtyBuffer = '';
  updateQtyDisplay();
  opsUpdateButtons();
}
function toggleBadMode(){
  badMode = !badMode;
  opsUpdateButtons();
}
function toggleKeineRg(){
  keineRgMode = !keineRgMode;
  opsUpdateButtons();
}
function opsAddLine(label, amount){
  const val = Number(amount || 0);
  if(!Array.isArray(cart) || !(val > 0)) return;
  cart.push({
    label: label,
    price: label === 'Rabatt' ? -Math.abs(val) : val,
    haus: !!hausMode,
    wr: !!wrMode,
    togo: !!togoMode,
    manual: true,
    badMode: !!badMode,
    keineRg: !!keineRgMode
  });
  qtyBuffer = '';
  opsMode = 'normal';
  updateQtyDisplay();
  opsUpdateButtons();
  renderComanda();
}
function opsEnter(){
  if(opsMode === 'divers'){
    const amount = opsMoneyFromDigits(qtyBuffer);
    if(amount > 0) opsAddLine('Divers', amount);
    else { opsMode='normal'; updateQtyDisplay(); opsUpdateButtons(); }
    return;
  }
  if(opsMode === 'divers_speisen'){
    const amount = opsMoneyFromDigits(qtyBuffer);
    if(amount > 0) opsAddLine('Diverse speisen', amount);
    else { opsMode='normal'; updateQtyDisplay(); opsUpdateButtons(); }
    return;
  }
  if(opsMode === 'rabatt'){
    const amount = opsMoneyFromDigits(qtyBuffer);
    if(amount > 0) opsAddLine('Rabatt', amount);
    else { opsMode='normal'; updateQtyDisplay(); opsUpdateButtons(); }
    return;
  }
  assignAbhol();
}
function rgKopie(){
  if(!Array.isArray(recentOrders) || !recentOrders.length){
    alert('Nessun ordine recente da copiare');
    return;
  }
  const order = recentOrders[0];
  const lines = Array.isArray(order.lines) ? order.lines.filter(x => !x.storned) : [];
  const total = lines.reduce((s,x)=>s+Number(x.price||0),0);
  const abhol = String(order.abhol || 0).padStart(3,'0');
  const body = lines.map(x => (x.label || '') + '    ' + Number(x.price || 0).toFixed(2).replace('.', ',')).join('\n') || '(vuoto)';
  const food = document.getElementById('foodPrint');
  const drink = document.getElementById('drinkPrint');
  const cash = document.getElementById('cashPrint');
  const overlay = document.getElementById('printOverlay');
  if(food) food.textContent = 'KOPIE\n\n' + body + '\n\nABHOLNUMMER ' + abhol;
  if(drink) drink.textContent = 'KOPIE\n\n' + body + '\n\nABHOLNUMMER ' + abhol;
  if(cash) cash.textContent = 'KASSA KOPIE\n\n' + body + '\n\nTOTALE ' + total.toFixed(2).replace('.', ',') + ' €\nABHOLNUMMER ' + abhol;
  if(overlay) overlay.classList.add('show');
}
document.addEventListener('DOMContentLoaded', function(){
  updateQtyDisplay();
  opsUpdateButtons();
});


document.addEventListener('DOMContentLoaded', function(){
  ['wrBtn','btnBed','btnModus','btnDivers','btnRgKopie','btnDiversSpeisen','btnRabatt','btnKeineRg'].forEach(id=>{
    if(!document.getElementById(id)){
      const stub=document.createElement('div');
      stub.id=id;
      stub.style.display='none';
      document.body.appendChild(stub);
    }
  });
});


let __kdcWin = null;
let __zmcWin = null;

function openKDCWindow(){
  const url = 'kdc_kiosk_ready_home_checked_pos.html';
  if (__kdcWin && !__kdcWin.closed) {
    __kdcWin.focus();
    return;
  }
  __kdcWin = window.open(url, 'KDC_MONITOR', 'width=1400,height=900');
  if (__kdcWin) __kdcWin.focus();
}

function openZMCWindow(){
  const url = 'zmc_kiosk_home_checked_pos.html';
  if (__zmcWin && !__zmcWin.closed) {
    __zmcWin.focus();
    return;
  }
  __zmcWin = window.open(url, 'ZMC_MONITOR', 'width=1400,height=900');
  if (__zmcWin) __zmcWin.focus();
}


(function(){
  if(window.__POS_REALTIME_BROADCAST_FAST__) return;
  window.__POS_REALTIME_BROADCAST_FAST__ = true;

  var bc = null;
  try{ bc = new BroadcastChannel('zlina-pos-realtime'); }catch(e){}

  function ping(){
    try{ localStorage.setItem('zlina_realtime_ping', String(Date.now())); }catch(e){}
    try{ if(bc) bc.postMessage({type:'orders-updated', t:Date.now()}); }catch(e){}
  }

  try{
    var oldSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k, v){
      var r = oldSetItem(k, v);
      try{
        var key = String(k).toLowerCase();
        if(key !== 'zlina_realtime_ping' && (key.includes('zlina') || key.includes('kdc') || key.includes('order') || key.includes('comanda') || key.includes('marina') || key.includes('recent'))){
          setTimeout(ping, 0);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}

  function wrap(name){
    try{
      if(typeof window[name] !== 'function' || window[name].__rtWrapped) return;
      var old = window[name];
      window[name] = function(){
        var res = old.apply(this, arguments);
        setTimeout(ping, 0);
        setTimeout(ping, 120);
        return res;
      };
      window[name].__rtWrapped = true;
    }catch(e){}
  }

  setTimeout(function(){
    [
      'sendToKDC','sendOrderToKDC','inviaComanda','erogaComanda','stampaComanda',
      'printKitchen','confirmOrder','confermaComanda','incassaBar','renderComanda'
    ].forEach(wrap);
  }, 200);

  window.zlinaRealtimePing = ping;
})();


(function(){
  if(window.__STORNO_MULTI_ARTICOLI_FIX__) return;
  window.__STORNO_MULTI_ARTICOLI_FIX__ = true;

  function getQty(){
    try{
      var raw = '';
      if(typeof qtyBuffer !== 'undefined') raw = qtyBuffer;
      else if(window.qtyBuffer) raw = window.qtyBuffer;
      var n = parseInt(String(raw || '').replace(/\D/g,''), 10);
      return (!isNaN(n) && n > 0) ? n : 1;
    }catch(e){ return 1; }
  }

  function clearQty(){
    try{ qtyBuffer = ''; }catch(e){}
    try{ window.qtyBuffer = ''; }catch(e){}
    try{ if(typeof updateQtyDisplay === 'function') updateQtyDisplay(); }catch(e){}
  }

  // Funzione centrale storno multi: sostituisce lo storno singolo solo quando serve.
  function stornMultiIndex(i){
    try{
      if(i < 0 || typeof groupedRows === 'undefined' || !groupedRows || !groupedRows[i]) return false;

      var grp = groupedRows[i];
      var q = Math.min(getQty(), grp.indices.length);
      var removeSet = new Set(grp.indices.slice(-q));

      cart = cart.filter(function(_, idx){ return !removeSet.has(idx); });

      selectedGroupIndex = -1;
      stornMode = false;
      clearQty();

      if(typeof renderComanda === 'function') renderComanda();
      return true;
    }catch(e){
      return false;
    }
  }

  // Sostituisce la funzione chiamata quando tocchi una riga in modalità storno.
  try{
    stornGroupedRowByIndex = function(i){ stornMultiIndex(i); };
    window.stornGroupedRowByIndex = stornGroupedRowByIndex;
  }catch(e){
    window.stornGroupedRowByIndex = function(i){ stornMultiIndex(i); };
  }

  // Ripristino del bottone STORN: deve sempre attivarsi.
  // Se una riga è già selezionata, STORN esegue lo storno multi su quella riga.
  try{
    toggleStornMode = function(){
      if(typeof selectedGroupIndex !== 'undefined' && selectedGroupIndex !== -1){
        stornMultiIndex(selectedGroupIndex);
        return;
      }
      stornMode = !stornMode;
      selectedGroupIndex = -1;
      if(typeof renderComanda === 'function') renderComanda();
    };
    window.toggleStornMode = toggleStornMode;
  }catch(e){
    window.toggleStornMode = function(){
      try{
        if(window.selectedGroupIndex !== -1){
          stornMultiIndex(window.selectedGroupIndex);
          return;
        }
        window.stornMode = !window.stornMode;
        window.selectedGroupIndex = -1;
        if(typeof window.renderComanda === 'function') window.renderComanda();
      }catch(err){}
    };
  }

  // Aggancio diretto al bottone, anche se l'onclick HTML non prende la funzione giusta.
  function bindStornButton(){
    var buttons = Array.prototype.slice.call(document.querySelectorAll('button,div'));
    buttons.forEach(function(el){
      var txt = (el.textContent || '').trim().toLowerCase();
      if(txt === 'storn'){
        el.onclick = function(ev){
          if(ev) ev.preventDefault();
          window.toggleStornMode();
          return false;
        };
        el.style.cursor = 'pointer';
      }
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', bindStornButton);
  }else{
    bindStornButton();
  }
  setTimeout(bindStornButton, 300);
})();


(function(){
  const K='marina_inventory_products_v1', KC='marina_inventory_categories_v1', KO='marina_admin_menu_overrides_v1', KCO='marina_admin_category_overrides_v1';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const catKey=v=>{const n=norm(v).replace(/\s+/g,'');const map={getranke:'GETRAENKE',getraenke:'GETRAENKE',bevande:'GETRAENKE',bibite:'GETRAENKE',fischbrotchen:'FISCHBROETCHEN',fischbroetchen:'FISCHBROETCHEN',paninipesce:'FISCHBROETCHEN',backwaren:'BACKWAREN',pizza:'PIZZA',pizze:'PIZZA',snacks:'SNACKS',speisen:'SPEISEN',ristorante:'SPEISEN',cibo:'SPEISEN',kuchen:'KUCHEN',torte:'KUCHEN',dolci:'KUCHEN',eis:'EIS',gelati:'EIS',langnese:'LANGNESE'};return map[n]||String(v||'').trim().toUpperCase().replace(/\s+/g,'_');};
  const prettyCat=id=>{const c=(window.CATS||[]).find(x=>String(x.id)===String(id));return c?(String(c.label||id).replace(/<br>/g,' ')):String(id||'');};
  const displayName=s=>String(s||'').replace(/\n/g,' ').trim();
  const buttonName=s=>String(s||'').trim().replace(/\s+/g,' ');
  const matchKey=(name,cat)=>catKey(cat)+'|'+norm(name);
  let currentSku='';
  function load(key,fb){try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fb));}catch(e){return fb;}}
  function products(){try{return (window.marinaInventoryProducts?window.marinaInventoryProducts():load(K,[]))||[];}catch(e){return load(K,[]);}}
  function setProducts(list){try{if(window.marinaInventorySetProducts)window.marinaInventorySetProducts(list);else localStorage.setItem(K,JSON.stringify(list));}catch(e){localStorage.setItem(K,JSON.stringify(list));}localStorage.setItem('marina_inventory_ping',String(Date.now()));refreshAll();}
  function categories(){return load(KC,[]);} function setCategories(list){localStorage.setItem(KC,JSON.stringify(list));localStorage.setItem('marina_inventory_ping',String(Date.now()));refreshAll();}
  function overrides(){return load(KO,{});} function setOverrides(v){localStorage.setItem(KO,JSON.stringify(v||{}));}
  function catOverrides(){return load(KCO,{});} function setCatOverrides(v){localStorage.setItem(KCO,JSON.stringify(v||{}));}
  function refreshAll(){try{if(window.marinaInventoryRenderAll)window.marinaInventoryRenderAll();}catch(e){}try{if(window.renderGrid)window.renderGrid();}catch(e){}try{if(window.renderCats)window.renderCats();}catch(e){}}
  function findProductByMenu(label,cat){const key=matchKey(label,cat);const list=products();let p=list.find(x=>String(x.matchKey||'')===key)||list.find(x=>matchKey(x.menuName||x.name,x.menuCategory||x.category)===key);if(!p){const n=norm(label);const same=list.filter(x=>norm(x.menuName||x.name)===n);if(same.length===1)p=same[0];}return p||null;}
  window.marinaAdminIsMenuHidden=function(label,cat){const p=findProductByMenu(label,cat);return !!(p&&p.active===false);};
  function ensurePrice(cat,name,price){if(!window.PRICES)return;window.PRICES[cat]=window.PRICES[cat]||{};window.PRICES[cat][name]=Number(price||0);}
  function removePrice(cat,name){try{if(window.PRICES&&window.PRICES[cat]&&Object.prototype.hasOwnProperty.call(window.PRICES[cat],name))delete window.PRICES[cat][name];}catch(e){}}
  function renameInLayout(oldCat,oldName,newCat,newName){if(!window.LAYOUTS)return;oldCat=catKey(oldCat);newCat=catKey(newCat||oldCat);oldName=buttonName(oldName);newName=buttonName(newName||oldName);let moved=false;const oldLayout=window.LAYOUTS[oldCat]||[];oldLayout.forEach(spec=>{if(spec&&displayName(spec[0])===oldName){spec[0]=newName;moved=true;}});if(!moved){Object.keys(window.LAYOUTS).forEach(cat=>{(window.LAYOUTS[cat]||[]).forEach(spec=>{if(spec&&displayName(spec[0])===oldName){spec[0]=newName;moved=true;}});});}
    if(newCat!==oldCat){window.LAYOUTS[newCat]=window.LAYOUTS[newCat]||[];let existing=false;(window.LAYOUTS[newCat]||[]).forEach(spec=>{if(spec&&displayName(spec[0])===newName)existing=true;});if(!existing){let target=window.LAYOUTS[newCat].find(spec=>!spec||!spec[0]);if(target){target[0]=newName;target[1]=target[1]||'white';}else window.LAYOUTS[newCat].push([newName,'white']);}oldLayout.forEach(spec=>{if(spec&&displayName(spec[0])===newName)spec[0]='';});}
  }
  function applyOneOverride(o){try{if(!o)return;const oldCat=catKey(o.oldMenuCategory||o.menuCategory);const newCat=catKey(o.menuCategory||oldCat);const oldName=buttonName(o.oldMenuName||o.menuName);const newName=buttonName(o.menuName||oldName);renameInLayout(oldCat,oldName,newCat,newName);removePrice(oldCat,oldName);ensurePrice(newCat,newName,Number(o.price||0));}catch(e){}}
  function applyCategoryOverrides(){try{const os=catOverrides();Object.keys(os).forEach(raw=>{const label=os[raw];const id=catKey(raw);const c=(window.CATS||[]).find(x=>String(x.id)===String(id)||String(x.label)===String(raw));if(c)c.label=label;});}catch(e){}}
  function applyOverrides(){applyCategoryOverrides();const os=overrides();Object.keys(os).forEach(k=>applyOneOverride(os[k]));}
  window.marinaAdminApplyOverrides=applyOverrides;
  function open(){applyOverrides();$('adminLightOverlay').classList.add('open');renderAdmin();}
  function close(){$('adminLightOverlay').classList.remove('open');}
  function categoryList(){const fromProducts=[...new Set(products().map(p=>String(p.category||'').trim()).filter(Boolean))];const fromCats=categories().map(c=>String(c.display||c.raw||'').trim()).filter(Boolean);const pos=(window.CATS||[]).map(c=>String(c.label||c.id||'').replace(/<br>/g,' ').trim()).filter(Boolean);return [...new Set([...fromProducts,...fromCats,...pos])].sort((a,b)=>a.localeCompare(b));}
  function renderAdmin(){applyOverrides();renderCatFilters();renderList();if(currentSku)fill(currentSku);else{const first=products()[0];if(first)fill(first.sku);}}
  function renderCatFilters(){const cats=categoryList();const f=$('adminLightCategoryFilter'), cs=$('adminCategorySelect');const prev=f.value||'all';f.innerHTML='<option value="all">Tutte le categorie</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');f.value=cats.includes(prev)?prev:'all';const regs=[...(window.CATS||[]).map(c=>({raw:c.id,display:String(c.label||c.id).replace(/<br>/g,' ')})),...categories()].filter((v,i,a)=>a.findIndex(x=>String(x.raw)===String(v.raw))===i);cs.innerHTML='<option value="">Seleziona categoria</option>'+regs.map(c=>`<option value="${esc(c.raw)}">${esc(c.raw)} → ${esc(c.display||c.raw)}</option>`).join('');}
  function filtered(){let list=products().slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));const q=norm($('adminLightSearch').value);const c=$('adminLightCategoryFilter').value;if(q)list=list.filter(p=>norm([p.sku,p.name,p.menuName,p.category,p.menuCategory,p.supplier,p.type,p.tipologia,p.technicalSheet].join(' ')).includes(q));if(c&&c!=='all')list=list.filter(p=>String(p.category||'')===c||String(p.menuCategory||'')===c||prettyCat(p.menuCategory)===c);return list;}
  function renderList(){const host=$('adminLightList');const list=filtered();host.innerHTML=list.map(p=>`<div class="adminLightItem ${String(p.sku)===String(currentSku)?'sel':''}" data-sku="${esc(p.sku)}"><b>${esc(p.name)}</b>${p.active===false?'<span class="adminLightBadge off">nascosto</span>':'<span class="adminLightBadge on">attivo</span>'}<div class="adminLightMuted">${esc(p.sku)} • ${esc(p.category||prettyCat(p.menuCategory)||'—')} • ${esc(p.type||p.tipologia||'')} • ${Number(p.price||0).toFixed(2)} € • stock ${esc(p.qty||0)}</div></div>`).join('')||'<div class="adminLightMuted">Nessun prodotto</div>';host.querySelectorAll('[data-sku]').forEach(el=>el.onclick=()=>fill(el.dataset.sku));}
  function fill(sku){const p=products().find(x=>String(x.sku)===String(sku));if(!p)return;currentSku=p.sku;$('adminEditSku').value=p.sku||'';$('adminEditName').value=p.menuName||p.name||'';$('adminEditCategory').value=p.category||prettyCat(p.menuCategory)||'';$('adminEditMenuCategory').value=p.menuCategory||catKey(p.category)||'';$('adminEditSupplier').value=p.supplier||'';$('adminEditPrice').value=Number(p.price||0);$('adminEditCost').value=Number(p.cost||p.avgCost||p.lastCost||0);$('adminEditQty').value=Number(p.qty||0);$('adminEditMin').value=Number(p.min||0);$('adminEditUnit').value=p.unit||'pz';$('adminEditType').value=p.type||p.tipologia||'';$('adminEditTechnical').value=p.technicalSheet||p.schedaTecnica||p.noteTecniche||'';$('adminEditActive').checked=p.active!==false;renderList();}
  function readForm(old){const visibleName=buttonName($('adminEditName').value);const catDisplay=$('adminEditCategory').value.trim();const menuCat=catKey($('adminEditMenuCategory').value.trim()||(old&&old.menuCategory)||catDisplay);return{sku:$('adminEditSku').value.trim().toUpperCase(),name:visibleName,menuName:visibleName,category:catDisplay||prettyCat(menuCat),menuCategory:menuCat,supplier:$('adminEditSupplier').value.trim(),price:Number($('adminEditPrice').value||0),cost:Number($('adminEditCost').value||0),avgCost:Number($('adminEditCost').value||0),qty:Number($('adminEditQty').value||0),min:Number($('adminEditMin').value||0),unit:$('adminEditUnit').value.trim()||'pz',type:$('adminEditType').value.trim(),tipologia:$('adminEditType').value.trim(),technicalSheet:$('adminEditTechnical').value.trim(),schedaTecnica:$('adminEditTechnical').value.trim(),active:$('adminEditActive').checked};}
  function saveProduct(){let list=products().slice();const old=list.find(x=>String(x.sku)===String(currentSku));const rec=readForm(old);if(!rec.sku||!rec.name){alert('Inserisci almeno SKU e nome prodotto');return;}rec.matchKey=matchKey(rec.menuName||rec.name,rec.menuCategory||rec.category);const idx=list.findIndex(x=>String(x.sku)===String(currentSku||rec.sku));if(idx>=0)list[idx]={...list[idx],...rec};else list.push(rec);
    const oldName=(old&& (old.menuName||old.name)) || rec.menuName; const oldCat=(old&& (old.menuCategory||old.category)) || rec.menuCategory;
    const os=overrides(); os[rec.sku]={sku:rec.sku,oldMenuName:oldName,oldMenuCategory:oldCat,menuName:rec.menuName,menuCategory:rec.menuCategory,price:rec.price,applyMenu:true}; setOverrides(os); applyOneOverride(os[rec.sku]);
    currentSku=rec.sku;setProducts(list);renderAdmin();alert('Salvato ovunque: POS, ricevuta e magazzino aggiornati');}
  function newProduct(){currentSku='';['adminEditSku','adminEditName','adminEditCategory','adminEditMenuCategory','adminEditSupplier','adminEditType','adminEditTechnical'].forEach(id=>$(id).value='');['adminEditPrice','adminEditCost','adminEditQty','adminEditMin'].forEach(id=>$(id).value='0');$('adminEditUnit').value='pz';$('adminEditActive').checked=true;}
  function duplicate(){const p=products().find(x=>String(x.sku)===String(currentSku));if(!p)return;const copy={...p,sku:(p.sku||'SKU')+'-COPY',name:(p.name||'Prodotto')+' copia',menuName:(p.menuName||p.name||'Prodotto')+' copia',qty:0};let list=products().slice();list.push(copy);currentSku=copy.sku;setProducts(list);renderAdmin();}
  function del(){if(!currentSku)return;if(!confirm('Eliminare/nascondere prodotto '+currentSku+'? OK = elimina davvero'))return;setProducts(products().filter(p=>String(p.sku)!==String(currentSku)));currentSku='';renderAdmin();}
  function saveCategory(){const raw=$('adminCategorySelect').value;const disp=$('adminCategoryDisplay').value.trim();if(!raw||!disp){alert('Seleziona categoria e inserisci nuovo nome');return;}const rawId=catKey(raw);let plist=products().map(p=>{const pc=catKey(p.menuCategory||p.category);if(pc===rawId||String(p.category)===String(raw)){return{...p,category:disp};}return p;});let clist=categories().slice();const idx=clist.findIndex(c=>catKey(c.raw)===rawId||String(c.raw)===String(raw));const rec={raw:rawId,display:disp,updatedAt:new Date().toISOString()};if(idx>=0)clist[idx]={...clist[idx],...rec};else clist.push(rec);const co=catOverrides();co[rawId]=disp;setCatOverrides(co);setCategories(clist);setProducts(plist);applyCategoryOverrides();renderAdmin();alert('Categoria salvata ovunque');}
  document.addEventListener('DOMContentLoaded',function(){applyOverrides();const b=$('zl-admin-open');if(b)b.addEventListener('click',open);const closeBtn=$('adminLightClose');if(closeBtn)closeBtn.addEventListener('click',close);$('adminLightOverlay')&&$('adminLightOverlay').addEventListener('click',e=>{if(e.target.id==='adminLightOverlay')close();});['adminLightSearch','adminLightCategoryFilter'].forEach(id=>{const el=$(id);if(el)el.addEventListener(id==='adminLightSearch'?'input':'change',renderList);});$('adminSaveProduct')&&$('adminSaveProduct').addEventListener('click',saveProduct);$('adminNewProduct')&&$('adminNewProduct').addEventListener('click',newProduct);$('adminDuplicateProduct')&&$('adminDuplicateProduct').addEventListener('click',duplicate);$('adminDeleteProduct')&&$('adminDeleteProduct').addEventListener('click',del);$('adminCategorySelect')&&$('adminCategorySelect').addEventListener('change',function(){const val=this.value;let label='';const c=(window.CATS||[]).find(x=>String(x.id)===String(val));if(c)label=String(c.label||val).replace(/<br>/g,' ');const r=categories().find(x=>catKey(x.raw)===catKey(val));if(r)label=r.display||label;$('adminCategoryDisplay').value=label;});$('adminSaveCategory')&&$('adminSaveCategory').addEventListener('click',saveCategory);setTimeout(function(){applyOverrides();refreshAll();},100);});
})();


(function(){
  const K_TABLES='marina_sala_tables_v1';
  const K_ORDERS='marina_sala_orders_v1';
  let activeTable = localStorage.getItem('marina_sala_active_table') || '';
  let editMode=false, dragId=null, dragDx=0, dragDy=0, loadingTable=false;
  const DEFAULT_TABLES=[
    {id:'T01',x:105,y:145,seats:2,zone:'Finestra'},{id:'T02',x:190,y:125,seats:2,zone:'Finestra'},{id:'T03',x:280,y:110,seats:4,zone:'Finestra'},{id:'T04',x:375,y:105,seats:2,zone:'Finestra'},{id:'T05',x:470,y:105,seats:4,zone:'Finestra'},{id:'T06',x:565,y:110,seats:2,zone:'Finestra'},{id:'T07',x:660,y:125,seats:4,zone:'Finestra'},{id:'T08',x:755,y:145,seats:2,zone:'Finestra'},{id:'T09',x:845,y:175,seats:4,zone:'Finestra'},
    {id:'T10',x:185,y:305,seats:2,zone:'Centro'},{id:'T11',x:300,y:295,seats:4,zone:'Centro'},{id:'T12',x:415,y:295,seats:2,zone:'Centro'},{id:'T13',x:250,y:385,seats:4,zone:'Centro'},{id:'T14',x:365,y:385,seats:2,zone:'Centro'},{id:'T15',x:480,y:385,seats:4,zone:'Centro'},
    {id:'T16',x:185,y:535,seats:2,zone:'Interno'},{id:'T17',x:300,y:535,seats:4,zone:'Interno'},{id:'T18',x:415,y:535,seats:2,zone:'Interno'},{id:'T19',x:530,y:535,seats:4,zone:'Interno'},
    {id:'D01',x:930,y:385,seats:6,zone:'Divano'},{id:'D02',x:1030,y:385,seats:6,zone:'Divano'},{id:'D03',x:930,y:475,seats:6,zone:'Divano'},{id:'D04',x:1030,y:475,seats:6,zone:'Divano'}
  ];
  function load(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v));}
  function tables(){let t=load(K_TABLES,null); if(!Array.isArray(t)||!t.length){t=DEFAULT_TABLES; save(K_TABLES,t);} return t;}
  function setTables(t){save(K_TABLES,t||[]);}
  function orders(){return load(K_ORDERS,{});}
  function setOrders(o){save(K_ORDERS,o||{});}
  function money(v){try{return euro(v);}catch(e){return Number(v||0).toFixed(2).replace('.',',');}}
  function orderTotal(list){return (list||[]).reduce((s,x)=>s+((x&&x.haus)?0:Number(x&&x.price||0)),0);}
  function cloneCart(){try{return JSON.parse(JSON.stringify(window.cart||cart||[]));}catch(e){return [];}}
  function setCart(list){try{cart=Array.isArray(list)?JSON.parse(JSON.stringify(list)):[];}catch(e){cart=[];}}
  function saveCurrentTable(){
    if(loadingTable) return;
    if(!activeTable) return;
    const o=orders();
    const lines=cloneCart();
    const old=o[activeTable]||{};
    const oldHasOrder=(old.lines&&old.lines.length)||(old.openLines&&old.openLines.length)||(old.sentLines&&old.sentLines.length)||(old.sentLinesV142&&old.sentLinesV142.length)||(old.sentLinesV143&&old.sentLinesV143.length)||(old.sentLinesV151&&old.sentLinesV151.length)||old.sentAt||old.sentAtV143||old.sentAtV151;
    if(lines.length){
      // v15.2 LOGICA ZLINA: il carrello NON è lo storico del tavolo.
      // Se il tavolo ha già comande inviate, le righe nuove restano in pendingLines
      // e verranno inviate come FASE successiva; il conto storico resta in old.lines.
      if(oldHasOrder){
        o[activeTable]={...old,id:activeTable,status:old.status==='conto'?'conto':'occupato',pendingLines:lines,updatedAt:new Date().toISOString()};
      } else {
        o[activeTable]={...old,id:activeTable,status:'occupato',lines:[],pendingLines:lines,updatedAt:new Date().toISOString()};
      }
    } else if(oldHasOrder){
      // NON liberare automaticamente un tavolo già inviato.
      const keep={...old,id:activeTable,status:old.status||'occupato',updatedAt:new Date().toISOString()};
      delete keep.pendingLines;
      o[activeTable]=keep;
    } else {
      delete o[activeTable];
    }
    setOrders(o);
  }
  function loadTable(id){
    saveCurrentTable();
    activeTable=id;
    localStorage.setItem('marina_sala_active_table',id||'');
    const o=orders();
    loadingTable=true;
    // v15.2: entrando in un tavolo già inviato il carrello resta vuoto.
    // Si carica solo una bozza pending non ancora inviata, mai lo storico old.lines.
    setCart((o[id]&&o[id].pendingLines)||[]);
    loadingTable=false;
    try{renderComanda();}catch(e){}
    updateSalaHeader();
    renderSala();
  }
  function tableStatus(id){
    const o=orders()[id];
    const hasLocal=!!(o&&((o.lines||[]).length||(o.pendingLines||[]).length||(o.openLines||[]).length||(o.sentLines||[]).length||(o.sentLinesV142||[]).length||(o.sentLinesV143||[]).length||(o.sentLinesV151||[]).length));
    if(!hasLocal) return 'libero';
    if(o.status==='conto'||o.contoRequested===true) return 'conto';
    // v14.9: colori ispirati a Zlina: nuovo/preparazione/pronto/servito/conto.
    try{
      const all=[];
      ['zlina_kds','kdc_orders_v142'].forEach(k=>{ const arr=load(k,[]); if(Array.isArray(arr)) all.push(...arr); });
      const rel=all.filter(x=>String(x&&(x.table||x.salaTable||x.label||'')).trim()===String(id));
      if(rel.length){
        const sts=rel.map(x=>String(x.status||'new').toLowerCase());
        if(sts.some(x=>x==='new')) return 'nuovo';
        if(sts.some(x=>x==='preparing'||x==='preparazione')) return 'preparazione';
        if(sts.some(x=>x==='ready'||x==='pronto')) return 'pronto';
        if(sts.every(x=>x==='served'||x==='done'||x==='servito')) return 'servito';
      }
    }catch(e){}
    return 'occupato';
  }
  function updateSalaHeader(){ const v=document.getElementById('abholPanelValue'); const d=document.getElementById('abholPanelDisplay'); if(d&&v){ if(activeTable){ d.innerHTML='TAVOLO <span id="abholPanelValue" style="margin-left:14px">'+activeTable+'</span>'; } else { d.innerHTML='ABHOLNUMMER <span id="abholPanelValue" style="margin-left:14px">'+(window.abholNumber||abholNumber||0)+'</span>'; } } const lab=document.getElementById('salaActiveLabel'); if(lab) lab.textContent=activeTable||'Nessuno'; const inf=document.getElementById('salaActiveInfo'); if(inf){ const o=orders()[activeTable]||{}; const n=(o.lines||[]).length; inf.textContent=activeTable ? (n+' righe • '+money(orderTotal(o.lines))+' €') : 'Seleziona un tavolo per aprire/continuare ordine.'; } }
  function fillTableForm(t){ const $=id=>document.getElementById(id); if(!t) return; $('salaEditId').value=t.id||''; $('salaEditSeats').value=t.seats||2; $('salaEditZone').value=t.zone||''; $('salaEditNote').value=t.note||''; }
  window.openSalaRistorante=function(){ saveCurrentTable(); document.getElementById('salaRistoranteOverlay').classList.add('open'); renderSala(); updateSalaHeader(); };
  window.closeSalaRistorante=function(){ saveCurrentTable(); document.getElementById('salaRistoranteOverlay').classList.remove('open'); };
  window.salaToggleEdit=function(){ editMode=!editMode; const b=document.getElementById('salaEditBtn'); if(b) b.textContent=editMode?'Fine modifica':'Modifica layout'; renderSala(); };
  window.salaSalvaLayout=function(){ saveCurrentTable(); setTables(tables()); alert('Sala salvata'); renderSala(); };
  window.salaNuovoTavolo=function(){ const t=tables(); let n=1; while(t.some(x=>x.id==='N'+String(n).padStart(2,'0'))) n++; const nt={id:'N'+String(n).padStart(2,'0'),x:620,y:540,seats:2,zone:'Nuovo'}; t.push(nt); setTables(t); activeTable=nt.id; fillTableForm(nt); renderSala(); };
  window.salaSalvaTavolo=function(){ const $=id=>document.getElementById(id); const old=activeTable; const id=String($('salaEditId').value||'').trim().toUpperCase(); if(!id){alert('ID tavolo obbligatorio');return;} const t=tables(); let idx=t.findIndex(x=>x.id===old); if(idx<0) idx=t.findIndex(x=>x.id===id); const rec={...(idx>=0?t[idx]:{}),id,seats:Number($('salaEditSeats').value||2),zone:$('salaEditZone').value||'Sala',note:$('salaEditNote').value||'',x:(idx>=0?t[idx].x:620),y:(idx>=0?t[idx].y:540)}; if(idx>=0) t[idx]=rec; else t.push(rec); if(old&&old!==id){ const o=orders(); if(o[old]){o[id]=o[old]; delete o[old]; setOrders(o);} } activeTable=id; localStorage.setItem('marina_sala_active_table',id); setTables(t); renderSala(); updateSalaHeader(); };
  window.salaEliminaTavolo=function(){ if(!activeTable) return; if(!confirm('Eliminare tavolo '+activeTable+'?')) return; setTables(tables().filter(x=>x.id!==activeTable)); const o=orders(); delete o[activeTable]; setOrders(o); activeTable=''; setCart([]); try{renderComanda();}catch(e){} renderSala(); updateSalaHeader(); };
  window.salaSetConto=function(){ if(!activeTable) return; saveCurrentTable(); const o=orders(); if(o[activeTable]){o[activeTable].status='conto'; setOrders(o);} renderSala(); updateSalaHeader(); };
  window.salaLiberaTavolo=function(){ if(!activeTable) return; if(!confirm('Liberare '+activeTable+' e svuotare ordine?')) return; const o=orders(); delete o[activeTable]; setOrders(o); setCart([]); try{renderComanda();}catch(e){} renderSala(); updateSalaHeader(); };
  window.renderSala=function(){ const map=document.getElementById('salaMap'); if(!map) return; map.querySelectorAll('.salaTable').forEach(x=>x.remove()); const ord=orders(); tables().forEach(t=>{ const el=document.createElement('div'); const st=tableStatus(t.id); el.className='salaTable '+st+(t.id===activeTable?' attivo':''); el.style.left=(t.x||0)+'px'; el.style.top=(t.y||0)+'px'; const rec=ord[t.id]||{}; const lines=[].concat(rec.lines||[], rec.pendingLines||[]); el.innerHTML='<div>'+t.id+'<small>'+((t.seats||2)+' posti')+'</small>'+(lines.length?'<small>'+money(orderTotal(lines))+' €</small>':'')+'</div>'; el.onclick=()=>{ if(!editMode) loadTable(t.id); else {activeTable=t.id; fillTableForm(t); renderSala(); updateSalaHeader();} }; el.onpointerdown=(ev)=>{ if(!editMode) return; dragId=t.id; const r=map.getBoundingClientRect(); dragDx=ev.clientX-r.left-(t.x||0); dragDy=ev.clientY-r.top-(t.y||0); el.setPointerCapture(ev.pointerId); }; el.onpointermove=(ev)=>{ if(!editMode||dragId!==t.id) return; const r=map.getBoundingClientRect(); t.x=Math.max(0,Math.min(r.width-80,ev.clientX-r.left-dragDx)); t.y=Math.max(0,Math.min(r.height-65,ev.clientY-r.top-dragDy)); el.style.left=t.x+'px'; el.style.top=t.y+'px'; }; el.onpointerup=()=>{ if(dragId===t.id){dragId=null; setTables(tables());} }; map.appendChild(el); }); const list=document.getElementById('salaOrderList'); if(list){ const rec=orders()[activeTable]||{}; const lines=[].concat(rec.lines||[], rec.pendingLines||cloneCart()||[]); list.innerHTML=lines.length?lines.map(x=>'<div class="salaListRow"><span>'+String(x.label||x.name||'')+'</span><b>'+money(x.price||0)+'</b></div>').join(''):'<div class="salaMuted">Ordine vuoto</div>'; } const tt=tables().find(x=>x.id===activeTable); if(tt) fillTableForm(tt); };
  // Patch functions without touching POS flow
  window.marinaSalaAPI = {
    getActive:function(){return activeTable || localStorage.getItem('marina_sala_active_table') || '';},
    setActive:function(id){activeTable=id||''; localStorage.setItem('marina_sala_active_table',activeTable); updateSalaHeader(); renderSala();},
    clearActive:function(){activeTable=''; localStorage.setItem('marina_sala_active_table',''); updateSalaHeader(); renderSala();},
    getOrders:function(){return orders();},
    setOrders:function(o){setOrders(o);},
    getOrder:function(id){return orders()[id]||null;},
    setOrder:function(id,order){const o=orders(); if(order){o[id]=order;} else {delete o[id];} setOrders(o); renderSala(); updateSalaHeader();},
    saveCurrent:function(){saveCurrentTable();},
    render:function(){renderSala(); updateSalaHeader();},
    money:money,
    orderTotal:orderTotal
  };
  const oldRender=window.renderComanda; if(typeof oldRender==='function'){ window.renderComanda=function(){ const r=oldRender.apply(this,arguments); updateSalaHeader(); if(activeTable&&!loadingTable) saveCurrentTable(); return r; }; }
  const oldConfirm=window.confirmIncassoBar; if(typeof oldConfirm==='function'){ window.confirmIncassoBar=function(){ const tid=activeTable; const r=oldConfirm.apply(this,arguments); if(tid){ const o=orders(); delete o[tid]; setOrders(o); activeTable=''; localStorage.setItem('marina_sala_active_table',''); updateSalaHeader(); renderSala(); } return r; }; }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(function(){ updateSalaHeader(); renderSala(); },300); });
})();


(function(){
  if(window.__SALA_V139_FIX__) return;
  window.__SALA_V139_FIX__ = true;

  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function normLineName(x){ return String((x && (x.label || x.name)) || '').replace(/\s+/g,' ').trim(); }
  function lineKey(x){ return [normLineName(x), Number((x&&x.price)||0).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function cartSignature(lines){
    const m = new Map();
    (lines||[]).forEach(x=>{ const k=lineKey(x); m.set(k,(m.get(k)||0)+Number((x&&x.qty)||1)); });
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function diffLines(current, alreadySent){
    const remain = new Map();
    (alreadySent||[]).forEach(x=>{ const k=lineKey(x); remain.set(k,(remain.get(k)||0)+Number((x&&x.qty)||1)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x);
      const left=remain.get(k)||0;
      if(left>0){ remain.set(k,left-Number((x&&x.qty)||1)); }
      else out.push(x);
    });
    return out;
  }
  function getCart(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCartSafe(lines){ try{ cart = clone(lines); window.cart = cart; }catch(e){} try{ renderComanda(); }catch(e){} }
  function resetWorkModesKeepTable(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function buildAndShowPrint(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }

  const oldIncassaBar = window.incassaBar;
  window.incassaBar = function(){
    const api = window.marinaSalaAPI;
    const tid = api && api.getActive ? String(api.getActive()||'').trim() : String(localStorage.getItem('marina_sala_active_table')||'').trim();
    const current = getCart();
    if(!tid || !current.length){
      return oldIncassaBar ? oldIncassaBar.apply(this, arguments) : undefined;
    }

    const existing = (api && api.getOrder) ? (api.getOrder(tid) || {}) : {};
    const currentSig = cartSignature(current);
    const sentSig = String(existing.sentSignature || '');

    // Se il tavolo è già stato mandato e non ci sono nuove righe, Bar = incasso/chiusura conto.
    if(existing.sentAt && sentSig && sentSig === currentSig){
      window.__salaCheckoutTable = tid;
      buildAndShowPrint();
      return;
    }

    // Altrimenti Bar = INVIA COMANDA al tavolo: manda solo le nuove righe, poi svuota il carrello.
    const sentLines = Array.isArray(existing.sentLines) ? existing.sentLines : [];
    const delta = diffLines(current, sentLines);
    if(!delta.length){
      window.__salaCheckoutTable = tid;
      buildAndShowPrint();
      return;
    }

    const fullOrder = {
      ...existing,
      id: tid,
      status: 'occupato',
      lines: clone(current),
      sentLines: clone(current),
      sentSignature: currentSig,
      sentAt: existing.sentAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if(api && api.setOrder) api.setOrder(tid, fullOrder);

    const originalCart = current;
    setCartSafe(delta);
    try{ marinaEnsureScaricoVendita('TAVOLO-' + tid + '-' + Date.now()); }catch(e){}
    try{ pushOrderToZlinaAll(); }catch(e){ console.log('Invio tavolo a KDS non riuscito', e); }
    buildAndShowPrint();

    // Torna al flusso di vendita: il tavolo resta occupato, il carrello si svuota.
    setCartSafe([]);
    resetWorkModesKeepTable();
    if(api && api.clearActive) api.clearActive();
    try{ renderRecentOrders(); }catch(e){}
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
  };

  const oldConfirm = window.confirmIncassoBar;
  window.confirmIncassoBar = function(){
    const tid = window.__salaCheckoutTable || (window.marinaSalaAPI && window.marinaSalaAPI.getActive ? window.marinaSalaAPI.getActive() : '');
    if(tid){
      const api = window.marinaSalaAPI;
      const lines = getCart();
      try{ pushCurrentOrderToRecent(); }catch(e){}
      try{ dailySalesTotal += lines.reduce((s,x)=>s+((x&&x.haus)?0:Number((x&&x.price)||0)),0); }catch(e){}
      if(api && api.setOrder) api.setOrder(tid, null);
      if(api && api.clearActive) api.clearActive();
      setCartSafe([]);
      resetWorkModesKeepTable();
      window.__salaCheckoutTable = '';
      try{ renderRecentOrders(); }catch(e){}
      try{ closePrintOverlay(); }catch(e){}
      return;
    }
    return oldConfirm ? oldConfirm.apply(this, arguments) : undefined;
  };
})();


(function(){
  if(window.__SALA_V14_KDS_DEFINITIVO__) return;
  window.__SALA_V14_KDS_DEFINITIVO__ = true;

  const LS_KDS = 'zlina_kds';
  const LS_TABLES = 'zlina_tables';
  const LS_TAKE = 'zlina_takeaway';
  const LS_LOG = 'marina_kds_delivery_log_v14';
  const KDS_SERVER_KEY = 'kdc_server_url';
  const KDS_SERVER_DEFAULT = 'http://192.168.1.50:3000';

  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function loadLS(k, fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function saveLSv14(k, v){
    try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){}
    if(k === LS_KDS) notifyKDSv14('save:'+k);
    else { try{ window.dispatchEvent(new Event('storage')); }catch(e){} }
  }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ try{return new Date().toLocaleString('it-IT');}catch(e){return new Date().toString();} }
  function uid(prefix){ return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7); }
  function normTxt(s){ return String(s||'').replace(/\s+/g,' ').trim(); }
  function getCartV14(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCartV14(lines){ try{ cart = clone(lines); window.cart = cart; }catch(e){} try{ renderComanda(); }catch(e){} }
  function moneyV14(lines){ return (lines||[]).reduce((s,x)=>s+((x&&x.haus)?0:Number((x&&x.price)||0)*Number((x&&x.qty)||1)),0); }
  function lineName(x){ return normTxt((x&&(x.label||x.name||x.menuName))||''); }
  function lineKey(x){ return [lineName(x).toLowerCase(), Number((x&&x.price)||0).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function cartSignature(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{const k=lineKey(x); m.set(k,(m.get(k)||0)+Number((x&&x.qty)||1));});
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function diffLines(current, alreadySent){
    const remain=new Map();
    (alreadySent||[]).forEach(x=>{const k=lineKey(x); remain.set(k,(remain.get(k)||0)+Number((x&&x.qty)||1));});
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); const left=remain.get(k)||0; const qty=Number((x&&x.qty)||1);
      if(left>0){ remain.set(k, Math.max(0,left-qty)); }
      else out.push(x);
    });
    return out;
  }
  function normalizeCat(cat){
    try{ if(typeof normalizePosCategory === 'function') return normalizePosCategory(cat); }catch(e){}
    return String(cat||'').trim().toUpperCase().replaceAll('Ä','AE').replaceAll('Ö','OE').replaceAll('Ü','UE');
  }
  function inferCatForLine(line){
    const raw = line && (line.menuCategory || line.category || line.cat || line.group || '');
    let cat = normalizeCat(raw);
    if(cat) return cat;
    const name = lineName(line);
    try{ if(typeof inferPosCategoryByName === 'function') cat = normalizeCat(inferPosCategoryByName(name)); }catch(e){}
    if(cat) return cat;
    try{ if(typeof marinaInvSaleCategory === 'function') cat = normalizeCat(marinaInvSaleCategory(name)); }catch(e){}
    return cat || '';
  }
  function isKitchenLineV14(line){
    const cat = inferCatForLine(line);
    try{ if(typeof isKitchenFoodCategory === 'function' && cat) return isKitchenFoodCategory(cat); }catch(e){}
    if(['GETRAENKE','KUCHEN','LANGNESE','EIS'].includes(cat)) return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN'].includes(cat)) return true;
    const n=lineName(line).toLowerCase();
    if(/caff|kaffee|espresso|cappucci|milch|macchiato|kakao|tee|spritz|hugo|wein|jever|radler|weizen|cola|schorle|seven|wasser|eistee|holunder|prosecco|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|eis|kuchen|apfel|käse|kase|erdbeer|kirsch|birne|sahne/.test(n)) return false;
    return true;
  }
  function mergeLinesForKds(lines){
    const m = new Map();
    (lines||[]).forEach(x=>{
      const name=lineName(x); if(!name) return;
      const price=Number((x&&x.price)||0);
      const cat=inferCatForLine(x);
      const sku=String((x&&(x.inventorySku||x.sku))||'').trim() || ((isKitchenLineV14(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
      const key=[sku,name,price.toFixed(2),cat].join('|');
      const cur=m.get(key)||{sku, inventorySku:sku, name, price, qty:0, category:cat, original:x};
      cur.qty += Number((x&&x.qty)||1);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function notifyKDSv14(reason){
    const payload={type:'KDS_UPDATE', reason:reason||'v14', ts:Date.now(), source:'POS_V14'};
    try{ localStorage.setItem('zlina_kds_signal', JSON.stringify(payload)); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update', {detail:payload})); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{
      const bc=new BroadcastChannel('zlina_kds_sync');
      bc.postMessage(payload);
      setTimeout(()=>{try{bc.close();}catch(e){}},250);
    }catch(e){}
    try{
      const bc2=new BroadcastChannel('zlina-pos-realtime');
      bc2.postMessage(payload);
      setTimeout(()=>{try{bc2.close();}catch(e){}},250);
    }catch(e){}
  }
  function syncRemoteV14(order){
    try{
      const remote=(localStorage.getItem(KDS_SERVER_KEY)||KDS_SERVER_DEFAULT).replace(/\/$/,'');
      fetch(remote + '/api/kds/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(order)}).catch(()=>{});
    }catch(e){}
  }
  function appendKdsOrdersV14(lines, tableId, opts){
    const merged=mergeLinesForKds(lines);
    if(!merged.length) return {kitchenId:null, barId:null, totalLines:0};
    const kds=loadLS(LS_KDS, []);
    const take=loadLS(LS_TAKE, []);
    const tables=loadLS(LS_TABLES, {});
    const tableKey=String(tableId||'').trim() || (window.abholNumber ? ('ABHOL '+window.abholNumber) : (window.togoMode ? 'TOGO' : 'KASSE'));
    const type=String(tableId||'').trim() ? 'dine' : ((window.abholNumber||window.togoMode)?'takeaway':'dine');
    const kitchen=merged.filter(x=>isKitchenLineV14(x.original));
    const bar=merged.filter(x=>!isKitchenLineV14(x.original));
    function makeOrder(station, rows){
      if(!rows.length) return null;
      const ord={
        id:uid('KDS'),
        time:nowLabel(),
        table:tableKey,
        type:type,
        label:tableKey,
        phase:1,
        round:1,
        station:station,
        lines:rows.map(l=>({sku:l.sku, inventorySku:l.inventorySku, name:l.name, price:Number(l.price||0), qty:Number(l.qty||1), category:l.category||'', group:l.category||'', station:station, phase:1})),
        status:'new',
        createdAt:nowISO(),
        updatedAt:nowISO(),
        source:'vectron-v14',
        salaTable:tableKey,
        abholNumber:window.abholNumber||null
      };
      if(station==='bar') ord.barStatus='new';
      kds.push(ord);
      syncRemoteV14(ord);
      return ord.id;
    }
    const kitchenId=makeOrder('kitchen', kitchen);
    const barId=makeOrder('bar', bar);
    saveLSv14(LS_KDS, kds);
    tables[tableKey]={
      lines:merged.map(l=>({sku:l.sku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||''})),
      open:true,
      contoRequested:false,
      paidAt:null,
      updatedAt:Date.now(),
      source:'vectron-v14',
      type:type,
      kitchenId:kitchenId,
      barId:barId
    };
    saveLSv14(LS_TABLES, tables);
    if(type==='takeaway'){
      take.push({id:String(window.abholNumber||('TOGO-'+Date.now())),createdAt:nowISO(),label:tableKey,customer:tableKey,status:'new',table:tableKey,type:'takeaway',kitchenId,barId});
      saveLSv14(LS_TAKE, take);
    }
    const log=loadLS(LS_LOG, []);
    log.unshift({at:nowISO(), table:tableKey, kitchenId, barId, count:merged.reduce((s,l)=>s+Number(l.qty||1),0), names:merged.map(l=>l.name), source:'v14'});
    saveLSv14(LS_LOG, log.slice(0,80));
    notifyKDSv14('appendKdsOrdersV14:'+tableKey);
    return {kitchenId, barId, totalLines:merged.length};
  }
  function resetModesV14(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function showPrintForCurrentCartV14(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }
  function markSentVisual(tableId, result){
    try{
      const info=document.getElementById('salaActiveInfo');
      if(info) info.textContent='Comanda inviata subito a KDC/DRK/ZMC • '+(result.kitchenId?'Cucina OK':'Solo bar/DRK')+' • '+new Date().toLocaleTimeString('it-IT');
    }catch(e){}
    try{
      const v=document.getElementById('abholPanelDisplay');
      if(v) v.innerHTML='INVIATO <span id="abholPanelValue" style="margin-left:14px">'+tableId+'</span>';
    }catch(e){}
  }

  const oldIncassaBarV14 = window.incassaBar;
  window.incassaBar = function(){
    const api=window.marinaSalaAPI;
    const tid=api&&api.getActive?String(api.getActive()||'').trim():String(localStorage.getItem('marina_sala_active_table')||'').trim();
    const current=getCartV14();
    if(!tid || !current.length){
      return oldIncassaBarV14 ? oldIncassaBarV14.apply(this, arguments) : undefined;
    }
    const existing=(api&&api.getOrder)?(api.getOrder(tid)||{}):{};
    const currentSig=cartSignature(current);
    const sentSig=String(existing.sentSignature||'');
    if(existing.sentAt && sentSig && sentSig===currentSig){
      window.__salaCheckoutTable=tid;
      showPrintForCurrentCartV14();
      return;
    }
    const sentLines=Array.isArray(existing.sentLines)?existing.sentLines:[];
    const delta=diffLines(current, sentLines);
    if(!delta.length){
      window.__salaCheckoutTable=tid;
      showPrintForCurrentCartV14();
      return;
    }
    const fullOrder={...existing,id:tid,status:'occupato',lines:clone(current),sentLines:clone(current),sentSignature:currentSig,sentAt:existing.sentAt||nowISO(),updatedAt:nowISO(),kdsMode:'v14'};
    if(api&&api.setOrder) api.setOrder(tid, fullOrder);

    // V14: invio KDS immediato e indipendente dal vecchio pushOrderToZlinaAll.
    const result=appendKdsOrdersV14(delta, tid, {mode:'table'});

    // Scarico magazzino sulle sole nuove righe inviate.
    const oldCart=current;
    setCartV14(delta);
    try{ marinaEnsureScaricoVendita('TAVOLO-'+tid+'-'+Date.now()); }catch(e){}
    showPrintForCurrentCartV14();

    // Il tavolo resta occupato, il carrello si svuota subito come richiesto.
    setCartV14([]);
    resetModesV14();
    if(api&&api.clearActive) api.clearActive();
    markSentVisual(tid, result);
    try{ renderRecentOrders(); }catch(e){}
    try{ if(window.marinaInventoryRenderAll) window.marinaInventoryRenderAll(); }catch(e){}
  };

  const oldConfirmV14 = window.confirmIncassoBar;
  window.confirmIncassoBar = function(){
    const tid=window.__salaCheckoutTable || (window.marinaSalaAPI&&window.marinaSalaAPI.getActive?window.marinaSalaAPI.getActive():'');
    if(tid){
      const api=window.marinaSalaAPI;
      try{ pushCurrentOrderToRecent(); }catch(e){}
      try{ dailySalesTotal += moneyV14(getCartV14()); }catch(e){}
      if(api&&api.setOrder) api.setOrder(tid, null);
      if(api&&api.clearActive) api.clearActive();
      setCartV14([]);
      resetModesV14();
      window.__salaCheckoutTable='';
      try{ renderRecentOrders(); }catch(e){}
      try{ closePrintOverlay(); }catch(e){}
      return;
    }
    return oldConfirmV14 ? oldConfirmV14.apply(this, arguments) : undefined;
  };

  window.marinaKDSV14Test = function(){
    const sample=[{label:'Backfisch',name:'Backfisch',price:17.5,qty:1,category:'SPEISEN'}];
    return appendKdsOrdersV14(sample, 'TEST-KDC', {mode:'test'});
  };
})();


(function(){
  if(window.__SALA_V141_LAYOUT_UNIONE_POSTI__) return;
  window.__SALA_V141_LAYOUT_UNIONE_POSTI__ = true;

  const K_TABLES = 'marina_sala_tables_v1';
  const K_ORDERS = 'marina_sala_orders_v1';
  let mergeSelectMode = false;
  let selectedForMerge = [];

  function load(key, fb){ try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fb)); } catch(e){ return fb; } }
  function save(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
  function getTables(){ const t = load(K_TABLES, []); return Array.isArray(t) ? t : []; }
  function setTables(t){ save(K_TABLES, t || []); localStorage.setItem('marina_sala_layout_ping_v141', String(Date.now())); }
  function getOrders(){ const o = load(K_ORDERS, {}); return o && typeof o === 'object' ? o : {}; }
  function setOrders(o){ save(K_ORDERS, o || {}); }
  function activeTable(){ try { return (window.marinaSalaAPI && window.marinaSalaAPI.getActive && window.marinaSalaAPI.getActive()) || localStorage.getItem('marina_sala_active_table') || ''; } catch(e){ return localStorage.getItem('marina_sala_active_table') || ''; } }
  function rerender(){ try { if(window.marinaSalaAPI && window.marinaSalaAPI.render) window.marinaSalaAPI.render(); else if(window.renderSala) window.renderSala(); } catch(e){} }
  function normId(s){ return String(s||'').trim().toUpperCase(); }
  function updateActive(id){ try { if(window.marinaSalaAPI && window.marinaSalaAPI.setActive) window.marinaSalaAPI.setActive(id); } catch(e){} localStorage.setItem('marina_sala_active_table', id || ''); }

  function injectButtons(){
    const actions = document.querySelector('#salaRistoranteOverlay .salaActions');
    if(!actions || document.getElementById('salaMergeBtn')) return;

    const b1 = document.createElement('button');
    b1.className = 'salaBtn primary';
    b1.id = 'salaMergeBtn';
    b1.textContent = 'Unisci tavoli';
    b1.onclick = function(ev){ ev.preventDefault(); window.salaUnisciTavoliPrompt(); };

    const b2 = document.createElement('button');
    b2.className = 'salaBtn warn';
    b2.id = 'salaSplitBtn';
    b2.textContent = 'Separa';
    b2.onclick = function(ev){ ev.preventDefault(); window.salaSeparaTavolo(); };

    const b3 = document.createElement('button');
    b3.className = 'salaBtn';
    b3.id = 'salaSeatsBtn';
    b3.textContent = 'Posti';
    b3.onclick = function(ev){ ev.preventDefault(); window.salaModificaPostiPrompt(); };

    actions.insertBefore(b3, actions.lastElementChild);
    actions.insertBefore(b2, actions.lastElementChild);
    actions.insertBefore(b1, actions.lastElementChild);
  }

  function addPatchStyle(){
    if(document.getElementById('sala-v141-style')) return;
    const st = document.createElement('style');
    st.id = 'sala-v141-style';
    st.textContent = `
      .salaTable.v141-selected{ outline:4px solid #00e5ff !important; box-shadow:0 0 0 2px #001,0 0 24px rgba(0,229,255,.85) !important; }
      .salaTable.merged{ border-style:dashed !important; }
      .salaBtn.primary{ background:linear-gradient(135deg,#0ea5e9,#2563eb) !important; color:#fff !important; }
      .salaBtn.warn{ background:linear-gradient(135deg,#f59e0b,#d97706) !important; color:#111 !important; }
    `;
    document.head.appendChild(st);
  }

  function afterRenderPatch(){
    injectButtons();
    addPatchStyle();

    const map = document.getElementById('salaMap');
    if(!map) return;

    // evidenzia i tavoli uniti e selezionati
    map.querySelectorAll('.salaTable').forEach(el => {
      const id = normId((el.textContent || '').split(/\s+/)[0]);
      const t = getTables().find(x => normId(x.id) === id);
      if(t && t.merged) el.classList.add('merged');
      if(selectedForMerge.includes(id)) el.classList.add('v141-selected');

      // FIX persistente: dopo ogni trascinamento salva posizione reale da DOM a localStorage.
      if(!el.__v141PersistHook){
        el.__v141PersistHook = true;
        el.addEventListener('pointerup', function(){
          setTimeout(function(){
            const tid = normId((el.textContent || '').split(/\s+/)[0]);
            if(!tid) return;
            const arr = getTables();
            const rec = arr.find(x => normId(x.id) === tid);
            if(!rec) return;
            const x = parseFloat(el.style.left || '0');
            const y = parseFloat(el.style.top || '0');
            if(Number.isFinite(x) && Number.isFinite(y)){
              rec.x = Math.round(x);
              rec.y = Math.round(y);
              setTables(arr);
            }
          }, 30);
        }, true);

        // selezione multipla opzionale: tieni premuto CTRL oppure attiva modalità unione da prompt non serve.
        el.addEventListener('click', function(ev){
          if(!mergeSelectMode && !ev.ctrlKey) return;
          ev.preventDefault();
          ev.stopPropagation();
          const tid = normId((el.textContent || '').split(/\s+/)[0]);
          if(!tid) return;
          if(selectedForMerge.includes(tid)) selectedForMerge = selectedForMerge.filter(x => x !== tid);
          else selectedForMerge.push(tid);
          afterRenderPatch();
        }, true);
      }
    });
  }

  const oldRenderSala = window.renderSala;
  if(typeof oldRenderSala === 'function'){
    window.renderSala = function(){
      const r = oldRenderSala.apply(this, arguments);
      setTimeout(afterRenderPatch, 0);
      return r;
    };
  }

  const oldOpenSala = window.openSalaRistorante;
  if(typeof oldOpenSala === 'function'){
    window.openSalaRistorante = function(){
      const r = oldOpenSala.apply(this, arguments);
      setTimeout(afterRenderPatch, 80);
      return r;
    };
  }

  window.salaUnisciTavoliPrompt = function(){
    const pre = selectedForMerge.length ? selectedForMerge.join(',') : '';
    const raw = prompt('Inserisci tavoli da unire, separati da virgola. Esempio: T08,T09', pre);
    if(!raw) return;
    const ids = raw.split(/[,+;\s]+/).map(normId).filter(Boolean);
    const unique = [...new Set(ids)];
    if(unique.length < 2){ alert('Seleziona almeno 2 tavoli.'); return; }

    const arr = getTables();
    const selected = unique.map(id => arr.find(t => normId(t.id) === id)).filter(Boolean);
    if(selected.length < 2){ alert('Uno o più tavoli non esistono.'); return; }

    const mergedIdDefault = unique.join('+');
    const mergedId = normId(prompt('Nome tavolo unito:', mergedIdDefault) || mergedIdDefault);
    if(!mergedId) return;
    if(arr.some(t => normId(t.id) === mergedId && !unique.includes(normId(t.id)))){
      alert('Esiste già un tavolo con questo ID.'); return;
    }

    const seats = selected.reduce((s,t) => s + Number(t.seats || 0), 0) || 2;
    const x = Math.round(selected.reduce((s,t)=>s+Number(t.x||0),0) / selected.length);
    const y = Math.round(selected.reduce((s,t)=>s+Number(t.y||0),0) / selected.length);
    const zone = selected.map(t=>t.zone).filter(Boolean)[0] || 'Unito';

    // Unisce anche gli ordini già presenti sui singoli tavoli.
    const ord = getOrders();
    let mergedLines = [];
    let mergedStatus = 'occupato';
    selected.forEach(t => {
      const id = normId(t.id);
      if(ord[id] && Array.isArray(ord[id].lines)){
        mergedLines = mergedLines.concat(ord[id].lines);
        if(ord[id].status === 'conto') mergedStatus = 'conto';
        delete ord[id];
      }
    });
    if(mergedLines.length){
      ord[mergedId] = { id: mergedId, status: mergedStatus, lines: mergedLines, updatedAt: new Date().toISOString(), mergedFrom: unique };
      setOrders(ord);
    }

    const rest = arr.filter(t => !unique.includes(normId(t.id)));
    rest.push({ id: mergedId, x, y, seats, zone, merged: true, mergedFrom: selected.map(t => ({...t})) });
    setTables(rest);
    selectedForMerge = [];
    updateActive(mergedId);
    rerender();
    alert('Tavoli uniti: ' + mergedId + ' (' + seats + ' posti)');
  };

  window.salaSeparaTavolo = function(){
    const current = normId(activeTable());
    const raw = prompt('Quale tavolo unito vuoi separare?', current || 'T08+T09');
    const id = normId(raw);
    if(!id) return;
    const arr = getTables();
    const idx = arr.findIndex(t => normId(t.id) === id);
    if(idx < 0){ alert('Tavolo non trovato.'); return; }
    const merged = arr[idx];
    if(!merged.merged || !Array.isArray(merged.mergedFrom) || !merged.mergedFrom.length){
      alert('Questo tavolo non risulta unito.'); return;
    }

    const restored = merged.mergedFrom.map((t, i) => ({...t, x: Number(t.x ?? (merged.x + i*90)), y: Number(t.y ?? merged.y), merged:false, mergedFrom:undefined}));
    arr.splice(idx, 1, ...restored);
    setTables(arr);

    // Se il tavolo unito aveva un ordine, resta sul primo tavolo ripristinato per non perderlo.
    const ord = getOrders();
    if(ord[id]){
      const first = normId(restored[0].id);
      ord[first] = {...ord[id], id:first, updatedAt:new Date().toISOString(), note:(ord[id].note||'')+' Ordine proveniente da tavolo separato '+id};
      delete ord[id];
      setOrders(ord);
      updateActive(first);
    } else {
      updateActive(normId(restored[0].id));
    }
    rerender();
    alert('Tavolo separato.');
  };

  window.salaModificaPostiPrompt = function(){
    const current = normId(activeTable());
    const id = normId(prompt('Tavolo da modificare:', current || 'T08'));
    if(!id) return;
    const arr = getTables();
    const t = arr.find(x => normId(x.id) === id);
    if(!t){ alert('Tavolo non trovato.'); return; }
    const n = Number(prompt('Numero posti per '+id+':', String(t.seats || 2)));
    if(!Number.isFinite(n) || n < 1){ alert('Numero posti non valido.'); return; }
    t.seats = Math.round(n);
    setTables(arr);
    rerender();
    alert('Posti aggiornati: '+id+' = '+t.seats);
  };

  window.salaResetLayoutDefaultV141 = function(){
    if(!confirm('Ripristinare layout tavoli originale? Gli ordini aperti restano salvati.')) return;
    localStorage.removeItem(K_TABLES);
    rerender();
  };

  document.addEventListener('DOMContentLoaded', function(){ setTimeout(afterRenderPatch, 500); });
})();


(function(){
  if(window.__SALA_V142_CUCINA_REALE__) return;
  window.__SALA_V142_CUCINA_REALE__ = true;

  const K_ORDERS = 'marina_sala_orders_v1';
  const KDS_KEYS = ['zlina_kds','kdc_orders_v142'];
  const LOG_KEY = 'marina_kds_delivery_log_v14_2';
  const SERVER_KEY = 'kdc_server_url';
  const SERVER_DEFAULT = 'http://192.168.1.50:3000';

  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); }
  function uid(){ return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*9999); }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function cartLines(){ try{return clone(window.cart || cart || []);}catch(e){return [];} }
  function setCart(lines){ try{ cart=clone(lines); window.cart=cart; }catch(e){} try{renderComanda();}catch(e){} }
  function getOrders(){ const o=load(K_ORDERS,{}); return o && typeof o==='object' ? o : {}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v142', String(Date.now()));}catch(e){} }
  function lineName(x){ return txt(x && (x.label || x.name || x.menuName)); }
  function linePrice(x){ return Number((x&&x.price)||0); }
  function lineQty(x){ return Number((x&&x.qty)||1); }
  function lineKey(x){ return [lineName(x).toLowerCase(), linePrice(x).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function signature(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{ const k=lineKey(x); if(k) m.set(k,(m.get(k)||0)+lineQty(x)); });
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');
  }
  function deltaLines(current, sent){
    const remain=new Map();
    (sent||[]).forEach(x=>{ const k=lineKey(x); remain.set(k,(remain.get(k)||0)+lineQty(x)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); const q=lineQty(x); const left=remain.get(k)||0;
      if(left>0){ remain.set(k, Math.max(0,left-q)); }
      else out.push(x);
    });
    return out;
  }
  function inferCat(line){
    let cat = txt(line && (line.menuCategory || line.category || line.cat || line.group)).toUpperCase();
    if(cat) return cat;
    const n=lineName(line);
    try{ if(typeof inferPosCategoryByName==='function') cat=txt(inferPosCategoryByName(n)).toUpperCase(); }catch(e){}
    return cat;
  }
  function isKitchen(line){
    const cat=inferCat(line);
    if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat)) return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat)) return true;
    const n=lineName(line).toLowerCase();
    if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n)) return false;
    return true;
  }
  function merge(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{
      const name=lineName(x); if(!name) return;
      const price=linePrice(x); const cat=inferCat(x);
      const sku=txt(x&&(x.inventorySku||x.sku)) || ((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
      const key=[sku,name,price.toFixed(2),cat].join('|');
      const cur=m.get(key)||{sku,inventorySku:sku,name,price,qty:0,category:cat,original:x};
      cur.qty += lineQty(x);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function pushToKdsStorage(order){
    KDS_KEYS.forEach(k=>{
      const list=load(k,[]);
      if(!list.some(o=>String(o.id)===String(order.id))) list.push(order);
      save(k,list);
    });
    try{ localStorage.setItem('zlina_kds_signal', JSON.stringify({type:'KDS_UPDATE',source:'POS_V14_2',ts:Date.now(),table:order.table,orderId:order.id})); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{type:'KDS_UPDATE',order}})); }catch(e){}
    try{ const bc=new BroadcastChannel('zlina_kds_sync'); bc.postMessage({type:'KDS_UPDATE',source:'POS_V14_2',orderId:order.id,table:order.table}); setTimeout(()=>bc.close(),250); }catch(e){}
    try{ const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,''); fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{}); }catch(e){}
  }
  function buildOrder(tableId, rows, station){
    return {
      id: uid(),
      time: nowLabel(),
      table: tableId,
      label: tableId,
      type: 'dine',
      station,
      status: 'new',
      source: 'vectron-v14.2-cucina-reale',
      salaTable: tableId,
      createdAt: nowISO(),
      updatedAt: nowISO(),
      lines: rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station,status:'new'}))
    };
  }
  function sendActiveTableToKitchen(forceAll){
    const tid=activeTable();
    if(!tid){ alert('Seleziona prima un tavolo.'); return false; }
    const o=getOrders();
    const existing=o[tid]||{};
    const current=cartLines().length ? cartLines() : clone(existing.lines||[]);
    if(!current.length){ alert('Nessuna comanda da inviare per '+tid); return false; }
    const sent=forceAll?[]:clone(existing.sentLinesV142||existing.sentLines||[]);
    const delta=deltaLines(current,sent);
    if(!delta.length){ alert('Nessuna nuova riga da inviare.'); return false; }
    const merged=merge(delta);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const made=[];
    if(kitchen.length){ const ord=buildOrder(tid,kitchen,'kitchen'); pushToKdsStorage(ord); made.push(ord.id); }
    if(bar.length){ const ord=buildOrder(tid,bar,'bar'); pushToKdsStorage(ord); made.push(ord.id); }
    o[tid]={...existing,id:tid,status:'occupato',lines:clone(current),sentLinesV142:clone(current),sentSignatureV142:signature(current),sentAtV142:existing.sentAtV142||nowISO(),updatedAt:nowISO(),lastKdsIds:made};
    setOrders(o);
    try{ if(window.marinaSalaAPI && marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,o[tid]); }catch(e){}
    // scarico magazzino solo sulle nuove righe inviate
    const oldCart=cartLines();
    setCart(delta);
    try{ if(typeof marinaEnsureScaricoVendita==='function') marinaEnsureScaricoVendita('TAVOLO-'+tid+'-KDC-'+Date.now()); }catch(e){}
    setCart([]);
    try{ if(typeof resetQty==='function') resetQty(); }catch(e){}
    try{ if(window.marinaSalaAPI && marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table',''); }catch(e){}
    try{ renderSala(); updateSalaHeader(); }catch(e){}
    try{ renderComanda(); }catch(e){}
    try{ localStorage.setItem(LOG_KEY, JSON.stringify([{at:nowISO(),table:tid,ids:made,names:merged.map(x=>x.name),count:merged.reduce((s,x)=>s+Number(x.qty||1),0)}].concat(load(LOG_KEY,[])).slice(0,100))); }catch(e){}
    alert('Comanda '+tid+' inviata subito a KDC/DRK/ZMC.');
    return true;
  }

  window.inviaComandaTavolo = function(){ return sendActiveTableToKitchen(false); };
  window.sendActiveTableToKDC = window.inviaComandaTavolo;
  window.marinaKDSV142Test = function(){
    const sample=[{label:'Pollo spiess',name:'Pollo spiess',price:13.5,qty:1,category:'SPEISEN'}];
    const ord=buildOrder('TEST-KDC', merge(sample), 'kitchen'); pushToKdsStorage(ord); return ord;
  };

  // BAR su tavolo = invio cucina reale. Fuori dai tavoli resta incasso normale.
  const oldIncassa = window.incassaBar;
  window.incassaBar = function(){
    const tid=activeTable();
    const lines=cartLines();
    if(tid && lines.length){ return sendActiveTableToKitchen(false); }
    return oldIncassa ? oldIncassa.apply(this, arguments) : undefined;
  };

  function installButtons(){
    if(document.getElementById('btnInviaCucinaV142')) return;
    const sideBtn=document.getElementById('btnGoKdcSide');
    if(sideBtn){
      sideBtn.onclick=window.inviaComandaTavolo;
      sideBtn.textContent='Go KDC';
    }
    const sala=document.querySelector('.salaTop,.salaHeader,.salaToolbar');
    if(sala && !document.getElementById('salaInviaKdcV142')){
      const sb=document.createElement('button');
      sb.id='salaInviaKdcV142';
      sb.textContent='Invia cucina';
      sb.onclick=window.inviaComandaTavolo;
      sb.style.cssText='border:0;border-radius:18px;padding:14px 24px;background:linear-gradient(145deg,#ffb84d,#f28b22);font-weight:900;color:#07111f;cursor:pointer;';
      sala.appendChild(sb);
    }
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(installButtons,500); setTimeout(installButtons,1500); });
  setTimeout(installButtons,1000);
})();


(function(){
  if(window.__SALA_V143_TAVOLO_RESTA_OCCUPATO__) return;
  window.__SALA_V143_TAVOLO_RESTA_OCCUPATO__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  const KDS_KEYS=['zlina_kds','kdc_orders_v142'];
  const LOG_KEY='marina_kds_delivery_log_v14_3';
  const SERVER_KEY='kdc_server_url';
  const SERVER_DEFAULT='http://192.168.1.50:3000';

  function load(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v));}
  function clone(v){try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];}}
  function txt(v){return String(v||'').replace(/\s+/g,' ').trim();}
  function nowISO(){return new Date().toISOString();}
  function nowLabel(){return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
  function uid(){return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*9999);}
  function activeTable(){try{if(window.marinaSalaAPI&&marinaSalaAPI.getActive)return txt(marinaSalaAPI.getActive());}catch(e){} return txt(localStorage.getItem('marina_sala_active_table'));}
  function cartLines(){
    // v15.3 FIX FASE 2: il POS usa la variabile globale `cart`, mentre window.cart può restare [] dopo il primo invio.
    // Prima leggiamo SEMPRE cart reale; window.cart è solo fallback di compatibilità.
    try{
      try{ if(typeof cart!=='undefined' && Array.isArray(cart) && cart.length) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart) && window.cart.length) return clone(window.cart); }catch(e){}
      try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart)) return clone(window.cart); }catch(e){}
      return [];
    }catch(e){return [];}
  }
  function getOrders(){const o=load(K_ORDERS,{});return o&&typeof o==='object'?o:{};}
  function setOrders(o){save(K_ORDERS,o||{});try{localStorage.setItem('marina_sala_ping_v143',String(Date.now()));}catch(e){}}
  function lineName(x){return txt(x&&(x.label||x.name||x.menuName));}
  function linePrice(x){return Number((x&&x.price)||0);}
  function lineQty(x){return Number((x&&x.qty)||1);}
  function lineKey(x){return [lineName(x).toLowerCase(),linePrice(x).toFixed(2),x&&x.haus?'H':'',x&&x.wr?'W':'',x&&x.togo?'T':''].join('|');}
  function signature(lines){const m=new Map();(lines||[]).forEach(x=>{const k=lineKey(x);m.set(k,(m.get(k)||0)+lineQty(x));});return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');}
  function deltaLines(current,sent){const rem=new Map();(sent||[]).forEach(x=>{const k=lineKey(x);rem.set(k,(rem.get(k)||0)+lineQty(x));});const out=[];(current||[]).forEach(x=>{const k=lineKey(x);const q=lineQty(x);const left=rem.get(k)||0;if(left>0){rem.set(k,Math.max(0,left-q));}else out.push(x);});return out;}
  function inferCat(line){let cat=txt(line&&(line.menuCategory||line.category||line.cat||line.group)).toUpperCase(); if(cat)return cat; const n=lineName(line); try{if(typeof inferPosCategoryByName==='function')cat=txt(inferPosCategoryByName(n)).toUpperCase();}catch(e){} return cat;}
  function isKitchen(line){const cat=inferCat(line); if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat))return false; if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat))return true; const n=lineName(line).toLowerCase(); if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n))return false; return true;}
  function merge(lines){const m=new Map();(lines||[]).forEach(x=>{const name=lineName(x);if(!name)return;const price=linePrice(x);const cat=inferCat(x);const sku=txt(x&&(x.inventorySku||x.sku))||((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));const key=[sku,name,price.toFixed(2),cat].join('|');const cur=m.get(key)||{sku,inventorySku:sku,name,price,qty:0,category:cat,original:x};cur.qty+=lineQty(x);m.set(key,cur);});return Array.from(m.values());}
  function push(order){KDS_KEYS.forEach(k=>{const list=load(k,[]);if(!list.some(o=>String(o.id)===String(order.id)))list.push(order);save(k,list);});try{localStorage.setItem('zlina_kds_signal',JSON.stringify({type:'KDS_UPDATE',source:'POS_V14_3',ts:Date.now(),table:order.table,orderId:order.id}));}catch(e){} try{window.dispatchEvent(new Event('storage'));}catch(e){} try{window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{type:'KDS_UPDATE',order}}));}catch(e){} try{const bc=new BroadcastChannel('zlina_kds_sync');bc.postMessage({type:'KDS_UPDATE',source:'POS_V14_3',orderId:order.id,table:order.table});setTimeout(()=>bc.close(),250);}catch(e){} try{const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,'');fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{});}catch(e){}}
  function buildOrder(tableId,rows,station){return{id:uid(),time:nowLabel(),table:tableId,label:tableId,type:'dine',station,status:'new',source:'vectron-v14.3-cucina-reale',salaTable:tableId,createdAt:nowISO(),updatedAt:nowISO(),lines:rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station,status:'new'}))};}
  function setCartDirect(lines, render){try{cart=clone(lines);window.cart=cart;}catch(e){} if(render){try{renderComanda();}catch(e){}}}
  function clearActiveBeforeRender(){try{if(window.marinaSalaAPI&&marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table','');}catch(e){localStorage.setItem('marina_sala_active_table','');}}
  function resetModes(){try{marinaResetScaricoVendita();}catch(e){} try{qtyBuffer='';abholNumber=0;stornMode=false;hausMode=false;wrMode=false;togoMode=false;selectedGroupIndex=-1;selectedRecentOrderId=null;selectedRecentLineIndex=-1;updateQtyDisplay();}catch(e){}}

  function sendTable(forceAll){
    const tid=activeTable();
    if(!tid){alert('Seleziona prima un tavolo.');return false;}
    const orders=getOrders();
    const existing=orders[tid]||{};
    const current=cartLines().length?cartLines():clone(existing.lines||[]);
    if(!current.length){alert('Nessuna comanda da inviare per '+tid);return false;}
    const sent=forceAll?[]:clone(existing.sentLinesV143||existing.sentLinesV142||existing.sentLines||[]);
    const delta=deltaLines(current,sent);
    if(!delta.length){alert('Nessuna nuova riga da inviare.');return false;}
    const merged=merge(delta);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const ids=[];
    if(kitchen.length){const ord=buildOrder(tid,kitchen,'kitchen');push(ord);ids.push(ord.id);}
    if(bar.length){const ord=buildOrder(tid,bar,'bar');push(ord);ids.push(ord.id);}

    // Salva PRIMA l'ordine sul tavolo. Non deve sparire quando il carrello viene svuotato.
    const saved={...existing,id:tid,status:'occupato',lines:clone(current),sentLinesV143:clone(current),sentSignatureV143:signature(current),sentAtV143:existing.sentAtV143||nowISO(),updatedAt:nowISO(),lastKdsIds:ids};
    orders[tid]=saved;
    setOrders(orders);
    try{if(window.marinaSalaAPI&&marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,saved);}catch(e){}

    // Scarico magazzino sulle sole nuove righe, SENZA far risalvare il tavolo vuoto.
    setCartDirect(delta,false);
    try{if(typeof marinaEnsureScaricoVendita==='function')marinaEnsureScaricoVendita('TAVOLO-'+tid+'-KDC-'+Date.now());}catch(e){}

    // Qui era il bug: se svuotiamo il carrello mentre il tavolo è ancora attivo, renderComanda elimina l'ordine.
    clearActiveBeforeRender();
    setCartDirect([],true);
    resetModes();
    try{if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(window.renderSala) renderSala();}catch(e){}
    try{localStorage.setItem(LOG_KEY,JSON.stringify([{at:nowISO(),table:tid,ids,names:merged.map(x=>x.name),count:merged.reduce((s,x)=>s+Number(x.qty||1),0)}].concat(load(LOG_KEY,[])).slice(0,100)));}catch(e){}
    alert('Comanda '+tid+' inviata in cucina. Il tavolo resta occupato.');
    return true;
  }

  window.inviaComandaTavolo=function(){return sendTable(false);};
  window.sendActiveTableToKDC=window.inviaComandaTavolo;

  const oldIncassa=window.incassaBar;
  window.incassaBar=function(){
    const tid=activeTable(); const lines=cartLines();
    if(tid&&lines.length) return sendTable(false);
    return oldIncassa?oldIncassa.apply(this,arguments):undefined;
  };
})();


(function(){
  if(window.__SALA_V151_ZLINA_FASI_CARRELLO_VUOTO__) return;
  window.__SALA_V151_ZLINA_FASI_CARRELLO_VUOTO__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  const KDS_KEYS=['zlina_kds','kdc_orders_v142'];
  const LOG_KEY='marina_kds_delivery_log_v15_0';
  const SERVER_KEY='kdc_server_url';
  const SERVER_DEFAULT='http://192.168.1.50:3000';

  function load(k,fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v));}
  function clone(v){try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];}}
  function txt(v){return String(v||'').replace(/\s+/g,' ').trim();}
  function nowISO(){return new Date().toISOString();}
  function nowLabel(){return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
  function uid(){return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*999999);}
  function activeTable(){try{if(window.marinaSalaAPI&&marinaSalaAPI.getActive)return txt(marinaSalaAPI.getActive());}catch(e){} return txt(localStorage.getItem('marina_sala_active_table'));}
  function cartLines(){
    // v15.3 FIX FASE 2: il POS usa la variabile globale `cart`, mentre window.cart può restare [] dopo il primo invio.
    // Prima leggiamo SEMPRE cart reale; window.cart è solo fallback di compatibilità.
    try{
      try{ if(typeof cart!=='undefined' && Array.isArray(cart) && cart.length) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart) && window.cart.length) return clone(window.cart); }catch(e){}
      try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return clone(cart); }catch(e){}
      try{ if(Array.isArray(window.cart)) return clone(window.cart); }catch(e){}
      return [];
    }catch(e){return [];}
  }
  function setCartDirect(lines,render){try{cart=clone(lines);window.cart=cart;}catch(e){} if(render){try{renderComanda();}catch(e){}}}
  function getOrders(){const o=load(K_ORDERS,{});return o&&typeof o==='object'?o:{};}
  function setOrders(o){save(K_ORDERS,o||{});try{localStorage.setItem('marina_sala_ping_v150',String(Date.now()));}catch(e){}}
  function lineName(x){return txt(x&&(x.label||x.name||x.menuName||x.title));}
  function linePrice(x){return Number((x&&x.price)||0);}
  function lineQty(x){const q=Number((x&&x.qty)||1); return Number.isFinite(q)&&q>0?q:1;}
  function lineKey(x){return [lineName(x).toLowerCase(),linePrice(x).toFixed(2),x&&x.haus?'H':'',x&&x.wr?'W':'',x&&x.togo?'T':''].join('|');}
  function signature(lines){const m=new Map();(lines||[]).forEach(x=>{const k=lineKey(x); if(k) m.set(k,(m.get(k)||0)+lineQty(x));});return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,q])=>k+'#'+q).join('§');}

  // FIX fondamentale: se una riga già inviata aumenta da 1x a 2x, invia SOLO la differenza 1x.
  function deltaLines(current,sent){
    const remain=new Map();
    (sent||[]).forEach(x=>{const k=lineKey(x); if(k) remain.set(k,(remain.get(k)||0)+lineQty(x));});
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); if(!k) return;
      const q=lineQty(x);
      const left=remain.get(k)||0;
      if(left>=q){ remain.set(k,left-q); return; }
      if(left>0){ remain.set(k,0); const y=clone([x])[0]; y.qty=q-left; out.push(y); return; }
      out.push(x);
    });
    return out;
  }

  function inferCat(line){let cat=txt(line&&(line.menuCategory||line.category||line.cat||line.group)).toUpperCase(); if(cat)return cat; const n=lineName(line); try{if(typeof inferPosCategoryByName==='function')cat=txt(inferPosCategoryByName(n)).toUpperCase();}catch(e){} return cat;}
  function isKitchen(line){
    const cat=inferCat(line);
    if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat))return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat))return true;
    const n=lineName(line).toLowerCase();
    if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n))return false;
    return true;
  }
  function merge(lines){const m=new Map();(lines||[]).forEach(x=>{const name=lineName(x);if(!name)return;const price=linePrice(x);const cat=inferCat(x);const sku=txt(x&&(x.inventorySku||x.sku))||((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));const key=[sku,name,price.toFixed(2),cat].join('|');const cur=m.get(key)||{sku,inventorySku:sku,name,price,qty:0,category:cat,original:x};cur.qty+=lineQty(x);m.set(key,cur);});return Array.from(m.values());}
  function nextPhase(tableId){let max=0; KDS_KEYS.forEach(k=>(load(k,[])||[]).forEach(o=>{if(o&&String(o.table)===String(tableId)){const p=Number(o.phase||o.round||0)||0;if(p>max)max=p;}})); return max+1;}
  function buildOrder(tableId,rows,station,phase){return{id:uid(),time:nowLabel(),table:tableId,label:String(tableId)+' • FASE '+phase,type:'dine',station,status:'new',source:'vectron-v15-zlina-step',salaTable:tableId,phase,round:phase,createdAt:nowISO(),updatedAt:nowISO(),lines:rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station,status:'new'}))};}
  function push(order){
    KDS_KEYS.forEach(k=>{const list=load(k,[]); if(!list.some(o=>String(o.id)===String(order.id))) list.push(order); save(k,list);});
    const sig={type:'KDS_UPDATE',source:'POS_V15',ts:Date.now(),table:order.table,orderId:order.id};
    try{localStorage.setItem('zlina_kds_signal',JSON.stringify(sig));}catch(e){}
    try{window.dispatchEvent(new Event('storage'));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{...sig,order}}));}catch(e){}
    try{const bc=new BroadcastChannel('zlina_kds_sync');bc.postMessage({...sig,order});setTimeout(()=>bc.close(),250);}catch(e){}
    try{const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,'');fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{});}catch(e){}
  }
  function clearActiveBeforeRender(){try{if(window.marinaSalaAPI&&marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table','');}catch(e){localStorage.setItem('marina_sala_active_table','');}}
  function resetModes(){try{marinaResetScaricoVendita();}catch(e){} try{qtyBuffer='';abholNumber=0;stornMode=false;hausMode=false;wrMode=false;togoMode=false;selectedGroupIndex=-1;selectedRecentOrderId=null;selectedRecentLineIndex=-1;updateQtyDisplay();}catch(e){}}

  function sendTable(forceAll){
    const tid=activeTable();
    if(!tid){alert('Seleziona prima un tavolo.');return false;}
    const orders=getOrders();
    const existing=orders[tid]||{};

    // LOGICA ZLINA CORRETTA:
    // - il carrello corrente contiene SOLO la nuova ordinazione da inviare come nuova FASE
    // - lo storico del tavolo resta in existing.lines e serve per conto/finale
    // - dopo Go KDC il carrello si svuota, ma il tavolo rimane occupato
    const fresh=cartLines();
    if(!fresh.length){alert('Nessuna nuova riga da inviare.');return false;}

    const already=clone(existing.lines||[]);
    const finalLines=already.concat(clone(fresh));
    const phase=nextPhase(tid);
    const merged=merge(fresh);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const ids=[];
    if(kitchen.length){const ord=buildOrder(tid,kitchen,'kitchen',phase);push(ord);ids.push(ord.id);}
    if(bar.length){const ord=buildOrder(tid,bar,'bar',phase);push(ord);ids.push(ord.id);}

    const saved={
      ...existing,
      id:tid,
      status:'occupato',
      lines:clone(finalLines),          // conto finale cumulativo
      openLines:clone(finalLines),
      sentLinesV151:clone(finalLines),  // compatibilità storica, non usata per bloccare le nuove fasi
      sentLinesV150:clone(finalLines),
      sentLinesV143:clone(finalLines),
      sentSignatureV151:signature(finalLines),
      sentAtV151:existing.sentAtV151||nowISO(),
      updatedAt:nowISO(),
      lastKdsIds:ids,
      lastPhase:phase,
      phaseCount:phase
    };
    delete saved.pendingLines;
    orders[tid]=saved;
    setOrders(orders);
    try{if(window.marinaSalaAPI&&marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,saved);}catch(e){}

    // scarico magazzino solo sulla nuova fase; poi pulizia UI senza liberare il tavolo
    setCartDirect(fresh,false);
    try{if(typeof marinaEnsureScaricoVendita==='function')marinaEnsureScaricoVendita('TAVOLO-'+tid+'-FASE-'+phase+'-KDC-'+Date.now());}catch(e){}
    clearActiveBeforeRender();
    setCartDirect([],true);
    resetModes();
    try{if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(window.renderSala) renderSala();}catch(e){}
    try{if(typeof updateSalaHeader==='function')updateSalaHeader();}catch(e){}
    try{localStorage.setItem(LOG_KEY,JSON.stringify([{at:nowISO(),table:tid,phase,ids,names:merged.map(x=>x.name),count:merged.reduce((s,x)=>s+Number(x.qty||1),0)}].concat(load(LOG_KEY,[])).slice(0,150)));}catch(e){}
    alert('Comanda '+tid+' • FASE '+phase+' inviata. Carrello vuoto, conto tavolo aggiornato.');
    return true;
  }

  window.inviaComandaTavolo=function(){return sendTable(false);};
  window.sendActiveTableToKDC=window.inviaComandaTavolo;
  const sideBtn=document.getElementById('btnGoKdcSide'); if(sideBtn){sideBtn.onclick=window.inviaComandaTavolo; sideBtn.textContent='Go\nKDC';}
})();


(function(){
  if(window.__SALA_V154_FIX_FASI_PENDING_REALE__) return;
  window.__SALA_V154_FIX_FASI_PENDING_REALE__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  const KDS_KEYS=['zlina_kds','kdc_orders_v142'];
  const LOG_KEY='marina_kds_delivery_log_v15_4';
  const SERVER_KEY='kdc_server_url';
  const SERVER_DEFAULT='http://192.168.1.50:3000';

  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function nowISO(){ return new Date().toISOString(); }
  function nowLabel(){ return new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); }
  function uid(){ return 'KDC-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*999999); }
  function getOrders(){ const o=load(K_ORDERS,{}); return o&&typeof o==='object'?o:{}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v154',String(Date.now()));}catch(e){} }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function realCart(){
    try{ if(typeof cart !== 'undefined' && Array.isArray(cart)) return clone(cart); }catch(e){}
    try{ if(Array.isArray(window.cart)) return clone(window.cart); }catch(e){}
    return [];
  }
  function setCart(lines, render){
    try{ cart=clone(lines); window.cart=cart; }catch(e){ try{window.cart=clone(lines);}catch(_e){} }
    if(render){ try{ renderComanda(); }catch(e){} }
  }
  function lineName(x){ return txt(x && (x.label || x.name || x.menuName || x.title)); }
  function linePrice(x){ return Number((x&&x.price)||0); }
  function lineQty(x){ const q=Number((x&&x.qty)||1); return Number.isFinite(q)&&q>0?q:1; }
  function lineKey(x){ return [lineName(x).toLowerCase(), linePrice(x).toFixed(2), x&&x.haus?'H':'', x&&x.wr?'W':'', x&&x.togo?'T':''].join('|'); }
  function deltaLines(current, already){
    const sent=new Map();
    (already||[]).forEach(x=>{ const k=lineKey(x); if(k) sent.set(k,(sent.get(k)||0)+lineQty(x)); });
    const out=[];
    (current||[]).forEach(x=>{
      const k=lineKey(x); if(!k) return;
      const q=lineQty(x); const old=sent.get(k)||0;
      if(old>=q){ sent.set(k,old-q); return; }
      const y=clone([x])[0];
      if(old>0){ y.qty=q-old; sent.set(k,0); }
      out.push(y);
    });
    return out;
  }
  function inferCat(line){
    let cat=txt(line&&(line.menuCategory||line.category||line.cat||line.group)).toUpperCase();
    if(cat) return cat;
    try{ if(typeof inferPosCategoryByName==='function') cat=txt(inferPosCategoryByName(lineName(line))).toUpperCase(); }catch(e){}
    return cat;
  }
  function isKitchen(line){
    const cat=inferCat(line);
    if(['GETRAENKE','BEVANDE','BIBITE','KUCHEN','LANGNESE','EIS','GELATI','CAFFE','CAFFÈ','KAFFEE'].includes(cat)) return false;
    if(['SPEISEN','SNACKS','PIZZA','PIZZA_MINI','FISCHBROETCHEN','BACKKARTOFFEL','BACKWAREN','BROT TK','PESCE','RISTORANTE / CUCINA','SURGELATI / TORTE'].includes(cat)) return true;
    const n=lineName(line).toLowerCase();
    if(/wasser|ws |cola|zero|mirinda|schorle|seven|jever|radler|weizen|prosecco|spritz|wein|hugo|rotwein|rabarber|eistee|holunder|kaffee|caff|espresso|cappucci|milch|macchiato|kakao|tee|eis|magnum|cornetto|calippo|capri|flutsch|haribo|nogger|kuchen/.test(n)) return false;
    return true;
  }
  function merge(lines){
    const m=new Map();
    (lines||[]).forEach(x=>{
      const name=lineName(x); if(!name) return;
      const price=linePrice(x); const cat=inferCat(x);
      const sku=txt(x&&(x.inventorySku||x.sku)) || ((isKitchen(x)?'FOOD-':'BAR-')+name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,''));
      const key=[sku,name,price.toFixed(2),cat].join('|');
      const cur=m.get(key)||{sku:sku,inventorySku:sku,name:name,price:price,qty:0,category:cat,original:x};
      cur.qty += lineQty(x);
      m.set(key,cur);
    });
    return Array.from(m.values());
  }
  function nextPhase(tableId, existing){
    let max=Number(existing&&existing.phaseCount||existing&&existing.lastPhase||0)||0;
    KDS_KEYS.forEach(k=>{
      (load(k,[])||[]).forEach(o=>{
        const t=txt(o && (o.table || o.salaTable));
        if(t===txt(tableId)){
          const p=Number(o.phase||o.round||0)||0;
          if(p>max) max=p;
        }
      });
    });
    return max+1;
  }
  function buildOrder(tableId, rows, station, phase){
    return {
      id:uid(),
      time:nowLabel(),
      table:tableId,
      label:String(tableId)+' • FASE '+phase,
      type:'dine',
      station:station,
      status:'new',
      source:'vectron-v15.4-fasi-pending-reale',
      salaTable:tableId,
      phase:phase,
      round:phase,
      createdAt:nowISO(),
      updatedAt:nowISO(),
      lines:rows.map(l=>({sku:l.sku,inventorySku:l.inventorySku,name:l.name,price:Number(l.price||0),qty:Number(l.qty||1),category:l.category||'',group:l.category||'',station:station,status:'new'}))
    };
  }
  function push(order){
    KDS_KEYS.forEach(k=>{
      const list=load(k,[]);
      if(!list.some(o=>String(o.id)===String(order.id))) list.push(order);
      save(k,list);
    });
    const sig={type:'KDS_UPDATE',source:'POS_V15_4',ts:Date.now(),table:order.table,orderId:order.id,phase:order.phase};
    try{ localStorage.setItem('zlina_kds_signal',JSON.stringify(sig)); }catch(e){}
    try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('zlina:kds-update',{detail:{...sig,order:order}})); }catch(e){}
    try{ const bc=new BroadcastChannel('zlina_kds_sync'); bc.postMessage({...sig,order:order}); setTimeout(()=>bc.close(),250); }catch(e){}
    try{ const remote=(localStorage.getItem(SERVER_KEY)||SERVER_DEFAULT).replace(/\/$/,''); fetch(remote+'/api/kds/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{}); }catch(e){}
  }
  function chooseFresh(existing){
    const pending=clone(existing&&existing.pendingLines||[]).filter(x=>lineName(x));
    if(pending.length) return pending;
    const c=realCart().filter(x=>lineName(x));
    if(!c.length) return [];
    const historic=clone(existing&&existing.lines||[]);
    if(historic.length){
      const delta=deltaLines(c,historic);
      return delta.length ? delta : [];
    }
    return c;
  }
  function clearModes(){
    try{ marinaResetScaricoVendita(); }catch(e){}
    try{ qtyBuffer=''; abholNumber=0; stornMode=false; hausMode=false; wrMode=false; togoMode=false; selectedGroupIndex=-1; selectedRecentOrderId=null; selectedRecentLineIndex=-1; updateQtyDisplay(); }catch(e){}
  }
  function sendTable(){
    const tid=activeTable();
    if(!tid){ alert('Seleziona prima un tavolo.'); return false; }
    try{ if(window.marinaSalaAPI && marinaSalaAPI.saveCurrent) marinaSalaAPI.saveCurrent(); }catch(e){}
    const orders=getOrders();
    const existing=orders[tid]||{};
    const fresh=chooseFresh(existing);
    if(!fresh.length){ alert('Nessuna nuova riga da inviare.'); return false; }

    const phase=nextPhase(tid,existing);
    const merged=merge(fresh);
    const kitchen=merged.filter(x=>isKitchen(x.original));
    const bar=merged.filter(x=>!isKitchen(x.original));
    const ids=[];
    if(kitchen.length){ const ord=buildOrder(tid,kitchen,'kitchen',phase); push(ord); ids.push(ord.id); }
    if(bar.length){ const ord=buildOrder(tid,bar,'bar',phase); push(ord); ids.push(ord.id); }

    const finalLines=clone(existing.lines||[]).concat(clone(fresh));
    const saved={
      ...existing,
      id:tid,
      status:'occupato',
      lines:finalLines,
      openLines:finalLines,
      pendingLines:[],
      updatedAt:nowISO(),
      lastKdsIds:ids,
      lastPhase:phase,
      phaseCount:phase
    };
    orders[tid]=saved;
    setOrders(orders);
    try{ if(window.marinaSalaAPI && marinaSalaAPI.setOrder) marinaSalaAPI.setOrder(tid,saved); }catch(e){}

    setCart(fresh,false);
    try{ if(typeof marinaEnsureScaricoVendita==='function') marinaEnsureScaricoVendita('TAVOLO-'+tid+'-FASE-'+phase+'-KDC-'+Date.now()); }catch(e){}
    setCart([],true);
    clearModes();
    try{ if(window.marinaSalaAPI && marinaSalaAPI.render) marinaSalaAPI.render(); }catch(e){}
    try{ localStorage.setItem(LOG_KEY,JSON.stringify([{at:nowISO(),table:tid,phase:phase,ids:ids,names:merged.map(x=>x.name)}].concat(load(LOG_KEY,[])).slice(0,200))); }catch(e){}
    alert('Comanda '+tid+' • FASE '+phase+' inviata. Carrello vuoto, conto tavolo aggiornato.');
    return true;
  }
  window.inviaComandaTavolo=function(){ return sendTable(); };
  window.sendActiveTableToKDC=window.inviaComandaTavolo;
  document.addEventListener('DOMContentLoaded',function(){
    setTimeout(function(){
      const b=document.getElementById('btnGoKdcSide');
      if(b){ b.onclick=window.inviaComandaTavolo; b.textContent='Go\nKDC'; }
    },50);
  });
  try{ const b=document.getElementById('btnGoKdcSide'); if(b){ b.onclick=window.inviaComandaTavolo; b.textContent='Go\nKDC'; } }catch(e){}
})();


(function(){
  if(window.__SALA_V155_ABHOL_QUICK_EXIT_TABLE__) return;
  window.__SALA_V155_ABHOL_QUICK_EXIT_TABLE__ = true;

  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(window.marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function cartCount(){
    try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return cart.length; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length; }catch(e){}
    return 0;
  }
  function leaveTableContextForQuickAbhol(){
    const tid=activeTable();
    if(!tid) return false;
    // Se il carrello POS è vuoto, il prossimo numero deve essere Abhol/self-service,
    // non un'aggiunta al tavolo rimasto selezionato.
    if(cartCount()===0){
      try{ if(window.marinaSalaAPI && marinaSalaAPI.clearActive) window.marinaSalaAPI.clearActive(); }catch(e){}
      try{ localStorage.setItem('marina_sala_active_table',''); }catch(e){}
      try{ if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
      return true;
    }
    return false;
  }

  const oldAssign = window.assignAbhol;
  window.assignAbhol = function(){
    leaveTableContextForQuickAbhol();
    if(typeof oldAssign === 'function') return oldAssign.apply(this, arguments);
    const n=parseInt((typeof qtyBuffer!=='undefined'?qtyBuffer:''),10);
    if(!isNaN(n)&&n>0){
      try{ abholNumber=n; window.abholNumber=n; }catch(e){ window.abholNumber=n; }
      try{ qtyBuffer=''; updateQtyDisplay(); }catch(e){}
      try{ renderComanda(); }catch(e){}
    }
  };

  // Anche il tasto laterale Abhol deve uscire dal tavolo se non c'è una nuova comanda tavolo in corso.
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(function(){
      const b=document.getElementById('btnAbholSide');
      if(b){ b.onclick=function(){ window.assignAbhol(); }; }
    },80);
  });

  // Premendo Escape con carrello vuoto esce dalla modalità tavolo e torna ad Abholnummer.
  const oldEsc = window.escapeAction;
  window.escapeAction = function(){
    const did = leaveTableContextForQuickAbhol();
    if(did){
      try{ renderComanda(); }catch(e){}
      return;
    }
    if(typeof oldEsc==='function') return oldEsc.apply(this, arguments);
  };
})();


(function(){
  if(window.__SALA_V156_CONTO_INCASSO_BAR__) return;
  window.__SALA_V156_CONTO_INCASSO_BAR__ = true;

  const K_ORDERS='marina_sala_orders_v1';
  function load(k,fb){ try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;} }
  function save(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
  function clone(v){ try{return JSON.parse(JSON.stringify(v||[]));}catch(e){return [];} }
  function txt(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function activeTable(){
    try{ if(window.marinaSalaAPI && marinaSalaAPI.getActive) return txt(marinaSalaAPI.getActive()); }catch(e){}
    return txt(localStorage.getItem('marina_sala_active_table'));
  }
  function getOrders(){ const o=load(K_ORDERS,{}); return o&&typeof o==='object'?o:{}; }
  function setOrders(o){ save(K_ORDERS,o||{}); try{localStorage.setItem('marina_sala_ping_v156',String(Date.now()));}catch(e){} }
  function setCart(lines, render){
    try{ cart=clone(lines); window.cart=cart; }catch(e){ try{window.cart=clone(lines);}catch(_e){} }
    if(render){ try{ renderComanda(); }catch(e){} }
  }
  function cartCount(){
    try{ if(typeof cart!=='undefined' && Array.isArray(cart)) return cart.length; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length; }catch(e){}
    return 0;
  }
  function orderLines(o){
    return clone((o&&o.lines&&o.lines.length?o.lines:(o&&o.openLines&&o.openLines.length?o.openLines:[]))).filter(x=>x && String(x.label||x.name||x.menuName||x.title||'').trim());
  }
  function showPrint(){
    try{ document.getElementById('foodPrint').textContent=buildPrinterText('food'); }catch(e){}
    try{ document.getElementById('drinkPrint').textContent=buildPrinterText('drink'); }catch(e){}
    try{ document.getElementById('cashPrint').textContent=buildPrinterText('cash'); }catch(e){}
    try{ document.getElementById('printOverlay').classList.add('show'); }catch(e){}
  }
  function prepareTableCheckout(tid){
    const orders=getOrders();
    const o=orders[tid]||{};
    const lines=orderLines(o);
    if(!tid || !lines.length) return false;
    window.__salaCheckoutTable=tid;
    window.__salaCheckoutLoadedFromOrder=true;
    setCart(lines,true);
    showPrint();
    return true;
  }

  const oldSalaSetConto=window.salaSetConto;
  window.salaSetConto=function(){
    const tid=activeTable();
    if(typeof oldSalaSetConto==='function') oldSalaSetConto.apply(this,arguments);
    if(tid){
      const o=getOrders();
      if(o[tid]){ o[tid].status='conto'; o[tid].contoRequested=true; setOrders(o); }
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
    }
  };

  const oldIncassaBar=window.incassaBar;
  window.incassaBar=function(){
    const tid=activeTable();
    if(tid){
      const o=getOrders()[tid]||{};
      const isConto=(o.status==='conto' || o.contoRequested===true);
      if(isConto && cartCount()===0){
        if(prepareTableCheckout(tid)) return;
      }
    }
    return oldIncassaBar ? oldIncassaBar.apply(this,arguments) : undefined;
  };

  const oldConfirm=window.confirmIncassoBar;
  window.confirmIncassoBar=function(){
    const tid=txt(window.__salaCheckoutTable||'');
    if(tid && window.__salaCheckoutLoadedFromOrder){
      const r=oldConfirm ? oldConfirm.apply(this,arguments) : undefined;
      const o=getOrders();
      delete o[tid];
      setOrders(o);
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.clearActive) marinaSalaAPI.clearActive(); else localStorage.setItem('marina_sala_active_table',''); }catch(e){ localStorage.setItem('marina_sala_active_table',''); }
      setCart([],true);
      window.__salaCheckoutTable='';
      window.__salaCheckoutLoadedFromOrder=false;
      try{ if(window.marinaSalaAPI&&marinaSalaAPI.render) marinaSalaAPI.render(); else if(typeof renderSala==='function') renderSala(); }catch(e){}
      try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
      try{ if(typeof closePrintOverlay==='function') closePrintOverlay(); }catch(e){}
      return r;
    }
    return oldConfirm ? oldConfirm.apply(this,arguments) : undefined;
  };
})();


(function(){
  if(window.__SALA_V157_BAR_DIRETTO__) return;
  window.__SALA_V157_BAR_DIRETTO__ = true;

  function clone(v){ try { return JSON.parse(JSON.stringify(v || [])); } catch(e){ return []; } }
  function getApi(){ return window.marinaSalaAPI || null; }
  function getActiveTable(){
    try { return (getApi() && getApi().getActive && getApi().getActive()) || localStorage.getItem('marina_sala_active_table') || ''; }
    catch(e){ return localStorage.getItem('marina_sala_active_table') || ''; }
  }
  function getOrders(){
    try { return (getApi() && getApi().getOrders && getApi().getOrders()) || JSON.parse(localStorage.getItem('marina_sala_orders_v1') || '{}') || {}; }
    catch(e){ return {}; }
  }
  function setCartNoRender(lines){
    try { cart = clone(lines); window.cart = cart; } catch(e){}
  }
  function total(lines){
    return (lines || []).reduce(function(s,x){ return s + ((x && x.haus) ? 0 : Number((x && x.price) || 0) * Number((x && x.qty) || 1)); }, 0);
  }
  function money(v){
    try { return euro(v); } catch(e){ return Number(v || 0).toFixed(2).replace('.', ','); }
  }
  function showCashOverlayForTable(tid, lines){
    setCartNoRender(lines);
    window.__salaCheckoutTable = tid;
    try { document.getElementById('foodPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('food') : ''; } catch(e){}
    try { document.getElementById('drinkPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('drink') : ''; } catch(e){}
    try { document.getElementById('cashPrint').textContent = (typeof buildPrinterText === 'function') ? buildPrinterText('cash') : ('TAVOLO '+tid+'\nTOTALE: '+money(total(lines))+' €\nPAGAMENTO: BAR'); } catch(e){}
    try { document.getElementById('printOverlay').classList.add('show'); } catch(e){}
  }

  window.salaIncassaBarDiretto = function(){
    const tid = String(getActiveTable() || '').trim();
    if(!tid){ alert('Seleziona prima un tavolo.'); return; }
    try { if(getApi() && getApi().saveCurrent) getApi().saveCurrent(); } catch(e){}
    const rec = getOrders()[tid] || {};
    const lines = clone([].concat(rec.lines || [], rec.pendingLines || []));
    if(!lines.length){ alert('Nessun conto da incassare per '+tid); return; }
    const ok = confirm('Incassare '+tid+' con BAR per '+money(total(lines))+' €?');
    if(!ok) return;
    showCashOverlayForTable(tid, lines);
  };
})();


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


(function(){
  if(window.__MANAGER_MOBILE_BERICHT_V179__) return;
  window.__MANAGER_MOBILE_BERICHT_V179__ = true;

  const KEY_MOVS='marina_inventory_movements_v1';
  const KEY_PRODUCTS='marina_inventory_products_v1';
  let lastManagerSnapshot=null;

  function safeJSON(v,fb){try{return JSON.parse(v||JSON.stringify(fb));}catch(e){return fb;}}
  function read(k,fb){return safeJSON(localStorage.getItem(k),fb);}
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim();}
  function eur(n){return Number(n||0).toLocaleString('it-IT',{style:'currency',currency:'EUR'});}
  function qty(n){return (Math.round(Number(n||0)*100)/100).toString().replace('.',',');}
  function startOfDay(d){const x=new Date(d);x.setHours(0,0,0,0);return x;}
  function endOfDay(d){const x=new Date(d);x.setHours(23,59,59,999);return x;}
  function movementDate(m){return new Date((m&&(m.at||m.createdAt||m.date||m.updatedAt))||0);}
  function isSale(m){const t=norm(m&&m.type), ref=String((m&&m.ref)||'').toUpperCase(), note=norm(m&&m.note);return t.includes('sale')||t.includes('vendita')||t.includes('scarico')||ref.startsWith('POS-')||note.includes('vendita pos')||note.includes('scarico automatico');}
  function isLoad(m){const t=norm(m&&m.type);return t.includes('load')||t.includes('carico')||t.includes('purchase')||t.includes('fornitore');}
  function valueOf(m,q){const direct=Number(m&&(m.saleValue||m.value||m.total)); if(direct) return direct; const unit=Number(m&&(m.salePrice||m.unitPrice||m.price)); return unit?unit*(q||Math.abs(Number(m.qty||0))):0;}
  function b64enc(obj){return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));}
  function escCSV(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}

  function collectForDay(dateISO){
    const d=dateISO?new Date(dateISO+'T00:00:00'):new Date();
    const start=startOfDay(d), end=endOfDay(d);
    const products=read(KEY_PRODUCTS,[]);
    const pmap=new Map(products.map(p=>[String(p.sku||''),p]));
    const movs=read(KEY_MOVS,[]).filter(m=>{const md=movementDate(m);return md>=start&&md<=end;});
    const sales=movs.filter(isSale);
    const loads=movs.filter(isLoad);
    const items=new Map(), cats=new Map();
    let totalQty=0,totalValue=0;
    sales.forEach(m=>{
      const q=Math.abs(Number(m.qty||m.quantity||0)); if(!q) return;
      const p=pmap.get(String(m.sku||''))||{};
      const name=String(m.name||m.label||p.name||p.menuName||m.sku||'Articolo');
      const cat=String(m.category||m.menuCategory||p.category||p.menuCategory||'Senza categoria');
      const val=valueOf(m,q);
      const key=String(m.sku||cat+'|'+name);
      const r=items.get(key)||{sku:String(m.sku||''),name,category:cat,qty:0,value:0,unit:m.unit||p.unit||'pz'};
      r.qty+=q; r.value+=val; items.set(key,r);
      const c=cats.get(cat)||{category:cat,qty:0,value:0}; c.qty+=q; c.value+=val; cats.set(cat,c);
      totalQty+=q; totalValue+=val;
    });
    const rows=Array.from(items.values()).sort((a,b)=>b.qty-a.qty||b.value-a.value||a.name.localeCompare(b.name));
    const catRows=Array.from(cats.values()).sort((a,b)=>b.value-a.value||b.qty-a.qty);
    const lowStock=products.filter(p=>Number(p.min||0)>0 && Number(p.qty||0)<=Number(p.min||0)).slice(0,25).map(p=>({sku:p.sku,name:p.name||p.menuName,qty:Number(p.qty||0),min:Number(p.min||0),unit:p.unit||'pz'}));
    const tablesObj=safeJSON(localStorage.getItem('zlina_tables'),{});
    const tables=Object.entries(tablesObj||{}).filter(([k,t])=>t&&t.open!==false&&(t.lines||[]).length).map(([id,t])=>({id:id,qty:(t.lines||[]).reduce((a,l)=>a+Number(l.qty||1),0),total:(t.lines||[]).reduce((a,l)=>a+Number(l.price||0)*Number(l.qty||1),0),contoRequested:!!t.contoRequested,lines:(t.lines||[]).slice(0,20)}));
    const kds=(safeJSON(localStorage.getItem('zlina_kds'),[])||[]).filter(o=>!['done','served','deleted','paid'].includes(String(o.status||''))).slice(-80);
    return {version:'manager_mobile_v18_2_live_server',createdAt:new Date().toISOString(),dateISO:(dateISO||new Date().toISOString().slice(0,10)),start:start.toISOString(),end:end.toISOString(),totals:{items:rows.length,qty:totalQty,value:totalValue,saleMovements:sales.length,loadMovements:loads.length},topSeller:rows.slice(0,50),pKombi:rows,categories:catRows,lowStock, tables, kds, movements:movs.slice(-80).reverse()};
  }

  function buildReportText(snap){
    let out='MARINA POS - MANAGER BERICHT\n';
    out+='Data: '+snap.dateISO+'\n';
    out+='Creato: '+new Date(snap.createdAt).toLocaleString('it-IT')+'\n';
    out+='================================\n';
    out+='CASSA / USCITE\n';
    out+='Incasso stimato: '+eur(snap.totals.value)+'\n';
    out+='Pezzi usciti: '+qty(snap.totals.qty)+'\n';
    out+='Articoli: '+snap.totals.items+'\n';
    out+='Movimenti vendita: '+snap.totals.saleMovements+'\n\n';
    out+='TOP SELLER\n';
    if(!snap.topSeller.length) out+='Nessuna vendita.\n';
    snap.topSeller.forEach((r,i)=>{out+=String(i+1).padStart(2,'0')+'. '+String(r.name).padEnd(24,' ').slice(0,24)+' '+String(qty(r.qty)+'x').padStart(8,' ')+' '+eur(r.value)+'\n';});
    out+='\nP-KOMBI / PRODOTTI USCITI\n';
    let last='';
    snap.pKombi.forEach(r=>{if(r.category!==last){last=r.category; out+='\n['+last+']\n';} out+='- '+String(r.name).padEnd(26,' ').slice(0,26)+' '+qty(r.qty)+'x\n';});
    out+='\nLOW STOCK\n';
    if(!snap.lowStock.length) out+='Nessun articolo sotto scorta.\n';
    snap.lowStock.forEach(r=>{out+='- '+r.name+': '+qty(r.qty)+' / min '+qty(r.min)+' '+(r.unit||'')+'\n';});
    return out;
  }

  function cleanHost(v){
    return String(v||'').trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'').replace(/:8080$/,'');
  }
  function managerHost(){
    const saved=cleanHost(localStorage.getItem('marina_manager_host_v1')||'');
    if(location.protocol === 'http:' || location.protocol === 'https:') return location.host.replace(/:8080$/,'');
    return saved || '192.168.1.44';
  }
  function managerBaseURL(){
    const fileName='manager_mobile_bericht.html';
    if(location.protocol === 'http:' || location.protocol === 'https:'){
      return location.href.replace(/[^\/]*$/, fileName).replace(/#.*$/,'');
    }
    return 'http://' + managerHost() + ':8080/' + fileName;
  }
  function managerURL(){
    // Link corto: il telefono legge i dati live da /api/latest del server locale.
    return managerBaseURL() + '?live=1&t=' + Date.now();
  }
  function fallbackSnapshotURL(snap){
    // Solo fallback se il server non è avviato. Non è usato nel QR perché rende il QR troppo denso.
    return managerBaseURL()+'#snapshot='+encodeURIComponent(b64enc(snap));
  }
  async function pushManagerSnapshot(snap){
    const status=document.getElementById('managerMobileQrStatus');
    const url='http://' + managerHost() + ':8080/api/snapshot';
    try{
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snap)});
      if(!res.ok) throw new Error('HTTP '+res.status);
      if(status) status.textContent='Dati aggiornati sul server locale: '+new Date().toLocaleTimeString('it-IT');
      return true;
    }catch(e){
      if(status) status.textContent='Server non raggiunto: avvia START_MANAGER_SERVER.bat e controlla IP.';
      return false;
    }
  }
  function setManagerQR(link){
    const qr=document.getElementById('managerMobileQr');
    const cap=document.getElementById('managerMobileQrCaption');
    const warn=document.getElementById('managerMobileWarning');
    if(qr){
      // QR nitido da servizio esterno solo per generare immagine. Il contenuto è breve.
      qr.src='https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=20&ecc=M&data='+encodeURIComponent(link);
      qr.onerror=function(){
        // Fallback visivo: niente schermata vuota, l’indirizzo resta copiabile.
        qr.removeAttribute('src');
        qr.alt='QR non caricato: usa il link testuale';
      };
    }
    if(cap) cap.textContent='Scansiona dal telefono';
    if(warn){
      warn.style.display='block';
      warn.innerHTML='Avvia <b>START_MANAGER_SERVER.bat</b>. Il QR ora è corto e si aggiorna leggendo <b>/api/latest</b>. Se il QR non si carica, copia il link sotto.';
    }
  }
  window.refreshManagerMobileQR=async function(){
    const hostEl=document.getElementById('managerMobileHost');
    if(hostEl && hostEl.value.trim()) localStorage.setItem('marina_manager_host_v1', cleanHost(hostEl.value));
    const snap=collectForDay();
    lastManagerSnapshot=snap;
    await pushManagerSnapshot(snap);
    const link=managerURL();
    const linkEl=document.getElementById('managerMobileLink'); if(linkEl) linkEl.value=link;
    setManagerQR(link);
  };

  window.openManagerMobileBericht=function(){
    const snap=collectForDay();
    lastManagerSnapshot=snap;
    const text=buildReportText(snap);
    const hostEl=document.getElementById('managerMobileHost'); if(hostEl) hostEl.value=localStorage.getItem('marina_manager_host_v1')||'';
    const txtEl=document.getElementById('managerMobileText'); if(txtEl) txtEl.value=text;
    const ov=document.getElementById('managerMobileOverlay'); if(ov) ov.classList.add('show');
    setTimeout(()=>refreshManagerMobileQR(),50);
  };
  window.closeManagerMobileBericht=function(){const ov=document.getElementById('managerMobileOverlay'); if(ov) ov.classList.remove('show');};
  window.openManagerMobileWindow=function(){
    const snap=lastManagerSnapshot||collectForDay();
    pushManagerSnapshot(snap).then(()=>window.open(managerURL(),'_blank'));
  };
  window.copyManagerMobileReport=function(){
    const text=(document.getElementById('managerMobileText')||{}).value||buildReportText(lastManagerSnapshot||collectForDay());
    if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>alert('Bericht copiato'));
    else {prompt('Copia Bericht', text);}
  };
  window.shareManagerMobileReport=function(){
    const snap=lastManagerSnapshot||collectForDay();
    const text=buildReportText(snap);
    const url=managerURL();
    if(navigator.share){navigator.share({title:'Manager Bericht '+snap.dateISO,text:text,url:url}).catch(()=>{});} else {prompt('Copia e invia sul telefono', text+'\n\n'+url);}
  };
  window.downloadManagerMobileCSV=function(){
    const snap=lastManagerSnapshot||collectForDay();
    const lines=['categoria;sku;articolo;quantita;incasso'].concat(snap.pKombi.map(r=>[r.category,r.sku,r.name,r.qty,r.value].map(escCSV).join(';')));
    const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='manager-bericht-'+snap.dateISO+'.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };

  // === MANAGER MOBILE STABILE v18.4 ===
  // 1) il POS pubblica uno snapshot reale sul server locale;
  // 2) il telefono legge /api/latest;
  // 3) i comandi CONTROL dal telefono vengono messi in coda e il POS li applica.
  let __managerLastPush=0;
  let __managerLastCommandId=localStorage.getItem('marina_manager_last_command_id_v1')||'';

  async function managerServerPing(){
    try{
      const res=await fetch('http://' + managerHost() + ':8080/api/ping?ts=' + Date.now(), {cache:'no-store'});
      return !!(res && res.ok);
    }catch(e){ return false; }
  }

  async function pushManagerSnapshotAuto(force){
    const now=Date.now();
    if(!force && now-__managerLastPush<2500) return;
    __managerLastPush=now;
    try{ await pushManagerSnapshot(collectForDay()); }catch(e){}
  }

  function applyManagerCommand(cmd){
    if(!cmd || !cmd.action) return false;
    if(cmd.action === 'kds_status'){
      const orderId=String(cmd.orderId||cmd.kdsId||cmd.ticketId||cmd.id||'');
      const status=String(cmd.status||'');
      if(!orderId || !status) return false;
      const kds=safeJSON(localStorage.getItem('zlina_kds'),[]);
      let changed=false;
      kds.forEach(o=>{
        if(String(o.id)===orderId || String(o.ticketId||'')===orderId){
          o.status=status;
          o.updatedAt=new Date().toISOString();
          changed=true;
        }
      });
      if(changed){
        localStorage.setItem('zlina_kds', JSON.stringify(kds));
        try{ window.dispatchEvent(new StorageEvent('storage',{key:'zlina_kds'})); }catch(e){ try{ window.dispatchEvent(new Event('storage')); }catch(_){} }
        try{ if(typeof renderKDS==='function') renderKDS(); }catch(e){}
        try{ if(typeof renderTables==='function') renderTables(); }catch(e){}
        return true;
      }
    }
    return false;
  }

  async function pollManagerCommands(){
    try{
      const url='http://' + managerHost() + ':8080/api/commands?after=' + encodeURIComponent(__managerLastCommandId) + '&ts=' + Date.now();
      const res=await fetch(url,{cache:'no-store'});
      if(!res.ok) return;
      const data=await res.json();
      const cmds=Array.isArray(data.commands)?data.commands:[];
      cmds.forEach(cmd=>{
        if(cmd && cmd.id){
          applyManagerCommand(cmd);
          __managerLastCommandId=String(cmd.id);
          localStorage.setItem('marina_manager_last_command_id_v1', __managerLastCommandId);
        }
      });
    }catch(e){}
  }

  function startManagerMobileStableBus(){
    setTimeout(()=>pushManagerSnapshotAuto(true),800);
    setInterval(()=>pushManagerSnapshotAuto(false),3000);
    setInterval(pollManagerCommands,1200);
    window.addEventListener('storage', ()=>pushManagerSnapshotAuto(true));
    document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) pushManagerSnapshotAuto(true); });
    managerServerPing().then(ok=>{
      const st=document.getElementById('managerMobileQrStatus');
      if(st && ok) st.textContent='Server Manager collegato: snapshot e comandi attivi';
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', startManagerMobileStableBus);
  else startManagerMobileStableBus();
})();


(function(){
if(window.__TOP_SELLER_ANALYTICS_QUICK_RELOAD_V183__) return;
window.__TOP_SELLER_ANALYTICS_QUICK_RELOAD_V183__ = true;

const KEY_MOVS = 'marina_inventory_movements_v1';
const KEY_PRODUCTS = 'marina_inventory_products_v1';
let currentRange = 'today';
let currentMode = 'qty';
let currentView = 'quick';
let lastData = null;

function isBerichtOpen(){
  const ov=document.getElementById('berichtOriginalOverlay');
  return !!(ov && ov.classList.contains('show'));
}
function syncTopSellerBerichtVisibility(){
  const visible=isBerichtOpen();
  document.body.classList.toggle('topSellerBerichtVisible', visible);
  if(!visible){
    const panel=document.getElementById('topSellerPanel');
    const door=document.getElementById('topSellerDoor');
    if(panel){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); }
    if(door){ door.setAttribute('aria-expanded','false'); }
  }
}

function esc(s){return String(s||'').replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c];});}
function readJSON(k, fb){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fb));}catch(e){return fb;}}
function eur(n){return Number(n||0).toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:2});}
function niceNum(n){return (Math.round(Number(n||0)*100)/100).toString().replace('.',',');}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();}
function startOfDay(d){const x=new Date(d); x.setHours(0,0,0,0); return x;}
function endOfDay(d){const x=new Date(d); x.setHours(23,59,59,999); return x;}
function startOfWeek(d){const x=startOfDay(d); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return x;}
function startOfMonth(d){const x=startOfDay(d); x.setDate(1); return x;}
function rangeFor(kind, offset){
  const now=new Date(); let s,e;
  if(kind==='yesterday'){const y=new Date(now); y.setDate(y.getDate()-1); s=startOfDay(y); e=endOfDay(y);}
  else if(kind==='week'){s=startOfWeek(now); e=now; if(offset){e=new Date(s.getTime()-1); s=startOfWeek(e);}}
  else if(kind==='month'){s=startOfMonth(now); e=now; if(offset){e=new Date(s.getTime()-1); s=startOfMonth(e);}}
  else if(kind==='all'){s=new Date(0); e=new Date(8640000000000000);}
  else {s=startOfDay(now); e=now; if(offset){const y=new Date(now); y.setDate(y.getDate()-1); s=startOfDay(y); e=endOfDay(y);}}
  return {start:s,end:e};
}
function isSale(m){
  const t=norm(m && m.type), n=norm(m && m.note), r=String((m&&m.ref)||'').toUpperCase();
  return t.includes('sale') || t.includes('vendita') || t.includes('scarico') || r.startsWith('POS-') || n.includes('vendita pos') || n.includes('scarico automatico');
}
function movementDate(m){return new Date((m && (m.at||m.createdAt||m.date)) || 0);}
function movementQty(m){return Math.abs(Number((m && (m.qty || m.quantity)) || 0));}
function movementValue(m, qty){
  const direct=Number(m && (m.saleValue || m.value || m.total));
  if(direct) return direct;
  const unit=Number(m && (m.salePrice || m.unitPrice || m.price));
  return unit ? unit * (qty||movementQty(m)) : 0;
}
function labelOf(m){return String((m && (m.name || m.label || m.menuName || m.sku)) || 'Articolo');}
function catOf(m){return String((m && (m.category || m.menuCategory)) || 'Senza categoria');}
function productMap(){
  const map=new Map();
  readJSON(KEY_PRODUCTS,[]).forEach(p=>{
    if(!p) return;
    const sku=String(p.sku||''); if(sku) map.set('sku:'+sku,p);
    const key=norm((p.menuCategory||p.category||'')+'|'+(p.menuName||p.name||'')); if(key) map.set('name:'+key,p);
    const key2=norm(p.menuName||p.name||''); if(key2 && !map.has('plain:'+key2)) map.set('plain:'+key2,p);
  });
  return map;
}
function findProductForRow(row, pmap){
  if(row.sku && pmap.has('sku:'+row.sku)) return pmap.get('sku:'+row.sku);
  const key=norm((row.category||'')+'|'+(row.name||''));
  if(key && pmap.has('name:'+key)) return pmap.get('name:'+key);
  const plain=norm(row.name||'');
  return pmap.get('plain:'+plain)||{};
}
function reloadArea(row){
  const s=norm((row.category||'')+' '+(row.name||'')+' '+(row.sku||''));
  if(s.includes('langnese')||s.includes('magnum')||s.includes('calippo')||s.includes('cornetto')||s.includes('flutsch')||s.includes('nogger')) return 'Gelati';
  if(s.includes('getraenke')||s.includes('getranke')||s.includes('cola')||s.includes('bier')||s.includes('jever')||s.includes('weizen')||s.includes('wasser')||s.includes('espresso')||s.includes('kaffee')||s.includes('spritz')) return 'Bar';
  if(s.includes('speisen')||s.includes('snacks')||s.includes('pommes')||s.includes('backfisch')||s.includes('schnitzel')||s.includes('pollo')||s.includes('lachs')) return 'Cucina';
  return 'Banco';
}
function collect(kind, offset){
  const range=rangeFor(kind, offset);
  const movs=readJSON(KEY_MOVS,[]).filter(m=>isSale(m)).filter(m=>{const d=movementDate(m); return d>=range.start && d<=range.end;});
  const items=new Map(), cats=new Map(); let totalQty=0,totalValue=0;
  movs.forEach(m=>{
    const qty=movementQty(m); if(!qty) return;
    const value=movementValue(m, qty);
    const key=String(m.sku || catOf(m)+'|'+labelOf(m));
    const old=items.get(key)||{sku:String(m.sku||''), name:labelOf(m), category:catOf(m), qty:0, value:0, count:0};
    old.qty+=qty; old.value+=value; old.count+=1;
    if(!old.name || old.name===old.sku) old.name=labelOf(m);
    items.set(key, old);
    const ckey=catOf(m);
    const co=cats.get(ckey)||{name:ckey, qty:0, value:0};
    co.qty+=qty; co.value+=value; cats.set(ckey,co);
    totalQty+=qty; totalValue+=value;
  });
  const itemRows=Array.from(items.values()).sort((a,b)=> currentMode==='value' ? (b.value-a.value || b.qty-a.qty) : (b.qty-a.qty || b.value-a.value));
  const catRows=Array.from(cats.values()).sort((a,b)=>b.value-a.value || b.qty-a.qty);
  return {range, items:itemRows, cats:catRows, totalQty, totalValue, movementCount:movs.length};
}
function withTrend(data){
  if(currentRange==='all') return data.items.map(x=>Object.assign({trend:null},x));
  const prev=collect(currentRange,true);
  const pmap=new Map(prev.items.map(x=>[x.sku||x.name,x]));
  return data.items.map(x=>{
    const p=pmap.get(x.sku||x.name); const base=currentMode==='value' ? Number(p&&p.value||0) : Number(p&&p.qty||0);
    const cur=currentMode==='value' ? Number(x.value||0) : Number(x.qty||0);
    let trend=null; if(base>0) trend=((cur-base)/base)*100; else if(cur>0) trend=100;
    return Object.assign({trend},x);
  });
}
function reloadRows(data){
  const pmap=productMap();
  return data.items.map(row=>{
    const p=findProductForRow(row,pmap);
    const stock=Number(p.qty||0), min=Number(p.min||0), unit=p.unit||row.unit||'pz';
    const target = min>0 ? Math.max(min*2, row.qty) : row.qty;
    const suggest = Math.max(0, Math.ceil(target - stock));
    const urgent = min>0 && stock <= min;
    const warn = urgent || row.qty >= Math.max(8, min || 8) || suggest>0;
    return Object.assign({}, row, {stock,min,unit,target,suggest,urgent,warn,area:reloadArea(row)});
  }).filter(r=>r.warn || r.qty>=5).sort((a,b)=>(b.urgent-a.urgent)||(b.suggest-a.suggest)||(b.qty-a.qty));
}
function setText(id,v){const el=document.getElementById(id); if(el) el.textContent=v;}
function renderTopSeller(){
  const panel=document.getElementById('topSellerPanel'); if(panel) panel.setAttribute('data-view', currentView);
  const rows=document.getElementById('topSellerRows'); if(!rows) return;
  const data=collect(currentRange,false); lastData=data;
  const items=withTrend(data);
  setText('topSellerKpiItems', String(data.items.length));
  setText('topSellerKpiQty', niceNum(data.totalQty));
  setText('topSellerKpiValue', currentView==='quick' ? '—' : eur(data.totalValue));
  const subtitle=document.querySelector('.topSellerSubtitle');
  if(subtitle) subtitle.textContent = currentView==='reload' ? 'Ricarica consigliata da uscite + stock' : (currentView==='quick' ? 'Graduatoria prodotti singoli in tempo reale' : 'Analytics da journal movimenti inventario');
  if(!items.length){ rows.innerHTML='<div style="opacity:.72;padding:12px;text-align:center;border:1px dashed rgba(255,255,255,.18);border-radius:12px">Nessuna vendita nel periodo selezionato</div>'; }
  else{
    rows.innerHTML=items.map((x,i)=>{
      let t='', cls='flat';
      if(typeof x.trend==='number' && isFinite(x.trend)){
        if(x.trend>1){cls='up'; t='↑ '+Math.round(x.trend)+'%';}
        else if(x.trend<-1){cls='down'; t='↓ '+Math.abs(Math.round(x.trend))+'%';}
        else {cls='flat'; t='→';}
      }
      return `<div class="topSellerRow"><div class="topSellerRank">${i+1}</div><div class="topSellerName" title="${esc(x.name)}">${esc(x.name)}</div><div class="topSellerQty">${niceNum(x.qty)}x</div><div class="topSellerValue">${eur(x.value)}</div><div class="topSellerTrend ${cls}">${t}</div></div>`;
    }).join('');
  }
  const cats=document.getElementById('topSellerCategories');
  if(cats){ cats.innerHTML=data.cats.length ? data.cats.map(c=>`<div class="topSellerCatRow"><div class="topSellerCatName" title="${esc(c.name)}">${esc(c.name)}</div><div class="topSellerCatQty">${niceNum(c.qty)}x</div><div class="topSellerCatValue">${eur(c.value)}</div></div>`).join('') : '<div style="opacity:.65;padding:8px;text-align:center">Nessuna categoria</div>'; }
  const rel=document.getElementById('topSellerReloadRows');
  if(rel){
    const rr=reloadRows(data);
    rel.innerHTML = rr.length ? rr.map(r=>`<div class="topSellerReloadRow ${r.urgent?'urgent':'warn'}"><div><div class="topSellerReloadName" title="${esc(r.name)}">${esc(r.name)}</div><div class="topSellerReloadMeta"><span class="topSellerReloadArea">${esc(r.area)}</span> • stock ${niceNum(r.stock)} / min ${niceNum(r.min)} ${esc(r.unit)}</div></div><div class="topSellerReloadSold">${niceNum(r.qty)}x usc.</div><div class="topSellerReloadQty">${r.suggest>0?('+'+niceNum(r.suggest)):'controlla'}</div></div>`).join('') : '<div style="opacity:.72;padding:12px;text-align:center;border:1px dashed rgba(255,255,255,.18);border-radius:12px">Nessuna ricarica critica nel periodo</div>';
  }
  const meta=document.getElementById('topSellerMeta');
  if(meta){
    const r=data.range; meta.textContent='Periodo: '+r.start.toLocaleDateString('it-IT')+' '+r.start.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+' → '+(currentRange==='all'?'tutto':r.end.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}))+' • Movimenti vendita: '+data.movementCount+' • Vista: '+currentView.toUpperCase()+' • Live 1,2s';
  }
}
function setOpen(open){
  syncTopSellerBerichtVisibility();
  if(open && !isBerichtOpen()) open=false;
  const panel=document.getElementById('topSellerPanel'); const door=document.getElementById('topSellerDoor');
  if(!panel||!door) return;
  panel.classList.toggle('open', !!open);
  panel.setAttribute('aria-hidden', open?'false':'true');
  door.setAttribute('aria-expanded', open?'true':'false');
  if(open) renderTopSeller();
}
function exportCSV(){
  const data=lastData || collect(currentRange,false);
  const rows = currentView==='reload' ? reloadRows(data) : data.items;
  const head=currentView==='reload' ? ['rank','sku','articolo','area','venduti','stock','min','ricarica'] : ['rank','sku','articolo','categoria','quantita','incasso'];
  const bodyRows = rows.map((x,i)=> currentView==='reload' ? [i+1,x.sku,x.name,x.area,x.qty,x.stock,x.min,x.suggest] : [i+1,x.sku,x.name,x.category,x.qty,x.value]);
  const lines=[head.join(';')].concat(bodyRows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(';')));
  const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(currentView==='reload'?'reload':'top-seller')+'-'+currentRange+'-'+new Date().toISOString().slice(0,10)+'.csv'; document.body.appendChild(a); a.click();
  setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){} a.remove();},1000);
}
document.addEventListener('DOMContentLoaded',function(){
  const door=document.getElementById('topSellerDoor'); const close=document.getElementById('topSellerClose'); const exp=document.getElementById('topSellerExport');
  const panel=document.getElementById('topSellerPanel'); if(panel) panel.setAttribute('data-view', currentView);
  if(door) door.addEventListener('click',function(){ const panel=document.getElementById('topSellerPanel'); setOpen(!(panel&&panel.classList.contains('open'))); });
  if(close) close.addEventListener('click',function(){ setOpen(false); });
  if(exp) exp.addEventListener('click',exportCSV);
  const bericht=document.getElementById('berichtOriginalOverlay');
  if(bericht){ try{ new MutationObserver(syncTopSellerBerichtVisibility).observe(bericht,{attributes:true,attributeFilter:['class','style']}); }catch(e){} }
  syncTopSellerBerichtVisibility();
  document.querySelectorAll('.topSellerView').forEach(btn=>btn.addEventListener('click',function(){currentView=btn.getAttribute('data-view')||'quick'; document.querySelectorAll('.topSellerView').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  document.querySelectorAll('.topSellerTab').forEach(btn=>btn.addEventListener('click',function(){currentRange=btn.getAttribute('data-range')||'today'; document.querySelectorAll('.topSellerTab').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  document.querySelectorAll('.topSellerMode').forEach(btn=>btn.addEventListener('click',function(){currentMode=btn.getAttribute('data-mode')||'qty'; document.querySelectorAll('.topSellerMode').forEach(b=>b.classList.toggle('active',b===btn)); renderTopSeller();}));
  renderTopSeller();
});
window.addEventListener('storage',function(e){ if(!e || !e.key || e.key===KEY_MOVS || e.key===KEY_PRODUCTS || e.key==='marina_inventory_ping') renderTopSeller(); });
setInterval(renderTopSeller,1200);
})();


(function(){
  if(window.__RESTORE_ABHOLNUMMER_CALL_V172__) return;
  window.__RESTORE_ABHOLNUMMER_CALL_V172__ = true;

  function text(v){ return String(v||'').replace(/\s+/g,' ').trim(); }
  function getActiveTable(){
    try{ if(window.marinaSalaAPI && typeof marinaSalaAPI.getActive==='function') return text(marinaSalaAPI.getActive()); }catch(e){}
    try{ return text(localStorage.getItem('marina_sala_active_table')); }catch(e){}
    return '';
  }
  function cartIsEmpty(){
    try{ if(typeof cart !== 'undefined' && Array.isArray(cart)) return cart.length === 0; }catch(e){}
    try{ if(Array.isArray(window.cart)) return window.cart.length === 0; }catch(e){}
    return true;
  }
  function leaveTableForAbholIfNeeded(){
    const tid = getActiveTable();
    if(!tid || !cartIsEmpty()) return;
    try{ if(window.marinaSalaAPI && typeof marinaSalaAPI.clearActive==='function') window.marinaSalaAPI.clearActive(); }catch(e){}
    try{ localStorage.setItem('marina_sala_active_table',''); }catch(e){}
    try{ if(typeof renderSala==='function') renderSala(); }catch(e){}
    try{ if(typeof updateSalaHeader==='function') updateSalaHeader(); }catch(e){}
  }
  function getTypedAbholNumber(){
    try{
      const raw = String(typeof qtyBuffer !== 'undefined' ? qtyBuffer : '').replace(/\D/g,'');
      const n = parseInt(raw,10);
      if(!isNaN(n) && n > 0) return n;
    }catch(e){}
    // Fallback solo se la variabile non è leggibile: non usare il valore visivo "1" di default.
    try{
      const el = document.getElementById('qtyBuffer');
      const raw = el ? String(el.textContent||'').replace(/\D/g,'') : '';
      const n = parseInt(raw,10);
      if(raw && raw !== '1' && !isNaN(n) && n > 0) return n;
    }catch(e){}
    return 0;
  }
  function setAbholNumber(n){
    try{ abholNumber = n; }catch(e){ window.abholNumber = n; }
    try{ window.abholNumber = n; }catch(e){}
    try{ qtyBuffer = ''; }catch(e){}
    try{ if(typeof updateQtyDisplay==='function') updateQtyDisplay(); }catch(e){}
    const v = document.getElementById('abholPanelValue');
    if(v) v.textContent = String(n);
    try{ if(typeof renderComanda==='function') renderComanda(); }catch(e){}
    try{ if(typeof renderRecentOrders==='function') renderRecentOrders(); }catch(e){}
    try{
      const payload = { number:n, abhol:n, at:new Date().toISOString(), source:'POS' };
      localStorage.setItem('marina_abholnummer_chiamata_v1', JSON.stringify(payload));
      localStorage.setItem('zlina_abhol_call', JSON.stringify(payload));
      localStorage.setItem('zlina_realtime_ping', String(Date.now()));
      if(window.BroadcastChannel){
        const bc = new BroadcastChannel('zlina-pos-realtime');
        bc.postMessage({type:'abholnummer', data:payload});
        setTimeout(function(){ try{bc.close();}catch(e){} }, 250);
      }
    }catch(e){}
  }
  window.assignAbhol = function(){
    leaveTableForAbholIfNeeded();
    const n = getTypedAbholNumber();
    if(n > 0) setAbholNumber(n);
    return n;
  };
  window.callAbholnummer = window.assignAbhol;
  window.ripristinaAbholnummer = window.assignAbhol;

  function bindAbholButton(){
    const b = document.getElementById('btnAbholSide');
    if(b){ b.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } window.assignAbhol(); return false; }; }
  }
  document.addEventListener('DOMContentLoaded', function(){ bindAbholButton(); setTimeout(bindAbholButton,120); setTimeout(bindAbholButton,600); });
  setTimeout(bindAbholButton,1000);
})();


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


(function(){
  if(window.__MARINA_DELIVERY_ISOLATED__) return;
  window.__MARINA_DELIVERY_ISOLATED__=true;
  const LS_R='marina_delivery_riders_v1';
  const LS_O='marina_delivery_orders_v1';
  const LS_Z='marina_delivery_config_v1';
  // v21.8 micro fix: tutte le rotte delivery partono da Aurich Zentrum.
  const DELIVERY_HUB={name:'AURICH ZENTRUM',lat:53.46919,lng:7.48232,color:'#a855f7'};
  const ZONES={
    ZENTRUM:{name:'AURICH ZENTRUM',lat:53.46919,lng:7.48232,color:'#a855f7'},
    SANDHORST:{name:'SANDHORST',lat:53.4870,lng:7.4890,color:'#22c55e'},
    RAHE:{name:'RAHE',lat:53.4680,lng:7.4520,color:'#38bdf8'},
    POPENS:{name:'POPENS',lat:53.4530,lng:7.4880,color:'#f59e0b'},
    EXTUM:{name:'EXTUM',lat:53.4620,lng:7.5110,color:'#ec4899'},
    WALLE:{name:'WALLE',lat:53.4910,lng:7.4630,color:'#06b6d4'}
  };
  const LEGACY_ZONE_MAP={DORNUM:'ZENTRUM',HAGE:'SANDHORST',NORDEN:'ZENTRUM',AURICH:'ZENTRUM'};
  function normalizeZone(z){ z=String(z||'ZENTRUM').toUpperCase(); return ZONES[z]?z:(LEGACY_ZONE_MAP[z]||'ZENTRUM'); }
  function zoneOptions(selected){ selected=normalizeZone(selected); return Object.keys(ZONES).map(k=>`<option value="${k}" ${k===selected?'selected':''}>${ZONES[k].name}</option>`).join(''); }
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function load(k,f){return safeJSON(localStorage.getItem(k)||'',f)}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v)); try{window.dispatchEvent(new Event('storage'))}catch(e){}}
  function uid(p){return p+'-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*9999)}
  function now(){return new Date().toISOString()}
  function fmt(t){try{return new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
  function riders(){let r=load(LS_R,null); if(!Array.isArray(r)||!r.length){r=[{id:'BK-01',name:'Bike 01',phone:'',zone:'ZENTRUM',status:'available',lat:53.46919,lng:7.48232,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-02',name:'Bike 02',phone:'',zone:'SANDHORST',status:'available',lat:53.4870,lng:7.4890,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-03',name:'Bike 03',phone:'',zone:'RAHE',status:'available',lat:53.4680,lng:7.4520,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name},{id:'BK-04',name:'Bike 04',phone:'',zone:'POPENS',status:'available',lat:53.4530,lng:7.4880,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name}]; save(LS_R,r)} let changed=false; r.forEach(x=>{const nz=normalizeZone(x.zone); if(x.zone!==nz){x.zone=nz;changed=true} if(!x.base){x.base=DELIVERY_HUB.name;changed=true}}); if(changed)save(LS_R,r); return r}
  function orders(){let o=load(LS_O,[]); if(!Array.isArray(o)) o=[]; let changed=false; o.forEach(x=>{const nz=normalizeZone(x.zone); if(x.zone!==nz){x.zone=nz;changed=true} if(!x.originName){x.originName=DELIVERY_HUB.name;x.originLat=DELIVERY_HUB.lat;x.originLng=DELIVERY_HUB.lng;changed=true}}); if(changed)save(LS_O,o); return o}
  function kdsReady(){
    const keys=['zlina_kds','marina_kds_orders_v1','kds_orders','marina_kds'];
    let out=[];
    keys.forEach(k=>{ const arr=load(k,[]); if(Array.isArray(arr)) arr.forEach(o=>{ const st=String(o.status||o.state||'').toLowerCase(); const type=String(o.type||o.mode||o.channel||'').toLowerCase(); if((st.includes('ready')||st.includes('pronto')) && (type.includes('delivery')||o.delivery||o.address)){ out.push(o); } }); });
    const seen=new Set(); return out.filter(o=>{const id=String(o.id||o.orderId||JSON.stringify(o).slice(0,60)); if(seen.has(id)) return false; seen.add(id); return true;});
  }
  function ensureDom(){
    if(!document.getElementById('marinaDeliveryDoor')){
      const door=document.createElement('div'); door.id='marinaDeliveryDoor'; door.title='Delivery interno'; door.textContent=''; door.onclick=open; document.body.appendChild(door);
    }
    if(!document.getElementById('marinaDeliveryOverlay')){
      const ov=document.createElement('div'); ov.id='marinaDeliveryOverlay'; ov.innerHTML=`
        <div id="marinaDeliveryPanel" role="dialog" aria-label="Delivery Interno">
          <div class="mdi-head">
            <div><div class="mdi-title"><img src="bike_link_logo_round.png" style="width:34px;height:34px;border-radius:50%;vertical-align:middle;margin-right:8px;box-shadow:0 0 18px rgba(34,197,94,.55)"> BIKE LINK — AURICH DELIVERY HUB</div><div class="mdi-sub">Aurich Zentrum · Zentrum / Sandhorst / Rahe / Popens / Extum / Walle · GPS ready.</div></div>
            <div class="mdi-actions"><button class="mdi-btn green" id="mdiAuto">Auto assegna pronti</button><button class="mdi-btn orange" id="mdiNewOrder">+ Nuovo cliente</button><button class="mdi-btn blue" id="mdiNewRider">+ Rider</button><button class="mdi-btn" id="mdiClose">Chiudi</button></div>
          </div>
          <div class="mdi-body">
            <div class="mdi-stats"><div class="mdi-stat"><b id="mdiStatRiders">0</b><span>Fattorini attivi</span></div><div class="mdi-stat"><b id="mdiStatFree">0</b><span>Disponibili</span></div><div class="mdi-stat"><b id="mdiStatReady">0</b><span>Ordini pronti</span></div><div class="mdi-stat"><b id="mdiStatRun">0</b><span>In consegna</span></div><div class="mdi-stat"><b id="mdiStatDone">0</b><span>Completati oggi</span></div></div>
            <div class="mdi-main">
              <div class="mdi-card"><h3>🗺️ Mappa consegne attive</h3><div class="mdi-map" id="mdiMap"></div><div class="mdi-zonegrid" id="mdiZones"></div></div>
              <div class="mdi-card"><div class="mdi-tabs"><button class="mdi-tab active" data-tab="orders">Ordini</button><button class="mdi-tab" data-tab="riders">Rider Manager</button><button class="mdi-tab" data-tab="ready">KDC pronti</button></div><div class="mdi-list" id="mdiList"></div></div>
            </div>
          </div>
        </div>`; document.body.appendChild(ov);
      document.getElementById('mdiClose').onclick=close; document.getElementById('mdiAuto').onclick=autoAssign; document.getElementById('mdiNewOrder').onclick=()=>showClientForm(); document.getElementById('mdiNewRider').onclick=()=>showRiderForm();
      ov.addEventListener('click',e=>{ if(e.target===ov) close(); });
      ov.querySelectorAll('.mdi-tab').forEach(b=>b.onclick=()=>{ov.querySelectorAll('.mdi-tab').forEach(x=>x.classList.remove('active')); b.classList.add('active'); render(b.dataset.tab);});
    }
  }
  let map=null, markers=[];
  let activeZoneFilter=null;
  function loadLeaflet(cb){
    if(window.L && window.L.map) return cb();
    if(!document.getElementById('leaflet-css-mdi')){const l=document.createElement('link');l.id='leaflet-css-mdi';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l)}
    const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=cb;s.onerror=()=>cb();document.head.appendChild(s);
  }
  function open(){ensureDom();document.getElementById('marinaDeliveryOverlay').classList.add('open');render();setTimeout(initMap,100)}
  function close(){const o=document.getElementById('marinaDeliveryOverlay'); if(o)o.classList.remove('open')}
  function initMap(){ loadLeaflet(()=>{ const el=document.getElementById('mdiMap'); if(!el) return; if(!window.L){el.innerHTML='<div class="mdi-empty">Mappa online non disponibile. Delivery operativo in lista.</div>';return;} if(!map){map=L.map(el,{zoomControl:true}).setView([DELIVERY_HUB.lat,DELIVERY_HUB.lng],10); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map); L.circle([DELIVERY_HUB.lat,DELIVERY_HUB.lng],{radius:900,color:DELIVERY_HUB.color,fillColor:DELIVERY_HUB.color,fillOpacity:.20,weight:3}).addTo(map).bindTooltip('PARTENZA DELIVERY: '+DELIVERY_HUB.name); Object.values(ZONES).forEach(z=>{L.circle([z.lat,z.lng],{radius:3800,color:z.color,fillColor:z.color,fillOpacity:.12,weight:2}).addTo(map).bindTooltip(z.name);});} setTimeout(()=>map.invalidateSize(),100); paintMap(); }); }
  function paintMap(){ if(!map||!window.L)return; markers.forEach(m=>{try{map.removeLayer(m)}catch(e){}}); markers=[]; const hubIcon=L.divIcon({className:'',html:`<div style="font-size:30px;filter:drop-shadow(0 4px 8px #000)">🏁</div><div style="background:#020617;color:white;border:1px solid ${DELIVERY_HUB.color};border-radius:999px;padding:2px 8px;font-size:10px;font-weight:1000;white-space:nowrap">AURICH</div>`,iconSize:[64,58],iconAnchor:[32,29]}); markers.push(L.marker([DELIVERY_HUB.lat,DELIVERY_HUB.lng],{icon:hubIcon}).addTo(map).bindPopup('Partenza consegne<br>'+DELIVERY_HUB.name)); riders().forEach(r=>{const z=ZONES[r.zone]||ZONES.ZENTRUM; const lat=r.lat||DELIVERY_HUB.lat, lng=r.lng||DELIVERY_HUB.lng; const html=`<div style="width:34px;height:34px;border-radius:999px;background:radial-gradient(circle at 35% 25%,#93c5fd,#2563eb 55%,#0f172a 100%);border:2px solid ${r.status==='available'?'#39ff14':'#f59e0b'};box-shadow:0 0 14px rgba(56,189,248,.75),0 6px 12px #0008;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:1000">📍</div><div style="background:#020617;color:white;border:1px solid ${r.status==='available'?'#39ff14':'#f59e0b'};border-radius:999px;padding:2px 7px;font-size:10px;font-weight:900">${r.id}</div>`; const ic=L.divIcon({className:'',html,iconSize:[54,54],iconAnchor:[27,27]}); markers.push(L.marker([lat,lng],{icon:ic}).addTo(map).bindPopup(`${r.name}<br>Base: ${DELIVERY_HUB.name}<br>Zona: ${r.zone}<br>${r.status}`)); }); orders().filter(o=>o.status==='in_delivery').forEach(o=>{const z=ZONES[o.zone]||ZONES.ZENTRUM; const destLat=o.lat||z.lat+.01, destLng=o.lng||z.lng+.01; markers.push(L.polyline([[DELIVERY_HUB.lat,DELIVERY_HUB.lng],[destLat,destLng]],{color:DELIVERY_HUB.color,weight:4,opacity:.78,dashArray:'8,8'}).addTo(map).bindTooltip('Rotta da '+DELIVERY_HUB.name)); markers.push(L.circleMarker([destLat,destLng],{radius:10,color:'#ef4444',fillColor:'#ef4444',fillOpacity:.8}).addTo(map).bindPopup(`${o.customer||o.id}<br>Partenza: ${DELIVERY_HUB.name}<br>${o.address||''}`));}); }
  function setText(id,v){const e=document.getElementById(id); if(e)e.textContent=String(v)}
  function render(tab){ensureDom(); const r=riders(), o=orders(), ready=kdsReady(); const today=new Date().toISOString().slice(0,10); setText('mdiStatRiders',r.length); setText('mdiStatFree',r.filter(x=>x.status==='available').length); setText('mdiStatReady',ready.length); setText('mdiStatRun',o.filter(x=>x.status==='in_delivery').length); setText('mdiStatDone',o.filter(x=>String(x.completedAt||'').slice(0,10)===today).length); const zg=document.getElementById('mdiZones'); if(zg){ const zoneHtml=Object.keys(ZONES).map(k=>{ const z=ZONES[k]; const activeOrders=o.filter(x=>x.zone===k&&x.status!=='done'); const riderList=r.filter(x=>x.zone===k).map(x=>x.id).join(', ')||'---'; const color=z.color||'#38bdf8'; return `<div class="mdi-zone ${activeZoneFilter===k?'active':''}" onclick="window.MarinaDelivery.filterZone('${k}')"><div class="mdi-zone-top"><b>📍 ${k}</b><span class="mdi-zone-count" style="background:${activeOrders.length?color:'rgba(148,163,184,.28)'};color:${activeOrders.length?'#04130a':'#e5e7eb'}">${activeOrders.length}</span></div><span>Ordini attivi</span><div class="mdi-zone-rider">Rider: ${riderList}</div></div>`; }).join(''); const activeTotal=o.filter(x=>x.status!=='done').length; const running=o.filter(x=>x.status==='in_delivery').length; zg.innerHTML='<div class="mdi-livebar"><span>🚚 Attive: '+activeTotal+'</span><span>📦 Pronti: '+ready.length+'</span><span>🛵 In consegna: '+running+'</span><span>✅ Oggi: '+o.filter(x=>String(x.completedAt||'').slice(0,10)===today).length+'</span></div>'+zoneHtml; } const active=(document.querySelector('#marinaDeliveryOverlay .mdi-tab.active')||{}).dataset?.tab||tab||'orders'; const list=document.getElementById('mdiList'); if(!list)return; if(active==='riders'){ list.innerHTML='<div class="mdi-empty" style="padding:10px 12px"><b>🛵 RIDER MANAGER</b><br><span>Gestisci disponibilità rider prima del GPS live.</span></div>' + (r.map(x=>{ const st=x.status||'available'; const label=st==='available'?'🟢 Online':(st==='busy'?'🔵 In consegna':(st==='paused'?'🟡 Pausa':'🔴 Offline')); return `<div class="mdi-row ${st==='available'?'ready':'busy'}"><div class="mdi-row-title"><span>🛵 ${x.id} — ${x.name}</span><span class="mdi-rider-status ${st}">${label}</span></div><div class="mdi-small">Zona: ${x.zone} • Tel: ${x.phone||'senza telefono'} • completate oggi ${x.doneToday||0}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','available')">🟢 Online</button><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','paused')">🟡 Pausa</button><button class="mdi-mini" onclick="window.MarinaDelivery.setRider('${x.id}','offline')">🔴 Offline</button></div></div>`; }).join('')||'<div class="mdi-empty">Nessun rider</div>'); }
    else if(active==='ready'){ list.innerHTML=ready.map((x,i)=>`<div class="mdi-row ready"><div class="mdi-row-title"><span>✅ ${x.table||x.label||x.id||('KDC '+(i+1))}</span><span class="mdi-pill">pronto</span></div><div class="mdi-small">${(x.lines||x.items||[]).slice(0,4).map(l=>(l.qty||1)+'x '+(l.name||l.label||'')).join(' · ')||'Ordine pronto'}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.importReady(${i})">Crea consegna</button></div></div>`).join('')||'<div class="mdi-empty">Nessun ordine delivery pronto in KDC</div>'; }
    else { const visible=o.filter(x=>x.status!=='done').filter(x=>!activeZoneFilter||x.zone===activeZoneFilter); list.innerHTML=(activeZoneFilter?`<div class="mdi-empty" style="padding:10px 12px">Filtro zona: <b>${activeZoneFilter}</b> <button class="mdi-mini" onclick="window.MarinaDelivery.filterZone(null)" style="margin-left:10px">Tutte</button></div>`:'') + (visible.map(x=>`<div class="mdi-row ${x.status==='in_delivery'?'busy':'ready'}"><div class="mdi-row-title"><span>📦 ${x.customer||x.id}</span><span class="mdi-pill">${x.status}</span></div><div class="mdi-small">${ZONES[x.zone]?.name||x.zone} • ${x.address||'indirizzo non inserito'} • ${x.clientLocation?'📍 posizione OK • ':''}${x.riderId?'Rider '+x.riderId:'non assegnato'} • ${fmt(x.createdAt)}</div><div class="mdi-mini-actions"><button class="mdi-mini" onclick="window.MarinaDelivery.assignDialog('${x.id}')">Assegna rider</button><button class="mdi-mini" onclick="window.MarinaDelivery.done('${x.id}')">Consegnata</button><button class="mdi-mini" onclick="window.MarinaDelivery.remove('${x.id}')">Elimina</button></div></div>`).join('')||'<div class="mdi-empty">Nessuna consegna interna</div>'); }
    paintMap(); }
  const LS_CLIENTS='zlina_delivery_clienti_v1';
  const LS_GECAS_CLIENTS='gecas_clienti';
  function normPhone(v){return String(v||'').replace(/[^0-9+]/g,'').replace(/^00/,'+');}
  function clientFullName(c){return String(((c.nome||'')+' '+(c.cognome||'')).trim() || c.name || c.customer || '');}
  function splitName(full){ const parts=String(full||'').trim().split(/\s+/).filter(Boolean); return {nome:parts[0]||'',cognome:parts.slice(1).join(' ')}; }
  function deliveryClients(){
    const local=load(LS_CLIENTS,[]); const gecas=load(LS_GECAS_CLIENTS,[]); const map={};
    if(Array.isArray(gecas)) gecas.forEach(c=>{ const ph=normPhone(c.telefono||c.phone); if(ph) map[ph]={id:c.id||uid('CLI'),codiceCliente:c.tessera||'',nome:c.nome||'',cognome:c.cognome||'',telefono:c.telefono||'',email:c.email||'',indirizzo:c.indirizzo||'',zonaAurich:normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'),posizioneMaps:c.posizioneMaps||c.clientLocation||'',note:c.note||'',source:'GECAS',storicoConsegne:[]}; });
    if(Array.isArray(local)) local.forEach(c=>{ const ph=normPhone(c.telefono||c.phone); if(ph) map[ph]={...(map[ph]||{}),...c,telefono:c.telefono||c.phone||ph,source:c.source||map[ph]?.source||'ZLINA'}; });
    return Object.values(map);
  }
  function customerMetrics(c){
    const hist=Array.isArray(c.storicoConsegne)?c.storicoConsegne:[];
    const realHist=hist.filter(h=>String(h.id||'')!=='CLIENTE-MANUALE');
    const ord=Number(c.ordini_totali||c.ordiniTotali||realHist.length||0);
    const spend=Number(c.spesa_totale||c.spesaTotale||realHist.reduce((a,h)=>a+Number(h.total||0),0)||0);
    const points=Number(c.punti||Math.floor(spend)||0);
    const level=points>=5000?'LEGEND':points>=2500?'VIP PLUS':points>=1000?'VIP':points>=500?'GOLD':points>=250?'SILVER':'BRONZE';
    return {ord,spend,points,level,hist:realHist};
  }
  function loyaltyLevels(){
    return [
      {name:'BRONZE',min:0,coupon:0,months:0,free:false},
      {name:'SILVER',min:250,coupon:10,months:6,free:false,code:'SILVER10'},
      {name:'GOLD',min:500,coupon:30,months:6,free:false,code:'GOLD30'},
      {name:'VIP',min:1000,coupon:50,months:12,free:true,code:'VIP50'},
      {name:'VIP PLUS',min:2500,coupon:150,months:12,free:true,code:'VIP150'},
      {name:'LEGEND',min:5000,coupon:300,months:12,free:true,code:'LEGEND300'}
    ];
  }
  function customerFidelityInfo(points){
    points=Number(points||0);
    const levels=loyaltyLevels();
    let cur=levels[0];
    for(const l of levels){ if(points>=l.min) cur=l; }
    const next=levels.find(l=>l.min>points)||null;
    const prevMin=cur.min||0;
    const nextMin=next?next.min:cur.min;
    const progress=next?Math.max(0,Math.min(100,Math.round(((points-prevMin)/(nextMin-prevMin))*100))):100;
    return {level:cur.name,current:cur,next:next?.min||null,nextName:next?.name||'MAX',nextMissing:next?Math.max(0,next.min-points):0,progress,freeDelivery:points>=1000};
  }
  function addMonthsISO(date, months){ const d=new Date(date||Date.now()); d.setMonth(d.getMonth()+months); return d.toISOString(); }
  function customerCoupons(c){
    const m=customerMetrics(c); const codeBase=String(c.codiceCliente||c.id||'000000').replace(/[^A-Z0-9]/gi,'').slice(-6).toUpperCase();
    const now=new Date();
    return loyaltyLevels().filter(l=>l.coupon>0 && m.points>=l.min).map(l=>{
      const emitted=c.dataRegistrazione||new Date().toISOString();
      const expires=addMonthsISO(emitted,l.months);
      return {level:l.name,code:`${l.code}-${codeBase}`,value:l.coupon,months:l.months,emitted,expires,active:new Date(expires)>=now};
    });
  }
  function renderLoyaltyEngineBox(c){
    const m=customerMetrics(c); const f=customerFidelityInfo(m.points); const coupons=customerCoupons(c);
    const nextText=f.next?`${f.nextMissing} € mancanti a ${f.nextName}`:'Livello massimo raggiunto';
    const wallet=coupons.length?coupons.map(cp=>`<div class="customerCouponRow"><div><div class="code">${escapeHtml(cp.code)}</div><div class="sub">${escapeHtml(cp.level)} · validità ${cp.months} mesi · scade ${new Date(cp.expires).toLocaleDateString('it-IT')}</div></div><div class="value">${fmtEuro(cp.value)}</div><div class="state">${cp.active?'ATTIVO':'SCADUTO'}</div></div>`).join(''):'<div class="customerTopEmpty">Nessun coupon ancora disponibile. I coupon vengono generati automaticamente al raggiungimento soglia.</div>';
    const rules=loyaltyLevels().filter(l=>l.coupon>0).map(l=>`<div class="customerLoyaltyRule ${m.points>=l.min?'ok':''}">${l.min}€ → ${l.coupon}€${l.free?' + Free Delivery':''}<br><span>${l.months} mesi</span></div>`).join('');
    return `<div class="customerLoyaltyBox"><div class="customerLoyaltyHead"><b>🚀 Loyalty Engine Unlimited</b><span>1 € = 1 punto · punti senza scadenza</span></div><div class="customerLoyaltyGrid"><div class="customerLoyaltyKpi"><span>Livello</span><b>${escapeHtml(f.level)}</b></div><div class="customerLoyaltyKpi"><span>Punti</span><b>${m.points}</b></div><div class="customerLoyaltyKpi"><span>Spesa totale</span><b>${fmtEuro(m.spend)}</b></div><div class="customerLoyaltyKpi free"><span>Free Delivery</span><b>${f.freeDelivery?'ATTIVO':'NO'}</b></div></div><div class="customerLoyaltyProgress"><span style="width:${f.progress}%"></span></div><div class="customerLoyaltyNote">${escapeHtml(nextText)} · i punti continuano oltre 5000.</div><div class="customerWallet"><div class="customerWalletTitle">🎁 Wallet Premi / Coupon</div>${wallet}</div><div class="customerLoyaltyRules">${rules}</div></div>`;
  }

  function physicalCardBaseId(c){
    const raw=String(c.codiceCliente||c.id||'000001').replace(/[^0-9]/g,'')||'1';
    return 'ZLC-'+String(raw).slice(-6).padStart(6,'0');
  }
  function physicalCardInfo(c){
    const m=customerMetrics(c);
    const card=c.physicalCard||{};
    const eligible=m.points>=250;
    const status=!eligible?'NON IDONEA':(card.status||'IDONEA');
    return {eligible,status,cardId:card.cardId||physicalCardBaseId(c),card,m};
  }
  function updatePhysicalCard(clienteId, action){
    const current=deliveryClients().find(x=>String(x.id)===String(clienteId));
    if(!current){alert('Cliente non trovato');return;}
    const phone=normPhone(current.telefono||current.phone);
    let list=load(LS_CLIENTS,[]);
    let idx=list.findIndex(c=>String(c.id)===String(clienteId) || (phone&&normPhone(c.telefono)===phone));
    let rec=idx>=0?{...list[idx]}:{...current,id:current.id||uid('CLI')};
    const info=physicalCardInfo(rec);
    if(!info.eligible){alert('Card fisica disponibile da 250 punti / 250 € spesi.');return;}
    const nowIso=now();
    const old=rec.physicalCard||{};
    let status=old.status||'IDONEA';
    if(action==='generate') status='DA SPEDIRE';
    if(action==='delivered') status='CONSEGNATA';
    if(action==='activate') status='ATTIVA';
    if(action==='scan') status=old.status||'ATTIVA';
    if(action==='rider_request') status='RICHIESTA RIDER';
    rec.physicalCard={...old,cardId:old.cardId||info.cardId,status:status,requestDate:old.requestDate||nowIso,issueDate:old.issueDate||(action==='generate'?nowIso:''),deliveryAddress:rec.indirizzo||old.deliveryAddress||'',deliveredAt:action==='delivered'?(nowIso):(old.deliveredAt||''),activatedAt:action==='activate'?(nowIso):(old.activatedAt||''),lastScan:(action==='scan'||action==='activate')?nowIso:(old.lastScan||''),updateMethod:action==='rider_request'?'RIDER':(old.updateMethod||'HUB')};
    if(idx>=0) list[idx]=rec; else list.push(rec);
    save(LS_CLIENTS,list);
    selectClienteBericht(rec.id);
  }
  function renderPhysicalCardBox(c){
    const info=physicalCardInfo(c); const pc=info.card||{}; const status=info.status;
    const statusClass=!info.eligible?'off':(status==='ATTIVA'?'ok':'warn');
    const eligibleText=info.eligible?'Card fisica sbloccata':'Sblocco a 250 punti / 250 €';
    const scan=pc.lastScan?new Date(pc.lastScan).toLocaleString('it-IT'):'mai';
    const issue=pc.issueDate?new Date(pc.issueDate).toLocaleDateString('it-IT'):'-';
    const delivered=pc.deliveredAt?new Date(pc.deliveredAt).toLocaleDateString('it-IT'):'-';
    return `<div class="customerPhysicalCardBox"><div class="customerPhysicalHead"><div><b>💳 ZLINA PHYSICAL CARD ENGINE</b><span>${escapeHtml(eligibleText)} · la card identifica il cliente, i dati restano in ZLINA.</span></div><div class="customerPhysicalStatus ${statusClass}">${escapeHtml(status)}</div></div><div class="customerPlasticCard"><div class="plasticBrand">ZLINA AURICH</div><div class="plasticSub">Customer Card fisica</div><div class="plasticCode">${escapeHtml(info.cardId)}</div><div class="plasticName">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="plasticQr" title="QR cliente ${escapeHtml(info.cardId)}"></div></div><div class="customerPhysicalGrid"><div class="physicalKV"><span>Card ID</span><b>${escapeHtml(info.cardId)}</b></div><div class="physicalKV"><span>Stato</span><b>${escapeHtml(status)}</b></div><div class="physicalKV"><span>Emissione</span><b>${escapeHtml(issue)}</b></div><div class="physicalKV"><span>Consegna</span><b>${escapeHtml(delivered)}</b></div><div class="physicalKV"><span>Ultima scansione</span><b>${escapeHtml(scan)}</b></div><div class="physicalKV"><span>Metodo update</span><b>${escapeHtml(pc.updateMethod||'HUB / RIDER')}</b></div></div><div class="physicalActions"><button class="gold" onclick="updatePhysicalCard('${c.id}','generate')">📦 Genera card</button><button class="blue" onclick="updatePhysicalCard('${c.id}','rider_request')">🚚 Richiesta rider</button><button onclick="updatePhysicalCard('${c.id}','delivered')">✅ Consegnata</button><button class="green" onclick="updatePhysicalCard('${c.id}','activate')">🟢 Attiva</button><button onclick="updatePhysicalCard('${c.id}','scan')">📲 Scan hub</button></div><div class="physicalHint"><strong>Regola:</strong> la card fisica è gratuita dopo 250 punti. La plastica contiene solo ID/QR cliente; punti, coupon, free delivery e storico vengono aggiornati nel Customer 360 dopo ogni pagamento.</div></div>`;
  }

  function renderFidelityCard(c){ return renderLoyaltyEngineBox(c); }
  function copyPromoText(clienteId,type){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); if(!c)return;
    const name=(c.nome||clientFullName(c)||'cliente').split(' ')[0];
    const msg=type==='vip'?`Ciao ${name}, sei cliente VIP ZLINA. Abbiamo una promo speciale per te sul prossimo ordine Bike Link Aurich.`:(type==='15'?`Ciao ${name}, hai una promo ZLINA da 15€ valida sul prossimo ordine. Rispondi a questo messaggio per usarla.`:`Ciao ${name}, hai una promo ZLINA da 5€ valida sul prossimo ordine. Rispondi a questo messaggio per usarla.`);
    try{navigator.clipboard.writeText(msg); alert('Messaggio promo copiato negli appunti.');}catch(e){prompt('Copia messaggio promo:',msg)}
  }
  window.copyPromoText=copyPromoText;
  function fmtEuro(n){return Number(n||0).toFixed(2).replace('.',',')+' €';}
  function orderItemsFromAny(o){
    const src=o?.items||o?.lines||o?.prodotti||o?.cart||[];
    if(!Array.isArray(src)) return [];
    return src.map(x=>({
      qty:Number(x.qty||x.quantita||x.quantity||1),
      name:String(x.name||x.label||x.articolo||x.title||'Prodotto'),
      price:Number(x.price||x.prezzo||x.total||x.value||0)
    }));
  }
  function orderTotalFromAny(o, items){
    const t=Number(o?.total||o?.totale||o?.amount||o?.value||0);
    if(t) return t;
    return (items||[]).reduce((a,x)=>a+Number(x.price||0)*Number(x.qty||1),0);
  }
  function escapeHtml(v){return String(v??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));}
  function openCustomerHistoryDetail(clienteId, histIndex){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); if(!c)return;
    const m=customerMetrics(c); const h=m.hist[Number(histIndex)]; if(!h)return;
    const items=Array.isArray(h.items)?h.items:[];
    const rows=items.length?items.map(it=>`<div class="clienteHistoryLine"><span>${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}</span><b>${fmtEuro(Number(it.price||0)*Number(it.qty||1))}</b></div>`).join(''):'<div class="clienteHistoryLine">Nessun prodotto salvato in questo ordine</div>';
    const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0);
    const payment=h.payment||h.metodoPagamento||h.payMode||h.pagamento||'Non indicato';
    const operatore=h.operator||h.operatore||h.cashier||'ZLINA';
    const rider=h.riderId||h.rider||'-';
    modal('📜 Dettaglio ordine Customer 360',`<div class="clienteCardBig"><div class="customerOrderDetailHead"><div><h3>${escapeHtml(h.id||'Ordine')} · ${escapeHtml(h.canale||'DELIVERY')}</h3><div style="color:#aeb9d5;font-weight:900">${escapeHtml(clientFullName(c))} · ${h.data?new Date(h.data).toLocaleString('it-IT'):'-'}</div></div><div class="customerOrderTotal">${fmtEuro(h.total||0)}</div></div><div class="customerOrderGrid"><div class="clienteKV"><span>Zona</span><b>${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'-')}</b></div><div class="clienteKV"><span>Prodotti</span><b>${cnt}</b></div><div class="clienteKV"><span>Pagamento</span><b>${escapeHtml(payment)}</b></div><div class="clienteKV"><span>Operatore</span><b>${escapeHtml(operatore)}</b></div><div class="clienteKV"><span>Rider</span><b>${escapeHtml(rider)}</b></div><div class="clienteKV"><span>Stato</span><b>${escapeHtml(h.status||'salvato')}</b></div></div><h3 style="margin-top:14px">Prodotti acquistati</h3>${rows}${h.note?`<div class="clienteKV" style="margin-top:14px"><span>Note</span><b>${escapeHtml(h.note)}</b></div>`:''}</div>`,null);
    const btn=document.getElementById('mdiSave'); if(btn) btn.style.display='none';
  }
  window.openCustomerHistoryDetail=openCustomerHistoryDetail;
  function findClientByPhone(phone){ const ph=normPhone(phone); if(!ph) return null; return deliveryClients().find(c=>normPhone(c.telefono||c.phone)===ph || normPhone(c.telefono||c.phone).endsWith(ph) || ph.endsWith(normPhone(c.telefono||c.phone))); }
  function fillClient(c){ if(!c)return; const name=clientFullName(c); const z=normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'); if(document.getElementById('mdiCustomer')) document.getElementById('mdiCustomer').value=name; if(document.getElementById('mdiPhone')) document.getElementById('mdiPhone').value=c.telefono||c.phone||''; if(document.getElementById('mdiAddress')) document.getElementById('mdiAddress').value=c.indirizzo||c.address||''; if(document.getElementById('mdiClientLocation')) document.getElementById('mdiClientLocation').value=c.posizioneMaps||c.clientLocation||''; if(document.getElementById('mdiZone')) document.getElementById('mdiZone').value=z; if(document.getElementById('mdiNote') && c.note && !document.getElementById('mdiNote').value) document.getElementById('mdiNote').value=c.note; const box=document.getElementById('mdiClientHint'); if(box){ box.className='mdi-client-hint ok'; box.innerHTML='✅ Cliente trovato '+(c.source==='GECAS'?'da GECAS':'in ZLINA')+': <b>'+name+'</b>'; } }
  function setupClientAutocomplete(){
    const ph=document.getElementById('mdiPhone'), name=document.getElementById('mdiCustomer');
    const list=document.getElementById('mdiClientiDatalist'); if(list){ list.innerHTML=deliveryClients().slice(0,250).map(c=>`<option value="${String(c.telefono||'').replace(/"/g,'&quot;')}">${clientFullName(c)} — ${c.indirizzo||''}</option>`).join(''); }
    function lookup(){ const c=findClientByPhone(ph&&ph.value); if(c) fillClient(c); }
    if(ph){ ph.setAttribute('list','mdiClientiDatalist'); ph.addEventListener('change',lookup); ph.addEventListener('blur',lookup); ph.addEventListener('input',()=>{ const c=findClientByPhone(ph.value); if(c && normPhone(ph.value).length>=5) fillClient(c); }); }
    if(name){ name.addEventListener('blur',()=>{ if(ph && ph.value) lookup(); }); }
  }
  function lookupClientFromForm(){
    const ph=val('mdiPhone'); const box=document.getElementById('mdiClientHint');
    const c=findClientByPhone(ph);
    if(c){ fillClient(c); if(box){box.className='mdi-client-hint ok';} return c; }
    if(box){ box.className='mdi-client-hint warn'; box.innerHTML='⚠️ Cliente non trovato: compila i dati e premi <b>+ Salva cliente</b>'; }
    return null;
  }
  function saveClientNowFromForm(){
    const phone=val('mdiPhone'); const name=val('mdiCustomer');
    const box=document.getElementById('mdiClientHint');
    if(!normPhone(phone)){ if(box){box.className='mdi-client-hint warn'; box.textContent='⚠️ Inserisci prima un telefono valido';} return; }
    if(!name){ if(box){box.className='mdi-client-hint warn'; box.textContent='⚠️ Inserisci nome cliente';} return; }
    const z=normalizeZone(val('mdiZone')||'ZENTRUM');
    saveDeliveryClientFromForm({id:'CLIENTE-MANUALE',customer:name,phone:phone,address:val('mdiAddress'),clientLocation:val('mdiClientLocation'),zone:z,note:val('mdiNote'),createdAt:now(),total:0});
    setupClientAutocomplete();
    const c=findClientByPhone(phone);
    if(c) fillClient(c);
    if(box){ box.className='mdi-client-hint ok'; box.innerHTML='✅ Cliente salvato / aggiornato in rubrica ZLINA'; }
  }
  function saveDeliveryClientFromForm(order){
    const phone=normPhone(order.phone); if(!phone) return;
    const full=String(order.customer||'').trim(); const sn=splitName(full); const list=load(LS_CLIENTS,[]); const idx=list.findIndex(c=>normPhone(c.telefono)===phone);
    const old=idx>=0?list[idx]:{};
    const isRealOrder=String(order.id||'')!=='CLIENTE-MANUALE' && String(order.id||'').trim();
    const oldHist=Array.isArray(old.storicoConsegne)?old.storicoConsegne:[];
    const cleanItems=orderItemsFromAny(order);
    const orderTotal=orderTotalFromAny(order, cleanItems);
    const historyRecord={
      id:order.id,
      data:order.createdAt||now(),
      canale:order.canale||order.channel||'DELIVERY',
      zone:order.zone,
      total:Number(orderTotal||0),
      status:order.status||'ready_for_dispatch',
      sourceOrderId:order.sourceOrderId||order.kdcId||'',
      payment:order.payment||'',
      items:cleanItems
    };
    const newHist=isRealOrder?[...oldHist.filter(h=>String(h.id)!==String(order.id)),historyRecord]:oldHist;
    const spesa=newHist.reduce((a,h)=>a+Number(h.total||0),0);
    const punti=Math.floor(spesa);
    const livello=punti>=5000?'LEGEND':punti>=2500?'VIP PLUS':punti>=1000?'VIP':punti>=500?'GOLD':punti>=250?'SILVER':'BRONZE';
    const rec={...old,
      id:old.id||uid('CLI'),
      codiceCliente:old.codiceCliente||('ZL-'+String(list.length+1).padStart(6,'0')),
      nome:sn.nome||old.nome||full,
      cognome:sn.cognome||old.cognome||'',
      telefono:order.phone,
      whatsapp:old.whatsapp||order.phone,
      email:old.email||'',
      indirizzo:order.address||old.indirizzo||'',
      zonaAurich:order.zone||old.zonaAurich||'ZENTRUM',
      posizioneMaps:order.clientLocation||old.posizioneMaps||'',
      note:order.note||old.note||'',
      dataRegistrazione:old.dataRegistrazione||now(),
      ultima_visita:isRealOrder?(order.createdAt||now()):(old.ultima_visita||''),
      ultimoOrdine:isRealOrder?order.id:(old.ultimoOrdine||''),
      ordini_totali:newHist.filter(h=>String(h.id||'')!=='CLIENTE-MANUALE').length,
      spesa_totale:spesa,
      punti:punti,
      livello:livello,
      storicoConsegne:newHist
    };
    if(idx>=0) list[idx]=rec; else list.push(rec); save(LS_CLIENTS,list);
  }
  function showClientForm(seed){
    seed=seed||{};
    modal('👤 Nuovo Cliente Delivery',`<datalist id="mdiClientiDatalist"></datalist><div id="mdiClientHint" class="mdi-client-hint">📇 Nuovo cliente: inserisci i dati e premi <b>Salva cliente</b>. Non viene creata nessuna consegna.</div><label>Telefono</label><div class="mdi-client-row"><input id="mdiPhone" value="${seed?.phone||''}" placeholder="333-1234567 / +49..." autocomplete="off"><button type="button" class="mdi-client-btn" onclick="window.MarinaDelivery.lookupClient()">🔍 Cerca cliente</button><button type="button" class="mdi-client-btn green only-save" onclick="window.MarinaDelivery.saveClientNow()">+ Salva cliente</button></div><label>Nome cliente<input id="mdiCustomer" value="${seed?.customer||''}" placeholder="Nome e cognome"></label><label>Indirizzo<textarea id="mdiAddress" placeholder="Via, numero, Aurich...">${seed?.address||''}</textarea></label><label>📍 Posizione Cliente / Google Maps<input id="mdiClientLocation" value="${seed?.clientLocation||''}" placeholder="Incolla link Google Maps o coordinate"></label><label>Zona Aurich<select id="mdiZone">${zoneOptions(seed?.zone||'ZENTRUM')}</select></label><label>Note<textarea id="mdiNote" placeholder="Note cliente / consegna">${seed?.note||''}</textarea></label>`,()=>{ saveClientNowFromForm(); });
    const saveBtn=document.getElementById('mdiSave'); if(saveBtn) saveBtn.textContent='Salva cliente';
    setupClientAutocomplete();
  }
  function showOrderForm(seed){
    const seedClient=seed?.phone?findClientByPhone(seed.phone):null;
    if(seedClient){ seed={...seed,customer:seed.customer||clientFullName(seedClient),phone:seed.phone||seedClient.telefono,address:seed.address||seedClient.indirizzo,clientLocation:seed.clientLocation||seedClient.posizioneMaps,zone:seed.zone||seedClient.zonaAurich,note:seed.note||seedClient.note}; }
    modal('🛵 Configura Nuova Consegna',`<datalist id="mdiClientiDatalist"></datalist><div id="mdiClientHint" class="mdi-client-hint">📇 Rubrica clienti ZLINA/GECAS pronta: inserisci telefono e premi Cerca cliente.</div><label>Telefono</label><div class="mdi-client-row"><input id="mdiPhone" value="${seed?.phone||''}" placeholder="333-1234567 / +49..." autocomplete="off"><button type="button" class="mdi-client-btn" onclick="window.MarinaDelivery.lookupClient()">🔍 Cerca cliente</button><button type="button" class="mdi-client-btn green" onclick="window.MarinaDelivery.saveClientNow()">+ Salva cliente</button></div><label>Nome cliente<input id="mdiCustomer" value="${seed?.customer||''}" placeholder="Nome e cognome"></label><label>Indirizzo<textarea id="mdiAddress" placeholder="Via, numero, Aurich...">${seed?.address||''}</textarea></label><label>📍 Posizione Cliente / Google Maps<input id="mdiClientLocation" value="${seed?.clientLocation||''}" placeholder="Incolla link Google Maps o coordinate"></label><label>Zona Aurich<select id="mdiZone">${zoneOptions(seed?.zone||'ZENTRUM')}</select></label><label>Base partenza<input value="Aurich Zentrum" disabled></label><label>Note<textarea id="mdiNote" placeholder="Note consegna">${seed?.note||''}</textarea></label>`,()=>{const z=normalizeZone(document.getElementById('mdiZone').value); const zz=ZONES[z]||ZONES.ZENTRUM; const loc=val('mdiClientLocation'); const order={id:uid('DEL'),customer:val('mdiCustomer')||'Cliente',phone:val('mdiPhone'),address:val('mdiAddress'),clientLocation:loc,zone:z,note:val('mdiNote'),status:'ready_for_dispatch',createdAt:now(),originName:DELIVERY_HUB.name,originLat:DELIVERY_HUB.lat,originLng:DELIVERY_HUB.lng,lat:zz.lat,lng:zz.lng,total:Number(seed?.total||0),items:orderItemsFromAny(seed||{}),sourceOrderId:seed?.sourceOrderId||seed?.id||'',canale:seed?.canale||'DELIVERY'}; const list=orders(); list.push(order); save(LS_O,list); saveDeliveryClientFromForm(order); render();});
    setupClientAutocomplete();
  }
    function showRiderForm(){ modal('➕ Nuovo Fattorino',`<label>Nome fattorino<input id="mdiRName" placeholder="Nome e cognome"></label><label>Telefono<input id="mdiRPhone" placeholder="333-1234567"></label><label>Zona preferita Aurich<select id="mdiRZone">${zoneOptions('ZENTRUM')}</select></label><label>Base partenza<input value="Aurich Zentrum" disabled></label>`,()=>{const z=normalizeZone(val('mdiRZone')||'ZENTRUM'); const zz=ZONES[z]||ZONES.ZENTRUM; const list=riders(); list.push({id:'BK-'+String(list.length+1).padStart(2,'0'),name:val('mdiRName')||('Bike '+(list.length+1)),phone:val('mdiRPhone'),zone:z,status:'available',lat:zz.lat,lng:zz.lng,vehicle:'bike',doneToday:0,base:DELIVERY_HUB.name}); save(LS_R,list); render('riders');}); }
    function modal(title,html,onSave){ let m=document.getElementById('mdiModal'); if(!m){m=document.createElement('div');m.id='mdiModal';m.className='mdi-modal';document.body.appendChild(m)} m.innerHTML=`<div class="mdi-dialog"><div class="mdi-dialog-head">${title}</div><div class="mdi-form">${html}</div><div class="mdi-form-actions"><button class="mdi-btn" id="mdiCancel">Annulla</button><button class="mdi-btn green" id="mdiSave">Salva</button></div></div>`; m.classList.add('open'); m.querySelector('#mdiCancel').onclick=()=>m.classList.remove('open'); m.querySelector('#mdiSave').onclick=()=>{onSave&&onSave();m.classList.remove('open')}; }
  function val(id){const e=document.getElementById(id); return e?e.value.trim():''}
  function pickRider(zone){const r=riders().filter(x=>x.status==='available'); return r.find(x=>x.zone===zone)||r[0]||null;}
  function assignDialog(id){ const o=orders().find(x=>x.id===id); if(!o)return; const rs=riders(); const options=rs.map(r=>`<option value="${r.id}" ${r.zone===o.zone?'selected':''}>${r.id} — ${r.name} (${r.zone}) ${r.status==='available'?'🟢':r.status==='busy'?'🔵':r.status==='paused'?'🟡':'🔴'}</option>`).join(''); modal('🛵 Assegna Rider',`<label>Consegna<input value="${o.customer||o.id} • ${(ZONES[o.zone]?.name||o.zone)}" disabled></label><label>Rider<select id="mdiAssignRider">${options}</select></label><label>Stato<input value="Il rider passa automaticamente in consegna" disabled></label>`,()=>assign(id, val('mdiAssignRider'))); }
  function assign(id,riderId){let os=orders(); const o=os.find(x=>x.id===id); if(!o)return; let rr=null; if(riderId){ rr=riders().find(x=>x.id===riderId); } else { rr=pickRider(o.zone); } if(!rr){alert('Nessun rider disponibile');return;} o.riderId=rr.id;o.status='in_delivery';o.assignedAt=now(); let rs=riders(); const r=rs.find(x=>x.id===rr.id); if(r){r.status='busy'; r.zone=o.zone||r.zone;} save(LS_R,rs); save(LS_O,os); render();}
  function autoAssign(){orders().filter(o=>o.status==='ready_for_dispatch').forEach(o=>assign(o.id)); render();}
  function done(id){let os=orders(); const o=os.find(x=>x.id===id); if(!o)return; o.status='done';o.completedAt=now(); let rs=riders(); const r=rs.find(x=>x.id===o.riderId); if(r){r.status='available';r.doneToday=(r.doneToday||0)+1;} save(LS_R,rs); save(LS_O,os); render();}
  function remove(id){save(LS_O,orders().filter(x=>x.id!==id)); render();}
  function filterZone(zone){activeZoneFilter=zone||null; const t=document.querySelector('#marinaDeliveryOverlay .mdi-tab[data-tab="orders"]'); if(t){document.querySelectorAll('#marinaDeliveryOverlay .mdi-tab').forEach(x=>x.classList.remove('active')); t.classList.add('active');} render('orders');}
  function setRider(id,status){let rs=riders(); const r=rs.find(x=>x.id===id); if(r)r.status=status; save(LS_R,rs); render('riders');}
  function importReady(i){const r=kdsReady()[i]; if(!r)return; const items=orderItemsFromAny(r); showOrderForm({customer:r.customer||r.table||r.label||'Cliente',phone:r.phone||'',address:r.address||'',note:'Da KDC pronto '+(r.id||''),items:items,total:orderTotalFromAny(r,items),sourceOrderId:r.id||r.orderId||'',canale:'DELIVERY'});}
  function exportCSVRows(rows, filename){
    const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function renderClientiBericht(){
    const listEl=document.getElementById('clientiBerichtList'); if(!listEl) return;
    const detail=document.getElementById('clientiBerichtDetail');
    const q=String(document.getElementById('clientiSearchInput')?.value||'').toLowerCase().trim();
    const allClients=deliveryClients();
    const list=allClients.filter(c=>{const hay=[c.codiceCliente,clientFullName(c),c.telefono,c.indirizzo,c.zonaAurich,c.note].join(' ').toLowerCase(); return !q||hay.includes(q);});
    const totals=allClients.reduce((a,c)=>{const m=customerMetrics(c); a.ord+=m.ord; a.spend+=m.spend; a.points+=m.points; return a;},{ord:0,spend:0,points:0});
    const byId=id=>document.getElementById(id);
    if(byId('clientiStatTot')) byId('clientiStatTot').textContent=allClients.length;
    if(byId('clientiStatOrd')) byId('clientiStatOrd').textContent=totals.ord;
    if(byId('clientiStatSpend')) byId('clientiStatSpend').textContent=fmtEuro(totals.spend);
    if(byId('clientiStatPoints')) byId('clientiStatPoints').textContent=totals.points;
    if(!list.length){listEl.innerHTML='<div class="clientiEmpty">Nessun cliente trovato.</div>'; if(detail) detail.innerHTML='<div class="clientiEmpty">Rubrica vuota o nessuna corrispondenza.</div>'; return;}
    listEl.innerHTML=list.map(c=>{const m=customerMetrics(c);return `<div class="clienteRow" onclick="selectClienteBericht('${c.id}')"><div><div class="clienteRowName">${c.codiceCliente||'ZL-000000'} · ${clientFullName(c)||'Cliente senza nome'}</div><div class="clienteRowMeta">${c.telefono||''} · ${ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM'} · ${c.indirizzo||'indirizzo non inserito'}</div></div><div class="clienteBadge">${m.level}<br>${m.points} pt</div></div>`}).join('');
    if(detail && detail.querySelector('.clientiEmpty')) selectClienteBericht(list[0].id);
  }
  function customerTopProducts(c){
    const m=customerMetrics(c);
    const items={};
    m.hist.forEach(h=>{
      (Array.isArray(h.items)?h.items:[]).forEach(it=>{
        const name=String(it.name||'Prodotto').trim()||'Prodotto';
        const qty=Number(it.qty||1)||1;
        const unit=Number(it.price||0)||0;
        if(!items[name]) items[name]={name,qty:0,value:0,orders:0};
        items[name].qty+=qty;
        items[name].value+=unit*qty;
        items[name].orders+=1;
      });
    });
    return Object.values(items).sort((a,b)=>b.qty-a.qty || b.value-a.value);
  }
  function customerInsights(c, top){
    const m=customerMetrics(c); const txt=[];
    const channels={}; m.hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase();channels[k]=(channels[k]||0)+1});
    const bestChannel=Object.entries(channels).sort((a,b)=>b[1]-a[1])[0];
    if(bestChannel) txt.push({label:'Cliente '+bestChannel[0],cls:'purple'});
    const names=(top||[]).slice(0,8).map(x=>x.name.toLowerCase()).join(' ');
    if(/cola|pepsi|mirinda|seven|eistee|wasser|apfelschorle|bionade|jever|radler|weizen|prosecco|wein|spritz|hugo/.test(names)) txt.push({label:'Profilo BEVANDE',cls:'green'});
    if(/pommes|currywurst|bratwurst|frikadelle|burger|backfisch|pizza|schnitzel|matjes|lachs|shrimp/.test(names)) txt.push({label:'Profilo FOOD',cls:'gold'});
    if(m.points>=500) txt.push({label:'VIP',cls:'gold'}); else if(m.points>=250) txt.push({label:'GOLD',cls:'gold'}); else if(m.points>=100) txt.push({label:'SILVER',cls:'green'});
    if(!txt.length) txt.push({label:'Profilo in costruzione',cls:''});
    return txt.slice(0,5);
  }
  function renderCustomerTopSeller(c){
    const top=customerTopProducts(c); const max=top[0]?.qty||1; const insights=customerInsights(c,top);
    const medals=['🥇','🥈','🥉','4','5','6','7','8'];
    const rows=top.slice(0,8).map((x,i)=>`<div class="customerTopRow"><div class="customerTopRank">${medals[i]||i+1}</div><div><div class="customerTopName">${escapeHtml(x.name)}</div><div class="customerTopSub">acquistato in ${x.orders} ordine/i<div class="customerMiniChart"><span style="width:${Math.max(8,Math.round((x.qty/max)*100))}%"></span></div></div></div><div class="customerTopQty">x${x.qty}</div><div class="customerTopValue">${fmtEuro(x.value)}</div></div>`).join('');
    return `<div class="customerTopBox"><div class="customerTopHead"><span>🏆 Top Seller Cliente</span><span>${top.length} prodotti</span></div><div class="customerInsightWrap">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div>${rows||'<div class="customerTopEmpty">Top prodotti disponibile dal prossimo acquisto registrato.</div>'}</div>`;
  }
  function selectClienteBericht(id){
    const c=deliveryClients().find(x=>String(x.id)===String(id)); const detail=document.getElementById('clientiBerichtDetail'); if(!c||!detail)return;
    const m=customerMetrics(c); const hist=m.hist.slice().reverse().slice(0,18);
    const top=customerTopProducts(c); const insights=customerInsights(c,top);
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):'';
    const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    const avg=m.ord?m.spend/m.ord:0;
    const channels={DELIVERY:0,ABHOL:0,TAVOLO:0,TOGO:0};
    m.hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase(); if(k.includes('ABHOL'))channels.ABHOL++; else if(k.includes('TAVOLO')||k.includes('BAR'))channels.TAVOLO++; else if(k.includes('TOGO')||k.includes('TO-GO'))channels.TOGO++; else channels.DELIVERY++;});
    const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const topRows=top.slice(0,5).map((x,i)=>`<div class="customer360TopItem"><div class="customer360TopRank">${i+1}</div><div><div class="customer360TopName">${escapeHtml(x.name)}</div><div class="customer360TopSub">${x.orders} ordine/i</div></div><div class="customer360TopQty">x${x.qty}</div><div class="customer360TopValue">${fmtEuro(x.value)}</div></div>`).join('') || '<div class="clientiEmpty" style="padding:28px 10px">Top prodotti disponibile dal prossimo acquisto.</div>';
    const historyRows=hist.length?hist.map((h,idx)=>{const realIndex=m.hist.length-1-idx; const items=Array.isArray(h.items)?h.items:[]; const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0); const preview=items.slice(0,3).map(it=>`${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}`).join(' · '); return `<div class="customerHistoryCard" onclick="openCustomerHistoryDetail('${c.id}',${realIndex})"><div class="customerHistoryMain"><b>${escapeHtml(h.id||'Ordine')}</b><div class="customerHistoryMeta">${escapeHtml(h.canale||'DELIVERY')} · ${h.data?new Date(h.data).toLocaleString('it-IT'):''} · ${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'')}</div><div class="customerHistoryProducts">${cnt} prodotti${preview?' · '+preview:''}</div></div><div><div class="customerHistoryTotal">${fmtEuro(h.total||0)}</div><button class="customerHistoryBtn" type="button">Apri dettaglio</button></div></div>`}).join(''):'<div class="clientiEmpty" style="padding:30px 10px">Nessun acquisto salvato.</div>';
    detail.innerHTML=`<div class="customer360Layout">
      <div class="customer360Compact">
        <div class="customer360CompactTop">
          <div><div class="customer360Code">${escapeHtml(c.codiceCliente||'ZL-000000')} · CUSTOMER CARD PRO — STEP 7B</div><div class="customer360Name">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="customer360Pills"><span class="customer360Pill">📱 ${escapeHtml(c.telefono||'-')}</span><span class="customer360Pill">💬 ${escapeHtml(c.whatsapp||c.telefono||'-')}</span><span class="customer360Pill">📍 ${escapeHtml(zoneName)}</span><span class="customer360Pill">🗓 ${escapeHtml(lastVisit)}</span></div><div class="customer360Pills">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div></div>
          <div class="customer360Level"><span>Livello</span><b>${m.level}</b><span>${m.points} punti</span></div>
        </div>
        <div class="customer360Kpis"><div class="customer360Kpi"><span>Ordini</span><b>${m.ord}</b></div><div class="customer360Kpi"><span>Spesa</span><b>${fmtEuro(m.spend)}</b></div><div class="customer360Kpi"><span>Ticket medio</span><b>${fmtEuro(avg)}</b></div><div class="customer360Kpi"><span>Punti</span><b>${m.points}</b></div></div>
        <div class="customer360Kpis"><div class="customer360Kpi"><span>Delivery</span><b>${channels.DELIVERY}</b></div><div class="customer360Kpi"><span>Abhol</span><b>${channels.ABHOL}</b></div><div class="customer360Kpi"><span>Sala/Bar</span><b>${channels.TAVOLO}</b></div><div class="customer360Kpi"><span>To-Go</span><b>${channels.TOGO}</b></div></div>
        <div class="customer360Actions"><button class="blue" onclick="openCustomerFullscreenDashboard('${c.id}')">Apri Dashboard</button><button onclick="editClienteBericht('${c.id}')">Modifica</button><button class="green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button><button class="gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Promo</button><button onclick="deleteClienteBericht('${c.id}')">Elimina</button></div>
      </div>
      <div class="customer360Body">
        <div class="customer360Box">${renderLoyaltyEngineBox(c)}</div>
        <div class="customer360Box">${renderPhysicalCardBox(c)}</div>
        <div class="customer360Box"><h3>🏆 Top prodotti cliente</h3><div class="customer360TopMini">${topRows}</div></div>
        <div class="customer360Box"><h3>📜 Storico ordini avanzato — cliccabile</h3><div class="customerHistoryPro">${historyRows}</div></div>
      </div>
    </div>`;
  }

  function customerFullscreenRows(c){
    const m=customerMetrics(c); const hist=(m.hist||[]).slice().reverse();
    if(!hist.length) return '<div class="customerFullDetailEmpty">Nessun acquisto salvato per questo cliente.</div>';
    return '<div class="customerFullHistory">'+hist.map((h,idx)=>{const realIndex=m.hist.length-1-idx; const items=Array.isArray(h.items)?h.items:[]; const cnt=items.reduce((a,it)=>a+Number(it.qty||1),0); const preview=items.slice(0,3).map(it=>`${Number(it.qty||1)}x ${escapeHtml(it.name||'Prodotto')}`).join(' · '); return `<div class="customerHistoryCard" onclick="renderCustomerFullscreenOrder('${c.id}',${realIndex})"><div class="customerHistoryMain"><b>${escapeHtml(h.id||'Ordine')}</b><div class="customerHistoryMeta">${escapeHtml(h.canale||'DELIVERY')} · ${h.data?new Date(h.data).toLocaleString('it-IT'):''} · ${escapeHtml(ZONES[normalizeZone(h.zone)]?.name||h.zone||'')}</div><div class="customerHistoryProducts">${cnt} prodotti${preview?' · '+preview:''}</div></div><div><div class="customerHistoryTotal">${fmtEuro(h.total||0)}</div><button class="customerHistoryBtn" type="button">Apri</button></div></div>`}).join('')+'</div>';
  }
  function renderCustomerFullscreenOrder(clienteId, histIndex){
    const c=deliveryClients().find(x=>String(x.id)===String(clienteId)); const box=document.getElementById('customerFullOrderDetail'); if(!c||!box) return;
    const m=customerMetrics(c); const h=m.hist[histIndex]; if(!h){box.innerHTML='<div class="customerFullDetailEmpty">Ordine non trovato.</div>';return;}
    const items=Array.isArray(h.items)?h.items:[];
    const rows=items.length?items.map(it=>`<div class="customerFullProductRow"><b>${escapeHtml(it.name||'Prodotto')}</b><span>x${Number(it.qty||1)}</span><b>${fmtEuro(Number(it.total ?? (Number(it.price||0)*Number(it.qty||1))))}</b></div>`).join(''):'<div class="customerFullDetailEmpty" style="height:auto;padding:20px">Nessun prodotto salvato in questo ordine.</div>';
    const payment=h.payment||h.pagamento||'Non indicato'; const rider=h.rider||h.riderId||'-'; const operatore=h.operatore||h.operator||'ZLINA';
    box.innerHTML=`<h3>📦 ${escapeHtml(h.id||'Ordine')} · ${escapeHtml(h.canale||'DELIVERY')}</h3><div class="customerFullMiniGrid"><div class="customerFullMiniBox"><span>Data</span><b>${h.data?new Date(h.data).toLocaleString('it-IT'):'-'}</b></div><div class="customerFullMiniBox"><span>Totale</span><b>${fmtEuro(h.total||0)}</b></div><div class="customerFullMiniBox"><span>Pagamento</span><b>${escapeHtml(payment)}</b></div><div class="customerFullMiniBox"><span>Rider / Operatore</span><b>${escapeHtml(rider)} · ${escapeHtml(operatore)}</b></div></div><div class="customerFullOrderDetail">${rows}</div>${h.note?`<div class="customerFullMiniBox" style="margin-top:10px"><span>Note</span><b>${escapeHtml(h.note)}</b></div>`:''}`;
  }
  function openCustomerFullscreenDashboard(id){
    const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c) return;
    const m=customerMetrics(c); const avg=m.ord?m.spend/m.ord:0; const top=customerTopProducts(c); const insights=customerInsights(c,top); const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):''; const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    let ov=document.getElementById('customerFullOverlay'); if(ov) ov.remove();
    const tabs=['Profilo','Storico','Top Seller','Fidelity','Card fisica','Promo','Analytics'];
    const tabButtons=tabs.map((t,i)=>`<button class="customerFullTabBtn ${i===0?'active':''}" onclick="customerFullSwitchTab('${t.replace(/'/g,'')}')">${escapeHtml(t)}</button>`).join('');
    document.body.insertAdjacentHTML('beforeend',`<div class="customerFullOverlay show" id="customerFullOverlay"><div class="customerFullShell"><div class="customerFullHead"><div><div class="customerFullTitle">Customer Dashboard Enterprise</div><div class="customerFullSub">${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')} · modulo isolato STEP 9A</div></div><div class="customerFullActions"><button class="customerFullBtn green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button><button class="customerFullBtn gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Promo</button><button class="customerFullBtn blue" onclick="editClienteBericht('${c.id}')">Modifica</button><button class="customerFullBtn" onclick="closeCustomerFullscreenDashboard()">Chiudi</button></div></div><div class="customerFullTabs" id="customerFullTabs">${tabButtons}</div><div class="customerFullTabBody" id="customerFullTabBody"></div></div></div>`);
    window.__customerFullCurrentId=String(c.id);
    customerFullSwitchTab('Profilo');
  }

  function customerFullSwitchTab(tab){
    const id=window.__customerFullCurrentId; const c=deliveryClients().find(x=>String(x.id)===String(id)); const body=document.getElementById('customerFullTabBody'); if(!c||!body) return;
    document.querySelectorAll('.customerFullTabBtn').forEach(b=>b.classList.toggle('active',b.textContent.trim()===tab));
    const m=customerMetrics(c); const avg=m.ord?m.spend/m.ord:0; const top=customerTopProducts(c); const insights=customerInsights(c,top); const zoneName=ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM';
    const lastDate=m.hist.length?(m.hist[m.hist.length-1].data||m.hist[m.hist.length-1].createdAt||''):''; const lastVisit=lastDate?new Date(lastDate).toLocaleDateString('it-IT'):'-';
    if(tab==='Profilo'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><div class="customerFullHero"><div class="customerFullCode">${escapeHtml(c.codiceCliente||'ZL-000000')}</div><div class="customerFullName">${escapeHtml(clientFullName(c)||'Cliente')}</div><div class="customerFullPills"><span class="customerFullPill">📱 ${escapeHtml(c.telefono||'-')}</span><span class="customerFullPill">💬 ${escapeHtml(c.whatsapp||c.telefono||'-')}</span><span class="customerFullPill">📍 ${escapeHtml(zoneName)}</span><span class="customerFullPill">🗓 ${escapeHtml(lastVisit)}</span></div><div class="customerFullPills">${insights.map(i=>`<span class="customerInsight ${i.cls}">${escapeHtml(i.label)}</span>`).join('')}</div><div class="customerFullLevel"><span>Livello</span><b>${escapeHtml(m.level)}</b><span>${m.points} punti</span></div></div></div><div class="customerShellMain"><h3>👤 Profilo cliente</h3><div class="customerFullKpis"><div class="customerFullKpi"><span>Ordini</span><b>${m.ord}</b></div><div class="customerFullKpi"><span>Spesa</span><b>${fmtEuro(m.spend)}</b></div><div class="customerFullKpi"><span>Ticket medio</span><b>${fmtEuro(avg)}</b></div><div class="customerFullKpi"><span>Punti</span><b>${m.points}</b></div></div><div class="customerShellHint">Dashboard isolata: questa finestra non modifica Home, categorie, prodotti, KDC o Delivery. Le prossime schede verranno riempite una alla volta.</div></div></div>`;
      return;
    }
    if(tab==='Storico'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🧾 Storico ordini</h3><div class="customerShellHint">Lista ordini cliccabile collegata allo storico cliente.</div></div><div class="customerShellMain">${customerFullscreenRows(c)}<div id="customerFullOrderDetail"><div class="customerFullDetailEmpty">Seleziona un ordine per vedere prodotti, pagamento, operatore e rider.</div></div></div></div>`;
      return;
    }
    if(tab==='Top Seller'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🍔 Top prodotti</h3><div class="customerShellHint">Prodotti acquistati più spesso dal cliente.</div></div><div class="customerShellMain"><div class="customer360TopMini">${top.slice(0,12).map((x,i)=>`<div class="customer360TopItem"><div class="customer360TopRank">${i+1}</div><div><div class="customer360TopName">${escapeHtml(x.name)}</div><div class="customer360TopSub">${x.orders} ordine/i</div></div><div class="customer360TopQty">x${x.qty}</div><div class="customer360TopValue">${fmtEuro(x.value)}</div></div>`).join('')||'<div class="clientiEmpty" style="padding:30px 10px">Top prodotti disponibile dal prossimo acquisto.</div>'}</div></div></div>`;
      return;
    }
    if(tab==='Fidelity'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>🎁 Fidelity / Coupon</h3><div class="customerShellHint">Punti illimitati, coupon e free delivery vengono gestiti qui.</div></div><div class="customerShellMain">${renderLoyaltyEngineBox(c)}</div></div>`;
      return;
    }
    if(tab==='Card fisica'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>💳 Card fisica</h3><div class="customerShellHint">Card fisica gratuita dopo 250 punti. La card è solo chiave cliente; i dati restano in ZLINA.</div></div><div class="customerShellMain">${renderPhysicalCardBox(c)}</div></div>`;
      return;
    }
    if(tab==='Promo'){
      body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>📣 Promo</h3><div class="customerShellHint">Azioni rapide marketing per il cliente selezionato.</div></div><div class="customerShellMain"><div class="customer360Actions"><button class="gold" onclick="openPromoManager();promoState.clientId='${c.id}';renderPromoManager&&renderPromoManager()">Apri Promo Manager</button><button class="green" onclick="startDeliveryForCliente('${c.id}')">Crea consegna</button></div></div></div>`;
      return;
    }
    body.innerHTML=`<div class="customerShellGrid"><div class="customerShellSide"><h3>📊 Analytics</h3><div class="customerShellHint">Analisi cliente pronta per STEP successivi.</div></div><div class="customerShellMain"><div class="customerFullKpis"><div class="customerFullKpi"><span>Delivery</span><b>${(m.channels&&m.channels.DELIVERY)||0}</b></div><div class="customerFullKpi"><span>Abhol</span><b>${(m.channels&&m.channels.ABHOL)||0}</b></div><div class="customerFullKpi"><span>Sala / Bar</span><b>${(m.channels&&m.channels.TAVOLO)||0}</b></div><div class="customerFullKpi"><span>To-Go</span><b>${(m.channels&&m.channels.TOGO)||0}</b></div></div></div></div>`;
  }
  window.customerFullSwitchTab=customerFullSwitchTab;

  function closeCustomerFullscreenDashboard(){ const ov=document.getElementById('customerFullOverlay'); if(ov) ov.remove(); }
  window.openCustomerFullscreenDashboard=openCustomerFullscreenDashboard;
  window.closeCustomerFullscreenDashboard=closeCustomerFullscreenDashboard;
  window.renderCustomerFullscreenOrder=renderCustomerFullscreenOrder;

  function editClienteBericht(id){ const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c)return; showClientForm({phone:c.telefono,customer:clientFullName(c),address:c.indirizzo,clientLocation:c.posizioneMaps,zone:c.zonaAurich,note:c.note}); }
  function deleteClienteBericht(id){ if(!confirm('Eliminare questo cliente dalla rubrica ZLINA?'))return; save(LS_CLIENTS,deliveryClients().filter(c=>String(c.id)!==String(id))); renderClientiBericht(); }
  function startDeliveryForCliente(id){ const c=deliveryClients().find(x=>String(x.id)===String(id)); if(!c)return; closeClientiBericht(); showOrderForm({phone:c.telefono,customer:clientFullName(c),address:c.indirizzo,clientLocation:c.posizioneMaps,zone:c.zonaAurich,note:c.note}); }
  function openClientiBericht(){ const ov=document.getElementById('clientiOverlay'); if(ov){ov.classList.add('show'); renderClientiBericht();} }
  function closeClientiBericht(){ const ov=document.getElementById('clientiOverlay'); if(ov) ov.classList.remove('show'); }
  function openClienteManualeFromBericht(){ showClientForm(); }

  function promoCustomerKind(c){
    const m=customerMetrics(c); const top=customerTopProducts(c); const topNames=top.slice(0,8).map(x=>String(x.name||'').toLowerCase()).join(' ');
    const hist=m.hist||[]; const last=hist.length?new Date(hist[hist.length-1].data||hist[hist.length-1].createdAt||Date.now()):null;
    const daysInactive=last?Math.floor((Date.now()-last.getTime())/86400000):9999;
    const channels={}; hist.forEach(h=>{const k=String(h.canale||'DELIVERY').toUpperCase(); channels[k]=(channels[k]||0)+1;});
    return {m,top,topNames,daysInactive,channels};
  }
  function promoFilters(){
    const clients=deliveryClients();
    const map={
      all:{label:'Tutti i clienti',test:c=>true},
      vip:{label:'Clienti VIP',test:c=>customerMetrics(c).level==='VIP'},
      gold:{label:'Clienti Gold',test:c=>['GOLD','VIP'].includes(customerMetrics(c).level)},
      inactive30:{label:'Inattivi 30 giorni',test:c=>promoCustomerKind(c).daysInactive>=30},
      delivery:{label:'Clienti Delivery',test:c=>(promoCustomerKind(c).channels.DELIVERY||0)>0},
      abhol:{label:'Clienti Abhol',test:c=>(promoCustomerKind(c).channels.ABHOL||0)>0 || (promoCustomerKind(c).channels.ABHOLNUMMER||0)>0},
      tavolo:{label:'Clienti Tavolo',test:c=>(promoCustomerKind(c).channels.TAVOLO||0)>0 || (promoCustomerKind(c).channels.BAR||0)>0},
      drinks:{label:'Soft drink / birra',test:c=>/cola|pepsi|mirinda|seven|eistee|wasser|apfelschorle|bionade|jever|radler|weizen|prosecco|wein|spritz|hugo/.test(promoCustomerKind(c).topNames)},
      food:{label:'Food / snack / pizza',test:c=>/pommes|currywurst|bratwurst|frikadelle|burger|backfisch|pizza|schnitzel|matjes|lachs|shrimp|kuchen|eis/.test(promoCustomerKind(c).topNames)},
      topspend:{label:'Top spesa',test:c=>customerMetrics(c).spend>=50}
    };
    return Object.entries(map).map(([id,o])=>({id,label:o.label,count:clients.filter(o.test).length,test:o.test}));
  }
  let promoState={filter:'all',clientId:null,coupon:'WELCOME10'};
  function promoCouponText(code){
    const map={WELCOME10:'10% sul prossimo ordine',VIP20:'20% coupon VIP',FREEDELIVERY:'Consegna gratis Aurich',PIZZA15:'15% su pizza/menu',CUSTOM:'Promo personalizzata'};
    return map[code]||map.WELCOME10;
  }
  function buildPromoMessage(c){
    const name=(clientFullName(c)||'cliente').split(' ')[0];
    const code=promoState.coupon||'WELCOME10';
    return `Ciao ${name} 👋\n\nPromo ZLINA Aurich per te: ${promoCouponText(code)}.\nCodice: ${code}\n\nValido per il prossimo ordine / ritiro.\nA presto! 🛵`;
  }
  function openPromoManager(){
    let ov=document.getElementById('promoManagerOverlay');
    if(!ov){
      document.body.insertAdjacentHTML('beforeend',`<div class="promoOverlay" id="promoManagerOverlay"><div class="promoBox"><div class="promoHead"><div><div class="promoTitle">📣 PROMO MANAGER</div><div class="promoSub">Customer 360° · coupon, segmenti clienti e WhatsApp marketing</div></div><button class="promoBtn" onclick="closePromoManager()">Chiudi</button></div><div class="promoStats"><div class="promoStat"><span>Clienti raggiungibili</span><b id="promoStatClients">0</b></div><div class="promoStat"><span>Filtro attivo</span><b id="promoStatFilter">Tutti</b></div><div class="promoStat"><span>Campagne simulate</span><b id="promoStatCampaigns">0</b></div><div class="promoStat"><span>Coupon attivo</span><b id="promoStatCoupon">WELCOME10</b></div></div><div class="promoMain"><div class="promoPanel"><h3>Filtri</h3><div id="promoFilters"></div></div><div class="promoPanel"><h3>Clienti selezionati</h3><div id="promoClientList"></div></div><div class="promoPanel promoForm"><h3>Messaggio WhatsApp</h3><label>Coupon</label><select id="promoCoupon" onchange="promoState.coupon=this.value;renderPromoManager()"><option>WELCOME10</option><option>VIP20</option><option>FREEDELIVERY</option><option>PIZZA15</option><option>CUSTOM</option></select><label>Testo promo</label><textarea id="promoMessage"></textarea><div class="promoActions"><button class="promoBtn green" onclick="copyPromoMessage()">Copia messaggio</button><button class="promoBtn blue" onclick="savePromoCampaign()">Salva campagna</button><button class="promoBtn orange" onclick="openWhatsAppPromo()">Apri WhatsApp</button></div><div id="promoClientInfo" style="margin-top:12px"></div></div></div></div></div>`);
      ov=document.getElementById('promoManagerOverlay');
    }
    ov.classList.add('show'); renderPromoManager();
  }
  function closePromoManager(){const ov=document.getElementById('promoManagerOverlay'); if(ov) ov.classList.remove('show');}
  function renderPromoManager(){
    const clients=deliveryClients(); const filters=promoFilters(); const f=filters.find(x=>x.id===promoState.filter)||filters[0]; const selected=clients.filter(f.test);
    if(!promoState.clientId && selected[0]) promoState.clientId=selected[0].id;
    const current=selected.find(c=>String(c.id)===String(promoState.clientId))||selected[0]; if(current) promoState.clientId=current.id;
    const pf=document.getElementById('promoFilters'); if(pf) pf.innerHTML=filters.map(x=>`<div class="promoFilter ${x.id===promoState.filter?'active':''}" onclick="promoState.filter='${x.id}';promoState.clientId=null;renderPromoManager()"><span>${escapeHtml(x.label)}</span><small>${x.count}</small></div>`).join('');
    const pl=document.getElementById('promoClientList'); if(pl) pl.innerHTML=selected.length?selected.map(c=>{const m=customerMetrics(c); const top=customerTopProducts(c)[0]; return `<div class="promoClient ${current&&c.id===current.id?'active':''}" onclick="promoState.clientId='${c.id}';renderPromoManager()"><b>${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')}</b><span>${escapeHtml(c.telefono||'')} · ${m.level} · ${m.points} pt · ${fmtEuro(m.spend)}${top?' · Top: '+escapeHtml(top.name):''}</span></div>`}).join(''):'<div class="promoEmpty">Nessun cliente in questo segmento.</div>';
    const coupon=document.getElementById('promoCoupon'); if(coupon) coupon.value=promoState.coupon;
    const msg=document.getElementById('promoMessage'); if(msg) msg.value=current?buildPromoMessage(current):'Seleziona un cliente.';
    const info=document.getElementById('promoClientInfo'); if(info && current){const m=customerMetrics(current); info.innerHTML=`<div class="promoEmpty"><b>${escapeHtml(clientFullName(current)||'Cliente')}</b><br>${escapeHtml(current.telefono||'')}<br>Livello: ${m.level} · Punti: ${m.points} · Spesa: ${fmtEuro(m.spend)}</div>`;}
    const campaigns=JSON.parse(localStorage.getItem('zlina_promo_campaigns_v1')||'[]');
    const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=v;}; set('promoStatClients',selected.length); set('promoStatFilter',f.label.replace('Clienti ','')); set('promoStatCampaigns',campaigns.length); set('promoStatCoupon',promoState.coupon);
  }
  function copyPromoMessage(){const msg=document.getElementById('promoMessage')?.value||''; navigator.clipboard?.writeText(msg).then(()=>alert('Messaggio promo copiato.')).catch(()=>{prompt('Copia messaggio:',msg)});}
  function savePromoCampaign(){const list=JSON.parse(localStorage.getItem('zlina_promo_campaigns_v1')||'[]'); const c=deliveryClients().find(x=>String(x.id)===String(promoState.clientId)); list.push({id:'PROMO-'+Date.now().toString(36),date:new Date().toISOString(),filter:promoState.filter,coupon:promoState.coupon,clientId:c?.id||'',client:clientFullName(c)||'',message:document.getElementById('promoMessage')?.value||''}); localStorage.setItem('zlina_promo_campaigns_v1',JSON.stringify(list)); alert('Campagna promo salvata nello storico.'); renderPromoManager();}
  function openWhatsAppPromo(){const c=deliveryClients().find(x=>String(x.id)===String(promoState.clientId)); const phone=String(c?.whatsapp||c?.telefono||'').replace(/[^0-9]/g,''); const msg=encodeURIComponent(document.getElementById('promoMessage')?.value||''); if(phone) window.open('https://wa.me/'+phone+'?text='+msg,'_blank'); else alert('Telefono WhatsApp non disponibile.');}


  
/* CUSTOMER 360 STEP 7D - LOYALTY ENGINE UNLIMITED CSS */
(function(){
  if(document.getElementById('customer360-loyalty-style')) return;
  const st=document.createElement('style');
  st.id='customer360-loyalty-style';
  st.textContent = `.customerLoyaltyBox{border:1px solid rgba(251,191,36,.32);background:linear-gradient(180deg,rgba(88,28,135,.23),rgba(15,23,42,.88));border-radius:18px;padding:14px;color:#eef5ff}
.customerLoyaltyHead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.customerLoyaltyHead b{font-size:18px;text-transform:uppercase}.customerLoyaltyHead span{color:#fde68a;font-weight:1000;font-size:12px;text-transform:uppercase}
.customerLoyaltyGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:12px}.customerLoyaltyKpi{background:#0b1326;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px}.customerLoyaltyKpi span{display:block;color:#9fb3d9;text-transform:uppercase;font-size:10px;font-weight:1000}.customerLoyaltyKpi b{font-size:21px;color:#fff}.customerLoyaltyKpi.free b{color:#86efac}
.customerLoyaltyProgress{height:14px;border-radius:999px;background:#020617;border:1px solid rgba(255,255,255,.16);overflow:hidden;margin:8px 0 8px}.customerLoyaltyProgress span{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#eab308,#f97316,#a855f7);border-radius:999px}
.customerWallet{margin-top:12px}.customerWalletTitle{font-weight:1000;color:#fde68a;margin-bottom:8px;text-transform:uppercase}.customerCouponRow{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;background:#0b1326;border:1px solid rgba(255,255,255,.12);border-left:5px solid #fbbf24;border-radius:14px;padding:10px;margin:7px 0}.customerCouponRow .code{font-weight:1000;color:#fff}.customerCouponRow .sub{color:#9fb3d9;font-size:11px;font-weight:800}.customerCouponRow .value{font-size:20px;font-weight:1000;color:#86efac}.customerCouponRow .state{padding:6px 10px;border-radius:999px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.4);font-weight:1000;color:#bbf7d0;font-size:11px}
.customerLoyaltyNote{font-size:12px;color:#bfdbfe;font-weight:900;margin-top:8px}.customerLoyaltyRules{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px}.customerLoyaltyRule{border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px;background:rgba(255,255,255,.04);font-size:11px;font-weight:900;color:#dbeafe}.customerLoyaltyRule.ok{border-color:rgba(34,197,94,.45);background:rgba(22,101,52,.18)}

`;
  document.head.appendChild(st);
})();

/* CUSTOMER 360 STEP 6 - AURICH HEAT MAP + CUSTOMER INTELLIGENCE */
  let heatState={zone:'ALL'};
  function heatZoneStats(){
    const out={}; Object.keys(ZONES).forEach(k=>out[k]={zone:k,name:ZONES[k].name,color:ZONES[k].color,clients:0,orders:0,spend:0,vip:0,gold:0,withPos:0});
    deliveryClients().forEach(c=>{
      const z=normalizeZone(c.zonaAurich||c.zone||'ZENTRUM'); const m=customerMetrics(c); const row=out[z]||out.ZENTRUM;
      row.clients+=1; row.orders+=m.ord; row.spend+=Number(m.spend||0); row.withPos += c.posizioneMaps?1:0;
      if(m.level==='VIP') row.vip+=1; if(['GOLD','VIP'].includes(m.level)) row.gold+=1;
    });
    return out;
  }
  function customerScore(c){
    const m=customerMetrics(c); const hist=m.hist||[];
    const last=hist.length?new Date(hist[hist.length-1].data||hist[hist.length-1].createdAt||Date.now()):null;
    const days=last?Math.floor((Date.now()-last.getTime())/86400000):9999;
    if(m.level==='VIP' || m.spend>=500 || m.ord>=25) return {label:'VIP', cls:'vip', detail:'alto valore'};
    if(days>60) return {label:'Perso', cls:'risk', detail:'inattivo '+days+'g'};
    if(days>30) return {label:'A rischio', cls:'risk', detail:'inattivo '+days+'g'};
    if(m.ord>=3 || m.spend>=50) return {label:'Attivo', cls:'active', detail:'cliente ricorrente'};
    return {label:'Nuovo', cls:'', detail:'primi ordini'};
  }
  function heatZonePos(k){
    const p={ZENTRUM:[50,52],SANDHORST:[58,31],RAHE:[32,56],POPENS:[51,74],EXTUM:[69,59],WALLE:[35,29]}; return p[k]||[50,52];
  }
  function openHeatMapManager(){
    let ov=document.getElementById('heatMapOverlay');
    if(!ov){
      document.body.insertAdjacentHTML('beforeend',`<div class="heatOverlay" id="heatMapOverlay"><div class="heatBox"><div class="heatHead"><div><div class="heatTitle">🗺️ AURICH HEAT MAP</div><div class="heatSub">Customer 360° · clienti, fatturato, ordini, VIP e zone più forti</div></div><div style="display:flex;gap:8px"><button class="heatBtn green" onclick="heatState.zone='ALL';renderHeatMapManager()">Tutte le zone</button><button class="heatBtn" onclick="closeHeatMapManager()">Chiudi</button></div></div><div class="heatStats"><div class="heatStat"><span>Clienti</span><b id="heatStatClients">0</b></div><div class="heatStat"><span>Ordini</span><b id="heatStatOrders" class="blue">0</b></div><div class="heatStat"><span>Fatturato</span><b id="heatStatSpend" class="gold">0,00 €</b></div><div class="heatStat"><span>VIP/Gold</span><b id="heatStatVip" class="pink">0</b></div><div class="heatStat"><span>Con GPS</span><b id="heatStatPos">0</b></div></div><div class="heatMain"><div class="heatPanel"><h3>Mappa zone Aurich</h3><div class="heatMap" id="heatMapBoard"></div><div class="heatZoneGrid" id="heatZoneGrid"></div><h3 style="margin-top:14px">Zone più redditizie</h3><div class="heatTopZones" id="heatTopZones"></div></div><div class="heatPanel"><h3 id="heatClientTitle">Clienti nella zona</h3><div class="heatClients" id="heatClientList"></div></div></div></div></div>`);
      ov=document.getElementById('heatMapOverlay');
    }
    ov.classList.add('show'); renderHeatMapManager();
  }
  function closeHeatMapManager(){const ov=document.getElementById('heatMapOverlay'); if(ov) ov.classList.remove('show');}
  function renderHeatMapManager(){
    const stats=heatZoneStats(); const zones=Object.keys(ZONES); const all=deliveryClients();
    const zoneClients=heatState.zone==='ALL'?all:all.filter(c=>normalizeZone(c.zonaAurich||c.zone||'ZENTRUM')===heatState.zone);
    const totals=zoneClients.reduce((a,c)=>{const m=customerMetrics(c); a.clients++; a.orders+=m.ord; a.spend+=Number(m.spend||0); a.points+=m.points; a.pos+=c.posizioneMaps?1:0; if(['GOLD','VIP'].includes(m.level)) a.vip++; return a;},{clients:0,orders:0,spend:0,points:0,pos:0,vip:0});
    const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=v;}; set('heatStatClients',totals.clients); set('heatStatOrders',totals.orders); set('heatStatSpend',fmtEuro(totals.spend)); set('heatStatVip',totals.vip); set('heatStatPos',totals.pos);
    const maxClients=Math.max(1,...zones.map(k=>stats[k].clients));
    const board=document.getElementById('heatMapBoard'); if(board){ board.innerHTML=`<div class="heatHub"><div class="heatHubIcon">🏁</div><div class="heatHubLabel">AURICH HUB</div></div>`+zones.map(k=>{const z=ZONES[k], st=stats[k], pos=heatZonePos(k), size=74+Math.min(58,st.clients/maxClients*58); return `<div class="heatZoneBubble ${heatState.zone===k?'active':''}" onclick="heatState.zone='${k}';renderHeatMapManager()" style="--zc:${z.color};left:${pos[0]}%;top:${pos[1]}%;width:${size}px;height:${size}px"><div><div class="n">${st.clients}</div><div class="z">${z.name.replace('AURICH ','')}</div></div></div>`}).join(''); }
    const zg=document.getElementById('heatZoneGrid'); if(zg) zg.innerHTML=zones.map(k=>{const z=ZONES[k], st=stats[k]; return `<div class="heatZoneCard ${heatState.zone===k?'active':''}" onclick="heatState.zone='${k}';renderHeatMapManager()" style="--zc:${z.color}"><b>📍 ${z.name}</b><span><strong>${st.clients}</strong> clienti · ${st.orders} ordini · ${fmtEuro(st.spend)}</span><span>Gold/VIP: ${st.gold} · GPS: ${st.withPos}</span></div>`}).join('');
    const top=document.getElementById('heatTopZones'); if(top){const maxSpend=Math.max(1,...zones.map(k=>stats[k].spend)); top.innerHTML=zones.slice().sort((a,b)=>stats[b].spend-stats[a].spend).map(k=>{const st=stats[k], pct=Math.min(100,Math.round(st.spend/maxSpend*100)); return `<div class="heatTopZone"><div><b>${ZONES[k].name}</b><div class="heatBar"><span style="width:${pct}%"></span></div><span style="color:#aab7d1;font-size:12px">${st.clients} clienti · ${st.orders} ordini</span></div><b>${fmtEuro(st.spend)}</b></div>`}).join('');}
    const title=document.getElementById('heatClientTitle'); if(title) title.textContent=heatState.zone==='ALL'?'Clienti Aurich · tutte le zone':'Clienti · '+(ZONES[heatState.zone]?.name||heatState.zone);
    const list=document.getElementById('heatClientList'); if(list){ list.innerHTML=zoneClients.length?zoneClients.slice().sort((a,b)=>customerMetrics(b).spend-customerMetrics(a).spend).map(c=>{const m=customerMetrics(c), sc=customerScore(c), top=customerTopProducts(c)[0]; return `<div class="heatClientRow" onclick="closeHeatMapManager();selectClienteBericht('${c.id}')"><b>${escapeHtml(c.codiceCliente||'ZL-000000')} · ${escapeHtml(clientFullName(c)||'Cliente')}</b><span>${escapeHtml(c.telefono||'')} · ${ZONES[normalizeZone(c.zonaAurich)]?.name||'AURICH ZENTRUM'} · ${m.ord} ordini · ${fmtEuro(m.spend)}${top?' · Top: '+escapeHtml(top.name):''}</span><span class="heatScore ${sc.cls}">${sc.label} · ${sc.detail}</span></div>`}).join(''):'<div class="promoEmpty">Nessun cliente in questa zona.</div>'; }
  }

  function exportClientiZlinaCSV(){ const rows=[['codice','nome','cognome','telefono','whatsapp','indirizzo','zona','posizione','note','ordini','spesa_totale','punti','livello','prossimo_livello','punti_mancanti','top_prodotto_1','top_quantita_1']]; deliveryClients().forEach(c=>{const m=customerMetrics(c); const top=customerTopProducts(c)[0]||{}; const f=customerFidelityInfo(m.points); rows.push([c.codiceCliente||'',c.nome||'',c.cognome||'',c.telefono||'',c.whatsapp||c.telefono||'',c.indirizzo||'',c.zonaAurich||'',c.posizioneMaps||'',c.note||'',m.ord,m.spend,m.points,m.level,f.next||'MAX',f.nextMissing||0,top.name||'',top.qty||0])}); exportCSVRows(rows,'zlina_customer360_step6_heatmap.csv'); }
  window.openHeatMapManager=openHeatMapManager; window.closeHeatMapManager=closeHeatMapManager; window.renderHeatMapManager=renderHeatMapManager; window.heatState=heatState; window.openPromoManager=openPromoManager; window.closePromoManager=closePromoManager; window.renderPromoManager=renderPromoManager; window.copyPromoMessage=copyPromoMessage; window.savePromoCampaign=savePromoCampaign; window.openWhatsAppPromo=openWhatsAppPromo; window.promoState=promoState; window.openClientiBericht=openClientiBericht; window.closeClientiBericht=closeClientiBericht; window.renderClientiBericht=renderClientiBericht; window.selectClienteBericht=selectClienteBericht; window.editClienteBericht=editClienteBericht; window.deleteClienteBericht=deleteClienteBericht; window.startDeliveryForCliente=startDeliveryForCliente; window.openClienteManualeFromBericht=openClienteManualeFromBericht; window.exportClientiZlinaCSV=exportClientiZlinaCSV;
  window.MarinaDelivery={open,close,render,assign,assignDialog,done,remove,setRider,importReady,filterZone,showClientForm,lookupClient:lookupClientFromForm,saveClientNow:saveClientNowFromForm};
  document.addEventListener('DOMContentLoaded',()=>{ensureDom();riders();render();});
  window.addEventListener('storage',()=>{try{render()}catch(e){}});
})();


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
    w.document.write('<!doctype html><html><head><title>'+receipt.label+'</title><style>body{font:14px Courier New,monospace;margin:18px;color:#000}pre{white-space:pre-wrap}</style></head><body><pre>'+txt+'</pre><script>window.onload=function(){setTimeout(function(){window.print()},250)}<\/script></body></html>');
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


(function(){
  const OLD_LOAD = window.turniLoadWorkers;
  const OLD_SAVE = window.turniSaveWorkers;
  const SESS_KEY = 'marina_worker_shift_sessions_v1';
  let activeKbEl = null;
  const $ = id => document.getElementById(id);
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function today(){return window.turniTodayISO?window.turniTodayISO():(new Date()).toISOString().slice(0,10)}
  function weekKey(d){const dt=new Date(d+'T12:00:00');const onejan=new Date(dt.getFullYear(),0,1);const week=Math.ceil((((dt-onejan)/86400000)+onejan.getDay()+1)/7);return dt.getFullYear()+'-W'+String(week).padStart(2,'0')}
  function monthKey(d){return String(d||today()).slice(0,7)}
  function parseSchedule(schedule){const m=String(schedule||'').match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);return m?[m[1],m[2]]:['10:00','20:00']}
  function minDiff(a,b){const [ah,am]=String(a||'00:00').split(':').map(Number);const [bh,bm]=String(b||'00:00').split(':').map(Number);let d=(bh*60+bm)-(ah*60+am);if(d<0)d+=1440;return d}
  function hoursFmt(n){return (Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function loadSessions(){return safeJSON(localStorage.getItem(SESS_KEY)||'[]',[])}
  function saveSessions(v){localStorage.setItem(SESS_KEY,JSON.stringify((v||[]).slice(0,2000)))}
  window.turniLoadWorkers = function(){
    let w = OLD_LOAD ? OLD_LOAD() : [];
    w = (w||[]).map(x=>{const [st,en]=parseSchedule(x.schedule);return Object.assign({note:'',absenceReason:'',shiftStart:st,shiftEnd:en,totalHours:0},x,{shiftStart:x.shiftStart||st,shiftEnd:x.shiftEnd||en});});
    if(OLD_SAVE) OLD_SAVE(w);
    return w;
  };
  window.turniSaveWorkers = function(w){ if(OLD_SAVE) OLD_SAVE(w||[]); };
  function log(worker,action,extra){
    const j = window.turniLoadJournal ? window.turniLoadJournal() : [];
    j.unshift(Object.assign({id:'SH-'+Date.now(),at:new Date().toISOString(),date:today(),time:window.turniNowTime?window.turniNowTime():'',workerId:worker.id,workerName:worker.name,location:worker.location,action:action,status:worker.status,note:worker.note||worker.absenceReason||''},extra||{}));
    if(window.turniSaveJournal) window.turniSaveJournal(j.slice(0,700));
  }
  function closeOpenSession(worker, reason){
    if(!worker.startedAt) return;
    const start = new Date(worker.startedAt);
    const end = new Date();
    const hrs = Math.max(0,(end-start)/36e5);
    const sessions=loadSessions();
    sessions.unshift({id:'TS-'+Date.now(),workerId:worker.id,workerName:worker.name,date:today(),startAt:worker.startedAt,endAt:end.toISOString(),hours:hrs,reason:reason||'FINE TURNO',location:worker.location});
    saveSessions(sessions);
    worker.totalHours = Number(worker.totalHours||0)+hrs;
    worker.startedAt = null;
  }
  window.setTurniStatus = function(id,status){
    const w=window.turniLoadWorkers();const idx=w.findIndex(x=>String(x.id)===String(id));if(idx<0)return;
    const old=w[idx].status;
    if(status==='In turno'){
      if(!w[idx].startedAt) w[idx].startedAt=new Date().toISOString();
    } else if(old==='In turno') {
      closeOpenSession(w[idx],status);
    }
    w[idx].status=status;
    if(['Assente','Malattia','Permesso','Libero'].includes(status) && !w[idx].note){w[idx].note=status;}
    window.turniSaveWorkers(w);
    log(w[idx],status==='In turno'?'INIZIO TURNO':status.toUpperCase());
    window.renderTurniBericht();
  };
  window.finishTurni = function(id){ window.setTurniStatus(id,'Pianificato'); };
  function statsForWorker(id){
    const sessions=loadSessions().filter(s=>String(s.workerId)===String(id));
    const t=today(), wk=weekKey(t), mo=monthKey(t);
    let day=0,week=0,month=0;
    sessions.forEach(s=>{if(s.date===t)day+=Number(s.hours||0); if(weekKey(s.date)===wk)week+=Number(s.hours||0); if(monthKey(s.date)===mo)month+=Number(s.hours||0);});
    return {day,week,month};
  }
  function plannedHours(w){return minDiff(w.shiftStart||parseSchedule(w.schedule)[0],w.shiftEnd||parseSchedule(w.schedule)[1])/60}
  window.renderTurniBericht = function(){
    const workers=window.turniLoadWorkers();const journal=window.turniLoadJournal?window.turniLoadJournal():[];const byStatus=s=>workers.filter(w=>w.status===s).length;const el=id=>$(id);
    if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
    if(el('turniStatPlan'))el('turniStatPlan').textContent=byStatus('Pianificato');
    if(el('turniStatSolo'))el('turniStatSolo').textContent=workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length;
    const list=el('turniList');
    if(list){list.innerHTML=workers.map(w=>{const c=window.turniStatusClass?window.turniStatusClass(w.status):'pianificato';const h=statsForWorker(w.id);const note=(w.note||w.absenceReason||'').trim();return '<div class="turniCard '+c+'"><div class="turniWorkerTop"><div><div class="turniName">'+w.name+'</div><div class="turniRole">'+w.role+' · '+w.location+'</div></div><span class="turniBadge '+c+'">'+w.status+'</span></div><div class="turniInfoGrid"><div class="turniInfo"><span>Sede</span><b>'+w.location+'</b></div><div class="turniInfo"><span>Turno</span><b>'+(w.shiftStart||'')+' - '+(w.shiftEnd||'')+'</b></div><div class="turniInfo"><span>Da solo</span><b>'+w.singleShift+'</b></div><div class="turniInfo"><span>Ore previste</span><b>'+hoursFmt(plannedHours(w))+'</b></div></div><div class="turniHoursMini"><div><b>'+hoursFmt(h.day)+'</b><span>oggi</span></div><div><b>'+hoursFmt(h.week)+'</b><span>sett.</span></div><div><b>'+hoursFmt(h.month)+'</b><span>mese</span></div></div><div class="turniNoteBox">'+(note?('📝 '+note):'Nessuna nota assenza / permesso')+'</div><div class="turniActions"><button class="turniBtn" onclick="setTurniStatus('+w.id+',\'In turno\')">Inizia</button><button class="turniBtn blue" onclick="finishTurni('+w.id+')">Fine</button><button class="turniBtn alt" onclick="setTurniStatus('+w.id+',\'Pianificato\')">Pianifica</button><button class="turniBtn ghost" onclick="setTurniStatus('+w.id+',\'Riposo\')">Riposo</button><button class="turniBtn sick" onclick="setTurniStatus('+w.id+',\'Malattia\')">Malattia</button><button class="turniBtn leave" onclick="setTurniStatus('+w.id+',\'Permesso\')">Permesso</button><button class="turniBtn free" onclick="setTurniStatus('+w.id+',\'Libero\')">Libero</button><button class="turniBtn purple" onclick="openTurniEdit('+w.id+')">Modifica</button></div></div>'}).join('')}
    const jr=el('turniJournal');
    if(jr){jr.innerHTML=(journal.slice(0,16).map(m=>'<div class="turniJournalLine"><span>'+m.time+'</span><b>'+m.workerName+'</b><span>'+m.action+(m.note?(' · '+m.note):'')+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')}
  };
  window.openTurniEdit=function(id){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return;
    $('turniEditId').value=w.id;$('turniEditName').value=w.name||'';$('turniEditLocation').value=w.location||'';$('turniEditRole').value=w.role||'';$('turniEditStatus').value=w.status||'Pianificato';$('turniEditStart').value=w.shiftStart||parseSchedule(w.schedule)[0];$('turniEditEnd').value=w.shiftEnd||parseSchedule(w.schedule)[1];$('turniEditSingle').value=w.singleShift||'';$('turniEditFreq').value=w.worksAloneDay||'';$('turniEditNote').value=w.note||w.absenceReason||'';
    $('turniEditOverlay').classList.add('show');
  };
  window.closeTurniEdit=function(){hideTurniKeyboard();$('turniEditOverlay').classList.remove('show')};
  window.saveTurniEdit=function(){
    const id=$('turniEditId').value;const w=window.turniLoadWorkers();const idx=w.findIndex(x=>String(x.id)===String(id));if(idx<0)return;
    const oldStatus=w[idx].status;const newStatus=$('turniEditStatus').value;
    if(oldStatus==='In turno'&&newStatus!=='In turno')closeOpenSession(w[idx],newStatus);
    if(oldStatus!=='In turno'&&newStatus==='In turno'&&!w[idx].startedAt)w[idx].startedAt=new Date().toISOString();
    w[idx].name=$('turniEditName').value.trim()||w[idx].name;w[idx].location=$('turniEditLocation').value.trim()||w[idx].location;w[idx].role=$('turniEditRole').value.trim()||w[idx].role;w[idx].status=newStatus;w[idx].shiftStart=$('turniEditStart').value||'10:00';w[idx].shiftEnd=$('turniEditEnd').value||'20:00';w[idx].schedule=w[idx].shiftStart+' - '+w[idx].shiftEnd;w[idx].singleShift=$('turniEditSingle').value.trim()||'-';w[idx].worksAloneDay=$('turniEditFreq').value.trim()||'-';w[idx].note=$('turniEditNote').value.trim();w[idx].absenceReason=w[idx].note;
    window.turniSaveWorkers(w);log(w[idx],'MODIFICA TURNO',{note:w[idx].note});window.closeTurniEdit();window.renderTurniBericht();
  };
  window.buildTurniReportText=function(){
    const workers=window.turniLoadWorkers();const journal=(window.turniLoadJournal?window.turniLoadJournal():[]).filter(j=>j.date===today());const sessions=loadSessions().filter(s=>s.date===today());let out='MARINA POS - TURNI OPERAI PRO\n';out+='Data: '+today()+'   Ora: '+(window.turniNowTime?window.turniNowTime():'')+'\n';out+='--------------------------------\n\n';out+='RIEPILOGO\n';out+='Operai totali: '+workers.length+'\n';out+='In turno: '+workers.filter(w=>w.status==='In turno').length+'\n';out+='Pianificati: '+workers.filter(w=>w.status==='Pianificato').length+'\n';out+='Malattia: '+workers.filter(w=>w.status==='Malattia').length+'\n';out+='Permesso: '+workers.filter(w=>w.status==='Permesso').length+'\n';out+='Libero: '+workers.filter(w=>w.status==='Libero').length+'\n';out+='Ore lavorate oggi: '+hoursFmt(sessions.reduce((a,s)=>a+Number(s.hours||0),0))+'\n\n';out+='DETTAGLIO OPERAI\n';workers.forEach(w=>{const h=statsForWorker(w.id);out+='- '+w.name+' | '+w.location+' | '+(w.shiftStart||'')+'-'+(w.shiftEnd||'')+' | '+w.status+' | oggi '+hoursFmt(h.day)+'h | settimana '+hoursFmt(h.week)+'h | mese '+hoursFmt(h.month)+'h'; if(w.note)out+=' | nota: '+w.note; out+='\n';});out+='\nMOVIMENTI OGGI\n';if(!journal.length)out+='Nessun movimento registrato.\n';journal.slice().reverse().forEach(j=>{out+=j.time+'  '+j.workerName+'  '+j.action+(j.note?('  '+j.note):'')+'\n';});out+='\nSTORICO ORE OGGI\n';if(!sessions.length)out+='Nessuna ora chiusa oggi.\n';sessions.slice().reverse().forEach(s=>{out+=s.workerName+'  '+hoursFmt(s.hours)+'h  '+s.reason+'\n';});out+='\n--------------------------------\nBericht Turni Operai PRO\n';return out;
  };
  window.exportTurniCSV=function(){
    const workers=window.turniLoadWorkers();const rows=[['id','nome','sede','ruolo','inizio','fine','ore_previste','stato','note','ore_oggi','ore_settimana','ore_mese']];workers.forEach(w=>{const h=statsForWorker(w.id);rows.push([w.id,w.name,w.location,w.role,w.shiftStart,w.shiftEnd,hoursFmt(plannedHours(w)),w.status,w.note||'',hoursFmt(h.day),hoursFmt(h.week),hoursFmt(h.month)]);});const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');if(window.downloadTextFile)downloadTextFile('turni_operai_pro_'+today()+'.csv',csv,'text/csv');
  };
  function kbRows(){return [['1','2','3','4','5','6','7','8','9','0'],['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L','-']];}
  function initKb(){const r=kbRows();['turniKbRow1','turniKbRow2','turniKbRow3'].forEach((id,i)=>{const el=$(id);if(el)el.innerHTML=r[i].map(k=>'<button class="turniKbKey" onclick="turniKbInsert(\''+k+'\')">'+k+'</button>').join('')});document.addEventListener('focusin',e=>{if(e.target&&e.target.matches('[data-turni-kb]')){activeKbEl=e.target;showTurniKeyboard();}})}
  window.showTurniKeyboard=function(){const k=$('turniKeyboard');if(k)k.classList.add('show')};
  window.hideTurniKeyboard=function(){const k=$('turniKeyboard');if(k)k.classList.remove('show')};
  window.turniKbInsert=function(ch){if(!activeKbEl)return;const s=activeKbEl.selectionStart??activeKbEl.value.length;const e=activeKbEl.selectionEnd??s;activeKbEl.value=activeKbEl.value.slice(0,s)+ch+activeKbEl.value.slice(e);activeKbEl.focus();activeKbEl.selectionStart=activeKbEl.selectionEnd=s+ch.length};
  window.turniKbBackspace=function(){if(!activeKbEl)return;const s=activeKbEl.selectionStart??activeKbEl.value.length;const e=activeKbEl.selectionEnd??s;if(s!==e){activeKbEl.value=activeKbEl.value.slice(0,s)+activeKbEl.value.slice(e);activeKbEl.selectionStart=activeKbEl.selectionEnd=s}else if(s>0){activeKbEl.value=activeKbEl.value.slice(0,s-1)+activeKbEl.value.slice(s);activeKbEl.selectionStart=activeKbEl.selectionEnd=s-1}activeKbEl.focus()};
  window.turniKbClear=function(){if(activeKbEl){activeKbEl.value='';activeKbEl.focus()}};
  initKb();
})();


(function(){
  if(window.__TURNI_V20_2_HOURS_BALANCE__) return;
  window.__TURNI_V20_2_HOURS_BALANCE__ = true;
  const SESS_KEY='marina_worker_shift_sessions_v1';
  const WORKERS_KEY='marina_workers_v1';
  const $=id=>document.getElementById(id);
  const pad=n=>String(n).padStart(2,'0');
  function today(){return new Date().toISOString().slice(0,10)}
  function monthKey(d){return String(d||today()).slice(0,7)}
  function weekKey(d){const x=new Date(d+'T12:00:00');const jan=new Date(x.getFullYear(),0,1);return x.getFullYear()+'-W'+pad(Math.ceil((((x-jan)/86400000)+jan.getDay()+1)/7));}
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function loadSessions(){return safeJSON(localStorage.getItem(SESS_KEY)||'[]',[])}
  function saveSessions(a){localStorage.setItem(SESS_KEY,JSON.stringify((a||[]).slice(-5000)))}
  function hfmt(n){n=Number(n||0);return (Math.round(n*100)/100).toFixed(2).replace('.',',')}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  const oldLoad=window.turniLoadWorkers;
  const oldSave=window.turniSaveWorkers;
  function normalizeWorker(w){
    const schedule=String(w.schedule||'10:00 - 20:00');
    const parts=schedule.split('-').map(x=>x.trim());
    if(!w.shiftStart) w.shiftStart=parts[0]||'10:00';
    if(!w.shiftEnd) w.shiftEnd=parts[1]||'20:00';
    if(w.contractHoursMonthly==null) w.contractHoursMonthly=160;
    if(w.pauseMinutes==null) w.pauseMinutes=0;
    return w;
  }
  window.turniLoadWorkers=function(){
    let arr=[];
    try{ arr=oldLoad?oldLoad():safeJSON(localStorage.getItem(WORKERS_KEY)||'[]',[]); }catch(e){ arr=[]; }
    if(!Array.isArray(arr)) arr=[];
    arr=arr.map(normalizeWorker);
    try{ localStorage.setItem(WORKERS_KEY,JSON.stringify(arr)); }catch(e){}
    return arr;
  };
  window.turniSaveWorkers=function(arr){
    arr=(Array.isArray(arr)?arr:[]).map(normalizeWorker);
    if(oldSave) oldSave(arr); else localStorage.setItem(WORKERS_KEY,JSON.stringify(arr));
  };
  function stats(id){
    const ss=loadSessions().filter(s=>String(s.workerId)===String(id));
    const t=today(), wk=weekKey(t), mo=monthKey(t);
    let day=0, week=0, month=0;
    ss.forEach(s=>{const h=Number(s.hours||0); if(s.date===t)day+=h; if(weekKey(s.date)===wk)week+=h; if(monthKey(s.date)===mo)month+=h;});
    return {day,week,month,items:ss.filter(s=>monthKey(s.date)===mo).slice(-6).reverse()};
  }
  function plannedHours(w){
    function mins(t){const m=String(t||'00:00').match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):0}
    let v=(mins(w.shiftEnd)-mins(w.shiftStart)-Number(w.pauseMinutes||0))/60;
    if(v<0) v+=24;
    return Math.max(0,v);
  }
  function balanceClass(v){ if(v>=0) return 'ok'; if(v>=-8) return 'warn'; return 'bad'; }
  function balanceLabel(v){ if(v>0.01) return '+'+hfmt(v)+'h straordinario'; if(v<-0.01) return hfmt(Math.abs(v))+'h da recuperare'; return 'in pari'; }
  function globalSummary(workers){
    const lines=workers.map(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;return {w,st,contract,bal};});
    const alerts=lines.sort((a,b)=>Math.abs(b.bal)-Math.abs(a.bal)).slice(0,5);
    const totalMonth=lines.reduce((a,x)=>a+x.st.month,0);
    const totalContract=lines.reduce((a,x)=>a+x.contract,0);
    return '<div class="turniMonthlySummary"><div class="turniMonthlySummaryTitle">Controllo ore mese '+esc(monthKey(today()))+'</div>'+
      '<div class="turniBalanceWrap"><div class="turniBalanceBox"><b>'+hfmt(totalMonth)+'h</b><span>lavorate</span></div><div class="turniBalanceBox"><b>'+hfmt(totalContract)+'h</b><span>contratto</span></div><div class="turniBalanceBox '+balanceClass(totalMonth-totalContract)+'"><b>'+balanceLabel(totalMonth-totalContract)+'</b><span>saldo totale</span></div></div>'+
      (alerts.length?alerts.map(x=>'<div class="turniAlertLine '+(x.bal>0?'plus':x.bal<0?'minus':'neutral')+'"><span>'+esc(x.w.name)+' · '+hfmt(x.st.month)+'h / '+hfmt(x.contract)+'h</span><b>'+balanceLabel(x.bal)+'</b></div>').join(''):'<div class="turniAlertLine neutral"><span>Nessun operaio configurato</span><b>-</b></div>')+'</div>';
  }
  function log(worker, action, extra){
    try{
      if(typeof window.turniLog==='function') window.turniLog(worker,action,extra||{});
      else { const key='marina_workers_journal_v1'; const a=safeJSON(localStorage.getItem(key)||'[]',[]); a.unshift({workerId:worker.id,workerName:worker.name,action,date:today(),time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),...(extra||{})}); localStorage.setItem(key,JSON.stringify(a.slice(0,1000))); }
    }catch(e){}
  }
  function addManualHours(id, hours, reason){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w) return;
    const list=loadSessions();
    list.push({id:'MAN-'+Date.now(),workerId:w.id,workerName:w.name,date:today(),start:null,end:null,hours:Number(hours||0),reason:reason||'Rettifica manuale',manual:true,createdAt:new Date().toISOString()});
    saveSessions(list);
    log(w,'RETTIFICA ORE',{note:(reason||'')+' '+hfmt(hours)+'h'});
    window.renderTurniBericht();
  }
  window.turniAddManualHours=function(id){
    const h=prompt('Ore da aggiungere o togliere. Esempio: 2 oppure -1.5');
    if(h===null) return;
    const val=Number(String(h).replace(',','.'));
    if(!isFinite(val) || val===0){alert('Valore ore non valido.');return;}
    const reason=prompt('Motivo / nota', val>0?'Ore extra':'Recupero / correzione')||'Rettifica manuale';
    addManualHours(id,val,reason);
  };
  window.turniOpenHistory=function(id){
    const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return;
    const st=stats(id); const contract=Number(w.contractHoursMonthly||160); const bal=st.month-contract;
    const rows=st.items.length?st.items.map(s=>`${s.date}  ${hfmt(s.hours)}h  ${s.reason||''}`).join('\n'):'Nessuno storico questo mese.';
    alert(`${w.name}\nMese: ${monthKey(today())}\nContratto: ${hfmt(contract)}h\nLavorate: ${hfmt(st.month)}h\nSaldo: ${balanceLabel(bal)}\n\nSTORICO:\n${rows}`);
  };
  const oldOpen=window.openTurniEdit;
  window.openTurniEdit=function(id){
    if(oldOpen) oldOpen(id);
    setTimeout(()=>{const w=window.turniLoadWorkers().find(x=>String(x.id)===String(id)); if(!w)return; if($('turniEditContract'))$('turniEditContract').value=w.contractHoursMonthly||160; if($('turniEditPause'))$('turniEditPause').value=w.pauseMinutes||0;},30);
  };
  const oldSaveEdit=window.saveTurniEdit;
  window.saveTurniEdit=function(){
    const id=$('turniEditId')?$('turniEditId').value:null;
    if(oldSaveEdit) oldSaveEdit();
    if(id){ const arr=window.turniLoadWorkers(); const idx=arr.findIndex(x=>String(x.id)===String(id)); if(idx>=0){ if($('turniEditContract'))arr[idx].contractHoursMonthly=Number($('turniEditContract').value||160); if($('turniEditPause'))arr[idx].pauseMinutes=Number($('turniEditPause').value||0); window.turniSaveWorkers(arr); } }
    setTimeout(()=>window.renderTurniBericht(),60);
  };
  window.renderTurniBericht=function(){
    const workers=window.turniLoadWorkers();const journal=window.turniLoadJournal?window.turniLoadJournal():[];const el=id=>$(id);const byStatus=s=>workers.filter(w=>w.status===s).length;
    if(el('turniStatTot'))el('turniStatTot').textContent=workers.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=byStatus('In turno');
    if(el('turniStatPlan'))el('turniStatPlan').textContent=byStatus('Pianificato');
    if(el('turniStatSolo'))el('turniStatSolo').textContent=workers.filter(w=>w.worksAloneDay&&w.worksAloneDay!=='-').length;
    const list=el('turniList');
    if(list){
      list.innerHTML=globalSummary(workers)+workers.map(w=>{const c=window.turniStatusClass?window.turniStatusClass(w.status):'pianificato';const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;const note=(w.note||w.absenceReason||'').trim();const history=st.items.length?'<div class="turniHistoryBox">'+st.items.map(s=>'<div class="turniHistoryLine"><span>'+esc(s.date)+' · '+esc(s.reason||'turno')+'</span><b>'+hfmt(s.hours)+'h</b></div>').join('')+'</div>':'';
        return '<div class="turniCard '+c+'"><div class="turniWorkerTop"><div><div class="turniName">'+esc(w.name)+'</div><div class="turniRole">'+esc(w.role)+' · '+esc(w.location)+'</div></div><span class="turniBadge '+c+'">'+esc(w.status)+'</span></div><div class="turniInfoGrid"><div class="turniInfo"><span>Sede</span><b>'+esc(w.location)+'</b></div><div class="turniInfo"><span>Turno</span><b>'+esc(w.shiftStart||'')+' - '+esc(w.shiftEnd||'')+'</b></div><div class="turniInfo"><span>Pausa</span><b>'+esc(w.pauseMinutes||0)+' min</b></div><div class="turniInfo"><span>Contratto mese</span><b>'+hfmt(contract)+'h</b></div></div><div class="turniHoursMini"><div><b>'+hfmt(st.day)+'</b><span>oggi</span></div><div><b>'+hfmt(st.week)+'</b><span>sett.</span></div><div><b>'+hfmt(st.month)+'</b><span>mese</span></div></div><div class="turniBalanceWrap"><div class="turniBalanceBox"><b>'+hfmt(plannedHours(w))+'h</b><span>prev. giorno</span></div><div class="turniBalanceBox"><b>'+hfmt(contract)+'h</b><span>contratto mese</span></div><div class="turniBalanceBox '+balanceClass(bal)+'"><b>'+balanceLabel(bal)+'</b><span>saldo</span></div></div><div class="turniNoteBox">'+(note?('📝 '+esc(note)):'Nessuna nota assenza / permesso')+'</div>'+history+'<div class="turniActions"><button class="turniBtn" onclick="setTurniStatus('+w.id+',\'In turno\')">Inizia</button><button class="turniBtn blue" onclick="finishTurni('+w.id+')">Fine</button><button class="turniBtn alt" onclick="setTurniStatus('+w.id+',\'Pianificato\')">Pianifica</button><button class="turniBtn ghost" onclick="setTurniStatus('+w.id+',\'Riposo\')">Riposo</button><button class="turniBtn sick" onclick="setTurniStatus('+w.id+',\'Malattia\')">Malattia</button><button class="turniBtn leave" onclick="setTurniStatus('+w.id+',\'Permesso\')">Permesso</button><button class="turniBtn free" onclick="setTurniStatus('+w.id+',\'Libero\')">Libero</button><button class="turniBtn purple" onclick="openTurniEdit('+w.id+')">Modifica</button><button class="turniBtn alt" onclick="turniAddManualHours('+w.id+')">Ore +/-</button><button class="turniBtn ghost" onclick="turniOpenHistory('+w.id+')">Storico</button></div></div>'}).join('');
    }
    const jr=el('turniJournal'); if(jr){jr.innerHTML=(journal.slice(0,16).map(m=>'<div class="turniJournalLine"><span>'+esc(m.time)+'</span><b>'+esc(m.workerName)+'</b><span>'+esc(m.action)+(m.note?(' · '+esc(m.note)):'')+'</span></div>').join('')||'<div class="glass-empty">Nessun movimento turno.</div>')}
  };
  window.buildTurniReportText=function(){
    const workers=window.turniLoadWorkers(); const sessions=loadSessions().filter(s=>monthKey(s.date)===monthKey(today())); const journal=(window.turniLoadJournal?window.turniLoadJournal():[]).filter(j=>j.date===today());
    let out='MARINA POS - TURNI OPERAI ORE MENSILI\n'; out+='Data: '+today()+'   Ora: '+(window.turniNowTime?window.turniNowTime():new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}))+'\n'; out+='Mese: '+monthKey(today())+'\n--------------------------------\n\n';
    let totalMonth=0,totalContract=0; workers.forEach(w=>{const st=stats(w.id); totalMonth+=st.month; totalContract+=Number(w.contractHoursMonthly||160);});
    out+='RIEPILOGO MENSILE\n'; out+='Ore lavorate mese: '+hfmt(totalMonth)+'h\n'; out+='Ore contratto mese: '+hfmt(totalContract)+'h\n'; out+='Saldo totale: '+balanceLabel(totalMonth-totalContract)+'\n\n';
    out+='DETTAGLIO OPERAI\n'; workers.forEach(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);const bal=st.month-contract;out+='- '+w.name+' | '+w.location+' | contratto '+hfmt(contract)+'h | mese '+hfmt(st.month)+'h | '+balanceLabel(bal)+' | stato '+w.status; if(w.note) out+=' | nota: '+w.note; out+='\n';});
    out+='\nSTORICO ORE MESE\n'; if(!sessions.length) out+='Nessuna ora registrata nel mese.\n'; sessions.slice().reverse().forEach(s=>{out+=s.date+'  '+s.workerName+'  '+hfmt(s.hours)+'h  '+(s.reason||'')+'\n';});
    out+='\nMOVIMENTI OGGI\n'; if(!journal.length) out+='Nessun movimento oggi.\n'; journal.slice().reverse().forEach(j=>{out+=j.time+'  '+j.workerName+'  '+j.action+(j.note?('  '+j.note):'')+'\n';});
    return out+'\n--------------------------------\nBericht Turni Ore Mensili\n';
  };
  window.exportTurniCSV=function(){
    const workers=window.turniLoadWorkers(); const rows=[['id','nome','sede','ruolo','inizio','fine','pausa_min','contratto_mese','stato','note','ore_oggi','ore_settimana','ore_mese','saldo_mese']];
    workers.forEach(w=>{const st=stats(w.id);const contract=Number(w.contractHoursMonthly||160);rows.push([w.id,w.name,w.location,w.role,w.shiftStart,w.shiftEnd,w.pauseMinutes||0,hfmt(contract),w.status,w.note||'',hfmt(st.day),hfmt(st.week),hfmt(st.month),hfmt(st.month-contract)]);});
    const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n'); if(window.downloadTextFile)downloadTextFile('turni_ore_mensili_'+monthKey(today())+'.csv',csv,'text/csv');
  };
  setTimeout(()=>{try{window.turniSaveWorkers(window.turniLoadWorkers());}catch(e){}},100);
})();


(function(){
  function cleanQty(){
    var el=document.getElementById('qtyBuffer');
    if(!el) return;
    var t=String(el.textContent||'');
    if(t.indexOf('[object')!==-1 || t.indexOf('HTMLDivElement')!==-1) el.textContent='1';
  }
  function forceBootMenu(){
    try{ if(typeof renderCats==='function') renderCats(); }catch(e){}
    try{ if(typeof renderGrid==='function') renderGrid(); }catch(e){}
    try{ if(typeof renderComanda==='function') renderComanda(); }catch(e){}
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(forceBootMenu, 50);
    setTimeout(forceBootMenu, 400);
    setTimeout(cleanQty, 80);
    setInterval(cleanQty, 300);
  });
})();


(function(){
  const CAL_KEY='marina_turni_monthly_calendar_v207';
  const MONTH_KEY='marina_turni_planner_month_v207';
  let currentMonth=localStorage.getItem(MONTH_KEY)||new Date().toISOString().slice(0,7);
  const $=id=>document.getElementById(id);
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function esc(s){return String(s==null?'':s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
  function pad(n){return String(n).padStart(2,'0')}
  function todayISO(){return new Date().toISOString().slice(0,10)}
  function loadCal(){const a=safeJSON(localStorage.getItem(CAL_KEY)||'[]',[]);return Array.isArray(a)?a:[]}
  function saveCal(a){localStorage.setItem(CAL_KEY,JSON.stringify(a||[]));}
  function workers(){return typeof window.turniLoadWorkers==='function'?window.turniLoadWorkers():[]}
  function log(worker,action,note){try{if(typeof window.turniLog==='function')window.turniLog(worker||{name:'Calendario',id:0},action,{note:note||''});else{const k='marina_workers_journal_v1';const a=safeJSON(localStorage.getItem(k)||'[]',[]);a.unshift({time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),date:todayISO(),workerName:(worker&&worker.name)||'Calendario',action,note:note||''});localStorage.setItem(k,JSON.stringify(a.slice(0,500)));}}catch(e){}}
  function monthName(ym){const [y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'}).toUpperCase()}
  function setMonth(delta){const [y,m]=currentMonth.split('-').map(Number);const d=new Date(y,m-1+delta,1);currentMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);localStorage.setItem(MONTH_KEY,currentMonth);renderTurniBericht();}
  function min(t){const [h,m]=String(t||'00:00').split(':').map(Number);return (h||0)*60+(m||0)}
  function hours(s){if(!s||!s.start||!s.end)return 0;let d=min(s.end)-min(s.start);if(d<0)d+=1440;d=Math.max(0,d-Number(s.pause||0));return Math.round(d/60*100)/100}
  function hfmt(n){return (Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function daysOfMonth(ym){const [y,m]=ym.split('-').map(Number);const first=new Date(y,m-1,1);const start=new Date(first);const monday=(first.getDay()+6)%7;start.setDate(first.getDate()-monday);let arr=[];for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);arr.push(d)}return arr}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function seedIfEmpty(){let cal=loadCal();if(cal.length)return;const ws=workers();if(!ws.length)return;const base=daysOfMonth(currentMonth).filter(d=>iso(d).startsWith(currentMonth)).slice(0,14);let out=[];base.forEach((d,i)=>{const w=ws[i%ws.length]; if(d.getDay()!==0) out.push({id:'S'+Date.now()+i,date:iso(d),workerId:w.id,workerName:w.name,location:w.location||'Marina',role:w.role||'Operaio',start:i%2?'14:00':'10:00',end:i%2?'20:00':'14:00',pause:0,status:'work',note:''});});saveCal(out)}
  function shiftClass(s){if(!s.workerId||s.status==='open')return 'open'; if(s.status==='free')return 'free'; if(s.status==='rest')return 'rest'; if(s.status==='sick')return 'sick'; if(s.status==='leave')return 'leave'; return 'work'}
  function statusLabel(s){return ({work:'Turno',open:'Da coprire',free:'Libero',rest:'Riposo',sick:'Malattia',leave:'Permesso'}[s.status]||'Turno')}
  function addShift(date, existingId){
    const ws=workers(); const current=existingId?loadCal().find(x=>x.id===existingId):null;
    const list='0) TURNO DA COPRIRE\n'+ws.map((w,i)=>(i+1)+') '+w.name+' - '+(w.location||'')).join('\n');
    const n=prompt('Seleziona operaio per '+date+'\n'+list, current&&current.workerId?String(ws.findIndex(w=>String(w.id)===String(current.workerId))+1):'1'); if(n===null)return;
    const idx=Number(n)-1; const w=Number(n)===0?null:ws[idx]; if(Number(n)!==0&&!w){alert('Operaio non valido');return;}
    const type=prompt('Tipo: turno / libero / riposo / malattia / permesso / coprire', current?statusLabel(current).toLowerCase():(w?'turno':'coprire')); if(type===null)return;
    let status=String(type).toLowerCase().trim(); status=status.includes('cop')?'open':status.includes('lib')?'free':status.includes('rip')?'rest':status.includes('mal')?'sick':status.includes('perm')?'leave':'work';
    let start=current&&current.start||'10:00', end=current&&current.end||'18:00';
    if(status==='work'||status==='open'){start=prompt('Inizio turno',start)||start; end=prompt('Fine turno',end)||end;}
    const location=prompt('Sede / reparto', (current&&current.location)||(w&&w.location)||'Marina')||((w&&w.location)||'Marina');
    const note=prompt('Note', current&&current.note||'')||'';
    const cal=loadCal();
    const obj={id:existingId||('CAL-'+Date.now()),date,workerId:w?w.id:null,workerName:w?w.name:'DA COPRIRE',location,role:w?w.role:'Turno da coprire',start,end,pause:0,status,note};
    const pos=cal.findIndex(x=>x.id===obj.id); if(pos>=0)cal[pos]=obj; else cal.push(obj); saveCal(cal);
    log(w||{id:0,name:'Da coprire'}, existingId?'MODIFICA CALENDARIO':'NUOVO TURNO CALENDARIO', date+' '+start+'-'+end+' '+location);
    renderTurniBericht();
  }
  function delShift(id,ev){if(ev)ev.stopPropagation(); if(!confirm('Eliminare questo turno?'))return; const cal=loadCal();const s=cal.find(x=>x.id===id);saveCal(cal.filter(x=>x.id!==id));log({id:s&&s.workerId,name:s&&s.workerName||'Calendario'},'ELIMINA TURNO',s?(s.date+' '+s.start+'-'+s.end):'');renderTurniBericht();}
  function monthHoursByWorker(){const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const map={};cal.forEach(s=>{if(s.workerId&&s.status==='work')map[s.workerId]=(map[s.workerId]||0)+hours(s)});return map}
  function renderMonthGrid(){
    const cal=loadCal(); const arr=daysOfMonth(currentMonth); const names=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
    let html='<div class="turniPlannerToolbar"><div><div class="turniPlannerTitle">Calendario turni · '+esc(monthName(currentMonth))+'</div><div class="turniPlannerSub">Click su un giorno per aggiungere turno, libero, riposo, malattia, permesso o turno da coprire.</div><div class="turniLegend"><span>🟢 Turno</span><span>🔴 Da coprire</span><span>🔵 Libero</span><span>⚪ Riposo</span><span>🟡 Assenza</span></div></div><div class="turniPlannerActions"><button class="turniBtn ghost" onclick="turniPlannerMonth(-1)">← Mese</button><button class="turniBtn ghost" onclick="turniPlannerToday()">Oggi</button><button class="turniBtn ghost" onclick="turniPlannerMonth(1)">Mese →</button><button class="turniBtn" onclick="turniPlannerAddToday()">+ Turno oggi</button><button class="turniBtn danger" onclick="turniPlannerAddOpenToday()">+ Da coprire</button></div></div>';
    html+='<div class="turniMonthGrid">'+names.map(n=>'<div class="turniMonthHead">'+n+'</div>').join('');
    arr.forEach(d=>{const date=iso(d);const inMonth=date.startsWith(currentMonth);const dayShifts=cal.filter(s=>s.date===date).sort((a,b)=>(a.start||'').localeCompare(b.start||''));const total=dayShifts.reduce((a,s)=>a+(s.status==='work'?hours(s):0),0);html+='<div class="turniDayCell '+(!inMonth?'other ':'')+(date===todayISO()?'today':'')+'" onclick="turniPlannerAdd(\''+date+'\')"><div class="turniDayTop"><span class="turniDayNum">'+d.getDate()+'</span><span class="turniDayHours">'+(total?hfmt(total)+'h':'')+'</span></div>';
      dayShifts.slice(0,4).forEach(s=>{html+='<div class="turniShiftTag '+shiftClass(s)+'" onclick="event.stopPropagation();turniPlannerEdit(\''+s.id+'\')"><b>'+esc(s.workerName||'DA COPRIRE')+'</b><br>'+esc(s.start||'')+'-'+esc(s.end||'')+' · '+esc(s.location||'')+'<span class="del" onclick="turniPlannerDelete(\''+s.id+'\',event)">×</span></div>'});
      if(dayShifts.length>4)html+='<div class="turniMore">+'+(dayShifts.length-4)+' altri</div>'; html+='</div>';});
    html+='</div>'; return html;
  }
  function renderSide(){
    const ws=workers();const mh=monthHoursByWorker();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const open=cal.filter(s=>!s.workerId||s.status==='open');
    let total=0,contract=0; ws.forEach(w=>{total+=mh[w.id]||0;contract+=Number(w.contractHoursMonthly||160)});
    let html='<div class="turniPlannerSideBlock"><h4>Riepilogo mese</h4><div class="turniCoverageLine work"><span>Ore pianificate</span><b>'+hfmt(total)+'h</b></div><div class="turniCoverageLine"><span>Contratto totale</span><b>'+hfmt(contract)+'h</b></div><div class="turniCoverageLine '+(open.length?'open':'work')+'"><span>Turni scoperti</span><b>'+open.length+'</b></div></div>';
    html+='<div class="turniPlannerSideBlock"><h4>Ore per operaio</h4>'+ws.map(w=>{const h=mh[w.id]||0;const c=Number(w.contractHoursMonthly||160);const cls=h<c?'bad':h>c?'warn':'ok';return '<div class="turniWorkerHoursLine"><span>'+esc(w.name)+'<br><small>'+esc(w.location||'')+'</small></span><b class="'+cls+'">'+hfmt(h)+' / '+hfmt(c)+'h</b></div>'}).join('')+'</div>';
    html+='<div class="turniPlannerSideBlock"><h4>Da coprire</h4>'+(open.length?open.slice(0,12).map(s=>'<div class="turniCoverageLine open"><span>'+esc(s.date)+' '+esc(s.start)+'-'+esc(s.end)+'<br><small>'+esc(s.location||'')+'</small></span><b>scoperto</b></div>').join(''):'<div class="turniCoverageLine work"><span>Tutti i turni risultano coperti</span><b>OK</b></div>')+'</div>';
    html+='<div class="turniPlannerSideBlock"><h4>Azioni</h4><button class="turniBtn" style="width:100%;margin-bottom:8px" onclick="openTurniDailyReport()">Stampa planning</button><button class="turniBtn alt" style="width:100%;margin-bottom:8px" onclick="exportTurniCSV()">Esporta CSV calendario</button><button class="turniBtn ghost" style="width:100%" onclick="resetTurniLIVE()">Reset live</button></div>';
    return html;
  }
  window.turniPlannerMonth=setMonth;
  window.turniPlannerToday=function(){currentMonth=new Date().toISOString().slice(0,7);localStorage.setItem(MONTH_KEY,currentMonth);renderTurniBericht();}
  window.turniPlannerAdd=addShift;
  window.turniPlannerEdit=function(id){const s=loadCal().find(x=>x.id===id);if(s)addShift(s.date,id)};
  window.turniPlannerDelete=delShift;
  window.turniPlannerAddToday=function(){addShift(todayISO())};
  window.turniPlannerAddOpenToday=function(){const cal=loadCal();cal.push({id:'OPEN-'+Date.now(),date:todayISO(),workerId:null,workerName:'DA COPRIRE',location:'Marina',role:'Turno da coprire',start:'10:00',end:'18:00',pause:0,status:'open',note:''});saveCal(cal);log({id:0,name:'Da coprire'},'TURNO DA COPRIRE',todayISO());renderTurniBericht();};
  const oldReset=window.resetTurniLIVE;
  window.resetTurniLIVE=function(){if(oldReset)oldReset();localStorage.removeItem(CAL_KEY);seedIfEmpty();renderTurniBericht();}
  window.renderTurniBericht=function(){
    seedIfEmpty();
    const ws=workers();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth));const open=cal.filter(s=>!s.workerId||s.status==='open');const el=id=>$(id);
    const box=document.querySelector('.turniBox');if(box)box.classList.add('turniPlannerBox');
    const main=document.querySelector('.turniMain');if(main)main.classList.add('turniPlannerMain');
    if(el('turniStatTot'))el('turniStatTot').textContent=ws.length;
    if(el('turniStatIn'))el('turniStatIn').textContent=cal.filter(s=>s.status==='work').length;
    if(el('turniStatPlan'))el('turniStatPlan').textContent=cal.length;
    if(el('turniStatSolo'))el('turniStatSolo').textContent=open.length;
    const list=el('turniList'); if(list){list.className='turniList turniPlannerList';list.innerHTML=renderMonthGrid();}
    const side=document.querySelector('.turniSide'); if(side){side.innerHTML=renderSide();}
    const sub=document.querySelector('.turniSub'); if(sub)sub.textContent='Calendario mensile turni · inserimento manuale settimanale · liberi, riposi, assenze e copertura';
  };
  window.buildTurniReportText=function(){const ws=workers();const cal=loadCal().filter(s=>String(s.date).startsWith(currentMonth)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));const mh=monthHoursByWorker();let out='MARINA POS - CALENDARIO TURNI MENSILE\nMese: '+monthName(currentMonth)+'\n--------------------------------\n\nORE PER OPERAIO\n';ws.forEach(w=>{out+='- '+w.name+' | '+(w.location||'')+' | '+hfmt(mh[w.id]||0)+'h / '+hfmt(Number(w.contractHoursMonthly||160))+'h\n'});out+='\nDETTAGLIO TURNI\n';cal.forEach(s=>{out+=s.date+'  '+(s.start||'')+'-'+(s.end||'')+'  '+(s.workerName||'DA COPRIRE')+'  '+(s.location||'')+'  '+statusLabel(s)+'  '+hfmt(hours(s))+'h\n'});return out;}
  window.exportTurniCSV=function(){const cal=loadCal();const rows=[['data','nome','sede','ruolo','inizio','fine','ore','stato','note']];cal.forEach(s=>rows.push([s.date,s.workerName||'DA COPRIRE',s.location||'',s.role||'',s.start||'',s.end||'',String(hours(s)).replace('.',','),statusLabel(s),s.note||'']));const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');if(window.downloadTextFile)downloadTextFile('calendario_turni_mensile_'+currentMonth+'.csv',csv,'text/csv');}
})();


(function(){
  const CAL_KEY='marina_turni_monthly_calendar_v207';
  const MONTH_KEY='marina_turni_planner_month_v207';
  const ACCOUNT_KEY='marina_worker_accounts_v209';
  const MOV_KEY='marina_worker_account_movements_v209';
  let activeWorkerId=null;
  const $id=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const hfmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const nfmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const month=()=>localStorage.getItem(MONTH_KEY)||new Date().toISOString().slice(0,7);
  function safe(v,d){try{return JSON.parse(v||'')}catch(e){return d}}
  function workers(){return (window.turniLoadWorkers?window.turniLoadWorkers():[])||[]}
  function cal(){const v=safe(localStorage.getItem(CAL_KEY),[]);return Array.isArray(v)?v:[]}
  function accounts(){const v=safe(localStorage.getItem(ACCOUNT_KEY),{});return v&&typeof v==='object'?v:{}}
  function saveAccounts(v){localStorage.setItem(ACCOUNT_KEY,JSON.stringify(v||{}))}
  function moves(){const v=safe(localStorage.getItem(MOV_KEY),[]);return Array.isArray(v)?v:[]}
  function saveMoves(v){localStorage.setItem(MOV_KEY,JSON.stringify((v||[]).slice(0,1200)))}
  function ensureAccount(w){const a=accounts();if(!a[w.id]){a[w.id]={workerId:w.id,contractHoursMonthly:Number(w.contractHoursMonthly||160),hourlyRate:Number(w.hourlyRate||0),vacationMatured:0,vacationUsed:0,vacationAdvanceManual:0,baseHourBalance:0,notes:''};saveAccounts(a)}return accounts()[w.id]}
  function mins(t){const p=String(t||'00:00').split(':').map(Number);return (p[0]||0)*60+(p[1]||0)}
  function shiftHours(s){if(!s||s.status!=='work')return 0;let d=mins(s.end)-mins(s.start);if(d<0)d+=1440;return Math.max(0,d/60-Number(s.pause||0)/60)}
  function monthShifts(workerId){const m=month();return cal().filter(s=>String(s.date||'').startsWith(m)&&String(s.workerId)===String(workerId))}
  function profileStats(w){const acc=ensureAccount(w);const shifts=monthShifts(w.id);let planned=0, absence=0, perm=0, sick=0, rest=0, free=0;shifts.forEach(s=>{if(s.status==='work')planned+=shiftHours(s);if(s.status==='leave')perm++;if(s.status==='sick')sick++;if(s.status==='rest')rest++;if(s.status==='free')free++;if(['leave','sick','rest','free'].includes(s.status))absence++;});
    const mov=moves().filter(x=>String(x.workerId)===String(w.id)&&String(x.month||'')===month());
    const adjHours=mov.reduce((a,x)=>a+(x.kind==='hours'?Number(x.value||0):0),0)+Number(acc.baseHourBalance||0);
    const worked=planned+adjHours; const contract=Number(acc.contractHoursMonthly||w.contractHoursMonthly||160); const balance=worked-contract;
    const extra=Math.max(0,balance); const recover=Math.max(0,-balance);
    const vacMatured=Number(acc.vacationMatured||0)+mov.reduce((a,x)=>a+(x.kind==='vacation_matured'?Number(x.value||0):0),0);
    const vacUsed=Number(acc.vacationUsed||0)+mov.reduce((a,x)=>a+(x.kind==='vacation_used'?Number(x.value||0):0),0);
    const vacBalance=vacMatured-vacUsed; const vacAdvanced=Math.max(0,-vacBalance)+Number(acc.vacationAdvanceManual||0); const vacToDeduct=vacAdvanced;
    return {acc,shifts,mov,planned,adjHours,worked,contract,balance,extra,recover,absence,perm,sick,rest,free,vacMatured,vacUsed,vacBalance,vacAdvanced,vacToDeduct};}
  function addMove(workerId,kind,label,value,note){const w=workers().find(x=>String(x.id)===String(workerId));const arr=moves();arr.unshift({id:'MOV-'+Date.now(),workerId:w?w.id:workerId,workerName:w?w.name:'',month:month(),date:new Date().toISOString().slice(0,10),time:new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),kind,label,value:Number(value)||0,note:note||''});saveMoves(arr)}
  function row(label,val,cls,sub){return '<div class="turniProfileLine"><span>'+esc(label)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><b class="'+(cls||'')+'">'+val+'</b></div>'}
  function renderProfile(workerId){const w=workers().find(x=>String(x.id)===String(workerId));if(!w)return;activeWorkerId=w.id;const st=profileStats(w);$id('turniProfileTitle').textContent='Profilo operaio · '+w.name;$id('turniProfileSub').textContent=(w.role||'Operaio')+' · '+(w.location||'')+' · mese '+month();
    const balCls=st.balance>0?'good':(st.balance<0?'bad':'cyan');
    $id('turniProfileMain').innerHTML='<div class="turniProfileCards">'+
      '<div class="turniProfileCard cyan"><span>Ore pianificate</span><b>'+hfmt(st.planned)+'h</b></div>'+
      '<div class="turniProfileCard"><span>Contratto mese</span><b>'+hfmt(st.contract)+'h</b></div>'+
      '<div class="turniProfileCard '+balCls+'"><span>Saldo ore</span><b>'+(st.balance>=0?'+':'')+hfmt(st.balance)+'h</b></div>'+
      '<div class="turniProfileCard '+(st.vacBalance>=0?'good':'bad')+'"><span>Saldo ferie</span><b>'+(st.vacBalance>=0?'+':'')+nfmt(st.vacBalance)+'g</b></div>'+
      '</div>'+
      '<div class="turniProfilePanel"><h4>Banca ore</h4>'+row('Ore totali lavorate / pianificate',hfmt(st.worked)+'h','cyan','turni mese + rettifiche')+row('Ore in esubero',hfmt(st.extra)+'h',st.extra?'good':'','credito operaio')+row('Ore da recuperare',hfmt(st.recover)+'h',st.recover?'bad':'','debito ore rispetto al contratto')+row('Rettifiche manuali',hfmt(st.adjHours)+'h',st.adjHours>=0?'good':'bad','correzioni / extra / recuperi')+'</div>'+
      '<div class="turniProfilePanel"><h4>Ferie e assenze</h4>'+row('Ferie maturate',nfmt(st.vacMatured)+' g','good')+row('Ferie usate',nfmt(st.vacUsed)+' g','warn')+row('Ferie anticipate',nfmt(st.vacAdvanced)+' g',st.vacAdvanced?'bad':'')+row('Giorni ferie da scontare',nfmt(st.vacToDeduct)+' g',st.vacToDeduct?'bad':'')+row('Malattia / Permessi / Riposi',st.sick+' / '+st.perm+' / '+st.rest,'','conteggi dal calendario')+'</div>'+
      '<div class="turniProfilePanel"><h4>Turni mese</h4><table class="turniProfileTable"><thead><tr><th>Data</th><th>Turno</th><th>Sede</th><th>Ore/Stato</th></tr></thead><tbody>'+(st.shifts.length?st.shifts.map(s=>'<tr><td>'+esc(s.date)+'</td><td>'+esc((s.start||'')+'-'+(s.end||''))+'</td><td>'+esc(s.location||'')+'</td><td>'+((s.status==='work')?hfmt(shiftHours(s))+'h':esc(s.status))+'</td></tr>').join(''):'<tr><td colspan="4">Nessun turno pianificato nel mese</td></tr>')+'</tbody></table></div>';
    const hist=moves().filter(x=>String(x.workerId)===String(w.id)).slice(0,18);
    $id('turniProfileSide').innerHTML='<div class="turniProfilePanel"><h4>Azioni operaio</h4><div class="turniProfileBtns"><button class="turniBtn" onclick="turniAddHourMove(\''+w.id+'\')">Ore +/-</button><button class="turniBtn alt" onclick="turniAddVacationMove(\''+w.id+'\')">Ferie +/-</button><button class="turniBtn ghost" onclick="turniEditWorkerContract(\''+w.id+'\')">Contratto</button><button class="turniBtn danger" onclick="turniResetWorkerAccount(\''+w.id+'\')">Reset saldo</button></div></div>'+ 
      '<div class="turniProfilePanel"><h4>Dati base</h4>'+row('Nome',esc(w.name),'')+row('Sede',esc(w.location||''),'')+row('Ruolo',esc(w.role||''),'')+row('Paga oraria',st.acc.hourlyRate?('€ '+nfmt(st.acc.hourlyRate)):'-','')+'</div>'+ 
      '<div class="turniProfilePanel"><h4>Storico movimenti</h4>'+(hist.length?hist.map(m=>'<div class="turniProfileLine"><span>'+esc(m.date+' '+m.time)+'<small>'+esc(m.label+(m.note?' · '+m.note:''))+'</small></span><b class="'+(Number(m.value)>=0?'good':'bad')+'">'+(Number(m.value)>=0?'+':'')+nfmt(m.value)+(m.kind==='hours'?'h':'g')+'</b></div>').join(''):'<div class="glass-empty">Nessun movimento manuale</div>')+'</div>';
  }
  window.openTurniWorkerProfile=function(workerId){renderProfile(workerId);$id('turniProfileOverlay').classList.add('show')}
  window.closeTurniWorkerProfile=function(){$id('turniProfileOverlay').classList.remove('show')}
  window.turniAddHourMove=function(workerId){const v=prompt('Ore da aggiungere o sottrarre (es: 2 oppure -1.5)','1');if(v===null)return;const note=prompt('Motivo movimento ore','Ore extra / recupero / correzione')||'';addMove(workerId,'hours','Movimento ore',String(v).replace(',','.'),note);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniAddVacationMove=function(workerId){const type=prompt('Tipo ferie: maturate oppure usate','usate');if(type===null)return;const v=prompt('Giorni ferie (+/-)','1');if(v===null)return;const kind=String(type).toLowerCase().startsWith('mat')?'vacation_matured':'vacation_used';const note=prompt('Nota ferie','')||'';addMove(workerId,kind,kind==='vacation_matured'?'Ferie maturate':'Ferie usate',String(v).replace(',','.'),note);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniEditWorkerContract=function(workerId){const w=workers().find(x=>String(x.id)===String(workerId));if(!w)return;const acc=ensureAccount(w);const c=prompt('Ore contratto mese',String(acc.contractHoursMonthly||160));if(c===null)return;const rate=prompt('Paga oraria opzionale',String(acc.hourlyRate||''));const a=accounts();a[w.id]=Object.assign(acc,{contractHoursMonthly:Number(String(c).replace(',','.'))||160,hourlyRate:Number(String(rate).replace(',','.'))||0});saveAccounts(a);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.turniResetWorkerAccount=function(workerId){if(!confirm('Azzerare movimenti manuali di questo operaio?'))return;saveMoves(moves().filter(x=>String(x.workerId)!==String(workerId)));const a=accounts();delete a[workerId];saveAccounts(a);renderProfile(workerId);if(window.renderTurniBericht)window.renderTurniBericht()}
  window.printTurniWorkerProfile=function(){window.print()}
  function enhanceProfileButtons(){
    const ws=workers();
    const blocks=[...document.querySelectorAll('.turniPlannerSideBlock')];
    const oreBlock=blocks.find(b=>(b.querySelector('h4')||{}).textContent&&b.querySelector('h4').textContent.toLowerCase().includes('ore per operaio'));
    if(oreBlock){[...oreBlock.querySelectorAll('.turniWorkerHoursLine')].forEach((line,i)=>{const w=ws[i];if(!w||line.dataset.profileReady)return;line.dataset.profileReady='1';line.setAttribute('onclick','openTurniWorkerProfile(\''+w.id+'\')');const btn=document.createElement('button');btn.className='turniWorkerProfileBtn';btn.textContent='Scheda';btn.onclick=function(ev){ev.stopPropagation();openTurniWorkerProfile(w.id)};line.appendChild(btn);});}
    const actionBlock=blocks.find(b=>(b.querySelector('h4')||{}).textContent&&b.querySelector('h4').textContent.toLowerCase().includes('azioni'));
    if(actionBlock && !actionBlock.querySelector('#turniOpenProfilesBtn')){const b=document.createElement('button');b.id='turniOpenProfilesBtn';b.className='turniBtn ghost';b.style.width='100%';b.style.marginTop='8px';b.textContent='Pannello operai / banca ore';b.onclick=function(){const first=workers()[0]; if(first)openTurniWorkerProfile(first.id)};actionBlock.appendChild(b);}
  }
  const oldRender=window.renderTurniBericht;
  window.renderTurniBericht=function(){if(oldRender)oldRender.apply(this,arguments);setTimeout(enhanceProfileButtons,30)};
  setTimeout(enhanceProfileButtons,100);
})();


(function(){
  if(window.__safe4BerichtOperaiEditPatch)return; window.__safe4BerichtOperaiEditPatch=true;
  const WORKERS_KEY='marina_workers_v1';
  const CAL_KEYS=['marina_shift_calendar_v203','marina_turni_monthly_calendar_v207'];
  function safeJSON(v,d){try{return JSON.parse(v||'')}catch(e){return d}}
  function workers(){return (window.turniLoadWorkers?window.turniLoadWorkers():safeJSON(localStorage.getItem(WORKERS_KEY),[]))||[]}
  function saveWorkers(a){if(window.turniSaveWorkers)window.turniSaveWorkers(a);else localStorage.setItem(WORKERS_KEY,JSON.stringify(a||[]))}
  function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
  function nextWorkerId(a){return a.reduce((m,w)=>Math.max(m,Number(w.id)||0),0)+1}
  function syncWorkerToCalendars(w){
    CAL_KEYS.forEach(k=>{
      const arr=safeJSON(localStorage.getItem(k),[]); if(!Array.isArray(arr)||!arr.length)return;
      let changed=false; arr.forEach(s=>{if(String(s.workerId)===String(w.id)){s.workerName=w.name;s.location=s.location||w.location;s.role=w.role||s.role;changed=true;}});
      if(changed)localStorage.setItem(k,JSON.stringify(arr));
    });
  }
  function refresh(){try{if(window.renderTurniBericht)window.renderTurniBericht()}catch(e){}}
  window.turniAddWorkerFull=function(){
    const arr=workers();
    const name=prompt('Nome nuovo operaio','Nuovo operaio'); if(!name)return;
    const location=prompt('Sede / reparto','Marina'); if(location===null)return;
    const role=prompt('Ruolo','Operaio'); if(role===null)return;
    const start=prompt('Inizio turno standard','10:00'); if(start===null)return;
    const end=prompt('Fine turno standard','20:00'); if(end===null)return;
    const contract=prompt('Ore contratto mese','160'); if(contract===null)return;
    const id=nextWorkerId(arr);
    const w={id:id,name:name.trim()||('Operaio '+id),location:location||'Marina',role:role||'Operaio',schedule:(start||'10:00')+' - '+(end||'20:00'),shiftStart:start||'10:00',shiftEnd:end||'20:00',singleShift:'-',worksAloneDay:'-',status:'Pianificato',startedAt:null,pauseMinutes:0,contractHoursMonthly:Number(String(contract).replace(',','.'))||160,note:''};
    arr.push(w); saveWorkers(arr);
    try{if(window.turniLog)window.turniLog(w,'NUOVO OPERAIO')}catch(e){}
    refresh();
    setTimeout(()=>{try{if(window.openTurniEdit)window.openTurniEdit(id)}catch(e){}},80);
  };
  window.turniOpenWorkersManager=function(){
    const arr=workers();
    if(!arr.length){window.turniAddWorkerFull();return;}
    const msg=arr.map(w=>w.id+' = '+w.name+' ('+(w.location||'')+')').join('\n');
    const id=prompt('Scegli operaio da modificare:\n'+msg,arr[0].id); if(id===null)return;
    const w=arr.find(x=>String(x.id)===String(id)); if(!w)return alert('Operaio non trovato');
    if(window.openTurniEdit)window.openTurniEdit(w.id);
  };
  window.turniDeleteWorkerFull=function(id){
    const arr=workers(); const w=arr.find(x=>String(x.id)===String(id)); if(!w)return;
    if(!confirm('Eliminare operaio "'+w.name+'" dalla lista Bericht?\nI vecchi turni restano nello storico.'))return;
    saveWorkers(arr.filter(x=>String(x.id)!==String(id)));
    try{if(window.turniLog)window.turniLog(w,'ELIMINATO OPERAIO')}catch(e){}
    refresh();
  };
  const oldSave=window.saveTurniEdit;
  window.saveTurniEdit=function(){
    const id=document.getElementById('turniEditId')?document.getElementById('turniEditId').value:null;
    if(oldSave)oldSave.apply(this,arguments);
    if(id){const w=workers().find(x=>String(x.id)===String(id)); if(w)syncWorkerToCalendars(w);}
    refresh();
  };
  function enhance(){
    const blocks=[...document.querySelectorAll('.turniPlannerSideBlock')];
    const actionBlock=blocks.find(b=>((b.querySelector('h4')||{}).textContent||'').toLowerCase().includes('azioni'));
    if(actionBlock && !actionBlock.querySelector('#turniAddWorkerBtnSafe4')){
      const add=document.createElement('button'); add.id='turniAddWorkerBtnSafe4'; add.className='turniBtn'; add.style.width='100%'; add.style.marginTop='8px'; add.textContent='+ Aggiungi operaio'; add.onclick=window.turniAddWorkerFull; actionBlock.appendChild(add);
      const edit=document.createElement('button'); edit.id='turniEditWorkersBtnSafe4'; edit.className='turniBtn purple'; edit.style.width='100%'; edit.style.marginTop='8px'; edit.textContent='Modifica lista operai'; edit.onclick=window.turniOpenWorkersManager; actionBlock.appendChild(edit);
    }
    const ws=workers();
    const oreBlock=blocks.find(b=>((b.querySelector('h4')||{}).textContent||'').toLowerCase().includes('ore per operaio'));
    if(oreBlock){[...oreBlock.querySelectorAll('.turniWorkerHoursLine')].forEach((line,i)=>{
      const w=ws[i]; if(!w||line.dataset.safe4EditReady)return; line.dataset.safe4EditReady='1';
      const wrap=document.createElement('span'); wrap.style.display='inline-flex'; wrap.style.gap='5px'; wrap.style.marginLeft='6px';
      const e=document.createElement('button'); e.className='turniWorkerProfileBtn'; e.textContent='Modifica'; e.onclick=function(ev){ev.stopPropagation(); if(window.openTurniEdit)window.openTurniEdit(w.id)};
      const d=document.createElement('button'); d.className='turniWorkerProfileBtn'; d.textContent='Elimina'; d.style.borderColor='rgba(239,68,68,.55)'; d.style.color='#fecaca'; d.onclick=function(ev){ev.stopPropagation(); window.turniDeleteWorkerFull(w.id)};
      wrap.appendChild(e); wrap.appendChild(d); line.appendChild(wrap);
    });}
  }
  const oldRender=window.renderTurniBericht;
  window.renderTurniBericht=function(){if(oldRender)oldRender.apply(this,arguments);setTimeout(enhance,40)};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(enhance,150));
  setTimeout(enhance,300);
})();


(function(){
  if(window.__zlinaTouchKeyboardSafe4)return; window.__zlinaTouchKeyboardSafe4=true;
  var active=null;
  function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!==undefined)e.textContent=txt; return e;}
  function isEditable(t){ if(!t) return false; var tag=(t.tagName||'').toLowerCase(); var type=(t.getAttribute('type')||'text').toLowerCase(); if(t.readOnly||t.disabled) return false; if(tag==='textarea') return true; if(tag==='input' && ['text','search','number','tel','time','date','email','password'].indexOf(type)>=0) return true; return t.isContentEditable; }
  function fire(){ if(!active)return; active.dispatchEvent(new Event('input',{bubbles:true})); active.dispatchEvent(new Event('change',{bubbles:true})); }
  function insertText(txt){ if(!active)return; active.focus(); if(active.isContentEditable){document.execCommand('insertText',false,txt); return;} var v=String(active.value||''); var ss=active.selectionStart, se=active.selectionEnd; if(typeof ss!=='number'){active.value=v+txt;} else {active.value=v.slice(0,ss)+txt+v.slice(se); active.selectionStart=active.selectionEnd=ss+txt.length;} fire(); }
  function backspace(){ if(!active)return; active.focus(); if(active.isContentEditable){document.execCommand('delete',false,null); return;} var v=String(active.value||''); var ss=active.selectionStart, se=active.selectionEnd; if(typeof ss!=='number'){active.value=v.slice(0,-1);} else if(ss!==se){active.value=v.slice(0,ss)+v.slice(se); active.selectionStart=active.selectionEnd=ss;} else if(ss>0){active.value=v.slice(0,ss-1)+v.slice(se); active.selectionStart=active.selectionEnd=ss-1;} fire(); }
  function clearField(){ if(!active)return; active.focus(); if(active.isContentEditable){active.textContent='';} else {active.value='';} fire(); }
  function show(t){ if(!isEditable(t))return; active=t; document.querySelectorAll('.zk4-active-field').forEach(function(x){x.classList.remove('zk4-active-field')}); try{t.classList.add('zk4-active-field')}catch(e){} var kb=document.getElementById('zlinaTouchKeyboardSafe4'); if(kb)kb.classList.add('show'); }
  function hide(){ var kb=document.getElementById('zlinaTouchKeyboardSafe4'); if(kb)kb.classList.remove('show'); if(active){try{active.classList.remove('zk4-active-field')}catch(e){}} }
  function build(){ if(document.getElementById('zlinaTouchKeyboardSafe4'))return; var kb=el('div','',null); kb.id='zlinaTouchKeyboardSafe4'; var rows=[['1','2','3','4','5','6','7','8','9','0'],['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L','-'],['Z','X','C','V','B','N','M',',','.','/']]; rows.forEach(function(r){var row=el('div','zk4-row'); r.forEach(function(k){var b=el('button','zk4-key',k); b.type='button'; b.onclick=function(){insertText(k)}; row.appendChild(b);}); kb.appendChild(row);}); var r=el('div','zk4-row'); var del=el('button','zk4-key zk4-del','⌫'); del.type='button'; del.onclick=backspace; var sp=el('button','zk4-key zk4-space','SPAZIO'); sp.type='button'; sp.onclick=function(){insertText(' ')}; var cl=el('button','zk4-key zk4-clear','Pulisci'); cl.type='button'; cl.onclick=clearField; var ok=el('button','zk4-key zk4-ok','OK'); ok.type='button'; ok.onclick=hide; [del,sp,cl,ok].forEach(function(x){r.appendChild(x)}); kb.appendChild(r); document.body.appendChild(kb); }
  document.addEventListener('focusin',function(e){ if(isEditable(e.target)) setTimeout(function(){show(e.target)},20); },true);
  document.addEventListener('click',function(e){ if(isEditable(e.target)) setTimeout(function(){show(e.target)},20); },true);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape')hide(); },true);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
  window.zlinaShowTouchKeyboard=function(selectorOrEl){var t=typeof selectorOrEl==='string'?document.querySelector(selectorOrEl):selectorOrEl; if(t)show(t)};
  window.zlinaHideTouchKeyboard=hide;
})();


(function(){
  if(window.__ZLINA_ABHOLNUMBER_RESTORE_V4_CLEAN__) return;
  window.__ZLINA_ABHOLNUMBER_RESTORE_V4_CLEAN__ = true;

  function onlyDigits(v){ return String(v == null ? '' : v).replace(/\D/g,''); }
  function readBuf(){ try{ return String(qtyBuffer || ''); }catch(e){ return String(window.qtyBuffer || ''); } }
  function writeBuf(v){ try{ qtyBuffer = String(v || ''); }catch(e){} window.qtyBuffer = String(v || ''); }
  function readAbhol(){ try{ return Number(abholNumber || 0); }catch(e){ return Number(window.abholNumber || 0); } }
  function writeAbhol(n){ try{ abholNumber = n; }catch(e){} window.abholNumber = n; }

  function isMoneyMode(){
    try{ if(typeof opsMode !== 'undefined' && (opsMode === 'divers' || opsMode === 'divers_speisen' || opsMode === 'rabatt')) return true; }catch(e){}
    return false;
  }
  function moneyText(d){
    var s = onlyDigits(d); if(!s) return '0,00';
    var n = Number(s) / 100;
    return n.toFixed(2).replace('.', ',');
  }
  window.updateQtyDisplay = function(){
    var el = document.getElementById('qtyBuffer');
    if(!el) return;
    var b = readBuf();
    el.textContent = isMoneyMode() ? (b ? moneyText(b) : '0,00') : (b || '1');
  };
  window.qtyKey = function(k){
    k = String(k);
    var b = onlyDigits(readBuf());
    if(isMoneyMode()){
      b = (k === '00') ? ((b || '0') + '00') : (b + onlyDigits(k));
      b = b.replace(/^0+(?=\d)/,'').slice(0,6);
    }else{
      b = (k === '00') ? (b ? b + '00' : '100') : (b + onlyDigits(k));
      b = b.replace(/^0+(?=\d)/,'').slice(0,3);
    }
    writeBuf(b);
    window.updateQtyDisplay();
    return false;
  };
  window.resetQty = function(){ writeBuf(''); window.updateQtyDisplay(); return false; };

  function clearSalaContextIfEmpty(){
    try{
      var empty = (typeof cart !== 'undefined' && Array.isArray(cart)) ? cart.length === 0 : true;
      if(!empty) return;
      if(window.marinaSalaAPI && typeof window.marinaSalaAPI.clearActive === 'function') window.marinaSalaAPI.clearActive();
      localStorage.setItem('marina_sala_active_table','');
    }catch(e){}
  }
  function refreshAbholVisual(){
    var n = readAbhol() || 0;
    var box = document.getElementById('abholPanelDisplay');
    if(box && !/^ABHOLNUMMER\b/.test(String(box.textContent||'').trim())){
      box.innerHTML = 'ABHOLNUMMER <span id="abholPanelValue" style="margin-left:14px">'+String(n)+'</span>';
    }
    var v = document.getElementById('abholPanelValue');
    if(v) v.textContent = String(n);
  }

  window.assignAbhol = function(){
    clearSalaContextIfEmpty();
    var b = onlyDigits(readBuf()).slice(0,3);
    var n = parseInt(b,10);
    if(!isNaN(n) && n > 0){
      writeAbhol(n);
      writeBuf('');
      try{ if(typeof opsMode !== 'undefined') opsMode = 'normal'; }catch(e){}
      window.updateQtyDisplay();
      refreshAbholVisual();
      try{ if(typeof renderComanda === 'function') renderComanda(); }catch(e){}
      try{ if(typeof renderRecentOrders === 'function') renderRecentOrders(); }catch(e){}
      try{
        var payload = {number:n, abhol:n, at:new Date().toISOString(), source:'POS'};
        localStorage.setItem('marina_abholnummer_chiamata_v1', JSON.stringify(payload));
        localStorage.setItem('zlina_abhol_call', JSON.stringify(payload));
        localStorage.setItem('zlina_realtime_ping', String(Date.now()));
        if(window.BroadcastChannel){
          var bc = new BroadcastChannel('zlina-pos-realtime');
          bc.postMessage({type:'abholnummer', data:payload});
          setTimeout(function(){ try{bc.close();}catch(e){} }, 250);
        }
      }catch(e){}
    }else{
      window.updateQtyDisplay();
      refreshAbholVisual();
    }
    return false;
  };
  window.callAbholnummer = window.assignAbhol;
  window.ripristinaAbholnummer = window.assignAbhol;

  function bind(){
    var b = document.getElementById('btnAbholSide');
    if(b){ b.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.assignAbhol(); }; }
    document.querySelectorAll('.btn.num[onclick]').forEach(function(el){
      var oc = String(el.getAttribute('onclick') || '');
      var m = oc.match(/qtyKey\(['\"]?([^'\")]+)['\"]?\)/);
      if(m){ el.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.qtyKey(m[1]); }; }
      else if(/resetQty\(/.test(oc)){ el.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } return window.resetQty(); }; }
    });
  }
  function boot(){ bind(); window.updateQtyDisplay(); refreshAbholVisual(); setTimeout(bind,300); setTimeout(function(){bind(); refreshAbholVisual();},1200); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();


(function(){
  if(window.__operator360SafeV2)return; window.__operator360SafeV2=true;
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function workers(){try{return window.turniLoadWorkers?window.turniLoadWorkers():JSON.parse(localStorage.getItem('marina_workers_v1')||'[]')}catch(e){return []}}
  function shifts(){try{return JSON.parse(localStorage.getItem('marina_shift_calendar_v203')||localStorage.getItem('marina_turni_monthly_calendar_v207')||'[]')}catch(e){return []}}
  function hfmt(n){n=Number(n||0);return n.toFixed(2).replace('.',',')}
  function monthKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
  function shiftHours(s){var a=String(s.start||s.shiftStart||'').split(':').map(Number), b=String(s.end||s.shiftEnd||'').split(':').map(Number); if(a.length<2||b.length<2||!isFinite(a[0])||!isFinite(b[0]))return Number(s.hours||0)||0; var m=(b[0]*60+b[1])-(a[0]*60+a[1]); if(m<0)m+=1440; return m/60}
  function statsFor(w){var all=shifts().filter(function(s){return String(s.workerId||s.idOperaio||s.worker)==String(w.id)}); var mk=monthKey(); var m=all.filter(function(s){return String(s.date||'').slice(0,7)==mk}); var worked=m.reduce(function(a,s){return a+(String(s.status||'work').toLowerCase()==='work'?shiftHours(s):0)},0); var alone=m.filter(function(s){return s.alone||s.solo||String(s.note||'').toLowerCase().includes('solo')}).length; return {all:all,month:m,worked:worked,planned:m.length,alone:alone,contract:Number(w.contractHoursMonthly||160)||160}}
  var OP45B_KEY='zlina_operator_vacation_v1';
  function vacAll(){try{var x=JSON.parse(localStorage.getItem(OP45B_KEY)||'{}');return x&&typeof x==='object'?x:{}}catch(e){return {}}}
  function saveVacAll(x){try{localStorage.setItem(OP45B_KEY,JSON.stringify(x||{}))}catch(e){}}
  function vacFor(w){var id=String(w&&w.id||'default');var all=vacAll();var v=all[id]||{};var annual=Number(v.annualDays);if(!isFinite(annual)||annual<=0)annual=30;var used=Number(v.usedDays)||0;var permissions=Number(v.permissions)||0;var sickness=Number(v.sickness)||0;var events=Array.isArray(v.events)?v.events:[];return {id:id,annualDays:annual,usedDays:used,permissions:permissions,sickness:sickness,events:events,remaining:Math.max(0,annual-used)}}
  function writeVacFor(w,patch){var all=vacAll();var id=String(w&&w.id||'default');var v=vacFor(w);Object.keys(patch||{}).forEach(function(k){v[k]=patch[k]});all[id]=v;saveVacAll(all)}
  function dfmt(n){n=Number(n||0);return (Math.round(n*10)/10).toString().replace('.',',')}
  var currentWorker=null,currentTab='profilo';
  function render(){var w=currentWorker||workers()[0]||{}; var st=statsFor(w); var bal=st.worked-st.contract; document.getElementById('op360SafeTitle').textContent='OPERATOR 360 — '+(w.name||'Operaio'); document.getElementById('op360SafeName').textContent=w.name||'Operaio'; document.getElementById('op360SafeMeta').textContent=(w.location||'Sede non inserita')+' · '+(w.role||'Ruolo non inserito'); document.getElementById('op360SafeSub').textContent='Dashboard operaio isolata · '+(w.location||'')+' · Contratto '+hfmt(st.contract)+'h';
    var kpis='<div class="op360SafeGrid"><div class="op360SafeKpi"><span>Ore mese</span><b>'+hfmt(st.worked)+'h</b></div><div class="op360SafeKpi"><span>Contratto</span><b>'+hfmt(st.contract)+'h</b></div><div class="op360SafeKpi"><span>Saldo ore</span><b>'+((bal>=0?'+':'')+hfmt(bal))+'h</b></div><div class="op360SafeKpi"><span>Giorni solo</span><b>'+st.alone+'</b></div></div>';
    var body='';
    if(currentTab==='profilo') body='<div class="op360SafePanel"><h3>Profilo operaio</h3><div class="op360SafeLine"><span>Nome</span><b>'+esc(w.name||'-')+'</b></div><div class="op360SafeLine"><span>Sede</span><b>'+esc(w.location||'-')+'</b></div><div class="op360SafeLine"><span>Ruolo</span><b>'+esc(w.role||'-')+'</b></div><div class="op360SafeLine"><span>Contratto mese</span><b>'+hfmt(st.contract)+'h</b></div></div>';
    else if(currentTab==='turni') body='<div class="op360SafePanel"><h3>Turni mese</h3>'+(st.month.length?st.month.map(function(s){return '<div class="op360SafeLine"><span>'+esc(s.date||'')+' · '+esc((s.start||s.shiftStart||'')+'-'+(s.end||s.shiftEnd||''))+'</span><b>'+esc(s.location||w.location||'')+'</b></div>'}).join(''):'<div class="op360SafeLine"><span>Nessun turno nel mese</span><b>-</b></div>')+'</div>';
    else if(currentTab==='ore') body='<div class="op360SafePanel"><h3>Ore</h3><div class="op360SafeLine"><span>Ore svolte mese</span><b>'+hfmt(st.worked)+'h</b></div><div class="op360SafeLine"><span>Ore contratto</span><b>'+hfmt(st.contract)+'h</b></div><div class="op360SafeLine"><span>Saldo</span><b>'+((bal>=0?'+':'')+hfmt(bal))+'h</b></div></div>';
    else if(currentTab==='performance') body='<div class="op360SafePanel"><h3>Performance</h3><div class="op360SafeLine"><span>Turni pianificati</span><b>'+st.planned+'</b></div><div class="op360SafeLine"><span>Giorni lavorati da solo</span><b>'+st.alone+'</b></div><div class="op360SafeLine"><span>Copertura emergenze</span><b>Ready</b></div></div>';
    else if(currentTab==='economico') body='<div class="op360SafePanel"><h3>Economico</h3><div class="op360SafeLine"><span>Sezione manager</span><b>Preparata</b></div><div class="op360SafeLine"><span>Costo orario</span><b>'+esc(w.hourlyRate?('€ '+w.hourlyRate):'-')+'</b></div></div>';
    else if(currentTab==='documenti') body='<div class="op360SafePanel"><h3>Documenti</h3><div class="op360SafeLine"><span>Contratto</span><b>Da collegare</b></div><div class="op360SafeLine"><span>Ferie / Malattia</span><b>Da collegare</b></div></div>';
    else if(currentTab==='ferie') { var vac=vacFor(w); body='<div class="op360SafePanel"><h3>🏖 Ferie operatore</h3><div class="op360SafeLine"><span>Ferie spettanti anno</span><b>'+dfmt(vac.annualDays)+' gg</b></div><div class="op360SafeLine"><span>Ferie utilizzate</span><b>'+dfmt(vac.usedDays)+' gg</b></div><div class="op360SafeLine"><span>Residuo</span><b>'+dfmt(vac.remaining)+' gg</b></div><div class="op360SafeLine"><span>Permessi</span><b>'+dfmt(vac.permissions)+'</b></div><div class="op360SafeLine"><span>Malattie</span><b>'+dfmt(vac.sickness)+'</b></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="turniBtn" id="op45bSetAnnual">⚙ Ferie annue</button><button class="turniBtn ghost" id="op45bAddUsed">+ Ferie usate</button><button class="turniBtn ghost" id="op45bAddPerm">+ Permesso</button><button class="turniBtn alt" id="op45bAddSick">+ Malattia</button></div><div class="op360SafeLine" style="margin-top:16px"><span>Stato modulo</span><b>OP4.5B contatori personalizzati</b></div></div>'; }
    else body='<div class="op360SafePanel"><h3>Analytics</h3><div class="op360SafeLine"><span>Vendite nei turni</span><b>Step OP2</b></div><div class="op360SafeLine"><span>Top seller durante i turni</span><b>Step OP2</b></div></div>';
    document.getElementById('op360SafeMain').innerHTML=kpis+body;
    if(currentTab==='ferie'){
      var b1=document.getElementById('op45bSetAnnual'), b2=document.getElementById('op45bAddUsed'), b3=document.getElementById('op45bAddPerm'), b4=document.getElementById('op45bAddSick');
      if(b1)b1.onclick=function(){var v=vacFor(w);var x=prompt('Ferie annue per '+(w.name||'operaio')+' (giorni)', String(v.annualDays).replace('.',',')); if(x==null)return; x=Number(String(x).replace(',','.')); if(!isFinite(x)||x<0)return alert('Valore non valido'); writeVacFor(w,{annualDays:x}); render();};
      if(b2)b2.onclick=function(){var v=vacFor(w);var x=prompt('Aggiungi ferie utilizzate (giorni)', '1'); if(x==null)return; x=Number(String(x).replace(',','.')); if(!isFinite(x)||x<0)return alert('Valore non valido'); v.usedDays+=x; v.events.push({type:'ferie',days:x,at:new Date().toISOString()}); writeVacFor(w,{usedDays:v.usedDays,events:v.events}); render();};
      if(b3)b3.onclick=function(){var v=vacFor(w);var x=prompt('Aggiungi permesso (numero o giorni)', '1'); if(x==null)return; x=Number(String(x).replace(',','.')); if(!isFinite(x)||x<0)return alert('Valore non valido'); v.permissions+=x; v.events.push({type:'permesso',days:x,at:new Date().toISOString()}); writeVacFor(w,{permissions:v.permissions,events:v.events}); render();};
      if(b4)b4.onclick=function(){var v=vacFor(w);var x=prompt('Aggiungi malattia (numero o giorni)', '1'); if(x==null)return; x=Number(String(x).replace(',','.')); if(!isFinite(x)||x<0)return alert('Valore non valido'); v.sickness+=x; v.events.push({type:'malattia',days:x,at:new Date().toISOString()}); writeVacFor(w,{sickness:v.sickness,events:v.events}); render();};
    }
  }
  window.openOperator360Safe=function(workerId){var ws=workers(); currentWorker=ws.find(function(x){return String(x.id)==String(workerId)})||ws[0]||{}; currentTab='profilo'; document.querySelectorAll('#op360SafeOverlay .op360SafeTab').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-op360-tab')==='profilo')}); render(); document.getElementById('op360SafeOverlay').classList.add('show')}
  window.closeOperator360Safe=function(){document.getElementById('op360SafeOverlay').classList.remove('show')}
  document.querySelectorAll('#op360SafeOverlay .op360SafeTab').forEach(function(b){b.addEventListener('click',function(){currentTab=b.getAttribute('data-op360-tab'); document.querySelectorAll('#op360SafeOverlay .op360SafeTab').forEach(function(x){x.classList.remove('active')}); b.classList.add('active'); render();});});
  function enhance(){var ws=workers(); document.querySelectorAll('.turniWorkerHoursLine').forEach(function(line,i){if(line.dataset.op360Safe)return; var w=ws[i]; if(!w)return; line.dataset.op360Safe='1'; var btn=document.createElement('button'); btn.className='op360DashBtn'; btn.textContent='Dashboard'; btn.addEventListener('click',function(ev){ev.stopPropagation(); window.openOperator360Safe(w.id)}); line.appendChild(btn);}); var side=[].slice.call(document.querySelectorAll('.turniPlannerSideBlock')).find(function(b){var h=b.querySelector('h4');return h&&/ore per operaio/i.test(h.textContent||'')}); if(side&&!document.getElementById('op360OpenFirstBtn')){var b=document.createElement('button'); b.id='op360OpenFirstBtn'; b.className='turniBtn ghost'; b.style.width='100%'; b.style.marginTop='10px'; b.textContent='Operator 360'; b.onclick=function(){var w=workers()[0]; if(w)window.openOperator360Safe(w.id)}; side.appendChild(b);} }
  var old=window.renderTurniBericht; if(typeof old==='function'){window.renderTurniBericht=function(){var r=old.apply(this,arguments); setTimeout(enhance,60); return r;};}
  setInterval(enhance,1200); setTimeout(enhance,500);
})();


(function(){
  'use strict';
  var CAL_KEY='marina_turni_monthly_calendar_v207';
  var WORKERS_KEY='marina_workers_v1';
  function safeJSON(v,f){try{return JSON.parse(v||'')}catch(e){return f}}
  function workers(){try{return window.turniLoadWorkers?window.turniLoadWorkers():safeJSON(localStorage.getItem(WORKERS_KEY),[])}catch(e){return []}}
  function cal(){var a=safeJSON(localStorage.getItem(CAL_KEY),[]);return Array.isArray(a)?a:[]}
  function saveCal(a){localStorage.setItem(CAL_KEY,JSON.stringify(a||[]))}
  function pad(n){return String(n).padStart(2,'0')}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function parseDate(s){var p=String(s||'').split('-').map(Number); if(p.length!==3)return null; var d=new Date(p[0],p[1]-1,p[2]); if(isNaN(d.getTime()))return null; return d}
  function log(w,action,note){try{if(window.turniLog)window.turniLog(w||{id:0,name:'Sistema'},action,note||'')}catch(e){}}
  function hdiff(start,end,pause){var a=String(start||'00:00').split(':').map(Number),b=String(end||'00:00').split(':').map(Number);var m=(b[0]*60+b[1])-(a[0]*60+a[1])-Number(pause||0);if(m<0)m+=24*60;return Math.max(0,m/60)}
  function selectedDaysFromText(txt){
    var t=String(txt||'').toLowerCase();
    if(!t.trim()) return [1,2,3,4,5,6];
    var map={lun:1,mar:2,mer:3,gio:4,ven:5,sab:6,dom:0};
    if(t.indexOf('lun-sab')>=0 || t.indexOf('lun sab')>=0) return [1,2,3,4,5,6];
    if(t.indexOf('lun-ven')>=0 || t.indexOf('lun ven')>=0) return [1,2,3,4,5];
    if(t.indexOf('tutti')>=0 || t.indexOf('sette')>=0) return [1,2,3,4,5,6,0];
    var out=[]; Object.keys(map).forEach(function(k){if(t.indexOf(k)>=0)out.push(map[k])});
    return out.length?out:[1,2,3,4,5,6];
  }
  function chooseWorker(label){
    var ws=workers();
    if(!ws.length){alert('Nessun operaio disponibile. Prima aggiungi un operaio.');return null;}
    var list=ws.map(function(w,i){return (i+1)+') '+(w.name||w.nome||'Operaio')+' - '+(w.location||w.sede||'')}).join('\n');
    var n=prompt((label||'Seleziona operaio')+'\n'+list,'1');
    if(n===null)return null;
    var w=ws[Number(n)-1];
    if(!w){alert('Operaio non valido.');return null;}
    if(!w.name && w.nome) w.name=w.nome;
    return w;
  }
  window.op15OpenWeeklyShift=function(){
    var w=chooseWorker('Turno settimanale'); if(!w)return;
    var today=new Date();
    var startDefault=iso(today);
    var toDefault=iso(new Date(today.getFullYear(),today.getMonth()+1,0));
    var from=prompt('Dal giorno (YYYY-MM-DD)',startDefault); if(from===null)return;
    var to=prompt('Al giorno (YYYY-MM-DD)',toDefault); if(to===null)return;
    var d1=parseDate(from),d2=parseDate(to); if(!d1||!d2||d2<d1){alert('Periodo non valido.');return;}
    var daysTxt=prompt('Giorni settimana\nEsempi: lun-sab, lun-ven, mar gio, tutti','lun-sab'); if(daysTxt===null)return;
    var days=selectedDaysFromText(daysTxt);
    var start=prompt('Ora inizio','10:00'); if(start===null)return;
    var end=prompt('Ora fine','20:00'); if(end===null)return;
    var location=prompt('Sede / reparto',w.location||w.sede||'Marina'); if(location===null)return;
    var pause=prompt('Pausa minuti','0'); if(pause===null)return;
    var note=prompt('Note','Turno settimanale'); if(note===null)note='';
    var arr=cal(); var count=0; var total=0;
    for(var d=new Date(d1); d<=d2; d.setDate(d.getDate()+1)){
      if(days.indexOf(d.getDay())<0) continue;
      var date=iso(d);
      arr.push({id:'WEEK-'+Date.now()+'-'+count,date:date,workerId:w.id,workerName:w.name||w.nome,location:location||w.location||w.sede||'Marina',role:w.role||w.ruolo||'Operaio',start:start,end:end,pause:Number(pause)||0,status:'work',note:note||'Turno settimanale',weekly:true,createdAt:new Date().toISOString()});
      count++; total+=hdiff(start,end,pause);
    }
    saveCal(arr); log(w,'TURNO SETTIMANALE',count+' turni · '+from+' → '+to+' · '+start+'-'+end+' · '+(location||''));
    alert('Creati '+count+' turni settimanali. Ore previste: '+total.toFixed(1).replace('.',',')+'h');
    if(window.renderTurniBericht)window.renderTurniBericht();
  };
  window.op15OpenSoloShift=function(){
    var w=chooseWorker('Giorno da solo'); if(!w)return;
    var date=prompt('Data giorno da solo (YYYY-MM-DD)',iso(new Date())); if(date===null)return;
    if(!parseDate(date)){alert('Data non valida.');return;}
    var start=prompt('Ora inizio','09:00'); if(start===null)return;
    var end=prompt('Ora fine','20:00'); if(end===null)return;
    var location=prompt('Sede / reparto',w.location||w.sede||'Marina'); if(location===null)return;
    var arr=cal();
    arr.push({id:'SOLO-'+Date.now(),date:date,workerId:w.id,workerName:w.name||w.nome,location:location||w.location||w.sede||'Marina',role:w.role||w.ruolo||'Operaio',start:start,end:end,pause:0,status:'work',note:'GIORNO DA SOLO',solo:true,createdAt:new Date().toISOString()});
    saveCal(arr); log(w,'GIORNO DA SOLO',date+' '+start+'-'+end+' '+(location||''));
    if(window.renderTurniBericht)window.renderTurniBericht();
  };
  function enhanceWeeklyButtons(){
    var toolbar=document.querySelector('.turniPlannerActions');
    if(toolbar && !document.getElementById('op15WeeklyShiftBtn')){
      var bw=document.createElement('button'); bw.id='op15WeeklyShiftBtn'; bw.className='turniBtn op15WeeklyBtn'; bw.textContent='+ Turno settimanale'; bw.onclick=function(ev){ev.preventDefault();ev.stopPropagation();window.op15OpenWeeklyShift();}; toolbar.appendChild(bw);
      var bs=document.createElement('button'); bs.id='op15SoloShiftBtn'; bs.className='turniBtn op15SoloBtn'; bs.textContent='+ Giorno solo'; bs.onclick=function(ev){ev.preventDefault();ev.stopPropagation();window.op15OpenSoloShift();}; toolbar.appendChild(bs);
    }
    var blocks=[].slice.call(document.querySelectorAll('.turniPlannerSideBlock'));
    var actionBlock=blocks.find(function(b){var h=b.querySelector('h4');return h&&/azioni/i.test(h.textContent||'')});
    if(actionBlock && !document.getElementById('op15WeeklyInfo')){
      var info=document.createElement('div'); info.id='op15WeeklyInfo'; info.className='op15WeeklyInfo'; info.innerHTML='<b>OP1.5 Weekly Shift</b><br>Usa + Turno settimanale per generare automaticamente Lun-Sab / Lun-Ven con orari fissi.'; actionBlock.appendChild(info);
    }
  }
  var oldRender=window.renderTurniBericht;
  if(typeof oldRender==='function'){
    window.renderTurniBericht=function(){var r=oldRender.apply(this,arguments); setTimeout(enhanceWeeklyButtons,80); return r;};
  }
  document.addEventListener('DOMContentLoaded',function(){setTimeout(enhanceWeeklyButtons,500);});
})();


(function(){
  'use strict';
  if(window.__op25ContractSalaryEngine)return; window.__op25ContractSalaryEngine=true;
  var CONTRACT_KEY='zlina_operator_contracts_v25';
  var CAL_KEYS=['marina_turni_monthly_calendar_v207','marina_shift_calendar_v203'];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function safeJSON(v,f){try{var x=JSON.parse(v||'');return x==null?f:x}catch(e){return f}}
  function saveJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function workers(){try{return window.turniLoadWorkers?window.turniLoadWorkers():safeJSON(localStorage.getItem('marina_workers_v1'),[])}catch(e){return []}}
  function calendars(){for(var i=0;i<CAL_KEYS.length;i++){var a=safeJSON(localStorage.getItem(CAL_KEYS[i]),null);if(Array.isArray(a))return a}return []}
  function h2m(h){h=String(h||'00:00').split(':').map(Number);return ((h[0]||0)*60)+(h[1]||0)}
  function minDiff(start,end){var m=h2m(end)-h2m(start);if(m<0)m+=1440;return m}
  function fmtMin(min){min=Math.round(Number(min||0));var sign=min<0?'-':'';min=Math.abs(min);var h=Math.floor(min/60),m=min%60;return sign+h+'h'+(m?(' '+String(m).padStart(2,'0')+'m'):'')}
  function money(n){return '€ '+Number(n||0).toFixed(2).replace('.',',')}
  function monthKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
  function contracts(){var x=safeJSON(localStorage.getItem(CONTRACT_KEY),{});return x&&typeof x==='object'?x:{}}
  function saveContracts(x){saveJSON(CONTRACT_KEY,x||{})}
  function defaultContract(w){return {contractHoursMonthly:Number(w&&w.contractHoursMonthly)||160,hourlyRate:Number(w&&w.hourlyRate)||10,targetSalary:1600,workDaysMonthly:24,standardShiftMinutes:420,pauseMinutes:20,effectiveMinutes:400,mode:'160h_24days_7h_20pause',updatedAt:new Date().toISOString()}}
  function getContract(workerId){var w=workers().find(function(x){return String(x.id)===String(workerId)});var all=contracts();return Object.assign(defaultContract(w||{}),all[workerId]||{})}
  function setContract(workerId,c){var all=contracts();all[workerId]=Object.assign(getContract(workerId),c||{},{updatedAt:new Date().toISOString()});saveContracts(all);return all[workerId]}
  function shiftEffectiveMinutes(s,c){var total=0;if(s.start||s.shiftStart||s.end||s.shiftEnd)total=minDiff(s.start||s.shiftStart,s.end||s.shiftEnd);else total=(Number(s.hours)||0)*60;var pause=Number(s.pauseMinutes!=null?s.pauseMinutes:(s.pause!=null?s.pause:c.pauseMinutes||0))||0;return Math.max(0,total-pause)}
  function stats(workerId){var c=getContract(workerId);var mk=monthKey();var list=calendars().filter(function(s){return String(s.workerId||s.idOperaio||s.worker)==String(workerId)&&String(s.date||'').slice(0,7)===mk});var work=list.filter(function(s){var st=String(s.status||'work').toLowerCase();return st==='work'||st==='turno'||st==='in turno'||!st});var workedMin=work.reduce(function(a,s){return a+shiftEffectiveMinutes(s,c)},0);var contractMin=Number(c.contractHoursMonthly||160)*60;var salary=workedMin/60*Number(c.hourlyRate||10);return {contract:c,month:list,work:work,workedMin:workedMin,contractMin:contractMin,balanceMin:workedMin-contractMin,salary:salary,progress:contractMin?Math.min(100,Math.round(workedMin/contractMin*100)):0}}
  function currentWorkerFromOverlay(){var id=window.__op25CurrentWorkerId||window.__op360CurrentWorkerId;if(id)return workers().find(function(w){return String(w.id)===String(id)});var name=(document.getElementById('op360SafeName')||{}).textContent||'';return workers().find(function(w){return String(w.name||w.nome||'')===String(name).trim()})||workers()[0]||null}
  function contractHtml(w){if(!w)return '';var st=stats(w.id),c=st.contract;var balanceClass=st.balanceMin>0?'warn':(st.balanceMin<0?'bad':'good');return '<div class="op25Card" id="op25ContractCard"><h4>💶 Contratto & Stipendio ZLINA</h4><div class="op25Grid"><div class="op25Mini"><span>Contratto mese</span><b>'+fmtMin(st.contractMin)+'</b></div><div class="op25Mini"><span>Paga oraria</span><b>'+money(c.hourlyRate)+'/h</b></div><div class="op25Mini good"><span>Obiettivo mese</span><b>'+money(c.targetSalary)+'</b></div><div class="op25Mini"><span>Turno standard</span><b>'+fmtMin(c.standardShiftMinutes)+'</b></div><div class="op25Mini"><span>Pausa giornaliera</span><b>'+fmtMin(c.pauseMinutes)+'</b></div><div class="op25Mini good"><span>Effettive giorno</span><b>'+fmtMin(c.effectiveMinutes)+'</b></div><div class="op25Mini"><span>Ore lavorate mese</span><b>'+fmtMin(st.workedMin)+'</b></div><div class="op25Mini '+balanceClass+'"><span>Saldo ore</span><b>'+fmtMin(st.balanceMin)+'</b></div><div class="op25Mini good"><span>Compenso maturato</span><b>'+money(st.salary)+'</b></div></div><div class="op25Progress"><i style="width:'+st.progress+'%"></i></div><div style="margin-top:8px;color:#cbd5e1;font-weight:800;font-size:12px">Preset attivo: 24 giorni × 7h turno - 20m pausa = 160h mese effettive.</div><div class="op25Actions"><button class="op25Btn" onclick="window.op25ApplyStandardContract&&window.op25ApplyStandardContract(\''+esc(w.id)+'\')">Preset 160h / 10€</button><button class="op25Btn alt" onclick="window.op25EditContract&&window.op25EditContract(\''+esc(w.id)+'\')">Modifica contratto</button><button class="op25Btn warn" onclick="window.op25OpenStandardWeekly&&window.op25OpenStandardWeekly(\''+esc(w.id)+'\')">Genera settimana 7h/20m</button></div></div>'}
  function injectContractCard(){var main=document.getElementById('op360SafeMain');var ov=document.getElementById('op360SafeOverlay');if(!main||!ov||!ov.classList.contains('show'))return;var old=document.getElementById('op25ContractCard');if(old)old.remove();var w=currentWorkerFromOverlay();if(!w)return;main.insertAdjacentHTML('beforeend',contractHtml(w));}
  var oldOpen=window.openOperator360Safe;if(typeof oldOpen==='function'&&!oldOpen.__op25Wrapped){var wrap=function(workerId){window.__op25CurrentWorkerId=workerId;var r=oldOpen.apply(this,arguments);setTimeout(injectContractCard,80);return r};wrap.__op25Wrapped=true;window.openOperator360Safe=wrap;}
  document.addEventListener('click',function(e){var tab=e.target&&e.target.closest&&e.target.closest('#op360SafeOverlay .op360SafeTab');if(tab)setTimeout(injectContractCard,90);});
  window.op25ApplyStandardContract=function(workerId){setContract(workerId,{contractHoursMonthly:160,hourlyRate:10,targetSalary:1600,workDaysMonthly:24,standardShiftMinutes:420,pauseMinutes:20,effectiveMinutes:400,mode:'160h_24days_7h_20pause'});injectContractCard();try{if(window.renderTurniBericht)window.renderTurniBericht()}catch(e){} };
  window.op25EditContract=function(workerId){var c=getContract(workerId);var ch=prompt('Ore contratto mese',String(c.contractHoursMonthly));if(ch===null)return;var rate=prompt('Paga oraria €',String(c.hourlyRate));if(rate===null)return;var shift=prompt('Durata turno standard minuti (7h = 420)',String(c.standardShiftMinutes));if(shift===null)return;var pause=prompt('Pausa minuti',String(c.pauseMinutes));if(pause===null)return;var days=prompt('Giorni mese previsti',String(c.workDaysMonthly));if(days===null)return;var cm=Number(String(ch).replace(',','.'))||160,hr=Number(String(rate).replace(',','.'))||10,sm=Number(shift)||420,pm=Number(pause)||0,dm=Number(days)||24;setContract(workerId,{contractHoursMonthly:cm,hourlyRate:hr,targetSalary:cm*hr,workDaysMonthly:dm,standardShiftMinutes:sm,pauseMinutes:pm,effectiveMinutes:Math.max(0,sm-pm)});injectContractCard();};
  window.op25OpenStandardWeekly=function(workerId){var w=workers().find(function(x){return String(x.id)===String(workerId)})||currentWorkerFromOverlay();if(!w)return;var c=getContract(w.id);var today=new Date();var pad=function(n){return String(n).padStart(2,'0')};var iso=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};var from=prompt('Dal giorno (YYYY-MM-DD)',iso(today));if(from===null)return;var to=prompt('Al giorno (YYYY-MM-DD)',iso(new Date(today.getFullYear(),today.getMonth()+1,0)));if(to===null)return;var start=prompt('Ora inizio','10:00');if(start===null)return;var endMin=h2m(start)+Number(c.standardShiftMinutes||420);var end=pad(Math.floor((endMin/60)%24))+':'+pad(endMin%60);end=prompt('Ora fine',end);if(end===null)return;var loc=prompt('Sede / reparto',w.location||w.sede||'Marina');if(loc===null)return;var note=prompt('Note','Turno standard 7h / pausa 20m');if(note===null)note='';var p1=from.split('-').map(Number),p2=to.split('-').map(Number);var d1=new Date(p1[0],p1[1]-1,p1[2]),d2=new Date(p2[0],p2[1]-1,p2[2]);if(isNaN(d1)||isNaN(d2)||d2<d1){alert('Periodo non valido');return;}var arr=calendars();var count=0,total=0;for(var d=new Date(d1);d<=d2;d.setDate(d.getDate()+1)){var day=d.getDay();if([1,2,3,4,5,6].indexOf(day)<0)continue;arr.push({id:'OP25-'+Date.now()+'-'+count,date:iso(d),workerId:w.id,workerName:w.name||w.nome,location:loc,role:w.role||w.ruolo||'Operaio',start:start,end:end,pause:Number(c.pauseMinutes)||20,pauseMinutes:Number(c.pauseMinutes)||20,status:'work',note:note,standardContract:true,createdAt:new Date().toISOString()});count++;total+=shiftEffectiveMinutes({start:start,end:end,pauseMinutes:c.pauseMinutes},c);}try{localStorage.setItem('marina_turni_monthly_calendar_v207',JSON.stringify(arr));}catch(e){}alert('Creati '+count+' turni standard. Ore effettive: '+fmtMin(total));try{if(window.renderTurniBericht)window.renderTurniBericht()}catch(e){}setTimeout(injectContractCard,150);};
  function enhanceSideInfo(){var side=[].slice.call(document.querySelectorAll('.turniPlannerSideBlock')).find(function(b){var h=b.querySelector('h4');return h&&/azioni/i.test(h.textContent||'')});if(side&&!document.getElementById('op25SideInfo')){var d=document.createElement('div');d.id='op25SideInfo';d.className='op15WeeklyInfo';d.innerHTML='<b>OP2.5 Contratto</b><br>Preset ZLINA: 160h/mese · 10€/h · turno 7h con pausa 20m = 6h40 effettive.';side.appendChild(d);}}
  var oldRender=window.renderTurniBericht;if(typeof oldRender==='function'&&!oldRender.__op25Wrapped){var rr=function(){var r=oldRender.apply(this,arguments);setTimeout(enhanceSideInfo,100);return r};rr.__op25Wrapped=true;window.renderTurniBericht=rr;}
  setInterval(function(){injectContractCard();enhanceSideInfo();},1800);setTimeout(enhanceSideInfo,800);
})();


(function(){
  if(window.__op3TimeClockEngine)return; window.__op3TimeClockEngine=true;
  var PUNCH_KEY='zlina_operator_timeclock_punches_v1';
  function pad(n){return String(n).padStart(2,'0')}
  function now(){return new Date()}
  function isoDate(d){d=d||now();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function time(d){d=d||now();return pad(d.getHours())+':'+pad(d.getMinutes())}
  function safeJSON(v,f){try{return JSON.parse(v)}catch(e){return f}}
  function load(key,f){return safeJSON(localStorage.getItem(key)||'',f)}
  function save(key,v){localStorage.setItem(key,JSON.stringify(v||[]))}
  function workers(){try{if(typeof window.turniLoadWorkers==='function')return window.turniLoadWorkers()||[]}catch(e){} return []}
  function saveWorkers(w){try{if(typeof window.turniSaveWorkers==='function')window.turniSaveWorkers(w||[])}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function opCode(w){var id=String(w&&w.id!=null?w.id:'0').replace(/\D/g,'')||String(w&&w.id||'0');return w.opCode||('OP-'+String(id).padStart(6,'0'))}
  function ensureCodes(){var arr=workers();var changed=false;arr.forEach(function(w){if(!w.opCode){w.opCode=opCode(w);changed=true}});if(changed)saveWorkers(arr);return arr}
  function punches(){return load(PUNCH_KEY,[])}
  function savePunches(p){save(PUNCH_KEY,p)}
  function findWorker(code){code=String(code||'').trim().toUpperCase();if(!code)return null;return ensureCodes().find(function(w){return String(w.opCode||opCode(w)).toUpperCase()===code||String(w.id).toUpperCase()===code||String(w.name||w.nome||'').toUpperCase()===code})||null}
  function lastAction(workerId){var p=punches().filter(function(x){return String(x.workerId)===String(workerId)}).sort(function(a,b){return String(a.at).localeCompare(String(b.at))});return p[p.length-1]||null}
  function status(workerId){var l=lastAction(workerId);if(!l||l.action==='USCITA')return 'Fuori turno';if(l.action==='PAUSA')return 'Pausa';if(l.action==='ENTRATA'||l.action==='RIENTRO')return 'In turno';return 'Fuori turno'}
  function statusClass(st){if(st==='In turno')return 'in';if(st==='Pausa')return 'pause';return 'out'}
  function addPunch(w,action,note,manager){var p=punches();var rec={id:'TC-'+Date.now(),workerId:w.id,workerName:w.name||w.nome||'',opCode:w.opCode||opCode(w),action:action,at:now().toISOString(),date:isoDate(),time:time(),note:note||'',managerEdit:!!manager};p.unshift(rec);savePunches(p.slice(0,2000));try{if(typeof window.turniLog==='function')window.turniLog({id:w.id,name:w.name||w.nome,location:w.location||w.sede||'',status:action==='USCITA'?'Offline':'In turno'},'OP3 '+action)}catch(e){}return rec}
  function cycleScan(w){var st=status(w.id);if(st==='Fuori turno')return addPunch(w,'ENTRATA','Scan QR operatore',false);if(st==='Pausa')return addPunch(w,'RIENTRO','Scan QR operatore',false);return addPunch(w,'USCITA','Scan QR operatore',false)}
  function setWorkerVisualStatus(w,action){try{if(action==='ENTRATA'||action==='RIENTRO'){window.setTurniStatus&&window.setTurniStatus(w.id,'In turno')}else if(action==='USCITA'){window.setTurniStatus&&window.setTurniStatus(w.id,'Pianificato')}}catch(e){}}
  window.op3ScanOperator=function(action){var input=document.getElementById('op3ScanInput');var code=input?input.value:'';var w=findWorker(code);if(!w){alert('Operaio non trovato. Scansiona QR o inserisci OP-000001.');return}var rec;if(action==='AUTO')rec=cycleScan(w);else rec=addPunch(w,action,action==='PAUSA'?'Pausa registrata da POS':'Operazione manuale da POS',false);setWorkerVisualStatus(w,rec.action);if(input)input.value='';renderPanel();alert((w.name||w.nome)+' · '+rec.action+' · '+rec.time)};
  window.op3ManagerEditPunch=function(){var code=prompt('Codice operaio / OP ID');if(!code)return;var w=findWorker(code);if(!w){alert('Operaio non trovato');return}var action=prompt('Azione: ENTRATA / PAUSA / RIENTRO / USCITA','ENTRATA');if(!action)return;action=String(action).trim().toUpperCase();if(['ENTRATA','PAUSA','RIENTRO','USCITA'].indexOf(action)<0){alert('Azione non valida');return}var date=prompt('Data YYYY-MM-DD',isoDate());if(date===null)return;var t=prompt('Ora HH:MM',time());if(t===null)return;var note=prompt('Motivo modifica manager','Correzione manager');var at=date+'T'+(t||'00:00')+':00';var p=punches();p.unshift({id:'TC-MAN-'+Date.now(),workerId:w.id,workerName:w.name||w.nome||'',opCode:w.opCode||opCode(w),action:action,at:at,date:date,time:t,note:note||'',managerEdit:true});savePunches(p.slice(0,2000));renderPanel();alert('Timbratura manager salvata')};
  window.op3OpenCard=function(workerId){var w=ensureCodes().find(function(x){return String(x.id)===String(workerId)})||ensureCodes()[0];if(!w)return;var code=w.opCode||opCode(w);var data='ZLINA-OPERATOR:'+code;var qr='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&ecc=M&data='+encodeURIComponent(code);var ov=document.getElementById('op3CardOverlay');if(!ov){document.body.insertAdjacentHTML('beforeend','<div id="op3CardOverlay"><div class="op3CardBox"><div class="op3CardHead"><div class="op3CardTitle">Operator Card</div><button class="op3Btn ghost" onclick="document.getElementById(\'op3CardOverlay\').classList.remove(\'show\')">Chiudi</button></div><div id="op3CardContent"></div></div></div>');ov=document.getElementById('op3CardOverlay')}
    document.getElementById('op3CardContent').innerHTML='<div class="op3Plastic"><div><div class="op3PlasticBrand">ZLINA</div><div class="op3PlasticSub">Operator Card · Time Clock</div><div class="op3PlasticName">'+esc(w.name||w.nome||'Operaio')+'</div><div class="op3PlasticCode">'+esc(code)+'</div><div class="op3Tiny">'+esc(w.role||w.ruolo||'Operatore')+' · '+esc(w.location||w.sede||'')+'</div></div><div class="op3QR"><img alt="QR Operator" src="'+qr+'"></div></div><div class="op3CardGrid"><div class="op3KV"><span>ID Operatore</span><b>'+esc(code)+'</b></div><div class="op3KV"><span>Funzione</span><b>Entrata / Uscita</b></div><div class="op3KV"><span>Dati reali</span><b>Operator 360</b></div></div><div class="op3Hint">La card contiene solo ID operatore. Entrata, pausa, uscita e correzioni restano salvate in ZLINA. Se il QR non carica offline, usa il codice '+esc(code)+'.</div><div class="op3PrintBtns"><button class="op3Btn" onclick="window.print()">Stampa card</button><button class="op3Btn ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+esc(code)+'\')">Copia codice</button></div>';
    ov.classList.add('show')};
  function renderStatusRows(){var ws=ensureCodes();return ws.map(function(w){var st=status(w.id);return '<div class="op3StatusLine"><div><b>'+esc(w.name||w.nome||'')+'</b><span class="op3WorkerCode">'+esc(w.opCode||opCode(w))+'</span><div class="op3Tiny">'+esc(w.location||w.sede||'')+' · '+esc(w.role||w.ruolo||'')+'</div></div><span class="op3Pill '+statusClass(st)+'">'+esc(st)+'</span></div>'}).join('')||'<div class="op3Hint">Nessun operaio configurato.</div>'}
  function renderPanel(){var p=document.getElementById('op3TimeClockPanel');if(!p)return;p.querySelector('.op3StatusList').innerHTML=renderStatusRows()}
  function injectPanel(){var side=document.querySelector('.turniMain.turniPlannerMain > .turniSide')||document.querySelector('.turniSide');if(!side||document.getElementById('op3TimeClockPanel'))return;ensureCodes();var panel=document.createElement('div');panel.id='op3TimeClockPanel';panel.innerHTML='<h4>⏱ OP3 Time Clock</h4><div class="op3ScanRow"><input id="op3ScanInput" placeholder="Scansiona QR / OP-000001" autocomplete="off"><button class="op3Btn green" onclick="op3ScanOperator(\'AUTO\')">Scan</button></div><div class="op3Actions"><button class="op3Btn yellow" onclick="op3ScanOperator(\'PAUSA\')">Pausa</button><button class="op3Btn green" onclick="op3ScanOperator(\'RIENTRO\')">Rientro</button><button class="op3Btn red" onclick="op3ScanOperator(\'USCITA\')">Uscita</button><button class="op3Btn ghost" onclick="op3ManagerEditPunch()">Manager</button></div><div class="op3StatusList"></div><div class="op3Hint"><b>Logica:</b> turno programmato = previsione, QR = realtà, manager = correzione finale.</div>';side.insertBefore(panel,side.firstChild);var input=panel.querySelector('#op3ScanInput');input.addEventListener('keydown',function(e){if(e.key==='Enter')window.op3ScanOperator('AUTO')});renderPanel()}
  function enhanceWorkerCards(){var ws=ensureCodes();document.querySelectorAll('.turniCard').forEach(function(card){if(card.dataset.op3Card)return;var nameEl=card.querySelector('.turniName');if(!nameEl)return;var name=(nameEl.textContent||'').trim();var w=ws.find(function(x){return String(x.name||x.nome||'').trim()===name});if(!w)return;card.dataset.op3Card='1';var top=card.querySelector('.turniWorkerTop');if(top&&!card.querySelector('.op3WorkerCode'))nameEl.insertAdjacentHTML('beforeend',' <span class="op3WorkerCode">'+esc(w.opCode||opCode(w))+'</span>');var actions=card.querySelector('.turniActions');if(actions&&!card.querySelector('.op3PrintBtn')){var b=document.createElement('button');b.className='turniBtn ghost op3PrintBtn';b.textContent='Card QR';b.onclick=function(ev){ev.stopPropagation();window.op3OpenCard(w.id)};actions.appendChild(b)}})}
  var oldRender=window.renderTurniBericht;if(typeof oldRender==='function'&&!oldRender.__op3Wrapped){var rr=function(){var r=oldRender.apply(this,arguments);setTimeout(function(){injectPanel();enhanceWorkerCards();renderPanel()},120);return r};rr.__op3Wrapped=true;window.renderTurniBericht=rr}
  setInterval(function(){injectPanel();enhanceWorkerCards();renderPanel()},1600);setTimeout(function(){injectPanel();enhanceWorkerCards();renderPanel()},800);
})();


(function(){
  if(window.__op4PayrollBerichtComplete)return; window.__op4PayrollBerichtComplete=true;
  var EVENT_KEY='zlina_operator_events_op4_v1', AUDIT_KEY='zlina_operator_audit_op4_v1', CONTRACT_KEY='zlina_operator_contracts_v25', PUNCH_KEY='zlina_operator_timeclock_punches_v1';
  var currentWorkerId=null, currentTab='payroll';
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function load(k,d){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function workers(){try{return window.turniLoadWorkers?window.turniLoadWorkers():JSON.parse(localStorage.getItem('marina_workers_v1')||'[]')}catch(e){return []}}
  function shifts(){try{return JSON.parse(localStorage.getItem('marina_shift_calendar_v203')||localStorage.getItem('marina_turni_monthly_calendar_v207')||'[]')}catch(e){return []}}
  function punches(){return load(PUNCH_KEY,[])}
  function events(){return load(EVENT_KEY,[])}
  function saveEvents(v){save(EVENT_KEY,v)}
  function audit(){return load(AUDIT_KEY,[])}
  function saveAudit(v){save(AUDIT_KEY,v)}
  function nowISO(){return new Date().toISOString()}
  function isoDate(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function timeNow(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
  function ym(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
  function hmToMin(v){var p=String(v||'0:0').split(':').map(Number);return (p[0]||0)*60+(p[1]||0)}
  function minToHour(m){m=Math.round(Number(m||0));var sign=m<0?'-':'';m=Math.abs(m);var h=Math.floor(m/60), mm=m%60;return sign+h+'h '+String(mm).padStart(2,'0')+'m'}
  function decToHour(h){return minToHour(Number(h||0)*60)}
  function euro(v){return '€ '+Number(v||0).toFixed(2).replace('.',',')}
  function shiftMinutes(s){var start=s.start||s.shiftStart,end=s.end||s.shiftEnd;if(!start||!end)return Math.round((Number(s.hours)||0)*60);var a=hmToMin(start),b=hmToMin(end);var m=b-a;if(m<0)m+=1440;return m}
  function contractFor(w){var c=load(CONTRACT_KEY,{});var own=c[w.id]||{};return {hours:Number(own.monthHours||w.contractHoursMonthly||160)||160,rate:Number(own.hourlyRate||w.hourlyRate||10)||10,shiftHours:Number(own.shiftHours||7)||7,pauseMin:Number(own.pauseMin||20)||20}}
  function monthShifts(w){var key=ym();return shifts().filter(function(s){return String(s.workerId||s.idOperaio||s.worker)==String(w.id)&&String(s.date||'').slice(0,7)===key})}
  function monthEvents(w){var key=ym();return events().filter(function(e){return String(e.workerId)===String(w.id)&&String(e.date||'').slice(0,7)===key})}
  function monthPunches(w){var key=ym();return punches().filter(function(p){return String(p.workerId)===String(w.id)&&String(p.date||String(p.at||'').slice(0,10)).slice(0,7)===key})}
  function pairedPunchMinutes(w){var p=monthPunches(w).slice().sort(function(a,b){return String(a.at).localeCompare(String(b.at))});var total=0, start=null, pauseStart=null, pauseTotal=0; p.forEach(function(x){var act=String(x.action||'').toUpperCase();var dt=new Date(x.at||((x.date||isoDate())+'T'+(x.time||'00:00')+':00'));if(act==='ENTRATA'||act==='RIENTRO'){if(act==='RIENTRO'&&pauseStart){pauseTotal+=(dt-pauseStart)/60000;pauseStart=null} if(!start)start=dt}else if(act==='PAUSA'){pauseStart=dt}else if(act==='USCITA'){if(start){total+=(dt-start)/60000;start=null;pauseStart=null}}});return Math.max(0,Math.round(total-pauseTotal))}
  function recognizedSummary(w){var c=contractFor(w), ms=monthShifts(w), ev=monthEvents(w);var scheduled=ms.filter(function(s){return !/riposo|libero|malattia|permesso|scoperto/i.test(String(s.status||''))}).reduce(function(a,s){return a+Math.max(0,shiftMinutes(s)-(Number(s.pauseMinutes)||0));},0);var punch=pairedPunchMinutes(w);var plannedFallback=scheduled||Math.round((Number(w.hoursMonth)||0)*60)||0;var worked=punch||plannedFallback;var paidPerm=ev.filter(function(e){return e.paid!==false}).reduce(function(a,e){return a+Number(e.minutes||0)},0);var unpaid=ev.filter(function(e){return e.paid===false}).reduce(function(a,e){return a+Number(e.minutes||0)},0);var recognized=worked+paidPerm;var contract=Math.round(c.hours*60);var balance=recognized-contract;var overtime=Math.max(0,balance);var shortage=Math.max(0,-balance);var pay=(recognized/60)*c.rate;return {contract:c,scheduled:scheduled,worked:worked,paidPerm:paidPerm,unpaid:unpaid,recognized:recognized,contractMin:contract,balance:balance,overtime:overtime,shortage:shortage,pay:pay,events:ev,punches:monthPunches(w),shifts:ms}}
  function findWorker(id){var ws=workers();return ws.find(function(w){return String(w.id)==String(id)})||ws[0]||{id:0,name:'Operaio',location:'',role:''}}
  function addAudit(workerId,what,reason){var a=audit();a.unshift({id:'AUD-'+Date.now(),workerId:workerId,at:nowISO(),manager:'Manager',what:what,reason:reason||''});saveAudit(a.slice(0,1000))}
  function buildOverlay(){if(document.getElementById('op4PayrollOverlay'))return;document.body.insertAdjacentHTML('beforeend','<div id="op4PayrollOverlay"><div class="op4Box"><div class="op4Head"><div><div class="op4Title" id="op4Title">OP4 PAYROLL</div><div class="op4Sub" id="op4Sub">Payroll & Bericht Export</div></div><button class="op4Close" onclick="window.op4ClosePayroll&&window.op4ClosePayroll()">Chiudi</button></div><div class="op4Body"><aside class="op4Side"><div class="op4WorkerCard"><h3 id="op4WorkerName">Operaio</h3><p id="op4WorkerMeta">Sede · ruolo</p></div><div class="op4Tabs"><button class="op4Tab active" data-op4="payroll">📄 Payroll</button><button class="op4Tab" data-op4="permessi">📋 Permessi</button><button class="op4Tab" data-op4="banca">🏦 Banca ore</button><button class="op4Tab" data-op4="bericht">🧾 Bericht</button><button class="op4Tab" data-op4="audit">🔍 Audit</button></div></aside><main class="op4Main" id="op4Main"></main></div></div></div>');document.querySelectorAll('#op4PayrollOverlay .op4Tab').forEach(function(b){b.addEventListener('click',function(){currentTab=this.dataset.op4;document.querySelectorAll('#op4PayrollOverlay .op4Tab').forEach(function(x){x.classList.toggle('active',x===b)});render()})})}
  function kpis(s){return '<div class="op4KpiGrid"><div class="op4Kpi"><span>Contratto</span><b>'+decToHour(s.contract.hours)+'</b></div><div class="op4Kpi"><span>Timbrate / lavorate</span><b>'+minToHour(s.worked)+'</b></div><div class="op4Kpi"><span>Permessi pagati</span><b>'+minToHour(s.paidPerm)+'</b></div><div class="op4Kpi '+(s.balance<0?'bad':'')+'"><span>Saldo</span><b>'+(s.balance>=0?'+':'')+minToHour(s.balance)+'</b></div><div class="op4Kpi"><span>Compenso</span><b>'+euro(s.pay)+'</b></div></div>'}
  function payrollView(w,s){return kpis(s)+'<div class="op4Panel"><h3>📄 Payroll mensile</h3><div class="op4Line"><span>Ore programmate</span><b>'+minToHour(s.scheduled)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Ore timbrate / lavorate</span><b>'+minToHour(s.worked)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Permessi riconosciuti</span><b>'+minToHour(s.paidPerm)+'</b><span class="muted">pagati</span><span></span><span></span></div><div class="op4Line"><span>Ore riconosciute</span><b>'+minToHour(s.recognized)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Contratto</span><b>'+minToHour(s.contractMin)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Straordinari</span><b>'+minToHour(s.overtime)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Mancanti</span><b>'+minToHour(s.shortage)+'</b><span></span><span></span><span></span></div></div><div class="op4Actions"><button class="op4Btn green" onclick="op4AddPermit()">+ Permesso</button><button class="op4Btn blue" onclick="op4ManagerAdjust()">Correzione manager</button><button class="op4Btn yellow" onclick="op4ShowReport()">Genera Bericht</button></div>'}
  function permitsView(w,s){var rows=s.events.map(function(e){return '<div class="op4Line"><span>'+esc(e.type)+'</span><b>'+esc(e.date)+' '+esc(e.start||'')+'-'+esc(e.end||'')+'</b><span>'+minToHour(e.minutes)+'</span><span>'+(e.paid===false?'<span class="op4Badge warn">Non pagato</span>':'<span class="op4Badge ok">Riconosciuto</span>')+'</span><button class="op4Btn red" onclick="op4DeleteEvent(\''+esc(e.id)+'\')">Elimina</button></div>'}).join('')||'<div class="op4Line"><span>Nessun permesso/evento nel mese</span><b>-</b><span></span><span></span><span></span></div>';return kpis(s)+'<div class="op4Panel"><h3>📋 Permessi straordinari</h3><div class="op4Form"><div><label>Tipo</label><select id="op4PermitType"><option>Malattia breve</option><option>Maltempo</option><option>Uscita anticipata</option><option>Entrata posticipata</option><option>Permesso personale</option><option>Visita medica</option><option>Emergenza familiare</option><option>Formazione</option><option>Altro</option></select></div><div><label>Data</label><input id="op4PermitDate" type="date" value="'+isoDate()+'"></div><div><label>Dalle</label><input id="op4PermitStart" type="time" value="'+timeNow()+'"></div><div><label>Alle</label><input id="op4PermitEnd" type="time" value="'+timeNow()+'"></div><div><label>Retribuito</label><select id="op4PermitPaid"><option value="yes">Sì, riconosciuto</option><option value="no">No</option></select></div><div class="op4Full"><label>Note</label><textarea id="op4PermitNote" placeholder="Motivo / autorizzazione manager"></textarea></div></div><div class="op4Actions"><button class="op4Btn green" onclick="op4SavePermit()">Salva permesso</button></div></div><div class="op4Panel"><h3>Storico permessi mese</h3>'+rows+'</div>'}
  function bankView(w,s){var cls=s.balance<0?'bad':(s.balance>0?'warn':'ok');return kpis(s)+'<div class="op4Panel"><h3>🏦 Banca ore</h3><div class="op4Line"><span>Saldo mese</span><b><span class="op4Badge '+cls+'">'+(s.balance>=0?'+':'')+minToHour(s.balance)+'</span></b><span></span><span></span><span></span></div><div class="op4Line"><span>Straordinari da valutare</span><b>'+minToHour(s.overtime)+'</b><span></span><span></span><span></span></div><div class="op4Line"><span>Ore mancanti</span><b>'+minToHour(s.shortage)+'</b><span></span><span></span><span></span></div><div class="op4MiniNote">Formula: ore timbrate/lavorate + permessi riconosciuti - contratto mensile.</div></div>'}
  function reportText(w,s){return 'ZLINA OPERATOR 360 - BERICHT MENSILE\n'+
'----------------------------------------\n'+
'Operaio: '+(w.name||w.nome||'-')+'\nSede: '+(w.location||w.sede||'-')+'\nRuolo: '+(w.role||w.ruolo||'-')+'\nMese: '+ym()+'\n\n'+
'Contratto: '+minToHour(s.contractMin)+'\nPaga oraria: '+euro(s.contract.rate)+'/h\n\n'+
'Ore programmate: '+minToHour(s.scheduled)+'\nOre timbrate/lavorate: '+minToHour(s.worked)+'\nPermessi riconosciuti: '+minToHour(s.paidPerm)+'\nPermessi non pagati: '+minToHour(s.unpaid)+'\nOre riconosciute: '+minToHour(s.recognized)+'\n\n'+
'Saldo ore: '+(s.balance>=0?'+':'')+minToHour(s.balance)+'\nStraordinari: '+minToHour(s.overtime)+'\nOre mancanti: '+minToHour(s.shortage)+'\nCompenso stimato: '+euro(s.pay)+'\n\n'+
'Eventi mese: '+s.events.length+'\nTimbrature mese: '+s.punches.length+'\n\n'+
'Firma Manager: ______________________\nFirma Operaio: ______________________\n'}
  function reportView(w,s){return kpis(s)+'<div class="op4Panel"><h3>🧾 Bericht operatore</h3><div class="op4Report" id="op4ReportText">'+esc(reportText(w,s))+'</div><div class="op4Actions"><button class="op4Btn green" onclick="op4PrintReport()">Stampa / PDF</button><button class="op4Btn blue" onclick="op4ExportCSV()">Excel / CSV</button><button class="op4Btn yellow" onclick="op4CopyReport()">Copia testo</button></div></div>'}
  function auditView(w,s){var rows=audit().filter(function(a){return String(a.workerId)===String(w.id)}).slice(0,30).map(function(a){return '<div class="op4Line"><span>'+new Date(a.at).toLocaleString('it-IT')+'</span><b>'+esc(a.what)+'</b><span>'+esc(a.manager||'Manager')+'</span><span>'+esc(a.reason||'')+'</span><span></span></div>'}).join('')||'<div class="op4Line"><span>Nessun audit</span><b>-</b><span></span><span></span><span></span></div>';return kpis(s)+'<div class="op4Panel"><h3>🔍 Audit modifiche manager</h3>'+rows+'</div>'}
  function render(){var w=findWorker(currentWorkerId),s=recognizedSummary(w);document.getElementById('op4Title').textContent='OP4 PAYROLL — '+(w.name||w.nome||'Operaio');document.getElementById('op4Sub').textContent=(w.location||w.sede||'-')+' · '+ym()+' · Bericht mensile';document.getElementById('op4WorkerName').textContent=w.name||w.nome||'Operaio';document.getElementById('op4WorkerMeta').textContent=(w.location||w.sede||'')+' · '+(w.role||w.ruolo||'');var html=currentTab==='permessi'?permitsView(w,s):currentTab==='banca'?bankView(w,s):currentTab==='bericht'?reportView(w,s):currentTab==='audit'?auditView(w,s):payrollView(w,s);document.getElementById('op4Main').innerHTML=html}
  window.op4OpenPayroll=function(workerId){buildOverlay();currentWorkerId=workerId||currentWorkerId||(workers()[0]&&workers()[0].id);currentTab='payroll';document.querySelectorAll('#op4PayrollOverlay .op4Tab').forEach(function(b){b.classList.toggle('active',b.dataset.op4==='payroll')});document.getElementById('op4PayrollOverlay').classList.add('show');render()}
  window.op4ClosePayroll=function(){var ov=document.getElementById('op4PayrollOverlay');if(ov)ov.classList.remove('show')}
  window.op4AddPermit=function(){currentTab='permessi';document.querySelectorAll('#op4PayrollOverlay .op4Tab').forEach(function(b){b.classList.toggle('active',b.dataset.op4==='permessi')});render()}
  window.op4SavePermit=function(){var w=findWorker(currentWorkerId);var date=document.getElementById('op4PermitDate').value||isoDate(),start=document.getElementById('op4PermitStart').value||'00:00',end=document.getElementById('op4PermitEnd').value||start;var min=hmToMin(end)-hmToMin(start);if(min<0)min+=1440;if(min<=0){alert('Orario non valido');return}var e={id:'EV-'+Date.now(),workerId:w.id,workerName:w.name||w.nome||'',type:document.getElementById('op4PermitType').value,date:date,start:start,end:end,minutes:min,paid:document.getElementById('op4PermitPaid').value!=='no',note:document.getElementById('op4PermitNote').value||'',createdAt:nowISO()};var arr=events();arr.unshift(e);saveEvents(arr.slice(0,2000));addAudit(w.id,'Permesso/evento aggiunto '+e.type, e.note);render()}
  window.op4DeleteEvent=function(id){if(!confirm('Eliminare questo evento?'))return;var w=findWorker(currentWorkerId);saveEvents(events().filter(function(e){return String(e.id)!==String(id)}));addAudit(w.id,'Evento eliminato',id);render()}
  window.op4ManagerAdjust=function(){var w=findWorker(currentWorkerId);var min=prompt('Correzione ore in minuti. Esempio +60 oppure -30','+60');if(min===null)return;var n=parseInt(String(min).replace(',','.'),10);if(!isFinite(n)||!n){alert('Valore non valido');return}var reason=prompt('Motivo correzione manager','Correzione saldo ore');if(reason===null)return;var e={id:'EV-MAN-'+Date.now(),workerId:w.id,workerName:w.name||'',type:'Correzione manager',date:isoDate(),start:'',end:'',minutes:n,paid:true,note:reason,createdAt:nowISO(),managerEdit:true};var arr=events();arr.unshift(e);saveEvents(arr.slice(0,2000));addAudit(w.id,'Correzione manager '+min+' min',reason);render()}
  window.op4ShowReport=function(){currentTab='bericht';document.querySelectorAll('#op4PayrollOverlay .op4Tab').forEach(function(b){b.classList.toggle('active',b.dataset.op4==='bericht')});render()}
  window.op4PrintReport=function(){var text=document.getElementById('op4ReportText')?document.getElementById('op4ReportText').textContent:'';var w=window.open('','_blank','width=900,height=800');w.document.write('<pre style="font-family:monospace;font-size:14px;white-space:pre-wrap">'+esc(text)+'</pre>');w.document.close();w.focus();w.print()}
  window.op4CopyReport=function(){var text=document.getElementById('op4ReportText')?document.getElementById('op4ReportText').textContent:'';navigator.clipboard&&navigator.clipboard.writeText(text);alert('Bericht copiato')}
  window.op4ExportCSV=function(){var w=findWorker(currentWorkerId),s=recognizedSummary(w);var rows=[['campo','valore'],['operaio',w.name||w.nome||''],['sede',w.location||w.sede||''],['mese',ym()],['contratto',minToHour(s.contractMin)],['paga_oraria',s.contract.rate],['programmate',minToHour(s.scheduled)],['timbrate_lavorate',minToHour(s.worked)],['permessi_riconosciuti',minToHour(s.paidPerm)],['ore_riconosciute',minToHour(s.recognized)],['saldo',minToHour(s.balance)],['straordinari',minToHour(s.overtime)],['compenso',s.pay.toFixed(2)]];var csv=rows.map(function(r){return r.map(function(x){return '"'+String(x).replace(/"/g,'""')+'"'}).join(';')}).join('\n');var blob=new Blob([csv],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='zlina_payroll_'+(w.name||'operaio')+'_'+ym()+'.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}
  function enhance(){buildOverlay();var ws=workers();document.querySelectorAll('.turniWorkerHoursLine').forEach(function(line,i){if(line.dataset.op4Payroll)return;var w=ws[i];if(!w)return;line.dataset.op4Payroll='1';var b=document.createElement('button');b.className='op4TopBtn';b.textContent='Payroll';b.onclick=function(ev){ev.stopPropagation();window.op4OpenPayroll(w.id)};line.appendChild(b)});document.querySelectorAll('.turniCard').forEach(function(card){if(card.dataset.op4Payroll)return;var nameEl=card.querySelector('.turniName');if(!nameEl)return;var name=(nameEl.textContent||'').trim().replace(/OP-\d+/,'').trim();var w=ws.find(function(x){return String(x.name||x.nome||'').trim()===name});if(!w)return;card.dataset.op4Payroll='1';var actions=card.querySelector('.turniActions');if(actions){var b=document.createElement('button');b.className='turniBtn ghost';b.textContent='Payroll';b.onclick=function(ev){ev.stopPropagation();window.op4OpenPayroll(w.id)};actions.appendChild(b)}});var side=[].slice.call(document.querySelectorAll('.turniPlannerSideBlock')).find(function(b){var h=b.querySelector('h4');return h&&/ore per operaio/i.test(h.textContent||'')});if(side&&!document.getElementById('op4PayrollSideBtn')){var btn=document.createElement('button');btn.id='op4PayrollSideBtn';btn.className='op4PayrollOpenBtn';btn.textContent='OP4 Payroll / Bericht';btn.onclick=function(){var w=workers()[0];if(w)window.op4OpenPayroll(w.id)};side.appendChild(btn)}}
  var old=window.renderTurniBericht;if(typeof old==='function'&&!old.__op4Wrapped){var wrap=function(){var r=old.apply(this,arguments);setTimeout(enhance,180);return r};wrap.__op4Wrapped=true;window.renderTurniBericht=wrap}
  setTimeout(enhance,900);setInterval(enhance,1800);
})();
