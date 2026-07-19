
(function(){
  if(window.__HUB_MONGO_PRIMARY__) return;
  function enableHubScroll(){
    document.documentElement.style.overflowY = "auto";
    document.body.style.overflowY = "auto";
    document.body.style.height = "auto";
    var hub = document.getElementById("hubChargeSection");
    if(hub){
      hub.style.overflow = "visible";
      hub.style.minHeight = "1500px";
      hub.style.paddingBottom = "140px";
    }
  }
  document.addEventListener("DOMContentLoaded", enableHubScroll);
  const oldShow = window.showHubCharge;
  window.showHubCharge = function(){
    if(typeof oldShow === "function") oldShow();
    enableHubScroll();
  };
})();
