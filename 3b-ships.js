/* ---------- space traffic: the ships' pixel art, our own wireframes, and who flies by when (both looks) ---------- */
const FLEET=(()=>{
/* all ships face left, the way they fly; f is the animation frame 0..3 */
const jet=(x,y,f,c1='#ffc531',c2='#f23d2c',k=1)=>{const L=Math.round((6+[0,3,1,4][f])*k);poly([[x,y-3*k],[x+L,y],[x,y+3*k]],c2);poly([[x,y-1.6*k],[x+L*.6,y],[x,y+1.6*k]],c1);px(x,y,Math.round(L*.3),1,'#fff6e4')};
const nozzle=(x,y,h=8)=>{px(x,y-h/2,5,h,'#5a4f70');px(x+3,y-h/2-1,2,h+2,'#94a3b0')};
const port=(x,y,on=1)=>{disc(x,y,2,'#3a415a');disc(x,y,1,on?'#fff0a8':'#58b4ea')};
const ART={
/* Mei's own: black lacquer and crimson battens. It only comes when she does */
vex:{n:'Crimson junk',w:112,h:60,d(f){nozzle(90,42,12);jet(95,42,f,'#ff9ab0','#e0183f',1.3);
 poly([[2,34],[16,40],[90,36],[96,34],[92,48],[24,52],[12,46]],'#1d1730');line([3,34],[16,40],'#e0183f');line([16,40],[96,34],'#e0183f');px(26,49,62,2,'#8e1030');px(20,43,70,1,'#5a5278');
 for(const[x,t,w]of[[30,8,20],[54,2,24],[78,12,16]]){line([x,t-2],[x,38],'#5a5278');poly([[x-w/2,t+3],[x+w/2,t],[x+w/2-2,34],[x-w/2+3,35]],'#c9143c');for(let y=t+7;y<34;y+=6)line([x-w/2+1,y+1],[x+w/2-1,y-1],'#1d1730');px(x-1,t-3,3,2,'#ffd766')}
 for(let i=0;i<6;i++)px(30+i*9,44,3,3,(i+f)%4?'#ffd766':'#fff0a8');disc(8,30,3,f%2?'#ff9ab0':'#e0183f');px(8,26,1,2,'#c2ccd4')}},
noodle:{n:'Noodle freighter',w:96,h:54,d(f){nozzle(78,38,10);jet(83,38,f);
 poly([[4,38],[12,30],[78,30],[78,46],[14,46]],'#2b8a80');px(12,31,66,3,'#3fb3a2');px(14,43,64,3,'#1f6f6a');
 poly([[6,37],[12,31],[22,31],[22,38]],'#bfffe0');px(16,32,1,6,'#2b8a80');
 for(const[x,c]of[[24,'#e0283a'],[37,'#ffc531'],[63,'#c2ccd4']]){px(x,23,12,8,c);for(let i=2;i<12;i+=3)px(x+i,24,1,6,shade(c,.7))}
 px(50,23,12,8,'#3fb3a2');for(let i=2;i<12;i+=3)px(50+i,24,1,6,'#2b8a80');/* the bowl sign */
 poly([[42,13],[70,13],[64,24],[48,24]],'#f23d2c');px(43,14,26,2,'#ff9d88');for(let i=0;i<4;i++)px(47+i*5,18,3,3,(i+f)%4?'#fff6e4':'#ffc531');
 ell(56,13,13,2,'#ffd766');for(let i=0;i<5;i++)px(46+i*5,12+(i&1),3,1,'#fff6e4');
 line([50,12],[68,2],'#8a4a2a');line([53,13],[72,5],'#8a4a2a');
 for(let i=0;i<3;i++){const x=46+i*6;for(let y=0;y<8;y++)px(x+Math.round(Math.sin((y+f*2+i*3)*.8)*1.5),10-y,1,1,y<5?'#eef6fb':'#9fb0bd')}
 for(let i=0;i<7;i++)port(26+i*7,38,(i+f)%5)}},
cone:{n:'Soft-serve van',w:80,h:60,d(f){nozzle(62,45,9);jet(67,45,f,'#bfffe0','#3fb3a2');
 poly([[6,44],[12,34],[22,30],[62,30],[62,52],[6,52]],'#fff6e4');px(6,45,56,4,'#ff7a9a');px(6,49,56,3,'#d9cbbd');
 poly([[10,42],[15,35],[22,33],[22,42]],'#58b4ea');px(16,35,2,5,'#bfe4fa');
 px(30,35,22,10,'#3a2a52');px(33,39,5,6,'#f0b98a');px(33,37,5,3,'#fff');px(42,41,3,4,'#ffc531');px(46,39,3,6,'#e0283a');
 for(let i=0;i<6;i++){px(28+i*4,31,4,4,i%2?'#fff':'#e0283a');px(29+i*4,35,2,1,i%2?'#fff':'#e0283a')}
 poly([[34,30],[50,30],[46,20],[38,20]],'#d99a12');line([38,28],[44,21],'#a3562c');line([46,28],[40,21],'#a3562c');
 ell(42,19,9,4,'#ff9dbb');ell(43,14,7,4,'#ffc2d4');ell(41,10,5,3,'#ff9dbb');ell(42,6,3,2,'#ffc2d4');px(42,2,2,3,'#ff9dbb');disc(45,3,2,'#e0283a');
 disc(14,52,3,'#5a4f70');disc(52,52,3,'#5a4f70');px(3,46,3,3,f%2?'#fff0a8':'#ffc531')}},
pizza:{n:'Pizza-disc courier',w:72,h:40,d(f){
 ell(36,27,32,8,'#c98a3a');ell(36,25,32,7,'#e8a84a');ell(36,24,28,5,'#ffd766');
 for(const[x,y]of[[14,24],[22,27],[52,26],[60,23],[44,28],[30,28]]){ell(x,y,3,1,'#c9302a');px(x-1,y-1,2,1,'#f2685a')}
 ell(36,32,22,4,'#94a3b0');ell(36,34,12,3,'#5a4f70');ell(36,36,7,1,f%2?'#bfffe0':'#3fd8c4');
 ell(36,16,13,9,'#7fd0e8');px(24,20,25,4,'#e8a84a');ell(36,21,13,3,'#c2ccd4');
 px(33,14,7,6,'#8fe04e');px(33,10,7,3,'#e0283a');px(31,12,4,1,'#e0283a');px(34,15,1,2,INK);px(37,15,1,2,INK);px(28,11,2,5,'#e8fbff');
 for(let i=0;i<8;i++){const x=8+i*8;px(x,29+(i>1&&i<6?1:0),2,2,(i+f)%4?'#8a4a2a':'#fff0a8')}
 line([46,13],[52,5],'#94a3b0');disc(52,5,2,f<2?'#f23d2c':'#7a2b2b')}},
tug:{n:'Rusty tow tug',w:104,h:42,d(f){
 line([44,14],[76,26],'#94a3b0');jet(46,28,f,'#fff0a8','#f2882c',.8);
 poly([[4,26],[10,16],[30,16],[42,22],[42,34],[4,34]],'#a3562c');px(6,28,36,3,'#ffc531');for(let x=8;x<40;x+=6)poly([[x,31],[x+3,31],[x+1,28],[x-2,28]],INK);
 poly([[9,24],[13,18],[22,18],[22,24]],'#bfe4fa');px(17,20,3,4,'#3a2a52');px(30,20,6,3,'#7a3f22');px(24,25,3,2,'#c2ccd4');
 px(16,12,7,4,f%2?'#ff9d88':'#ffc531');if(f%2){px(10,13,4,1,'#ffd766');px(25,13,4,1,'#ffd766')}
 line([34,18],[44,14],'#5a4f70');nozzle(41,28,8);
 /* the dented pod on the end of the line */
 const b=[0,1,1,0][f];ell(86,28+b,13,8,'#7d8fa0');ell(84,26+b,10,5,'#c2ccd4');poly([[94,22+b],[102,18+b],[99,28+b]],'#e0283a');poly([[94,34+b],[102,38+b],[99,28+b]],'#e0283a');port(80,28+b,f%4!==3);line([89,31+b],[93,27+b],'#5a4f70');line([93,27+b],[96,30+b],'#5a4f70')}},
milk:{n:'Milk tanker',at:'diner',w:90,h:36,d(f){nozzle(72,20,10);jet(77,20,f,'#fff6e4','#58b4ea');
 poly([[4,24],[8,14],[18,10],[22,10],[22,30],[4,30]],'#2f7fc0');poly([[7,21],[10,15],[17,13],[17,21]],'#bfe4fa');px(5,26,3,3,f%2?'#fff0a8':'#ffc531');
 ell(30,20,7,10,'#c2ccd4');px(30,10,36,21,'#e9eff3');ell(66,20,7,10,'#c2ccd4');px(30,27,36,4,'#94a3b0');px(30,11,36,2,'#fff');
 for(const[x,y,a,b]of[[34,15,4,3],[47,23,6,3],[58,15,4,4],[66,23,2,3],[40,28,3,1]])ell(x,y,a,b,'#2a2340');
 for(const x of[38,56]){px(x,9,3,22,'#94a3b0')}px(44,6,8,4,'#94a3b0');px(46,4,4,2,'#f23d2c');
 px(22,28,52,4,'#5a4f70');for(let i=0;i<4;i++)px(26+i*13,31,3,2,(i+f)%4?'#3a415a':'#8fe04e')}},
jar:{n:'Pickle jar hauler',at:'diner',w:80,h:46,d(f){nozzle(62,31,11);jet(67,31,f,'#d9ff9a','#5fae3b');
 poly([[4,32],[10,24],[18,24],[18,40],[4,40]],'#ffc531');px(7,28,8,5,'#3a2a52');px(9,29,3,3,'#f0b98a');
 px(18,36,46,5,'#5a4f70');
 px(24,10,32,27,'#9fe6d4');px(26,12,28,23,'#c9f2e6');for(const[x,y,h]of[[28,16,16],[35,14,19],[42,18,15],[48,15,17]]){const b=(f+x)%4<2?0:1;px(x,y+b,5,h-2,'#5f9a2f');px(x+1,y-1+b,3,h,'#5f9a2f');px(x+1,y+1+b,1,h-5,'#8fe04e');px(x+3,y+4+b,1,1,'#2f5a1f');px(x+2,y+9+b,1,1,'#2f5a1f')}
 px(27,13,2,18,'#fff');px(22,5,36,6,'#e0283a');px(22,5,36,2,'#ff9d88');for(let x=25;x<56;x+=4)px(x,7,1,3,'#a0162c');
 px(30,26,20,8,'#fff6e4');ell(40,30,7,2,'#5f9a2f');px(21,20,3,17,'#94a3b0');px(56,20,3,17,'#94a3b0');px(2,33,3,3,f%2?'#fff0a8':'#ffc531')}},
ice:{n:'Ice-block tug',at:'Frostbite',w:104,h:46,d(f){
 line([32,22],[62,12],'#c2ccd4');line([32,31],[64,35],'#c2ccd4');
 poly([[60,14],[72,4],[88,8],[100,20],[96,36],[80,42],[64,34]],'#8fd0ee');poly([[60,14],[72,4],[88,8],[80,18],[68,20]],'#e8fbff');poly([[80,18],[100,20],[96,36],[80,42]],'#5a9fc8');line([68,20],[80,18],'#fff');line([80,18],[80,42],'#cfeefa');
 if(f%2){px(76,10,1,5,'#fff');px(74,12,5,1,'#fff')}else{px(90,26,1,3,'#fff');px(89,27,3,1,'#fff')}
 line([64,9],[92,38],'#c2ccd4');line([90,12],[66,35],'#c2ccd4');
 jet(36,26,f,'#e8fbff','#58b4ea',.9);nozzle(31,26,9);
 poly([[4,28],[10,18],[24,18],[32,22],[32,34],[4,34]],'#e8993c');poly([[8,26],[12,20],[20,20],[20,26]],'#bfe4fa');px(4,30,28,4,'#a3562c');px(12,15,14,3,'#fff');px(14,13,8,2,'#fff');for(const x of[11,17,24])px(x,18,2,1+((x+f)%2),'#e8fbff');port(27,27,f%2)}},
plow:{n:'Snowplough skiff',at:'Frostbite',w:86,h:38,d(f){
 for(let i=0;i<14;i++){const q=(i*.23+f*.25)%1,x=14+q*34+(i%3)*3,y=10-Math.sin(q*3.1)*(5+i%5)+q*8;px(Math.round(x),Math.round(y),i%3?1:2,i%3?1:2,'#fff')}
 nozzle(66,24,10);jet(71,24,f,'#ffc531','#f23d2c');
 poly([[18,18],[52,14],[68,20],[68,30],[18,30]],'#e0283a');px(20,26,48,4,'#a0162c');px(20,18,46,2,'#ff9d88');
 poly([[30,17],[36,9],[50,9],[54,15]],'#bfe4fa');px(40,11,4,5,'#3a2a52');px(40,9,4,2,'#fff');px(42,6,3,3,f%2?'#ffc531':'#fff0a8');
 poly([[2,34],[8,14],[18,12],[14,22],[18,34]],'#ffc531');for(let y=16;y<34;y+=5)line([7-((y-16)>>3),y],[14,y-3],INK);
 px(22,30,40,3,'#5a4f70');for(let x=24;x<62;x+=10)px(x,33,6,2,'#94a3b0');port(58,23,f%2)}},
yacht:{n:'Gold party yacht',at:'Casino',w:108,h:46,d(f){nozzle(86,32,10);jet(91,32,f,'#fff0a8','#ff5ab0');
 poly([[2,28],[30,26],[86,26],[86,38],[28,40]],'#ffd766');px(30,35,56,3,'#d99a12');px(28,27,58,2,'#fff6c8');
 poly([[30,26],[40,17],[76,17],[82,26]],'#fff6e4');poly([[46,17],[52,10],[68,10],[72,17]],'#ffd766');
 for(let i=0;i<6;i++)px(42+i*6,20,4,4,(i+f)%3?'#ff5ab0':'#58e0ff');px(55,12,10,4,'#3a2a52');
 for(let i=0;i<13;i++)px(30+i*4.4,31,2,2,(i+f)%4<2?'#fff':'#c9203f');
 line([60,10],[60,2],'#c2ccd4');poly([[61,2],[72,4],[61,7]],'#e0283a');
 for(let i=0;i<7;i++){const q=(i*.31+f*.25)%1;px(Math.round(40+i*7+q*3),Math.round(16-q*13),2,1,['#ff5ab0','#58e0ff','#ffc531','#8fe04e'][i%4])}
 line([2,28],[16,22],'#c2ccd4')}},
dice:{n:'Lucky dice cab',at:'Casino',w:80,h:48,d(f){nozzle(58,31,10);jet(63,31,f,'#ffc531','#f23d2c');
 poly([[6,36],[10,28],[20,28],[20,42],[6,42]],'#ffc531');px(9,30,8,5,'#bfe4fa');
 poly([[18,14],[26,8],[58,8],[50,14]],'#fff');poly([[50,14],[58,8],[58,36],[50,42]],'#c9b8d8');px(18,14,33,29,'#fff6e4');
 for(const[x,y]of[[25,21],[34,28],[43,35]])disc(x,y,2,'#e0283a');for(const x of[30,44])ell(x,11,3,1,INK);for(const[x,y]of[[54,18],[54,32]])ell(x,y,1,2,INK);
 for(let i=0;i<8;i++)px(18+i*4,38,4,3,(i+(f>>1))%2?INK:'#ffc531');
 px(30,3,14,5,f%2?'#fff0a8':'#ffc531');px(33,5,8,1,INK);px(3,37,3,3,f%2?'#fff':'#ff5ab0');px(8,42,46,3,'#5a4f70')}},
whale:{n:'Star whale (rare)',rare:1,w:190,h:80,d(f){const t=[0,1,2,1][f];
 poly([[140,36],[166,24-t],[184,6-t*2],[180,28],[188,50+t*2],[166,42+t]],'#4a3a86');
 ell(78,42,70,27,'#5b48a0');ell(72,36,60,18,'#6f5cb8');ell(70,52,58,15,'#b8a8e8');for(let i=0;i<6;i++)line([24+i*5,56+i],[96+i*5,56+i*2],'#8f7cc8');ell(132,40,22,12,'#5b48a0');
 poly([[76,56],[104,72+t*2],[96,54]],'#4a3a86');
 disc(34,38,4,'#fff6e4');disc(33,38,2,INK);px(32,36,1,1,'#fff');line([10,48],[46,50],'#2a2350');
 for(let i=0;i<26;i++){const x=30+(i*37)%104,y=22+(i*17)%22;if((i+f)%5)px(x,y,1,1,'#fff6e4');else{px(x-1,y,3,1,'#bfffe0');px(x,y-1,1,3,'#bfffe0')}}
 for(let i=0;i<9;i++){const q=(i*.11+f*.06)%1;px(Math.round(52+(i-4)*q*5),Math.round(15-q*14),2,2,i%2?'#bfffe0':'#8dffe0')}}}
};
const HULL={
boomslang:{n:'Boomslang',v:[[36,0,0],[6,6,0],[-20,8,7],[-20,8,-7],[-22,-2,15],[-22,-2,-15],[-20,-7,0],[2,-5,0]]},
bushmaster:{n:'Bushmaster',v:[[24,0,7],[24,0,-7],[2,8,0],[-12,2,32],[-12,2,-32],[-18,8,9],[-18,8,-9],[-18,-6,12],[-18,-6,-12],[4,-5,0]]},
habu:{n:'Habu',v:[[28,0,0],[4,12,0],[4,6,13],[4,-6,13],[4,-12,0],[4,-6,-13],[4,6,-13],[-20,6,0],[-20,3,7],[-20,-3,7],[-20,-6,0],[-20,-3,-7],[-20,3,-7]]}};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function faces(v){const out=[],seen=new Set();for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++){let n=cross(sub(v[j],v[i]),sub(v[k],v[i]));const l=Math.hypot(...n);if(l<1e-6)continue;n=n.map(q=>q/l);let d=v.map(p=>dot(sub(p,v[i]),n));if(d.some(q=>q>.5)){if(d.some(q=>q<-.5))continue;n=n.map(q=>-q);d=d.map(q=>-q)}
 const on=v.map((p,q)=>q).filter(q=>Math.abs(d[q])<=.5),key=on.join();if(seen.has(key))continue;seen.add(key);const c=[0,1,2].map(a=>on.reduce((s,q)=>s+v[q][a],0)/on.length),e=sub(v[on[0]],c),u=cross(n,e),ang=q=>Math.atan2(dot(sub(v[q],c),u),dot(sub(v[q],c),e)*Math.hypot(...n));on.sort((a,b)=>ang(a)-ang(b));out.push({on,n})}return out}
function wire(h,cx,cy,roll,yaw,pitch,col,k=1){const F=h.F||(h.F=faces(h.v)),rot=([x,y,z])=>{let a=Math.cos(roll),b=Math.sin(roll);[y,z]=[y*a-z*b,y*b+z*a];a=Math.cos(yaw);b=Math.sin(yaw);[x,z]=[x*a+z*b,-x*b+z*a];a=Math.cos(pitch);b=Math.sin(pitch);[y,z]=[y*a-z*b,y*b+z*a];return[x,y,z]};
 const R=h.v.map(rot),S=R.map(([x,y])=>[cx+x*k,cy-y*k]),vis=F.filter(f=>rot(f.n)[2]>.02);for(const f of vis)poly(f.on.map(i=>S[i]),'#120d2b');for(const f of vis)f.on.forEach((i,k)=>line(S[i],S[f.on[(k+1)%f.on.length]],col));
 /* engine ports: two small insets on whatever faces aft */
 if(k===1)for(const f of vis)if(f.n[0]<-.9){const P3=f.on.map(i=>h.v[i]),c=[0,1,2].map(a=>P3.reduce((s,p)=>s+p[a],0)/P3.length);for(const d of[-1,1]){const Q=P3.map(p=>{const q=rot([c[0],c[1]+(p[1]-c[1])*.28,c[2]+(p[2]-c[2])*.28+d*(Math.max(...P3.map(r=>r[2]))-c[2])*.42]);return[cx+q[0]*k,cy-q[1]*k]});Q.forEach((p,k)=>line(p,Q[(k+1)%Q.length],col))}}}

/* lanes: far (small, dim, slow), middle (small) and near (full size); y is a share of the view's height */
const LANE=[{k:.5,v:5,y:.09,off:.45,dim:.5},{k:.5,v:9,y:.76,off:.8},{k:1,v:13,y:.2,off:.2}];
const COMMON=['noodle','cone','pizza','tug'],VENUE=[['milk','jar'],['ice','plow'],['yacht','dice']],h=(n,k)=>jag(n%997+1,k+.37);
/* every ship in view at time t: W is the view's width in old-skool pixels, st the venue */
function traffic(t,st,W){const out=[],m=110,pool=[...COMMON,...COMMON,...COMMON,...VENUE[st],...VENUE[st],...VENUE[st],...Object.keys(HULL)];
 const run=(l,k,v,off,P,id)=>{const d=(W+2*m)/v,T=t+(P=P||d*1.5)*off,n=Math.floor(T/P),a=(T-n*P-h(n,id)*(P-d))/d;if(a<=0||a>=1)return;const dir=h(n,id+7)<.5?1:-1,x=dir<0?W+m-a*(W+2*m):-m+a*(W+2*m);return{n,x,dir}};
 {const q=run(0,1,7,.75,400,31);if(q)out.push({...q,kind:'whale',lane:3,k:1,y:.2+Math.sin(t*.3)*.015,f:Math.floor(t*2)%4})}
 LANE.forEach((L,i)=>{const q=run(L,L.k,L.v,L.off,0,i*11+3);if(!q)return;const kind=pool[Math.floor(h(q.n,i*11+5)*pool.length)],w=!!HULL[kind];
  out.push({...q,kind,lane:i,k:L.k,dim:L.dim||0,y:L.y+(q.x/W-.5)*.07+Math.sin(t*1.3+i*2)*.004,f:w?Math.floor(t*4)%32:Math.floor(t*8)%4})});
 /* her ship comes in from the right and holds station: dock runs from 0 to 1 */
 if(dock!==null){const e=1-(1-dock)**3;out.push({n:0,x:W+m+(Math.max(60,W*.17)-W-m)*e,dir:-1,kind:'vex',still:1,lane:4,k:1,dim:0,y:W<260?.09:.3+Math.sin(t*1.1)*.004,f:Math.floor(t*8)%4})}
 /* the ore freighter hails from the right, waits in the same spot, and leaves to the left */
 if(ore!==null){const e=ore<1?1-(1-ore)**3:1,s=Math.max(60,W*.17),x=W+m+(s-W-m)*e;out.push({n:0,x:ore>1?s-(s+m)*(ore-1)**2:x,dir:-1,kind:'tug',still:ore===1,lane:4,k:1,dim:0,y:W<260?.09:.3+Math.sin(t*1.1)*.004,f:Math.floor(t*8)%4})}
 return out}
/* old skool sprites, made when first seen; half size keeps each 2x2 block's commonest colour, so edges stay hard */
let dock=null,ore=null;const moor=(v,o)=>{dock=v;ore=o};
const cache={},COL={boomslang:'#e8fbff',bushmaster:'#8dffe0',habu:'#ffd766'};
function halve(c){const w=c.width>>1,H=c.height>>1,s=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=canvas(w,H),x=o.getContext('2d',{willReadFrequently:true}),im=x.createImageData(w,H);
 for(let y=0;y<H;y++)for(let X=0;X<w;X++){const l=[0,4,c.width*4,c.width*4+4].map(d=>(y*2*c.width+X*2)*4+d).filter(i=>s[i+3]>127);if(l.length<2)continue;const n=i=>l.filter(j=>s[j]===s[i]&&s[j+1]===s[i+1]).length,i=l.reduce((a,b)=>n(b)>n(a)?b:a);im.data.set([s[i],s[i+1],s[i+2],255],(y*w+X)*4)}
 x.putImageData(im,0,0);return o}
function image(kind,f,k,dim){const key=[kind,f,k,dim].join();if(cache[key])return cache[key];let c;
 if(HULL[kind])c=sprite(92*k,92*k,0,0,()=>wire(HULL[kind],46*k,46*k,f/32*Math.PI*2,Math.PI-.4,.3,COL[kind],k),0);
 else{const a=ART[kind];c=sprite(a.w,a.h,0,0,()=>a.d(f),0,8);if(k<1)c=halve(c);outline(c,c.width,c.height,c.getContext('2d'))}
 if(dim){const x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(26,17,64,${dim})`;x.fillRect(0,0,c.width,c.height)}
 return cache[key]=c}
return{ART,HULL,faces,traffic,image,COL,moor}})();
