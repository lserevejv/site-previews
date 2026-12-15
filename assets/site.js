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
