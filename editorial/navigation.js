function setupSiteMenu() {
  const button=document.getElementById('hamburger');
  const menu=document.getElementById('museumMenu');
  const desktop=matchMedia('(min-width:701px)');
  const es=document.documentElement.lang==='es';
  const set=open=>{
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',es?(open?'Cerrar menú':'Abrir menú'):(open?'Close menu':'Open menu'));
    menu.classList.toggle('open',open);
    menu.inert=!open&&!desktop.matches;
  };
  set(false);
  desktop.onchange=()=>{if(button.isConnected)set(false)};
  button.onclick=()=>set(!menu.classList.contains('open'));
  menu.addEventListener('click',e=>{if(e.target.closest('button,a'))set(false)},true);
  document.onclick=document.onfocusin=e=>{if(!e.target.closest('.mm-menu'))set(false)};
  menu.parentElement.onkeydown=e=>{
    if(e.key==='Escape' && menu.classList.contains('open')){
      e.preventDefault();e.stopPropagation();set(false);button.focus();
    }
  };
}
setupSiteMenu();
