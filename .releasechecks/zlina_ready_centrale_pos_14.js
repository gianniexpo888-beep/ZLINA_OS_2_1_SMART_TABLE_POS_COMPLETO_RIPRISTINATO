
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
