/* Hero: original "data pipeline" network. A shell of glowing nodes, nearest-neighbour links,
   and packets travelling along links. Displacement (cursor repel, shockwaves) runs in the shaders. */
(async function(){
  var host=document.getElementById('hero-gl'),hero=document.getElementById('top');
  if(!host||!hero)return;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(matchMedia('(prefers-contrast:more)').matches||matchMedia('(prefers-reduced-transparency:reduce)').matches)return;
  var THREE;
  try{THREE=await import('three')}catch(e){return}
  var renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  if(!renderer.getContext())return;
  renderer.setClearColor(0x000000,0);
  host.appendChild(renderer.domElement);

  var mobile=innerWidth<700,N=mobile?400:1200,R=3.4;
  var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,60),group=new THREE.Group();
  scene.add(group);
  var rnd=(function(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(7);

  /* nodes */
  var P=new Float32Array(N*3),C=new Float32Array(N*3),S=new Float32Array(N),PH=new Float32Array(N);
  var pal=[[.23,.42,1],[.52,.46,1],[.08,.78,.72]],ga=Math.PI*(3-Math.sqrt(5));
  for(var i=0;i<N;i++){
    var inner=rnd()<.06,y=1-(i+.5)/N*2,rr=Math.sqrt(1-y*y),th=ga*i+rnd()*.35;
    var dx=Math.cos(th)*rr,dz=Math.sin(th)*rr,dy=y+(rnd()-.5)*.06,l=Math.hypot(dx,dy,dz);
    var rad=inner?R*(.25+rnd()*.5):R*(.88+rnd()*.26);
    P[i*3]=dx/l*rad;P[i*3+1]=dy/l*rad;P[i*3+2]=dz/l*rad;
    var u=Math.min(.999,Math.max(0,.5+.5*(dy/l)*.9+(rnd()-.5)*.5))*2,a=Math.min(1,Math.floor(u)),f=u-a,c1=pal[a],c2=pal[Math.min(2,a+1)];
    for(var k=0;k<3;k++)C[i*3+k]=c1[k]+(c2[k]-c1[k])*f;
    S[i]=.04+Math.pow(rnd(),3)*.08;PH[i]=rnd()*6.283;
  }

  /* edges: k nearest neighbours, deduped, length-limited, capped */
  var edges=[],seen={},spacing=Math.sqrt(4*Math.PI*R*R/N),dmax=spacing*2.3,cap=mobile?640:2400;
  for(var i=0;i<N&&edges.length<cap;i++){
    var best=[[1e9,-1],[1e9,-1],[1e9,-1]];
    for(var j=0;j<N;j++){if(j===i)continue;
      var ex=P[i*3]-P[j*3],ey=P[i*3+1]-P[j*3+1],ez=P[i*3+2]-P[j*3+2],d=ex*ex+ey*ey+ez*ez;
      if(d<best[2][0]){best[2]=[d,j];if(best[2][0]<best[1][0]){var t=best[1];best[1]=best[2];best[2]=t}if(best[1][0]<best[0][0]){t=best[0];best[0]=best[1];best[1]=t}}
    }
    for(var b=0;b<3;b++){var jj=best[b][1];if(jj<0||Math.sqrt(best[b][0])>dmax)continue;
      var key=i<jj?i*N+jj:jj*N+i;if(seen[key])continue;seen[key]=1;edges.push([i,jj]);}
  }
  edges=edges.slice(0,cap);
  var E=edges.length,LP=new Float32Array(E*6),LC=new Float32Array(E*6);
  edges.forEach(function(e,n){for(var s=0;s<2;s++){var v=e[s];for(var k=0;k<3;k++){LP[n*6+s*3+k]=P[v*3+k];LC[n*6+s*3+k]=C[v*3+k]}}});

  var uni={uTime:{value:0},uM:{value:new THREE.Vector3(0,0,99)},uMA:{value:0},
    uS:{value:[new THREE.Vector4(0,0,0,-1),new THREE.Vector4(0,0,0,-1),new THREE.Vector4(0,0,0,-1)]},
    uScale:{value:600},uLine:{value:.38},uCap:{value:7}};
  var chunk='uniform float uTime;uniform vec3 uM;uniform float uMA;uniform vec4 uS[3];'+
  'vec3 disp(vec3 p0,out float g){vec3 p=p0;g=0.;vec3 d=p0-uM;float l=length(d);float f=uMA*smoothstep(1.3,0.,l);'+
  'if(l>1e-4)p+=d/l*f*.7;g+=f*.7;'+
  'for(int i=0;i<3;i++){if(uS[i].w>=0.){float dd=length(p0-uS[i].xyz);float w=exp(-pow((dd-uS[i].w)*1.3,2.))*clamp(1.-uS[i].w/7.5,0.,1.);p+=normalize(p0)*w*.5;g+=w*1.8;}}return p;}';

  function mk(geo,mat,obj){obj.frustumCulled=false;group.add(obj);return obj}
  /* lines */
  var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(LP,3));lg.setAttribute('aColor',new THREE.BufferAttribute(LC,3));
  var lm=new THREE.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:chunk+'attribute vec3 aColor;varying vec3 vC;varying float vG;varying float vD;void main(){float g;vec3 p=disp(position,g);vec4 mv=modelViewMatrix*vec4(p,1.);vC=aColor;vG=g;vD=mix(1.,.3,smoothstep(6.,12.5,-mv.z));gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uLine;varying vec3 vC;varying float vG;varying float vD;void main(){vec3 oc=vC*(uLine+vG*.35)*vD;gl_FragColor=vec4(oc,clamp(max(oc.r,max(oc.g,oc.b)),0.,1.));}'});
  mk(lg,lm,new THREE.LineSegments(lg,lm));

  var ptV=chunk+'uniform float uScale;uniform float uCap;attribute vec3 aColor;attribute float aSize;attribute float aPh;varying vec3 vC;varying float vA;'+
    'void main(){float g;vec3 p=disp(position,g);vec4 mv=modelViewMatrix*vec4(p,1.);'+
    'float tw=.72+.28*sin(uTime*1.6+aPh);float depth=mix(1.,.35,smoothstep(6.,12.5,-mv.z));'+
    'vC=aColor;vA=tw*depth*(1.+g*1.2);gl_PointSize=min(aSize*(1.+g*.8)*uScale/-mv.z,uCap);gl_Position=projectionMatrix*mv;}';
  var ptF='varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,0.,d);a*=a;float core=smoothstep(.16,0.,d);vec3 oc=(vC*a*1.5+vec3(core*.8))*vA;gl_FragColor=vec4(oc,clamp(max(oc.r,max(oc.g,oc.b)),0.,1.));}';
  var pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));pg.setAttribute('aColor',new THREE.BufferAttribute(C,3));
  pg.setAttribute('aSize',new THREE.BufferAttribute(S,1));pg.setAttribute('aPh',new THREE.BufferAttribute(PH,1));
  var pm=new THREE.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,vertexShader:ptV,fragmentShader:ptF});
  mk(pg,pm,new THREE.Points(pg,pm));

  /* packets: bright heads with a short trail, each riding one edge */
  var NP=mobile?36:90,TR=4,PV=NP*TR,pa=new Float32Array(PV*3),pb=new Float32Array(PV*3),pt=new Float32Array(PV),psz=new Float32Array(PV),pphase=new Float32Array(PV);
  var pk=[];
  function assign(n,from){
    var e=edges[Math.floor(rnd()*E)],a=e[0],b=e[1];
    if(from!=null){var cand=[];for(var q=0;q<E;q++){if(edges[q][0]===from||edges[q][1]===from)cand.push(q)}if(cand.length){var ee=edges[cand[Math.floor(rnd()*cand.length)]];a=from;b=ee[0]===from?ee[1]:ee[0]}}
    pk[n].a=a;pk[n].b=b;
    for(var t=0;t<TR;t++){var v=n*TR+t;for(var k=0;k<3;k++){pa[v*3+k]=P[a*3+k];pb[v*3+k]=P[b*3+k];}}
  }
  for(var n=0;n<NP;n++){pk.push({a:0,b:0,t:rnd(),sp:.35+rnd()*.5});assign(n)}
  var pcol=new Float32Array(PV*3);
  for(var n=0;n<NP;n++)for(var t=0;t<TR;t++){var v=n*TR+t,c=pal[n%3];for(var k=0;k<3;k++)pcol[v*3+k]=c[k]*.5+.5;psz[v]=t===0?.09:.09*(1-t*.25);pphase[v]=t*.07}
  var kg=new THREE.BufferGeometry();kg.setAttribute('position',new THREE.BufferAttribute(pa,3));kg.setAttribute('aB',new THREE.BufferAttribute(pb,3));
  kg.setAttribute('aT',new THREE.BufferAttribute(pt,1));kg.setAttribute('aColor',new THREE.BufferAttribute(pcol,3));kg.setAttribute('aSize',new THREE.BufferAttribute(psz,1));
  var km=new THREE.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:chunk+'uniform float uScale;uniform float uCap;attribute vec3 aB;attribute float aT;attribute vec3 aColor;attribute float aSize;varying vec3 vC;varying float vA;'+
      'void main(){vec3 p0=mix(position,aB,aT);float g;vec3 p=disp(p0,g);vec4 mv=modelViewMatrix*vec4(p,1.);vC=aColor;'+
      'vA=(1.+g)*mix(1.,.4,smoothstep(6.,12.5,-mv.z))*smoothstep(0.,.08,aT)*smoothstep(1.,.92,aT);gl_PointSize=min(aSize*uScale/-mv.z,uCap*.8);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,0.,d);a*=a;vec3 oc=(vC*a*1.6+vec3(smoothstep(.2,0.,d)))*vA;gl_FragColor=vec4(oc,clamp(max(oc.r,max(oc.g,oc.b)),0.,1.));}'});
  mk(kg,km,new THREE.Points(kg,km));
  function stepPackets(dt){
    for(var n=0;n<NP;n++){var p=pk[n];p.t+=dt*p.sp;
      if(p.t>=1){p.t=0;assign(n,p.b);kg.attributes.position.needsUpdate=true;kg.attributes.aB.needsUpdate=true}
      for(var t=0;t<TR;t++)pt[n*TR+t]=Math.max(0,Math.min(1,p.t-t*.025));}
    kg.attributes.aT.needsUpdate=true;
  }

  /* sizing */
  function size(){
    var w=hero.clientWidth,h=hero.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setSize(w,h,false);
    cam.aspect=w/h;cam.position.set(0,0,cam.aspect<1?8.2:8.6);cam.updateProjectionMatrix();
    uni.uScale.value=renderer.getPixelRatio()*h/(2*Math.tan(cam.fov*Math.PI/360));
    uni.uLine.value=mobile?.5:.38;uni.uCap.value=7*renderer.getPixelRatio();
    if(!running)draw();
  }

  /* pointer: parallax + repel + shockwave */
  var ray=new THREE.Raycaster(),sph=new THREE.Sphere(new THREE.Vector3(),R),hit=new THREE.Vector3(),ndc=new THREE.Vector2(),
      tgt=new THREE.Vector2(),cur=new THREE.Vector2(),inside=false,shocks=[],sIdx=0,tmpV=new THREE.Vector3();
  function pick(out){
    group.updateMatrixWorld();ray.setFromCamera(ndc,cam);
    if(!ray.ray.intersectSphere(sph,out)){ray.ray.closestPointToPoint(sph.center,out);out.normalize().multiplyScalar(R)}
    return group.worldToLocal(out);
  }
  function setNdc(e){var r=hero.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);tgt.set(ndc.x,ndc.y)}
  function shock(){
    pick(tmpV);var s=uni.uS.value[sIdx%3];s.set(tmpV.x,tmpV.y,tmpV.z,0);shocks[sIdx%3]=performance.now();sIdx++;
  }
  if(!rm){
    hero.addEventListener('pointermove',function(e){inside=true;setNdc(e)},{passive:true});
    hero.addEventListener('pointerleave',function(){inside=false;tgt.set(0,0)});
    hero.addEventListener('pointerdown',function(e){setNdc(e);shock()});
  }

  var running=false,visible=true,raf=0,last=0,time=0,first=true,spin=0;
  function draw(){renderer.render(scene,cam)}
  function frame(now){
    if(!running)return;raf=requestAnimationFrame(frame);
    var dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;uni.uTime.value=time;
    cur.lerp(tgt,1-Math.pow(.001,dt));
    spin+=dt*.06;
    group.rotation.y=spin+cur.x*.35;
    group.rotation.x=cur.y*-.2+Math.sin(time*.13)*.05;
    group.rotation.z=cur.x*.04;
    if(inside)pick(uni.uM.value);
    uni.uMA.value+=((inside?1:0)-uni.uMA.value)*(1-Math.pow(.002,dt));
    for(var i=0;i<3;i++){var s=uni.uS.value[i];if(s.w>=0){s.w=(now-shocks[i])/1000*5;if(s.w>9)s.w=-1}}
    stepPackets(dt);draw();
  }
  function update(){
    var go=visible&&!document.hidden&&!rm;
    if(go&&!running){running=true;last=performance.now();raf=requestAnimationFrame(frame)}
    else if(!go&&running){running=false;cancelAnimationFrame(raf)}
  }
  new IntersectionObserver(function(es){visible=es[0].isIntersecting;update()},{threshold:0}).observe(hero);
  document.addEventListener('visibilitychange',update);
  new ResizeObserver(size).observe(hero);
  size();
  if(rm){time=3.2;uni.uTime.value=time;group.rotation.set(.12,.5,0);stepPackets(.9);draw()}
  else{
    uni.uTime.value=0;draw();
    setTimeout(function(){if(!document.hidden)shock0()},500);
    function shock0(){ndc.set(0,0);shock()}
    update();
  }
  document.documentElement.classList.add('gl');
})();
