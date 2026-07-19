
(function(){
  const VERSION='ZLINA_MENU_AURICH_1.1_NO_PIZZA_STABLE';
  try{
    const list=(window.ZLINA_OFFICIAL_CATALOG&&window.ZLINA_OFFICIAL_CATALOG.products)||[];
    localStorage.setItem('zlina_customer_catalog_v1',JSON.stringify(list));
    localStorage.setItem('zlina_menu_catalog_version',VERSION);
  }catch(e){console.warn('[ZLINA MENU ENGINE]',e);}
})();
