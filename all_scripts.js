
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
  document.getElementById('reportPaper').textContent = buildDailyReportText('X');
  document.getElementById('reportConfirmBtn').textContent = 'Conferma';
  document.getElementById('reportOverlay').classList.add('show');
}
function openDailyZReport(){
  pendingReportType='Z';
  document.getElementById('reportPaper').textContent = buildDailyReportText('Z');
  document.getElementById('reportConfirmBtn').textContent = 'Conferma Z';
  document.getElementById('reportOverlay').classList.add('show');
}
function closeDailyReport(){
  document.getElementById('reportOverlay').classList.remove('show');
}
function confirmDailyReport(){
  if(pendingReportType==='X'){
    finanzberichtX += 1;
  }else{
    finanzberichtZ += 1;
    dailySalesTotal = 0;
  }
  closeDailyReport();
}


function openBerichtOriginal(){
  document.getElementById('berichtOriginalOverlay').classList.add('show');
  document.getElementById('berichtBottomTotal').textContent=document.getElementById('totalBox').textContent || '0,00';
}
function closeBerichtOriginal(){
  document.getElementById('berichtOriginalOverlay').classList.remove('show');
}

function clsMap(c){return c?' '+c:''}
function normalizeLabel(t){return String(t).replace(/\n/g,' ').trim()}
function updateClock(){const d=new Date();const t=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');document.getElementById('timeBox').textContent=t;const bo=document.getElementById('berichtOriginalTime');if(bo)bo.textContent=t}

function marinaMenuImageUrl(url){return String(url||'').replace(/"/g,'%22').replace(/\)/g,'%29')}
function marinaApplyMenuImage(el,img){if(!el||!img)return;el.classList.add('has-menu-image');var bg='linear-gradient(180deg, rgba(0,0,0,.18), rgba(0,0,0,.48)), url("'+marinaMenuImageUrl(img)+'")';el.style.setProperty('background-image',bg,'important');el.style.setProperty('background-size','cover','important');el.style.setProperty('background-position','center','important');el.style.setProperty('background-repeat','no-repeat','important')}
function marinaGetCategoryImage(cat){try{return(window.marinaInventoryCategoryImage?window.marinaInventoryCategoryImage(cat):null)||null}catch(e){return null}}
function marinaGetProductImage(label,cat){try{return(window.marinaInventoryProductImageForMenu?window.marinaInventoryProductImageForMenu(label,cat):null)||null}catch(e){return null}}
function renderCats(){const p=document.getElementById('catPanel');p.innerHTML='';CATS.forEach(c=>{const d=document.createElement('div');d.className='btn '+c.cls+(c.id===current?' active':'');const img=(c.id==='ABHOL_CAT')?(window.MARINA_BERICHT_FIXED_IMAGE||''):marinaGetCategoryImage(c.id);if(c.id==='ABHOL_CAT'){d.innerHTML='Bericht';d.classList.add('berichtCat');marinaApplyMenuImage(d,img);d.onclick=()=>openBerichtOriginal()}else{d.innerHTML=c.label;marinaApplyMenuImage(d,img);d.onclick=()=>selectCategory(c.id)}p.appendChild(d)})}
function renderGrid(){const g=document.getElementById('itemGrid');g.innerHTML='';const items=LAYOUTS[current]||[];for(let i=0;i<35;i++){const spec=items[i]||['',''];const text=spec[0]||'';const cls=spec[1]||'';const c=document.createElement('div');c.className='item'+clsMap(cls);c.innerHTML=String(text).replace(/\n/g,'<br>');if(text){if(window.marinaAdminIsMenuHidden&&window.marinaAdminIsMenuHidden(text,current)){c.className+=' hidden-pos-item';c.innerHTML=''}else{marinaApplyMenuImage(c,marinaGetProductImage(text,current));c.onclick=()=>addToComanda(text)}}g.appendChild(c)}}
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
function selectCategory(id){if(id==='ABHOL_CAT'){assignAbhol();return}current=id;if(id==='PIZZA'){addBasePizza('PIZZA',11);openPizzaAuswahl('PIZZA')}if(id==='PIZZA_MINI'){addBasePizza('Pizza mini',8);openPizzaAuswahl('PIZZA_MINI')}renderCats();renderGrid()}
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

    const tableKey = abholNumber ? ('ABHOL ' + abholNumber) : (togoMode ? 'TOGO' : 'KASSE');
    const orderType = (abholNumber || togoMode) ? 'takeaway' : 'dine';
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



// =========================================================
// ZLINA OS 2.0 — POS LINK STEP 3
// Ponte vendita reale POS -> ZLINA DATA BUS / Product Identity
// Non modifica lo scarico magazzino esistente: aggiunge solo evento CORE.
// =========================================================
(function(){
  if(window.ZLINA_POS_LINK_STEP3) return;
  window.ZLINA_POS_LINK_STEP3 = true;
  const BUS_KEY='zlina_os2_databus_events_v1';
  const STOCK_KEY='zlina_os2_product_stock_v1';
  const PRODUCT_KEY='zlina_os2_product_identity_v1';
  const DEFAULT_PRODUCTS = {
    'FIS-001':{name:'Matjes Fischbrötchen',category:'Fischbrötchen',lab:'LAB-003',price:5,cost:2,base:42,min:12},
    'FIS-002':{name:'Stremellachs Fischbrötchen',category:'Fischbrötchen',lab:'LAB-003',price:6,cost:2.5,base:30,min:8},
    'FIS-003':{name:'Fischfrikadelle Fischbrötchen',category:'Fischbrötchen',lab:'LAB-002',price:6,cost:2.5,base:40,min:10},
    'BUR-001':{name:'Star Burger',category:'Burger',lab:'LAB-002',price:6,cost:2.5,base:40,min:10},
    'BUR-002':{name:'Double Star Burger',category:'Burger',lab:'LAB-002',price:8,cost:3.5,base:30,min:8},
    'BUR-003':{name:'Star Chicken',category:'Burger',lab:'LAB-002',price:5.5,cost:2,base:40,min:10},
    'HOT-001':{name:'Hähnchenfilet paniert mit Pommes',category:'Piatti caldi',lab:'LAB-001',price:12.5,cost:3.5,base:40,min:10},
    'HOT-002':{name:'Jägerschnitzel mit Pommes/Kringel',category:'Piatti caldi',lab:'LAB-001',price:14.5,cost:4,base:40,min:10},
    'HOT-003':{name:'Ungarisches Schnitzel mit Pommes/Kringel',category:'Piatti caldi',lab:'LAB-001',price:14.5,cost:4,base:40,min:10},
    'HOT-004':{name:'Backfisch mit Pommes',category:'Piatti caldi',lab:'LAB-001',price:14.5,cost:4,base:64,min:12},
    'HOT-005':{name:'Cosciotto con patate',category:'Piatti caldi',lab:'LAB-005',price:12.5,cost:3.5,base:40,min:10},
    'HOT-006':{name:'Backfisch mit Gemüse',category:'Piatti caldi',lab:'LAB-001',price:14.5,cost:4,base:64,min:12},
    'HOT-007':{name:'Schnitzel mit Kartoffelsalat',category:'Piatti caldi',lab:'LAB-001',price:13.5,cost:3.5,base:40,min:10},
    'HOT-008':{name:'2 Spiedini di pollo mit Pommes',category:'Piatti caldi',lab:'LAB-002',price:13.5,cost:3.5,base:40,min:10},
    'BK-001':{name:'Backkartoffel mit Spiedino',category:'Backkartoffel',lab:'LAB-005',price:11.5,cost:3,base:40,min:10},
    'BK-002':{name:'Backkartoffel mit Matjes',category:'Backkartoffel',lab:'LAB-003',price:11.5,cost:3,base:40,min:10},
    'BK-003':{name:'Backkartoffel mit Stremellachs',category:'Backkartoffel',lab:'LAB-003',price:12.5,cost:4.5,base:30,min:8},
    'BK-004':{name:'Backkartoffel mit Marinierter Lachs',category:'Backkartoffel',lab:'LAB-003',price:12.5,cost:4.5,base:30,min:8},
    'SNK-001':{name:'Fish Frikadelle Teller',category:'Piatti caldi',lab:'LAB-002',price:13.5,cost:4,base:80,min:15},
    'SNK-002':{name:'Frikadelle Senf Pommes Mayo',category:'Piatti caldi',lab:'LAB-002',price:9.5,cost:3,base:80,min:15},
    'SNK-003':{name:'Nuggets mit Pommes',category:'Piatti caldi',lab:'LAB-001',price:6.5,cost:2.5,base:96,min:20},
    'SNK-004':{name:'Stick pollo croccanti mit Pommes',category:'Piatti caldi',lab:'LAB-005',price:6.5,cost:2.5,base:40,min:10},
    'SNK-005':{name:'ZLINA Box',category:'Piatti caldi',lab:'LAB-005',price:9,cost:3,base:40,min:10}
  };
  function norm(v){return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();}
  function productDb(){try{const raw=localStorage.getItem(PRODUCT_KEY); if(raw){const d=JSON.parse(raw); if(Array.isArray(d.products)) return d.products;}}catch(e){} return Object.keys(DEFAULT_PRODUCTS).map(id=>Object.assign({id},DEFAULT_PRODUCTS[id]));}
  function findByExact(label){const n=norm(label); return productDb().find(p=>norm(p.name)===n || norm(p.id)===n);}
  function mapLabelToProduct(label){
    const direct=findByExact(label); if(direct) return direct;
    const n=norm(label);
    // ordine specifico prima dei casi generici
    const rules=[
      ['double star', 'BUR-002'], ['star chicken','BUR-003'], ['star burger','BUR-001'],
      ['stremellachs','FIS-002'], ['strimelacks','FIS-002'], ['stremel','FIS-002'], ['lachs fischbrotchen','FIS-002'],
      ['matjes','FIS-001'], ['fish frikadelle teller','SNK-001'], ['fischfrikadelle','FIS-003'], ['fish frikadelle','FIS-003'],
      ['hahnchenfilet','HOT-001'], ['haehnchenfilet','HOT-001'], ['pollo impanato','HOT-001'],
      ['jager','HOT-002'], ['jaeger','HOT-002'], ['ungar','HOT-003'], ['hungar','HOT-003'],
      ['backfisch gemuse','HOT-006'], ['backfish gemuse','HOT-006'], ['backfisch pommes','HOT-004'], ['backfish pommes','HOT-004'], ['backfisch','HOT-004'], ['backfish','HOT-004'],
      ['cosciotto','HOT-005'], ['schnitzel kartoffelsalat','HOT-007'], ['kartoffelsalat','HOT-007'],
      ['spiedini','HOT-008'], ['backkartoffel spiedino','BK-001'], ['backkartoffel matjes','BK-002'], ['backkartoffel stremellachs','BK-003'], ['marinierter lachs','BK-004'],
      ['frikadelle senf','SNK-002'], ['nuggets','SNK-003'], ['nagges','SNK-003'], ['chicken sticks','SNK-004'], ['stick pollo','SNK-004'], ['zlina box','SNK-005']
    ];
    for(const r of rules){ if(n.indexOf(r[0])>=0){ const id=r[1]; const p=productDb().find(x=>x.id===id); return p||Object.assign({id},DEFAULT_PRODUCTS[id]); } }
    // pizze e dessert: usa product db per ricerca parziale
    const db=productDb();
    const partial=db.find(p=>{const pn=norm(p.name); return n && (pn.indexOf(n)>=0 || n.indexOf(pn)>=0);});
    return partial||null;
  }
  function readEvents(){try{const x=JSON.parse(localStorage.getItem(BUS_KEY)||'[]'); return Array.isArray(x)?x:[];}catch(e){return [];}}
  function writeEvents(rows){try{localStorage.setItem(BUS_KEY,JSON.stringify(rows.slice(-800)));}catch(e){}}
  function readStock(){try{return JSON.parse(localStorage.getItem(STOCK_KEY)||'{}')||{};}catch(e){return {};}}
  function writeStock(map){try{localStorage.setItem(STOCK_KEY,JSON.stringify(map));}catch(e){}}
  function today(){const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function emitSale(product, qty, saleRef){
    if(!product || !product.id) return false;
    qty=Number(qty||1)||1;
    const stock=readStock();
    const def=DEFAULT_PRODUCTS[product.id]||{};
    const st=stock[product.id]||{productId:product.id,current:def.base||30,min:def.min||8,unit:'pz',dailyAvg:Math.max(3,Math.round((def.base||30)/5)),updatedAt:new Date().toISOString()};
    st.current=Math.max(0,Number(st.current||0)-qty); st.updatedAt=new Date().toISOString(); stock[product.id]=st; writeStock(stock);
    const price=Number(product.price||def.price||0), cost=Number(product.cost||def.cost||0);
    const ev={id:'BUS-'+Date.now()+'-'+Math.floor(Math.random()*9999),type:'SALE',createdAt:new Date().toISOString(),day:today(),payload:{productId:product.id,name:product.name||def.name||product.id,category:product.category||def.category||'',lab:product.lab||def.lab||'',qty:qty,revenue:price*qty,foodCost:cost*qty,source:'POS LINK STEP 3',saleRef:saleRef||''}};
    const rows=readEvents(); rows.push(ev); writeEvents(rows);
    try{localStorage.setItem('zlina_os2_databus_ping',String(Date.now()));}catch(e){}
    return true;
  }
  window.ZLINA_POS_LINK_EMIT_CART=function(cartLines, saleRef){
    try{
      const counts={};
      (cartLines||[]).forEach(function(item){
        const p=mapLabelToProduct(item.label||item.name||item.inventorySku||item.sku||'');
        if(!p) return;
        counts[p.id]=counts[p.id]||{p:p,qty:0}; counts[p.id].qty += 1;
      });
      Object.keys(counts).forEach(id=>emitSale(counts[id].p, counts[id].qty, saleRef));
      const n=Object.keys(counts).length;
      if(n) console.log('[ZLINA POS LINK] eventi Data Bus:', n, saleRef);
      return n;
    }catch(e){console.log('[ZLINA POS LINK] errore',e); return 0;}
  };
})();

function confirmIncassoBar(){
  const saleRef = marinaCurrentSaleRefDone || ('POS-' + Date.now());
  const __zlSync = pushOrderToZlinaAll();
  marinaEnsureScaricoVendita(saleRef);
  try{ if(window.ZLINA_POS_LINK_EMIT_CART) window.ZLINA_POS_LINK_EMIT_CART(cart.slice(), saleRef); }catch(e){ console.log('ZLINA POS LINK non riuscito', e); }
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
      return (p && imgs[String(p.sku||'')]) || imgs[key] || null;
    }catch(e){ return null; }
  }
  function categoryImage(raw){ return categoryImages()[String(raw||'')] || null; }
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
    reader.onload = function(ev){ const img = new Image(); img.onload = function(){ const maxW=900,maxH=520; let w=img.width||maxW,h=img.height||maxH; const sc=Math.min(1,maxW/Math.max(1,w),maxH/Math.max(1,h)); w=Math.max(1,Math.round(w*sc)); h=Math.max(1,Math.round(h*sc)); const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h; canvas.getContext('2d').drawImage(img,0,0,w,h); cb(canvas.toDataURL('image/jpeg',.76)); }; img.onerror=function(){toast('Immagine non valida')}; img.src=ev.target.result; };
    reader.readAsDataURL(file);
  }
  function updateProductImagePreview(){ const box=$('zl-img-product-preview'); if(!box)return; const sku=$('zl-img-product-select')?$('zl-img-product-select').value:''; const img=sku?productImages()[sku]:''; box.innerHTML=img?`<img src="${img}" alt="preview">`:'Nessuna immagine prodotto'; }
  function updateCategoryImagePreview(){ const box=$('zl-img-category-preview'); if(!box)return; const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; const img=raw?categoryImages()[raw]:''; box.innerHTML=img?`<img src="${img}" alt="preview">`:'Nessuna immagine categoria'; }
  function renderImageManagers(all){
    all=all||products(); const catSel=$('zl-img-category-select');
    if(catSel){ const cur=catSel.value; const cats=(typeof CATS!=='undefined'?CATS:[]).filter(c=>c.id!=='ABHOL_CAT'); catSel.innerHTML='<option value="">Categoria POS</option>'+cats.map(c=>`<option value="${esc(c.id)}">${esc(String(c.label||c.id).replace(/<br\s*\/?\>/gi,' '))}</option>`).join(''); if(cur)catSel.value=cur; updateCategoryImagePreview(); }
    const prodSel=$('zl-img-product-select');
    if(prodSel){ const cur=prodSel.value; const rows=all.slice().sort((a,b)=>String(a.category||'').localeCompare(String(b.category||''))||String(a.name||'').localeCompare(String(b.name||''))); prodSel.innerHTML='<option value="">Prodotto / SKU</option>'+rows.map(p=>`<option value="${esc(p.sku)}">${esc(p.sku)} - ${esc(p.name)}${p.menuCategory?' ('+esc(p.menuCategory)+')':''}</option>`).join(''); if(cur)prodSel.value=cur; updateProductImagePreview(); }
  }
  function saveSelectedProductImage(file){ const sku=$('zl-img-product-select')?$('zl-img-product-select').value:''; if(!sku){toast('Seleziona prima un prodotto');return;} compressImageFile(file,function(data){const imgs=productImages(); imgs[sku]=data; setProductImages(imgs); localStorage.setItem('marina_inventory_ping',String(Date.now())); updateProductImagePreview(); renderGrid(); toast('Immagine prodotto salvata');}); }
  function saveSelectedCategoryImage(file){ const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; if(!raw){toast('Seleziona prima una categoria');return;} compressImageFile(file,function(data){const imgs=categoryImages(); imgs[raw]=data; setCategoryImages(imgs); localStorage.setItem('marina_inventory_ping',String(Date.now())); updateCategoryImagePreview(); renderCats(); toast('Immagine categoria salvata');}); }
  window.clearInventoryProductImage=function(){ const sku=$('zl-img-product-select')?$('zl-img-product-select').value:''; if(!sku){toast('Seleziona prima un prodotto');return;} const imgs=productImages(); delete imgs[sku]; setProductImages(imgs); updateProductImagePreview(); renderGrid(); toast('Immagine prodotto rimossa'); };
  window.clearInventoryCategoryImage=function(){ const raw=$('zl-img-category-select')?$('zl-img-category-select').value:''; if(!raw){toast('Seleziona prima una categoria');return;} const imgs=categoryImages(); delete imgs[raw]; setCategoryImages(imgs); updateCategoryImagePreview(); renderCats(); toast('Immagine categoria rimossa'); };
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
  window.marinaInventoryRenderAll = renderAll;
  window.zlInvRenderAll = renderAll;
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


