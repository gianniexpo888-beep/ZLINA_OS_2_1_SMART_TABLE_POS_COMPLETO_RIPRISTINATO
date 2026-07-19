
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
