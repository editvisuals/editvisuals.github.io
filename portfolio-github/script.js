(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroLoop=document.querySelector('.hero-loop');
  const nav = document.getElementById('nav');
  const menu = document.querySelector('.nav-toggle');
  const closeMenu = () => { menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Открыть меню'); nav.classList.remove('open'); };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    if(open) closeMenu(); else { menu.setAttribute('aria-expanded','true'); menu.setAttribute('aria-label','Закрыть меню'); nav.classList.add('open'); }
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => { if(!nav.contains(e.target) && !menu.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeMenu(); });
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if(!reduced && 'IntersectionObserver' in window) {
    document.querySelectorAll('.work-grid,.price-grid,.step-grid').forEach(grid => Array.from(grid.children).forEach((el,i) => el.style.setProperty('--delay', ((i % 3)*80)+'ms')));
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if(e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    }), {threshold:0.09, rootMargin:'0px 0px -24px 0px'});
    reveals.forEach(el => observer.observe(el));
  } else reveals.forEach(el => el.classList.add('visible'));
  const progress = document.querySelector('.progress');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  let frame = null;
  const updateScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1,window.scrollY/max) : 0) + ')';
    let current = null;
    sections.forEach(section => { if(section.getBoundingClientRect().top <= 130) current = section.id; });
    nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.hash === '#'+current));
    frame = null;
  };
  window.addEventListener('scroll', () => { if(frame === null) frame=requestAnimationFrame(updateScroll); }, {passive:true});
  updateScroll();
  const videos = [
    {id:1,title:'Дисциплина'},{id:5,title:'Атмосферный ролик'},{id:2,title:'Экспертный контент'},
    {id:3,title:'Toyota Highlander'},{id:4,title:'Автомобильный обзор'},{id:6,title:'Недвижимость — референс'}
  ];
  const dlg=document.getElementById('video-dialog'), player=dlg.querySelector('video'), title=document.getElementById('video-title');
  let chosen=0, trigger=null;
  if(!reduced && heroLoop) {
    heroLoop.src='hero-loop.mp4';
    const watch = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting && !dlg.open) heroLoop.play().catch(()=>{});
      else heroLoop.pause();
    }),{threshold:.15});
    watch.observe(heroLoop);
    heroLoop.addEventListener('playing',()=>heroLoop.classList.add('playing'));
  }
  function showVideo(index) {
    chosen=(index+videos.length)%videos.length;
    const item=videos[chosen];
    player.pause();
    player.poster='poster-'+item.id+'.webp';
    player.src='video-'+item.id+'.mp4';
    title.textContent=item.title+' · '+(chosen+1)+' / '+videos.length;
    player.load();
    player.play().catch(()=>{});
  }
  document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
    trigger=button;
    heroLoop?.pause();
    if(!dlg.open) { dlg.showModal(); document.body.style.overflow='hidden'; }
    showVideo(videos.findIndex(v=>v.id===Number(button.dataset.video)));
  }));
  dlg.querySelector('.video-prev').addEventListener('click',()=>showVideo(chosen-1));
  dlg.querySelector('.video-next').addEventListener('click',()=>showVideo(chosen+1));
  dlg.querySelector('.close-video').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  dlg.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();document.body.style.overflow='';if(trigger)trigger.focus({preventScroll:true});if(!reduced && heroLoop && heroLoop.getBoundingClientRect().bottom>0 && heroLoop.getBoundingClientRect().top<innerHeight)heroLoop.play().catch(()=>{});});
})();
