/* The 3D market island: a small model village. The stalls, city and people are built in code, with real-looking wood, cloth,
 * stone, fir and snow drawn by the shader below. The food is scanned from real food (site/island/, credits in /credits/).
 * To give a city its own island: add a line to CITY and a landmark to LAND (ground at y=0, up to about 9 tall, 1.2 wide at the base).
 * Loaded by site/island.js only when it is needed. */
window.ISLAS_WORLD=(()=>{
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
const C={sand:'#FBF6EE',ink:'#1F2A27',teal:'#0F6E6A',deep:'#0A4F4C',mango:'#F2A31B',coral:'#D9573B',ube:'#7A4E9E',leaf:'#5F9145',crust:'#D98E3B',brown:'#8A4B22',wood:'#B9783F',cream:'#FFF1D2',pink:'#F29CA8',red:'#C8362B',snow:'#FFFFFF'};
/* What a surface is made of. Each point carries one of these numbers, so everything still draws as one mesh. */
const PLAIN=0,WOOD=1,POST=2,CLOTH=3,STONE=4,FIR=5,SNOW=6,WATER=7,WALL=8,KNIT=9,ROAST=10;
const grain=new T.TextureLoader().load('/site/island/grain.webp');grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4;
const shared={grain:{value:grain},now:{value:0},frost:{value:1}};
const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});
lit.onBeforeCompile=s=>{Object.assign(s.uniforms,shared);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying float vK;varying vec3 vP,vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vP=position;vO=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D grain;uniform float now,frost;varying float vK;varying vec3 vP,vO;float hgt=0.,rgh=.7;
bool is(float k){return abs(vK-k)<.5;}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 a=abs(vO);vec2 g=a.y>.6?vP.xz:a.x>a.z?vP.zy:vP.xy;vec3 n=texture2D(grain,g*.55).rgb,f=texture2D(grain,g*2.3+.37).rgb;
if(is(1.)||is(2.)){vec2 w=is(1.)?g:g.yx;float t=texture2D(grain,w*vec2(.42,1.5)).r;diffuseColor.rgb*=.42+t*1.08;hgt=t*.012;rgh=.6;}
else if(is(3.)){float t=sin(g.x*150.)*sin(g.y*150.);diffuseColor.rgb*=.8+.22*n.g+.12*f.b;hgt=n.g*.05+t*.0012;rgh=.94;}
else if(is(4.)){diffuseColor.rgb*=.52+.5*n.g+.42*f.b;hgt=f.b*.03+n.g*.02;rgh=.88;}
else if(is(5.)){diffuseColor.rgb*=.35+.75*f.b+.4*n.g;float s=smoothstep(.56,.8,normalize(vO).y+(f.g-.5)*.8)*frost*.95;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.95),s);hgt=f.b*.05;rgh=.92;}
else if(is(6.)){diffuseColor.rgb*=.86+.16*n.g;hgt=f.g*.05+f.b*.012;rgh=.8;}
else if(is(7.)){hgt=(texture2D(grain,vP.xz*.09+vec2(now*.012,now*.007)).g+texture2D(grain,vP.zx*.13-vec2(now*.01,0.)).g)*.2;diffuseColor.rgb*=.8+.3*n.g;rgh=.12;}
else if(is(8.)){float b=smoothstep(.0,.05,abs(fract(vP.y/.42+.12)-.5)-.02);diffuseColor.rgb*=(.68+.3*n.g+.22*f.b)*mix(.8,1.,b);hgt=f.b*.012+b*.012;rgh=.84;}
else if(is(9.)){diffuseColor.rgb*=.72+.4*f.b;hgt=f.b*.016+sin(vP.y*95.)*.0016;rgh=.95;}
/* a little darkness gathers near the ground */
if(!is(4.)&&!is(7.))diffuseColor.rgb*=mix(.62,1.,smoothstep(-.05,.55,vP.y));}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;')
 .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(hgt),hy=dFdy(hgt);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1)*faceDirection;vec3 gr=sign(d)*(hx*r1+hy*r2);normal=normalize(abs(d)*normal-gr);}`)};
const glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});

/* ---------- Scanned food: a small shape file and one picture each, loaded for the city on show ---------- */
const pantry={};
const bytes=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
function scan(name){return pantry[name]||(pantry[name]=Promise.all([fetch('/site/island/'+name+'.json').then(r=>{if(!r.ok)throw Error(name);return r.json()}),new T.TextureLoader().loadAsync('/site/island/'+name+'.webp')]).then(([d,t])=>{
 const g=new T.BufferGeometry(),v=bytes(d.v,Int16Array),P=Float32Array.from(v,x=>x/30000),I=bytes(d.i,Uint16Array),N=new Float32Array(P.length),at={};
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(bytes(d.u,Uint16Array),2,true));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();
 /* smooth across the seams of the scan */
 const n=g.attributes.normal,key=i=>v[i*3]+','+v[i*3+1]+','+v[i*3+2];for(let i=0;i<n.count;i++){const a=at[key(i)]||(at[key(i)]=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
 for(let i=0;i<n.count;i++){const a=at[key(i)],l=Math.hypot(...a)||1;N.set([a[0]/l,a[1]/l,a[2]/l],i*3)}g.setAttribute('normal',new T.BufferAttribute(N,3));g.computeBoundingBox();
 t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return{g,h:g.boundingBox.max.y,m:new T.MeshStandardMaterial({map:t,color:new T.Color(1.3,1.3,1.3),roughness:.55,side:T.DoubleSide})}}).catch(e=>{delete pantry[name];throw e}))}
const dish=(f,size)=>{const o=new T.Mesh(f.g,f.m);o.scale.setScalar(size);o.castShadow=o.receiveShadow=true;return o};

/* Collects many small shapes into one mesh, which keeps phones fast */
class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.k=[];this.kind=0;this.m=new T.Matrix4()}
 of(kind){this.kind=kind;return this}
 in(m,fn){const o=this.m;this.m=o.clone().multiply(m);fn(this);this.m=o;return this}
 at(x,y,z,s,ry,fn){return this.in(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),V(s,s,s)),fn)}
 add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){
  const S=Array.isArray(s)?V(...s):V(s,s,s);
  const m=this.m.clone().multiply(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),S));
  const N=new T.Matrix3().getNormalMatrix(m),q=g.index?g.toNonIndexed():g,P=q.attributes.position,M=q.attributes.normal,c=new T.Color(color),v=V(0,0,0);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(M,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);this.k.push(this.kind)}
  return this}
 bar(a,b,r,color,r2=r){const d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,V(1,1,1));
  return this.in(m,k=>k.add(cyl(r2,r,d.length(),6),color))}
 mesh(mat=lit,shadow=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('kind',new T.Float32BufferAttribute(this.k,1));
  const o=new T.Mesh(g,mat);o.castShadow=shadow;o.receiveShadow=shadow;return o}
}
const memo={},keep=(k,f)=>memo[k]||(memo[k]=f());
const cyl=(a,b,h,n=20)=>keep(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n));
const ball=(r,n=16)=>keep(`s${r},${n}`,()=>new T.SphereGeometry(r,n,Math.ceil(n*.7)));
const dome=(r,n=20)=>keep(`d${r}`,()=>new T.SphereGeometry(r,n,8,0,Math.PI*2,0,Math.PI/2));
const ring=(r,t,a=Math.PI*2)=>keep(`t${r},${t},${a}`,()=>new T.TorusGeometry(r,t,9,28,a));
const pill=(r,l)=>keep(`p${r},${l}`,()=>new T.CapsuleGeometry(r,l,5,12));
const box=(w,h,d)=>keep(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d));
/* a box with soft edges, the clay-toy look */
const soft=(w,h,d,r=.08)=>keep(`r${w},${h},${d},${r}`,()=>{
 const g=new T.BoxGeometry(1,1,1,5,5,5),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2];
 r=Math.min(r,...H);
 for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)],p=v.map((u,a)=>{const k=Math.round((u+.5)*5),I=H[a]-r;return[-H[a],-I-r*.45,-I,I,I+r*.45,H[a]][k]}),q=p.map((u,a)=>Math.max(r-H[a],Math.min(H[a]-r,u))),d=V(p[0]-q[0],p[1]-q[1],p[2]-q[2]).normalize();
  P.setXYZ(i,q[0]+d.x*r,q[1]+d.y*r,q[2]+d.z*r);N.setXYZ(i,d.x,d.y,d.z)}
 return g});
const slab=(pts,d)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2})};
const TAU=Math.PI*2,times=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n)};

/* ---------- Landmarks ---------- */
const win=(g,x,y,z,ry)=>g.add(box(.13,.2,.02),C.cream,x,y,z,0,ry);
function tower(k,g,x,z,w,h,c,ry=0){k.of(WALL).at(x,0,z,1,ry,k=>k.add(soft(w,h,w,.06),c,0,h/2).add(soft(w*.5,.16,w*.5,.04),c,0,h+.05));
 g.at(x,0,z,1,ry,g=>{for(let f=0;f<4;f++)for(let y=.6;y<h-.25;y+=.42)[-1,0,1].forEach(i=>{const a=f*Math.PI/2,o=i*w*.27,d=w/2+.005;win(g,Math.sin(a)*d+Math.cos(a)*o,y,Math.cos(a)*d-Math.sin(a)*o,a)})})}
const LAND={
 toronto(k,g){k.of(STONE).add(cyl(.2,.62,5.4,6),'#128580',0,2.7);times(3,(i,t)=>k.at(0,0,0,1,t*TAU,k=>k.add(slab([[0,0],[1.05,0],[.24,5.2],[0,5.2]],.14),C.teal,0,0,-.07)));
  k.add(cyl(.95,.5,.5,28),C.deep,0,5.5).add(cyl(.72,.95,.35,28),C.deep,0,6.22).add(cyl(.42,.5,.3),C.teal,0,6.5).add(cyl(.13,.24,1.1),C.teal,0,7.1).add(cyl(.26,.26,.22),C.sand,0,7.6).add(cyl(.03,.1,1.7,8),C.teal,0,8.4);g.add(cyl(1,1,.3,28),C.cream,0,5.9)},
 newyork(k,g){const c='#4C9A86';tower(k,g,0,0,2,2.4,c);tower(k,g,0,0,1.55,4.5,'#48AD94');tower(k,g,0,0,1.15,6,c);k.add(soft(.7,.6,.7,.08),'#48AD94',0,6.3).add(cyl(.16,.3,.7),c,0,6.9).add(cyl(.02,.09,1.6,8),C.sand,0,8)},
 paris(k,g){const c='#6B5A78',r=y=>.14+1.55*Math.exp(-y*.56),P=(s,t,y)=>V(s*r(y),y,t*r(y)),Y=[0,.7,1.5,2.4,3.4,4.6,6,7.3];
  for(let i=0;i<Y.length-1;i++)[[1,1],[1,-1],[-1,-1],[-1,1]].forEach(([s,t],j,A)=>{const[u,v]=A[(j+1)%4];k.bar(P(s,t,Y[i]),P(s,t,Y[i+1]),.17-.016*i,c,.155-.016*i);if(i){k.bar(P(s,t,Y[i]),P(u,v,Y[i+1]),.045,'#9379B0').bar(P(u,v,Y[i]),P(s,t,Y[i+1]),.045,'#9379B0')}
   if(i<7)g.add(ball(.055,6),C.cream,...P(s*1.12,t*1.12,Y[i]+.25).toArray())});
  k.add(soft(2.1,.2,2.1,.06),c,0,1.5).add(soft(1.25,.18,1.25,.05),c,0,3.1).add(soft(.55,.3,.55,.06),c,0,7.35).add(cyl(.02,.07,1,8),c,0,8);for(let f=0;f<4;f++)k.at(0,0,0,1,f*Math.PI/2,k=>k.add(ring(.78,.07,Math.PI),c,0,.55,1.05))},
 dubai(k,g){const c='#EAD9D3',d='#A4506A';const hs=[3.4,4.4,5.3];for(let l=0;l<3;l++)for(let s=0;s<4;s++){const a=l*TAU/3,R=.95-s*.24,h=[1.7,3,4.3,5.6][s]+l*.42;k.add(cyl(.3-s*.02,.32-s*.02,h,14),s%2?'#DDC5C0':c,Math.sin(a)*R,h/2,Math.cos(a)*R);for(let y=.7;y<h-.1;y+=.55)g.add(ring(.315-s*.02,.016),C.cream,Math.sin(a)*R,y,Math.cos(a)*R,Math.PI/2)}
  k.add(cyl(.26,.46,6.6,14),c,0,3.3).add(cyl(.13,.22,1.3,12),'#DDC5C0',0,7.1).add(cyl(.02,.09,1.7,8),d,0,8.5).add(cyl(1.6,1.7,.24,28),d,0,.12)}
};
const CITY={
 toronto:{walls:['#2E7F7A','#1F5F5C','#4A9A93','#C4573E'],food:['pie','muffin','strawberry','donut','lemontart','icecream']},
 newyork:{walls:['#C46A3C','#8E4A2C','#2A7465','#E0A25C'],food:['pizza','donut','cookie','icecream','pancakes','coffee']},
 paris:{walls:['#F3E4CC','#E6D0B4','#FFF1DC','#D9BFA2'],food:['croissant','lemontart','figtart','painchocolat','coffee','icecream']},
 dubai:{palms:1,walls:['#F3DDBE','#E2BE92','#C98A66','#FFEBD0'],food:['figtart','mandarin','coffee','strawberry','lemon','icecream']}
};
const STALL=[C.teal,C.coral,C.mango,C.ube,C.leaf,'#2B7FA3'],SKIN=['#F0C39A','#C98F62','#8A5A3A','#E3AE83','#5F3B26'];

function person(k,i,sell){k.of(KNIT);const s=SKIN[i%5],c=[C.coral,C.mango,C.teal,C.ube,C.leaf,'#2B7FA3',C.pink][(i*3+1)%7];
 if(!sell)k.add(pill(.09,.24),C.ink,-.11,.2).add(pill(.09,.24),C.ink,.11,.2);
 k.add(pill(.21,.4),c,0,.7,0,0,0,0,[1,1,.82]).of(PLAIN).add(cyl(.07,.08,.14,10),s,0,1.13).add(ball(.18),s,0,1.29,0,0,0,0,[.94,1.12,1]).add(ball(.045,8),s,0,1.27,.18).of(KNIT).add(dome(.195),['#2A1A12','#4A2B18','#14100E'][i%3],0,1.32,-.025,-.3,0,0,[1,1.05,1]);
 k.of(PLAIN).add(ball(.02,6),C.ink,-.062,1.33,.168).add(ball(.02,6),C.ink,.062,1.33,.168).of(KNIT);
 k.add(pill(.07,.26),c,-.28,.72,.05,-.3,0,-.25).add(pill(.07,.26),c,.28,.72,.05,-.3,0,.25);
 if(sell)k.of(CLOTH).add(cyl(.18,.16,.16),C.snow,0,1.5).add(ball(.19),C.snow,0,1.61,0,0,0,0,[1.1,.6,1.1]).add(soft(.3,.46,.03,.02),'#F4EFE4',0,.72,.175);
 else if(i%3===0)k.add(soft(.3,.3,.16,.05),C.crust,.42,.42,.05);
 else if(i%3===1)k.add(cyl(.32,.32,.03),'#D9BB82',0,1.42).add(dome(.2),'#D9BB82',0,1.43);
 else k.add(ring(.13,.06),C.mango,0,1.1,0,Math.PI/2)}

function stall(i,id,snow,food){const k=new Kit(),c=STALL[i],W=2.6;
 k.of(POST);const pl=9,pw=W/pl;times(pl,j=>k.add(soft(pw-.012,.93,.06,.015),c,-W/2+pw*(j+.5),.49,.7));k.of(WOOD).add(box(W-.06,.86,.86),C.brown,0,.46,.24).add(soft(W+.03,.09,.05,.02),C.wood,0,.1,.745);
 [-.36,-.02,.32,.66].forEach((z,j)=>k.add(soft(W+.22,.09,.325,.02),['#C08A55','#B47C48','#C99562','#B98350'][j],0,1.02,z-.01));
 k.of(POST);[[-1,-.55],[1,-.55],[-1,.66],[1,.66]].forEach(([s,z])=>k.add(soft(.11,2.55,.11,.015),'#8E5F38',s*(W/2-.06),1.27,z));
 const bk=8;k.of(POST);times(bk,j=>k.add(soft(W/bk-.012,1.5,.05,.012),j%2?'#D9B98C':'#CFAC7D',-W/2+W/bk*(j+.5),1.75,-.55));k.of(WOOD).add(soft(W-.2,.05,.24,.012),C.wood,0,1.86,-.42);
 /* canvas roof: a gentle sag between the poles and a soft scalloped edge */
 const n=8,w=(W+.3)/n;k.of(CLOTH);times(n,j=>{const x=-(W+.3)/2+w*(j+.5),col=j%2?'#F3E9D6':c;
  const g=new T.PlaneGeometry(w+.002,1,3,10),P=g.attributes.position;for(let q=0;q<P.count;q++){const v=.5-P.getY(q),X=x+P.getX(q);P.setXYZ(q,X,3.06-v*.64-Math.sin(v*Math.PI)*.07-.03*Math.cos(X*4.4)*v,-.68+v*1.78)}g.computeVertexNormals();k.add(g,col).add(flip(g),col);
  const e=new T.PlaneGeometry(w+.002,1,10,4),Q=e.attributes.position;for(let q=0;q<Q.count;q++){const v=.5-Q.getY(q),u=Q.getX(q)/w+.5,X=x+Q.getX(q);Q.setXYZ(q,X,2.42-.03*Math.cos(X*4.4)-v*(.13+.13*Math.sqrt(Math.max(0,Math.sin(u*Math.PI)))),1.1+Math.sin(X*9)*.018*v)}e.computeVertexNormals();k.add(e,col).add(flip(e),col)});
 if(snow){k.of(SNOW);times(26,j=>{const u=(j*.618)%1,v=(j*.37)%.62,X=(u-.5)*(W+.1);k.add(ball(.2+.1*((j*7)%5)/5,12),C.snow,X,3.03-v*.64-Math.sin(v*3.14)*.07,-.62+v*1.78,.35,0,0,[1.35,.34,1.05])})}
 k.of(PLAIN).at(0,.4,-.2,1,0,k=>person(k,i,1));
 k.of(POST).add(soft(.1,.75,.1,.012),'#8E5F38',0,3.3,-.1).of(WOOD).add(cyl(.6,.56,.08,36),'#C08A55',0,3.6,-.1).add(cyl(.33,.33,.03,30),'#D9B98C',-.78,1.08,.36).add(soft(.78,.03,.46,.01),'#D9B98C',.78,1.08,.36);
 const o=k.mesh(),sign=dish(food[0],1.38);sign.position.set(0,3.64,-.1);sign.rotation.order='YXZ';if(food[0].h<.32){sign.rotation.x=.8;sign.position.y=4.05}o.add(sign);/* flat food leans forward, so you can see its top */
 /* on the counter: one large on a board, three small in a row */
 const a=dish(food[1],.6);a.position.set(-.78,1.095,.36);a.rotation.y=.4;o.add(a);times(3,j=>{const b=dish(food[2],.33);b.position.set(.54+j*.24,1.095,.3+(j%2)*.14);b.rotation.y=j*2;o.add(b)});
 o.traverse(m=>{m.userData.i=i});o.userData.sign=sign;return o}
function flip(g){const f=g.toNonIndexed(),P=f.attributes.position,N=f.attributes.normal;for(let i=0;i<P.count;i+=3){const a=[P.getX(i),P.getY(i),P.getZ(i)];P.setXYZ(i,P.getX(i+1),P.getY(i+1),P.getZ(i+1));P.setXYZ(i+1,...a)}for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));return f}
/* a fir: rings of drooping branches */
function fir(k){k.of(POST).add(cyl(.1,.14,.5,8),C.brown,0,.25).of(FIR);times(9,j=>{const t=j/8,R=.95*(1-t)+.13,y=.42+t*2,n=22,g=new T.ConeGeometry(R,.62-.2*t,n,3,true),P=g.attributes.position;
 for(let q=0;q<P.count;q++){const x=P.getX(q),z=P.getZ(q),r=Math.hypot(x,z)/R,b=Math.round((Math.atan2(z,x)/TAU+1)*n)%n,s=1-(b%2?.32:.02+.1*((b*7+j*3)%5)/5)*r;P.setXYZ(q,x*s,P.getY(q)-(b%2?-.05:.07)*r,z*s)}g.computeVertexNormals();k.add(g,['#1F5A3A','#2A6B45','#24613F'][j%3],0,y+.2,0,0,j*1.3,0)})}

/* look: {snow, fest, season} */
async function city(id,look){const G=new T.Group(),D=CITY[id],k=new Kit(),g=new Kit();G.stalls=[];
 const food=await Promise.all(D.food.map(scan));
 LAND[id](k,g);
 times(6,(i,t)=>{const a=(t+1/12)*TAU;tower(k,g,Math.sin(a)*2.55,Math.cos(a)*2.55,.95,[2.7,3.6,2.3,3.9,2.9,3.3][i],D.walls[i%4],a)});
 /* trees between the stalls */
 times(6,(i,t)=>{const a=(t+1/12)*TAU,x=Math.sin(a)*4.15,z=Math.cos(a)*4.15;k.at(x,0,z,1,a,k=>{k.of(FIR);
  if(!D.palms&&(look.snow||look.fest)){fir(k)}
  else if(!D.palms){const[a,b]={spring:['#F29CB4','#FBD3DE'],fall:['#C2542C','#E9862E']}[look.season]||['#4E8F5B','#6BB077'];k.of(POST).add(cyl(.11,.15,1.1,8),C.brown,0,.55).of(FIR);[[0,1.55,0,.62],[.38,1.35,.1,.42],[-.36,1.4,-.1,.44],[.05,2.05,.05,.42]].forEach(([x,y,z,r],j)=>k.add(ball(r,14),j%2?b:a,x,y,z))}
  else{k.of(POST);times(6,j=>k.add(cyl(.13,.17,.45,8),j%2?'#A9743F':'#8F5E30',Math.sin(j*.35)*.12,.22+j*.42));k.of(FIR);times(8,(j,u)=>k.at(.1,2.65,0,1,u*TAU,k=>k.add(ball(.6,10),j%2?'#4E8F5B':'#5FA56C',0,-.08,.6,.45,0,0,[.3,.08,1])));times(4,(j,u)=>k.add(ball(.1,8),'#8E4422',.1+Math.cos(u*TAU)*.18,2.45,Math.sin(u*TAU)*.18))}});
  g.at(x,0,z,1,a,g=>{if(look.fest&&!D.palms){times(16,j=>{const y=.62+j*.115,r=.93-j*.052;g.add(ball(.055,6),[C.coral,C.mango,C.sand][j%3],Math.cos(j*2.4)*r,y,Math.sin(j*2.4)*r)});g.add(ball(.14,8),'#FFD34D',0,2.6)}})});
 /* lamp posts and strings of lights */
 const Rp=6.05,H=3.5,pt=i=>{const a=(i+.5)/6*TAU;return V(Math.sin(a)*Rp,H,Math.cos(a)*Rp)};
 k.of(PLAIN);times(6,i=>{const a=pt(i),b=pt(i+1);k.add(cyl(.05,.08,H,8),C.deep,a.x,H/2,a.z).add(cyl(.2,.24,.14),C.deep,a.x,.07,a.z);g.add(ball(.17,12),'#FFE3A8',a.x,H+.1,a.z);
  let q=a;for(let j=1;j<=9;j++){const u=j/9,p=a.clone().lerp(b,u);p.y=H-.95*4*u*(1-u)*.5;const o=1+.07*4*u*(1-u);p.x*=o;p.z*=o;k.bar(q,p,.014,C.ink);if(j<9)g.add(ball(.085,8),[C.coral,'#FFD34D',C.sand,'#4FC3B0'][j%4],p.x,p.y-.1,p.z);q=p}});
 G.add(k.mesh(),g.mesh(glow,false));
 times(6,(i,t)=>{const s=stall(i,id,look.snow,[food[i],food[(i+1)%6],food[(i+2)%6]]),a=t*TAU;s.position.set(Math.sin(a)*4.75,0,Math.cos(a)*4.75);s.rotation.y=a;G.add(s);G.stalls.push(s)});
 return G}

const cobble=(()=>{const g=new T.BoxGeometry(.4,.09,.32,2,1,2),P=g.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)>0&&(Math.abs(P.getX(i))>.1||Math.abs(P.getZ(i))>.1))P.setY(i,.022);g.computeVertexNormals();return g})();
function island(){const k=new Kit().of(STONE);
 k.add(cyl(7.5,7.35,.35,72),'#F0D9AE',0,-.175).add(cyl(7.36,6.5,.8,72),'#D9A868',0,-.74).of(WATER).add(cyl(9.2,8.6,.5,72),'#1F7F7A',0,-1.1).add(cyl(8.6,7.6,.7,72),'#14625F',0,-1.7).of(PLAIN);
 k.add(new T.TorusGeometry(7.62,.045,6,110),'#DDF3EE',0,-.86,0,Math.PI/2);
 /* cobbles, ring by ring */
 k.of(STONE);for(let r=3.9,q=0;r<7.3;r+=.36,q++){const n=Math.round(TAU*r/.44);times(n,(i,t)=>{const a=(t+q*.37/n)*TAU,h=(i*37+q*17)%7;k.add(cobble,['#D9C4A0','#CDB58E','#E3D1B0','#C4AD8A','#D6C2A4','#BFA98B','#DDCAA8'][h],Math.sin(a)*r,.0+h*.003,Math.cos(a)*r,0,a+(h-3)*.02,0)})}
 k.add(cyl(3.8,3.8,.03,48),'#C9B48F',0,.01);
 return k.mesh()}
return{T,V,CITY,city,island,person,Kit,glow,shared,TAU}
})();
