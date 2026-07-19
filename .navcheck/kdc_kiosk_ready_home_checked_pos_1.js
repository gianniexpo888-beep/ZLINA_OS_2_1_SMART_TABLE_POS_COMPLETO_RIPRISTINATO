
    const CFG = {
      keyServerUrl: 'kdc_server_url',
      defaultServerUrl: location.protocol === 'file:' ? 'http://127.0.0.1:8080' : location.origin,
      fallbackLocalStorageKey: 'zlina_kds',
      station: 'kitchen',
      deviceName: 'KDC-MARINA-CUCINA-1'
    };

    const state = {
      orders: [],
      soundEnabled: false,
      online: false,
      mutating: false,
      signature: '',
      timer: null,
      socket: null
    };

    const $ = s => document.querySelector(s);

    function serverUrl(){ return localStorage.getItem(CFG.keyServerUrl) || CFG.defaultServerUrl; }
    function setServerUrl(v){ localStorage.setItem(CFG.keyServerUrl, v); }
    function safeParse(v, fb){ try { return JSON.parse(v); } catch(e){ return fb; } }

    function normalizeStatus(status){
      const s = String(status || '').trim().toLowerCase();
      if (['new', 'nuovo', 'nuova'].includes(s)) return 'new';
      if (['preparing', 'in preparazione', 'preparazione'].includes(s)) return 'preparing';
      if (['ready', 'pronto', 'pronta'].includes(s)) return 'ready';
      if (['served', 'done', 'servito', 'servita', 'completato'].includes(s)) return 'served';
      return 'new';
    }

    function normalizeOrder(order){
      return {
        ...order,
        status: normalizeStatus(order?.status),
        lines: Array.isArray(order?.lines) ? order.lines : [],
        note: order?.note || order?.notes || '',
        urgent: !!order?.urgent
      };
    }

    function mergeIntoLocalStorageKitchen(updatedOrder){
      const key = CFG.fallbackLocalStorageKey;
      const all = safeParse(localStorage.getItem(key) || '[]', []);
      const idx = all.findIndex(o => String(o.id) === String(updatedOrder.id));
      const normalized = normalizeOrder(updatedOrder);
      if (idx === -1) all.push(normalized);
      else all[idx] = { ...all[idx], ...normalized };
      localStorage.setItem(key, JSON.stringify(all));
      try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    }

    function removeFromLocalStorageKitchen(orderId){
      const key = CFG.fallbackLocalStorageKey;
      let all = safeParse(localStorage.getItem(key) || '[]', []);
      all = all.filter(o => String(o.id) !== String(orderId));
      localStorage.setItem(key, JSON.stringify(all));
      try{ window.dispatchEvent(new Event('storage')); }catch(e){}
    }

    function showToast(msg, type='info', duration=2600){
      const d = document.createElement('div');
      d.className = 'toast ' + type;
      d.textContent = msg;
      $('#toasts').appendChild(d);
      setTimeout(()=> d.remove(), duration);
    }

    function setNetBadge(online){
      const el = $('#netBadge');
      state.online = !!online;
      el.textContent = online ? 'ONLINE' : 'OFFLINE';
      el.classList.toggle('online', !!online);
    }

    function formatPrice(n){
      return "€ " + Number(n || 0).toFixed(2).replace('.', ',');
    }

    function timeDiff(ts){
      const now = Date.now();
      const order = new Date(ts || now).getTime();
      const mins = Math.max(0, Math.floor((now - order)/60000));
      const hrs = Math.floor(mins/60);
      return { mins, text: hrs > 0 ? `${hrs}h ${mins%60}m` : `${mins}m` };
    }

    function orderSource(order){
      if(order.type === 'takeaway') return {cls:'takeaway', txt:'Takeaway'};
      if(order.station === 'bar') return {cls:'bar', txt:'Bar'};
      return {cls:'', txt:'Cucina'};
    }

    function isKitchenOrder(order){
      if(!order) return false;
      if(order.station) return order.station === 'kitchen';
      return true;
    }

    async function fetchJSON(path, options={}){
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 900);
      try{
        const res = await fetch(serverUrl() + path, {
          headers:{'Content-Type':'application/json'},
          signal: controller.signal,
          ...options
        });
        if(!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
      } finally {
        clearTimeout(timeout);
      }
    }

    function loadOrdersFromLocal(){
      // v14.2: legge sia lo storage storico zlina_kds sia il canale diretto KDC.
      const a = safeParse(localStorage.getItem(CFG.fallbackLocalStorageKey) || '[]', []);
      const b = safeParse(localStorage.getItem('kdc_orders_v142') || '[]', []);
      const map = new Map();
      [...(Array.isArray(a)?a:[]), ...(Array.isArray(b)?b:[])].forEach(o => {
        if(!o) return;
        map.set(String(o.id || (o.table+'-'+o.createdAt)), o);
      });
      const nextOrders = Array.from(map.values()).filter(isKitchenOrder).map(normalizeOrder);
      const signature = JSON.stringify(nextOrders);
      if(signature === state.signature) return;
      state.orders = nextOrders;
      state.signature = signature;
      setNetBadge(false);
      render();
    }

    async function loadOrders(preferLocal=false){
      if(state.mutating) return;
      // Se stai lavorando da file://, NON aspettare il server: leggi subito localStorage.
      // Questo elimina il ritardo tipico da timeout fetch (15-20 secondi).
      if(preferLocal || location.protocol === 'file:'){
        loadOrdersFromLocal();
        return;
      }
      try{
        const data = await fetchJSON('/api/kds/orders?station=' + encodeURIComponent(CFG.station));
        const list = Array.isArray(data.orders) ? data.orders : [];
        const nextOrders = list.filter(isKitchenOrder).map(normalizeOrder);
        const signature = JSON.stringify(nextOrders);
        setNetBadge(true);
        if(signature !== state.signature){
          state.orders = nextOrders;
          state.signature = signature;
          render();
        }
      }catch(e){
        loadOrdersFromLocal();
      }
    }

    async function patchOrder(orderId, patch){
      const idx = state.orders.findIndex(o => String(o.id) === String(orderId));
      if (idx === -1) return false;
      state.mutating = true;

      const localPatched = {
        ...state.orders[idx],
        ...patch,
        status: normalizeStatus(patch.status ?? state.orders[idx].status),
        updatedAt: new Date().toISOString()
      };

      state.orders[idx] = localPatched;
      state.signature = JSON.stringify(state.orders);
      mergeIntoLocalStorageKitchen(localPatched);
      render();

      try{
        await fetchJSON('/api/kds/orders/' + encodeURIComponent(orderId), {
          method:'PATCH',
          body: JSON.stringify({
            ...patch,
            status: normalizeStatus(patch.status ?? state.orders[idx].status),
            updatedAt: localPatched.updatedAt,
            device: CFG.deviceName,
            station: CFG.station
          })
        });
        setNetBadge(true);
        state.mutating = false;
        await loadOrders();
        return true;
      }catch(e){
        setNetBadge(false);
        state.mutating = false;
        return true;
      }
    }

    async function deleteOrder(orderId){
      state.orders = state.orders.filter(o => String(o.id) !== String(orderId));
      state.signature = JSON.stringify(state.orders);
      removeFromLocalStorageKitchen(orderId);
      render();

      try{
        await fetchJSON('/api/kds/orders/' + encodeURIComponent(orderId), {method:'DELETE'});
        setNetBadge(true);
        return true;
      }catch(e){
        setNetBadge(false);
        return true;
      }
    }

    function actionNext(status){
      const s = normalizeStatus(status);
      if(s === 'new') return 'preparing';
      if(s === 'preparing') return 'ready';
      if(s === 'ready') return 'served';
      return 'served';
    }

    function actionLabel(status){
      const s = normalizeStatus(status);
      if(s === 'new') return 'Inizia';
      if(s === 'preparing') return 'Pronto';
      if(s === 'ready') return 'Servito';
      return 'Servito';
    }

    function statusLabel(status){
      const s = normalizeStatus(status);
      if(s === 'new') return 'Nuovo';
      if(s === 'preparing') return 'In preparazione';
      if(s === 'ready') return 'Pronto';
      return 'Servito';
    }

    function cardHTML(order){
      const t = timeDiff(order.createdAt);
      const overdue = t.mins > 30 && normalizeStatus(order.status) !== 'ready';
      const src = orderSource(order);
      const lines = Array.isArray(order.lines) ? order.lines : [];
      return `
        <div class="card ${normalizeStatus(order.status)} ${order.urgent ? 'urgent' : ''}" data-id="${order.id}" data-testid="kdc-order-${String(order.id).replace(/[^a-zA-Z0-9-]/g,'-')}-card">
          <div class="card-header">
            <div>
              <div class="card-id">${order.id || ''}</div>
              <div class="card-title">${order.label || order.table || 'Ordine'}</div>
              <div class="card-time">${new Date(order.createdAt || Date.now()).toLocaleTimeString()} • ${statusLabel(order.status)}</div>
            </div>
            <div class="actions">
              <button class="mini btn-urgent" data-testid="kdc-order-${String(order.id).replace(/[^a-zA-Z0-9-]/g,'-')}-urgent-button">Urgenza</button>
              <button class="mini btn-detail" data-testid="kdc-order-${String(order.id).replace(/[^a-zA-Z0-9-]/g,'-')}-detail-button">Dettagli</button>
              <button class="mini btn-next" data-testid="kdc-order-${String(order.id).replace(/[^a-zA-Z0-9-]/g,'-')}-next-button">${actionLabel(order.status)}</button>
            </div>
          </div>
          ${order.note ? `<div class="note">⚠️ ${order.note}</div>` : ''}
          <div>
            ${lines.map(line => `
              <div class="item">
                <div><span class="qty">${Number(line.qty||1)}x</span>${line.name || '-'}</div>
                <div>${formatPrice((line.price||0) * (line.qty||1))}</div>
              </div>
              ${line.notes ? `<div class="item-notes">Note: ${line.notes}</div>` : ''}
            `).join('')}
          </div>
          <div class="footer">
            <div class="timer ${overdue ? 'overdue' : ''}">${t.text}</div>
            <div class="source ${src.cls}">${src.txt}</div>
          </div>
        </div>
      `;
    }

    function renderColumn(el, orders, emptyText){
      if(!orders.length){
        el.innerHTML = `<div class="empty">${emptyText}</div>`;
        return;
      }
      el.innerHTML = orders.map(cardHTML).join('');
    }

    function attachCardEvents(){
      document.querySelectorAll('.card').forEach(card => {
        const id = card.dataset.id;
        const order = state.orders.find(o => String(o.id) === String(id));

        card.querySelector('.btn-detail').onclick = () => { if(order) openModal(order); };
        card.querySelector('.btn-urgent').onclick = async (e) => {
          e.stopPropagation();
          if(!order) return;
          const urgent = !order.urgent;
          await patchOrder(id, {urgent});
          showToast(urgent ? `⚠️ ${id} segnato urgente` : `ℹ️ ${id} urgenza rimossa`, urgent ? 'error' : 'info');
        };
        card.querySelector('.btn-next').onclick = async (e) => {
          e.stopPropagation();
          const visibleStatus = card.classList.contains('preparing') ? 'preparing' : (card.classList.contains('ready') ? 'ready' : 'new');
          const next = actionNext(order?.status || visibleStatus);
          if(order){
            await patchOrder(id, {status: next});
          }else{
            try{
              await fetchJSON('/api/kds/orders/' + encodeURIComponent(id), {method:'PATCH',body:JSON.stringify({status:next,updatedAt:new Date().toISOString(),device:CFG.deviceName,station:CFG.station})});
              await loadOrders();
            }catch(error){setNetBadge(false)}
          }
          showToast(`🔄 ${id} → ${statusLabel(next)}`, 'success');
        };
      });
    }

    function renderStats(newOrders, preparing, ready, served){
      $('#statNew').textContent = newOrders.length;
      $('#statPreparing').textContent = preparing.length;
      $('#statReady').textContent = ready.length;
      $('#statServed').textContent = served.length;
      $('#statUrgent').textContent = state.orders.filter(o => o.urgent).length;

      $('#countNew').textContent = newOrders.length;
      $('#countPreparing').textContent = preparing.length;
      $('#countReady').textContent = ready.length;
      document.title = `(${newOrders.length + preparing.length}) KDC Marina Official`;
    }

    function render(){
      const newOrders = state.orders.filter(o => normalizeStatus(o.status) === 'new');
      const preparing = state.orders.filter(o => normalizeStatus(o.status) === 'preparing');
      const ready = state.orders.filter(o => normalizeStatus(o.status) === 'ready');
      const served = state.orders.filter(o => normalizeStatus(o.status) === 'served');

      renderColumn($('#colNew'), newOrders, 'Nessun nuovo ordine');
      renderColumn($('#colPreparing'), preparing, 'Nessun ordine in preparazione');
      renderColumn($('#colReady'), ready, 'Nessun ordine pronto');
      renderStats(newOrders, preparing, ready, served);
      attachCardEvents();
    }

    function openModal(order){
      $('#modalTitle').textContent = order.label || order.table || 'Ordine';
      const lines = Array.isArray(order.lines) ? order.lines : [];
      $('#modalBody').innerHTML = `
        <div style="display:grid;gap:8px">
          <div><strong>Stato:</strong> ${statusLabel(order.status)}</div>
          <div><strong>Creato:</strong> ${new Date(order.createdAt || Date.now()).toLocaleString()}</div>
          <div><strong>Origine:</strong> ${orderSource(order).txt}</div>
          ${order.note ? `<div><strong>Nota:</strong> ${order.note}</div>` : ''}
          <div class="modal-lines">
            ${lines.map(l => `<div class="modal-line"><div>${Number(l.qty||1)}x ${l.name || '-'}</div><div>${formatPrice((l.price||0)*(l.qty||1))}</div></div>`).join('')}
          </div>
        </div>
      `;
      $('#modalFooter').innerHTML = `
        <button class="btn warn" id="mPrep">In preparazione</button>
        <button class="btn" id="mReady">Pronto</button>
        <button class="btn alt" id="mServed">Servito</button>
        <button class="btn danger" id="mDelete">Elimina</button>
      `;
      $('#mPrep').onclick = async () => { await patchOrder(order.id, {status:'preparing'}); closeModal(); };
      $('#mReady').onclick = async () => { await patchOrder(order.id, {status:'ready'}); closeModal(); };
      $('#mServed').onclick = async () => { await patchOrder(order.id, {status:'served'}); closeModal(); };
      $('#mDelete').onclick = async () => { await deleteOrder(order.id); closeModal(); };
      $('#modalOverlay').style.display = 'flex';
    }

    function closeModal(){ $('#modalOverlay').style.display = 'none'; }

    function initAudioToggle(){
      $('#btnSound').onclick = () => {
        state.soundEnabled = !state.soundEnabled;
        $('#btnSound').textContent = state.soundEnabled ? '🔊 Suono ON' : '🔇 Suono OFF';
        showToast(state.soundEnabled ? 'Suono attivato' : 'Suono disattivato');
      };
    }

    function initControls(){
      let pointerAdvanceBusy = false;
      document.addEventListener('pointerdown', async (event) => {
        const button = event.target.closest('.btn-next');
        if(!button || pointerAdvanceBusy) return;
        const card = button.closest('.card');
        const orderId = String(card?.dataset.id || '');
        if(!orderId) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        pointerAdvanceBusy = true;
        button.disabled = true;
        const visibleStatus = card.classList.contains('preparing') ? 'preparing' : (card.classList.contains('ready') ? 'ready' : 'new');
        const next = actionNext(visibleStatus);
        try{
          await fetchJSON('/api/kds/orders/' + encodeURIComponent(orderId), {method:'PATCH',body:JSON.stringify({status:next,updatedAt:new Date().toISOString(),device:CFG.deviceName,station:CFG.station})});
          state.signature = '';
          await loadOrders();
          showToast(`${orderId} → ${statusLabel(next)}`, 'success');
        }catch(error){setNetBadge(false);button.disabled=false}
        pointerAdvanceBusy = false;
      }, true);
      document.addEventListener('click', async (event) => {
        const button = event.target.closest('.btn-next');
        if(!button) return;
        const card = button.closest('.card');
        const orderId = String(card?.dataset.id || '');
        const order = state.orders.find(item => String(item.id) === orderId);
        if(!orderId || state.mutating) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        button.disabled = true;
        const visibleStatus = card.classList.contains('preparing') ? 'preparing' : (card.classList.contains('ready') ? 'ready' : 'new');
        const next = actionNext(order?.status || visibleStatus);
        if(order){
          await patchOrder(orderId, {status: next});
        }else{
          state.mutating = true;
          try{
            await fetchJSON('/api/kds/orders/' + encodeURIComponent(orderId), {method:'PATCH',body:JSON.stringify({status:next,updatedAt:new Date().toISOString(),device:CFG.deviceName,station:CFG.station})});
            setNetBadge(true);
          }catch(e){setNetBadge(false)}
          state.mutating = false;
          await loadOrders();
        }
        showToast(`${orderId} → ${statusLabel(next)}`, 'success');
      }, true);
      const homeBtn = document.getElementById('btnHome');
      if(homeBtn) homeBtn.onclick = () => { window.location.replace('zlina_ready_centrale_pos.html'); };
      $('#btnRefresh').onclick = () => loadOrders();
      $('#btnServer').onclick = async () => {
        const current = serverUrl();
        const next = prompt('Indirizzo server KDS/POS (es. http://192.168.1.50:3000)', current);
        if(!next) return;
        setServerUrl(next.trim());
        showToast('✅ Server salvato: ' + next, 'success');
        await loadOrders();
      };
      $('#btnAcceptAll').onclick = async () => {
        const ids = state.orders.filter(o => normalizeStatus(o.status) === 'new').map(o => o.id);
        if(!ids.length){ showToast('Nessun nuovo ordine'); return; }
        for(const id of ids){ await patchOrder(id, {status:'preparing'}); }
        showToast(`👨‍🍳 ${ids.length} ordini accettati`, 'success');
      };
      $('#btnClearReady').onclick = async () => {
        const ids = state.orders.filter(o => normalizeStatus(o.status) === 'ready').map(o => o.id);
        if(!ids.length){ showToast('Nessun ordine pronto'); return; }
        for(const id of ids){ await deleteOrder(id); }
        showToast(`🗑️ ${ids.length} ordini pronti rimossi`, 'success');
      };
      $('#modalClose').onclick = closeModal;
      $('#modalOverlay').onclick = (e) => { if(e.target.id === 'modalOverlay') closeModal(); };
      window.addEventListener('storage', (e) => { if(!e.key || e.key === CFG.fallbackLocalStorageKey || e.key === 'kdc_orders_v142' || e.key === 'zlina_kds_signal') loadOrders(true); });
    }

    
    function setupLocalRealtime(){
      // Realtime locale: copiato dalla logica Zlina, ma reso più forte.
      // Funziona anche senza server e senza WebSocket.
      try{
        const bc = new BroadcastChannel('zlina_kds_sync');
        bc.onmessage = () => loadOrders(true);
        state.broadcastChannel = bc;
      }catch(e){}
      window.addEventListener('message', (e) => {
        if(e.data && (e.data.type === 'KDS_UPDATE' || e.data.type === 'zlina:kds-update')) loadOrders(true);
      });
      window.addEventListener('focus', () => loadOrders(true));
    }

    function setupRealtime(){
      if(location.protocol === 'file:') return;
      if(serverUrl() === location.origin) return;
      const s = document.createElement('script');
      s.src = serverUrl() + '/socket.io/socket.io.js';
      s.onload = () => {
        try{
          if(typeof io !== 'function') return;
          state.socket = io(serverUrl(), {transports:['websocket','polling']});
          state.socket.on('connect', () => setNetBadge(true));
          state.socket.on('disconnect', () => setNetBadge(false));
          state.socket.on('kds:update', () => loadOrders());
        }catch(e){}
      };
      document.head.appendChild(s);
    }

    function startPolling(){
      state.timer = setInterval(() => loadOrders(location.protocol === 'file:'), 1200);
    }

    async function init(){
      initControls();
      initAudioToggle();
      setupLocalRealtime();
      setupRealtime();
      await loadOrders();
      startPolling();
      document.querySelectorAll('button').forEach((button,index)=>{if(!button.dataset.testid)button.dataset.testid='kdc-control-'+index+'-button'});
      ['netBadge','statNew','statPreparing','statReady','statServed','statUrgent'].forEach(id=>{const el=document.getElementById(id);if(el)el.dataset.testid='kdc-'+id.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())});
      showToast('KDC Marina Official avviato', 'success');
    }

    document.addEventListener('DOMContentLoaded', init);
  