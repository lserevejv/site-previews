{
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* header shadow + mobile menu */
const hd=document.querySelector('header.site');
const onScroll=()=>hd&&hd.classList.toggle('scrolled',scrollY>8);
addEventListener('scroll',onScroll,{passive:true});onScroll();
const mb=document.querySelector('.menuBtn'),nv=document.querySelector('.nav nav');
if(mb&&nv)mb.addEventListener('click',()=>{const o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
/* split headline words */
document.querySelectorAll('.split').forEach(el=>{
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return;}const s=document.createElement('span');s.className='w';s.textContent=t;f.appendChild(s);});c.replaceWith(f);}else if(c.nodeType===1)walk(c);});};
  walk(el);el.querySelectorAll('.w').forEach((w,i)=>w.style.setProperty('--i',i));
});
/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.rv,.split').forEach(el=>reduce?el.classList.add('in'):io.observe(el));
/* tilt on pointer */
if(!reduce&&matchMedia('(pointer:fine)').matches){
  document.querySelectorAll('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(1000px) rotateY(${x*8}deg) rotateX(${-y*8}deg)`;});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
  const par=[...document.querySelectorAll('[data-par]')];
  if(par.length)addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;par.forEach(p=>{const k=+p.dataset.par;p.style.translate=`${x*k}px ${y*k}px`;});},{passive:true});
}
/* counters */
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;cio.unobserve(el);const to=+el.dataset.count,pre=el.dataset.pre||'',suf=el.dataset.suf||'';if(reduce){el.textContent=pre+to+suf;return;}const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/1400);el.textContent=pre+Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}),{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
/* tickers */
const kinds=['Restaurants','Barbershops','Landscapers','Auto detailers','House cleaners','Bakeries','Gyms','Dentists','Plumbers','Salons','Food trucks','Pet groomers','Roofers','Tattoo studios','Florists','Photographers','Electricians','Coffee shops'];
const feats=['Click-to-call','Online booking','Instant quotes','Menus','Photo galleries','Service areas','Price packages','Class schedules','Before & after','Contact forms','Mobile-first','Fast loading'];
const fill=(id,arr)=>{const el=document.getElementById(id);if(el)el.innerHTML=arr.concat(arr).map(k=>`<span>${k}</span>`).join('');};
fill('tick1',kinds);fill('tick2',feats);
/* year */
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
}
{
/* progress bar, back to top, mobile CTA, copy email, toast */
const bar=document.createElement('div');bar.className='progress';document.body.appendChild(bar);
const up=document.createElement('button');up.className='toTop';up.setAttribute('aria-label','Back to top');up.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';document.body.appendChild(up);
up.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
const root=document.querySelector('[data-root]');const base=root?root.dataset.root:'';
let mbar=null;if(!document.body.hasAttribute('data-nombar')){mbar=document.createElement('div');mbar.className='mbar';mbar.innerHTML=`<a class="btn" href="${base}start/">Claim my free preview</a>`;document.body.appendChild(mbar);}
const tick=()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.width=(h>0?scrollY/h*100:0)+'%';up.classList.toggle('on',scrollY>900);if(mbar)mbar.classList.toggle('on',scrollY>600);};
addEventListener('scroll',tick,{passive:true});tick();
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);
window.sereToast=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(window.__tt);window.__tt=setTimeout(()=>toast.classList.remove('on'),2200);};
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);sereToast('Copied '+b.dataset.copy);}catch(e){sereToast('Copy blocked, select it instead');}}));
}
