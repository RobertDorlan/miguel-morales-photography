(() => {
  const get = id => document.getElementById(id);
  const keys = ['name','email','service','date','location','message'];
  const aliases = {'newborn-baby':'baby', portraits:'portrait', 'family-maternity':'family','creative-editorial':'creative'};
  const params = new URLSearchParams(location.search);
  const draft = params.has('draft');
  const start = () => {
    const es = document.documentElement.lang === 'es';
    const t = (en,sp) => es ? sp : en;
    const nav = get('toggle');
    const close = () => nav.setAttribute('aria-expanded','false');
    nav.onclick = () => nav.setAttribute('aria-expanded', String(nav.getAttribute('aria-expanded') !== 'true'));
    nav.parentElement.onkeydown = e => {
      if(e.key === 'Escape' && nav.getAttribute('aria-expanded') === 'true'){close();nav.focus();}
    };
    document.onclick = e => { if (!e.target.closest('nav')) close(); };
    document.onfocusin = e => { if (!e.target.closest('nav')) close(); };
    if (draft) for (const link of document.querySelectorAll('a[href]')) {
      if (link.getAttribute('href').startsWith('#')) continue;
      const u = new URL(link.href);
      if(u.origin === location.origin){u.searchParams.set('draft','1');link.href=u.href;}
    }
    const form = get('request');
    if (!form) return;
    const service = get('service'), opener = get('switch'), review = get('review');
    const cover = get('cover'), data = window.SMOU_PORTFOLIO;
    const from = new URLSearchParams(location.search).get('enquiry');
    if (!service.value) {
      const proposed = aliases[from] || from;
      service.value = [...service.options].some(o=>o.value===proposed) ? proposed : '';
    }
    const now = new Date();
    get('date').min = new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const hideReview = () => {
      review.hidden=true;
      get('summary').value='';
      document.querySelector('.insta').hidden=false;
    };
    const refresh = () => {
      const language = new URL(opener.href);
      if(service.value) language.searchParams.set('enquiry',service.value);
      else language.searchParams.delete('enquiry');
      opener.href=language.href;
      const wedding = service.value === 'weddings';
      const title = get('title'), suffix = document.createElement('em');
      suffix.textContent = wedding ? t('your day.','de tu boda.') : t('your shoot.','de tu sesión.');
      title.replaceChildren(t('Let’s plan ','Hablemos '),suffix);
      if(!data) return;
      const i = service.selectedIndex-1;
      const index = i>=0 && i<7 ? i : 6;
      const group = data.collectionPhotos[index];
      const author = f => data.stockAuthor?.[f];
      const own = f => data.originals?.includes(f) || data.drafts?.[f] === true;
      // Use only images still present in this portfolio, with a credit for every sample.
      const photo = group.find(own) || (wedding && group.find(f=>author(f)==='Jakob Owens')) ||
        group.find(author) || data.collectionPhotos.flat().find(own);
      if(!photo){cover.closest('figure').hidden=true;return;}
      get('collection').textContent = i>=0 && i<7 ? '0'+(index+1)+'  /  '+service.selectedOptions[0].textContent : t('Dublin & Kildare','Dublín y Kildare');
      get('credit').textContent = own(photo) ? '© Miguel Morales' : author(photo) ?
        t('Sample','Muestra')+' · '+author(photo)+' · Unsplash' : t('Preview image','Imagen de muestra');
      cover.alt = data.imageAlt[photo]?.[es?1:0] || '';
      cover.src = new URL((es?'../../':'../')+photo,location.href).href;
      cover.closest('figure').hidden=false;
    };
    form.hidden = false;
    service.onchange = () => {hideReview();refresh();};
    refresh();
    form.oninput = e => {e.target.setCustomValidity('');hideReview();};
    // Keep details in this tab, never in the query string or browser storage.
    opener.onclick = async e => {
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0) return;
      e.preventDefault();
      const dest = opener.href;
      try {
        const response = await fetch(dest);
        if (!response.ok || response.redirected) throw Error();
        const doc = new DOMParser().parseFromString(await response.text(),'text/html');
        if(!doc.getElementById('request') || !opener.isConnected) throw Error();
        keys.forEach(id=>doc.getElementById(id).value=get(id).value);
        history.replaceState(null,'',dest);
        document.documentElement.lang=doc.documentElement.lang;
        document.title=doc.title;
        document.querySelector('meta[name=description]').content=doc.querySelector('meta[name=description]').content;
        document.body.replaceWith(document.adoptNode(doc.body));
        start();get('switch').focus({preventScroll:true});
      } catch {
        if (opener.isConnected && confirm(t('Reload in the other language? Unsaved text will be lost.','¿Recargar en el otro idioma? Se perderá el texto escrito.'))) location.assign(dest);
      }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      for (const key of ['name','location','message']) {
        const input = get(key);
        if(!input.value.trim()){input.setCustomValidity(t('Please fill in this field.','Completa este campo.'));input.reportValidity();return;}
      }
      const date = get('date').value;
      const lines = [
        t('Hi Miguel, I’m ','Hola Miguel, soy ')+get('name').value.trim()+'.',
        t('Session: ','Sesión: ')+service.selectedOptions[0].textContent,
        date && t('Preferred date: ','Fecha preferida: ')+new Date(date+'T12:00:00').toLocaleDateString(es?'es-ES':'en-IE',{dateStyle:'long'}),
        t('Location: ','Lugar: ')+get('location').value.trim(),
        t('Email: ','Correo: ')+get('email').value.trim(),
        '\n'+get('message').value.trim()
      ];
      const summary=get('summary'), message=lines.filter(Boolean).join('\n'), send=form.querySelector('button');
      if(send.disabled) return;
      send.disabled=true;
      summary.value=message;
      let copied=false;
      try {await navigator.clipboard.writeText(message);copied=true;} catch {} finally {send.disabled=false;}
      if(summary.value!==message || !form.isConnected) return;
      review.hidden=false;
      document.querySelector('.insta').hidden=true;
      get('status').textContent=copied ?
        t('Copied. Open Instagram, paste the message and send it to @smou_shots.','Consulta copiada. Abre Instagram, pega el mensaje y envíalo a @smou_shots.') :
        t('Copy the text below, then paste it into Instagram and send it to @smou_shots.','Copia el texto de abajo, pégalo en Instagram y envíalo a @smou_shots.');
      if(copied) get('status').focus({preventScroll:true});
      else {summary.focus({preventScroll:true});summary.select();}
      review.scrollIntoView({block:'nearest'});
    };
  };
  start();
})();
