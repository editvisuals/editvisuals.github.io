(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reelButtons=[...document.querySelectorAll('.reel')];
  const dialog=document.querySelector('.video-dialog'), player=document.querySelector('#player'), error=document.querySelector('#video-error');
  let active=0, opener=null, preview=null;
  document.documentElement.classList.add('js');
  const progress=document.querySelector('.reading-progress');
  function updateProgress(){const range=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+Math.min(1,range>0?scrollY/range:0)+')'}
  addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress);updateProgress();
  if('IntersectionObserver' in window&&!reduced){
    let obs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');obs.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -24px'});
    document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
    reelButtons.forEach((el,i)=>el.style.setProperty('--delay',(i%3)*80+'ms'));
  }else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
  const heroVideo=document.querySelector('.main-film video');
  if(reduced){heroVideo.pause();heroVideo.removeAttribute('autoplay')}else if('IntersectionObserver' in window){
    new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!dialog.open)heroVideo.play().catch(()=>{});else heroVideo.pause()}),{threshold:.15}).observe(heroVideo);
  }
  function stopPreview(){if(!preview)return;const {button,video}=preview;video.pause();video.removeAttribute('src');video.load();video.remove();button.classList.remove('previewing');preview=null}
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced){
    reelButtons.forEach(button=>{
      button.addEventListener('pointerenter',()=>{
        if(dialog.open)return;stopPreview();
        const video=document.createElement('video');video.muted=true;video.playsInline=true;video.loop=true;video.preload='metadata';video.setAttribute('aria-hidden','true');
        preview={button,video};button.prepend(video);video.src=button.dataset.src;
        video.addEventListener('playing',()=>{if(preview&&preview.video===video)button.classList.add('previewing')});
        video.play().catch(()=>{});
      });
      button.addEventListener('pointerleave',()=>{if(preview?.button===button)stopPreview()});
    })
  }
  function show(index){active=(index+reelButtons.length)%reelButtons.length;const button=reelButtons[active];stopPreview();error.hidden=true;player.pause();player.poster=button.dataset.poster;player.src=button.dataset.src;player.load();player.play().catch(()=>{})}
  reelButtons.forEach((button,index)=>button.addEventListener('click',()=>{opener=button;heroVideo.pause();dialog.showModal();document.body.style.overflow='hidden';show(index)}));
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.querySelector('.prev').addEventListener('click',()=>show(active-1));
  dialog.querySelector('.next').addEventListener('click',()=>show(active+1));
  dialog.querySelector('.dialog-body').addEventListener('click',e=>{if(e.target.classList.contains('dialog-body'))dialog.close()});
  dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();document.body.style.overflow='';if(!reduced&&heroVideo.getBoundingClientRect().bottom>0)heroVideo.play().catch(()=>{});opener?.focus({preventScroll:true})});
  player.addEventListener('error',()=>{if(dialog.open&&player.getAttribute('src'))error.hidden=false});
  dialog.addEventListener('keydown',e=>{if(e.target===player)return;if(e.key==='ArrowLeft'){e.preventDefault();show(active-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(active+1)}});
})();
