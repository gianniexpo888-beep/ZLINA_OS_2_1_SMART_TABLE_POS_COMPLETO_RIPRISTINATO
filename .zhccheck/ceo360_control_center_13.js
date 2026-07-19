
(function(){
 if(window.__HUB_MONGO_PRIMARY__) return;
  function isEditingHub(){
    return document.activeElement && document.activeElement.closest && document.activeElement.closest(".hub-side");
  }

  const originalOpen = window.hubOpenBox;
  window.hubOpenBox = function(no){
    if(isEditingHub()) return;
    if(typeof originalOpen === "function") originalOpen(no);
  };

  const originalRender = window.hubRender;
  window.hubRender = function(){
    if(typeof originalRender === "function") originalRender();
  };

  document.addEventListener("input", function(e){
    if(e.target && e.target.closest && e.target.closest(".hub-side")){
      e.target.dataset.userEditing = "1";
    }
  });
})();
