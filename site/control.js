/* Direction 3: a live control room */
DIRS.control=root=>{
  const code=CODE;
  /* spotlight follows the cursor across tiles */
  const bento=$('.bento',root);
  bento.addEventListener('pointermove',e=>$$('.tl',bento).forEach(t=>{const r=t.getBoundingClientRect();t.style.setProperty('--x',e.clientX-r.left+'px');t.style.setProperty('--y',e.clientY-r.top+'px')}));

  /* beams between nodes, drawn from real positions */
  const bm=$('.beam',root),bs=$('svg',bm);
  new ResizeObserver(()=>{const w=bm.clientWidth,h=bm.clientHeight;if(!w)return;const at=n=>{const e=$(`[data-n="${n}"]`,bm);return[e.offsetLeft,e.offsetTop]},C=at('Databricks');
    bs.setAttribute('viewBox',`0 0 ${w} ${h}`);
    bs.innerHTML=[['Kafka',0],['NiFi',0],['AWS',0],['Snowflake',1],['Power BI',1],['Neo4j',1]].map(([n,out],i)=>{const a=out?C:at(n),b=out?at(n):C,m=(a[0]+b[0])/2,d=`M${a[0]} ${a[1]}C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`;return`<path d="${d}"/><path class="z" pathLength="100" d="${d}" style="--c:${by(n).c};--d:${((out?1.1:0)+i%3*.45).toFixed(2)}s"/>`}).join('')}).observe(bm);

  /* clock */
  const ck=$('.clock',root),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let ls=-1;
  onView(ck,()=>{const d=Math.floor(Date.now()/1000)+19800;if(d===ls)return;ls=d;
    $('.hh',ck).style.transform=`rotate(${d/120%360}deg)`;$('.mm',ck).style.transform=`rotate(${d/10%360}deg)`;$('.ss',ck).style.transform=`rotate(${d%3600*6}deg)`;$('.now',ck).textContent=fmt.format(new Date)});

  /* typed code */
  const cd=$('.code',root),ce=$('code',cd);let ct=RM?1e4:0,shown=-1;
  const paint=s=>s.replace(/("[^"]*"?)|\b(spark|orders)\b|\.(\w+)/g,(m,q,k,f)=>q?`<u>${q}</u>`:k?`<s>${k}</s>`:`.<em>${f}</em>`);
  onView(cd,(r,dt)=>{if(r.top>innerHeight*.9)return;if(!RM){ct+=dt*32;if(ct>code.length+190)ct=0}const k=Math.min(code.length,ct|0);if(k!==shown){shown=k;ce.innerHTML=paint(code.slice(0,k))}});

  /* console */
  const runs=$$('.runs button',root),bar=$('.runs',root),view=$('#view',root),con=$('.console',root);let ri=-1,rt=0,hold=false;
  function run(i){ri=i;rt=0;const c=CASES[i];runs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});
    view.innerHTML=`<div class="pic">${diagram(i)}</div><div class="txt">${pbo(c)}${tags(c)}</div>`;view.setAttribute('aria-labelledby','r'+i);svgIO.observe($('svg',view));
    if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:runs[i].offsetLeft-20,behavior:RM?'auto':'smooth'})}
  runs.forEach((b,i)=>{b.onclick=()=>{hold=true;run(i)};b.onkeydown=e=>{const k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();hold=true;const q=(i+k+4)%4;run(q);runs[q].focus()}}});
  run(0);
  onView(con,(r,dt)=>{if(!hold&&!RM&&!con.matches(':hover')&&r.top<innerHeight*.6)rt+=dt/9;if(rt>=1)run((ri+1)%4);runs.forEach((b,k)=>$('i',b).style.transform=`scaleX(${k===ri?(hold?1:rt).toFixed(3):0})`)});

  /* website wall: pointing at a name picks out its screenshots */
  const wall=$('.wall',root);
  $$('.names a',root).forEach(a=>{const on=v=>()=>{wall.classList.toggle('pick',v);$$('span[data-i]',wall).forEach(s=>s.classList.toggle('hit',v&&s.dataset.i===a.dataset.i))};a.onmouseenter=a.onfocus=on(true);a.onmouseleave=a.onblur=on(false)});

  /* git graph draws itself with scroll */
  const git=$('.git',root),gs=$('svg',git),rows=$$('article',git),GC=['#6f8dff','#9b86ff','#18c9ba','#ff9d5c'];let gp=0;
  new ResizeObserver(()=>{const h=git.offsetHeight;if(!h)return;gs.setAttribute('viewBox',`0 0 90 ${h}`);gs.style.height=h+'px';
    gs.innerHTML=`<path class="main" pathLength="1" d="M20 0V${h}"/>`+rows.map((a,i)=>{const t=a.offsetTop+14,b=a.offsetTop+a.offsetHeight-26;
      return`<path class="br" pathLength="1" stroke="${GC[i]}" d="M20 ${t-10}C20 ${t+16} 62 ${t} 62 ${t+34}V${b-34}C62 ${b} 20 ${b-16} 20 ${b+10}"/><circle cx="20" cy="${t-10}" r="7" fill="${GC[i]}"/>`+[t+48,b-48].map(y=>`<circle class="k" cx="62" cy="${y}" r="6" stroke="${GC[i]}"/>`).join('')}).join('')}).observe(git);
  onView(git,(r,dt)=>{gp=damp(gp,clamp((innerHeight*.62-r.top)/r.height),9,dt);const m=$('.main',gs);if(!m)return;m.style.strokeDashoffset=1-gp;
    $$('.br',gs).forEach((b,i)=>{const a=rows[i],q=clamp((gp*r.height-a.offsetTop)/a.offsetHeight*1.1);b.style.strokeDashoffset=1-q;b.style.opacity=q>0?1:0});
    $$('circle',gs).forEach(c=>c.classList.toggle('on',+c.getAttribute('cy')<gp*r.height+4))});

  /* keyboard */
  const kb=$('.kb',root),keys=$$('.key',kb),lcd=$('.lcd',root);let ki=0,kt=0,rest=0,seen=false;
  const press=(i,user)=>{ki=i;if(user)rest=5;$('b',lcd).textContent=TECH[i].n;$('span',lcd).textContent=TECH[i].k;lcd.style.setProperty('--c',TECH[i].c);
    keys.forEach((k,j)=>k.classList.toggle('sel',j===i));const k=keys[i];k.classList.add('dn');setTimeout(()=>k.classList.remove('dn'),170);
    if(!RM)keys.forEach(q=>{if(q!==k){const d=Math.hypot(q.offsetLeft-k.offsetLeft,q.offsetTop-k.offsetTop);q.animate([{translate:'0 0'},{translate:'calc(var(--dx)*7px) calc(var(--dy)*7px)'},{translate:'0 0'}],{duration:320,delay:d*.9,easing:'ease-out'})}})};
  keys.forEach((k,i)=>{k.onpointerdown=()=>press(i,1);k.onclick=e=>{if(!e.detail)press(i,1)};k.onpointerenter=e=>{if(e.pointerType==='mouse')press(i,1)}});
  addEventListener('keydown',e=>{if(!seen||e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey||e.key.length>1||e.key===' ')return;const h=e.key.toLowerCase(),m=TECH.map((t,i)=>i).filter(i=>TECH[i].n.toLowerCase().startsWith(h));if(m.length)press(m[(m.indexOf(ki)+1)%m.length],1)});
  press(0);onView(kb,(r,dt)=>{seen=r.top<innerHeight&&r.bottom>0;if(RM||!seen)return;rest-=dt;kt+=dt;if(rest<=0&&kt>1.5){kt=0;press((ki+7)%19)}});

  /* certificate scanner */
  const sc=$('.scan',root),bx=$('.beamx',sc),cs=$$('.cert',sc);let st=0;
  onView(sc,(r,dt)=>{if(RM||r.top>innerHeight*.75)return;st=(st+dt/3.2)%2.2;const x=st*r.width;bx.style.opacity=st<1?1:0;bx.style.transform=`translateX(${(x+sc.scrollLeft).toFixed(1)}px)`;cs.forEach(c=>{const l=c.offsetLeft-sc.scrollLeft;c.classList.toggle('lit',st<1&&x>l&&x<l+c.offsetWidth)})});

  /* command line */
  const tm=$('.term',root),out=$('.out',tm),inp=$('input',tm);
  const line=(t,c='',href)=>{const p=document.createElement('p');p.className=c;if(href){const a=document.createElement('a');a.href=href;a.textContent=t;if(href.startsWith('http')){a.target='_blank';a.rel='noopener'}p.append(a)}else p.textContent=t;out.append(p);out.scrollTop=1e6};
  const CMD={email:()=>line(MAIL,'reply','mailto:'+MAIL),linkedin:()=>line('linkedin.com/in/mehul-chirania','reply',LI),github:()=>line('github.com/mehulchirania','reply',GH),cv:()=>line('Mehul_Chirania_CV.pdf','reply',CV),clear:()=>out.replaceChildren()};
  const exec=v=>{v=v.trim().toLowerCase();if(!v)return;line('> '+v,'you');Object.hasOwn(CMD,v)?CMD[v]():line('Try email, linkedin, github or cv.')};
  line('Hiring, or need a website built? Get in touch.');exec('email');
  $('form',tm).onsubmit=e=>{e.preventDefault();exec(inp.value);inp.value=''};
  $$('.chips button',tm).forEach(b=>b.onclick=()=>exec(b.textContent));
};

/* Hero: a split-flap board. Each tile is two halves plus a falling flap. */
function heroControl(){
  const ch=$('.ch'),board=$('.board',ch),big=$$('.big .fl',ch),msg=$$('.msg .fl',ch),time=$$('.time .fl',ch),bay=$$('.bay button',ch),msgBox=$('.msg',ch);
  const AZ='ABCDEFGHIKLMNOPRSTUVWY',rnd=()=>AZ[Math.random()*AZ.length|0];
  const put=(half,c)=>{half.innerHTML=face(c)};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  [...big,...msg,...time].forEach(e=>{e._h=[...e.children];e._c=e.dataset.c;e._id=0});
  const still=(e,c)=>{const[t,b]=e._h;put(t,c);put(b,c);e._c=c};
  async function step(e,c,ms){
    const[t,b,ft,fb]=e._h,was=e._c;e._c=c;put(ft,was);put(fb,c);put(b,was);put(t,c);
    ft.style.visibility='visible';fb.style.visibility='hidden';
    await ft.animate([{transform:'rotateX(0)'},{transform:'rotateX(-90deg)'}],{duration:ms*.5,easing:'ease-in'}).finished;
    ft.style.visibility='hidden';fb.style.visibility='visible';
    await fb.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(0)'}],{duration:ms*.5,easing:'cubic-bezier(.2,.8,.4,1.15)'}).finished;
    put(b,c);fb.style.visibility='hidden';
  }
  /* flick through a few letters, then land; a newer call takes over cleanly */
  async function to(e,c,n,ms,delay=0){
    const id=++e._id;if(RM)return still(e,c);
    await wait(delay);while(e._busy)await wait(16);if(id!==e._id)return;e._busy=true;
    for(let k=0;k<n&&id===e._id;k++)await step(e,rnd(),ms);
    if(id===e._id&&e._c!==c)await step(e,c,ms*1.35);e._busy=false;
  }
  const say=s=>{const t=s.toUpperCase().padEnd(20).slice(0,20);msg.forEach((e,i)=>{if(e._c!==t[i]||e._busy)to(e,t[i],1+(i%3),90,i*22)})};
  const goal=[...'MEHUL'+PHOTO+'CHIRANIA'];
  if(!RM){[...big,...msg].forEach(e=>still(e,' '));big.forEach((e,i)=>to(e,goal[i],3+(i*5)%4,130,150+(i%8)*70+(i>7?180:0)));setTimeout(()=>say('Senior Data Engineer'),700)}
  ch.classList.add('go');
  big.forEach((e,i)=>e.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse'&&!e._busy&&!RM)to(e,goal[i],2,120)}));
  board.addEventListener('pointerdown',()=>{if(!RM)big.forEach((e,i)=>to(e,goal[i],3+(i*3)%4,110,(i%8)*45))});

  /* tech buttons spell their name on the board */
  const LINES=['Senior Data Engineer','Seven live websites','Databricks certified','Eight years of data','Snowflake certified'];let li=0,lt=0,hold=0;
  const light=i=>{bay.forEach((b,k)=>b.classList.toggle('on',k===i));msgBox.style.setProperty('--c',i<0?'#f3f5fb':TECH[i].c)};
  const pick=i=>{hold=4;lt=0;light(i);say(TECH[i].n)};
  bay.forEach((b,i)=>{b.onclick=()=>pick(i);let q;b.onpointerenter=e=>{if(e.pointerType==='mouse')q=setTimeout(()=>pick(i),110)};b.onpointerleave=()=>clearTimeout(q)});

  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  let sec='',tx=0,ty=0,rx=0,ry=0;
  ch.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;ch.style.setProperty('--x',e.clientX+'px');ch.style.setProperty('--y',e.clientY-ch.getBoundingClientRect().top+'px');tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5});
  onView(ch,(r,dt)=>{
    const s=fmt.format(new Date());if(s!==sec){sec=s;[...s].forEach((c,i)=>{const e=time[i];if(e._c!==c&&!e._busy)to(e,c,0,190)})}
    if(!RM){rx=damp(rx,-ty*7,4,dt);ry=damp(ry,tx*9,4,dt);const p=clamp(-r.top/r.height);board.style.transform=`rotateX(${(rx+p*38).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(${(-p*50).toFixed(1)}px)`;
      if(hold>0){hold-=dt;if(hold<=0){light(-1);lt=9}}
      else if((lt+=dt)>5.5){lt=0;li=(li+1)%LINES.length;say(LINES[li])}}
  });
}
document.addEventListener('DOMContentLoaded',heroControl);
