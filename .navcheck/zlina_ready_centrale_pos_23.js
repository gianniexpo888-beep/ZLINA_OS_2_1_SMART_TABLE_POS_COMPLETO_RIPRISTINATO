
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
