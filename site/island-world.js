/* The 3D market island: every shape is built in code, so there are no model files to download or license.
 * To give a city its own island: add a line to CITY and a landmark to LAND (ground at y=0, up to about 9 tall, 1.2 wide at the base).
 * Loaded by site/island.js only when it is needed. */
window.ISLAS_WORLD=(()=>{
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
const C={sand:'#FBF6EE',ink:'#1F2A27',teal:'#0F6E6A',deep:'#0A4F4C',mango:'#F2A31B',coral:'#D9573B',ube:'#7A4E9E',leaf:'#5F9145',crust:'#D98E3B',brown:'#8A4B22',wood:'#B9783F',cream:'#FFF1D2',pink:'#F29CA8',red:'#C8362B',snow:'#FFFFFF'};
const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
const glow=new T.MeshBasicMaterial({vertexColors:true});

/* Collects many small shapes into one mesh, which keeps phones fast */
class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.m=new T.Matrix4()}
 in(m,fn){const o=this.m;this.m=o.clone().multiply(m);fn(this);this.m=o;return this}
 at(x,y,z,s,ry,fn){return this.in(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),V(s,s,s)),fn)}
 add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){
  const S=Array.isArray(s)?V(...s):V(s,s,s);
  const m=this.m.clone().multiply(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),S));
  const N=new T.Matrix3().getNormalMatrix(m),q=g.index?g.toNonIndexed():g,P=q.attributes.position,M=q.attributes.normal,c=new T.Color(color),v=V(0,0,0);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(M,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b)}
  return this}
 bar(a,b,r,color,r2=r){const d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,V(1,1,1));
  return this.in(m,k=>k.add(cyl(r2,r,d.length(),6),color))}
 mesh(mat=lit,shadow=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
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

/* ---------- Food, each about 1 unit across, standing on y = 0 ---------- */
const FOOD={
 tart(k){k.add(cyl(.55,.4,.34),C.crust,0,.17);times(16,(i,t)=>k.add(ball(.09,8),'#E7A552',Math.cos(t*TAU)*.53,.34,Math.sin(t*TAU)*.53));k.add(cyl(.47,.47,.06),'#A9541A',0,.34).add(dome(.42),'#C46A1F',0,.35,0,0,0,0,[1,.22,1])},
 pizza(k){k.in(new T.Matrix4().makeRotationX(-.18),k=>{k.add(slab([[0,0],[.52,1],[-.52,1]],.1),'#F7C04A',0,.02,-.05).add(pill(.1,1),C.crust,0,1.05,0,0,0,Math.PI/2);[[0,.42],[-.2,.78],[.22,.75]].forEach(([x,y])=>k.add(cyl(.12,.12,.06),C.red,x,y,.1,Math.PI/2));[[.05,.62],[-.05,.9]].forEach(([x,y])=>k.add(ball(.05,8),C.leaf,x,y,.1))})},
 croissant(k){times(9,i=>{const a=(i/8-.5)*2.7,r=[.1,.16,.22,.27,.3,.27,.22,.16,.1][i];k.add(ball(r,14),i%2?'#E2A04C':'#C97B2C',Math.sin(a)*.5,.3,.42-Math.cos(a)*.5,0,-a,0,[.62,1,1])})},
 noodles(k){k.add(cyl(.58,.3,.42),C.coral,0,.24).add(cyl(.3,.3,.06),C.coral,0,.03).add(cyl(.52,.52,.04),'#F6D9A0',0,.44);[.4,.28,.16].forEach((r,i)=>k.add(ring(r,.055),'#FFE08A',0,.47+i*.03,0,Math.PI/2));k.add(ball(.16),C.snow,.24,.5,.16,0,0,0,[1,.5,1]).add(ball(.08),C.mango,.24,.57,.16);k.add(ball(.09,8),C.leaf,-.25,.52,.2).add(ball(.07,8),C.leaf,-.12,.53,.32);k.bar(V(-.1,.45,-.2),V(.7,1.05,-.3),.03,C.brown).bar(V(-.02,.45,-.12),V(.75,.98,-.16),.03,C.brown)},
 ice(k){k.add(cyl(.27,.04,.72),'#D9964A',0,.36).add(ring(.26,.05),'#C27F35',0,.7,0,Math.PI/2).add(ball(.3),C.pink,0,.86).add(ball(.25),C.cream,0,1.2).add(ball(.08),C.red,0,1.48)},
 donut(k){k.in(new T.Matrix4().makeTranslation(0,.52,0),k=>{k.add(ring(.34,.19),'#D9964A').add(ring(.34,.175),C.pink,0,0,.05);times(16,(i,t)=>{const a=t*TAU;k.add(pill(.018,.07),[C.teal,C.mango,C.snow,C.ube][i%4],Math.cos(a)*(.27+.13*(i%2)),Math.sin(a)*(.27+.13*(i%2)),.215,0,0,i*1.7)})})},
 hotdog(k){k.add(pill(.17,.7),'#E2A04C',0,.2,.14,0,0,Math.PI/2).add(pill(.17,.7),'#E2A04C',0,.2,-.14,0,0,Math.PI/2).add(pill(.13,.88),'#B5422A',0,.33,0,0,0,Math.PI/2);times(9,i=>k.add(ball(.05,8),'#FFC928',-.4+i*.1,.47,i%2?.05:-.05))},
 boba(k){k.add(cyl(.36,.26,.8),'#E9C79B',0,.42).add(cyl(.38,.38,.06),C.snow,0,.84);times(10,(i,t)=>k.add(ball(.06,8),'#3A2016',Math.cos(t*TAU)*.27,.12+.08*(i%2),Math.sin(t*TAU)*.27));k.bar(V(0,.6,0),V(.14,1.25,0),.05,C.coral)},
 bao(k){k.add(cyl(.56,.56,.26),'#D9A45B',0,.14).add(ring(.56,.035),C.brown,0,.05,0,Math.PI/2).add(ring(.56,.035),C.brown,0,.26,0,Math.PI/2);times(3,(i,t)=>{const x=Math.cos(t*TAU)*.24,z=Math.sin(t*TAU)*.24;k.add(ball(.24),C.snow,x,.36,z,0,0,0,[1,.85,1]).add(ball(.05,8),'#EFDCC8',x,.57,z)})},
 macaron(k){[[0,.0,C.pink],[0,.36,'#A9D9B4'],[0,.72,'#C9B0E6']].forEach(([x,y,c])=>k.add(cyl(.38,.4,.12),c,x,y+.07,0).add(cyl(.34,.34,.08),C.cream,x,y+.16,0).add(dome(.4),c,x,y+.19,0,0,0,0,[1,.36,1]))},
 cheese(k){k.add(slab([[0,0],[1,0],[0,.62]],.5),'#FFCF4A',-.5,.03,-.25);[[.25,.18,.09],[.5,.14,.07],[.16,.42,.06]].forEach(([x,y,r])=>k.add(cyl(r,r,.02),'#E0A21E',x-.5,y+.03,.285,Math.PI/2))},
 dates(k){k.add(cyl(.56,.4,.1),C.teal,0,.06);const f=(n,r,y)=>times(n,(i,t)=>k.add(pill(.11,.18),i%2?'#6B2F17':'#8E4422',Math.cos(t*TAU)*r,y,Math.sin(t*TAU)*r,Math.PI/2,0,t*TAU+1));f(8,.36,.2);f(5,.2,.37);f(1,0,.53);k.add(slab([[0,0],[.12,.2],[0,.46],[-.12,.2]],.01),C.leaf,0,.6,0,0,0,-.4)},
 kebab(k){k.add(cyl(.05,.05,1.4,8),C.brown,0,.75);[C.leaf,'#B5622E',C.red,'#B5622E','#FFC928','#B5622E'].forEach((c,i)=>k.add(soft(.38,.17,.38,.07),c,0,.28+i*.18,0,0,i*.5))},
 coffee(k){k.add(ball(.36),C.mango,0,.42).add(cyl(.24,.32,.12),'#C97F05',0,.08).add(cyl(.14,.2,.36),C.mango,0,.82).add(cyl(.02,.2,.26),'#C97F05',0,1.1).add(ball(.06,8),C.mango,0,1.26);k.bar(V(.28,.42,0),V(.72,.86,0),.1,C.mango,.03).add(ring(.24,.045,Math.PI),'#C97F05',-.3,.6,0,0,0,Math.PI/2)}
};

/* ---------- Landmarks ---------- */
const win=(g,x,y,z,ry)=>g.add(box(.13,.2,.02),C.cream,x,y,z,0,ry);
function tower(k,g,x,z,w,h,c,ry=0){k.at(x,0,z,1,ry,k=>k.add(soft(w,h,w,.06),c,0,h/2).add(soft(w*.5,.16,w*.5,.04),c,0,h+.05));
 g.at(x,0,z,1,ry,g=>{for(let f=0;f<4;f++)for(let y=.6;y<h-.25;y+=.42)[-1,0,1].forEach(i=>{const a=f*Math.PI/2,o=i*w*.27,d=w/2+.005;win(g,Math.sin(a)*d+Math.cos(a)*o,y,Math.cos(a)*d-Math.sin(a)*o,a)})})}
const LAND={
 toronto(k,g){k.add(cyl(.2,.62,5.4,6),'#128580',0,2.7);times(3,(i,t)=>k.at(0,0,0,1,t*TAU,k=>k.add(slab([[0,0],[1.05,0],[.24,5.2],[0,5.2]],.14),C.teal,0,0,-.07)));
  k.add(cyl(.95,.5,.5,28),C.deep,0,5.5).add(cyl(.72,.95,.35,28),C.deep,0,6.22).add(cyl(.42,.5,.3),C.teal,0,6.5).add(cyl(.13,.24,1.1),C.teal,0,7.1).add(cyl(.26,.26,.22),C.sand,0,7.6).add(cyl(.03,.1,1.7,8),C.teal,0,8.4);g.add(cyl(1,1,.3,28),C.cream,0,5.9)},
 newyork(k,g){const c='#3E9C85';tower(k,g,0,0,2,2.4,c);tower(k,g,0,0,1.55,4.5,'#48AD94');tower(k,g,0,0,1.15,6,c);k.add(soft(.7,.6,.7,.08),'#48AD94',0,6.3).add(cyl(.16,.3,.7),c,0,6.9).add(cyl(.02,.09,1.6,8),C.sand,0,8)},
 paris(k,g){const c='#7A5F98',r=y=>.14+1.55*Math.exp(-y*.56),P=(s,t,y)=>V(s*r(y),y,t*r(y)),Y=[0,.7,1.5,2.4,3.4,4.6,6,7.3];
  for(let i=0;i<Y.length-1;i++)[[1,1],[1,-1],[-1,-1],[-1,1]].forEach(([s,t],j,A)=>{const[u,v]=A[(j+1)%4];k.bar(P(s,t,Y[i]),P(s,t,Y[i+1]),.17-.016*i,c,.155-.016*i);if(i){k.bar(P(s,t,Y[i]),P(u,v,Y[i+1]),.045,'#9379B0').bar(P(u,v,Y[i]),P(s,t,Y[i+1]),.045,'#9379B0')}
   if(i<7)g.add(ball(.055,6),C.cream,...P(s*1.12,t*1.12,Y[i]+.25).toArray())});
  k.add(soft(2.1,.2,2.1,.06),c,0,1.5).add(soft(1.25,.18,1.25,.05),c,0,3.1).add(soft(.55,.3,.55,.06),c,0,7.35).add(cyl(.02,.07,1,8),c,0,8);for(let f=0;f<4;f++)k.at(0,0,0,1,f*Math.PI/2,k=>k.add(ring(.78,.07,Math.PI),c,0,.55,1.05))},
 dubai(k,g){const c='#EAD9D3',d='#A4506A';const hs=[3.4,4.4,5.3];for(let l=0;l<3;l++)for(let s=0;s<4;s++){const a=l*TAU/3,R=.95-s*.24,h=[1.7,3,4.3,5.6][s]+l*.42;k.add(cyl(.3-s*.02,.32-s*.02,h,14),s%2?'#DDC5C0':c,Math.sin(a)*R,h/2,Math.cos(a)*R);for(let y=.7;y<h-.1;y+=.55)g.add(ring(.315-s*.02,.016),C.cream,Math.sin(a)*R,y,Math.cos(a)*R,Math.PI/2)}
  k.add(cyl(.26,.46,6.6,14),c,0,3.3).add(cyl(.13,.22,1.3,12),'#DDC5C0',0,7.1).add(cyl(.02,.09,1.7,8),d,0,8.5).add(cyl(1.6,1.7,.24,28),d,0,.12)}
};
const CITY={
 toronto:{walls:['#0F6E6A','#0A4F4C','#1D8A84','#D9573B'],food:['tart','noodles','donut','bao','hotdog','ice']},
 newyork:{walls:['#C46A3C','#8E4A2C','#2A7465','#E0A25C'],food:['pizza','hotdog','donut','boba','bao','coffee']},
 paris:{walls:['#F3E4CC','#E6D0B4','#FFF1DC','#D9BFA2'],food:['croissant','macaron','cheese','tart','ice','coffee']},
 dubai:{palms:1,walls:['#F3DDBE','#E2BE92','#C98A66','#FFEBD0'],food:['dates','kebab','coffee','ice','noodles','boba']}
};
const STALL=[C.teal,C.coral,C.mango,C.ube,C.leaf,'#2B7FA3'],SKIN=['#F0C39A','#C98F62','#8A5A3A','#E3AE83','#5F3B26'];

function person(k,i,sell){const s=SKIN[i%5],c=[C.coral,C.mango,C.teal,C.ube,C.leaf,'#2B7FA3',C.pink][(i*3+1)%7];
 if(!sell)k.add(pill(.09,.24),C.ink,-.11,.2).add(pill(.09,.24),C.ink,.11,.2);
 k.add(pill(.23,.34),c,0,.68).add(ball(.23),s,0,1.24).add(dome(.245),['#2A1A12','#4A2B18','#14100E'][i%3],0,1.27,-.02,-.25);
 k.add(ball(.028,6),C.ink,-.08,1.25,.215).add(ball(.028,6),C.ink,.08,1.25,.215);
 k.add(pill(.07,.26),c,-.28,.72,.05,-.3,0,-.25).add(pill(.07,.26),c,.28,.72,.05,-.3,0,.25);
 if(sell)k.add(cyl(.2,.17,.16),C.snow,0,1.5).add(ball(.2),C.snow,0,1.62,0,0,0,0,[1.1,.6,1.1]);
 else if(i%3===0)k.add(soft(.3,.3,.16,.05),C.crust,.42,.42,.05);
 else if(i%3===1)k.add(cyl(.33,.33,.03),'#E9C98B',0,1.4).add(dome(.21),'#E9C98B',0,1.41);
 else k.add(ring(.18,.07),C.mango,0,1.03,0,Math.PI/2)}

function stall(i,id,snow){const k=new Kit(),c=STALL[i],F=CITY[id].food,W=2.6;
 k.add(soft(W,.95,.95,.08),c,0,.5,.25);times(6,j=>k.add(soft(.06,.8,.03,.01),C.sand,-W/2+.32+j*.39,.48,.735));
 k.add(soft(W+.2,.12,1.15,.05),C.wood,0,1.02,.25);
 [[-1,-.55],[1,-.55],[-1,.62],[1,.62]].forEach(([s,z])=>k.add(cyl(.055,.055,2.5,8),C.brown,s*(W/2-.08),1.25,z));
 k.add(soft(W-.1,1.5,.06,.02),C.cream,0,1.75,-.55);
 const n=8,w=(W+.3)/n,th=Math.atan2(.62,1.7);
 times(n,j=>{const x=-(W+.3)/2+w*(j+.5),col=j%2?C.sand:c;k.add(box(w,.07,1.84),col,x,2.74,.2,th).add(cyl(w/2,w/2,.07,18),col,x,2.4,1.08,Math.PI/2);if(snow)k.add(ball(w*.62,12),C.snow,x,3.03,-.52,0,0,0,[1,.62+.14*(j%3),1])});
 k.at(0,.4,-.2,1,0,k=>person(k,i,1));
 [1,2].forEach((o,j)=>k.at(-.8+j*1.6,1.08,.34,.62,.3,k=>FOOD[F[(i+o)%6]](k)));
 k.add(cyl(.05,.05,.7,8),C.brown,0,3.2,-.1).add(cyl(.55,.5,.1),C.wood,0,3.5,-.1);
 const o=k.mesh(),s=new Kit();FOOD[F[i]](s);const sign=s.mesh();sign.scale.setScalar(1.25);sign.position.set(0,3.56,-.1);o.add(sign);o.userData={i,sign};sign.userData={i};return o}

/* look: {snow, fest, season} */
function city(id,look){const G=new T.Group(),D=CITY[id],k=new Kit(),g=new Kit();G.stalls=[];
 LAND[id](k,g);
 times(6,(i,t)=>{const a=(t+1/12)*TAU;tower(k,g,Math.sin(a)*2.55,Math.cos(a)*2.55,.95,[2.7,3.6,2.3,3.9,2.9,3.3][i],D.walls[i%4],a)});
 /* trees between the stalls */
 times(6,(i,t)=>{const a=(t+1/12)*TAU,x=Math.sin(a)*4.15,z=Math.cos(a)*4.15;k.at(x,0,z,1,a,k=>{
  if(!D.palms&&(look.snow||look.fest)){k.add(cyl(.14,.16,.5,8),C.brown,0,.25);[[.8,1.1,.85],[.62,.95,1.5],[.42,.8,2.1]].forEach(([r,h,y],j)=>{k.add(cyl(.02,r,h,14),['#2F7F55','#37925F','#43A56D'][j],0,y);if(look.snow)k.add(ring(r*.93,.06),C.snow,0,y-h/2+.04,0,Math.PI/2)});}
  else if(!D.palms){const[a,b]={spring:['#F29CB4','#FBD3DE'],fall:['#C2542C','#E9862E']}[look.season]||['#4E8F5B','#6BB077'];k.add(cyl(.11,.15,1.1,8),C.brown,0,.55);[[0,1.55,0,.62],[.38,1.35,.1,.42],[-.36,1.4,-.1,.44],[.05,2.05,.05,.42]].forEach(([x,y,z,r],j)=>k.add(ball(r,14),j%2?b:a,x,y,z))}
  else{times(6,j=>k.add(cyl(.13,.17,.45,8),j%2?'#A9743F':'#8F5E30',Math.sin(j*.35)*.12,.22+j*.42));times(8,(j,u)=>k.at(.1,2.65,0,1,u*TAU,k=>k.add(ball(.6,10),j%2?'#4E8F5B':'#5FA56C',0,-.08,.6,.45,0,0,[.3,.08,1])));times(4,(j,u)=>k.add(ball(.1,8),'#8E4422',.1+Math.cos(u*TAU)*.18,2.45,Math.sin(u*TAU)*.18))}});
  g.at(x,0,z,1,a,g=>{if(look.fest&&!D.palms){times(14,j=>{const y=.6+j*.12,r=.86-j*.052;g.add(ball(.055,6),[C.coral,C.mango,C.sand][j%3],Math.cos(j*2.4)*r,y,Math.sin(j*2.4)*r)});g.add(ball(.14,8),'#FFD34D',0,2.6)}})});
 /* lamp posts and strings of lights */
 const Rp=6.05,H=3.5,pt=i=>{const a=(i+.5)/6*TAU;return V(Math.sin(a)*Rp,H,Math.cos(a)*Rp)};
 times(6,i=>{const a=pt(i),b=pt(i+1);k.add(cyl(.05,.08,H,8),C.deep,a.x,H/2,a.z).add(cyl(.2,.24,.14),C.deep,a.x,.07,a.z);g.add(ball(.17,12),'#FFE3A8',a.x,H+.1,a.z);
  let q=a;for(let j=1;j<=9;j++){const u=j/9,p=a.clone().lerp(b,u);p.y=H-.95*4*u*(1-u)*.5;const o=1+.07*4*u*(1-u);p.x*=o;p.z*=o;k.bar(q,p,.014,C.ink);if(j<9)g.add(ball(.085,8),[C.coral,'#FFD34D',C.sand,'#4FC3B0'][j%4],p.x,p.y-.1,p.z);q=p}});
 G.add(k.mesh(),g.mesh(glow,false));
 times(6,(i,t)=>{const s=stall(i,id,look.snow),a=t*TAU;s.position.set(Math.sin(a)*4.75,0,Math.cos(a)*4.75);s.rotation.y=a;G.add(s);G.stalls.push(s)});
 return G}

function island(){const k=new Kit();
 k.add(cyl(7.5,7.35,.35,72),'#F0D9AE',0,-.175).add(cyl(7.36,6.5,.8,72),'#D9A868',0,-.74).add(cyl(9.2,8.6,.5,72),'#2FA39A',0,-1.1).add(cyl(8.6,7.6,.7,72),'#1D8A84',0,-1.7);
 times(3,i=>k.add(ring(8.05+i*.4,.035),'#BFEAE3',0,-.85,0,Math.PI/2));
 times(44,(i,t)=>k.add(soft(.52,.06,.36,.02),i%2?'#E3C48F':'#F9E8C6',Math.sin(t*TAU)*7.12,.01,Math.cos(t*TAU)*7.12,0,t*TAU));
 times(26,(i,t)=>k.add(soft(.8,.05,.5,.02),i%2?'#E8CC9A':'#F7E4BF',Math.sin(t*TAU)*5.6,.005,Math.cos(t*TAU)*5.6,0,t*TAU));
 k.add(cyl(4,4,.03,48),'#E8CC9A',0,.01);
 return k.mesh()}
return{T,V,CITY,city,island,person,Kit,glow,TAU}
})();
