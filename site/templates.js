/* Page markup. scripts/build.mjs renders these to static HTML; the browser reuses diagram() and the data. */
const words=s=>s.split(' ').map((w,i)=>`<span class="w"><i style="--i:${i}">${w}</i></span>`).join(' ');
const H=(t,sub='')=>`<div class="head rise"><h2>${words(t)}</h2>${sub?`<p>${sub}</p>`:''}</div>`;

/* Live diagrams, one per case study */
let gid=0;
function diagram(n){
  const u='g'+(gid++)+'-',P=(id,d,c='')=>`<path id="${u+id}" class="ln ${c}" d="${d}"/>`;
  const pk=(id,dur,n=2,c='')=>Array.from({length:n},(_,i)=>`<circle r="4.5" class="pk ${c}"><animateMotion dur="${dur}s" begin="${-(dur*i/n).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${u+id}"/></animateMotion></circle>`).join('');
  const B=(x,y,w,h,t,c='')=>`<g class="bx ${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text x="${x+w/2}" y="${y+h/2+5}">${t}</text></g>`;
  const L=(x,y,t)=>`<text class="lb" x="${x}" y="${y}">${t}</text>`;
  const gate=(x,y)=>`<g class="gate"><circle cx="${x}" cy="${y}" r="19"/><path d="M${x-7} ${y} l5 6 l10 -11"/></g>`;
  const S=[
   ()=>P('a','M104 62 H214 C268 62 262 150 306 150')+P('b','M104 238 H214 C268 238 262 150 306 150')+P('x','M104 238 H206 V296')+
     pk('a',3.2,3,'a')+pk('b',3.2,3,'b')+pk('x',4.4,1,'bad')+gate(206,62)+gate(206,238)+
     B(8,40,96,44,'US')+B(8,216,96,44,'Canada')+B(306,112,106,76,'Gold tables','hot')+L(200,146,'Quality gates')+L(200,166,'on each path'),
   ()=>P('a','M184 110 C222 110 218 62 252 62')+P('b','M332 86 V206')+P('c','M252 230 C200 230 158 262 158 206')+
     pk('a',2.6,2,'bad')+pk('b',2.6,2,'a')+pk('c',2.6,2,'b')+
     [0,1,2,3,4,5].map(i=>`<rect class="tk ${i==2?'fail':''}" x="${16+i%3*60}" y="${86+(i/3|0)*68}" width="48" height="48" rx="10" style="--d:${i*.25}s"/>`).join('')+
     B(252,38,160,48,'Slack alert')+B(252,206,160,48,'LLM ops agent','hot')+L(100,68,'Data products'),
   ()=>P('i','M58 74 V200')+P('a','M118 226 C150 226 140 150 168 150')+P('b','M264 150 C300 150 290 62 322 62')+P('c','M264 150 C300 150 290 226 322 226')+P('d','M216 172 V252')+
     pk('i',2.4,2,'b')+pk('a',2.4,2,'a')+pk('b',2.4,2,'a')+pk('c',2.4,2,'b')+pk('d',3,1)+
     B(8,30,100,44,'NiFi')+B(8,200,110,52,'MarkLogic')+B(168,128,96,44,'REST API','hot')+B(322,40,90,44,'Search')+B(322,204,90,44,'Export')+B(156,252,120,38,'Audit log')+L(216,112,'Role check'),
   ()=>P('a','M100 150 C140 150 122 64 156 64')+P('b','M100 150 C140 150 122 236 156 236')+P('c','M276 64 C312 64 292 150 320 150')+P('d','M276 236 C312 236 292 150 320 150')+
     pk('a',2,2,'a')+pk('b',2,2,'b')+pk('c',2,2,'a')+pk('d',2,2,'b')+
     B(6,126,94,48,'Workload')+B(156,38,120,52,'Databricks SQL')+B(156,210,120,52,'Snowflake')+B(320,126,92,48,'Compare','hot')+L(216,144,'Same queries,')+L(216,164,'two engines')];
  return `<svg class="dia" viewBox="0 0 420 304" role="img" aria-label="Diagram: ${CASES[n].t}">${S[n]()}</svg>`;
}

const pbo=c=>`<dl class="pbo"><div><dt>Problem</dt><dd>${c.p}</dd></div><div><dt>Built</dt><dd>${c.b}</dd></div><div class="out"><dt>Result</dt><dd>${c.o}</dd></div></dl>`;
const tags=c=>`<ul class="tags">${c.g.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const shot=(s,extra='')=>`<img src="/assets/${s.i}" alt="${s.n} homepage" width="1280" height="800" loading="lazy" draggable="false" ${extra}>`;
const certCard=(c,i)=>`<article class="cert" style="--c:${c.c};--k:${i}"><button type="button" class="zoom" data-cert="${i}" aria-label="View ${c.n} certificate"><img src="/assets/certs/${c.i}.jpg" alt="" loading="lazy" draggable="false"></button><div><b>${c.n}</b><span>${c.d}</span><span>${c.w}</span>${c.u?`<a href="${c.u}" target="_blank" rel="noopener">Verify</a>`:''}</div></article>`;

const by=n=>TECH.find(t=>t.n===n);
const CODE=`orders = (spark.readStream\n  .format("cloudFiles")\n  .option("cloudFiles.format", "json")\n  .load(landing))\n\n(orders.filter(passes_checks)\n  .writeStream\n  .option("checkpointLocation", cp)\n  .toTable("gold.orders"))`;

const PAGES={
morph(){
  const stopSec=(shape,html,o={})=>`<section class="stop ${o.c||''}" data-shape="${shape}" data-side="${o.side??1}" ${o.sec?`id="${o.sec}"`:''} ${o.hi!=null?`data-hi="${o.hi}"`:''}><div class="wide"><div class="panel rise">${html}</div></div></section>`;
  return `<div class="mgl" aria-hidden="true"></div>`+
   stopSec('years',`<h2>Eight years of enterprise data systems</h2><p>Retail, healthcare, insurance and finance, on Databricks, Snowflake, AWS and Azure.</p>`,{side:1,sec:'overview'})+
   stopSec('six',`<h2>Seven business websites, launched solo</h2><p>Each one taken from first brief to live domain.</p>`,{side:-1})+
   CASES.map((c,i)=>stopSec('case'+i,`<p class="kick">${c.k}</p><h2>${c.t}</h2>${pbo(c)}${tags(c)}`,{side:i%2?-1:1,sec:i?'':'work',c:'case'})).join('')+
   `<section class="stop ringsec" data-shape="wave" data-side="0" id="sites"><div class="wide">${H('Live websites','Drag to spin. Select one to open it, or <a class="all" href="/work/">see all websites</a>.')}
     <div class="ring" tabindex="0" role="group" aria-label="Website carousel, use left and right arrow keys"><div class="ring-in">${SITES.map((s,i)=>`<a href="${s.u}" target="_blank" rel="noopener" style="--i:${i}">${shot(s)}</a>`).join('')}</div></div>
     <p class="ringcap"><b></b><span></span></p></div></section>`+
   JOBS.map((j,i)=>stopSec('helix',`<p class="kick">${j.w}</p><h2>${j.c}</h2><p class="role">${j.r}</p><ul class="pts">${j.l.map(x=>`<li>${x}</li>`).join('')}</ul>`,{side:1,sec:i?'':'experience',hi:i})).join('')+
   `<section class="stop orbsec" data-shape="sphere" data-side="0" id="skills"><div class="wide">${H('Skills','Drag to turn the stack.')}<div class="orb">${TECH.map(t=>`<span style="--c:${t.c}">${ico(t)}<em>${t.n}</em></span>`).join('')}</div></div></section>`+
   `<section class="stop certsec" data-shape="rings" data-side="0" id="certs"><div class="wide">${H('Certifications')}<div class="certrow">${CERTS.map(certCard).join('')}</div><p class="edu">${EDU}</p></div></section>`+
   `<section class="stop endsec" data-shape="talk" data-side="0" id="contact"><div class="wide"><div class="panel rise"><h2 class="sr">Let's talk</h2><a class="mail" href="mailto:${MAIL}">${MAIL}</a><div class="ctas"><a class="btn btn-dark" href="mailto:${MAIL}">Email me</a><a class="btn btn-line" href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a class="btn btn-line" href="${GH}" target="_blank" rel="noopener">GitHub</a></div></div></div></section>`;
},
stack(){
  const thumb=i=>`<img class="mini" src="/assets/${SITES[i].i}" alt="">`,lg=i=>`<span class="minilogo">${ico(TECH[i])}</span>`;
  const say=['Eight','years','of','data','systems',lg(0),lg(1),lg(4),'for','retail,','healthcare,','insurance','and','finance.','Seven','business','websites',thumb(0),thumb(1),thumb(2),'designed,','built','and','launched','solo.'];
  return `<section class="litsec" id="overview"><div class="pin"><p class="say">${say.map(w=>`<span>${w}</span>`).join(' ')}</p></div></section>
   <section class="wide deck" id="work">${H('Data and platform work')}${CASES.map((c,i)=>`<div class="slot"><article class="slab s${i}" style="--i:${i}"><div class="txt"><p class="kick">${c.k}</p><h3>${c.t}</h3>${pbo(c)}${tags(c)}</div><div class="pic">${diagram(i)}</div></article></div>`).join('')}</section>
   <section class="flow" id="sites"><div class="glow">${SITES.map(s=>`<i style="background-image:url(/assets/${s.i})"></i>`).join('')}</div><div class="wide">${H('Live websites')}</div>
     <div class="cover" tabindex="0" role="group" aria-label="Website carousel, use left and right arrow keys">${SITES.map(s=>`<a href="${s.u}" target="_blank" rel="noopener">${shot(s)}</a>`).join('')}</div>
     <div class="wide covercap"><button type="button" class="rnd" data-d="-1" aria-label="Previous website">&#8592;</button><p><b></b><span></span></p><button type="button" class="rnd" data-d="1" aria-label="Next website">&#8594;</button></div></section>
   <section class="roll" id="experience"><div class="pin"><div class="wide"><div class="yr" aria-hidden="true"><span>20</span><span class="reel"><i>${[18,19,20,21,22,23,24,25,26].map(y=>`<b>${y}</b>`).join('')}</i></span></div>
     <div class="jobs">${JOBS.map(j=>`<article><p class="kick">${j.w}</p><h2>${j.c}</h2><p class="role">${j.r}</p><ul class="pts">${j.l.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('')}</div>
     <div class="prog" aria-hidden="true">${JOBS.map(()=>'<i><b></b></i>').join('')}</div></div></div></section>
   <section class="wide pitsec" id="skills">${H('Skills','Pick one up and throw it.')}<div class="pit">${TECH.map(t=>`<span class="pill">${ico(t)}${t.n}</span>`).join('')}<button type="button" class="btn btn-line shake">Shake it up</button></div></section>
   <section class="fansec" id="certs"><div class="wide">${H('Certifications')}<div class="fan">${CERTS.map(certCard).join('')}</div><p class="edu">${EDU}</p></div></section>
   <section class="bye rise" id="contact"><div class="wide"><h2>${words("Let's build something")}</h2><a class="wavy" href="mailto:${MAIL}" aria-label="${MAIL}">${[...MAIL].map(c=>`<i aria-hidden="true">${c}</i>`).join('')}</a><div class="ctas"><a class="btn mag" href="mailto:${MAIL}">Email me</a><a class="btn mag ghost" href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a class="btn mag ghost" href="${GH}" target="_blank" rel="noopener">GitHub</a></div></div></section>`;
},
control(){
  const node=(n,x,y,k='')=>`<span class="nd ${k}" data-n="${n}" style="left:${x}%;top:${y}%">${ico(by(n))}<em>${n}</em></span>`;
  return `<section class="wide" id="overview">${H('What I do, running live')}
    <div class="bento rise">
     <div class="tl beam"><svg aria-hidden="true"></svg>${node('Kafka',11,16)}${node('NiFi',11,48)}${node('AWS',11,80)}${node('Databricks',50,48,'core')}${node('Snowflake',89,16)}${node('Power BI',89,48)}${node('Neo4j',89,80)}</div>
     <div class="tl yrs"><div class="cells" aria-hidden="true">${Array.from({length:96},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><p><b>8+</b> years in data engineering</p></div>
     <div class="tl clock"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/>${Array.from({length:60},(_,i)=>`<line x1="60" y1="9" x2="60" y2="${i%5?12:17}" transform="rotate(${i*6} 60 60)"/>`).join('')}<path class="hh" d="M60 60V34"/><path class="mm" d="M60 60V20"/><path class="ss" d="M60 68V16"/></svg><p><b class="now"></b>in Bengaluru</p></div>
     <div class="tl code"><pre><code></code><i class="caret"></i></pre></div>
     <div class="tl live">${SITES.map((s,i)=>shot(s,`style="--i:${i}"`)).join('')}<p><b>${SITES.length}</b> live business websites</p></div>
    </div></section>
   <section class="wide" id="work">${H('Data and platform work')}
    <div class="console"><div class="runs" role="tablist" aria-label="Case studies">${CASES.map((c,i)=>`<button type="button" role="tab" id="r${i}" aria-controls="view"><b>${c.t}</b><span>${c.k}</span><i></i></button>`).join('')}</div><div class="view" id="view" role="tabpanel"></div></div></section>
   <section class="wallsec" id="sites"><div class="wide"><div class="wl">${H('Live websites')}<ul class="names">${SITES.map((s,i)=>`<li><a href="${s.u}" target="_blank" rel="noopener" data-i="${i}"><b>${s.n}</b><span>${s.d}</span></a></li>`).join('')}</ul></div></div>
    <div class="wall" aria-hidden="true"><div class="plane">${[[0,1,2],[3,4,5],[6,0,3]].map((c,k)=>`<div class="col c${k}"><div>${[...c,...c].map(i=>`<span data-i="${i}">${shot(SITES[i])}</span>`).join('')}</div></div>`).join('')}</div></div></section>
   <section class="wide" id="experience">${H('Experience')}<div class="git"><svg aria-hidden="true"></svg>${JOBS.map(j=>`<article class="rise"><p class="kick">${j.w}</p><h3>${j.c}</h3><p class="role">${j.r}</p><ul class="pts">${j.l.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('')}</div></section>
   <section class="wide kbsec" id="skills">${H('Skills','Press a key.')}<div class="kbwrap"><p class="lcd"><b></b><span></span></p><div class="tilt"><div class="kb">${TECH.map(t=>`<button type="button" class="key" style="--c:${t.c}" aria-label="${t.n}, ${t.k}">${ico(t)}</button>`).join('')}</div></div></div></section>
   <section class="wide" id="certs">${H('Certifications')}<div class="certrow scan">${CERTS.map(certCard).join('')}<i class="beamx" aria-hidden="true"></i></div><p class="edu">${EDU}</p></section>
   <section class="wide" id="contact">${H('Contact')}<div class="term"><div class="out" role="log"></div><form><label for="cmd">mehul</label><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type email, linkedin, github or cv"></form><div class="chips">${['email','linkedin','github','cv'].map(x=>`<button type="button">${x}</button>`).join('')}</div></div></section>`;
}
};

/* One hero per design. Morph keeps the particle network. */
const PHOTO='αβγ'; /* three board tiles that together show the portrait */
const face=c=>{const k=c?PHOTO.indexOf(c):-1;return k<0?`<u>${c===' '?'':c}</u>`:`<u class="ph p${k}"></u>`};
const flap=c=>`<span class="fl" data-c="${c}"><i class="t">${face(c)}</i><i class="b">${face(c)}</i><i class="ft"><u></u></i><i class="fb"><u></u></i></span>`;
const flaps=s=>[...s].map(flap).join('');
const HERO={
morph(){return `<section class="hero" id="top" aria-labelledby="name">
  <div class="hero-gl" id="hero-gl" aria-hidden="true"></div>
  <div class="hero-vig" aria-hidden="true"></div>
  <div class="hero-bg" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><i class="spot"></i></div>
  <div class="hero-inner">
    <img class="avatar" src="/assets/profile.jpg" alt="Portrait of Mehul Chirania" width="480" height="480" fetchpriority="high">
    <h1 id="name">Mehul Chirania</h1>
    <p class="designation"><span>Senior Data Engineer</span><span>Bengaluru</span></p>
  </div>
  <div class="marquee" role="group" aria-label="Technologies I work with"><ul class="tech-list">${TECH.map((t,i)=>`<li class="tile" style="--t:${i}">${ico(t)}<span>${t.n}</span></li>`).join('')}</ul></div>
  <i class="cue" aria-hidden="true"></i>
</section>`},
stack(){
  const word=(w,k)=>`<span class="ln${k}" aria-hidden="true">${[...w].map((c,i)=>`<i style="--i:${i+k*4}">${c}</i>`).join('')}</span>`;
  const band=TECH.map(t=>`<li>${ico(t)}${t.n}</li>`).join('');
  return `<div id="top"></div><section class="sh" aria-labelledby="name"><div class="sh-in">
  <div class="sh-main"><h1 id="name" aria-label="Mehul Chirania">${word('Mehul',0)}${word('Chirania',1)}</h1>
    <div class="pack" role="group" aria-label="Cards about Mehul">
      <article class="pc p-photo" data-bg="#2549e8"><img src="/assets/profile.jpg" alt="Portrait of Mehul Chirania" width="480" height="480" fetchpriority="high" draggable="false"></article>
      <article class="pc p-data" data-bg="#5b3fd6"><b>Data platforms</b>${diagram(0)}</article>
      <article class="pc p-web" data-bg="#0c6f69"><b>Seven live websites</b><div>${[0,1,3].map(i=>`<img src="/assets/${SITES[i].i}" alt="${SITES[i].n} homepage" width="1280" height="800" draggable="false">`).join('')}</div></article>
      <article class="pc p-cert" data-bg="#c23a22"><b>Five certifications</b><ul>${[0,1,5,12,11].map(i=>`<li>${ico(TECH[i])}${['Databricks','Snowflake','Azure','Neo4j','MarkLogic'][[0,1,5,12,11].indexOf(i)]}</li>`).join('')}</ul></article>
    </div></div>
  <div class="sh-foot"><p>Senior Data Engineer<br>Bengaluru</p><div><button type="button" class="btn ghost pnext">Next card</button><a class="btn" href="#work">See the work</a></div></div>
  <div class="band" role="group" aria-label="Technologies I work with"><ul>${band}</ul><ul aria-hidden="true">${band}</ul></div>
</div></section>`},
control(){return `<section class="ch" id="top" aria-labelledby="name">
  <h1 id="name" class="sr">Mehul Chirania</h1><p class="sr">Senior Data Engineer, Bengaluru</p>
  <div class="ch-in"><div class="board" aria-hidden="true">
    <div class="big">${flaps('MEHUL'+PHOTO+'CHIRANIA')}</div>
    <div class="small"><div class="msg">${flaps('SENIOR DATA ENGINEER')}</div><div class="clk"><div class="time">${flaps('00:00:00')}</div><span class="zone">Bengaluru</span></div></div>
  </div>
  <div class="bay" role="group" aria-label="Technologies I work with">${TECH.map((t,i)=>`<button type="button" style="--c:${t.c};--i:${i}" aria-label="${t.n}">${ico(t)}<i></i></button>`).join('')}</div></div>
</section>`}
};
