
(function(){
  const BEV_WORDS = [
    'ws natur','cola','ws medium','cola zero','mirinda','a.schorle','seven up',
    'jever','jv zitro','radeberge','jv af','radler alster','weizen','wz af',
    'prosecco','spritz','weißwein','weißwein.','weibwein','hugo','rotwein','rabarber','eistee',
    'holunder','esp. dop.','kaffee','cappucci','milchkafe','milchkafe','macchiato','kakao','espresso','tee'
  ];

  const EXCEPTIONS = [
    'chocolate',
    'calippo cola'
  ];

  function normalize(s){
    return (s || '')
      .toLowerCase()
      .replace(/\s+/g,' ')
      .trim();
  }

  function getActiveCategoryText(){
    const active = document.querySelector('.cats .btn.active, #catPanel .btn.active');
    return active ? normalize(active.textContent) : '';
  }

  function isDrinksCategory(){
    const txt = getActiveCategoryText();
    return txt.includes('getränke') || txt.includes('getranke') || txt.includes('drinks');
  }

  function recolorBeverages(){
    const onlyDrinks = isDrinksCategory();
    document.querySelectorAll('.grid .item').forEach(el=>{
      const txt = normalize(el.textContent);

      // Always clear previous forced color before recalculating
      el.classList.remove('bev-light');

      // explicit exceptions requested by screenshots
      if (EXCEPTIONS.some(w => txt.includes(w))) return;

      const hasDrinkKeyword = BEV_WORDS.some(w => txt.includes(normalize(w)));
      const isRadlerCase = txt.includes('radler') || txt.includes('alster');
      const isBev = onlyDrinks && (hasDrinkKeyword || isRadlerCase);
      if (isBev) el.classList.add('bev-light');
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    recolorBeverages();
    setTimeout(recolorBeverages, 150);
    setTimeout(recolorBeverages, 500);
    setTimeout(recolorBeverages, 900);
    setInterval(recolorBeverages, 1200);
  });

  const mo = new MutationObserver(()=>recolorBeverages());
  window.addEventListener('load', ()=>{
    const grid = document.querySelector('.grid');
    const cats = document.querySelector('.cats, #catPanel');
    if(grid) mo.observe(grid, {childList:true, subtree:true, characterData:true});
    if(cats) mo.observe(cats, {childList:true, subtree:true, attributes:true, characterData:true});
  });
})();
