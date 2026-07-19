
const modules=[
 {id:'pos',icon:'🧾',title:'POS — Cassa',desc:'Vendita, tavoli, pagamenti e Bericht.',file:'zlina_ready_centrale_pos.html',state:'ready'},
 {id:'sala',icon:'🪑',title:'Sala Aurich',desc:'Digital Twin, Smart Table e stato tavoli.',file:'sala_aurich_os2.html',state:'ready'},
 {id:'hub',icon:'⚡',title:'Hub Charge',desc:'E-mobility, locker e sessioni tavolo/walk-in.',file:'ceo360_control_center.html?module=hub',state:'ready'},
 {id:'ceo',icon:'🧠',title:'CEO360',desc:'Controllo centrale, magazzino, vendite e operatori.',file:'ceo360_control_center.html',state:'ready'},
 {id:'kdc',icon:'🍳',title:'KDC Cucina',desc:'Ordini nuovi, preparazione e pronti.',file:'kdc_kiosk_ready_home_checked_pos.html',state:'ready'},
 {id:'cameriere',icon:'📱',title:'Cameriere',desc:'Ordini e stati tavolo da dispositivo mobile.',file:'marina_app_cameriere.html',state:'ready'},
 {id:'manager',icon:'📊',title:'Manager',desc:'Bericht e controllo operativo mobile.',file:'manager_mobile_bericht.html',state:'ready'},
 {id:'drk',icon:'🖥️',title:'DRK Monitor',desc:'Monitor ordini e stato operativo.',file:'monitor_drk_ready_home_checked_pos.html',state:'ready'}
];
const windows={};
const BUS_KEY='zlina_os2_databus_events';
function pushEvent(type,payload={}){
 let rows=[];try{rows=JSON.parse(localStorage.getItem(BUS_KEY)||'[]')}catch(e){}
 const row={id:'CORE-'+Date.now(),type,payload,createdAt:new Date().toISOString()};
 rows.unshift(row);localStorage.setItem(BUS_KEY,JSON.stringify(rows.slice(0,300)));renderBus();
 try{new BroadcastChannel('zlina_os2_core').postMessage(row)}catch(e){}
}
function openModule(m){
 const features='popup=no,resizable=yes,scrollbars=yes';
 windows[m.id]=window.open(m.file,'ZLINA_'+m.id.toUpperCase(),features);
 if(windows[m.id]){windows[m.id].focus();pushEvent('MODULE_OPENED',{module:m.id,title:m.title});}
 else alert('Il browser ha bloccato la finestra. Consenti i popup per 127.0.0.1.');
}
function closeAllModules(){Object.values(windows).forEach(w=>{try{if(w&&!w.closed)w.close()}catch(e){}});pushEvent('MODULES_CLOSED',{});}
function renderBus(){let rows=[];try{rows=JSON.parse(localStorage.getItem(BUS_KEY)||'[]')}catch(e){};document.getElementById('buslog').innerHTML=(rows.slice(0,6).map(r=>`${new Date(r.createdAt).toLocaleTimeString()} · ${r.type} · ${(r.payload&&r.payload.module)||'CORE'}`).join('<br>')||'Nessun evento');}
document.getElementById('modules').innerHTML=modules.map((m,i)=>`<article class="card" data-i="${i}"><span class="pill ${m.state}">${m.state==='ready'?'OPERATIVO':'SVILUPPO'}</span><div class="icon">${m.icon}</div><h3>${m.title}</h3><p>${m.desc}</p></article>`).join('');
document.querySelectorAll('.card').forEach(c=>c.addEventListener('click',()=>openModule(modules[+c.dataset.i])));
setInterval(()=>document.getElementById('clock').textContent=new Date().toLocaleTimeString(),1000);renderBus();pushEvent('CORE_STARTED',{version:'2.1'});
