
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
