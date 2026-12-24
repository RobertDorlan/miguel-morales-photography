(() => {
  const links=document.querySelectorAll('.collection-index a[data-room]');
  const data=window.SMOU_PORTFOLIO;
  const es=document.documentElement.lang==='es';
  for(const a of links){
    const n=data?.collectionPhotos?.[Number(a.dataset.room)]?.length;
    if(n===undefined)continue;
    a.querySelector('.total').textContent=n+' '+(es?'foto':'photo')+(n===1?'':'s');
    if(!n){a.removeAttribute('href');a.setAttribute('aria-disabled','true');}
  }
  const choices=document.querySelectorAll('.choices a');
  for(const a of choices){
    const show=()=>{ for(const item of choices)item.classList.toggle('featured',item===a); };
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
    a.addEventListener('focus',show);
  }
})();