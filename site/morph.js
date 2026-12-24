/* Direction 1: the hero's particles become a different object for every section */

const VER=(document.currentScript.src.match(/\?.*/)||[''])[0];
DIRS.morph=root=>{
  /* site ring */
  const ring=$('.ring',root),inn=$('.ring-in',root),cap=$('.ringcap',root),N=SITES.length,STEP=360/N;
  let ang=0,vel=0,face=-1,held=false,aim=null;
  drag(ring,d=>{held=true;aim=null;vel=d*.32;ang+=vel},()=>held=false);
  ring.addEventListener('keydown',e=>{const k={ArrowLeft:1,ArrowRight:-1}[e.key];if(k){e.preventDefault();aim=Math.round((aim??ang)/STEP)*STEP+k*STEP}});
  $$('a',ring).forEach((a,i)=>a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))aim=-i*STEP+360*Math.round((ang+i*STEP)/360)}));
  onView(ring,(r,dt)=>{
    if(aim!=null)ang=damp(ang,aim,6,dt);
    else if(!held){vel*=Math.exp(-2.5*dt);ang+=vel*dt*30;if(!RM&&!ring.matches(':hover'))ang-=dt*9}
    inn.style.setProperty('--a',ang.toFixed(2)+'deg');
    const f=((Math.round(-ang/STEP)%N)+N)%N;
    if(f!==face){face=f;$('b',cap).textContent=SITES[f].n;$('span',cap).textContent=SITES[f].d+' · '+dom(SITES[f]);$$('a',ring).forEach((a,i)=>a.classList.toggle('front',i===f))}
  });

  /* skill sphere: DOM logos projected in 3D */
  const orb=$('.orb',root),tg=$$('span',orb),n=tg.length,ga=Math.PI*(3-Math.sqrt(5));
  const pt=tg.map((_,i)=>{const y=1-(i+.5)/n*2,q=Math.sqrt(1-y*y);return[Math.cos(ga*i)*q,y,Math.sin(ga*i)*q]});
  let ry=0,rv=0,down=false;
  drag(orb,d=>{down=true;rv=d*.006;ry+=rv},()=>down=false);
  onView(orb,(r,dt,t)=>{
    if(!down){rv*=Math.exp(-2*dt);ry+=rv*dt*40+(RM?0:dt*.22)}
    const RX=Math.min(r.width*.4,r.height*.8),RY=r.height*.4,rx=RM?.2:Math.sin(t*.3)*.25,c=Math.cos(ry),s=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
    pt.forEach((p,i)=>{const x=p[0]*c+p[2]*s,z0=p[2]*c-p[0]*s,y=p[1]*cx-z0*sx,z=p[1]*sx+z0*cx,k=1.35/(1.9-z*.75),st=tg[i].style;
      st.transform=`translate(-50%,-50%) translate(${(x*RX*k).toFixed(1)}px,${(y*RY*k).toFixed(1)}px) scale(${(k*.95).toFixed(3)})`;st.opacity=(.28+.72*smooth(-1,.5,z)).toFixed(2);st.zIndex=Math.round(z*50+50)});
  });

  document.fonts.load('800 200px "Schibsted Grotesk"').finally(()=>import('/site/particles.js'+VER).then(m=>m.default(root)).catch(()=>{}));
};

