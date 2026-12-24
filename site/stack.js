/* Direction 2: big colour cards that stack, coverflow, rolling years, pills you can throw */
DIRS.stack=root=>{
  /* words light up with scroll */
  const lit=$('.litsec',root),ws=$$('.say>span',lit);
  onView(lit,r=>{const p=pinP(r)*1.15*ws.length;ws.forEach((w,i)=>w.style.setProperty('--o',clamp(p-i+1).toFixed(2)))});

  /* stacking cards: earlier ones shrink back */
  const slabs=$$('.slab',root),slots=$$('.slot',root);
  onView($('.deck',root),()=>{const tops=slots.map(s=>s.getBoundingClientRect().top),flat=innerWidth<=900;
    slabs.forEach((s,i)=>s.style.setProperty('--q',flat||i===3?0:clamp(1-(tops[i+1]-90)/(innerHeight*.8)).toFixed(3)))});

  /* coverflow */
  const cov=$('.cover',root),as=$$('a',cov),gl=$$('.glow i',root),cc=$('.covercap',root),n=SITES.length;let c=0,auto=true,tm=0,dx=0;
  function place(){as.forEach((a,i)=>{let d=((i-c)%n+n)%n;if(d>n/2)d-=n;const s=Math.sign(d),q=Math.abs(d);
      a.style.transform=`translate(-50%,-50%) translateX(${s*(q?38+q*24:0)}%) translateZ(${-q*170}px) rotateY(${-s*Math.min(q,1)*46}deg)`;a.style.zIndex=10-q;a.style.opacity=q>2?0:1-q*.22;a.tabIndex=d?-1:0;a.classList.toggle('front',!d)});
    gl.forEach((g,i)=>g.classList.toggle('on',i===c));$('b',cc).textContent=SITES[c].n;$('span',cc).textContent=SITES[c].d+' · '+dom(SITES[c])}
  const go=d=>{c=((c+d)%n+n)%n;place()},stop=()=>auto=false;
  as.forEach((a,i)=>a.addEventListener('click',e=>{if(i!==c){e.preventDefault();stop();c=i;place()}}));
  $$('.rnd',root).forEach(b=>b.onclick=()=>{stop();go(+b.dataset.d)});
  cov.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();stop();go(k)}});
  drag(cov,d=>{dx+=d;if(Math.abs(dx)>70){stop();go(-Math.sign(dx));dx=0}},()=>dx=0);
  onView(cov,(r,dt)=>{if(!auto||RM||cov.matches(':hover'))return;tm+=dt;if(tm>2.8){tm=0;go(1)}});place();

  /* rolling years */
  const roll=$('.roll',root),reel=$('.reel i',roll),jobs=$$('article',roll),pr=$$('.prog b',roll);let yy=8;
  onView(roll,(r,dt)=>{const p=pinP(r)*JOBS.length,i=Math.min(JOBS.length-1,p|0),f=clamp(p-i),j=JOBS[i];
    yy=damp(yy,lerp(j.y[0],j.y[1],smooth(.1,.9,f))-2018,8,dt);const lo=Math.floor(yy),y=lo+smooth(.25,.75,yy-lo);reel.style.transform=`translateY(${(-y/9*100).toFixed(3)}%)`;
    jobs.forEach((a,k)=>{a.classList.toggle('on',k===i);a.classList.toggle('past',k<i)});pr.forEach((b,k)=>b.style.transform=`scaleX(${clamp(p-k).toFixed(3)})`)});

  /* certificate fan */
  const fan=$('.fan',root);let fs=0;
  onView(fan,(r,dt)=>{fs=damp(fs,smooth(.95,.4,(r.top+r.height*.2)/innerHeight),7,dt);fan.style.setProperty('--s',fs.toFixed(3))});
  $$('.cert',fan).forEach(el=>{el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();el.style.setProperty('--mx',((e.clientX-b.left)/b.width*100).toFixed(0)+'%')});
    el.addEventListener('pointerdown',()=>$$('.cert',fan).forEach(x=>x.classList.toggle('up',x===el)))});

  /* contact: letters lift near the cursor, buttons pull toward it */
  const bye=$('.bye',root),wavy=$('.wavy',bye),ch=$$('.wavy i',bye),mg=$$('.mag',bye),amp=ch.map(()=>0);let mx=-1e4,my=-1e4;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  onView(bye,(r,dt,t)=>{if(RM)return;const wr=wavy.getBoundingClientRect(),yc=wr.top+wr.height/2;
    ch.forEach((x,i)=>{const d=Math.hypot(mx-(wr.left+x.offsetLeft-wavy.offsetLeft+x.offsetWidth/2),my-yc);amp[i]=damp(amp[i],smooth(170,0,d),10,dt);
      x.style.transform=`translateY(${(-amp[i]*26+Math.sin(t*2-i*.35)*2.5).toFixed(1)}px)`;x.style.color=amp[i]>.02?`color-mix(in srgb,#ffd84d ${Math.round(amp[i]*100)}%,#fff)`:''});
    mg.forEach(b=>{const q=b.getBoundingClientRect(),X=mx-(q.left+q.width/2),Y=my-(q.top+q.height/2);b.style.translate=Math.hypot(X,Y)<110?`${X*.25}px ${Y*.25}px`:'0 0'})});

  /* physics pit: the library loads only when it is close */
  const pit=$('.pit',root),io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();
    const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js';s.onload=()=>physics(pit);document.head.append(s)});
  io.observe(pit);
};
function physics(pit){
  const {Engine,Bodies,Body,Composite,Constraint}=Matter,eng=Engine.create(),els=$$('.pill',pit);eng.gravity.y=1.1;
  let W=pit.clientWidth,Hh=pit.clientHeight,walls=[];
  const wall=()=>{Composite.remove(eng.world,walls);const o={isStatic:true};walls=[Bodies.rectangle(W/2,Hh+40,W+400,80,o),Bodies.rectangle(-40,Hh/2-1000,80,Hh+2600,o),Bodies.rectangle(W+40,Hh/2-1000,80,Hh+2600,o)];Composite.add(eng.world,walls)};wall();
  const bs=els.map((e,i)=>{const w=e.offsetWidth,h=e.offsetHeight,b=Bodies.rectangle(clamp(Math.random()*W,w/2+4,W-w/2-4),-60-i*70,w,h,{chamfer:{radius:h/2-1},restitution:.35,friction:.25,angle:(Math.random()-.5)*.9});b._w=w;b._h=h;return b});
  Composite.add(eng.world,bs);
  const paint=()=>bs.forEach((b,i)=>els[i].style.transform=`translate(${(b.position.x-b._w/2).toFixed(1)}px,${(b.position.y-b._h/2).toFixed(1)}px) rotate(${b.angle.toFixed(3)}rad)`);
  pit.classList.add('phys');
  const toss=(b,x,y)=>{Body.setVelocity(b,{x:(Math.random()-.5)*x,y:-y*(.5+Math.random()*.5)});Body.setAngularVelocity(b,(Math.random()-.5)*.4)};
  let hold=null;
  els.forEach((e,i)=>e.addEventListener('pointerdown',v=>{
    if(v.pointerType==='touch')return toss(bs[i],16,18);
    const r=pit.getBoundingClientRect(),p={x:v.clientX-r.left,y:v.clientY-r.top};
    hold=Constraint.create({pointA:p,bodyB:bs[i],pointB:{x:p.x-bs[i].position.x,y:p.y-bs[i].position.y},stiffness:.12,damping:.1,length:0});Composite.add(eng.world,hold);v.preventDefault()}));
  addEventListener('pointermove',v=>{if(!hold)return;const r=pit.getBoundingClientRect();hold.pointA={x:v.clientX-r.left,y:v.clientY-r.top}});
  addEventListener('pointerup',()=>{if(hold){Composite.remove(eng.world,hold);hold=null}});
  $('.shake',pit).onclick=()=>bs.forEach(b=>toss(b,26,26));
  new ResizeObserver(()=>{if(pit.clientWidth&&pit.clientWidth!==W){W=pit.clientWidth;Hh=pit.clientHeight;wall();bs.forEach(b=>Body.setPosition(b,{x:clamp(b.position.x,b._w/2,W-b._w/2),y:Math.min(b.position.y,Hh-b._h)}))}}).observe(pit);
  if(RM){for(let i=0;i<500;i++)Engine.update(eng,16.6);paint()}
  let acc=0;
  onView(pit,(r,dt)=>{acc+=dt;let k=0;while(acc>1/60&&k++<4){Engine.update(eng,1000/60);acc-=1/60}
    bs.forEach(b=>{if(b.position.y>Hh+200||b.position.x<-150||b.position.x>W+150){Body.setPosition(b,{x:W/2,y:-80});Body.setVelocity(b,{x:0,y:0})}});paint()});
}

/* Hero: heavy letters, a deck to flick through, and the whole screen shrinks back like the first card */
function heroStack(){
  const sh=$('.sh'),box=$('.sh-in',sh),ls=$$('h1 i',sh),pack=$('.pack',sh),cards=$$('.pc',pack),n=cards.length;
  let order=cards.map((_,i)=>i),busy=false,auto=true,tm=0,mx=-1e4,my=-1e4,born=performance.now();
  $$('svg.dia',sh).forEach(x=>svgIO.observe(x));
  const POSE=[[0,0,-4],[16,-6,5],[-14,-14,-11],[22,-20,13]];
  function place(){order.forEach((c,k)=>{const e=cards[c],p=POSE[k];e.style.zIndex=n-k;e.style.transform=`translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg) scale(${1-k*.03})`;e.classList.toggle('top',!k)});box.style.background=cards[order[0]].dataset.bg}
  function next(dir=1){if(busy)return;busy=true;tm=0;const e=cards[order[0]];
    order.push(order.shift());
    if(RM){place();busy=false;return}
    e.style.transform=`translate(${dir*125}%,-6%) rotate(${dir*24}deg)`;box.style.background=cards[order[0]].dataset.bg;
    order.slice(0,-1).forEach((c,k)=>{const p=POSE[k];cards[c].style.transform=`translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg) scale(${1-k*.03})`;cards[c].style.zIndex=n-k});e.style.zIndex=n+1;
    setTimeout(()=>{place();busy=false},330)}
  place();
  let sx=null,sy=0,dx=0;
  pack.addEventListener('pointerdown',e=>{if(busy)return;auto=false;sx=e.clientX;sy=e.clientY;dx=0;cards[order[0]].classList.add('drag')});
  addEventListener('pointermove',e=>{mx=e.pointerType==='mouse'?e.clientX:-1e4;my=e.clientY;if(sx===null)return;dx=e.clientX-sx;cards[order[0]].style.transform=`translate(${dx}px,${(e.clientY-sy)*(e.pointerType==='touch'?0:.6)}px) rotate(${-4+dx*.07}deg)`},{passive:true});
  const up=()=>{if(sx===null)return;sx=null;cards[order[0]].classList.remove('drag');Math.abs(dx)>70?next(Math.sign(dx)):place()};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  $('.pnext',sh).onclick=()=>{auto=false;next()};
  const wt=ls.map(()=>800);
  onView($('#top'),()=>{});
  tasks.push({el:sh,on:true,fn(r,dt,t){
    const p=clamp(scrollY/innerHeight,0,1.2);sh.style.visibility=p>=1.2?'hidden':'';if(p>=1.2)return;
    box.style.transform=p&&!RM?`scale(${(1-p*.12).toFixed(4)}) rotate(${(-p*2).toFixed(3)}deg)`:'';box.style.borderRadius=p?`${Math.min(48,p*160)}px`:'';box.style.filter=p?`brightness(${(1-p*.5).toFixed(3)})`:'';
    if(RM||p>.9)return;
    const age=performance.now()-born;
    const rs=ls.map(l=>l.getBoundingClientRect()); /* read first, then write, so letters never force extra layout */
    ls.forEach((l,i)=>{const b=rs[i],near=smooth(innerWidth*.17,0,Math.hypot(mx-b.left-b.width/2,my-b.top-b.height/2)),wave=Math.sin(t*1.3-i*.5)*40;
      wt[i]=damp(wt[i],age<900?800:820+wave-near*430,9,dt);l.style.fontWeight=Math.round(wt[i])});
    if(auto&&!pack.matches(':hover')&&!p){tm+=dt;if(tm>3.4)next(order[0]%2?-1:1)}
  }});
}
document.addEventListener('DOMContentLoaded',heroStack);
