/* One selection per exhibition. Switching layouts never mutates the collection. */
function createExhibition({root,es,portfolio,names,alt,onSelect,onLanguage,onBack,contact}) {
  const t=(en,sp)=>es?sp:en;
  const paths={
    left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
    grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    carousel:'M7 3h10v18H7z M2 6v12m20-12v12',
    strip:'M2 5h20v10H2z M2 19h4m4 0h4m4 0h4',
    large:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    close:'M5 5l14 14M19 5 5 19',out:'M5 19 19 5H6m13 0v13',
    fit:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
    fill:'M3 4h18v16H3z M7 12h10M14 9l3 3-3 3M10 9l-3 3 3 3'
  };
  const icon=id=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
  const labels={carousel:t('Carousel','Carrusel'),strip:t('Thumbnails','Miniaturas'),grid:t('View all','Ver todas'),immersive:t('Enlarge','Ampliar')};
  const btn=(id,ic,title,cls='')=>'<button type="button" class="'+cls+'" id="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(ic)+'<span>'+title+'</span></button>';
  const f=n=>String(n).padStart(2,'0');
  const el=id=>root.querySelector('#'+id);
  const direction=step=>step<0?t('Previous photograph','Foto anterior'):t('Next photograph','Foto siguiente');
  const adjacent=step=>'<button type="button" class="gx-side" data-step="'+step+'" aria-label="'+direction(step)+'"><img alt=""><span></span></button>';
  const arrow=(step,id)=>btn(id,step<0?'left':'right',direction(step),'gx-arrow gx-icon');
  root.innerHTML=`
    <div class="gx-head">
      <div class="gx-home"><div class="gx-logo" aria-hidden="true"></div>
        ${btn('gxBack','left','Grand Hall')}
      </div>
      <div class="gx-nav" role="group" aria-label="${t('Gallery views','Vistas de la galería')}">
        ${['carousel','strip','grid'].map(id=>btn('gx-'+id,id,labels[id])).join('')}
      </div>
      <button type="button" id="gxLanguage">${es?'EN':'ES'}</button>
      <a id="gxContact"><span></span>${icon('out')}</a>
      ${btn('gxExit','close',t('Exit immersive view','Salir de la vista inmersiva'),'gx-icon')}
    </div>
    <div class="gx-title"><small id="gxLabel"></small><h2 tabindex="-1" id="gxTitle"></h2><p id="gxHint"></p></div>
    <div class="gx-stage">
      ${adjacent(-1)}
      <div class="gx-main">
        <img id="gxImage" alt="" draggable="false" fetchpriority="high">
        <button id="gxRetry" type="button" hidden>${t('Retry image','Reintentar carga')}</button>
      </div>
      ${adjacent(1)}
    </div>
    <div id="gxGrid" role="group" aria-label="${t('Collection photographs','Fotos de la colección')}"></div>
    <div class="gx-info">
      <div id="gxCredit"></div>
      <div class="gx-progress" aria-hidden="true"><i></i></div>
      <div class="gx-pager">
        ${arrow(-1,'artPrev')}<output id="gxCount" aria-live="polite" aria-atomic="true"></output>${arrow(1,'artNext')}
      </div>
      <div class="gx-options">
        ${btn('gxFit','fill',t('Fill frame','Llenar marco'))}
        ${btn('gxFull','large',t('Full screen','Pantalla completa'))}
        ${btn('gxZoom','large',labels.immersive)}
      </div>
    </div>
    <div class="gx-film">${btn('gxBefore','left',t('Scroll thumbnails left','Miniaturas anteriores'),'gx-icon')}
      <div id="gxStrip" role="group" aria-label="${labels.strip}"></div>
      ${btn('gxAfter','right',t('Scroll thumbnails right','Miniaturas siguientes'),'gx-icon')}
    </div>`;
  const logo=root.querySelector('.gx-logo'),mark=document.querySelector('#brandHome svg').cloneNode(true);
  mark.removeAttribute('id');mark.removeAttribute('class');logo.append(mark);
  logo.insertAdjacentHTML('beforeend','<b>MIGUEL MORALES<small>SMOU_SHOTS</small></b>');
  const main=el('gxImage'),stage=root.querySelector('.gx-stage'),grid=el('gxGrid'),strip=el('gxStrip');
  const sides=[...root.querySelectorAll('.gx-side')];
  let room=0,photos=[],index=0,view='carousel',returnTo='carousel',gridFrom='carousel',built=false;
  const credit=file=>{
    if(Object.hasOwn(portfolio.drafts||{},file))return portfolio.drafts[file]?t('Private preview · Reviewed','Vista privada · Revisada'):t('Private preview · Pending review','Vista privada · Por revisar');
    if(portfolio.originals.includes(file))return t('Photograph by Miguel Morales','Fotografía de Miguel Morales');
    if(portfolio.stockAuthor[file])return t('Sample · Unsplash · ','Muestra · Unsplash · ')+portfolio.stockAuthor[file];
    return t('AI preview · Not by Miguel','Muestra de IA · No es obra de Miguel');
  };
  function thumb(file){
    const small=file.replace('assets/','assets/thumb/');
    return file.startsWith('assets/upload-')?small:small.replace(/\.webp$/,'.jpg');
  }
  function preview(im,file,full=false){
    if(im.dataset.file===file)return;
    im.dataset.file=file;
    const url=full?file:thumb(file);
    im.onerror=()=>{im.onerror=null;if(url!==file)im.src=file};
    im.src=url;
  }
  function buildList(container,mosaic){
    const fragment=document.createDocumentFragment();
    photos.forEach((file,k)=>{
      const b=document.createElement('button'),im=new Image();
      b.type='button';b.setAttribute('aria-label',t('Open photo ','Abrir foto ')+(k+1)+' · '+alt(file)+' · '+credit(file));
      im.alt='';im.loading='lazy';im.decoding='async';im.fetchPriority='low';
      preview(im,file,mosaic);b.append(im);
      if(mosaic){
        const number=document.createElement('small'),source=document.createElement('span');
        number.textContent=f(k+1);source.textContent=credit(file);b.append(number,source);
      }
      b.onclick=()=>{index=k;if(mosaic)setView('immersive');else render(true)};
      fragment.append(b);
    });
    container.replaceChildren(fragment);
  }
  function centerStrip(){
    const b=strip.children[index];if(!b||!strip.clientWidth)return;
    strip.scrollLeft=b.offsetLeft+(b.clientWidth-strip.clientWidth)/2;
  }
  function markSelected(container){
    const prev=container.querySelector('[aria-pressed=true]');
    if(prev)prev.setAttribute('aria-pressed','false');
    container.children[index]?.setAttribute('aria-pressed','true');
  }
  function render(changed=false){
    const file=photos[index],total=photos.length;
    const current=main.getAttribute('src')===file;
    if(!current){
      el('gxRetry').hidden=true;main.style.opacity='0';
      const loaded=()=>{
        if(main.getAttribute('src')!==file||!main.naturalWidth)return;
        root.classList.toggle('gx-landscape',main.naturalWidth>main.naturalHeight*1.22);
        stage.style.setProperty('--ratio',String(main.naturalWidth/main.naturalHeight));
        main.style.opacity='1';el('gxRetry').hidden=true;
      };
      main.onload=loaded;
      main.onerror=()=>{el('gxRetry').hidden=false};
      main.src=file;if(main.complete)loaded();
      root.style.setProperty('--image','url("'+new URL(file,document.baseURI).href+'")');
    }
    main.alt=alt(file);
    el('gxCredit').textContent=credit(file);
    el('gxCount').textContent=f(index+1)+' / '+f(total);
    el('gxCount').setAttribute('aria-label',t('Photo ','Foto ')+(index+1)+t(' of ',' de ')+total);
    root.querySelector('.gx-progress i').style.width=(index+1)/total*100+'%';
    for(const b of sides){
      const step=Number(b.dataset.step),k=(index+step+total)%total;
      const absent=total<2||(total===2&&((index===0&&step<0)||(index===1&&step>0)));
      b.style.visibility=absent?'hidden':'';b.disabled=absent;
      if(absent)continue;
      if(view==='carousel')preview(b.querySelector('img'),photos[k],true);
      b.setAttribute('aria-label',direction(step)+' · '+f(k+1)+' · '+credit(photos[k]));
      b.querySelector('span').textContent=(step<0?t('Previous','Anterior'):t('Next','Siguiente'))+'  /  '+f(k+1);
    }
    for(const id of ['artPrev','artNext'])el(id).disabled=total<2;
    if(view==='strip'){markSelected(strip);centerStrip()}
    if(view==='grid')markSelected(grid);
    if(changed){root.classList.remove('gx-fill');resetFit()}
    onSelect(index,view);
  }
  function go(step){
    if(photos.length<2||view==='grid')return;
    index=(index+step+photos.length)%photos.length;render(true);
  }
  function setView(next,focus=true){
    if(view!=='immersive'&&next==='immersive')returnTo=view;
    if(next==='grid'&&(view==='strip'||view==='carousel'))gridFrom=view;
    if(next!=='immersive'&&document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
    view=next;root.dataset.layout=view;root.classList.remove('gx-fill');
    for(const id of ['carousel','strip','grid'])el('gx-'+id).setAttribute('aria-pressed',String(view===id));
    el('gxLabel').textContent=t('Collection','Colección')+'  /  '+f(room+1);
    el('gxHint').textContent=photos.length+(photos.length===1?t(' photo',' foto'):t(' photos',' fotos'))+t(' · Select a photo to enlarge',' · Selecciona una foto para ampliarla');
    if(view==='grid'&&!built){buildList(grid,true);built=true}
    if(view==='strip'&&!strip.children.length)buildList(strip,false);
    render();resetFit();
    if(view==='grid'){
      const b=grid.children[index];
      const rect=b.getBoundingClientRect(),area=grid.getBoundingClientRect();
      if(rect.top<area.top||rect.bottom>area.bottom)grid.scrollTop+=rect.top-area.top-12;
      if(focus)b.focus({preventScroll:true});
    }else if(focus)(view==='immersive'?el('gxExit'):el('gx-'+view)).focus({preventScroll:true});
  }
  function exitView(){
    if(view==='immersive')setView(returnTo);
    else if(view==='grid')setView(gridFrom);
    else if(view==='strip')setView('carousel');
    else onBack();
  }
  function resetFit(){
    const fill=root.classList.contains('gx-fill');
    const name=fill?t('Fit photo','Ver completa'):t('Fill frame','Llenar marco');
    el('gxFit').innerHTML=icon(fill?'fit':'fill')+'<span>'+name+'</span>';
    el('gxFit').title=name;el('gxFit').setAttribute('aria-label',name);
  }
  function size(){
    root.classList.toggle('gx-fill');resetFit();
  }
  function syncFull(){
    const full=document.fullscreenElement===root;
    const name=full?t('Exit full screen','Salir de pantalla completa'):t('Full screen','Pantalla completa');
    el('gxFull').innerHTML=icon(full?'fit':'large')+'<span>'+name+'</span>';
    el('gxFull').title=name;el('gxFull').setAttribute('aria-label',name);
  }
  el('gxFull').hidden=!document.fullscreenEnabled||!root.requestFullscreen;
  el('gxFull').onclick=async()=>{
    try{if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen()}
    catch{el('gxFull').hidden=true;el('gxExit').focus()}
  };
  document.addEventListener('fullscreenchange',syncFull);
  for(const id of ['carousel','strip','grid'])el('gx-'+id).onclick=()=>setView(id);
  el('gxBack').onclick=onBack;el('gxExit').onclick=exitView;
  el('gxLanguage').onclick=onLanguage;
  el('gxFit').onclick=size;el('gxZoom').onclick=()=>setView('immersive');
  main.onclick=()=>view==='immersive'?size():setView('immersive');
  el('gxRetry').onclick=()=>{main.removeAttribute('src');render()};
  el('artPrev').onclick=()=>go(-1);el('artNext').onclick=()=>go(1);
  sides.forEach(b=>b.onclick=()=>go(Number(b.dataset.step)));
  for(const [id,d] of [['gxBefore',-1],['gxAfter',1]])el(id).onclick=()=>strip.scrollBy({left:d*strip.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  window.addEventListener('resize',()=>{if(view==='strip')centerStrip()});
  // Put the two arrows in the gaps beside the framed photograph.
  const layout=new ResizeObserver(()=>{
    if(view!=='carousel'||root.classList.contains('hidden'))return;
    const rect=stage.getBoundingClientRect(),box=main.getBoundingClientRect();
    const left=sides[0].getBoundingClientRect(),right=sides[1].getBoundingClientRect();
    root.style.setProperty('--middle',(rect.top+rect.height/2)+'px');
    root.style.setProperty('--prev-x',((left.right+box.left)/2)+'px');
    root.style.setProperty('--next-x',((right.left+box.right)/2)+'px');
  });
  layout.observe(stage);layout.observe(main);
  return {
    open(i,k,initial){
      room=i;photos=portfolio.collectionPhotos[i];index=Math.min(Math.max(k,0),photos.length-1);
      built=false;grid.replaceChildren();strip.replaceChildren();grid.scrollTop=0;strip.scrollLeft=0;
      view=returnTo=gridFrom='carousel';
      el('gxTitle').textContent=names[room][es?1:0];
      el('gxContact').href=contact(room);
      const enquiry=[['Check your date','Consultar fecha'],['Discuss a project','Consultar proyecto'],['Plan a session','Consultar sesión'],['Plan a portrait','Consultar retrato'],['Plan a session','Consultar sesión'],['Check your date','Consultar fecha'],['Discuss an idea','Consultar idea']];
      el('gxContact').querySelector('span').textContent=enquiry[room][es?1:0];
      el('gxContact').setAttribute('aria-label',enquiry[room][es?1:0]);
      setView(['grid','strip','immersive'].includes(initial)?initial:'carousel',false);
      el('gxTitle').focus({preventScroll:true});
    },
    close(){if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});root.classList.remove('gx-fill')},
    key(e){
      if(e.key==='Escape'){e.preventDefault();exitView();return}
      if(e.key==='Home'||e.key==='End'){
        e.preventDefault();index=e.key==='Home'?0:photos.length-1;
        if(view==='grid')setView('grid');else render(true);
      }
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();const step=e.key==='ArrowRight'?1:-1;
        if(view==='grid'){
          const k=[...grid.children].indexOf(document.activeElement);
          grid.children[Math.max(0,Math.min(photos.length-1,(k<0?index:k)+step))].focus();
        }else go(step);
      }
    },
    get src(){return main.src},
    get view(){return view}
  };
}
