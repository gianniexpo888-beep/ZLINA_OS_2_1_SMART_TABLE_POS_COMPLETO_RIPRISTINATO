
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
