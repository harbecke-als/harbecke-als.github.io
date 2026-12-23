// Baut die 3D-Anlage. Liefert SZ mit Kamera-Steuerung; SZ=null, wenn kein WebGL da ist.
let SZ=null;
try{SZ=(()=>{
const T=THREE,cv=document.getElementById('gl'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.08,900);
S.fog=new T.Fog('#f2b795',70,330);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
// Himmel
const skyTex=canvasTex(1024,512,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);[[0,'#2f6f80'],[.25,'#5f9ea5'],[.4,'#eec39f'],[.49,'#ffb98a'],[.5,'#f0a27c'],[1,'#3c5b57']].forEach(a=>l.addColorStop(...a));g.fillStyle=l;g.fillRect(0,0,w,h);
const x=w*.75,y=h*.455,r=g.createRadialGradient(x,y,0,x,y,150);r.addColorStop(0,'#fffbe8');r.addColorStop(.09,'#fff3cf');r.addColorStop(.13,'#ffdca8aa');r.addColorStop(1,'#ffc08a00');g.fillStyle=r;g.fillRect(0,0,w,h);
g.lineCap='round';for(let i=0;i<34;i++){const a=rnd()*w,b=h*(.27+rnd()*.16);g.strokeStyle=`rgba(255,${200+rnd()*40|0},${180+rnd()*40|0},${.12+rnd()*.2})`;g.lineWidth=2+rnd()*6;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a+30,b-5,a+70,b+4,a+90+rnd()*90,b-2);g.stroke()}});
const sky=new T.Mesh(new T.SphereGeometry(400,48,24),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,toneMapped:false}));
// Sonne nach -z drehen
sky.rotation.y=0;S.add(sky);
{const e=new T.Scene();e.add(sky.clone());const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.01,1,1000).texture}
S.add(new T.HemisphereLight('#ffe9d6','#4b5a44',.45));
const sun=new T.DirectionalLight('#ffd2a0',2.3);sun.position.set(-34,34,-46);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:5,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun);
const lamp=new T.PointLight('#ffb070',0,14,1.6);S.add(lamp);
// Material
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,envMapIntensity:.55,...o});
const plank=canvasTex(256,256,(g,w)=>{for(let i=0;i<8;i++){const v=200+rnd()*50|0;g.fillStyle=`rgb(${v},${v-6},${v-14})`;g.fillRect(0,i*32,w,31);g.fillStyle='#0003';g.fillRect(0,i*32+30,w,2);for(let k=0;k<9;k++){g.fillStyle='#0000000b';g.fillRect(rnd()*w,i*32+rnd()*28,60+rnd()*120,1)}}});plank.wrapS=plank.wrapT=T.RepeatWrapping;plank.repeat.set(1,1);
const mWood=M('#cfa988',{map:plank}),mDark=M('#7d6858',{map:plank}),mStone=M('#cbbda8'),mMarble=M('#f6efe6',{roughness:.35}),mGrass=M('#6f8a4c'),mRoof=M('#3d4b48'),mGlow=new T.MeshStandardMaterial({color:'#ff9a4d',emissive:'#ff6a2a',emissiveIntensity:1.6}),mGlass=new T.MeshStandardMaterial({color:'#dff1ee',transparent:true,opacity:.13,roughness:.05,depthWrite:false}),mClay=M('#c0764a'),mLeaf=M('#7d9a45');
const nrm=canvasTex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),H=(x,y)=>{const a=x/w*2*PI,b=y/h*2*PI;return Math.sin(a*3+Math.sin(b*2)*1.4)+Math.sin(b*7+Math.sin(a*2)*1.7)*.7+Math.sin(a*8+b*5)*.35};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;d.data[i]=128+(H(x-1,y)-H(x+1,y))*150;d.data[i+1]=128+(H(x,y-1)-H(x,y+1))*150;d.data[i+2]=255;d.data[i+3]=255}g.putImageData(d,0,0)});
nrm.encoding=T.LinearEncoding;nrm.wrapS=nrm.wrapT=T.RepeatWrapping;const nLake=nrm.clone();nLake.needsUpdate=true;nLake.repeat.set(70,70);
const mLake=new T.MeshStandardMaterial({color:'#1f6a72',roughness:.12,metalness:.35,normalMap:nLake,normalScale:new T.Vector2(.22,.22),envMapIntensity:1.1});
const mPool=new T.MeshStandardMaterial({color:'#4fc0c2',roughness:.08,metalness:.1,normalMap:nrm,normalScale:new T.Vector2(.18,.18),transparent:true,opacity:.88,envMapIntensity:.9});
const add=(p,g,m,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh&&!m.transparent;o.receiveShadow=true;p.add(o);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,a,b,h,m,x,y,z,n=24)=>add(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const grp=(x,z,ry=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);return g};
const crystal=(p,c,x,y,z,s=1,n=6)=>{const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.12,roughness:.2,flatShading:true});for(let i=0;i<n;i++){const h=s*(.5+rnd()*.8),o=add(p,new T.CylinderGeometry(0,s*.17,h,6),m,x+(rnd()-.5)*s*.7,y+h/2,z+(rnd()-.5)*s*.7);o.rotation.set((rnd()-.5)*.7,rnd()*3,(rnd()-.5)*.7)}};
// Gelände
const shore=[[-38,4],[-33,-7],[-20,-10],[-6,-11],[6,-10.5],[18,-11],[30,-8],[38,2],[42,18],[34,33],[10,38],[-16,37],[-36,28]];
const curve=new T.CatmullRomCurve3(shore.map(a=>new T.Vector3(a[0],0,a[1])),true),pts=curve.getPoints(120);
const land=(m,k,top,dep)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p.x*k,-(p.z-13)*k-13)));const g=new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false});g.rotateX(-PI/2);const o=add(S,g,m,0,top-dep,0,0);return o};
land(mGrass,1,0,1.5);land(M('#d8bd92'),1.035,-.38,1.5);
const lake=add(S,new T.CircleGeometry(390,64),mLake,0,-.62,0,0);lake.rotation.x=-PI/2;
// Hügel am anderen Ufer
for(let j=0;j<3;j++){const m=new T.MeshStandardMaterial({color:['#5b8272','#7f9d8b','#b0b19a'][j],roughness:1,envMapIntensity:.3}),n=90,r=120+j*50,v=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,h=5+j*5+Math.sin(a*5+j)*2.5+Math.sin(a*11+j*2)*1.6+Math.sin(a*23)*.6;v.push(Math.sin(a)*r,-1,Math.cos(a)*r,Math.sin(a)*(r+22),h,Math.cos(a)*(r+22));if(i<n){const b=i*2;ix.push(b,b+2,b+1,b+1,b+2,b+3)}}m.side=T.DoubleSide;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();add(S,g,m,0,0,0,0)}
// Sauna: +z ist die Glasfront
function hut(o,w,d,h,opt={}){const g=grp(o.x,o.z,o.ry),wall=opt.wall||mWood,out=opt.out||mDark;
box(g,w+.6,.24,d+1.6,mDark,0,.12,.5);
box(g,w,h,.16,wall,0,h/2+.2,-d/2);box(g,.16,h,d,wall,-w/2,h/2+.2,0);box(g,.16,h,d,wall,w/2,h/2+.2,0);
box(g,w+.1,h,.08,out,0,h/2+.2,-d/2-.12);box(g,.08,h,d+.1,out,-w/2-.12,h/2+.2,0);box(g,.08,h,d+.1,out,w/2+.12,h/2+.2,0);
box(g,w,.1,d,wall,0,h+.2,0);box(g,w+1.1,.22,d+1.5,opt.roof||mRoof,0,h+.36,.25);
if(opt.green)for(let i=0;i<60;i++){const s=add(g,new T.SphereGeometry(.18+rnd()*.25,6,5),mLeaf,(rnd()-.5)*(w+.8),h+.5,(rnd()-.5)*(d+1)+.25);s.scale.y=.6}
const n=Math.max(2,Math.round(w/1.9));for(let i=0;i<=n;i++)box(g,.09,h,.09,out,-w/2+i*w/n,h/2+.2,d/2);
add(g,new T.PlaneGeometry(w,h),mGlass,0,h/2+.2,d/2,0);
box(g,w-.3,.5,1.5,wall,0,.45,-d/2+.85);box(g,w-.3,.5,.8,wall,0,.95,-d/2+.5);
box(g,.8,.5,d*.5,wall,-w/2+.5,.45,.1);box(g,.8,.5,d*.5,wall,w/2-.5,.45,.1);
const sw=opt.stove||1,stz=d/2-1.1;box(g,sw,.62,.75,M('#3a3634'),0,.5,stz);
const k=Math.round(sw*9);for(let i=0;i<k;i++)add(g,new T.DodecahedronGeometry(.1+rnd()*.07),i%4?M('#5c5550'):mGlow,(rnd()-.5)*(sw-.1),.84+rnd()*.06,stz+(rnd()-.5)*.55,0);
box(g,w-.6,.05,.05,mGlow,0,.68,-d/2+1.62);box(g,w-.6,.04,.05,mGlow,0,h-.02,-d/2+.12);
return g}
const by=id=>STATIONS.find(s=>s.id===id);
hut(by('sunset'),13,5,3,{stove:9});
{const o=by('avalon'),g=hut(o,8,4.6,2.9),im=new T.InstancedMesh(new T.CylinderGeometry(.025,.04,2.7,5),M('#a97c4c'),520),m=new T.Object3D();for(let i=0;i<520;i++){const u=rnd()*17.2;if(u<8)m.position.set(u-4,1.6,-2.15);else if(u<12.6)m.position.set(-3.85,1.6,u-10.3);else m.position.set(3.85,1.6,u-14.9);m.rotation.set((rnd()-.5)*.16,0,(rnd()-.5)*.16);m.updateMatrix();im.setMatrixAt(i,m.matrix)}g.add(im);
const l=grp(16,-13.6),st=mMarble;l.position.y=-.5;cyl(l,.9,1.1,.5,mStone,0,.1,0);cyl(l,.16,.52,1.7,st,0,1.2,0);cyl(l,.24,.17,.6,st,0,2.2,0);add(l,new T.SphereGeometry(.19,16,12),st,0,2.72,0);const a=cyl(l,.05,.06,.9,st,.32,2.2,.1);a.rotation.z=.9;const b=cyl(l,.05,.06,.9,st,-.32,2.2,.1);b.rotation.z=-.9}
{const g=hut(by('avatar'),6,4.4,2.7,{wall:mStone,out:M('#9d9180'),green:1});for(let i=0;i<9;i++){const s=i%2?1:-1,c=new T.CatmullRomCurve3([new T.Vector3(s*(1.5+rnd()*.7),0,2.9+rnd()*.5),new T.Vector3(s*(1.2+rnd()*.4),1.4,2.6),new T.Vector3(s*.6,2.5+rnd()*.3,2.6),new T.Vector3(-s*(.4+rnd()),2.9+rnd()*.3,2.6)]);add(g,new T.TubeGeometry(c,16,.09+rnd()*.09,7),M('#6d4a30'))}}
{const o=by('zeremonie'),g=grp(o.x,o.z,o.ry);cyl(g,3.4,3.4,.4,mStone,0,.2,0,48);
add(g,new T.CylinderGeometry(3.1,3.1,2.8,48,1,true,.6,2*PI-1.2),M('#c39d7c',{map:plank,side:T.DoubleSide}),0,1.8,0);
const rf=cyl(g,.5,3.9,1.5,M('#3d4b48',{side:T.DoubleSide}),0,3.95,0,48);
for(let i=0;i<14;i++){const a=.9+i/13*(2*PI-1.8);const b=box(g,1.35,.5,.9,mWood,Math.sin(a)*2.45,.65,Math.cos(a)*2.45);b.rotation.y=a}
cyl(g,.7,.8,.6,M('#3a3634'),0,.7,0);for(let i=0;i<20;i++)add(g,new T.DodecahedronGeometry(.13),i%3?M('#5c5550'):mGlow,(rnd()-.5),1.05,(rnd()-.5),0);
['#4db6d6','#8f6a3e','#e8eef0','#ff6a3a','#d8a8e8'].forEach((c,i)=>{const a=1.3+i*.93;add(g,new T.SphereGeometry(.2,20,16),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9}),Math.sin(a)*2.85,2.4,Math.cos(a)*2.85,0)});
const ring=add(g,new T.RingGeometry(3.7,5.1,64),mPool,0,.2,0,0);ring.rotation.x=-PI/2;[3.6,5.25].forEach(r=>{const t=add(g,new T.TorusGeometry(r,.2,8,64),mStone,0,.16,0);t.rotation.x=-PI/2})}
{const g=hut(by('rosen'),5,4.2,2.7,{wall:M('#eab0ac',{roughness:.5}),out:M('#a8716c')});crystal(g,'#ee5f86',-.7,1.2,-1.5,1.1,9);crystal(g,'#ff9db2',.8,1.2,-1.5,.8,7)}
{const o=by('chakra');[['#d6483b','#f08a34'],['#f2c53d','#5fae5a'],['#4aa9c9','#4a62c4'],['#a35fc7','#ffffff']].forEach((c,i)=>{const g=hut({x:o.x-4.8+i*3.2,z:o.z+(i%2)*.7,ry:o.ry},2.7,3.2,2.5);crystal(g,c[0],-.45,1.2,-1.1,.6,5);crystal(g,c[1],.45,1.2,-1.1,.6,5);box(g,2.3,.07,.05,new T.MeshStandardMaterial({color:c[0],emissive:c[0],emissiveIntensity:1.4}),0,2.35,-1.48)})}
{const g=hut(by('lehm'),5.5,4.2,2.7,{wall:mClay,out:M('#a35f3a'),roof:M('#7d4a30')});const s=add(g,new T.SphereGeometry(.75,20,14,0,PI*2,0,PI*.6),M('#6b5a4a',{side:T.DoubleSide}),0,1.85,-1.35);s.rotation.x=-1.25;crystal(g,'#f5a81e',0,1.4,-1.35,.95,16)}
{const o=by('lakonium'),g=grp(o.x,o.z,o.ry);cyl(g,3.1,3.1,.3,mMarble,0,.15,0,40);add(g,new T.CylinderGeometry(2.8,2.8,2.6,40,1,true,.7,2*PI-1.4),M('#f0e4d2',{side:T.DoubleSide}),0,1.6,0);
const zt=canvasTex(512,256,(c,w,h)=>{c.fillStyle='#1c4b57';c.fillRect(0,0,w,h);c.fillStyle='#ffe3a8';for(let i=0;i<160;i++)c.fillRect(rnd()*w,rnd()*h,2,3);c.strokeStyle='#ffd890';c.lineWidth=4;[.35,.72].forEach(y=>{c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke()});for(let i=0;i<12;i++){c.beginPath();c.arc((i+.5)*w/12,h*.54,13,0,7);c.stroke();c.beginPath();c.moveTo((i+.5)*w/12,h*.4);c.lineTo((i+.5)*w/12,h*.68);c.stroke()}});
add(g,new T.SphereGeometry(2.95,40,16,0,2*PI,0,PI/2),new T.MeshStandardMaterial({map:zt,side:T.BackSide,emissive:'#fff',emissiveMap:zt,emissiveIntensity:.45}),0,2.85,0,0);add(g,new T.SphereGeometry(3.05,40,16,0,2*PI,0,PI/2),mMarble,0,2.85,0);
for(let i=0;i<12;i++){const a=.95+i/11*(2*PI-1.9);const b=box(g,1.3,.45,.7,mMarble,Math.sin(a)*2.3,.5,Math.cos(a)*2.3);b.rotation.y=a}
cyl(g,.95,.6,.6,mMarble,0,.6,0,32);const w=cyl(g,.85,.85,.04,mPool,0,.9,0,32);w.castShadow=false}
const steam=[],puffT=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffffcc');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64)});
const puff=(p,x,z,w,d,n,s=1.6,o=.22)=>{for(let i=0;i<n;i++){const q=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,opacity:o,depthWrite:false,color:'#fff2e6'}));q.userData={y:.4,o,s,f:rnd()};q.position.set(x+(rnd()-.5)*w,.6,z+(rnd()-.5)*d);p.add(q);steam.push(q)}};
{const g=hut(by('dampf'),5,4.2,2.7,{wall:M('#7fb9b4',{roughness:.3}),out:mStone});crystal(g,'#6fb6e6',0,1.2,-1.5,1.1,9);puff(g,0,0,4,3,12,2.4,.3)}
// Becken
function pool(p,x,z,w,d,o={}){const r=o.edge||mStone;box(p,w+1,.3,.5,r,x,.15,z-d/2-.25);box(p,w+1,.3,.5,r,x,.15,z+d/2+.25);box(p,.5,.3,d,r,x-w/2-.25,.15,z);box(p,.5,.3,d,r,x+w/2+.25,.15,z);const q=add(p,new T.PlaneGeometry(w,d),o.m||mPool,x,.2,z,0);q.rotation.x=-PI/2;if(o.st!==0)puff(p,x,z,w,d,o.st||8)}
{const o=by('mineral'),g=grp(o.x,o.z,o.ry);cyl(g,5,5,.2,mMarble,0,.1,0,40);cyl(g,3.6,3.6,.3,mStone,0,.2,0,40);const w=cyl(g,3.3,3.3,.05,mPool,0,.36,0,40);w.castShadow=false;
const R0=4.6,geo=new T.DodecahedronGeometry(R0),e=new T.EdgesGeometry(geo),a=e.attributes.position,m=M('#d9a441',{metalness:.7,roughness:.3});const u=new T.Group();u.position.y=3.6;u.rotation.x=.553;g.add(u);
for(let i=0;i<a.count;i+=2){const A=new T.Vector3().fromBufferAttribute(a,i),B=new T.Vector3().fromBufferAttribute(a,i+1),c=cyl(u,.09,.09,A.distanceTo(B),m,0,0,0,8);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize())}
add(u,geo,new T.MeshStandardMaterial({color:'#dff6f2',transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false,roughness:.05}),0,0,0,0);puff(g,0,0,5,5,8);for(let i=0;i<5;i++)crystal(g,['#bfe9ff','#f2c4d8','#ffe3a0','#c9b8f0','#bff0d8'][i],Math.sin(i*1.257)*4.1,.2,Math.cos(i*1.257)*4.1,.7,5)}
{const o=by('infinity'),s=new T.Shape();s.absarc(0,0,4,0,PI,false);const g=grp(o.x,o.z);const w=new T.ShapeGeometry(s,40);const q=add(g,w,mPool,0,.26,1.4,0);q.rotation.x=-PI/2;const rim=add(g,new T.TorusGeometry(4.08,.1,8,48,PI),mStone,0,.2,1.4);rim.rotation.x=-PI/2;add(g,new T.CylinderGeometry(4.1,4.1,1.3,48,1,true,PI/2,PI),M('#b5a58e',{side:T.DoubleSide}),0,-.45,1.4);box(g,9,.3,.8,mStone,0,.16,1.8);puff(g,0,0,6,2.5,9)}
{const g=grp(11,4);pool(g,0,0,7,4.5)}
{const o=by('saeulen'),g=grp(o.x,o.z);pool(g,0,0,7,6,{edge:mMarble});box(g,.3,3.2,8,M('#e4cfae'),-4.5,1.6,0);box(g,.3,3.2,8,M('#e4cfae'),4.5,1.6,0);box(g,9.3,3.2,.3,M('#e4cfae'),0,1.6,4.1);for(let i=0;i<6;i++){const x=i%2?2.8:-2.8,z=-2.6+(i>>1)*2.6;cyl(g,.24,.28,3.4,mMarble,x,1.8,z);box(g,.75,.2,.75,mMarble,x,3.55,z)}
cyl(g,.6,.7,.7,mMarble,0,.45,0);cyl(g,.15,.4,1.2,mMarble,0,1.4,0);cyl(g,.25,.16,.55,mMarble,0,2.2,0);add(g,new T.SphereGeometry(.18,16,12),mMarble,0,2.66,0)}
{const g=grp(3.5,12);pool(g,-1.4,0,1.8,2.2,{st:5});pool(g,1.6,0,1.8,2.2,{st:0,m:new T.MeshStandardMaterial({color:'#2f7fae',roughness:.08,normalMap:nrm,normalScale:new T.Vector2(.15,.15)})})}
{const g=grp(21,-3);cyl(g,1.35,1.2,1,mDark,0,.5,0,28);const w=cyl(g,1.2,1.2,.04,new T.MeshStandardMaterial({color:'#5fb4d6',roughness:.1}),0,1.0,0,28);for(let i=0;i<14;i++){const a=rnd()*7,r=rnd()*.95,b=box(g,.28,.16,.24,new T.MeshStandardMaterial({color:'#f2fbff',roughness:.2}),Math.sin(a)*r,1.05,Math.cos(a)*r);b.rotation.y=rnd()*3}for(let i=0;i<3;i++)box(g,1.1,.24+.24*i,.35,mWood,0,.12+.12*i,2.3-.35*i)}
{const o=by('dom'),g=grp(o.x,o.z,o.ry);cyl(g,4,4,.24,mWood,0,.12,0,40);add(g,new T.SphereGeometry(3.7,28,14,PI*.5+.55,2*PI-1.1,0,PI/2),M('#fbf0e0',{side:T.DoubleSide}),0,.2,0);
const im=new T.InstancedMesh(new T.OctahedronGeometry(.075),new T.MeshStandardMaterial({color:'#e8fbff',emissive:'#9fe0ff',emissiveIntensity:.55,roughness:.1}),420),m=new T.Object3D();for(let i=0;i<420;i++){const r=Math.sqrt(rnd())*1.1,a=rnd()*7;m.position.set(Math.sin(a)*r,3.7-rnd()*(1.9-r*.8),Math.cos(a)*r);m.updateMatrix();im.setMatrixAt(i,m.matrix)}g.add(im);
for(let i=0;i<9;i++){const a=.8+i/8*(2*PI-1.6);const c=cyl(g,.42,.42,.16,M(['#d96c56','#e6a04d','#4f9a94'][i%3]),Math.sin(a)*2.5,.32,Math.cos(a)*2.5)}
for(let i=0;i<7;i++){const a=i/7*2*PI;cyl(g,.06,.06,.18,mMarble,Math.sin(a)*.6,.33,Math.cos(a)*.6,10);add(g,new T.SphereGeometry(.05,8,8),mGlow,Math.sin(a)*.6,.48,Math.cos(a)*.6,0).scale.y=1.7}}
// Haupthaus nach dem Vorbild der Seeseite: Turm mit großem Fenster, zwei Flügel mit Säulengang
{const st=canvasTex(512,512,(g,w)=>{g.fillStyle='#b9b4aa';g.fillRect(0,0,w,w);for(let r=0;r<8;r++)for(let k=-1;k<5;k++){const v=222+rnd()*22|0;g.fillStyle=`rgb(${v},${v-3},${v-9})`;g.fillRect(k*128+(r%2)*64+1,r*64+1,126,62)}for(let i=0;i<2500;i++){g.fillStyle='#0000000a';g.fillRect(rnd()*w,rnd()*w,3,2)}});st.wrapS=st.wrapT=T.RepeatWrapping;
const m=M('#fffaf2',{map:st}),mm=M('#fffaf2',{map:st.clone()});mm.map.needsUpdate=true;mm.map.repeat.set(.16,.16);
const win=new T.MeshStandardMaterial({color:'#2b4650',emissive:'#ff9d4a',emissiveIntensity:.16,roughness:.1,envMapIntensity:.8}),fr=M('#6d6a64');
const wall=(g,w,h,d,x,y,z)=>{const o=box(g,w,h,d,m.clone(),x,y,z);o.material.map=st.clone();o.material.map.needsUpdate=true;o.material.map.repeat.set(Math.max(w,d)/6,h/6);return o};
const g=grp(2,24,PI);const tz=(b,t,h)=>{const s=new T.Shape();s.moveTo(-b,0);s.lineTo(b,0);s.lineTo(t,h);s.lineTo(-t,h);return s};
const front=tz(9,6.2,13);{const q=new T.Path();q.moveTo(-6.4,.3);q.lineTo(-4.6,10.6);q.lineTo(4.6,10.6);q.lineTo(6.4,.3);front.holes.push(q)}
const fg=new T.ExtrudeGeometry(front,{depth:1,bevelEnabled:false}),bg=new T.ExtrudeGeometry(tz(9,6.2,13),{depth:.6,bevelEnabled:false});add(g,fg,mm,0,0,5);add(g,bg,mm,0,0,-7);
[-1,1].forEach(k=>{const s=wall(g,.6,13.35,12,k*7.3,6.5,-1);s.rotation.z=k*.2115});wall(g,12.6,.5,12.6,0,12.9,-.7);
const gl=new T.ShapeGeometry(tz(6.3,4.6,10.3));add(g,gl,mGlass,0,.3,5.3,0);[-2.1,2.1].forEach(x=>box(g,.14,10.3,.14,fr,x,5.4,5.4));[3.7,7.2].forEach(y=>box(g,2*(6.3-(y-.3)*.165),.12,.12,fr,0,y,5.4));
box(g,17,.2,12.5,mMarble,0,.1,-.8);
[-1,1].forEach(k=>{const c=k*16.2,L=17;box(g,L,.3,9,mWood,c,.15,-.5);wall(g,L,7.4,.4,c,3.7,-5);
wall(g,L,1.1,8.6,c,4.1,-.6);wall(g,L,.9,9.4,c,7.3,-.4);wall(g,L,2.6,.3,c,5.7,1.5);
for(let i=0;i<7;i++){const x=c-k*7.4+k*i*2.45;box(g,1.75,1.8,.12,win,x,5.75,1.72);box(g,.3,2.7,1.9,m,x+1.22,5.75,2.75)}
for(let i=0;i<=8;i++)box(g,.34,3.4,.34,mMarble,c-8.3+i*2.08,1.9,3.3);
wall(g,L,.5,1.4,c,3.75,3.2);add(g,new T.PlaneGeometry(L,3.3),mGlass,c,1.95,2.7,0);
for(let i=0;i<7;i++){const x=c-7+i*2.33,q=new T.Group();q.position.set(x,.3,-.9);g.add(q);box(q,1,.3,2.2,mWood,0,.25,0);box(q,.9,.14,2.1,M('#fbeedd'),0,.46,0);box(q,.92,.1,1.1,M(['#d96c56','#4f9a94','#e6a04d'][i%3]),0,.55,.45);box(q,.7,.2,.4,mMarble,0,.62,-.8)}
box(g,L-1,.06,.1,mGlow,c,3.4,-4.75);
const e=wall(g,3.2,7.6,9,k*25.4,3.6,-.6);e.rotation.z=k*.2;
wall(g,9,2.6,.5,k*31,1.3,1.5)});
box(g,56,.22,4,mStone,0,.1,6.2);for(let i=0;i<4;i++)box(g,13,.16,.6,mMarble,0,.32-i*.08,8.3+i*.5)}
// Bewaldeter Hügel hinter dem Haus
const hill=(x,z)=>{const e=Math.max(0,1-((x/105)**2+((z-104)/72)**2)),p=Math.exp(-(((x+6)/34)**2)-((z-92)/34)**2);return -2.2+e*9+p*22+Math.sin(x*.11)*Math.sin(z*.13)*1.2*e};
{const g=new T.PlaneGeometry(210,144,60,42);g.rotateX(-PI/2);g.translate(0,0,104);const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,hill(a.getX(i),a.getZ(i)));g.computeVertexNormals();add(S,g,M('#6b7d42'),0,0,0,0)}
// Wege
{const m=M('#e2cda9');[[[-23,4],[-13,9.6],[-3,10.6],[8,8.6],[20,8],[27,8]],[[2,16],[1,11],[-1,3],[1,-5]],[[-11,-1.5],[-4,-3.5],[2,-5.5],[10,-1.5],[18,0],[24,-1]],[[-26,6],[-21,11],[-12,13],[-6,11.5]]].forEach((q,i)=>{const c=new T.CatmullRomCurve3(q.map(a=>new T.Vector3(a[0],0,a[1]))),v=[],ix=[],n=60;for(let j=0;j<=n;j++){const p=c.getPoint(j/n),t=c.getTangent(j/n);v.push(p.x-t.z*.75,.03+i*.008,p.z+t.x*.75,p.x+t.z*.75,.03+i*.008,p.z-t.x*.75);if(j<n){const b=j*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const mm=m.clone();mm.side=T.DoubleSide;add(S,g,mm,0,0,0,0)})}
// Pflanzen
{const free=(x,z,r)=>!(Math.abs(x-2)<34*r&&z>14&&z<32)&&STATIONS.every(s=>{const w=s.id==='relax'||s.id==='haus'||s.id==='mineral'?0:s.id==='chakra'?8:s.id==='sunset'?8:6;return Math.abs(x-s.x)>w*(r)||Math.abs(z-s.z)>6*r});
const poly=pts,inside=(x,z)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c}return c};
const sp=[];let g=0;while(sp.length<110&&g++<9000){const x=-42+rnd()*86,z=-10+rnd()*48;if(inside(x*1.04,(z-13)*1.04+13)&&free(x,z,1)&&(z>30||Math.abs(x)>29))sp.push([x,z])}
const near=sp.length;g=0;while(sp.length<near+620&&g++<9000){const x=-98+rnd()*196,z=38+rnd()*100;if(hill(x,z)>.2&&z<112)sp.push([x,z,hill(x,z)])}
const O=new T.Object3D(),C=new T.Color(),tr=new T.InstancedMesh(new T.CylinderGeometry(.1,.17,1.6,6),M('#6a4a34'),sp.length),A=[],B=[];sp.forEach((p,i)=>{O.rotation.set(0,rnd()*6,0);O.scale.setScalar(1);O.position.set(p[0],.8+(p[2]||0),p[1]);O.updateMatrix();tr.setMatrixAt(i,O.matrix);(rnd()<.62?A:B).push(p)});
const mk=(geo,l,ys,cols)=>{const im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:'#fff',roughness:1,flatShading:true,envMapIntensity:.4}),l.length*ys.length);let n=0;l.forEach(p=>{const s=.8+rnd()*.7,c=cols[rnd()*cols.length|0];ys.forEach(([y,k])=>{O.position.set(p[0],y*s+(p[2]||0),p[1]);O.scale.set(k*s,s,k*s);O.rotation.y=rnd()*6;O.updateMatrix();im.setMatrixAt(n,O.matrix);im.setColorAt(n++,C.set(c))})});im.castShadow=im.receiveShadow=true;S.add(im)};
tr.castShadow=true;S.add(tr);mk(new T.ConeGeometry(1.25,2.4,8),A,[[2,1.1],[3.3,.85],[4.5,.55]],['#3f6b4a','#4c7a4e','#567f45']);const leaf=new T.IcosahedronGeometry(1.5,2);{const a=leaf.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.16*Math.sin(x*4.1+y*2)*Math.cos(z*3.7-y*3)+.07*Math.sin(x*9+z*8);a.setXYZ(i,x*k,y*k*1.15,z*k)}leaf.computeVertexNormals()}mk(leaf,B,[[2.7,1]],['#7f8f3f','#a8883f','#b57a3c','#6f8640','#93943f']);
const hs=[];g=0;while(hs.length<330&&g++<9000){const x=-40+rnd()*82,z=-10+rnd()*46;if(inside(x*1.03,(z-13)*1.03+13)&&free(x,z,.93))hs.push([x,z])}const hm=new T.InstancedMesh(new T.IcosahedronGeometry(.3,0),new T.MeshStandardMaterial({color:'#fff',roughness:1,flatShading:true}),hs.length);hs.forEach((p,i)=>{O.position.set(p[0],.12,p[1]);O.scale.set(1+rnd(),.6+rnd()*.6,1+rnd());O.updateMatrix();hm.setMatrixAt(i,O.matrix);hm.setColorAt(i,C.set(['#b56f9a','#a85f88','#8a9f55','#d08cae'][rnd()*4|0]))});S.add(hm)}
// Farbwerte sind sRGB, gerechnet wird linear
{const seen=new Set(),lin=o=>{if(o&&o.isColor&&!seen.has(o)){seen.add(o);o.convertSRGBToLinear()}};S.traverse(o=>{if(o.isLight){lin(o.color);lin(o.groundColor)}if(o.material&&o!==sky){lin(o.material.color);lin(o.material.emissive)}if(o.instanceColor){const a=o.instanceColor.array;for(let i=0;i<a.length;i++)a[i]=a[i]**2.2}});lin(S.fog.color)}
// Steuerung: Kugelkoordinaten; Radius fast 0 bedeutet Umschauen
const home={x:1,y:3.5,z:13,r:50,th:PI+.22,ph:1.3};
const c={...home},goal={...home};let fpv=false,fly=1,from={...c},drift=true,shift=[0,0],shiftC=[0,0];
const keys=['x','y','z','r','th','ph'];
const wrap=(a,b)=>{while(a-b>PI)a-=2*PI;while(b-a>PI)a+=2*PI;return a};
function go(t,look){from={...c};Object.assign(goal,t);goal.th=wrap(goal.th,c.th);fpv=!!look;fly=calm?1:0;if(calm)Object.assign(c,goal);drift=false}
const wide=()=>innerWidth/innerHeight>1?1:Math.min(1.7,1.12/(innerWidth/innerHeight)**.75);
const P=new Map();let pinch=0,moved=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;drift=false;fly=1;Object.assign(goal,c)});
cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
if(P.size===1){const k=fpv?.0042:.006;goal.th+=(fpv?dx:-dx)*k;goal.ph=Math.max(fpv?.7:.35,Math.min(fpv?2.3:1.46,goal.ph+(fpv?dy:-dy)*k*.8))}
else if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d}});
const up=e=>{P.delete(e.pointerId);pinch=0;if(moved<6&&e.type==='pointerup'&&api.onTap)api.onTap(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
let fov=50;function zoom(f){if(fpv)fov=Math.max(32,Math.min(72,fov*f));else goal.r=Math.max(7,Math.min(95,goal.r*f))}
cv.addEventListener('wheel',e=>{e.preventDefault();fly=1;drift=false;zoom(Math.exp(e.deltaY*.0012))},{passive:false});
addEventListener('keydown',e=>{if(e.target.closest('button,a')||!document.getElementById('cover').classList.contains('off'))return;const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.06],ArrowDown:[0,.06]}[e.key];if(d){goal.th+=d[0];goal.ph=Math.max(.5,Math.min(1.46,goal.ph+d[1]));fly=1;drift=false}});
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight}addEventListener('resize',size);size();
const V=new T.Vector3();let last=0,shadow=0;
function step(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;
if(fly<1){fly=Math.min(1,fly+dt/1.7);const e=fly<.5?4*fly**3:1-((-2*fly+2)**3)/2;keys.forEach(k=>c[k]=from[k]+(goal[k]-from[k])*e)}else{if(drift&&!calm)goal.th+=dt*.035;keys.forEach(k=>c[k]+=(goal[k]-c[k])*Math.min(1,dt*9))}
if(!fpv)fov+=(50-fov)*.1;cam.fov=fov;
cam.position.set(c.x+c.r*Math.sin(c.ph)*Math.sin(c.th),Math.max(-.2,c.y+c.r*Math.cos(c.ph)),c.z+c.r*Math.sin(c.ph)*Math.cos(c.th));cam.lookAt(c.x,c.y+(c.r>1?0:0),c.z);
shiftC=shiftC.map((v,i)=>v+(shift[i]-v)*(calm?1:Math.min(1,dt*5)));cam.setViewOffset(innerWidth,innerHeight,shiftC[0],shiftC[1],innerWidth,innerHeight);
const t=calm?1:now/1000;nLake.offset.set(t*.012,t*.02);nrm.offset.set(t*.02,t*.013);
steam.forEach(q=>{const f=(t*.13+q.userData.f)%1,s=q.userData.s*(.6+f);q.position.y=q.userData.y+f*2;q.scale.set(s,s,1);q.material.opacity=q.userData.o*Math.sin(f*PI)});
R.shadowMap.autoUpdate=shadow++<2;R.render(S,cam);api.onFrame&&api.onFrame()}
function loop(n){if(!api.stop)step(n);requestAnimationFrame(loop)}
const api={step,go,home(){go({...home,r:home.r*wide()});lamp.intensity=0},
 show(s){const big=s.id==='haus'?52:s.id==='mineral'?25:s.id==='relax'?20:s.id==='sunset'||s.id==='chakra'?20:s.id==='zeremonie'||s.id==='fuss'||s.id==='mineral'?16:12.5;const inn=['mineral','aussen','saeulen','tauch','infinity','fuss','eis'].includes(s.id);go({x:s.x,y:s.id==='mineral'||s.id==='haus'?4.5:1.6,z:s.z,r:big*Math.min(1.45,wide()),th:s.ry+(s.x>0?-.55:.55),ph:1.17});lamp.position.set(s.x,2.4,s.z);lamp.intensity=inn?0:1.3},
 enter(s){const e=EYE[s.id]||[0,-1.6],a=s.ry,x=s.x+Math.cos(a)*e[0]+Math.sin(a)*e[1],z=s.z-Math.sin(a)*e[0]+Math.cos(a)*e[1];fov=innerWidth<innerHeight?66:58;go({x,y:e[2]||2.05,z,r:.02,th:a+PI+(e[3]||0),ph:e[4]||1.54},true)},
 pos(s,h){V.set(s.x,h,s.z).project(cam);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight,V.z]},
 shift(x,y){shift=[x,y]},get fpv(){return fpv},flying:()=>fly<1,startDrift(){Object.assign(c,{...home,r:home.r*wide()});Object.assign(goal,c);drift=true},R};
// Standpunkt je Station: seitlich, vor/zurück, Augenhöhe, Drehung
const EYE={sunset:[1.5,-1.4,2.2],avalon:[.8,-1.2,2.1],avatar:[.6,-1.1,2],zeremonie:[.9,-1.9,1.95,-.15],rosen:[0,.8,1.9,PI],chakra:[1.6,.4,1.9,PI],lehm:[0,.8,1.95,PI],lakonium:[0,2.3,1.7,PI],dampf:[0,.8,1.9,PI],mineral:[0,-3,1.4],infinity:[0,-.4,1.15],aussen:[0,-1.4,1.2,.3],saeulen:[1.7,-2.4,1.3,-.35],fuss:[0,3.9,1.75,.75,1.3],tauch:[0,-2.6,1.8],eis:[0,-3,2],dom:[0,2.6,1.5,PI],relax:[.95,-1,1.75],haus:[4.5,33,3,PI+.13]};
api.startDrift();requestAnimationFrame(loop);return api})()}catch(e){console.warn('3D nicht verfügbar',e)}
