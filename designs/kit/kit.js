/* SereCloud sample-site kit: every button on these demo sites does something real in the browser.
   Nothing is sent anywhere: bookings, orders and forms finish with a confirmation screen. */
(function(){
const K=window.K=window.K||{};K.calc=K.calc||{};K.hooks=K.hooks||{};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=K.money=(n,int)=>'$'+(int&&Math.round(n)===n?n.toFixed(0):n.toFixed(2));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromIso=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c);};
const t12=hm=>{let[h,m]=hm.split(':').map(Number);const ap=h>=12?'PM':'AM';h=h%12||12;return h+(m?':'+pad(m):'')+' '+ap;};
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const niceDate=d=>DAYS[d.getDay()]+', '+MON[d.getMonth()]+' '+d.getDate();
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)/4294967295;};
const ref=p=>(p||'')+'-'+Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const CHECK='<div class="k-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>';

/* toast */
let tt;K.toast=msg=>{let t=$('.k-toast');if(!t){t=document.createElement('div');t.className='k-toast';t.setAttribute('role','status');document.body.appendChild(t);}t.textContent=msg;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600);};

/* calendar file */
K.ics=({title,date,time,mins=60,loc='',desc=''})=>{
  const d=fromIso(date);const[h,m]=(time||'09:00').split(':').map(Number);d.setHours(h,m,0,0);const e=new Date(d.getTime()+mins*60000);
  const f=x=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';
  const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SereCloud sample//EN','BEGIN:VEVENT','UID:'+Date.now()+'@sample','DTSTAMP:'+f(new Date()),'DTSTART:'+f(d),'DTEND:'+f(e),'SUMMARY:'+title,'LOCATION:'+loc,'DESCRIPTION:'+desc,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download=title.replace(/[^\w]+/g,'-').toLowerCase()+'.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);K.toast('Calendar invite downloaded');
};

/* form helpers */
function label(form,name){
  const els=$$(`[name="${name}"]`,form);if(!els.length)return '';
  const e=els[0];
  if(e.type==='radio'){const c=els.find(x=>x.checked);return c?(c.dataset.label||c.closest('label')?.querySelector('b')?.textContent||c.value):'';}
  if(e.type==='checkbox'){return els.filter(x=>x.checked).map(x=>x.dataset.label||x.closest('label')?.querySelector('b')?.textContent||x.value).join(', ')||'None';}
  if(e.tagName==='SELECT')return e.options[e.selectedIndex]?.text||'';
  if(e.type==='hidden')return e.dataset.label||e.value;
  return e.value.trim();
}
function fill(scope,form,extra={}){
  $$('[data-out]',scope).forEach(o=>{const k=o.dataset.out;const v=k in extra?extra[k]:label(form,k);o.textContent=v||'—';const row=o.closest('[data-hide-empty]');if(row)row.hidden=!v||v==='None';});
}
function validate(scope){
  let ok=true,first=null;
  $$('input,select,textarea',scope).forEach(el=>{
    if(el.disabled)return;
    if(el.type==='radio'){if(!el.required)return;const g=$$(`[name="${el.name}"]`,scope);if(!g.some(x=>x.checked)){ok=false;first=first||g[0].closest('label')||el;}return;}
    let bad=false;
    if(el.type==='hidden'){bad=el.required&&!el.value;}
    else bad=!el.checkValidity();
    el.classList.toggle('bad',bad&&el.type!=='hidden');
    if(bad){ok=false;first=first||(el.type==='hidden'?el.parentElement:el);}
  });
  const groups=$$('[data-min-check]',scope);groups.forEach(g=>{const n=+g.dataset.minCheck;if($$('input:checked',g).length<n){ok=false;first=first||g;}});
  const err=$('.k-err',scope);if(err)err.textContent=ok?'':(scope.dataset.msg||'Please fill in the highlighted fields.');
  if(!ok&&first){first.scrollIntoView({block:'center',behavior:'smooth'});const f=first.matches?.('input,select,textarea')?first:null;f&&f.focus({preventScroll:true});}
  return ok;
}
document.addEventListener('input',e=>{if(e.target.classList?.contains('bad')&&e.target.checkValidity())e.target.classList.remove('bad');});

/* pickers */
function initDays(box){
  const name=box.dataset.name,count=+box.dataset.count||14,closed=(box.dataset.closed||'').split(',').filter(Boolean).map(Number),start=+(box.dataset.start||0);
  const inp=document.createElement('input');inp.type='hidden';inp.name=name;inp.required=true;box.after(inp);
  const t=new Date();t.setHours(0,0,0,0);
  for(let i=start;i<start+count;i++){const d=new Date(t);d.setDate(t.getDate()+i);const b=document.createElement('button');b.type='button';
    b.innerHTML=`<small>${i===0?'Today':i===1?'Tmrw':DAYS[d.getDay()]}</small><span>${d.getDate()}</span><small>${MON[d.getMonth()]}</small>`;
    b.disabled=closed.includes(d.getDay());b.title=b.disabled?'Closed':niceDate(d);
    b.onclick=()=>{$$('button',box).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');inp.value=iso(d);inp.dataset.label=niceDate(d);inp.dispatchEvent(new Event('change',{bubbles:true}));box.closest('form')&&$$(`.k-times[data-for="${name}"]`,box.closest('form')).forEach(renderTimes);};
    box.appendChild(b);}
}
function slotsFor(box,day){
  const spec=(box.dataset['slots'+day.getDay()]??box.dataset.slots)||'09:00-17:00';if(spec==='closed')return[];
  const step=+box.dataset.step||30,out=[];
  spec.split(',').forEach(r=>{const[a,b]=r.split('-');let[h,m]=a.split(':').map(Number);const[eh,em]=b.split(':').map(Number);let x=h*60+m;const end=eh*60+em;for(;x<=end;x+=step)out.push(pad(Math.floor(x/60))+':'+pad(x%60));});
  return out;
}
function renderTimes(box){
  const form=box.closest('form');const di=form&&$(`[name="${box.dataset.for}"]`,form);let inp=box._inp;
  if(!inp){inp=box._inp=document.createElement('input');inp.type='hidden';inp.name=box.dataset.name;inp.required=true;box.after(inp);}
  inp.value='';inp.dataset.label='';box.innerHTML='';
  if(!di||!di.value){box.innerHTML='<p class="none">Pick a day first.</p>';return;}
  const day=fromIso(di.value),now=new Date(),busy=+box.dataset.busy||.3;
  const slots=slotsFor(box,day);if(!slots.length){box.innerHTML='<p class="none">Closed that day.</p>';return;}
  slots.forEach(s=>{const b=document.createElement('button');b.type='button';b.textContent=t12(s);
    const dt=new Date(day);const[h,m]=s.split(':').map(Number);dt.setHours(h,m);
    b.disabled=dt<now||hash(di.value+s+(box.dataset.seed||''))<busy;if(b.disabled)b.title='Not available';
    b.onclick=()=>{$$('button',box).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');inp.value=s;inp.dataset.label=t12(s);inp.dispatchEvent(new Event('change',{bubbles:true}));};
    box.appendChild(b);});
  if(!$$('button:not(:disabled)',box).length)box.insertAdjacentHTML('beforeend','<p class="none">Fully booked. Try another day.</p>');
}
K.renderTimes=renderTimes;

/* wizards */
function initWiz(form){
  const steps=$$('.k-step',form);const done=$('.k-done',form);let i=0;
  const prog=document.createElement('div');prog.className='k-prog';prog.innerHTML=steps.map(()=>'<i></i>').join('');form.prepend(prog);
  const lab=document.createElement('div');lab.className='k-steplabel';prog.after(lab);
  const show=(n,quiet)=>{i=n;steps.forEach((s,j)=>s.classList.toggle('on',j===i));$$('i',prog).forEach((x,j)=>x.classList.toggle('on',j<=i));lab.textContent=`Step ${i+1} of ${steps.length}`+(steps[i].dataset.title?' · '+steps[i].dataset.title:'');fill(steps[i],form,K.hooks[form.dataset.wiz+':extra']?.(form)||{});K.hooks[form.dataset.wiz+':step']?.(form,i);
    if(!quiet){const r=form.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.6)scrollBy({top:r.top-110,behavior:'smooth'});}};
  form.addEventListener('click',e=>{
    if(e.target.closest('.k-next')){e.preventDefault();if(validate(steps[i]))show(i+1);}
    if(e.target.closest('.k-back')){e.preventDefault();show(i-1);}
    if(e.target.closest('[data-reset]')){e.preventDefault();form.reset();$$('[aria-pressed=true]',form).forEach(b=>b.setAttribute('aria-pressed','false'));$$('input[type=hidden]',form).forEach(h=>{h.value='';h.dataset.label='';});$$('.k-times',form).forEach(renderTimes);done.classList.remove('on');prog.hidden=lab.hidden=false;show(0);K.hooks[form.dataset.wiz+':reset']?.(form);}
    const ics=e.target.closest('[data-ics]');if(ics){e.preventDefault();const g=n=>($(`[name="${n}"]`,form)||{}).value;K.ics({title:ics.dataset.ics.replace(/\{(\w+)\}/g,(_,k)=>label(form,k)),date:g('date'),time:g('time')||'09:00',mins:+(ics.dataset.mins||60),loc:ics.dataset.loc||'',desc:'Sample booking made on a SereCloud demo site.'});}
  });
  form.addEventListener('change',()=>fill(steps[i],form,K.hooks[form.dataset.wiz+':extra']?.(form)||{}));
  form.addEventListener('submit',e=>{e.preventDefault();if(!validate(steps[i]))return;
    const btn=e.submitter;if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent='Confirming…';}
    setTimeout(()=>{if(btn){btn.disabled=false;btn.textContent=btn.dataset.t;}
      const extra={ref:ref(form.dataset.ref||'SC'),...(K.hooks[form.dataset.wiz+':extra']?.(form)||{}),...(K.hooks[form.dataset.wiz]?.(form)||{})};
      steps.forEach(s=>s.classList.remove('on'));prog.hidden=lab.hidden=true;fill(done,form,extra);done.classList.add('on');
      const list=store.get('k-bookings',[]);list.push({site:document.title,wiz:form.dataset.wiz,ref:extra.ref,at:Date.now()});store.set('k-bookings',list.slice(-20));
      if(!form.closest('dialog')){const r=form.getBoundingClientRect();if(r.top<70)scrollBy({top:r.top-110,behavior:'smooth'});}
    },700);
  });
  show(0,true);
}

/* simple forms */
function initSimple(form){
  form.addEventListener('submit',e=>{e.preventDefault();if(!validate(form))return;const btn=e.submitter;if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent='Sending…';}
    setTimeout(()=>{if(btn){btn.disabled=false;btn.textContent=btn.dataset.t;}const ok=form.nextElementSibling;if(ok&&ok.classList.contains('k-done')){fill(ok,form,{ref:ref(form.dataset.ref||'SC'),...(K.hooks[form.dataset.hook]?.(form)||{})});form.hidden=true;ok.classList.add('on');ok.scrollIntoView({block:'nearest',behavior:'smooth'});}else K.toast(form.dataset.ok||'Sent. Thank you!');},650);
  });
  const ok=form.nextElementSibling;ok&&ok.addEventListener('click',e=>{if(e.target.closest('[data-again]')){form.reset();form.hidden=false;ok.classList.remove('on');}});
}

/* cart */
function initCart(){
  const btn=$('.k-cart-btn');if(!btn)return;
  const key='k-cart:'+location.pathname;let cart=store.get(key,[]);
  const cfg={steps:(btn.dataset.steps||'Order received|Being prepared|Ready for pickup').split('|'),tax:+(btn.dataset.tax||0.07),open:btn.dataset.from||'07:00',close:btn.dataset.until||'20:00',prep:+(btn.dataset.prep||15),noun:btn.dataset.noun||'order',ref:btn.dataset.ref||'ORD'};
  const shade=document.createElement('div');shade.className='k-shade';
  const d=document.createElement('aside');d.className='k-drawer';d.setAttribute('aria-label','Your order');d.setAttribute('aria-hidden','true');
  document.body.append(shade,d);
  const save=()=>{store.set(key,cart);const n=cart.reduce((a,x)=>a+x.qty,0);$('b',btn).textContent=n;btn.setAttribute('aria-label',`Open ${cfg.noun}, ${n} items`);};
  const sub=()=>cart.reduce((a,x)=>a+x.price*x.qty,0);
  const open=()=>{d.classList.add('on');shade.classList.add('on');d.setAttribute('aria-hidden','false');};
  const close=()=>{d.classList.remove('on');shade.classList.remove('on');d.setAttribute('aria-hidden','true');};
  K.openCart=()=>{view();open();};
  shade.onclick=close;btn.onclick=()=>{view();open();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  K.add=(name,price,opt='')=>{const id=name+'|'+opt;const f=cart.find(x=>x.id===id);f?f.qty++:cart.push({id,name,opt,price,qty:1});save();btn.classList.remove('bump');void btn.offsetWidth;btn.classList.add('bump');K.toast(`Added ${name}`);if(d.classList.contains('on'))view();};
  function head(t,back){return `<div class="dh">${back?'<button class="k-x" data-v="cart" aria-label="Back">‹</button>':''}<h3>${t}</h3><button class="k-x" data-x aria-label="Close">×</button></div>`;}
  function view(){
    if(!cart.length){d.innerHTML=head('Your '+cfg.noun)+'<div class="dbody"><div class="k-empty"><p style="font-size:40px">🛍️</p><p><b>Nothing here yet.</b></p><p>Add something from the menu.</p></div></div>';return;}
    const s=sub();
    d.innerHTML=head('Your '+cfg.noun)+'<div class="dbody">'+cart.map((x,j)=>`<div class="k-line"><b>${x.name}</b><b>${money(x.price*x.qty)}</b><small>${x.opt||money(x.price)+' each'}</small><span class="k-qty"><button data-q="${j}" data-d="-1" aria-label="Fewer">−</button><span>${x.qty}</span><button data-q="${j}" data-d="1" aria-label="More">+</button></span></div>`).join('')+
    `</div><div class="dfoot"><div class="k-sum"><div><span>Subtotal</span><span>${money(s)}</span></div><div><span>Tax</span><span>${money(s*cfg.tax)}</span></div></div><div class="k-tot"><span>Total</span><span>${money(s*(1+cfg.tax))}</span></div><button class="btn block" data-v="checkout">Checkout</button></div>`;
  }
  function times(){const out=[];const n=new Date();const[ch,cm]=cfg.close.split(':').map(Number);const[oh,om]=cfg.open.split(':').map(Number);let t=new Date(n.getTime()+cfg.prep*60000);t.setMinutes(Math.ceil(t.getMinutes()/15)*15,0,0);const o=new Date(n);o.setHours(oh,om,0,0);if(t<o)t=new Date(o.getTime()+cfg.prep*60000);
    const c=new Date(n);c.setHours(ch,cm,0,0);let day='Today';if(t>c){t=new Date(o.getTime()+86400000+cfg.prep*60000);c.setDate(c.getDate()+1);day='Tomorrow';}
    if(t.getMinutes()%15)t.setMinutes(Math.ceil(t.getMinutes()/15)*15,0,0);
    for(let k=0;k<12&&t<=c;k++){out.push(`${day} ${t12(pad(t.getHours())+':'+pad(t.getMinutes()))}`);t=new Date(t.getTime()+15*60000);}return out;}
  function checkout(){const s=sub();const ts=times();
    d.innerHTML=head('Checkout',true)+`<div class="dbody"><form class="k-f" id="k-co" novalidate>
      <label class="fl">Pickup time<select name="when" required>${ts.map((x,j)=>`<option>${j===0?x+' (soonest)':x}</option>`).join('')}</select></label>
      <label class="fl">Name for the ${cfg.noun}<input name="nm" required autocomplete="name" placeholder="Your name"></label>
      <label class="fl">Mobile number<input name="ph" type="tel" required autocomplete="tel" placeholder="(941) 555-0123" pattern=".*(\\d\\D*){7,}"></label>
      <label class="fl">Notes <span class="muted" style="font-weight:500">(optional)</span><textarea name="nt" placeholder="Allergies, extra napkins…" style="min-height:70px"></textarea></label>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px"><label class="k-choice"><input type="radio" name="pay" value="Pay at pickup" checked><span><b>Pay at pickup</b><small>Card or cash</small></span></label><label class="k-choice"><input type="radio" name="pay" value="Paid online"><span><b>Pay now</b><small>Demo only, no charge</small></span></label></div>
      <p class="k-err"></p></form></div><div class="dfoot"><div class="k-tot"><span>Total</span><span>${money(s*(1+cfg.tax))}</span></div><button class="btn block" form="k-co" type="submit">Place ${cfg.noun}</button></div>`;
    const f=$('#k-co',d);f.addEventListener('submit',e=>{e.preventDefault();if(!validate(f))return;const b=$('.dfoot .btn',d);b.disabled=true;b.textContent='Placing…';setTimeout(()=>placed(f,s),800);});
  }
  function placed(f,s){const no=ref(cfg.ref);const when=f.when.value.replace(' (soonest)','');const nm=f.nm.value.trim().split(' ')[0];const items=cart.map(x=>`${x.qty}× ${x.name}`).join(', ');
    const orders=store.get('k-orders',[]);orders.push({no,at:Date.now()});store.set('k-orders',orders.slice(-10));
    cart=[];save();
    d.innerHTML=head('Order placed')+`<div class="dbody" style="text-align:center">${CHECK}<h3 style="font-size:28px">Thanks, ${nm}!</h3><p class="muted">We'll have it ready ${when.replace(/^(Today|Tomorrow) /,(m,a)=>a.toLowerCase()+' at ')}.</p><p><span class="k-ref">${no}</span></p>
      <div class="k-track">${cfg.steps.map((x,j)=>`<div${j===0?' class="on now"':''}><i>${j+1}</i><span><b>${x}</b><small class="t"></small></span></div>`).join('')}</div>
      <div class="k-sum"><div><span>Items</span><span>${items}</span></div><div><span>Total</span><span>${money(s*(1+cfg.tax))}</span></div><div><span>Payment</span><span>${f.pay.value}</span></div></div>
      <p class="muted" style="font-size:13px;margin-top:14px">This is a demo order on a sample site. Nothing was charged and no order was sent.</p></div>
      <div class="dfoot"><button class="btn block" data-x>Done</button></div>`;
    const rows=$$('.k-track div',d);const stamp=()=>new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});$('.t',rows[0]).textContent=stamp();
    rows.slice(1).forEach((r,j)=>setTimeout(()=>{rows.forEach(x=>x.classList.remove('now'));r.classList.add('on','now');$('.t',r).textContent=stamp();if(j===rows.length-2)K.toast(`${no}: ${cfg.steps[cfg.steps.length-1]}`);},(j+1)*5000));
  }
  d.addEventListener('click',e=>{const t=e.target.closest('[data-x],[data-v],[data-q]');if(!t)return;
    if(t.dataset.x!==undefined)close();
    if(t.dataset.v==='cart')view();if(t.dataset.v==='checkout')checkout();
    if(t.dataset.q!==undefined){const x=cart[+t.dataset.q];x.qty+=+t.dataset.d;if(x.qty<1)cart.splice(+t.dataset.q,1);save();view();}});
  document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(!a)return;e.preventDefault();
    if(a.dataset.custom){const dl=$(a.dataset.custom);dl._base={name:a.dataset.name,price:+a.dataset.price};$('[data-cname]',dl).textContent=a.dataset.name;const f=$('form',dl);f.reset();upd(dl);dl.showModal();return;}
    K.add(a.dataset.name,+a.dataset.price,a.dataset.opt||'');});
  function upd(dl){const f=$('form',dl);let p=dl._base.price;$$('input:checked,select',f).forEach(i=>{const o=i.tagName==='SELECT'?i.options[i.selectedIndex]:i;p+=+(o.dataset.delta||0);});$('[data-cprice]',dl).textContent=money(p);return p;}
  $$('dialog.k-custom').forEach(dl=>{const f=$('form',dl);f.addEventListener('change',()=>upd(dl));f.addEventListener('submit',e=>{e.preventDefault();const p=upd(dl);const opt=$$('input:checked,select',f).map(i=>i.tagName==='SELECT'?i.options[i.selectedIndex].dataset.label||i.value:i.dataset.label||i.value).filter(Boolean).join(' · ');K.add(dl._base.name,p,opt);dl.close();});});
  save();
}

/* lightbox */
function initGal(){
  const items=$$('.k-gal button');if(!items.length)return;
  const lb=document.createElement('div');lb.className='k-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
  lb.innerHTML='<div><img alt=""><p></p></div><button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button>';document.body.appendChild(lb);
  let i=0;const show=n=>{i=(n+items.length)%items.length;const im=$('img',items[i]);$('img',lb).src=im.dataset.big||im.src;$('p',lb).textContent=im.alt;};
  items.forEach((b,j)=>b.onclick=()=>{show(j);lb.classList.add('on');});
  lb.onclick=e=>{if(e.target===lb||e.target.closest('.x'))lb.classList.remove('on');if(e.target.closest('.pv'))show(i-1);if(e.target.closest('.nx'))show(i+1);};
  document.addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1);});
}

/* hours */
function parseH(v){if(!v||v==='closed')return null;const[a,b]=v.split('-').map(Number);return[a,b];}
const fmtH=h=>{const hh=Math.floor(h),mm=Math.round((h-hh)*60);return t12(pad(hh)+':'+pad(mm));};
function initHours(){
  $$('[data-hours]').forEach(el=>{const H=JSON.parse(el.dataset.hours);const n=new Date();const d=n.getDay();const now=n.getHours()+n.getMinutes()/60;
    if(el.classList.contains('k-hours')){el.innerHTML=[1,2,3,4,5,6,0].map(k=>{const r=parseH(H[k]);return `<div class="${k===d?'today':''}"><span>${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][k]}</span><span>${r?fmtH(r[0])+' – '+fmtH(r[1]):'Closed'}</span></div>`;}).join('');return;}
    const r=parseH(H[d]);let txt,yes=false;
    if(r&&now>=r[0]&&now<r[1]){yes=true;txt='Open now · until '+fmtH(r[1]);}
    else{let k=0,nx=null;for(;k<8;k++){const dd=(d+k)%7;const rr=parseH(H[dd]);if(rr&&(k>0||now<rr[0])){nx=[dd,rr];break;}}txt='Closed now'+(nx?' · opens '+(k===0?'today':k===1?'tomorrow':DAYS[nx[0]])+' '+fmtH(nx[1][0]):'');}
    el.classList.add('k-open');el.classList.toggle('yes',yes);el.innerHTML='<i></i>'+txt;});
}

document.addEventListener('DOMContentLoaded',()=>{
  /* sample bar */
  if(!$('.sc-bar')){const b=document.createElement('div');b.className='sc-bar';b.innerHTML='Sample website by <a href="/" target="_top">SereCloud</a>. A made-up business; every button works, nothing is sent. <a href="/designs/" target="_top">See all designs</a>';document.body.prepend(b);}
  /* nav */
  const bg=$('.k-burger');bg&&bg.addEventListener('click',()=>{const o=document.body.classList.toggle('k-menu');bg.setAttribute('aria-expanded',o);});
  $$('.k-links a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('k-menu');bg&&bg.setAttribute('aria-expanded','false');}));
  const links=$$('.k-links a[href^="#"]:not(.btn)');const secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  if(secs.length){const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>spy.observe(s));}
  /* reveal */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});$$('.k-rv').forEach(x=>io.observe(x));
  /* tabs */
  document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(!t)return;const[g,n]=t.dataset.tab.split(':');
    $$(`[data-tab^="${g}:"]`).forEach(b=>b.setAttribute('aria-selected',b===t));
    $$(`[data-panel^="${g}:"]`).forEach(p=>{const on=n==='all'||p.dataset.panel.split(':')[1].split(' ').includes(n);p.hidden=!on;if(on){p.classList.remove('k-fade');void p.offsetWidth;p.classList.add('k-fade');}});});
  $$('.k-tabs').forEach(tb=>{tb.setAttribute('role','tablist');$$('[data-tab]',tb).forEach(b=>{b.setAttribute('role','tab');if(!b.hasAttribute('aria-selected'))b.setAttribute('aria-selected','false');});});
  /* dialogs */
  document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();const dl=$(o.dataset.open);if(dl){K.hooks['open:'+dl.id]?.(o,dl);dl.showModal();}}
    const c=e.target.closest('[data-close]');if(c){c.closest('dialog')?.close();}
    if(e.target.tagName==='DIALOG'&&e.target.classList.contains('k-dlg')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  /* widgets */
  $$('.k-days').forEach(initDays);$$('.k-times').forEach(renderTimes);
  $$('form.k-wiz').forEach(initWiz);$$('form.k-simple').forEach(initSimple);
  $$('form.k-sub').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const i=$('input',f);if(!i.checkValidity()){i.focus();K.toast('Enter a valid email');return;}f.outerHTML=`<p style="margin-top:12px;font-weight:700;color:#fff">You're on the list. Thanks!</p>`;}));
  $$('form[data-zips]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const z=$('input',f).value.trim();const o=$('.k-zipout',f.parentElement)||f.nextElementSibling;const ok=f.dataset.zips.split(',').includes(z);
    o.innerHTML=!/^\d{5}$/.test(z)?'Enter a 5-digit ZIP code.':ok?`<b style="color:#1e9e4a">✓ Yes, we cover ${z}.</b> ${f.dataset.yes||''}`:`<b>We don't usually cover ${z}</b>, but call us. ${f.dataset.no||''}`;}));
  $$('.k-ba input').forEach(r=>{const f=()=>r.closest('.k-ba').style.setProperty('--p',r.value+'%');r.addEventListener('input',f);f();});
  $$('[data-calc]').forEach(c=>{const fn=K.calc[c.dataset.calc];if(!fn)return;const run=()=>fn(c);c.addEventListener('input',run);c.addEventListener('change',run);run();});
  $$('[data-count-to]').forEach(el=>{const to=+el.dataset.countTo,dec=+(el.dataset.dec||0);const o=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/1400);el.textContent=(to*(1-Math.pow(1-p,3))).toFixed(dec)+(el.dataset.suf||'');if(p<1)requestAnimationFrame(step);};requestAnimationFrame(step);});o.observe(el);});
  initHours();initGal();initCart();
  K.ready?.();
});
})();
