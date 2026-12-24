/* Morph: the hero's particles become a different object for every section */
import * as THREE from 'three';

export default function particles(root){
  const host=$('.mgl',root),small=innerWidth<760,N=small?5200:12000;
  let R;
  try{R=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'})}catch{return}
  host.append(R.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,60),grp=new THREE.Group();scene.add(grp);cam.position.z=9;
  const rnd=Math.random,g=()=>(rnd()+rnd()+rnd()-1.5)*.8,BL=[.22,.42,1],VI=[.54,.46,1],TE=[.08,.82,.74],RE=[1,.28,.3],WH=[.75,.82,1];
  const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const ramp=t=>t<.5?mix3(TE,BL,t*2):mix3(BL,VI,t*2-1);
  const make=fn=>{const p=new Float32Array(N*3),c=new Float32Array(N*3);for(let i=0;i<N;i++){const[x,y,z,col]=fn(i,i/N);p.set([x,y,z],i*3);c.set(col,i*3)}return{p:new THREE.BufferAttribute(p,3),c:new THREE.BufferAttribute(c,3)}};
  const text=(lines,W,px=200)=>{
    const cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});cv.width=1200;cv.height=Math.ceil(px*1.05*lines.length+60);
    x.font=`800 ${px}px "Schibsted Grotesk",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
    lines.forEach((l,i)=>x.fillText(l,600,30+px*.525+i*px));
    const d=x.getImageData(0,0,cv.width,cv.height).data,hit=[];let lo=1e9,hi=0;
    for(let j=0;j<cv.height;j+=3)for(let i=0;i<cv.width;i+=3)if(d[(j*cv.width+i)*4+3]>128){hit.push([i,j]);lo=Math.min(lo,i);hi=Math.max(hi,i)}
    const s=W/(hi-lo);
    return make(()=>{const h=hit[rnd()*hit.length|0],u=(h[0]-lo)/(hi-lo);return[(h[0]-600+rnd()*3)*s,-(h[1]-cv.height/2+rnd()*3)*s,g()*.22,ramp(clamp(u+g()*.1))]})
  };
  /* points on a box, pulled to its edges so cubes read as cubes */
  const box=(cx,cy,cz,w,h,d)=>{const f=rnd()*3|0,s=rnd()<.5?-1:1,a=rnd()*2-1,b=rnd()*2-1,q=f==0?[s,a,b]:f==1?[a,s,b]:[a,b,s];
    if(rnd()<.6){const e=(f+1+(rnd()*2|0))%3;q[e]=q[e]<0?-1:1}
    return[cx+q[0]*w/2,cy+q[1]*h/2,cz+q[2]*d/2]};
  const SH={
    shell:make((i,t)=>{const y=1-t*2,q=Math.sqrt(1-y*y),a=i*2.39996,r=3*(.94+rnd()*.14);return[Math.cos(a)*q*r,y*r,Math.sin(a)*q*r,ramp(clamp(.5+y*.45+g()*.2))]}),
    years:text(['8+'],4.7,420),six:text(['6'],3,480),
    /* US and Canada streams landing in one set of gold tables */
    case0:make(i=>{const ca=i%2,col=ca?TE:BL;if(rnd()<.55){const t=rnd(),x=-3+t*3.9,y=(ca?-1:1)*lerp(1.7,.35,smooth(.35,1,t)),a=rnd()*6.28,r=.2*Math.sqrt(rnd());return[x,y+Math.sin(x*2.2)*.12+Math.cos(a)*r,Math.sin(a)*r,mix3(col,WH,rnd()*.3)]}
      const L=rnd()*4|0,q=box(1.95,(L-1.5)*.62,0,1.8,.4,1.8);return[...q,q[1]>0?BL:TE]}),
    /* a grid of data products, one failing */
    case1:make(()=>{const a=rnd()*3|0,b=rnd()*3|0,c=rnd()*2|0,bad=a==2&&b==2&&c==1;return[...box((a-1)*1.6,(b-1)*1.6,(c-.5)*1.6,.95,.95,.95),bad?RE:mix3(ramp((a+b)/4),WH,rnd()*.25)]}),
    /* database inside an access ring */
    case2:make(()=>{const a=rnd()*6.283;if(rnd()<.26){const r=2.75+g()*.07,x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,x*.42+g()*.06,z,VI]}
      const L=rnd()*3|0,top=rnd(),y0=(L-1)*1.12;if(top<.5)return[Math.cos(a)*1.45,y0+(rnd()-.5)*.8,Math.sin(a)*1.45,mix3(TE,BL,L/2)];const r=rnd()<.5?1.45:1.45*Math.sqrt(rnd());return[Math.cos(a)*r,y0+(top<.75?.4:-.4),Math.sin(a)*r,mix3(mix3(TE,BL,L/2),WH,.35)]}),
    /* two engines, one bridge */
    case3:make(()=>{const u=rnd();if(u<.24){const t=rnd(),a=rnd()*6.28,r=.1*rnd();return[lerp(-1.8,1.8,t),1.25+Math.sin(t*Math.PI)*1.1+Math.cos(a)*r,Math.sin(a)*r,mix3(BL,TE,t)]}
      const s=u<.62?-1:1,L=rnd()*4|0;return[...box(s*1.9,-1.5+L*.8,0,1.5,.55,1.5),s<0?BL:TE]}),
    wave:make(()=>{const x=(rnd()-.5)*17,z=(rnd()-.5)*11;return[x,-2.5,z-1,ramp(clamp(.5+x/15))]}),
    helix:make(()=>{const t=rnd(),y=(t-.5)*7,a=t*13,u=rnd();if(u<.3){const k=Math.round(t*30)/30,b=k*13,s=rnd()*2-1;return[Math.cos(b)*1.35*s,(k-.5)*7,Math.sin(b)*1.35*s,WH]}
      const s=u<.65?0:Math.PI;return[Math.cos(a+s)*1.35+g()*.12,y+g()*.1,Math.sin(a+s)*1.35+g()*.12,s?VI:TE]}),
    rings:make(i=>{const k=i%5,a=rnd()*6.283,r=1.7+k*.75,c=Math.cos(a)*r,s=Math.sin(a)*r;return[c,s*Math.sin(.35+k*.28)+g()*.05,s*Math.cos(.35+k*.28)+g()*.05,ramp(k/4)]}),
    talk:small?text(["Let's",'talk'],3.1,330):text(["Let's talk"],8.6,230)
  };
  SH.sphere=SH.shell;
  const geo=new THREE.BufferGeometry(),rs=new Float32Array(N);for(let i=0;i<N;i++)rs[i]=rnd();
  geo.setAttribute('aR',new THREE.BufferAttribute(rs,1));
  const U={uM:{value:0},uT:{value:0},uS:{value:1},uA:{value:0},uW:{value:0},uHi:{value:0},uHo:{value:0},uP:{value:new THREE.Vector3()}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    vertexShader:`attribute vec3 pB,cA,cB;attribute float aR;uniform float uM,uT,uS,uW,uHi,uHo;uniform vec3 uP;varying vec3 vC;varying float vA;
    void main(){float m=smoothstep(0.,1.,clamp(uM*1.7-aR*.7,0.,1.));vec3 p=mix(position,pB,m);float b=sin(m*3.1416);
      p+=b*vec3(sin(p.y*1.7+uT+aR*6.28),cos(p.z*1.5-uT+aR*9.),sin(p.x*1.6+aR*12.))*.75;
      p.y+=uW*(sin(p.x*.9+uT*1.1)*.38+cos(p.z*1.1+uT*.8)*.3);
      p+=.025*vec3(sin(uT*1.3+aR*40.),cos(uT*1.1+aR*50.),sin(uT+aR*60.));
      vec4 v=modelViewMatrix*vec4(p,1.);vec2 d=v.xy-uP.xy;float l=length(d),f=uP.z*(1.-smoothstep(0.,1.1,l));v.xy+=d/max(l,.001)*f*.55;
      float h=mix(1.,mix(.22,1.7,1.-smoothstep(.3,1.25,abs(p.y-uHi))),uHo);
      vC=mix(cA,cB,m)*(1.+b*.5+f);vA=h*(.55+.45*sin(uT*1.5+aR*30.))*mix(1.,.4,smoothstep(7.,13.,-v.z));
      gl_PointSize=uS*(.6+aR*aR*1.5)/-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float uA;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=1.-smoothstep(.05,.5,d);vec3 c=(vC*a*1.25+vec3((1.-smoothstep(0.,.2,d))*.4))*vA*uA;gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}`});
  const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;grp.add(pts);
  let a='',b='';
  const use=(x,y)=>{if(x!==a){a=x;geo.setAttribute('position',SH[x].p);geo.setAttribute('cA',SH[x].c)}if(y!==b){b=y;geo.setAttribute('pB',SH[y].p);geo.setAttribute('cB',SH[y].c)}};
  use('shell','years');

  const POSE={years:[0,0],six:[0,0],talk:[0,0],case0:[.28,-.35],case1:[.42,-.6],case2:[.3,.2],case3:[.24,-.45],wave:[.12,0],helix:[.1,0],sphere:[0,0],shell:[0,0],rings:[.15,0]};
  const SPIN={case1:.16,case2:.18,helix:.3,sphere:.1,shell:.1};
  const tan=Math.tan(Math.PI/8)*9;
  let stops=[],wide=true,ry=0,px=0,py=0,tx=0,ty=0,sx=0,sy=0,sc=1,pin=0,first=true;
  function measure(){
    const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.setSize(w,h,false);
    cam.aspect=w/h;cam.updateProjectionMatrix();wide=w>900;
    U.uS.value=R.getPixelRatio()*h*(small?.05:.042);
    stops=[{y:h*.5,shape:'shell',side:0,hi:0,h:false}].concat($$('.stop',root).map(s=>{const r=s.getBoundingClientRect();return{y:r.top+scrollY+r.height/2,shape:s.dataset.shape,side:+s.dataset.side,hi:+(s.dataset.hi||0),h:'hi'in s.dataset}}));
  }
  new ResizeObserver(measure).observe(root);addEventListener('resize',measure);measure();
  if(!RM)addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2;pin=1},{passive:true});
  const pose=s=>wide?[s.side*tan*cam.aspect*.47,s.shape==='talk'?.9:0,1]
    :[0,s.shape==='talk'?1.1:/wave|sphere|rings/.test(s.shape)?0:1.75,/wave|sphere/.test(s.shape)?.75:s.shape==='rings'?.5:s.shape==='talk'?.9:.56];
  const dim=s=>s.shape==='sphere'?.42:s.shape==='rings'?.5:1;
  onView(root,(r,dt,t)=>{
    if(!stops.length)return;
    const y=scrollY+innerHeight/2;let i=0;while(i<stops.length-2&&y>stops[i+1].y)i++;
    const A=stops[i],B=stops[i+1],f=clamp((y-A.y)/(B.y-A.y)),m=smooth(.22,.78,f);
    use(A.shape,B.shape);U.uM.value=A.shape===B.shape?0:m;U.uT.value=RM?1:t;
    const pa=pose(A),pb=pose(B),k=first?1e3:7;first=false;
    sx=damp(sx,lerp(pa[0],pb[0],m),k,dt);sy=damp(sy,lerp(pa[1],pb[1],m),k,dt);sc=damp(sc,lerp(pa[2],pb[2],m),k,dt);
    /* past the last stop (the footer), scroll with the page */
    grp.position.set(sx,sy+Math.max(0,y-stops[stops.length-1].y)/innerHeight*2*tan,0);grp.scale.setScalar(sc);
    const S=m>.5?B.shape:A.shape,sp=SPIN[S];
    if(sp){if(!RM)ry+=dt*sp}else ry=damp(ry,Math.round(ry/6.2832)*6.2832+POSE[S][1]+(RM?0:Math.sin(t*.5)*.16),3.5,dt);
    px=damp(px,tx,4,dt);py=damp(py,ty,4,dt);
    grp.rotation.set(damp(grp.rotation.x,POSE[S][0]-py*.12,4,dt),ry+px*.16+(A.h&&B.h?(i+f)*1.1:0),0);
    U.uW.value=lerp(A.shape==='wave'?1:0,B.shape==='wave'?1:0,m);
    U.uHo.value=lerp(A.h?1:0,B.h?1:0,m);U.uHi.value=lerp(2.4-(A.h?A.hi:B.hi)*1.6,2.4-(B.h?B.hi:A.hi)*1.6,m);
    U.uP.value.set(px*tan*cam.aspect,py*tan,pin);
    U.uA.value=smooth(.35,1.05,scrollY/innerHeight)*lerp(dim(A),dim(B),m);
    R.render(scene,cam);
  });
}
