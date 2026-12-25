/* Collection mosaic with a single-photo viewer. */
function createExhibition({root,es,portfolio,names,alt,onSelect,onLanguage,onBack,contact}) {
  const t=(en,sp)=>es?sp:en;
  const paths={
    left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
    large:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    close:'M5 5l14 14M19 5 5 19',out:'M5 19 19 5H6m13 0v13',
    fit:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
    fill:'M3 4h18v16H3z M7 12h10M14 9l3 3-3 3M10 9l-3 3 3 3'
  };
  const icon=id=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
  const btn=(id,ic,title,cls='')=>'<button type="button" class="'+cls+'" id="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(ic)+'<span>'+title+'</span></button>';
  const f=n=>String(n).padStart(2,'0');
  const el=id=>root.querySelector('#'+id);
  const direction=step=>step<0?t('Previous photograph','Foto anterior'):t('Next photograph','Foto siguiente');
  const arrow=(step,id)=>btn(id,step<0?'left':'right',direction(step),'gx-arrow gx-icon');
  root.innerHTML=`
    <div class="gx-head">
      <div class="gx-home"><button class="gx-logo" type="button"></button>
        ${btn('gxBack','left','Grand Hall')}
      </div>
      <button type="button" id="gxLanguage">${es?'EN':'ES'}</button>
      <a id="gxContact"><span></span>${icon('out')}</a>
      ${btn('gxExit','close',t('View all','Ver todas'))}
    </div>
    <div class="gx-title"><small id="gxLabel"></small><h2 tabindex="-1" id="gxTitle"></h2><p id="gxHint"></p></div>
    <div class="gx-stage">
      <div class="gx-main">
        <img id="gxImage" alt="" draggable="false" fetchpriority="high">
        <button id="gxRetry" type="button" hidden>${t('Retry image','Reintentar carga')}</button>
      </div>
    </div>
    <div id="gxScroll"><div id="gxGrid" role="group" aria-label="${t('Collection photographs','Fotos de la colección')}"></div></div>
    <div class="gx-info">
      <div id="gxCredit"></div>
      <div class="gx-progress" aria-hidden="true"><i></i></div>
      <div class="gx-pager">
        ${arrow(-1,'artPrev')}<output id="gxCount" aria-live="polite" aria-atomic="true"></output>${arrow(1,'artNext')}
      </div>
      <div class="gx-options">
        ${btn('gxFit','fill',t('Fill frame','Llenar marco'))}
        ${btn('gxFull','large',t('Full screen','Pantalla completa'))}
      </div>
    </div>`;
  const logo=root.querySelector('.gx-logo'),homeButton=document.getElementById('brandHome');
  logo.setAttribute('aria-label',homeButton.getAttribute('aria-label'));
  logo.onclick=()=>homeButton.click();
  const mark=homeButton.querySelector('svg').cloneNode(true);
  mark.setAttribute('aria-hidden','true');
  mark.removeAttribute('id');mark.removeAttribute('class');logo.append(mark);
  logo.insertAdjacentHTML('beforeend','<b>MIGUEL MORALES<small>SMOU_SHOTS</small></b>');
  const main=el('gxImage'),grid=el('gxGrid'),scroller=el('gxScroll');
  scroller.append(document.getElementById('gridFoot').content.cloneNode(true));
  let room=0,photos=[],index=0,view='grid',gridOffset=0,openedIndex=-1;
  const credit=file=>{
    if(Object.hasOwn(portfolio.drafts||{},file))return portfolio.drafts[file]?t('Private preview · Reviewed','Vista privada · Revisada'):t('Private preview · Pending review','Vista privada · Por revisar');
    if(portfolio.originals.includes(file))return t('Photograph by Miguel Morales','Fotografía de Miguel Morales');
    if(portfolio.stockAuthor[file])return t('Sample · Unsplash · ','Muestra · Unsplash · ')+portfolio.stockAuthor[file];
    return t('AI preview · Not by Miguel','Muestra de IA · No es obra de Miguel');
  };
  function buildGrid(){
    const fragment=document.createDocumentFragment();
    photos.forEach((file,k)=>{
      const b=document.createElement('button'),im=new Image();
      const number=document.createElement('small'),source=document.createElement('span');
      b.type='button';
      b.setAttribute('aria-label',t('Enlarge photo ','Ampliar foto ')+(k+1)+' · '+alt(file)+' · '+credit(file));
      im.alt='';im.decoding='async';
      if(k>2&&k!==index){im.loading='lazy';im.fetchPriority='low'}
      im.onerror=()=>{
        im.onerror=null;
        const small=file.replace('assets/','assets/thumb/');
        im.src=file.startsWith('assets/upload-')?small:small.replace(/\.webp$/,'.jpg');
      };
      im.src=file;
      number.textContent=f(k+1);source.textContent=credit(file);
      b.append(im,number,source);
      b.onclick=()=>{
        gridOffset=scroller.scrollTop;openedIndex=index=k;
        show('immersive');
      };
      fragment.append(b);
    });
    grid.replaceChildren(fragment);
  }
  function renderPhoto(){
    root.classList.remove('gx-fill','gx-quiet');resetFit();
    const file=photos[index],total=photos.length;
    const current=main.getAttribute('src')===file;
    if(!current){
      el('gxFit').disabled=true;resetFit();
      el('gxRetry').hidden=true;main.style.opacity='0';
      const loaded=()=>{
        if(main.getAttribute('src')!==file||!main.naturalWidth)return;
        main.style.opacity='1';el('gxRetry').hidden=true;measureImage();
      };
      main.onload=loaded;
      main.onerror=()=>{el('gxRetry').hidden=false};
      main.src=file;if(main.complete)loaded();
      root.style.setProperty('--image','url("'+new URL(file,document.baseURI).href+'")');
    }
    if(current)measureImage();
    main.alt=alt(file);
    el('gxCredit').textContent=credit(file);
    el('gxCount').textContent=f(index+1)+' / '+f(total);
    el('gxCount').setAttribute('aria-label',t('Photo ','Foto ')+(index+1)+t(' of ',' de ')+total);
    root.querySelector('.gx-progress i').style.width=(index+1)/total*100+'%';
    for(const id of ['artPrev','artNext'])el(id).disabled=total<2;
    onSelect(index,view);
  }
  function go(step){
    if(photos.length<2||view!=='immersive')return;
    index=(index+step+photos.length)%photos.length;renderPhoto();
  }
  function show(next,initial=false){
    root.classList.remove('gx-quiet','gx-fill','gx-landscape');
    view=next;root.dataset.layout=view;
    if(view==='immersive'){
      renderPhoto();
      el('gxExit').focus({preventScroll:true});
      return;
    }
    if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
    if(!grid.children.length)buildGrid();
    grid.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const b=grid.children[index];
    b.setAttribute('aria-current','true');
    scroller.scrollTop=gridOffset;
    const rect=b.getBoundingClientRect(),area=scroller.getBoundingClientRect();
    if(index!==openedIndex&&(rect.top<area.top||rect.bottom>area.bottom)){
      scroller.scrollTop+=rect.top-area.top-10;
    }
    (initial?el('gxTitle'):b).focus({preventScroll:true});
    onSelect(index,view);
  }
  function exitView(){
    if(view!=='immersive'){onBack();return;}
    if(history.state?.viewer===room){history.back();return;}
    show('grid');
  }
  function measureImage(){
    if(view!=='immersive'||!main.naturalHeight)return;
    const wide=main.naturalWidth>main.naturalHeight;
    root.style.setProperty('--frame-height',(100*main.naturalHeight/main.naturalWidth)+'vw');
    root.classList.toggle('gx-landscape',wide);
    // Filling the frame would magnify a small preview without adding detail.
    const unavailable=Math.max(main.naturalWidth,main.naturalHeight)<640;
    if(unavailable)root.classList.remove('gx-fill');
    el('gxFit').disabled=unavailable;
    resetFit();
  }
  function resetFit(){
    const fill=root.classList.contains('gx-fill');
    const name=el('gxFit').disabled?t('Full image · small preview','Foto completa · vista previa pequeña'):
      fill?t('Fit photo','Ver completa'):t('Fill frame','Llenar marco');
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
  el('gxBack').onclick=onBack;el('gxExit').onclick=exitView;
  el('gxLanguage').onclick=onLanguage;
  el('gxFit').onclick=size;main.onclick=()=>{
    if(view!=='immersive')return;
    if(root.classList.toggle('gx-quiet'))document.activeElement?.blur();
  };
  el('gxRetry').onclick=()=>{main.removeAttribute('src');renderPhoto()};
  el('artPrev').onclick=()=>go(-1);el('artNext').onclick=()=>go(1);
  return {
    restoreGrid(){show('grid')},
    open(i,k,initial){
      room=i;photos=portfolio.collectionPhotos[i];index=Math.min(Math.max(k,0),photos.length-1);
      grid.replaceChildren();gridOffset=0;openedIndex=-1;
      el('gxLabel').textContent=t('Collection','Colección')+'  /  '+f(room+1);
      const n=photos.length;
      el('gxHint').textContent=n+(n===1?t(' photo',' foto'):t(' photos',' fotos'))+t(' · Select a photo to enlarge',' · Selecciona una foto para ampliarla');
      el('gxTitle').textContent=names[room][es?1:0];
      el('gxContact').href=contact(room);
      const action=t('Check availability','Consultar disponibilidad');
      el('gxContact').querySelector('span').textContent=action;
      el('gxContact').setAttribute('aria-label',action);
      show(initial==='immersive'?'immersive':'grid',true);
    },
    close(){if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});root.classList.remove('gx-fill')},
    key(e){
      if(root.classList.contains('gx-quiet')){
        root.classList.remove('gx-quiet');
        if(e.key==='Escape'){e.preventDefault();el('gxExit').focus();return;}
      }
      if(e.key==='Escape'){e.preventDefault();exitView();return}
      if(e.key==='Home'||e.key==='End'){
        e.preventDefault();index=e.key==='Home'?0:photos.length-1;
        if(view==='grid'){openedIndex=-1;show('grid')}else renderPhoto();
      }
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();const step=e.key==='ArrowRight'?1:-1;
        if(view==='grid'){
          const k=[...grid.children].indexOf(document.activeElement);
          grid.children[Math.max(0,Math.min(photos.length-1,(k<0?index:k)+step))].focus();
        }else go(step);
      }
    },
    get src(){return photos[index]},
    get view(){return view}
  };
}
