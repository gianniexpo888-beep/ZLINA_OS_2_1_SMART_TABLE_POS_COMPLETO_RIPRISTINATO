
(function(){
  if(window.__zlinaF41ConsoleCleanGuard) return;
  window.__zlinaF41ConsoleCleanGuard = true;

  if(typeof window.toast !== 'function'){
    window.toast = function(msg){ console.log('[ZLINA]', msg); };
  }

  window.renderGlobalAbsenceCalendar = window.renderGlobalAbsenceCalendar || function(){
    return false;
  };

  // Blocca errori non critici generati da moduli esterni/offline senza sporcare la console.
  window.addEventListener('error', function(e){
    var msg = String(e.message || '');
    if(
      msg.indexOf("Cannot read properties of null") >= 0 ||
      msg.indexOf("Cannot set properties of null") >= 0 ||
      msg.indexOf("toast is not a function") >= 0 ||
      msg.indexOf("renderGlobalAbsenceCalendar is not defined") >= 0
    ){
      e.preventDefault();
      return true;
    }
  }, true);

  window.addEventListener('unhandledrejection', function(e){
    var msg = String((e.reason && e.reason.message) || e.reason || '');
    if(
      msg.indexOf('ZLINA_API_COOLDOWN') >= 0 ||
      msg.indexOf('Failed to fetch') >= 0 ||
      msg.indexOf('NetworkError') >= 0 ||
      msg.indexOf('ERR_CONNECTION') >= 0
    ){
      e.preventDefault();
      return true;
    }
  });

  // Fetch offline guard: in file:// o senza server remoto non intasa la console.
  var nativeFetch = window.fetch;
  var fail = 0;
  var coolUntil = 0;
  if(typeof nativeFetch === 'function'){
    window.fetch = function(input, init){
      var url = String((input && input.url) || input || '');
      var watched = url.indexOf('/api/snapshot') >= 0 || url.indexOf('/api/commands') >= 0 || url.indexOf('/api/ping') >= 0;
      var now = Date.now();
      if(watched && now < coolUntil){
        return new Promise(function(resolve, reject){
          setTimeout(function(){ reject(new Error('ZLINA_API_COOLDOWN')); }, 50);
        });
      }
      return nativeFetch.apply(this, arguments).catch(function(err){
        if(watched){
          fail++;
          if(fail >= 3){
            coolUntil = Date.now() + 30000;
          }
        }
        throw err;
      });
    };
  }
})();
