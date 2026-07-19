
(function(){
  if(window.__HUB_MONGO_PRIMARY__) return;
  window.showHubCharge = function(){
    var hub = document.getElementById("hubChargeSection");
    if(!hub){ alert("Hub Charge non trovato"); return; }

    var parent = hub.parentElement || document.body;
    Array.from(parent.children).forEach(function(el){
      if(el === hub) return;
      if(el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
      var txt = (el.textContent || "").toLowerCase();
      var id = (el.id || "").toLowerCase();
      var cls = (el.className || "").toString().toLowerCase();
      if(id.includes("hub")) return;
      if(el.tagName === "SECTION" || id.includes("dashboard") || id.includes("product") || id.includes("data") || cls.includes("dashboard") || cls.includes("section") || txt.includes("operatori") || txt.includes("product identity") || txt.includes("data bus")){
        el.style.display = "none";
      }
    });

    hub.style.display = "block";
    hub.style.visibility = "visible";
    hub.style.opacity = "1";
    hub.style.position = "relative";
    hub.style.zIndex = "20";
    if(typeof hubRender === "function") hubRender();
    if(typeof hubOpenBox === "function") hubOpenBox(1);
    window.scrollTo(0,0);
  };

  document.addEventListener("DOMContentLoaded", function(){
    document.querySelectorAll(".zlina-hub-menu-btn").forEach(function(btn){
      btn.onclick = function(e){
        e.preventDefault();
        e.stopPropagation();
        window.showHubCharge();
        return false;
      };
    });
  });
})();
