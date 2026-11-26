/* Progressive enhancement for seven static pages. */
(() => {
  'use strict';
  const page = document.body.dataset.page;
  let lang = 'en';
  const readLanguage = () => {try{return localStorage.getItem('prism-language');}catch{return null;}};
  const params = new URLSearchParams(location.search);
  lang = ['en','ko'].includes(params.get('lang')) ? params.get('lang') : (readLanguage()==='ko'?'ko':'en');
  if(['en','ko'].includes(params.get('lang'))){try{localStorage.setItem('prism-language',lang);}catch{}}
  const t = (en,ko) => lang==='ko'?ko:en;
  function setLanguage(next,save=true){
    const scrollY = window.scrollY;
    lang=next;document.documentElement.lang=lang;
    document.title=PRISM.names[lang][PRISM.pages.indexOf(page)]+' | '+t('PRISM Lab · Kyungpook National University','PRISM 연구실 · 경북대학교');
    document.querySelector('#site').innerHTML=PRISM.render(page,lang);
    if(save){try{localStorage.setItem('prism-language',lang);}catch{/* Storage may be unavailable for local file previews. */}}
    if(params.has('lang')){params.set('lang',lang);history.replaceState(null,'',location.pathname+'?'+params.toString()+location.hash);}
    bind();window.scrollTo(0,scrollY);
  }
  function bind(){
    document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.lang!==lang){const selector=`[data-lang="${button.dataset.lang}"]`;setLanguage(button.dataset.lang);document.querySelector(selector)?.focus({preventScroll:true});}}));
    const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
    toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?t('Close navigation menu','메뉴 닫기'):t('Open navigation menu','메뉴 열기'));nav.classList.toggle('is-open',open);});
    nav?.addEventListener('keydown',event=>{if(event.key==='Escape'){toggle.setAttribute('aria-expanded','false');nav.classList.remove('is-open');toggle.focus();}});
    if(page==='publications')bindPublications();
    if(page==='gallery')bindGallery();

  }
  function bindPublications(){
    const form=document.querySelector('#publication-filters');
    const search=document.querySelector('#pub-search'),year=document.querySelector('#pub-year'),topic=document.querySelector('#pub-topic');
    search.value=params.get('q')||'';
    year.value=Array.from(year.options).some(o=>o.value===params.get('year'))?params.get('year'):'all';
    topic.value=['lidar','vision','learning','spatial'].includes(params.get('topic'))?params.get('topic'):'all';
    const update=()=>{
      const q=search.value.trim().toLocaleLowerCase();
      const data=(globalThis.PUBLICATIONS||[]).filter(p=>(year.value==='all'||String(p.year)===year.value)&&(topic.value==='all'||p.topic===topic.value)&&(p.title+' '+p.titleKo+' '+p.authors+' '+p.venue+' '+p.year+' '+p.doi).toLocaleLowerCase().includes(q));
      const results=document.querySelector('#pub-results');
      results.innerHTML=PRISM.publicationResults(data,lang);
      results.querySelector('#reset-filters')?.addEventListener('click',()=>{search.value='';year.value=topic.value='all';update();search.focus();});
      ['q','year','topic'].forEach(key=>params.delete(key));
      if(q)params.set('q',search.value.trim());if(year.value!=='all')params.set('year',year.value);if(topic.value!=='all')params.set('topic',topic.value);
      try{history.replaceState(null,'',location.pathname+(params.size?'?'+params.toString():'')+location.hash);}catch{/* file:// previews do not always allow URL changes. */}
    };
    form.addEventListener('submit',e=>{e.preventDefault();update();});
    search.addEventListener('input',update);year.addEventListener('change',update);topic.addEventListener('change',update);update();
  }
  function bindGallery(){
    const dialog=document.querySelector('#lightbox'),img=dialog.querySelector('img'),caption=dialog.querySelector('.lightbox-caption');
    let album,index=0,opener;
    const show=()=>{const item=PRISM.eventData(lang).find(e=>e.id===album);img.src=`assets/images/${album}-${index+1}.webp`;img.alt=`${item.title} — ${t('photograph','사진')} ${index+1}`;caption.textContent=`${item.title} · ${index+1} / ${item.count}`;};
    const move=delta=>{const item=PRISM.eventData(lang).find(e=>e.id===album);index=(index+delta+item.count)%item.count;show();};
    document.querySelectorAll('.photo-button').forEach(button=>button.addEventListener('click',()=>{opener=button;album=button.dataset.album;index=Number(button.dataset.index);show();dialog.showModal();document.body.classList.add('modal-open');}));
    dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
    dialog.querySelector('.lightbox-prev').addEventListener('click',()=>move(-1));dialog.querySelector('.lightbox-next').addEventListener('click',()=>move(1));
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.key==='ArrowRight'){e.preventDefault();move(1);}});
    dialog.addEventListener('click',e=>{if(e.target.classList.contains('lightbox-body'))dialog.close();});
    dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus();});
  }
  if(lang==='ko')setLanguage('ko',false);else bind();
  // Restore navigation to a section after replacing localized markup.
  if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
})();
