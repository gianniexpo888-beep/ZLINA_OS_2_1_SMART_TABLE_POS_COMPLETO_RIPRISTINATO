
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
  const url = 'zhc_monitor.html';
  if (__zmcWin && !__zmcWin.closed) {
    __zmcWin.focus();
    return;
  }
  __zmcWin = window.open(url, 'ZHC_MONITOR', 'width=1400,height=900');
  if (__zmcWin) __zmcWin.focus();
}
