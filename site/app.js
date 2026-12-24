/* Shared: helpers, one scroll/animation loop, live diagrams, direction switching */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,k,dt)=>RM?b:lerp(a,b,1-Math.exp(-k*dt)),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const pinP=r=>clamp(-r.top/Math.max(1,r.height-innerHeight));

/* One rAF loop. A task runs only while its element is near the viewport. */
const tasks=[];
const taskIO=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target._t;if(t)t.on=e.isIntersecting}),{rootMargin:'25% 0px'});
function onView(el,fn){const t={el,fn,on:false};el._t=t;tasks.push(t);taskIO.observe(el)}
let last=performance.now();
requestAnimationFrame(function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const t of tasks)if(t.on)t.fn(t.el.getBoundingClientRect(),dt,now/1000);
  requestAnimationFrame(loop);
});

/* Reveal: children rise in sequence */
const riseIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');riseIO.unobserve(e.target)}}),{threshold:.12});

const svgIO=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target;if(RM){s.setCurrentTime(1.3);s.pauseAnimations()}else e.isIntersecting?s.unpauseAnimations():s.pauseAnimations()}));



/* The address lives once, in the page's structured data */
const MAIL=JSON.parse($('script[type="application/ld+json"]').textContent).email.replace('mailto:','');

/* Certificate viewer */
const dlg=$('#dlg');
$('button',dlg).onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
document.addEventListener('click',e=>{const z=e.target.closest('[data-cert]');if(!z)return;
  const c=CERTS[z.dataset.cert],im=$('img',dlg);im.src=`/assets/certs/${c.i}.jpg`;im.alt=`${c.n} ${c.d} certificate`;dlg.showModal()});

/* Phone menu */
const mb=$('#menu-btn'),links=$('#nav');
const menu=o=>{links.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')};
mb.onclick=()=>menu(!links.classList.contains('open'));
links.addEventListener('click',()=>menu(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){menu(false);mb.focus()}});

/* Each page script registers its behaviour here; it starts once everything has loaded */
const DIRS={};
document.addEventListener('DOMContentLoaded',()=>{
  const main=$('main');DIRS[main.id](main);
  $$('.rise',main).forEach(x=>riseIO.observe(x));$$('svg.dia',main).forEach(x=>svgIO.observe(x));
  /* highlight the section in view */
  const na=$$('a',links),secs=na.map(a=>$(a.hash));let act=-2;
  tasks.push({el:main,on:true,fn(){let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.5)k=i});if(k!==act){act=k;na.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}}});
});

/* Horizontal drag helper: dx callback, and suppresses the click after a real drag */
function drag(el,move,end){
  let x=null,sum=0;
  el.addEventListener('pointerdown',e=>{x=e.clientX;sum=0});
  addEventListener('pointermove',e=>{if(x===null)return;const d=e.clientX-x;x=e.clientX;sum+=Math.abs(d);move(d)},{passive:true});
  const up=()=>{if(x!==null){x=null;end&&end(sum)}};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{if(sum>8){e.preventDefault();e.stopPropagation()}},true);
  el.addEventListener('dragstart',e=>e.preventDefault());
}
