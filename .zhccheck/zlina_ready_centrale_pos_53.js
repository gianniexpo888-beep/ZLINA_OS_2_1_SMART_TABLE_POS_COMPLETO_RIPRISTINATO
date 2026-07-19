
(function(){
  if(window.__CEO360_G21B__) return;
  window.__CEO360_G21B__ = true;

  var LS_ORD='zlina_delivery_live_orders_v21b';
  var LS_RID='zlina_delivery_live_riders_v21b';

  function read(k,f){try{return JSON.parse(localStorage.getItem(k)||'null')||f}catch(e){return f}}
  function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
  function money(n){return '€ '+Number(n||0).toFixed(2).replace('.',',')}
  function init(){
    if(!read(LS_RID,null)) save(LS_RID,[
      {id:'BK-01',name:'Paolo',status:'online',zone:'ZENTRUM',done:0,km:0,earn:0},
      {id:'BK-02',name:'Marco',status:'online',zone:'SANDHORST',done:0,km:0,earn:0}
    ]);
    if(!read(LS_ORD,null)) save(LS_ORD,[
      {id:'DELIVERY #0001',status:'PRONTO',customer:'Cliente LIVE',address:'Aurich Zentrum',zone:'ZENTRUM',total:28.50,rider:'',items:['Matjes','Radeberger']}
    ]);
  }
  function riders(){init();return read(LS_RID,[])}
  function orders(){init();return read(LS_ORD,[])}
  function badge(st){
    var cls='ceoG21Badge';
    if(st==='PRONTO') cls+=' ready';
    if(st==='ASSEGNATO'||st==='PRESA IN CARICO'||st==='IN CONSEGNA') cls+=' run';
    if(st==='CONSEGNATO') cls+=' done';
    return '<span class="'+cls+'">'+st+'</span>';
  }
  function stats(){
    var os=orders();
    return {
      riders:riders().length,
      ready:os.filter(function(o){return o.status==='PRONTO'||o.status==='ASSEGNATO'}).length,
      run:os.filter(function(o){return o.status==='PRESA IN CARICO'||o.status==='IN CONSEGNA'}).length,
      done:os.filter(function(o){return o.status==='CONSEGNATO'}).length,
      inc:os.filter(function(o){return o.status==='CONSEGNATO'}).reduce(function(s,o){return s+Number(o.total||0)},0)
    };
  }
  function tab(t,label){
    var a=(window.ceoG21Tab||'ordini')===t?' active':'';
    return '<button class="ceoG21Tab'+a+'" onclick="window.ceoG21Tab=\''+t+'\';window.ceoG21RenderIntoCEO()">'+label+'</button>';
  }
  function ordersHTML(){
    var rs=riders(), os=orders();
    if(!os.length) return '<div class="ceoG21Empty">Nessun ordine delivery.</div>';
    return os.map(function(o){
      var opts='<option value="">Scegli rider</option>'+rs.map(function(r){return '<option value="'+r.name+'" '+(o.rider===r.name?'selected':'')+'>'+r.name+' · '+r.id+'</option>'}).join('');
      return '<div class="ceoG21Order"><div class="ceoG21Top"><div><b>'+o.id+'</b><div class="ceoG21Meta">'+(o.customer||'')+' · '+(o.address||'')+'</div></div>'+badge(o.status||'PRONTO')+'</div><div class="ceoG21Meta">Totale: '+money(o.total)+' · Zona: '+(o.zone||'ZENTRUM')+'<br>Rider: '+(o.rider||'non assegnato')+'<br>Prodotti: '+((o.items||[]).join(', ')||'-')+'</div><div class="ceoG21Actions"><select onchange="window.ceoG21Assign(\''+o.id+'\',this.value)">'+opts+'</select><button onclick="window.ceoG21Status(\''+o.id+'\',\'PRESA IN CARICO\')">Presa in carico</button><button onclick="window.ceoG21Status(\''+o.id+'\',\'IN CONSEGNA\')">Naviga</button><button onclick="window.ceoG21Status(\''+o.id+'\',\'CONSEGNATO\')">Consegnato</button></div></div>';
    }).join('');
  }
  function ridersHTML(){
    return riders().map(function(r){
      return '<div class="ceoG21Order"><div class="ceoG21Top"><div><b>🛵 '+r.id+' — '+r.name+'</b><div class="ceoG21Meta">Zona: '+(r.zone||'ZENTRUM')+' · stato: '+r.status+' · consegne '+(r.done||0)+' · km '+(r.km||0)+' · guadagno '+money(r.earn||0)+'</div></div>'+badge(r.status==='online'?'PRONTO':'OFFLINE')+'</div><div class="ceoG21Actions"><button onclick="window.ceoG21Rider(\''+r.id+'\',\'online\')">Online</button><button onclick="window.ceoG21Rider(\''+r.id+'\',\'pausa\')">Pausa</button><button onclick="window.ceoG21Rider(\''+r.id+'\',\'offline\')">Offline</button></div></div>';
    }).join('');
  }
  function kdcHTML(){
    var ready=orders().filter(function(o){return o.status==='PRONTO'});
    return ready.map(function(o){return '<div class="ceoG21Order"><b>✅ '+o.id+'</b><div class="ceoG21Meta">'+(o.items||[]).join(' · ')+' · '+money(o.total)+'</div><button class="ceoG21Btn green" onclick="window.ceoG21Auto(\''+o.id+'\')">Auto assegna rider</button></div>'}).join('') || '<div class="ceoG21Empty">Nessun ordine KDC pronto.</div>';
  }
  function zonesHTML(){
    var zs=['ZENTRUM','SANDHORST','RAHE','POPENS','EXTUM','WALLE'], os=orders();
    return '<div class="ceoG21Map"></div><div class="ceoG21Zones">'+zs.map(function(z){return '<div>📍 '+z+' <b>'+os.filter(function(o){return o.zone===z}).length+'</b></div>'}).join('')+'</div>';
  }
  function body(){
    var t=window.ceoG21Tab||'ordini';
    if(t==='rider') return ridersHTML();
    if(t==='kdc') return kdcHTML();
    if(t==='zone') return zonesHTML();
    return ordersHTML();
  }
  function build(){
    var s=stats();
    return '<div class="ceoG21"><h2>🛵 Delivery Live Rider 360 — CEO360G.2.1B</h2><div class="ceoG21Kpis"><div><small>Rider</small><b>'+s.riders+'</b></div><div><small>Pronti</small><b>'+s.ready+'</b></div><div><small>In consegna</small><b>'+s.run+'</b></div><div><small>Consegnati</small><b>'+s.done+'</b></div><div><small>Incasso</small><b>'+money(s.inc)+'</b></div></div><div class="ceoG21Tabs">'+tab('ordini','Ordini')+tab('rider','Rider Manager')+tab('kdc','KDC pronti')+tab('zone','Zone')+'<button class="ceoG21Btn green" onclick="window.ceoG21Add()">+ Nuovo Delivery</button></div><div class="ceoG21Body">'+body()+'</div><div class="ceoG21Meta">Integrato diretto nel Delivery CEO360. Core POS non modificato.</div></div>';
  }

  window.ceoG21Assign=function(id,rider){save(LS_ORD,orders().map(function(o){if(o.id===id){o.rider=rider;o.status=rider?'ASSEGNATO':o.status}return o}));window.ceoG21RenderIntoCEO()};
  window.ceoG21Status=function(id,st){save(LS_ORD,orders().map(function(o){if(o.id===id){o.status=st;if(st==='IN CONSEGNA'){try{window.open('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(o.address||'Aurich Zentrum'),'_blank')}catch(e){}}if(st==='CONSEGNATO'&&o.rider){save(LS_RID,riders().map(function(r){if(r.name===o.rider){r.done=(r.done||0)+1;r.km=(r.km||0)+4;r.earn=(r.earn||0)+3.5}return r}))}}return o}));window.ceoG21RenderIntoCEO()};
  window.ceoG21Rider=function(id,st){save(LS_RID,riders().map(function(r){if(r.id===id)r.status=st;return r}));window.ceoG21RenderIntoCEO()};
  window.ceoG21Auto=function(id){var r=riders().filter(function(x){return x.status==='online'})[0]||riders()[0];window.ceoG21Assign(id,r?r.name:'')};
  window.ceoG21Add=function(){var os=orders(), n=os.length+1;os.push({id:'DELIVERY #'+String(n).padStart(4,'0'),status:'PRONTO',customer:'Cliente '+n,address:'Aurich Zentrum',zone:'ZENTRUM',total:18+n,rider:'',items:['Pommes','Pepsi']});save(LS_ORD,os);window.ceoG21RenderIntoCEO()};

  window.ceoG21RenderIntoCEO=function(){
    var titles=[].slice.call(document.querySelectorAll('h1,h2,h3,div,section'));
    var t=titles.find(function(e){return (e.textContent||'').trim()==='Delivery 360'}) || titles.find(function(e){return (e.textContent||'').indexOf('Placeholder per Rider 360')>=0});
    if(!t) return false;
    var box=t;
    for(var i=0;i<5 && box.parentElement;i++){
      if((box.textContent||'').indexOf('Placeholder per Rider 360')>=0 || (box.textContent||'').trim()==='Delivery 360'){box=box.parentElement;break}
      box=box.parentElement;
    }
    if(box){box.innerHTML=build();return true}
    return false;
  };
  document.addEventListener('click',function(){setTimeout(window.ceoG21RenderIntoCEO,80)},true);
  setInterval(window.ceoG21RenderIntoCEO,800);
})();
