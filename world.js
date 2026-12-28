/* 3D 群島：幾何、日夜、小人、鏡頭。文字都在 data.json。 */
window.World=(function(){
const T=THREE,TAU=Math.PI*2,R=13.4,IR=4.7,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const C={grass:'#b9cd8b',grass2:'#a5bf78',path:'#ead9b4',cliff:'#dcc79a',cliff2:'#c4ab7c',cliff3:'#a98f66',sand:'#efe1ba',wood:'#b57f4d',wood2:'#8d6039',white:'#fbf4e4',roof:'#d2714a',green:'#4f8a58',leaf:'#6f9f58',leaf2:'#8ab467',pine:'#4a7d58',pink:'#e8aeb2',ink:'#3c4a44',stone:'#cfc9b8',yellow:'#f2c14e',blue:'#6f9bd1',red:'#cf5a48',teal:'#4aa39a',skin:'#f1c9a2',hair:'#4a342a',glow:'#ffe2a0',purple:'#a07bb8'};
/* 把許多零件併成一個網格，顏色存在頂點 */
class Kit{constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.m=new T.Matrix4();}
 add(geo,color,x=0,y=0,z=0,o={}){const g=geo.index?geo.toNonIndexed():geo.clone();
  const q=new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)),s=o.s||1;
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),q,Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
  if(this.base)m.premultiply(this.base);g.applyMatrix4(m);if(o.flat)g.computeVertexNormals();
  const c=new T.Color(C[color]||color),k=g.attributes.position.count,P=g.attributes.position.array,N=g.attributes.normal.array;
  for(let i=0;i<k*3;i++){this.p.push(P[i]);this.n.push(N[i]);}
  const gl=o.glow||0;for(let i=0;i<k;i++){this.c.push(c.r,c.g,c.b);this.g.push(gl);}return this;}
 at(x,y,z,ry,fn,s=1){const old=this.base,m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),new T.Vector3(s,s,s));this.base=old?old.clone().multiply(m):m;fn(this);this.base=old;return this;}
 mesh(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('glow',f(this.g,1));
  const u={dim:{value:0},night:NIGHT},m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=s=>{s.uniforms.dim=u.dim;s.uniforms.night=u.night;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float glow;varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=glow;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float dim,night;varying float vG;').replace('#include <color_fragment>','#include <color_fragment>\nfloat L=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.74,.72)*(.35+L*.55),dim*.86);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vG*night*(1.-dim)*1.5;\n#include <opaque_fragment>');};
  const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.dim=u.dim;return o;}}
const NIGHT={value:0};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n),ball=(r,n=14)=>new T.SphereGeometry(r,n,Math.ceil(n*.7)),cone=(r,h,n=12)=>new T.ConeGeometry(r,h,n),tor=(r,t,a=TAU)=>new T.TorusGeometry(r,t,8,28,a);
const roof4=(r,h)=>{const g=cyl(.02,r,h,4).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();return g;};
function hexShape(r,k=.24){const s=new T.Shape(),v=[...Array(6)].map((_,i)=>[r*Math.cos(i*TAU/6),r*Math.sin(i*TAU/6)]);
 for(let i=0;i<6;i++){const a=v[(i+5)%6],b=v[i],c=v[(i+1)%6],p=[lerp(b[0],a[0],k),lerp(b[1],a[1],k)],q=[lerp(b[0],c[0],k),lerp(b[1],c[1],k)];i?s.lineTo(...p):s.moveTo(...p);s.quadraticCurveTo(b[0],b[1],q[0],q[1]);}s.closePath();return s;}
const slabs={};function slab(r,h,b=.14){const k=[r,h,b].join();return slabs[k]||(slabs[k]=(()=>{const g=new T.ExtrudeGeometry(hexShape(r-b),{depth:h-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,b-h,0);return g;})());}
/* 共用小物 */
const tree=(k,x,z,t=0,s=1)=>k.at(x,1,z,rnd()*6,k=>{k.add(cyl(.09,.14,.7,8),'wood2',0,.35,0);
 if(t===1){k.add(cone(.62,.9,10),'pine',0,.95,0);k.add(cone(.5,.8,10),'pine',0,1.4,0);k.add(cone(.34,.65,10),'#5b9067',0,1.85,0);}
 else{const a=t===2?'pink':'leaf',b=t===2?'#f3c6c6':'leaf2';k.add(ball(.62),a,0,1.15,0);k.add(ball(.42),b,.35,1.45,.12);k.add(ball(.4),a,-.36,1.32,-.12);}},s);
const lamp=(k,x,z)=>k.at(x,1,z,0,k=>{k.add(cyl(.045,.07,1.35,8),'ink',0,.67,0);k.add(ball(.19,10),'glow',0,1.45,0,{glow:1});k.add(cone(.24,.17,10),'ink',0,1.66,0);k.halo.push(new T.Vector3(0,1.45,0).applyMatrix4(k.base));});
const plinth=(k,x,z)=>k.add(cyl(.58,.64,.14,24),'white',x,1.07,z);
const person=(k,x,z,shirt,ry=0,s=1)=>k.at(x,1.02,z,ry,k=>{k.add(cyl(.07,.07,.24,8),'ink',-.09,.12,0);k.add(cyl(.07,.07,.24,8),'ink',.09,.12,0);k.add(cyl(.15,.23,.42,14),shirt,0,.44,0);k.add(ball(.25),'skin',0,.87,0);k.add(ball(.27),'hair',0,.94,-.05,{s:[1,.86,1]});k.add(ball(.03,6),'ink',-.09,.86,.235);k.add(ball(.03,6),'ink',.09,.86,.235);},s);
const robot=(k,x,z,ry=0,s=1,c='yellow')=>k.at(x,1.02,z,ry,k=>{k.add(cyl(.25,.29,.42,16),c,0,.36,0);k.add(box(.62,.44,.42),'white',0,.83,0);k.add(box(.48,.28,.03),'ink',0,.83,.215);k.add(ball(.05,8),'#8ff0e0',-.11,.84,.24,{glow:1});k.add(ball(.05,8),'#8ff0e0',.11,.84,.24,{glow:1});k.add(cyl(.02,.02,.2,6),'ink',0,1.14,0);k.add(ball(.07,8),'red',0,1.27,0,{glow:1});k.add(cyl(.1,.1,.12,10),'ink',-.14,.08,0);k.add(cyl(.1,.1,.12,10),'ink',.14,.08,0);},s);
const win=(k,x,y,z,w=.34,h=.4)=>{k.add(box(w+.1,h+.1,.05),'white',x,y,z);k.add(box(w,h,.07),'glow',x,y,z+.01,{glow:1});};
const openBook=(k,x,y,z,s,cov)=>k.at(x,y,z,0,k=>{for(const d of[-1,1]){k.add(box(1.9,.1,2.3),cov,d*.93,.24,0,{rz:d*.27});k.add(box(1.76,.14,2.12),'white',d*.9,.36,0,{rz:d*.27});for(let i=0;i<4;i++)k.add(box(1.2,.02,.08),'cliff2',d*.9,.455,-.7+i*.42,{rz:d*.27});}k.add(cyl(.07,.07,2.3,8),cov,0,.06,0,{rx:Math.PI/2});},s);
/* 五座地標：正面都朝 +z */
const marks=[
k=>{ // 課例島：書本屋頂學院
 k.add(box(3,1.35,1.8),'white',0,1.72,-1.35);k.add(box(3.25,.16,2.05),'stone',0,1.06,-1.35);
 for(const x of[-1.25,-.65,.65,1.25])k.add(cyl(.1,.12,1.25,12),'yellow',x,1.72,-.32);
 k.add(box(.62,.95,.06),'wood2',0,1.55,-.43);win(k,-.95,1.8,-.44);win(k,.95,1.8,-.44);openBook(k,0,2.42,-1.35,1.05,'roof');k.add(box(1.9,.15,.5),'path',0,1.05,-.05);
 plinth(k,-2,1.35);k.at(-2,1.14,1.35,.3,k=>{['teal','yellow','roof'].forEach((c,i)=>k.add(box(.72,.15,.5),c,0,.08+i*.16,0,{ry:i*.25}));});
 plinth(k,-.7,2.3);person(k,-.7,2.3,'yellow',.1,.9);k.add(box(.3,.22,.04),'white',-.7,1.5,2.58);
 plinth(k,.75,2.3);k.at(.75,1.14,2.3,-.2,k=>{k.add(box(.5,.68,.06),'white',0,.4,0,{rx:-.2});k.add(tor(.15,.035),'red',.12,.42,.06);k.add(cyl(.03,.03,.24,6),'red',.27,.26,.09,{rz:.8});});
 plinth(k,2.05,1.35);k.at(2.05,1.14,1.35,-.3,k=>{k.add(box(.62,.42,.42),'roof',0,.22,0);k.add(box(.42,.05,.06),'ink',0,.44,0);k.add(box(.34,.4,.03),'white',0,.55,0);});},
k=>{ // 課程設計島：藍圖桌與積木拱門
 k.add(box(.5,2.1,.6),'teal',-1.35,2.05,-1.5);k.add(box(.5,2.1,.6),'yellow',1.35,2.05,-1.5);k.add(box(3.5,.5,.7),'roof',0,3.32,-1.5);k.add(cyl(.55,.55,.66,24,1),'blue',0,3.75,-1.5,{rx:Math.PI/2});k.add(cone(.42,.6,4),'green',-1.3,3.85,-1.5,{ry:.78});k.add(box(.55,.5,.6),'pink',1.3,3.8,-1.5,{ry:.3});
 k.add(box(1.75,.1,1.1),'wood',0,1.75,-.75,{rx:.22});k.add(box(1.5,.03,.9),'#e9f1f4',0,1.82,-.74,{rx:.22});for(const[a,b]of[[-.45,'red'],[0,'yellow'],[.45,'teal']])k.add(box(.3,.04,.22),b,a,1.85,-.72,{rx:.22});for(const x of[-.7,.7])k.add(cyl(.05,.05,.75,8),'wood2',x,1.36,-.75);
 plinth(k,-2,1.35);k.at(-2,1.14,1.35,0,k=>{['roof','yellow','teal','blue','purple'].forEach((c,i)=>k.add(box(.15,.2+i*.13,.3),c,-.32+i*.16,.1+i*.065,0));});
 plinth(k,-.7,2.3);k.at(-.7,1.14,2.3,0,k=>{[[-.2,-.15,'teal'],[.2,-.15,'yellow'],[-.2,.2,'roof'],[.2,.2,'blue']].forEach(([x,z,c])=>{k.add(cyl(.1,.13,.28,12),c,x,.16,z);k.add(ball(.11,10),'skin',x,.38,z);});});
 plinth(k,.75,2.3);k.at(.75,1.14,2.3,0,k=>{k.add(cyl(.2,.24,.08,16),'ink',0,.04,0);k.add(cyl(.03,.03,.7,8),'ink',0,.38,0);k.add(box(.8,.05,.06),'ink',0,.7,0,{rz:.08});k.add(cyl(.2,.12,.1,14),'yellow',-.36,.52,0);k.add(cyl(.2,.12,.1,14),'teal',.36,.58,0);});
 plinth(k,2.05,1.35);k.at(2.05,1.14,1.35,0,k=>{k.add(cyl(.33,.33,.08,24),'white',0,.38,0,{rx:1.2});k.add(tor(.33,.05),'red',0,.38,0,{rx:-.37});k.add(cone(.07,.42,8),'red',.05,.42,.06,{rz:-.7});});},
k=>{ // AI 鷹架島：塔樓外搭鷹架
 k.add(cyl(.95,1.1,2.5,20),'white',0,2.25,-1.5);k.add(cone(1.25,1.1,20),'blue',0,4.05,-1.5);k.add(ball(.18,10),'glow',0,4.7,-1.5,{glow:1});win(k,0,2.8,-.48,.4,.46);k.add(box(.52,.8,.1),'wood2',0,1.4,-.43);
 for(const x of[-1.45,1.45])for(const z of[-2.3,-.55])k.add(cyl(.05,.05,3,8),'yellow',x,2.5,z);for(const y of[1.95,2.95,3.85]){k.add(box(3.1,.07,.07),'yellow',0,y,-.55);for(const x of[-1.45,1.45])k.add(box(.07,.07,1.8),'yellow',x,y,-1.42);k.add(box(.62,.07,1.75),'wood',-1.4,y-.06,-1.42);}
 k.at(1.45,1,-.45,0,k=>{for(const x of[-.16,.16])k.add(cyl(.03,.03,2.1,6),'wood2',x,1.05,0,{rx:-.1});for(let i=0;i<7;i++)k.add(box(.32,.04,.04),'wood2',0,.25+i*.27,.08-i*.028);});robot(k,-1.42,-1.1,.4,.72,'roof');
 k.at(-1.42,1.9,-1.1,0,()=>{});
 plinth(k,-2,1.35);k.at(-2,1.14,1.35,.2,k=>{k.add(box(.76,.5,.16),'white',0,.42,0);k.add(cone(.12,.2,3),'white',-.18,.12,0,{rx:Math.PI});for(const x of[-.2,0,.2])k.add(ball(.05,8),'teal',x,.42,.1);});
 plinth(k,-.7,2.3);robot(k,-.7,2.3,.1,.86);
 plinth(k,.75,2.3);k.at(.75,1.14,2.3,0,k=>{k.add(box(.72,.4,.44),'red',0,.24,0);k.add(box(.74,.08,.46),'#e98a6d',0,.42,0);k.add(tor(.13,.035,Math.PI),'ink',0,.46,0);k.add(box(.12,.12,.04),'yellow',0,.34,.23);});
 plinth(k,2.05,1.35);k.at(2.05,1.14,1.35,-.2,k=>{k.add(box(.56,.74,.06),'wood',0,.42,0,{rx:-.18});k.add(box(.46,.6,.04),'white',0,.41,.04,{rx:-.18});for(let i=0;i<3;i++){k.add(box(.07,.07,.03),'teal',-.14,.57-i*.15,.1-i*-.027);k.add(box(.22,.03,.03),'cliff2',.06,.57-i*.15,.1+i*.027);}});},
k=>{ // 數位教材島：平板屋頂的教材鋪
 k.add(box(3,1.3,1.7),'white',0,1.68,-1.45);for(let i=0;i<8;i++)k.add(box(.4,.07,.85),i%2?'white':'roof',-1.4+i*.4,2.12,-.3,{rx:.42});k.add(box(2.5,.42,.4),'wood',0,1.24,-.3);['teal','yellow','red','blue','purple','green'].forEach((c,i)=>k.add(box(.2,.3,.24),c,-.95+i*.38,1.6,-.3,{ry:.2}));
 k.at(0,2.4,-1.5,0,k=>{k.add(box(2.7,1.7,.2),'ink',0,.95,0,{rx:-.16});k.add(box(2.4,1.42,.06),'#bfe3df',0,.96,.1,{rx:-.16,glow:.55});k.add(cone(.34,.5,3),'roof',-.02,1,.2,{rz:-Math.PI/2,rx:0});});
 plinth(k,-2,1.35);k.at(-2,1.14,1.35,.2,k=>{for(let i=0;i<4;i++)k.add(box(.52,.03,.68),i%2?'#fff3cf':'white',i*.04-.06,.04+i*.045,0,{ry:i*.13});k.add(cyl(.035,.035,.6,6),'yellow',.1,.24,0,{rz:1.4,ry:.6});});
 plinth(k,-.7,2.3);k.at(-.7,1.14,2.3,-.1,k=>{k.add(box(.82,.52,.05),'ink',0,.48,0,{rx:-.1});k.add(box(.72,.42,.03),'#f8dfa0',0,.48,.035,{rx:-.1});k.add(cyl(.03,.03,.3,6),'ink',0,.14,0);});
 plinth(k,.75,2.3);person(k,.55,2.3,'teal',.5,.7);person(k,.97,2.3,'roof',-.5,.7);
 plinth(k,2.05,1.35);k.at(2.05,1.14,1.35,-.2,k=>{k.add(box(.72,.34,.36),'purple',0,.24,0);k.add(ball(.05,8),'yellow',.2,.42,.1);k.add(ball(.05,8),'red',.28,.42,-.02);k.add(box(.2,.05,.06),'white',-.18,.42,.04);k.add(box(.06,.05,.2),'white',-.18,.42,.04);});},
k=>{ // 教學實踐島：鐘樓教室
 k.add(box(3.4,1.4,1.7),'white',0,1.72,-1.4);k.add(roof4(1.42,.85),'green',0,2.85,-1.4,{s:[1.82,1,1.02]});for(const x of[-1.2,-.65,.65,1.2])win(k,x,1.85,-.54,.3,.42);k.add(box(.55,.9,.08),'wood2',0,1.5,-.53);
 k.add(box(.95,1.6,.95),'cliff',0,3,-1.4);k.add(cone(.88,.8,4),'roof',0,4.2,-1.4,{ry:Math.PI/4});k.add(cyl(.32,.32,.06,24),'glow',0,3.25,-.9,{rx:Math.PI/2,glow:.8});k.add(box(.04,.24,.03),'ink',0,3.35,-.85);k.add(box(.17,.04,.03),'ink',.07,3.25,-.85);k.add(cyl(.02,.02,.7,6),'ink',0,4.8,-1.4);k.add(box(.45,.26,.03),'yellow',.23,5,-1.4);
 plinth(k,-2,1.35);k.at(-2,1.14,1.35,0,k=>{k.add(cyl(.32,.32,.06,20),'wood',0,.3,0);k.add(cyl(.05,.08,.28,8),'wood2',0,.14,0);k.add(box(.2,.02,.26),'white',-.08,.34,.02);});person(k,-2.42,1.35,'roof',1.2,.6);person(k,-1.58,1.35,'blue',-1.2,.6);
 plinth(k,-.7,2.3);k.at(-.7,1.14,2.3,0,k=>{for(const x of[-.15,.15]){k.add(cyl(.13,.16,.42,14),'ink',x,.34,0,{rx:1.2});k.add(cyl(.12,.12,.03,14),'#a9d5e4',x,.42,.2,{rx:1.2});}});
 plinth(k,.75,2.3);person(k,.55,2.3,'purple',.3,.7);person(k,.98,2.3,'yellow',-.3,.7);
 plinth(k,2.05,1.35);k.at(2.05,1.14,1.35,0,k=>{k.add(box(.5,.36,.4),'white',0,.18,0);k.add(cone(.42,.26,4),'red',0,.49,0,{ry:.78});k.add(cyl(.015,.015,.4,6),'ink',.28,.4,.1);k.add(box(.2,.12,.02),'yellow',.38,.54,.1);});}];
const CR=5.7,huts=[[0,-3],[3.9,-.75],[2.75,2.45],[-2.75,2.45],[-3.9,-.75]];
const spots=[[-2,1.35],[-.7,2.3],[.75,2.3],[2.05,1.35]];
let S={};
function start(data,cv,on){
 const rn=new T.WebGLRenderer({canvas:cv,antialias:true});rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene();sc.background=new T.Color();sc.fog=new T.Fog(0,60,130);const cam=new T.PerspectiveCamera(33,1,.5,520);
 const hemi=new T.HemisphereLight('#fff','#c9b98e',1.7),sun=new T.DirectionalLight('#fff',2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sc.add(hemi,sun);
 const seaM=new T.MeshLambertMaterial({color:'#fff'}),sea=new T.Mesh(new T.PlaneGeometry(700,700),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=-.75;sea.receiveShadow=true;sc.add(sea);
 const pos=[...Array(5)].map((_,i)=>{const a=i*TAU/5;return new T.Vector3(R*Math.sin(a)*1.1,0,-R*Math.cos(a));});
 const CP=new T.Vector3(0,0,18.9),P=pos.concat(CP),rad=i=>i===5?CR:IR;
 const foamM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.35,depthWrite:false}),foams=[];
 const foam=(p,r)=>{const g=new T.ShapeGeometry(hexShape(r),6);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,foamM);m.position.set(p.x,-.73+foams.length*.0006,p.z);sc.add(m);foams.push(m);return m;};
 const halos=[];const kit=()=>{const k=new Kit();k.halo=[];return k;};
 const finish=(k,p)=>{const m=k.mesh();m.position.copy(p);sc.add(m);k.halo.forEach(h=>halos.push([m,h]));return m;};
 const land=(k,r,h=2.4,top='grass')=>{k.add(slab(r,.5,.16),top,0,1,0);k.add(slab(r*.86,.1,.04),'path',0,1.035,0);k.add(slab(r*.8,.1,.04),top==='grass'?'grass2':top,0,1.05,0);k.add(slab(r*1.0,.75),'cliff',0,.6,0);k.add(slab(r*.965,.75),'cliff2',0,.02,0);k.add(slab(r*1.01,.7),'cliff3',0,-.5,0);};
 const nearBridge=(i,x,z)=>[(i+1)%5,(i+4)%5,-1].some(j=>{const d=(j<0?new T.Vector3():pos[j]).clone().sub(pos[i]).normalize(),t=x*d.x+z*d.z;return t>0&&Math.abs(x*d.z-z*d.x)<1.15;});
 const isles=pos.map((p,i)=>{seed=31+i*97;foam(p,IR*1.16);const k=kit();land(k,IR);marks[i](k);k.base=null;
  let n=0;for(let a=0;a<60&&n<9;a++){const t=rnd()*TAU,r=3.1+rnd()*.75,x=r*Math.cos(t),z=r*Math.sin(t);if(z>1.0||nearBridge(i,x,z)||(Math.abs(x)<2&&z>-2.7))continue;if(n&&k.tr.some(q=>Math.hypot(q[0]-x,q[1]-z)<.95))continue;(k.tr=k.tr||[]).push([x,z]);tree(k,x,z,[0,2,1,0,1][i]===undefined?0:(rnd()<.3?0:[0,2,1,0,1][i]),.75+rnd()*.35);n++;}
  for(const a of[.55,2.6,4.05,5.35]){const x=3.65*Math.cos(a),z=3.65*Math.sin(a);if(!nearBridge(i,x,z))lamp(k,x,z);}
  for(let a=0;a<16;a++){const t=rnd()*TAU,r=2.8+rnd()*1.1,x=r*Math.cos(t),z=r*Math.sin(t);if(!nearBridge(i,x,z)&&z>.4)k.add(ball(.09,6),['yellow','white','pink','red'][a%4],x,1.13,z);}
  const c=data.islands[i].color;k.add(cyl(.03,.03,1.1,6),'wood2',2.95,1.6,2.35);k.add(box(.66,.4,.03),c,3.28,1.95,2.35);
  const m=finish(k,p);m.userData.hit={kind:'island',i};return m;});
 /* 社群島：五座彩色亭子圍著營火 */
 isles.push((()=>{seed=777;foam(CP,CR*1.14);const k=kit(),G=data.community.groups;land(k,CR);k.add(cyl(1.75,1.75,.06,32),'path',0,1.12,0);
  huts.forEach(([x,z],i)=>k.at(x,1.08,z,0,k=>{const c=G[i].color;k.add(cyl(.98,1.04,.14,24),'white',0,.07,0);for(let j=0;j<5;j++){const a=j*TAU/5+.3;k.add(cyl(.045,.045,1.25,8),'wood2',.8*Math.cos(a),.72,.8*Math.sin(a));}k.add(cone(1.22,.78,20),c,0,1.7,0);k.add(cyl(1.22,1.22,.1,20),'white',0,1.3,0);k.add(ball(.13,10),'glow',0,2.13,0,{glow:1});k.add(cyl(.34,.34,.06,18),'wood',0,.52,0);k.add(cyl(.06,.09,.42,8),'wood2',0,.3,0);k.halo.push(new T.Vector3(0,1,0).applyMatrix4(k.base));
   if(i===0){k.add(new T.DodecahedronGeometry(.15),'#8d9a9d',-.08,.66,0);k.add(new T.OctahedronGeometry(.13),'#8ff0e0',.15,.67,.05,{glow:.5});}
   else if(i===1)openBook(k,0,.56,0,.17,'red');
   else if(i===2){k.add(box(.17,.17,.17),'yellow',-.12,.64,0);k.add(cone(.12,.2,4),'blue',.12,.65,.05);}
   else if(i===3){k.add(ball(.11,10),'white',0,.78,0);k.add(cyl(.07,.1,.13,10),'white',0,.61,0);}
   else{k.add(box(.3,.03,.36),'white',0,.57,0,{ry:.2});k.add(box(.2,.02,.03),'red',0,.6,.02,{ry:.2});}
   k.at(0,-.88,0,0,k=>{person(k,-.66,.2,c,1.5,.6);person(k,.66,.2,['teal','blue','roof','green','purple'][i],-1.5,.6);});}));
  for(let j=0;j<8;j++){const a=j*TAU/8;k.add(ball(.13,8),'stone',.42*Math.cos(a),1.17,.42*Math.sin(a));}for(let j=0;j<3;j++)k.add(cyl(.06,.06,.6,8),'wood2',0,1.25,0,{rz:1.25,ry:j*2.1});k.add(cone(.24,.66,8),'#f08a3c',0,1.55,0,{glow:1});k.add(cone(.13,.42,8),'yellow',.03,1.5,.1,{glow:1.2});k.halo.push(new T.Vector3(0,1.6,0));
  for(const a of[.5,1.25,2.6,3.7,5.6]){const x=1.35*Math.cos(a),z=1.35*Math.sin(a);person(k,x,z,['teal','yellow','roof','blue','purple'][Math.floor(a)%5],Math.atan2(-x,-z),.72);}
  for(const[x,z,t]of[[-1.95,-3.9,0],[1.95,-3.9,2],[-4.6,1,2],[4.6,1,0],[0,4.3,0]])if(z<4)tree(k,x,z,t,.75);for(const[x,z]of[[-1.3,4.1],[1.3,4.1]])lamp(k,x,z);
  const m=finish(k,CP);m.userData.hit={kind:'comm',i:5};return m;})());
 const hub=(()=>{const p=new T.Vector3(0,0,0);foam(p,3.5);const k=kit();land(k,3);
  k.add(cyl(1.05,1.25,.35,24),'stone',0,1.2,-.3);k.add(cyl(.55,.85,2.9,24),'white',0,2.8,-.3);for(const y of[2.2,3.2])k.add(cyl(lerp(.85,.55,(y-1.35)/2.9)+.02,lerp(.85,.55,(y-1.75)/2.9)+.03,.42,24),'roof',0,y,-.3);k.add(cyl(.85,.85,.12,24),'ink',0,4.3,-.3);k.add(cyl(.42,.42,.62,16),'glow',0,4.65,-.3,{glow:1.3});k.add(cone(.68,.6,20),'roof',0,5.25,-.3);k.add(ball(.1,8),'yellow',0,5.6,-.3);k.halo.push(new T.Vector3(0,4.65,-.3));k.add(box(.5,.75,.1),'wood2',0,1.7,.53);
  k.add(box(1.15,.08,.65),'wood',1.35,1.5,1.05);for(const x of[.9,1.8])k.add(cyl(.05,.05,.45,6),'wood2',x,1.25,1.05);k.add(box(.36,.02,.44),'white',1.3,1.55,1.05,{ry:.2});k.add(box(.2,.1,.15),'yellow',1.65,1.59,1.0);person(k,-1.35,1.05,'teal',.5,.85);
  const m=finish(k,p);m.userData.hit={kind:'hub'};return m;})();
 /* 橋 */
 const edge=(p,q,r)=>p.clone().add(q.clone().sub(p).setLength(r));
 const bridge=(a,b,w,arch)=>{const k=kit(),d=b.clone().sub(a),n=Math.round(d.length()/.42),ry=Math.atan2(d.x,d.z);for(let i=0;i<=n;i++){const t=i/n,p=a.clone().lerp(b,t),y=1.02+Math.sin(t*Math.PI)*arch;k.add(box(w,.09,.34),i%2?'wood':'#c48f5a',p.x,y,p.z,{ry});if(i%3===0)for(const s of[-1,1]){const x=p.x+Math.cos(ry)*s*w*.47,z=p.z-Math.sin(ry)*s*w*.47;k.add(cyl(.045,.045,.6,6),'wood2',x,y+.3,z);}
   if(i<n){const t2=(i+1)/n,p2=a.clone().lerp(b,t2),y2=1.02+Math.sin(t2*Math.PI)*arch,mid=p.clone().add(p2).multiplyScalar(.5);for(const s of[-1,1])k.add(box(.05,.05,.46),'roof',mid.x+Math.cos(ry)*s*w*.47,(y+y2)/2+.58,mid.z-Math.sin(ry)*s*w*.47,{ry,rx:0});}}
  return finish(k,new T.Vector3());};
 const O=new T.Vector3(),links=[];pos.forEach((p,i)=>{const q=pos[(i+1)%5],m=bridge(edge(p,q,IR*.83),edge(q,p,IR*.83),1.15,.62);links.push([m,i,(i+1)%5]);const s=bridge(edge(p,O,IR*.83),edge(O,p,2.5),.8,.3);links.push([s,i,i]);});[2,3].forEach(i=>links.push([bridge(edge(CP,pos[i],CR*.83),edge(pos[i],CP,IR*.83),1.25,.45),i,5]));
 /* 合作大學小島 */
 const U=[[-25,-12.5],[-26,.5],[25,-12.5],[26,.5],[12.5,-23]],unis=data.unis.map((u,i)=>{const p=new T.Vector3(U[i][0],0,U[i][1]);seed=500+i*31;foam(p,2.9);const k=kit(),col=['roof','blue','purple','yellow','teal'][i];land(k,2.45);
  k.add(box(1.7,.95,.95),'white',0,1.52,-.6);k.add(roof4(.78,.5),col,0,2.23,-.6,{s:[1.75,1,1.05]});win(k,-.5,1.55,-.12,.24,.3);win(k,.5,1.55,-.12,.24,.3);k.add(box(.3,.55,.05),'wood2',0,1.33,-.11);k.add(cyl(.035,.035,1.9,6),'ink',1.35,1.95,.4);k.add(box(.85,.5,.04),col,1.78,2.6,.4);tree(k,-1.5,-.6,[0,1,2,0,1][i],.75);tree(k,1.45,-1,1,.65);lamp(k,-1.25,.85);person(k,.25,1.15,col,0,.7);
  const m=finish(k,p);m.userData.hit={kind:'uni',i};if(u.fog){for(let j=0;j<7;j++){const c=new T.Mesh(ball(1.1+rnd()*.7),mistM());c.position.set((rnd()-.5)*5,1.1+rnd()*1.7,(rnd()-.5)*4+.6);c.scale.y=.5;m.add(c);}}return m;});
 function mistM(){return S.mist||(S.mist=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.34,depthWrite:false}));}
 /* 無人小島、船、雲、海浪、海鷗 */
 [[-13,-23],[-20,20],[20,20.5]].forEach(([x,z],i)=>{seed=900+i;const p=new T.Vector3(x,0,z);foam(p,2);const k=kit();land(k,1.65);tree(k,-.4,-.3,i%3,.85);tree(k,.5,.2,(i+1)%3,.7);k.add(new T.DodecahedronGeometry(.3),'stone',.1,1.15,.8);finish(k,p);});
 const boats=data.boats.map((b,i)=>{const k=kit();k.add(cyl(.55,.3,.42,10),'wood',0,.1,0,{s:[.8,1,1.9]});k.add(cyl(.5,.5,.06,10),'white',0,.31,0,{s:[.8,1,1.9]});k.add(cyl(.035,.035,1.7,6),'wood2',0,1.1,.1);k.add(new T.ConeGeometry(.75,1.35,3),['white','#f6d58d','#f0b7a0'][i%3],0,1.25,-.18,{s:[.06,1,1],ry:0});k.add(ball(.08,8),'glow',0,.55,.85,{glow:1});const m=finish(k,new T.Vector3());m.userData.hit={kind:'boat',i};return m;});
 const cloudM=new T.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.9}),clouds=[...Array(5)].map((_,i)=>{const g=new T.Group();seed=77+i*13;for(let j=0;j<4;j++){const b=new T.Mesh(ball(.8+rnd()*.7),cloudM);b.position.set(j*1.1-1.6,rnd()*.35,rnd()*.7);b.scale.y=.6;g.add(b);}g.position.set(-34+i*17,7.5+rnd()*2,-24-rnd()*12);sc.add(g);return g;});
 const wg=new T.TorusGeometry(.8,.035,4,8,1.5);wg.rotateX(-Math.PI/2);const waveM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.6}),waves=new T.InstancedMesh(wg,waveM,130),wp=[];seed=4242;for(let i=0;i<130;i++)wp.push([(rnd()-.5)*110,(rnd()-.5)*80,rnd()*6,.5+rnd()*.8]);sc.add(waves);
 const starG=new T.BufferGeometry(),sp=[];for(let i=0;i<260;i++){const a=rnd()*TAU,e=rnd()*.7+.02;sp.push(190*Math.cos(a)*Math.cos(e),190*Math.sin(e),190*Math.sin(a)*Math.cos(e));}starG.setAttribute('position',new T.Float32BufferAttribute(sp,3));const starM=new T.PointsMaterial({color:'#fff6d8',size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false});sc.add(new T.Points(starG,starM));
 const hc=document.createElement('canvas');hc.width=hc.height=64;const hx=hc.getContext('2d'),hg=hx.createRadialGradient(32,32,0,32,32,32);hg.addColorStop(0,'rgba(255,224,150,.95)');hg.addColorStop(.35,'rgba(255,205,110,.35)');hg.addColorStop(1,'rgba(255,190,90,0)');hx.fillStyle=hg;hx.fillRect(0,0,64,64);
 const haloM=new T.SpriteMaterial({map:new T.CanvasTexture(hc),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});halos.forEach(([m,h])=>{const s=new T.Sprite(haloM);s.position.copy(h);s.scale.setScalar(m===hub?6:2.6);m.add(s);});
 const pts=pos.concat(O,CP).map((p,i)=>{const l=new T.PointLight('#ffcf80',0,11,1.6);l.position.set(p.x,i===5?5:3.4,p.z+1.2);sc.add(l);return l;});
 /* 小人 */
 const hero=new T.Group(),part=(fn)=>{const k=kit();fn(k);const m=k.mesh();return m;};
 const body=part(k=>{k.add(cyl(.19,.29,.55,16),'red',0,.62,0);k.add(box(.3,.36,.16),'yellow',0,.68,-.27);k.add(ball(.32),'skin',0,1.17,0);k.add(ball(.34),'hair',0,1.25,-.06,{s:[1,.86,1]});k.add(cyl(.36,.36,.05,18),'white',0,1.4,-.02);k.add(cyl(.23,.27,.2,18),'white',0,1.5,-.02);k.add(ball(.035,6),'ink',-.11,1.15,.3);k.add(ball(.035,6),'ink',.11,1.15,.3);});
 const limb=(x,y,c,h)=>{const g=new T.Group(),m=part(k=>k.add(cyl(.07,.08,h,8),c,0,-h/2,0));g.add(m);g.position.set(x,y,0);hero.add(g);return g;};hero.add(body);const legs=[limb(-.11,.38,'ink',.38),limb(.11,.38,'ink',.38)],arms=[limb(-.27,.84,'red',.38),limb(.27,.84,'red',.38)];arms[0].rotation.z=-.25;arms[1].rotation.z=.25;sc.add(hero);
 const stand=i=>P[i].clone().add(new T.Vector3(0,0,i===5?3.4:.95));let at=0,path=[],pi=0,want=null,idle=2,swing=0;hero.position.copy(stand(0)).setY(1.05);
 const ground=(a,b,p)=>{const L=a.distanceTo(b)||1,t=clamp(Math.hypot(p.x-a.x,p.z-a.z)/L,0,1);return b.arch?1.07+Math.sin(t*Math.PI)*.62:1.06;};
 function go(i){if(i===at&&!path.length)return;want=i;if(path.length)return;route();}
 function route(){if(want===null||want===at){want=null;return;}const wr=want===5?(at===1||at===0||at===2?2:3):want,fr=at===5?(want===0||want>2?3:2):at,f=(wr-fr+5)%5,s=f<=2?1:-1,n=at===5?fr:want===5&&at===wr?5:(at+s+5)%5,a=edge(P[at],P[n],rad(at)*.83),b=edge(P[n],P[at],rad(n)*.83);b.arch=true;path=[hero.position.clone().setY(0),a,b,stand(n)];if(at===5)path.splice(1,0,new T.Vector3(n===2?1.7:-1.7,0,CP.z+.3));if(n===5)path.splice(3,0,new T.Vector3(at===2?1.7:-1.7,0,CP.z+.3));path.to=n;pi=0;if(still){hero.position.copy(stand(want)).setY(1.06);at=want;path=[];want=null;on.arrive(at);}}
 /* 鏡頭 */
 let W=1,H=1,cur={th:0,ph:.72,r:70,x:0,y:0,z:0,ox:0,oy:0},tgt={...cur},night=0,nT=0,intro=0,time=0,lit=[0,1,2,3,4,5],hl=null,ck=-1,outer=true,focus=null,open=still?1:0,moved=false;
 function home(){const a=W/H,t=Math.tan(33/2*Math.PI/180);focus=null;hl=null;const wide=S.partner?(a<1?37:33):21;Object.assign(tgt,{th:0,ph:a<1?.98:.8,r:clamp(Math.max(23.5/t*.99,wide/(t*a)),66,290),x:0,y:0,z:S.partner?-3:a<1?3:3.6,ox:0,oy:a<1?0:-.035});}
 function look(p,r,panel){focus=p;hl=null;const m=W<=760;Object.assign(tgt,{th:0,ph:.72,r:m?r*1.45:r,x:p.x,y:1.6,z:p.z,ox:panel&&!m?-.17:0,oy:panel&&m?.2:0});cur.th=((cur.th+Math.PI)%TAU+TAU)%TAU-Math.PI;}
 const arcs=data.community.groups.map((g,i)=>{const G=new T.Group(),m=new T.MeshBasicMaterial({color:'#ffd75e',fog:false}),bm=new T.MeshBasicMaterial({color:'#ffffff',fog:false}),a=new T.Vector3(huts[i][0],3.2,CP.z+huts[i][1]);G.visible=false;G.userData.b=[];
  g.to.forEach(t=>{const n=+t.slice(-1),q=t==='hub'?O:t.startsWith('uni')?unis[n].position:pos[n],b=new T.Vector3(q.x,t==='hub'?5.4:t.startsWith('uni')?3:4.6,q.z-(t==='hub'?.3:.8)),mid=a.clone().lerp(b,.5);mid.y+=4+a.distanceTo(b)*.2;const c=new T.QuadraticBezierCurve3(a,mid,b);G.add(new T.Mesh(new T.TubeGeometry(c,40,.15,7),m));const e=new T.Mesh(ball(.34,12),m);e.position.copy(b);G.add(e);for(let j=0;j<2;j++){const s=new T.Mesh(ball(.24,10),bm);G.add(s);G.userData.b.push([s,c,j*.5+n*.13]);}});sc.add(G);return G;});
 function comm(i){home();ck=i;hl=data.community.groups[i].to;const m=W<=760;Object.assign(tgt,{ox:m?0:-220/W,oy:m?.24:-.03});if(!m)tgt.r=clamp(Math.max(tgt.r,30.5/(.2962*Math.max(.5,(W-440)/H))),62,170);cur.th=((cur.th+Math.PI)%TAU+TAU)%TAU-Math.PI;}
 function size(){W=innerWidth;H=innerHeight;rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.setSize(W,H,false);cam.aspect=W/H;if(hl)comm(ck);else if(!focus)home();}
 const col=(a,b,n)=>new T.Color(a).lerp(new T.Color(b),n);
 function paint(){const n=ease(night);NIGHT.value=n;const s=col('#a9d8d4','#0f4a42',n);seaM.color.copy(col('#8cc7c3','#1f7566',n));sc.background.copy(s);sc.fog.color.copy(s);hemi.color.copy(col('#ffffff','#7fb3a4',n));hemi.groundColor.copy(col('#cdbd92','#2f4b3e',n));hemi.intensity=lerp(1.75,1.0,n);sun.color.copy(col('#fff3dc','#a8d0c4',n));sun.intensity=lerp(2.25,.8,n);sun.position.set(lerp(-20,16,n),34,lerp(17,12,n));foamM.opacity=lerp(.34,.12,n);waveM.opacity=lerp(.62,.3,n);starM.opacity=n*.9;haloM.opacity=n*.75;cloudM.opacity=lerp(.9,.25,n);if(S.mist)S.mist.opacity=lerp(.36,.16,n);pts.forEach((l,i)=>l.intensity=n*(i===5?26:lit.includes(i>5?5:i)?20:3));}
 let drag=null,pinch=0;const ptr=new Map(),ray=new T.Raycaster();
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e);drag={x:e.clientX,y:e.clientY};moved=false;if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);}});
 cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,e);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);zoom(pinch/d);pinch=d;moved=true;return;}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;tgt.th-=dx*.005;tgt.ph=clamp(tgt.ph+dy*.004,.35,1.35);drag={x:e.clientX,y:e.clientY};});
 const up=e=>{const was=ptr.size;ptr.delete(e.pointerId);if(e.type==='pointerup'&&!moved&&was===1){const h=pick(e.clientX,e.clientY);on.pick(h);}if(ptr.size===1){const p=[...ptr.values()][0];drag={x:p.clientX,y:p.clientY};}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0012));},{passive:false});
 function zoom(f){tgt.r=clamp(tgt.r*f,14,210);}
 function pick(x,y){ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);const h=ray.intersectObjects([...isles,hub,...unis,...boats],false)[0];if(!h)return null;const d=h.object.userData.hit;if(d.kind==='island'||d.kind==='comm'){const p=h.point.clone().sub(h.object.position);let b=-1;(d.i===5?huts:spots).forEach(([a,c],i)=>{if(Math.hypot(p.x-a,p.z-c)<(d.i===5?1.3:.75))b=i;});return{...d,spot:b};}return d;}
 function project(v){const p=v.clone().project(cam);return{x:(p.x+1)/2*W,y:(1-p.y)/2*H,ok:p.z<1};}
 const mtx=new T.Matrix4(),qt=new T.Quaternion(),yax=new T.Vector3(0,1,0);
 function step(dt){time+=dt;if(open<1)open=Math.min(1,open+dt/4.6);
  const k=1-Math.exp(-dt*3.6);for(const q in cur)cur[q]=lerp(cur[q],tgt[q],k);
  if(Math.abs(night-nT)>.001||S.dirty){night+=clamp(nT-night,-dt/1.4,dt/1.4);paint();S.dirty=false;}
  const o=ease(open),r=cur.r*lerp(1.7,1,o),ph=lerp(.35,cur.ph,o),th=cur.th+(1-o)*1.5;
  cam.position.set(cur.x+r*Math.cos(ph)*Math.sin(th),cur.y+r*Math.sin(ph),cur.z+r*Math.cos(ph)*Math.cos(th));cam.lookAt(cur.x,cur.y,cur.z);cam.setViewOffset(W,H,cur.ox*W,cur.oy*H,W,H);cam.updateMatrixWorld();sc.fog.near=r+18;sc.fog.far=r+105;
  const rise=(m,d)=>{const t=clamp((open*4.6-d)/1.3,0,1),b=t<1?1-Math.pow(1-t,3)*(1+Math.sin(t*9)*.15):1;m.position.y=lerp(-8,0,b);m.visible=t>0;};
  hub.visible=true;rise(hub,.5);isles.forEach((m,i)=>rise(m,.8+i*.38));links.forEach(([m,i])=>rise(m,2.7+i*.12));unis.forEach((m,i)=>rise(m,2.5+i*.18));hero.visible=open>.9;foams.forEach((f,i)=>{const s=(1+Math.sin(time*1.3+i)*.014)*clamp(open*3-.4-i*.05,0.001,1);f.scale.set(s,1,s);});
  const on1=(i)=>hl?i===5||hl.includes('isle'+i):lit.includes(i);arcs.forEach((g,i)=>{g.visible=!!hl&&i===ck;if(g.visible)g.userData.b.forEach(([s,c,o])=>s.position.copy(c.getPoint(still?.5:(time*.22+o)%1)));});hub.userData.dim.value=lerp(hub.userData.dim.value,hl&&!hl.includes('hub')?1:0,k);
  isles.forEach((m,i)=>{const d=m.userData.dim;d.value=lerp(d.value,on1(i)?0:1,k);});links.forEach(([m,a,b])=>{const d=m.userData.dim;d.value=lerp(d.value,(hl?on1(a)&&on1(b):lit.includes(a)&&lit.includes(b))?0:1,k);});unis.forEach((m,i)=>{const d=m.userData.dim;d.value=lerp(d.value,(hl?hl.includes('uni'+i):outer)?0:1,k);});
  boats.forEach((b,i)=>{const a=time*.018*(i%2?1:1)+i*TAU/6+.4,rx=21+i%3*1.6,rz=(Math.sin(a)>0?27.5:19.5)+i%2*2;b.position.set(rx*Math.cos(a),-.55+Math.sin(time*1.4+i)*.07,rz*Math.sin(a)+1);b.rotation.set(Math.sin(time+i)*.04,Math.atan2(-rx*Math.sin(a),rz*Math.cos(a)),0);b.visible=open>.8;b.userData.dim.value=outer?0:.8;});
  clouds.forEach((c,i)=>{c.position.x+=dt*.25;if(c.position.x>48)c.position.x=-48;});
  wp.forEach((w,i)=>{const s=w[3]*(.55+.45*Math.sin(time*.9+w[2]));mtx.compose(new T.Vector3(w[0]+Math.sin(time*.2+w[2])*.6,-.7,w[1]),qt.setFromAxisAngle(yax,w[2]*.12),new T.Vector3(s,1,s));waves.setMatrixAt(i,mtx);});waves.instanceMatrix.needsUpdate=true;
  if(open>=1){if(path.length){const b=path[pi+1],p=hero.position,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz),v=dt*3.1;if(d<=v){p.x=b.x;p.z=b.z;pi++;if(pi>=path.length-1){at=path.to;path=[];if(want===at){want=null;idle=5;on.arrive(at);}else route();}}else{p.x+=dx/d*v;p.z+=dz/d*v;const a=Math.atan2(dx,dz);let q=a-hero.rotation.y;q=((q+Math.PI)%TAU+TAU)%TAU-Math.PI;hero.rotation.y+=q*Math.min(1,dt*9);}
    if(path.length){p.y=ground(path[pi],path[pi+1],p);swing+=dt*10;}const s=Math.sin(swing)*.65;legs[0].rotation.x=s;legs[1].rotation.x=-s;arms[0].rotation.x=-s;arms[1].rotation.x=s;}
   else{let q=0-hero.rotation.y;q=((q+Math.PI)%TAU+TAU)%TAU-Math.PI;hero.rotation.y+=q*Math.min(1,dt*4);[...legs,...arms].forEach(l=>l.rotation.x*=.85);hero.position.y=1.06;idle-=dt;if(idle<0&&!focus&&!hl&&!still){idle=6;const L=lit.length?lit:[0,1,2,3,4,5],j=L.findIndex(x=>x>at);go(L[j<0?0:j]);}}}
  rn.render(sc,cam);on.frame({project,pos:P,huts,hl,unis,hub,hero,spots,focus,W,H,open});}
 size();home();Object.assign(cur,tgt);paint();addEventListener('resize',size);
 let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!document.hidden)step(dt);};requestAnimationFrame(loop);
 return{step,home,go,info:()=>rn.info.render,skip(){open=1;},replay(){open=still?1:0;home();},setNight(v){nT=v?1:0;if(still)night=nT;S.dirty=true;},setMode(m){lit=m.lit;outer=m.outer;S.partner=m.id==='partner';S.dirty=true;home();},island(i){look(P[i],i===5?(W<=760?30:23):19,true);go(i);},comm(i){comm(i);go(5);},hub(){look(O,17,true);},uni(i){look(unis[i].position,15,true);},at:()=>at,busy:()=>path.length>0,V3:T.Vector3};
}
return{start};})();
