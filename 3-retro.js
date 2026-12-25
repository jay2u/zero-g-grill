/* ---------- hard-edged pixel rasteriser: no anti-aliasing anywhere ---------- */
const INK='#1b1438';
let g,ox=0,oy=0;
const P=(x,y,z=0)=>[x-y+ox,(x+y)/2-z+oy];
const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function poly(pts,c){
 g.fillStyle=c;let a=1e9,b=-1e9;for(const p of pts){a=Math.min(a,p[1]);b=Math.max(b,p[1])}
 for(let y=Math.ceil(a-.5);y<b-.5+1e-6;y++){const xs=[],m=y+.5;
  for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if((p[1]<=m)!==(q[1]<=m))xs.push(p[0]+(m-p[1])*(q[0]-p[0])/(q[1]-p[1]))}
  xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1]);if(r>l)g.fillRect(l,y,r-l,1)}}
}
function line(p,q,c=INK){
 let [x0,y0]=p,[x1,y1]=q;g.fillStyle=c;
 if(Math.abs(x1-x0)>=Math.abs(y1-y0)){if(x1<x0)[x0,y0,x1,y1]=[x1,y1,x0,y0];const s=(y1-y0)/((x1-x0)||1);for(let x=Math.round(x0);x<=x1;x++)g.fillRect(x,Math.floor(y0+(x-x0)*s),1,1)}
 else{if(y1<y0)[x0,y0,x1,y1]=[x1,y1,x0,y0];const s=(x1-x0)/(y1-y0);for(let y=Math.round(y0);y<=y1;y++)g.fillRect(Math.round(x0+(y-y0)*s),y,1,1)}
}
function ell(cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.round(Math.sqrt(Math.max(0,1-(y/(ry+.4))**2))*rx);g.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1)}}
const disc=(x,y,r,c,s=1)=>ell(x,y,r,r*s,c);
const top=(x,y,w,d,z,c)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c);
const faceL=(x0,x1,y,z0,z1,c)=>poly([P(x0,y,z0),P(x1,y,z0),P(x1,y,z1),P(x0,y,z1)],c);
const faceR=(y0,y1,x,z0,z1,c)=>poly([P(x,y0,z0),P(x,y1,z0),P(x,y1,z1),P(x,y0,z1)],c);
const shade=(c,k)=>{const n=parseInt(c.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(clamp(v*k,0,255)).toString(16).padStart(2,'0')).join('')};
function box(x,y,z,w,d,h,t,l,r,o=1){
 l=l||shade(t,.82);r=r||shade(t,.62);faceL(x,x+w,y+d,z,z+h,l);faceR(y,y+d,x+w,z,z+h,r);top(x,y,w,d,z+h,t);
 if(o){const a=P(x,y+d,z+h),b=P(x+w,y+d,z+h),c=P(x+w,y,z+h),e=P(x,y,z+h);line(a,e);line(e,c);line(a,P(x,y+d,z));line(b,P(x+w,y+d,z));line(c,P(x+w,y,z));line(P(x,y+d,z),P(x+w,y+d,z));line(P(x+w,y+d,z),P(x+w,y,z));line(a,b,shade(t,1.35));line(b,c,shade(t,1.35))}
}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
function outline(c,w,h,ctx){const d=ctx.getImageData(0,0,w,h).data,A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;ctx.fillStyle=INK;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))ctx.fillRect(x,y,1,1)}
/* pad: spare room on every side, so nothing that sticks out gets cut off */
const PAD=14;
function sprite(w,h,ax,ay,fn,out=1,pad=0){
 const c=canvas(w+pad*2,h+pad*2),sg=g,sx=ox,sy=oy;g=c.getContext('2d',{willReadFrequently:true});g.translate(pad,pad);ox=ax;oy=ay;fn();g.setTransform(1,0,0,1,0,0);if(out)outline(c,c.width,c.height,g);g=sg;ox=sx;oy=sy;c.ax=ax+pad;c.ay=ay+pad;return c;
}
const GL={Z:'71247',E:'74647',R:'75655',O:'75557','-':'00700',G:'74557',I:'72227',L:'44447',0:'75557'};

/* ---------- food, seen slightly from above; anchor is the middle of the underside ---------- */
const FOOD={};
{const W=76,HH=54,AX=37,AY=34,F=(n,f)=>FOOD[n]=sprite(W,HH,AX,AY,()=>f(AX,AY));
const slab=(x,y,r,t,a,b)=>{for(let i=0;i<t;i++)ell(x,y-i,r,r*.34,b);ell(x,y-t,r,r*.34,a)};
F('bun',(x,y)=>{slab(x,y,24,3,'#c9772a','#b4621f');slab(x,y-3,26,4,'#ffdf9c','#e0943b');ell(x,y-7,23,7,'#fff0c4');const r=rngOf(3);for(let i=0;i<26;i++)px(x-18+Math.floor(r()*36),y-11+Math.floor(r()*8),2,1,'#f3cf86')});
[['patty','#7a3f22','#4f2413','#5d2c17','#a35c33','#6b3319','#d08a55'],['patty0','#e0817a','#b5504e','#c9605c','#f5aaa2','#a84644','#ffd0c8'],['patty1','#a8604a','#6e2f22','#8a4434','#d08a70','#8a3f30','#e8ab90'],['patty2','#7a3f22','#4f2413','#5d2c17','#a35c33','#6b3319','#d08a55'],['patty3','#54290f','#331507','#3e1c0a','#7d4420','#482209','#a8683a'],['patty4','#2b2530','#16121c','#1b1622','#453c4e','#241d2a','#5c5266']].forEach(([n,a,b0,c1,c2,c3,c4])=>F(n,(x,y)=>{slab(x,y,27,6,a,b0);const r=rngOf(5);for(let i=0;i<46;i++){const a=r()*6.28,q=Math.sqrt(r());px(Math.round(x+Math.cos(a)*q*24),Math.round(y-6+Math.sin(a)*q*8),2,1,r()<.5?c1:c2)}for(let i=-24;i<24;i+=4)px(x+i,y-1+Math.round(Math.sqrt(1-(i/27)**2)*8)-(i&4?2:0),2,2,c3);ell(x-9,y-8,6,1,c4)}));
F('cheese',(x,y)=>{poly([[x-32,y],[x,y-12],[x+33,y],[x,y+12]],'#ffc42e');poly([[x-32,y],[x,y+12],[x,y+14],[x-32,y+2]],'#e08f12');poly([[x+33,y],[x,y+12],[x,y+14],[x+33,y+2]],'#c97a0c');for(const[a,b]of[[-24,5],[16,8],[-4,13]])px(x+a,y+b,5,4,a>0?'#d98612':'#efa31c');poly([[x-20,y-1],[x,y-9],[x+6,y-7],[x-14,y+1]],'#ffe27a')});
F('lettuce',(x,y)=>{for(let i=0;i<40;i++){const a=i/40*6.283,r=29+(i%2)*3,X=x+Math.cos(a)*r,Y=y-2+Math.sin(a)*r*.34;disc(X,Y+(i%2),3,i%2?'#4fae35':'#78d043',.8)}ell(x,y-3,28,9,'#8fe04e');ell(x-2,y-4,20,6,'#b9f07a');for(let i=-3;i<4;i++)line([x,y-3],[x+i*8,y+4-Math.abs(i)],'#d9ffa8')});
F('tomato',(x,y)=>{slab(x,y,25,3,'#f2442f','#b8231a');ell(x,y-3,22,6.6,'#ff6a4d');for(let i=0;i<6;i++){const a=i*1.047+.3;ell(x+Math.cos(a)*13,y-3+Math.sin(a)*4,4,1.6,'#ffb08a');px(Math.round(x+Math.cos(a)*13),Math.round(y-3+Math.sin(a)*4),2,1,'#ffe8a8')}ell(x,y-3,4,1,'#ff8a6b')});
for(const[n,c,hi,sh,bit]of[['sauce','#e62a1a','#ff8d72','#c81a12'],['house','#f49a6c','#ffd2b4','#cf6f45','#5f8f22'],['mustard','#eebc00','#ffe66a','#b98a00']])F(n,(x,y)=>{ell(x,y-1,24,8,sh);for(const[a,l]of[[-21,4],[-12,7],[2,5],[13,8],[20,4]]){const b=y-1+Math.round(Math.sqrt(1-(a/25)**2)*8);px(x+a,b-1,4,l,sh);px(x+a,b-1,1,l-1,hi)}ell(x,y-2,23,7,c);ell(x-8,y-4,8,1.4,hi);px(x+8,y-3,4,1,hi);if(bit)for(const[a,b]of[[-15,-2],[-7,1],[1,-5],[5,-1],[14,0],[-2,3],[12,-4],[-12,2]])px(x+a,y+b,3,2,bit)});
F('onion',(x,y)=>{for(const[a,b,r]of[[-11,-1,13],[11,-2,14],[0,3,15]]){ell(x+a,y+b,r,r*.36,'#b06bc4');ell(x+a,y+b-1,r,r*.36,'#f9e9ff');ell(x+a,y+b-1,r-3,r*.36-1.4,'#d6a8e6');g.globalCompositeOperation='destination-out';ell(x+a,y+b-1,r-4,r*.36-2,'#000');g.globalCompositeOperation='source-over'}});
F('pickle',(x,y)=>{for(const[a,b]of[[-2,-5],[-16,-1],[15,-1],[0,4]]){slab(x+a,y+b,10,2,'#9ccb3a','#4f7d1c');ell(x+a,y+b-2,8,2.4,'#c5e36a');px(x+a-3,y+b-3,2,1,'#eef7b0');px(x+a+2,y+b-2,2,1,'#eef7b0')}});
F('bacon',(x,y)=>{const strip=(d,o)=>{for(let i=-30;i<=30;i++){const b=Math.round(y+i*d+o+Math.sin(i*.42)*2);px(x+i,b-5,1,7,'#b5271f');px(x+i,b-3,1,2,'#ffc9a6');px(x+i,b,1,1,'#f08b6a');px(x+i,b+1,1,1,'#7d1512')}};strip(.16,-2);strip(-.16,2)});
F('jelly',(x,y)=>{slab(x,y,23,5,'#c779ff','#8a35d6');ell(x,y-5,20,5.6,'#e3b1ff');ell(x-8,y-6,6,1.4,'#fff');for(const[a,b]of[[-14,2],[0,5],[13,3]])px(x+a,y+b,3,2,'#d69bff')});
F('frost',(x,y)=>{for(const[a,b,q]of[[-15,-3,1],[15,-4,1],[-2,-7,1],[-9,4,1.15],[12,4,1.1]]){const X=x+a,Y=y+b,w=Math.round(10*q);px(X-2,Y-1,5,5,'#e8f4fb');px(X+1,Y-1,2,5,'#a9c9de');for(let i=0;i<7;i++){const e=Math.round(w*Math.sqrt(1-(i/7.4)**2));px(X-e,Y-1-i,e*2+1,1,i<2?'#2f7fc0':i<5?'#58b4ea':'#9fe0ff')}px(X-5,Y-5,3,2,'#fff');px(X+2,Y-7,2,1,'#fff');px(X+5,Y-3,2,1,'#fff')}});
F('truffle',(x,y)=>{const R=rngOf(17);for(const[a,b,w]of[[-13,-2,14],[13,-3,13],[0,3,16],[-1,-6,11]]){const X=x+a,Y=y+b;for(let i=-w;i<=w;i++){const e=Math.sqrt(1-(i/(w+.6))**2)*w*.36+Math.sin(i*1.3+a)*.7;px(X+i,Math.round(Y-e),1,Math.round(e*2)+3,'#2c2018');px(X+i,Math.round(Y-e),1,Math.max(1,Math.round(e*2)+1),'#6b5340')}for(let k=0;k<w*1.3;k++){const i=Math.round((R()-.5)*w*1.7),j=Math.round((R()-.5)*w*.5),c=k%5?'#b79a78':'#ffd766';px(X+i,Y+j,2+(k%3),1,c)}}});
const sticks=(x,y,n,a,b,c,w,h)=>{const r=rngOf(n);for(let i=0;i<n;i++){const X=Math.round(x-w/2+r()*w),Y=Math.round(y-r()*h*(1-Math.abs(X-x)/w)),d=r()<.5?1:-1,l=7+Math.floor(r()*7);for(let k=0;k<l;k++){px(X+k*d,Y-(k>>1),2,2,k?a:c);px(X+k*d,Y-(k>>1)+2,2,1,b)}}};
F('fries',(x,y)=>sticks(x,y-1,34,'#ffc93c','#d98a14','#fff0a8',44,14));F('potato',(x,y)=>sticks(x,y-1,34,'#f5e8b8','#cdb878','#fffbe0',44,14));F('fries2',(x,y)=>sticks(x,y-1,34,'#5a3a1c','#33200f','#7a5228',44,14));
for(const[n,a,b,c,bit]of[['mayo','#fff6d8','#d9c79a','#fff'],['ketchup','#e62a1a','#9c120c','#ff8d72'],['pmayo','#f6de78','#d3b24a','#fff6c8','#4f8a1c']])F(n,(x,y)=>{ell(x,y-2,19,6,b);ell(x,y-4,17,5,a);ell(x-1,y-7,11,4,b);ell(x-1,y-8,10,3.4,a);ell(x,y-11,4,2,a);ell(x-7,y-6,4,1,c);px(x-2,y-13,3,2,c);if(bit)for(const[p,q]of[[-12,-4],[-7,-3],[-3,-6],[3,-3],[8,-6],[11,-3],[0,-10],[-9,-7],[5,-9],[14,-5]]){px(x+p,y+q,4,2,bit);px(x+p+1,y+q,2,1,'#a9d24a')}});
F('mid',(x,y)=>{slab(x,y,25,3,'#e8a04c','#b4621f');slab(x,y-3,25,3,'#ffdf9c','#e0943b');ell(x,y-6,22,6.4,'#fff0c4');ell(x,y-6,17,4.6,'#ffe2a8');const r=rngOf(8);for(let i=0;i<20;i++)px(x-15+Math.floor(r()*30),y-9+Math.floor(r()*6),2,1,'#e8b870')});
F('top',(x,y)=>{for(let i=0;i<15;i++){const q=i/15,r=27*Math.sqrt(1-q*q*.92);ell(x,y-i,r,r*.34*(1-q*.25),i<2?'#b4621f':i<6?'#d07e2b':'#e8993c')}ell(x-3,y-13,17,4,'#f6b554');ell(x-8,y-14,7,1.4,'#ffdf9a');for(const[a,b]of[[-16,-9],[-9,-14],[-2,-10],[4,-15],[10,-11],[17,-8],[-20,-4],[-6,-5],[6,-6],[14,-3],[0,-17]]){px(x+a,y+b,3,1,'#fff3cf');px(x+a+1,y+b+1,2,1,'#c9772a')}});
}
/* the fries carton: empty, one scoop, full, with whatever sauce is on top */
const ctn={};
function carton(f){const k=f.n+f.got.join()+(f.x||''),H=f.x?28:0;return ctn[k]||(ctn[k]=sprite(40,48+H,19,44+H,()=>{g.save();g.translate(0,H);/* room for a tower */const r=rngOf(9),n=f.n*9;
 for(let i=-11;i<=11;i++)px(19+i,20+Math.round(Math.abs(i)*.12),1,4,'#8e1d18');
 for(let i=0;i<n;i++){const X=9+Math.floor(r()*19),h=(f.n>1?9:4)+Math.floor(r()*8);px(X,24-h,3,h+5,'#ffc93c');px(X+2,24-h,1,h+5,'#d98a14');px(X,24-h,2,1,'#fff0a8')}
 /* eight for luck: one blob on the last, narrowing as it climbs, with a curl on top */
 if(f.x)f.got.forEach((s,i)=>{const w=9-Math.floor(i*.8),x=19+(i%2?1:-1),y=19-i*4;ell(x,y,w,3,'#b8922a');ell(x,y-1,w,2,'#f6de78');px(x-w+2,y-2,2,1,'#fff6c8');px(x+w-4,y-1,2,2,'#4f8a1c');px(x-1-(i%3),y,1,1,'#a9d24a');if(i===f.got.length-1){px(x,y-4,2,2,'#f6de78');px(x+1,y-5,2,1,'#f6de78')}});
 else f.got.forEach((s,i)=>{const c={mayo:['#fff6d8','#d9c79a'],ketchup:['#e62a1a','#9c120c'],pmayo:['#f6de78','#d3b24a']}[s],x=19+(f.got.length>1?[-5,6,0,-6,5,-2,4,0][i%8]:0);ell(x,17-i,7,3,c[1]);ell(x,16-i,7,3,c[0]);ell(x-1,13-i,4,2,c[0]);px(x+3,18,2,6,c[0]);px(x-5,17,2,4,c[0]);px(x-3,12-i,2,1,'#fff');if(s==='pmayo')for(const[p,q]of[[-6,16],[-2,14],[2,17],[4,15],[-1,12],[-4,18],[1,19]]){px(x+p,q-i,2,2,'#4f8a1c');px(x+p,q-i,1,1,'#a9d24a')}});
 for(let y=0;y<20;y++){const w=12-(y>>2)*.6|0;for(let x=-w;x<=w;x++){const top0=23+Math.round((1-(x/13)**2)*3);if(24+y>=top0)px(19+x,24+y,1,1,Math.floor((x+24)/4)%2?'#fff6e4':x>w-4?'#b8231a':'#f23d2c')}}g.restore()}))}
/* a paper-thin clear cup: anchor is the middle of its base */
/* ice going into a cup, shared by both looks. a: seconds since it was added. x and y are from the middle of the rim, in cup units (the cup is 24 high), y up */
const ICE_AT=[[-3.6,-1.4],[3.4,-.4],[-.8,3],[2.4,5.4]];
function icePour(a){const cubes=[],drops=[];ICE_AT.forEach(([x,y],k)=>{const s=a-k*.09;if(s<0)return;if(s<.18){const q=s/.18;cubes.push({k,x:lerp(7,x,q),y:lerp(17,y,q*q),r:q*3+k})}else{const b=Math.min(1,(s-.18)/.16);cubes.push({k,x,y:y+Math.sin(b*Math.PI)*2.6*(1-b*.5),r:3+k})}});
 for(let i=0;i<7;i++){const u=(a-.2-i%3*.09)/.3;if(u>0&&u<1){const d=i/3-1;drops.push({i,x:d*(5+8*u),y:1+(10+i%3*3)*4*u*(1-u),s:1-u*.5})}}
 return{cubes,drops,scoop:a<.5?{tip:Math.min(1,a/.16),lift:Math.max(0,a-.36)*110}:null}}
function iceCube(x,y,s=8){const h=s/2;x=Math.round(x-h);y=Math.round(y-h);px(x,y,s,s,'#bfeefa');px(x,y,s,2,'#fff');px(x+s-2,y+2,2,s-2,'#7fcfe6');px(x,y+s-1,s,1,'#5fb9d6');px(x+1,y+3,1,2,'#fff')}
/* the same for old skool, over a cup whose rim is at x,y */
function iceFx(x,y,d){const p=icePour(d.ip),c=DRINK[d.cup].c;for(const q of p.cubes)iceCube(x+q.x,y-q.y);for(const q of p.drops){const n=q.s>.7?3:2;px(Math.round(x+q.x),Math.round(y-q.y),n,n,c);px(Math.round(x+q.x),Math.round(y-q.y),1,1,shade(c,1.45))}
 if(p.scoop){g.save();g.translate(Math.round(x+19),Math.round(y-22-p.scoop.lift));g.rotate(-p.scoop.tip*.85);g.drawImage(FOOD.icescoop,-29,-28,62,44);g.restore()}}
const cups={};
function cupS(k,lv,ice,straw){const n=Math.round(lv*20),key=[k,n,ice,straw].join();return cups[key]||(cups[key]=sprite(30,46,14,40,()=>{
 for(let y=0;y<24;y++){const w=6+(y>>3);px(14-w,40-y,w*2+1,1,'#d5eef0');px(14+w-1,40-y,2,1,'#a9cfd6')}
 if(n){const c=(DRINK[k]||TUB[k]).c;for(let y=1;y<=n;y++){const w=5+(y>>3);px(14-w,40-y,w*2+1,1,c);px(14+w-2,40-y,3,1,shade(c,.75));px(14-w+1,40-y,1,1,shade(c,1.35))}px(14-6,40-n,13,1,shade(c,1.4));for(let i=0;i<4;i++)px(10+i*3,38-(i*5)%Math.max(3,n-2),1,1,shade(c,1.5))}
 if(straw){for(let i=0;i<17;i++)px(17+(i>>2),24-i,2,1,i%4<2?'#fff6e4':'#f23d2c');px(20,7,6,2,'#f23d2c')}
 px(6,16,17,1,'#fff');if(ice)for(const[x,y]of ICE_AT)iceCube(14+x,16-y)}))}
{const mk=(n,f)=>FOOD[n]=sprite(76,54,37,34,()=>{const c=f();g.drawImage(c,37-14-14*0,45-40)},0);for(const k of DRINKS)mk(k,()=>cupS(k,1,0,1));mk('cup',()=>cupS('cola',0,0,0));for(const k in TUB)mk(k,()=>cupS(k,1,0,1));
 FOOD.icecream=sprite(76,54,37,34,()=>{for(const[x,y,c]of[[28,30,'#fff0b8'],[46,30,'#ff6f9f'],[37,20,'#8a4a22']]){ell(x,y,11,9,c);ell(x,y+5,11,3,shade(c,.75));px(x-6,y-5,4,3,shade(c,1.3))}});
 const cube=(x,y)=>{px(x,y,16,16,'#a5e0f2');px(x,y,16,5,'#f2fdff');px(x+11,y+5,5,11,'#5fb9d6');px(x,y+15,16,1,'#3f93b3');px(x+3,y+7,2,6,'#e2f8ff');px(x+2,y+2,3,2,'#fff')};
 FOOD.ice=sprite(76,54,37,34,()=>{for(const[x,y]of[[12,30],[28,33],[46,29],[20,18],[38,16]])cube(x,y)});
 /* the scoop: lip to the left, handle to the right, heaped */
 FOOD.icescoop=sprite(76,54,37,34,()=>{line([74,20],[52,34],'#241d38');for(const k of[-1,0,1])line([73,21+k],[52,35+k],'#3a3350');for(const[x,y]of[[30,23],[14,24],[22,15]])cube(x,y);poly([[54,30],[6,33],[12,46],[48,46]],'#c2ccd4');poly([[54,30],[6,33],[8,37],[52,35]],'#f2f6f7');poly([[48,46],[12,46],[14,49],[45,49]],'#5d6b80')})}
/* plates, clean and less clean */
for(const[n,d]of[['dish',1],['plate',0]])FOOD[n]=sprite(76,54,37,34,()=>{ell(37,38,27,9,'#94a3b0');ell(37,36,27,9,'#f2f6f7');ell(37,36,21,6.6,'#c9d4da');ell(37,37,20,6,'#e4ebee');if(d){ell(31,36,7,2,'#e62a1a');ell(43,38,6,1.6,'#ffc42e');px(36,34,5,1,'#78d043');px(26,38,4,1,'#b8231a');px(47,35,3,1,'#7a3f22')}});
/* pies, whole and sliced, in each station's own flavour. P_ turns a plain name into the local one */
const PIE=[{f:'#f0a93a',l:'#ffd27a',d:'#b8741c'},{f:'#3f9fe6',l:'#a8e2ff',d:'#1f5fa8'},{f:'#5a2a1c',l:'#ffd25a',d:'#341409'}],P_=i=>i==='local'||i==='slice'||i==='pie'||i==='pied'?i+S.st:i;
PIE.forEach((c,st)=>{const whole=(n,a,b,h,fill)=>FOOD[n]=sprite(76,54,37,34,()=>{const x=37,y=36;for(let i=0;i<6;i++)ell(x,y-i,24+(i>>1),(24+(i>>1))*.34,i%2?'#94a3b0':'#b9c5cd');ell(x,y-6,28,9.6,b);ell(x,y-8,28,9.6,a);for(let i=0;i<22;i++){const q=i/22*6.283;px(Math.round(x+Math.cos(q)*26-1),Math.round(y-8+Math.sin(q)*8.6),3,2,i%2?h:b)}ell(x,y-8,22,7,fill?c.f:'#2b2530');if(fill)for(let i=0;i<9;i++){const q=i*2.4,r=Math.sqrt(i/9)*18;px(Math.round(x+Math.cos(q)*r),Math.round(y-8+Math.sin(q)*r*.32),3,1,c.l)}
  for(let k=-2;k<3;k++)for(let i=-21;i<=21;i++){const u=k*8.5,w=Math.sqrt(Math.max(0,1-(u/23)**2));if(Math.abs(i)<21*w){px(Math.round(x+i*.72+u*.72),Math.round(y-9+(i*.72-u*.72)*.32),3,2,(i&3)?a:h);px(Math.round(x+i*.72-u*.72),Math.round(y-9-(i*.72+u*.72)*.32),3,2,(i&3)?a:b)}}});
 whole('pie'+st,'#f3e0b0','#d9bf84','#fff4d4',1);whole('pied'+st,'#e09a44','#a8601f','#f8c67a',1);if(!st)whole('piex','#3a3240','#1b1622','#55495e',0);
 FOOD['slice'+st]=sprite(76,54,37,34,()=>{const x=37,y=34;ell(x,y+2,20,7,'#94a3b0');ell(x,y,20,7,'#f2f6f7');ell(x,y,15,5,'#d5dee3');
  /* the wedge: point to the left front, crust at the back right */
  poly([[x-17,y+1],[x+11,y+3],[x+11,y-5],[x-17,y-7]],c.f);poly([[x-17,y],[x+11,y+3],[x+11,y+1],[x-17,y-2]],'#b8702c');for(let i=0;i<6;i++)px(x-12+i*4,y-4+(i%2),2,2,i%2?c.l:c.d);
  poly([[x-17,y-7],[x+11,y-5],[x+16,y-14]],'#e8a552');poly([[x-12,y-7],[x+2,y-6.4],[x+7,y-11]],'#f8c67a');poly([[x+11,y+3],[x+17,y-5],[x+17,y-15],[x+11,y-6]],'#c07a30');px(x+12,y-9,3,10,'#e09a44');px(x+14,y-13,3,10,'#d08a38');
  ell(x+2,y-10,6,3,'#e4e9ee');ell(x+1,y-12,5,3,'#fff');ell(x+1,y-15,3,2,'#fff');px(x+1,y-18,2,3,c.l)})});
const cupX=t=>t.fr?69:44,pieX=t=>t.fr||t.dr?69:44;
const lid=(t,k)=>t.dn[k]?'patty'+t.dn[k]:t.lay[k];
const TH=i=>i==='bun'?7:i==='top'?16:H[i];
/* ---------- icons ---------- */
const ico={};
const icon=(n,fn)=>{const c=sprite(16,16,0,0,fn);c.url=c.toDataURL();ico[n]=c};
for(const i in FOOD){const c=canvas(76,34),x=c.getContext('2d');x.drawImage(FOOD[i],0,i==='top'||DRINK[i]||i==='cup'?-12:-14);c.url=c.toDataURL();ico[i]=c}
icon('price',()=>{disc(8,8,6,'#ffc531');disc(8,8,4,'#ffe07a');px(6,5,5,2,'#8a5200');px(5,6,2,5,'#8a5200');px(6,10,5,2,'#8a5200')});
icon('heart',()=>{disc(5,6,3,'#f23d2c');disc(10,6,3,'#f23d2c');for(let i=0;i<6;i++)px(2+i,8+i,12-i*2,1,'#f23d2c');px(4,4,2,2,'#ffc4b8')});
const mood=(n,c,m)=>icon(n,()=>{disc(8,8,6,c);px(5,6,2,2,INK);px(10,6,2,2,INK);m()});
mood('look','#bfe4fa',()=>{disc(7,7,4,INK);disc(7,7,2,'#fff6e4');line([10,10],[12,12],INK);line([10,9],[13,12],INK)});mood('good','#8fe04e',()=>{px(5,10,1,1,INK);px(6,11,5,1,INK);px(11,10,1,1,INK)});mood('meh','#ffc531',()=>px(6,11,5,1,INK));mood('bad','#ff7d66',()=>{px(6,10,5,1,INK);px(5,11,1,1,INK);px(11,11,1,1,INK)});

/* ---------- five kinds of regulars: 34x56, feet at (17,51) ---------- */
const PAL={Babe:['#e0183f','#c9143c','#d81850'],Hauler:['#ff8a2a','#4a86c9','#c9b53a'],Gloop:['#ff7fb6','#6fe07a','#5fd0e8'],Quill:['#1fa6a0','#8b63d6','#d8553a'],Zib:['#a877e8','#f2b632','#62c46a'],Unit:['#c9d2d8','#e0c48a','#8fb8a6'],Flurf:['#eef4fb','#c3dcf3','#ead9c0'],Drift:['#ff9ad5','#7fd4ff','#c39cff'],Vant:['#6b4fc9','#2f8f9d','#b2386b'],Morrow:['#b0703a','#8a7a3a','#c98a4a'],Skrit:['#3f9a52','#2f6fae','#b8562c'],Maw:['#c4457a','#d96a2b','#7a4fc0'],Lull:['#9fb4f0','#a9e0c8','#e3c2ee'],Echo:['#3aa6c4','#d9a13a','#8fbf4a'],Sniff:['#2f3a66','#5a2f55','#24524a']};
const pc={};
/* ---------- the Leather Babes of Hang-Ging, and Lady Mei Vex ---------- */
const LK='#1d1730',LH='#8d86b8',LHA='#0d0a15',LHH='#5a5278',LS='#f2cba8',LT2='#d9a883',LR='#e0183f',LD='#8e1030',LB='#e8ecf4';
/* what they share: hips to neck, arms, a face with winged liner, and boots on stilettos */
const babeBody=(x,y,back)=>{px(x-5,y+21,11,5,LK);px(x-3,y+22,1,4,LH);px(x-2,y+17,5,4,LK);px(x-4,y+13,9,3,LK);px(x-3,y+16,7,1,LK);px(x-2,y+14,1,6,LH);
 px(x-5,y+11,11,2,LS);px(x+3,y+11,2,2,LT2);if(!back)px(x-1,y+11,3,3,LS);px(x-2,y+9,5,2,LT2)},
 babeArm=(x0,y0,x1,y1,x2,y2,glove=1)=>{line([x0,y0],[x1,y1],LS);line([x0+1,y0],[x1+1,y1],LS);const c=glove?LK:LS;line([x1,y1],[x2,y2],glove?LH:LS);line([x1+1,y1],[x2+1,y2],c);px(x2,y2,2,2,c)},
 babeFace=(x,y)=>{ell(x+.5,y+3,5,6,LS);px(x+3,y,2,6,LT2);for(const s of[-1,1]){const e=x+(s<0?-3:2);px(e,y+2,3,1,LHA);px(s<0?e-1:e+3,y+1,1,1,LHA);px(e,y+3,2,2,'#fff');px(e+(s<0?1:0),y+3,1,2,LHA)}px(x-1,y+7,3,1,LR)},
 babeHeel=(x,y,d)=>{const X=d<0?x+2:x;px(X-(d<0?5:0),y-2,3,2,LK);px(X-(d<0?3:-3),y-1,3,2,LK);px(d<0?X-5:X+3,y+1,3,1,LR);px(d<0?X:X+2,y-2,1,4,LK)},
 babeLeg=(x,y0,y1)=>{px(x,y0,3,y1-y0,LK);px(x+1,y0+1,1,y1-y0-3,LH)};
/* a clan member, 34x58. n: which sister. Jade has long straight hair and hairpins, Suki a ponytail, Ren a sharp bob. f: the step */
function babeArt(n,back,f,food,kneel,point){
 if(kneel)f=0;
 const pony=n===1,bob=n===2;
 const s=[0,2,0,-2][f]/2,b=f===1||f===3?1:0,L=13+(s>0),R=19-(s<0);
 g.save();if(kneel)g.translate(0,13);/* the hair behind goes down with the head */
 if(!back){if(bob){px(11,5-b,13,13,LHA);px(13,4-b,9,1,LHA);px(10,9-b,15,9,LHA);px(12,8-b,1,9,LHH)}else if(pony){px(20,4-b,6,4,LHA);px(24,6-b,5,7,LHA);px(25,12-b,4,11,LHA);px(26,22-b,2,5,LHA);px(26,8-b,1,13,LHH)}else{px(11,9-b,13,23,LHA);px(12,12-b,1,18,LHH)}}
 g.restore();
 if(kneel){/* thighs down to the floor, shins folded back so only the heels show at her sides */
  for(const[x,d]of[[10,-1],[18,1]]){px(x,42,6,9,LK);px(x+(d<0?1:4),43,1,6,LH);px(x-1,50,8,2,LK);px(d<0?x-5:x+6,48,5,3,LK);px(d<0?x-6:x+10,46,1,4,LK);px(d<0?x-5:x+6,51,5,1,LR)}}
 else{babeLeg(L,32,48-(s>0));babeLeg(R,32,48-(s<0));babeHeel(L,50-(s>0),-1);babeHeel(R,50-(s<0),1);px(L,33,3,2,LS);px(R,33,3,2,LT2);px(L,35,3,1,LR);px(R,35,3,1,LR)}
 g.save();g.translate(0,kneel?11:-b);babeBody(17,11,back);px(12,31,11,2,LK);px(12,32,11,1,LR);
 if(kneel){babeArm(11,23,8,29,13,33);babeArm(22,23,25,29,20,33)}else{babeArm(11,23,8,28,12,32);if(food)babeArm(22,23,25,28,27,27);else if(point)babeArm(22,23,27,25,33,23);else babeArm(22,23,24+s,29,24+s*2,36)}
 /* and the head goes down */
 if(kneel)g.translate(0,2);
 /* the tall choker, buckled at the front */
 px(15,18,5,1,LT2);px(15,19,5,4,LK);px(14,19,7,1,LH);px(14,22,7,1,LH);if(!back){px(16,20,3,2,LB);px(17,20,1,1,LHA)}
 if(back){ell(17,12,6,7,LHA);if(bob){px(11,10,13,9,LHA);px(10,13,15,6,LHA);px(12,18,11,1,LHA);px(14,8,1,9,LHH);px(11,18,13,1,LR)}else if(pony){px(15,5,5,3,LHA);px(14,7,7,4,LHA);px(16,18,4,9,LHA);px(17,27,2,4,LHA);px(17,9,1,17,LHH)}else{px(11,10,13,22,LHA);px(14,9,1,19,LHH);line([13,8],[8,2],LR);line([11,10],[6,7],LR);px(7,1,2,2,LR);px(5,6,2,2,LR)}}
 else{babeFace(17,8);px(12,7,11,3,LHA);px(13,6,9,1,LHA);px(14,7,5,1,LHH);px(11,9,2,8,LHA);px(22,9,2,8,LHA);
  if(bob){px(12,10,11,2,LHA);px(10,12,3,7,LHA);px(22,12,3,7,LHA);px(12,18,1,1,LHA);px(22,18,1,1,LHA);px(10,18,2,1,LR);px(23,18,2,1,LR)}else if(pony){px(13,10,5,1,LHA);px(13,11,2,1,LHA);for(const x of[11,23])px(x,17,1,4,LR)}else{px(13,10,9,1,LHA);line([21,7],[27,2],LR);line([22,9],[29,6],LR);px(27,1,2,2,LR);px(29,5,2,2,LR)}}
 g.restore()}
/* her, 50x70. bare: one glove is off, which is as good as her smile gets */
function vexArt(back,f,food,bare,point){
 const s=[0,1,0,-1][f],b=f===1||f===3?1:0,
  train=()=>{poly([[21,42],[25,62],[1,62],[10,56],[15,48]],LK);poly([[21,46],[23,61],[6,61],[13,56],[17,49]],back?LK:LD);if(back){line([20,47],[9,60],LH);line([1,62],[25,62],LR)}},
  tail=()=>{px(22,1,6,4,LHA);px(16,3,9,5,LHA);px(12,6,6,12,LHA);px(10,15,6,18,LHA);px(11,32,4,8,LHA);px(10,39,2,5,LHA);px(12,17,1,18,LHH)},
  collar=()=>{poly([[12,10],[39,10],[30,27],[22,27]],LK);if(!back)poly([[14,11],[37,11],[29,26],[23,26]],'#6e0d28');line([12,10],[38,10],LR);line([12,10],[22,26],LR);line([38,10],[29,26],LR)};
 if(!back){train();tail();collar()}
 px(27,40,4,7,LS);babeLeg(27+s,46,60);px(27+s,46,3,1,LR);babeHeel(27+s,61-(s>0),1);babeHeel(20-s,61-(s<0),-1);
 poly([[20,40],[27,40],[26,60],[18,60]],LK);if(!back)line([27,41],[26,60],LR);line([22,43],[20,57],LH);
 g.save();g.translate(0,-b);babeBody(25,16,back);px(20,37,11,4,LK);
 if(!back)for(let i=0;i<3;i++){const y=29+i*3;px(24,y,1,1,LR);px(26,y,1,1,LR);px(25,y+1,1,1,LR);px(24,y+2,1,1,LR);px(26,y+2,1,1,LR)}
 babeArm(19,28,14,34,20,39);if(food)babeArm(30,28,35,33,37,31,!bare);else if(point)babeArm(30,28,36,32,43,29,!bare);else{babeArm(30,28,34,34,35,41,!bare);line([36,41],[44,57],LHA);px(43,56,3,5,LR)}
 px(15,33,3,1,LR);if(!bare)px(33,33,3,1,LR);
 px(23,24,5,3,LT2);px(23,25,5,1,LHA);
 if(back){ell(25,17,6,7,LHA);train();collar();tail()}
 else{babeFace(25,13);px(20,11,11,3,LHA);px(21,10,9,1,LHA);px(22,11,5,1,LHH);px(19,13,2,7,LHA);px(30,13,2,7,LHA)}
 px(22,7,6,4,LHA);px(23,8,3,1,LHH);px(22,10,6,1,LR);
 /* her key to the cook's collar, on a fine chain */
 if(!back&&S&&S.perk.collar){const K='#ffd766';line([23,26],[25,29],K);line([28,26],[26,29],K);px(24,29,3,3,K);px(25,30,1,1,LHA);px(25,32,1,4,K);px(26,34,2,1,K);px(26,35,1,1,K)}
 g.restore()}
const vexS=(back,f,food,bare,point)=>{const key=['vex',back,f,!!food,!!bare,!!(S&&S.perk.collar),!!point].join();return pc[key]||(pc[key]=sprite(50,70,25,63,()=>vexArt(back,f,food,bare,point)))};
/* Mei out of hours: cloak and hood. food: the shake she never ordered is in her hands */
function hoodArt(back,f,food){
 const CL='#4a0a1e',CM='#6e0d28',CH='#96163a',b=f===1||f===3?1:0,s=[0,1,0,-1][f];
 babeHeel(14+s,54,-1);babeHeel(19-s,54,1);g.save();g.translate(0,-b);
 poly([[12,22],[22,22],[28,52],[6,52]],CM);poly([[12,22],[16,24],[12,52],[6,52]],CL);poly([[22,22],[18,24],[24,52],[28,52]],CL);line([16,24],[13,52],CH);line([18,24],[23,52],CH);
 if(!back)poly([[16,27],[18,27],[21,52],[14,52]],LK);ell(17,12,9,11,CM);px(9,16,17,8,CM);
 if(back){line([17,2],[17,24],CH);line([10,8],[17,1],CH);line([17,1],[24,8],CH)}
 else{ell(17,13,6,8,'#25040f');babeFace(17,9);px(12,7,11,3,LHA);px(12,10,2,12,LHA);px(21,10,2,14,LHA);g.globalAlpha=.3;px(12,9,11,4,'#25040f');g.globalAlpha=1;line([10,8],[17,1],CH);line([17,1],[24,8],CH);px(14,23,7,2,LK);
  line([11,27],[13,35],CL);line([12,27],[14,35],CM);line([23,27],[21,35],CL);line([22,27],[20,35],CM);
  if(food){px(14,30,7,11,'#ff6f9f');px(14,30,7,4,'#fff0b8');px(13,29,9,1,'#e8fbff');px(15,27,5,2,'#fff6e4');px(19,23,1,7,LR);px(15,34,1,6,'#ffd0df')}
  px(12,34,3,3,LK);px(20,34,3,3,LK)}
 g.restore()}
const hoodS=(back,f,food)=>{const key=['hood',back,f,!!food].join();return pc[key]||(pc[key]=sprite(34,58,17,55,()=>hoodArt(back,f,food)))};
function person(kind,v,back,f,food,kneel,point){
 const c=PAL[kind][Math.floor(v*3)],key=[kind,c,back,f,food,!!kneel,!!point].join();if(pc[key])return pc[key];
 return pc[key]=sprite(34,58,17,52,()=>{
  if(kind==='Babe'){babeArt(Math.floor(v*3),back,f,food,kneel,point);return}
  const d=shade(c,.76),l=shade(c,1.22),b=f===1||f===3?1:0,s=[0,2,0,-2][f];
  if(kind==='Hauler'){const Y=51-b,sk=v<.5?'#d99a6c':'#8a5638';
   px(12+(s>0),Y-9,4,10-(s>0?2:0)+b,d);px(17-(s<0),Y-9,4,10-(s<0?2:0)+b,shade(c,.6));px(11+(s>0),50-(s>0?1:0),6,2,'#3a2a3f');px(17-(s<0),50-(s<0?1:0),6,2,'#3a2a3f');
   px(9,Y-25,15,17,c);px(20,Y-25,4,17,d);px(9,Y-14,15,2,'#fff6e4');px(6,Y-24,4,11,c);px(23,Y-24,4,food?6:11,d);if(!food)px(23,Y-13,4,3,sk);px(6,Y-13,4,3,sk);
   px(11,Y-36,12,11,sk);px(20,Y-36,3,11,shade(sk,.8));px(10,Y-39,14,5,'#ffc531');px(20,Y-39,4,5,'#d99a12');
   if(back)px(11,Y-34,12,7,'#5a3322');else{px(21,Y-35,7,2,'#d99a12');px(16,Y-32,2,2,INK);px(21,Y-32,2,2,INK);px(13,Y-29,11,5,'#5a3322');px(17,Y-28,4,1,'#c96a52')}}
  if(kind==='Gloop'){const q=[0,2,3,2][f],w=11+(q>1?-1:1);for(let y=0;y<28+q;y++){const t=y/(28+q),r=Math.round(w*Math.sqrt(1-t*t*t)+(y<4?2:0));px(17-r,51-y,r*2+1,1,c);px(17+Math.round(r*.45),51-y,Math.ceil(r*.55)+1,1,d)}
   px(10,34-q,4,7,l);px(11,30-q,3,2,'#fff');for(const[a,e]of[[9,44],[21,40],[14,47]])px(a,e,3,2,l);
   if(!back)for(const[a,e]of[[11,34],[17,31],[22,35]]){px(a,e-q,5,5,'#fff');px(a+2,e-q+2,2,2,INK)}if(!back){px(13,42-q,8,2,'#7d1f58');px(14,44-q,5,1,'#7d1f58')}}
  if(kind==='Quill'){const Y=51-b;px(14+(s>0),Y-13,2,14-(s>0?2:0)+b,'#ffae3a');px(19-(s<0),Y-13,2,14-(s<0?2:0)+b,'#e08a1a');px(12,50,5,2,'#ffae3a');px(18,50,5,2,'#e08a1a');
   ell(17,Y-18,9,8,c);px(20,Y-23,6,11,d);px(7,Y-16,4,6,d);px(5,Y-13,4,5,d);ell(16,Y-17,5,5,l);px(15,Y-40,5,18,c);px(18,Y-40,2,18,d);
   ell(17,Y-41,6,5,c);px(15,Y-50,2,5,'#ffc531');px(18,Y-49,2,4,'#f23d2c');px(12,Y-48,2,3,'#f23d2c');
   if(!back){px(22,Y-41,8,2,'#ffc531');px(22,Y-39,5,1,'#e08a1a');px(18,Y-43,4,4,'#fff');px(20,Y-42,2,2,INK);px(13,Y-28,9,3,'#fff6e4');px(16,Y-25,3,8,'#f23d2c')}else px(13,Y-28,9,3,'#fff6e4')}
  if(kind==='Zib'){const Y=51-b;px(13+(s>0),Y-7,3,8-(s>0?1:0),d);px(18-(s<0),Y-7,3,8-(s<0?1:0),d);px(11,Y-17,12,11,'#fff6e4');px(11,Y-14,12,2,'#f23d2c');px(11,Y-10,12,2,'#f23d2c');px(8,Y-16,3,7,c);px(23,Y-16,3,food?3:7,d);
   ell(17,Y-25,10,9,c);px(21,Y-30,6,11,d);ell(16,Y-26,9,8,c);line([12,Y-33],[9,Y-40],d);line([22,Y-33],[26,Y-39],d);disc(9,Y-41,2,'#ffc531');disc(26,Y-40,2,'#ffc531');
   if(back){px(11,Y-17,12,10,'#f23d2c');px(13,Y-13,8,4,'#b8231a')}else{disc(18,Y-26,6,'#fff');disc(20,Y-26,3,'#1f7d8c');disc(20,Y-26,1,INK);px(17,Y-28,2,2,'#fff');px(15,Y-19,6,1,INK)}}
  if(kind==='Unit'){const Y=51,B=[0,1,0,1][f];disc(17,48,4,'#3a2f4f');disc(17,48,2,'#8d86a8');px(15,40,5,5,'#5a4f70');
   px(8,22-B,18,19,c);px(22,22-B,4,19,d);px(8,22-B,18,1,l);px(10,33-B,10,5,d);px(11,34-B,2,2,'#f23d2c');px(14,34-B,2,2,'#ffc531');px(17,34-B,2,2,'#8fe04e');px(10,39-B,3,1,'#a3562c');px(20,25-B,3,2,'#a3562c');
   px(5,24-B,3,12,d);px(26,24-B,3,food?5:12,d);px(15,19-B,5,3,'#5a4f70');px(9,6-B,17,13,c);px(22,6-B,4,13,d);px(17,1-B,1,5,'#5a4f70');disc(17,1-B,1,'#f23d2c');
   if(!back){px(11,8-B,13,9,'#0f3b3f');px(13,10-B,3,3,'#7dffd2');px(19,10-B,3,3,'#7dffd2');px(14,15-B,7,1,'#7dffd2')}else{for(let i=0;i<3;i++)px(12,9-B+i*3,10,1,d)}}
  if(kind==='Flurf'){const Y=51-b,q=rngOf(6);px(10+(s>0),Y-3,6,4+b-(s>0?1:0),'#3d5f86');px(18-(s<0),Y-3,6,4+b-(s<0?1:0),'#2d4a6c');
   for(let y=0;y<44;y++){const t=y/44,w=Math.round((t<.12?10+t*25:13-Math.max(0,t-.45)*9)*(t>.86?Math.sqrt(Math.max(.1,1-((t-.86)/.16)**2)):1)),j=(y*5%3)-1;px(17-w+(j<0?1:0),Y-3-y,w*2+1-(j?1:0),1,c);px(17+Math.round(w*.5),Y-3-y,Math.ceil(w*.5)+(j>0?1:0),1,d)}
   for(let i=0;i<26;i++){const a=7+Math.floor(q()*21),e=Y-40+Math.floor(q()*36);px(a,e,1,3,i%3?l:d);px(a+1,e+2,1,2,i%3?l:d)}
   px(4,Y-27,5,13,c);px(26,Y-27,4,food?7:13,d);px(5,Y-15,3,2,'#3d5f86');if(!food)px(27,Y-15,3,2,'#2d4a6c');
   for(const[a,e]of[[8,-1],[24,1]]){px(a,Y-48,3,5,'#d9c08a');px(a+e,Y-51,2,4,'#f2e0b0')}
   px(6,Y-29,23,4,'#f23d2c');px(22,Y-29,7,4,'#b8231a');px(back?10:22,Y-26,4,9,'#f23d2c');px(back?10:22,Y-19,4,1,'#fff6e4');
   if(!back){px(12,Y-41,14,10,'#4f7fb0');px(22,Y-41,4,10,'#3d6590');px(14,Y-39,3,3,'#fff');px(21,Y-39,3,3,'#fff');px(16,Y-38,1,2,INK);px(23,Y-38,1,2,INK);px(18,Y-36,3,2,'#2a4566');px(15,Y-33,9,1,INK);px(16,Y-32,1,2,'#fff');px(22,Y-32,1,2,'#fff')}}
  if(kind==='Drift'){const w0=[0,1,2,1][f];for(let i=0;i<6;i++){const X=8+i*3.6;for(let y=0;y<15+(i%2)*4;y++)px(Math.round(X+Math.sin(y*.45+i+f*1.57)*1.8),28+y,y<9?2:1,1,i%2?d:l)}
   for(let y=0;y<15;y++){const t=1-y/15,w=Math.round((11+w0*.5)*Math.sqrt(1-t*t*.96));px(17-w,14+y,w*2+1,1,c);px(17+Math.round(w*.45),14+y,Math.ceil(w*.55)+1,1,d)}for(let i=0;i<6;i++)px(5+i*4,29,3,2,i%2?c:l);px(9,18,4,5,l);px(10,17,2,2,'#fff');
   px(9,12,17,3,'#17131f');px(11,1,13,11,'#241d38');px(20,1,4,11,'#17131f');px(11,8,13,3,'#ffc531');px(20,8,4,3,'#d99a12');px(13,2,2,5,'#4a4068');
   if(!back){px(13,20,3,4,'#fff');px(20,20,4,4,'#fff');px(14,22,2,2,INK);px(22,22,2,2,INK);for(const[a,e,m,n]of[[19,19,6,1],[19,24,6,1],[18,20,1,4],[25,20,1,4]])px(a,e,m,n,'#ffc531');px(25,24,1,5,'#ffc531');px(16,26,5,1,'#5a1f58')}}
  if(kind==='Vant'){const Y=51-b,cr='#bff4ff',cd='#6fb8d8';px(12+(s>0),Y-1,4,2,'#2a2238');px(18-(s<0),Y-1,4,2,'#2a2238');
   for(let y=1;y<27;y++){const w=Math.round(10-y*.2);px(17-w,Y-y,w*2+1,1,c);px(17+Math.round(w*.35),Y-y,Math.ceil(w*.65)+1,1,d)}px(7,Y-2,21,1,l);
   line([10,Y-24],[24,Y-8],'#ffc531');px(13,Y-28,9,3,'#ffc531');px(15,Y-31,5,3,shade(c,.6));px(6,Y-24,3,13,d);px(26,Y-24,3,food?6:13,d);px(6,Y-11,3,2,cr);if(!food)px(26,Y-11,3,2,cr);
   poly([[17,Y-50],[24,Y-41],[17,Y-31],[10,Y-41]],cr);poly([[17,Y-50],[24,Y-41],[17,Y-31]],cd);px(15,Y-47,2,5,'#fff');
   if(!back){px(13,Y-41,2,2,INK);px(19,Y-41,2,2,'#1b1438');px(15,Y-37,4,1,'#2f6f8f')}}
  if(kind==='Morrow'){const Y=51-b,sk='#9db87a',sd='#7a9658';px(10+(s>0),Y-5,5,6,sk);px(19-(s<0),Y-5,5,6,sd);px(9+(s>0),Y,6,1,sd);px(19-(s<0),Y,6,1,shade(sd,.8));
   px(4,Y-15,4,7,sk);px(26,Y-15,4,food?4:7,sd);
   for(let y=0;y<22;y++){const t=y/22,w=Math.round(13*Math.sqrt(1-t*t));px(17-w,Y-6-y,w*2+1,1,c);px(17+Math.round(w*.4),Y-6-y,Math.ceil(w*.6)+1,1,d)}px(4,Y-7,27,2,shade(c,.55));
   for(const[a,e]of[[9,Y-12],[16,Y-15],[23,Y-11],[12,Y-21],[19,Y-23],[15,Y-9]])px(a,e,4,2,l);
   disc(17,Y-31,5,back?sd:sk);px(19,Y-35,3,8,sd);if(!back){px(14,Y-32,2,2,INK);disc(20,Y-32,2,'#ffc531');px(20,Y-32,1,1,INK);px(14,Y-28,7,2,'#efe8d6');px(15,Y-26,5,1,'#efe8d6')}}
  if(kind==='Skrit'){const Y=51,B=[0,1,0,1][f];for(let i=0;i<3;i++){const x=10+i*6,k=(i+f)%2;line([x,Y-8-B],[x-2+k*2,Y],shade(c,.55));line([x+3,Y-8-B],[x+5-k*2,Y],shade(c,.45))}
   ell(17,Y-12-B,9,5,c);ell(18,Y-14-B,6,2,l);ell(17,Y-20-B,5,4,d);disc(17,Y-27-B,5,c);px(19,Y-31-B,3,8,d);px(10,Y-22-B,3,6,d);px(22,Y-22-B,3,food?3:6,d);
   line([14,Y-34-B],[10,Y-40-B],INK);line([20,Y-34-B],[24,Y-40-B],INK);px(11,Y-33-B,13,2,'#ffc531');px(13,Y-36-B,9,3,'#ffc531');px(19,Y-36-B,3,3,'#d99a12');
   if(!back){px(16,Y-35-B,3,2,'#fff6c8');px(13,Y-29-B,3,2,'#ff4a2a');px(19,Y-29-B,3,2,'#ff4a2a');px(14,Y-23-B,1,2,INK);px(20,Y-23-B,1,2,INK)}}
  if(kind==='Maw'){const Y=51-b;px(9+(s>0),Y-4,6,5,d);px(20-(s<0),Y-4,6,5,d);
   ell(17,Y-16,14,13,c);ell(21,Y-15,8,10,d);ell(14,Y-21,7,6,c);px(1,Y-17,4,8,d);px(29,Y-17,4,food?4:8,d);
   for(const x of[11,23]){px(x-1,Y-33,3,5,d);disc(x,Y-33,3,'#fff');if(!back)disc(x+1,Y-33,1,INK)}
   if(!back){ell(18,Y-15,12,7,'#4a0f2e');ell(19,Y-11,7,3,'#e0567a');for(let i=0;i<5;i++){poly([[8+i*4,Y-21],[12+i*4,Y-21],[10+i*4,Y-17]],'#fff6e4');poly([[9+i*4,Y-9],[13+i*4,Y-9],[11+i*4,Y-13]],'#fff6e4')}}else for(const[a,e]of[[9,Y-20],[19,Y-12],[15,Y-25]])px(a,e,4,3,l)}
  if(kind==='Lull'){const q=[0,1,2,1][f],Y=44-q;for(let i=0;i<5;i++){const X=9+i*4;for(let y=0;y<9+(i%2)*4;y++)px(Math.round(X+Math.sin(y*.5+i+f*1.57)*1.5),Y-6+y,2,1,i%2?d:c)}
   ell(17,Y-17,13,13,c);ell(21,Y-15,8,10,d);ell(14,Y-21,8,7,c);ell(11,Y-25,3,2,l);
   poly([[8,Y-27],[24,Y-30],[29,Y-40]],'#4a3f8b');px(7,Y-29,18,3,'#fff6e4');disc(29,Y-40,2,'#ffc531');
   if(!back){for(const x of[11,20]){px(x,Y-18,5,1,INK);px(x+1,Y-17,3,1,INK)}px(16,Y-11,3,3,'#3a2f6b');px(8,Y-13,3,2,'#ff9ac0');px(24,Y-13,3,2,'#ff9ac0')}}
  if(kind==='Echo'){const Y=51-b;px(12+(s>0),Y-6,3,7-(s>0?1:0),d);px(20-(s<0),Y-6,3,7-(s<0?1:0),d);
   ell(17,Y-15,10,10,c);ell(20,Y-14,6,8,d);px(4,Y-19,4,8,d);px(27,Y-19,4,food?5:8,d);px(12,Y-17,11,3,'#fff6e4');px(15,Y-14,5,4,'#f23d2c');
   for(const x of[9,25]){px(x-2,Y-28,5,7,d);disc(x,Y-32,7,c);ell(x+3,Y-31,3,5,d);line([x,Y-39],[x+(x<17?-3:3),Y-44],d);disc(x+(x<17?-3:3),Y-44,1,'#ffc531');if(!back){disc(x-2,Y-33,2,'#fff');disc(x+3,Y-33,2,'#fff');px(x-2,Y-33,2,2,INK);px(x+3,Y-33,2,2,INK);px(x-2,Y-28,6,1,INK)}}}
  if(kind==='Sniff'){const Y=51-b,sk='#cbb8d8',sd='#a892bb';px(13+(s>0),Y-9,2,10-(s>0?1:0),sd);px(19-(s<0),Y-9,2,10-(s<0?1:0),sd);px(11+(s>0),Y,4,1,INK);px(19-(s<0),Y,4,1,INK);
   for(let y=0;y<24;y++){const w=Math.round(8-y*.12);px(17-w,Y-8-y,w*2+1,1,c);px(17+Math.round(w*.4),Y-8-y,Math.ceil(w*.6)+1,1,d)}px(7,Y-22,3,13,d);px(25,Y-22,3,food?6:13,d);
   poly([[9,Y-38],[14,Y-28],[9,Y-28]],l);poly([[26,Y-38],[21,Y-28],[26,Y-28]],l);px(16,Y-31,3,14,'#fff6e4');px(16,Y-30,3,2,'#f23d2c');
   ell(17,Y-38,6,8,sk);px(20,Y-43,3,11,sd);ell(17,Y-46,7,3,d);px(13,Y-50,9,4,d);
   if(!back){px(14,Y-41,2,2,INK);disc(21,Y-40,3,'#ffc531');disc(21,Y-40,2,'#dff6ff');px(21,Y-40,1,1,INK);line([23,Y-38],[24,Y-27],'#ffc531');poly([[17,Y-39],[29,Y-34],[18,Y-34]],sk);px(22,Y-35,7,1,sd);px(15,Y-31,6,1,'#5a2f55')}}
 },1,PAD);
}
for(const k of SP){const c=canvas(24,24);c.getContext('2d').drawImage(person(k,.1,false,0,0),-6-PAD,-PAD-({Hauler:9,Gloop:20,Quill:2,Zib:10,Unit:1,Flurf:3,Drift:5,Vant:1,Morrow:15,Skrit:13,Maw:13,Lull:10,Echo:6,Sniff:1,Babe:2}[k]));c.url=c.toDataURL();ico[k]=c}
/* ---------- the takeaway bag: brown kraft with the maker's mark, sized to the order ---------- */
const BAGW=[13,14,16,20],BAGH=[13,15,18,23],HELD={Maw:28,Lull:34,Echo:30,Sniff:32,Babe:30,Hauler:29,Gloop:36,Quill:30,Zib:36,Unit:30,Flurf:29,Drift:34,Vant:30,Morrow:39,Skrit:32},bagC={},marks={};
function mark(w,col='#8e1f18'){return marks[w+col]||(marks[w+col]=(()=>{const h=Math.round(w*.481),c=canvas(w,h),x=c.getContext('2d'),t=canvas(w,h),q=t.getContext('2d',{willReadFrequently:true});q.scale(w/47.2,w/47.2);q.translate(-1.1,-.95);q.fill(JW);const d=q.getImageData(0,0,w,h).data;x.fillStyle=col;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>90)x.fillRect(i,j,1,1);return c})())}
/* the clan's own: crimson, roomier so the print fits, with JW's mark, a plum blossom (mei) and Hang-Ging, all in gold */
const CBW=[22,23,25,28],CBH=[29,30,33,37],GOLDY='#ffd766',KRAFT=['#a9743f','#4a3020','#c9955a','#a9743f','#dcaa6c','#8a5a30','#7d5230'],CRIM=['#a30f31','#4a0716','#c9143c','#a30f31','#e8385c','#7a0a24','#5c0618'],
 BLOOM=['..##.##..','..##.##..','##..#..##','###...###','..#.#.#..','...###...','..##.##..','..##.##..'],
 HANZI=[['.#....#..','.#.....#.','###.#####','.#.......','###..###.','###..#.#.','.#...#.#.','.#..#..##','.#.#...##'],['....#....','#########','.........','.#######.','.#.....#.','.#######.','..#.#.#..','.#..#..#.','#..##...#']];
const stamp=(rows,x,y)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')px(x+i,y+j,1,1,GOLDY)});
/* the print, its top edge at y */
function clanPrint(X,y,z){const m=mark(15,GOLDY);g.drawImage(m,X-7,y);stamp(BLOOM,X-4,y+8);stamp(HANZI[0],X-10,y+17);stamp(HANZI[1],X+1,y+17)}
/* o runs from 0, standing open, to 4, rolled shut */
function bagS(n,bad,o,clan){const key=[n,bad,o,!!clan].join();return bagC[key]||(bagC[key]=sprite(34,48,17,44,()=>{
 const w=(clan?CBW:BAGW)[n],h=(clan?CBH:BAGH)[n],x=17-(w>>1),top=44-h,C=clan?CRIM:KRAFT,k=o/4,lean=y=>bad?Math.round((44-y)/h*3+((y*7)%5===0?1:0)):0,row=(y,a,len,c)=>len>0&&px(x+a+lean(y),y,len,1,c),inset=y=>Math.round(k*Math.max(0,(44-y)/h-.45)/.55*(w*.17));
 if(o<4){row(top-1,0,w,C[0]);row(top,1,w-2,C[1]);row(top+1,1,w-2,C[1])}
 for(let y=o<4?top+2:top;y<44;y++){const i=inset(y),g2=3+Math.round(Math.max(0,(y-top)/h-.5)*2);row(y,i,w-i*2,C[2]);row(y,w-i-g2,g2,C[3]);if(y<top+h*.6&&o===4)row(y,w-i-g2-1,1,C[4])}
 row(43,0,w,C[5]);for(let i=0;i<3;i++)row(42-i,w-3+i,1,C[5]);
 if(o===4){const i=inset(top),len=w-i*2;for(let y=top-2;y<top+1;y++)row(y,i,len,C[4]);for(let a=0;a<len;a+=2)row(top-3,i+a,1,C[4]);row(top+1,i,len,clan?GOLDY:C[5])}
 if(bad){for(const[a,b,l]of[[3,6,4],[w-9,10,4],[4,h-5,3]])row(top+b,a,l,C[5]);ell(x+w*.66,44-h*.24,2.6,2,C[6])}}))}
/* what goes in: the burger, the fries and the cup, dropping one after another */
function dropItem(k,b,X,Y){if(k==='burger'){ell(X,Y,6,2.6,'#e8993c');px(X-6,Y-4,13,2,'#6b3319');px(X-6,Y-5,13,1,'#8fe04e');ell(X,Y-7,6,3,'#e8993c')}
 else if(k==='fries'){for(let i=0;i<5;i++)px(X-5+i*2,Y-12+(i*3)%4,2,7,'#ffd34a');px(X-5,Y-6,11,7,'#f23d2c')}
 else if(k==='pie'){poly([[X-6,Y],[X+7,Y],[X+1,Y-7]],'#e8993c');px(X-6,Y,14,2,'#94a3b0')}
 else g.drawImage(cupS(k==='shake'?P_(b.shake):b.drink,1,0,1),Math.round(X-7),Math.round(Y-18),14,21)}
/* base of the bag at X,Y. t: how far the packing has got */
function drawBag(b,X,Y,t,held){X=Math.round(X);Y=Math.round(Y);const u=held?1:Math.min(1,t/PACK),w=(b.clan?CBW:BAGW)[b.n],h=(b.clan?CBH:BAGH)[b.n],o=u<.5?0:Math.min(4,Math.floor((u-.5)/.25*5)),cup=b.shake?'shake':b.drink?'drink':null;
 if(u>=.75){ /* extras that stick out of the closed bag */
  if(b.fries)for(let i=0;i<4;i++)px(X-(w>>1)+1+i*3,Y-h-7+(i*5)%4,2,7,'#ffd34a')}
 const s=bagS(b.n,b.bad,o,b.clan);g.drawImage(s,X-s.ax,Y-s.ay);
 if(u<.5){const all=[b.burger&&'burger',b.fries&&'fries',b.pie&&'pie',cup].filter(Boolean);all.forEach((k,i)=>{const q=(u/.5*(all.length+.6)-i)/1.6;if(q>0&&q<1)dropItem(k,b,X+(i%2?2:-2),Y-h-3-(1-q*q)*22)})}
 if(u>=.75&&b.clan){g.save();g.translate(X+(b.bad?1:0),Y-Math.round(h*.5));if(b.bad)g.rotate(.16);clanPrint(0,Math.round(h*.5)-h+3);g.restore()}
 if(u>=.75){const m=b.clan?{width:0,height:0}:mark(w-4),z=u<.85?1.5-(u-.75)*5:1,mw=Math.round(m.width*z),mh=Math.round(m.height*z);g.save();g.translate(X+(b.bad?1:0),Y-Math.round(h*.36));if(b.bad)g.rotate(.16);if(mw)g.drawImage(m,-(mw>>1),-(mh>>1),mw,mh);g.restore();
  if(cup)dropItem(cup,b,X+(w>>1)+5,Y+1);if(b.pie){px(X-(w>>1)-5,Y-h-3,6,2,'#e8993c');px(X-(w>>1)-4,Y-h-1,4,2,'#f0a93a')}}}
function counterBags(){if(!D)return;for(const p of D.ppl)if(p.st==='bag'){const[a,b]=P(PX(p.slot)[0]+7,-4,17);drawBag(p.bag,a,b,p.bag.t)}
 for(const q of D.bags){const[a,b]=P(q.x+7,-4,17);g.globalAlpha=clamp((LINGER-q.t)/.8,0,1);drawBag(q.b,a,b,PACK);g.globalAlpha=1}}
const cook=(f,c=!!(S&&S.perk.collar),n=!!(S&&S.shame))=>pc['cook'+f+c+n]||(pc['cook'+f+c+n]=sprite(34,69,17,63,()=>{const Y=62,L=c?7:0;px(11,Y-10,5,11,'#4a3f6b');px(18,Y-10,5,11,'#3a3054');px(8,Y-27,18,18,'#fff6e4');px(22,Y-27,4,18,'#d9cbbd');px(11,Y-24,11,15,'#f23d2c');px(13,Y-21,3,3,'#ffc531');
 px(5,Y-26+(f?-1:0),4,10,'#fff6e4');px(25,Y-26-(f?2:0),4,10,'#d9cbbd');px(5,Y-16+(f?-2:0),4,3,'#f0b98a');px(25,Y-16-(f?3:0),4,3,'#d99a6c');
 px(10,Y-L-39,14,12,'#f0b98a');px(21,Y-L-39,3,12,'#d99a6c');px(9,Y-L-41,16,4,'#a33a1e');px(10,Y-L-47,14,7,'#fff');px(12,Y-L-49,10,2,'#fff');px(10,Y-L-42,14,2,'#f23d2c');px(16,Y-L-35,2,2,INK);px(21,Y-L-35,2,2,INK);px(16,Y-L-30,6,1,'#8a3b2a');
 if(c){px(12,Y-35,10,10,INK);px(13,Y-34,8,9,LK);px(14,Y-34,1,9,LH);px(13,Y-34,8,1,LR);px(13,Y-31,8,1,LH);px(13,Y-26,8,1,LR);
  px(16,Y-33,3,2,'#c9ced6');px(16,Y-30,3,2,'#c9ced6');px(16,Y-26,1,2,'#c9ced6');px(18,Y-26,1,2,'#c9ced6');px(14,Y-24,6,4,'#c9ced6');px(16,Y-23,2,2,LK)}
 /* the sign of shame, on a string: the words are on the tag below it */
 if(n){line([13,Y-32],[6,Y-26],INK);line([20,Y-32],[27,Y-26],INK);px(4,Y-26,26,11,INK);px(5,Y-25,24,9,'#fff6e4');for(const[a,e,w]of[[8,23,18],[7,20,8],[17,20,10],[10,18,13]])px(a,Y-e,w,1,'#c9143c')}},1,PAD));

/* ---------- the station: a cut-away module adrift in space ---------- */
let VW=0,VH=0,KD=1,space,room,view=canvas(1,1),vg;
const cv=$('cv'),cg=cv.getContext('2d');
const X0=-92,X1=92,Y0=-34,Y1=42,WH=54;
/* colours per station */
const THEME=[
 {hull:['#7d8fa0','#5d6b80','#454f66'],fl:['#fff0d8','#e9d9c0','#bda98c','#3fb3a2','#2f9488','#1f6f6a'],edge:'#fff6e4',w:['#e9825f','#b9553f'],dado:['#a8433a','#863236'],trim:['#fff6e4','#d9cbbd'],seam:['#c9654a','#97402f'],riv:'#ffd9b8',stain:'#c86446',ledge:['#7d8fa0','#5d6b80'],brick:['#d8694e','#e9825f','#f59b78','#c95c44'],hero:['#0f6f72','#14888a','#0a4d52'],shade:'#2b7f7a'},
 {hull:['#9fb9cc','#6f8fa8','#52708a'],fl:['#f6fbff','#dfeef8','#b4cfe0','#86bfe0','#74aed2','#4f86ac'],edge:'#fff',w:['#a6cde4','#7aa5c4'],dado:['#3f73a3','#2f5a84'],trim:['#fff','#d3e6f2'],seam:['#86b0cb','#5f8cad'],riv:'#fff',stain:'#c9e4f3',ledge:['#8fb0c6','#6d90a8'],brick:['#6f9fc0','#8fbfdc','#c3e4f5','#b4d9ee'],hero:['#22639a','#2f79b5','#15416b'],shade:'#5d93b8'},
 {hull:['#8a6a3a','#5f4526','#46321c'],fl:['#b0284a','#98203e','#7a1630','#3a1740','#30123a','#210b2a'],edge:'#ffd766',w:['#7a2f78','#57205c'],dado:['#34163f','#260f30'],trim:['#ffd766','#c98f22'],seam:['#a0508f','#3f1546'],riv:'#ffd766',stain:'#6b2769',ledge:['#d9a63a','#a87a22'],brick:['#3a1645','#5a2360','#7d3a7d','#4a1b52'],hero:['#6e1440','#8a1c50','#3f0a26'],shade:'#3a1030'}
],th=()=>THEME[S.st||0];
/* what is outside: deep space, an ice moon, or a very bright city */
const SKY=[r=>{
 px(0,0,VW,VH,'#1a1140');
 for(let i=0;i<VW*VH/420;i++){const c=r();px(Math.floor(r()*VW),Math.floor(r()*VH),1,1,c<.6?'#6a5bb0':c<.9?'#cfc8ff':'#ffe9b0')}
 /* a ringed planet the colour of old ketchup */
 const ex=Math.round(VW*.5-66),ey=Math.round(VH/2-62),R=58;
 ell(ex,ey,R+34,11,'#8f4a7a');ell(ex,ey,R+26,8,'#1a1140');
 for(let y=-R;y<=R;y++){const w=Math.round(Math.sqrt(R*R-y*y)),b=Math.floor((y+R+Math.sin(y*.3)*3)/9)%4;px(ex-w,ey+y,w*2+1,1,['#e8664a','#f58a58','#d4503f','#ffab6b'][b]);const s=Math.round(w*.35+R*.1);px(ex+w-s,ey+y,s+1,1,['#8e2f4a','#a04450','#7c2645','#ad5552'][b])}
 for(let i=-R-34;i<=R+34;i++){const y=Math.round(Math.sqrt(1-(i/(R+35))**2)*11);px(ex+i,ey+y-2,1,3,i%7<2?'#ffd9a0':'#d98a8a')}
},r=>{
 const hz=oy-34;['#0b1a3f','#0e2350','#123063','#184078','#22548f'].forEach((c,i)=>px(0,Math.round(hz*i/5)-(i?0:60),VW,Math.ceil(Math.max(0,hz)/5)+61,c));
 for(let i=0;i<VW*VH/520;i++)px(Math.floor(r()*VW),Math.floor(r()*Math.max(1,hz-20)),1,1,r()<.7?'#6f93c9':'#e8f6ff');
 /* northern lights */
 for(const[a,k,c,d]of[[hz-78,.021,'#2fd6a0','#1a8f8a'],[hz-60,.029,'#6fe8c0','#237fa0']])for(let x=0;x<VW;x++){const y=Math.round(a+Math.sin(x*k+a)*13+Math.sin(x*.06)*4),h=12+Math.round(Math.sin(x*.11)*5);if(x%3)px(x,y,1,h,d);if(x%3===1)px(x,y+h-5,1,5,c)}
 const ex=Math.round(VW*.5+70),ey=Math.round(hz-70);disc(ex,ey,17,'#dff1ff');disc(ex+5,ey-2,14,'#fff');for(const[a,b,q]of[[-6,4,3],[2,-7,2],[7,6,4]])disc(ex+a,ey+b,q,'#c3dcf0');
 const peaks=(n,h,c,l,y0)=>{for(let i=-1;i<VW/n+2;i++){const x=i*n+Math.round(r()*n*.5),H=h*(.6+r()*.6),w=n*(.7+r()*.4);poly([[x-w,y0],[x,y0-H],[x+w,y0]],c);poly([[x-w*.1,y0-H*.1],[x,y0-H],[x+w*.28,y0-H*.62],[x+w*.12,y0-H*.5],[x+w*.3,y0-H*.2]],l);poly([[x-w*.32,y0-H*.66],[x,y0-H],[x+w*.3,y0-H*.68],[x+w*.1,y0-H*.6],[x-w*.08,y0-H*.7]],'#f6fbff')}};
 peaks(58,74,'#4d7fb0','#6a9bc8',hz+4);peaks(40,40,'#7faed0','#a9cee6',hz+6);
 px(0,hz,VW,VH-hz+80,'#d5e9f6');for(let i=0;i<VW*(VH-hz)/900;i++){const x=Math.floor(r()*VW),y=hz+Math.floor(r()*(VH-hz)),w=8+Math.floor(r()*26);px(x,y,w,1,r()<.5?'#fff':'#b4d3e8');px(x+3,y+1,w-5,1,'#c3dcee')}
 ell(ox+24,oy+26,150,66,'#a9cbe2');ell(ox+14,oy+30,132,56,'#8fb6d2');
},r=>{
 px(0,0,VW,VH,'#1c0a35');for(let i=0;i<VW*VH/60;i++){const x=r()*VW,y=VH*.42+Math.sin(x*.014)*VH*.16+(r()+r()-1)*VH*.28;px(Math.floor(x),Math.floor(y),2,1,r()<.6?'#3a1156':'#5c1a70')}
 for(let i=0;i<VW*VH/480;i++)px(Math.floor(r()*VW),Math.floor(r()*VH),1,1,r()<.6?'#a86ad0':'#ffe9b0');
 /* a planet with a roulette wheel for a ring */
 const ex=Math.round(VW*.5-64),ey=Math.round(VH/2-60),R=46,wheel=f=>{for(let a=0;a<720;a++){const q=a/720*6.2832;if((Math.sin(q)>0)!==f)continue;const k=Math.floor(a/20);for(let d=0;d<22;d++){const R1=R+14+d;px(Math.round(ex+Math.cos(q)*R1),Math.round(ey+Math.sin(q)*R1*.27),2,1,d<2||d>19?'#ffd766':k===0?'#2fa35a':k%2?'#e0283a':'#17101f')}}};
 wheel(false);for(let y=-R;y<=R;y++){const w=Math.round(Math.sqrt(R*R-y*y)),b=Math.floor((y+R)/8)%3;px(ex-w,ey+y,w*2+1,1,['#f2b63a','#ffd766','#e09a24'][b]);const s=Math.round(w*.38+4);px(ex+w-s,ey+y,s+1,1,['#9a5a1e','#b0742a','#8a4c1a'][b])}wheel(true);
 /* towers */
 for(let i=0;i<VW/17+1;i++){const x=i*17-Math.floor(r()*6),w=11+Math.floor(r()*8),mid=Math.abs(x-ox)/VW,h=VH*(.1+mid*.75+r()*.16),y=Math.round(VH-h),c=r();px(x,y,w,VH,'#2a1250');px(x+w-3,y,3,VH,'#1d0b3c');px(x,y,w,2,c<.33?'#ff4fa8':c<.66?'#4fe0ff':'#ffd766');if(c<.5)px(x+(w>>1),y-7,1,7,'#ffd766');for(let a=y+5;a<VH;a+=4)for(let b=x+2;b<x+w-3;b+=3)if(r()<.55)px(b,a,2,2,r()<.7?'#ffcf6a':r()<.5?'#ff7ac0':'#8ff0ff')}
}];
const jag=(n,k)=>Math.abs(Math.sin(n*12.9898+k)*43758.5453)%1;
function bake(){
 ox=Math.round(VW/2)+2;oy=Math.round(VH/2)+26;const r=rngOf(11);
 const st=S.st||0,c0=THEME[st];space=canvas(VW,VH);g=space.getContext('2d');SKY[st](r);
 room=canvas(VW,VH);g=room.getContext('2d');
 /* hull below */
 box(X0,Y0,-12,X1-X0,Y1-Y0,12,...c0.hull);for(let i=0;i<9;i++){faceL(X0+6+i*20,X0+17+i*20,Y1,-9,-4,'#3a415a');faceL(X0+7+i*20,X0+10+i*20,Y1,-8,-5,i%3?'#ffc531':'#f23d2c')}
 for(let i=0;i<3;i++){const[a,b]=P(X1,-20+i*24,-8);disc(a,b,5,'#2c2545',.9);disc(a+1,b,3,'#62e0e8',.9)}
 /* worn checkerboard */
 for(let i=0;i<(X1-X0)/8;i++)for(let j=0;j<(Y1-Y0)/8;j++){const x=X0+i*8,y=Y0+j*8,o=(i+j)%2,q=r();top(x,y,8,Math.min(8,Y1-y),0,o?(q<.15?c0.fl[1]:c0.fl[0]):(q<.2?c0.fl[4]:c0.fl[3]));if(q<.07&&st<2)line(P(x+1,y+2),P(x+5,y+6),o?c0.fl[2]:c0.fl[5]);if(st===2&&!o)poly([P(x+4,y+2),P(x+6,y+4),P(x+4,y+6),P(x+2,y+4)],'#d9a63a')}
 line(P(X0,Y1),P(X1,Y1),c0.edge);line(P(X1,Y0),P(X1,Y1),c0.edge);
 /* back wall with a window, side wall with the door */
 faceL(X0,X1,Y0,0,WH,c0.w[0]);faceR(Y0,Y1,X0,0,WH,c0.w[1]);
 faceL(X0,X1,Y0,0,12,c0.dado[0]);faceR(Y0,Y1,X0,0,12,c0.dado[1]);faceL(X0,X1,Y0,12,14,c0.trim[0]);faceR(Y0,Y1,X0,12,14,c0.trim[1]);
 for(let x=X0+23;x<X1;x+=23){line(P(x,Y0,14),P(x,Y0,WH),c0.seam[0]);for(const z of[18,WH-4])px(...P(x-3,Y0,z).map(Math.round),1,1,c0.riv)}for(let y=Y0+19;y<Y1;y+=19)line(P(X0,y,14),P(X0,y,WH),c0.seam[1]);
 for(let i=0;i<16;i++){const x=X0+4+r()*170,z=20+r()*30;faceL(x,x+2+r()*3,Y0,z-5-r()*8,z,c0.stain)}
 line(P(X0,Y0,WH),P(X1,Y0,WH));line(P(X0,Y0,WH),P(X0,Y1,WH));line(P(X1,Y0,0),P(X1,Y0,WH));line(P(X0,Y1,0),P(X0,Y1,WH));line(P(X0,Y0,0),P(X0,Y0,WH));
 faceL(X0,X1,Y0,WH-3,WH,c0.ledge[0]);faceR(Y0,Y1,X0,WH-3,WH,c0.ledge[1]);
 faceL(-80,2,Y0,20,48,'#7d8fa0');g.globalCompositeOperation='destination-out';for(const[a,b]of[[-78,-53],[-50,-27],[-24,0]])faceL(a,b,Y0,22,46,'#000');g.globalCompositeOperation='source-over';
 for(const a of[-78,-50,-24]){line(P(a+3,Y0,44),P(a+12,Y0,44),'#d9f4ff');line(P(a+3,Y0,43),P(a+3,Y0,36),'#d9f4ff')}
 /* door */
 faceR(9,36,X0,0,42,'#7d8fa0');faceR(11,34,X0,0,40,INK);faceR(11,21,X0,0,40,'#3a415a');faceR(21,34,X0,0,40,'#120d2b');faceR(20,21,X0,0,40,'#ffc531');for(let z=2;z<40;z+=8)faceR(11,20,X0,z,z+3,'#ffc531');px(...P(X0,38,26).map(Math.round),2,4,'#8fe04e');
 faceR(-28,-12,X0,18,44,'#fff6e4');faceR(-26,-14,X0,20,42,'#f23d2c');{const[a,b]=P(X0,-20,31);ell(a,b-3,5,3,'#e8993c');px(a-5,b,11,1,'#8fe04e');px(a-5,b+1,11,2,'#5a2c17');px(a-5,b+3,11,2,'#e8993c')}
 /* kitchen belt, grill and hood */
 box(-74,-33,0,120,12,15,'#4a4468','#9fb0bd','#7d8fa0');for(let i=0;i<10;i++)faceL(-70+i*12,-66+i*12,-21,3,11,i%4===1?'#a3562c':'#7d8fa0');
 box(52,-33,0,34,14,17,'#3a3350','#c2ccd4','#94a3b0');top(55,-31,28,10,17,'#241d38');for(let i=0;i<5;i++)line(P(57+i*6,-30,17),P(57+i*6,-22,17),'#f2582c');faceL(56,66,-19,4,12,'#f2582c');faceL(58,64,-19,6,10,'#ffc531');
 box(62,-34,42,26,10,9,'#b9c5cd','#94a3b0','#73819a');for(const[a,c]of[[58,'#7a3f22'],[67,'#8a4a28'],[76,'#7a3f22']]){const[x,y]=P(a+2,-26,18);ell(x,y,4,2,c)}
 /* one puddle, for authenticity */
 if(!st){const[a,b]=P(80,14);ell(a,b,8,3,'#5fd0c4');ell(a-2,b-1,4,1,'#c9fff4')}
 if(st===1){ /* snow on every ledge, icicles under the hull, drifts by the door */
  for(let x=X0;x<X1;x+=2){const h=1+jag(x,1)*3;faceL(x,x+2,Y0,WH,WH+h,'#fff');if(jag(x,4)<.3)faceL(x,x+1,Y0,WH-3-jag(x,5)*7,WH-3,'#e8f7ff')}for(let y=Y0;y<Y1;y+=2)faceR(y,y+2,X0,WH,WH+1+jag(y,2)*3,'#dcebf5');
  for(let x=X0+1;x<X1;x+=3){const h=2+jag(x,7)*9;poly([P(x,Y1,-12),P(x+2.4,Y1,-12),P(x+1.2,Y1,-12-h)],x%2?'#c9e8f8':'#f2fbff')}for(let y=Y0+1;y<Y1;y+=3){const h=2+jag(y,9)*9;poly([P(X1,y,-12),P(X1,y+2.4,-12),P(X1,y+1.2,-12-h)],'#a9d0e8')}
  for(const[x,y,w]of[[X0+7,40,14],[X0+5,5,9],[X1-9,Y1-5,12],[X1-4,-6,8],[-30,Y1-3,10]]){const[a,b]=P(x,y);ell(a,b,w,w*.42,'#c3dcee');ell(a-1,b-1,w-1,w*.4,'#fff')}
  for(const[a,b]of[[-78,-53],[-50,-27],[-24,0]]){for(let k=0;k<7;k++){faceL(a+k,a+k+1,Y0,22,29-k,'#eaf6fd');faceL(b-1-k,b-k,Y0,22,28-k,'#eaf6fd')}}}
 if(st===2){ /* gold in the corners, a curtain by the door, and nobody asked for either */
  for(let x=X0+11;x<X1;x+=23)if(x<-86||x>56){const[a,b]=P(x,Y0,34);poly([[a,b-6],[a+4,b+2],[a,b+10],[a-4,b+2]],'#a0508f');poly([[a,b-3],[a+2,b+2],[a,b+6],[a-2,b+2]],'#ffd766')}
  for(const y of[5,36])for(let k=0;k<6;k++)faceR(y+k-1,y+k,X0,0,43,k%2?'#8e1430':'#c9203f');faceR(4,42,X0,41,46,'#c9203f');for(let y=4;y<42;y+=4)faceR(y,y+2,X0,39,41,'#ffd766')}
}
const SPR={};
[['#f2f6f7','#f23d2c','#b8231a','#ff7a5e','#c2ccd4','#94a3b0'],['#ffffff','#2f7fc0','#225f96','#8fd0f5','#d3e6f2','#a9c9de'],['#ffe9b8','#241a36','#17101f','#ffd766','#ffd766','#c98f22']].forEach((C,st)=>SPR['counter'+(st||'')]=sprite(190,120,50,38,()=>{box(-44,-10,0,126,11,17,C[0],C[1],C[2]);for(let i=0;i<10;i++)faceL(-42+i*12.6,-39+i*12.6,1,2,14,C[3]);faceL(-44,82,1,14,17,C[4]);faceR(-10,1,82,14,17,C[5]);if(st===1)for(let x=-43;x<82;x+=3)if(jag(x,3)<.6)faceL(x,x+2,1,14-jag(x,6)*5,14,'#fff');
 box(-36,-8,17,12,7,8,'#3fb3a2','#2b8a80','#1f6f6a');faceL(-34,-27,-1,20,23,'#bfffe0');const[a,b]=P(70,-4,17);ell(a,b,9,4,'#c2ccd4');ell(a,b-1,7,3,'#f2f6f7');for(const[x,c]of[[-16,'#f23d2c'],[-11,'#ffc531']]){const[m,n]=P(x,-5,17);px(m-1,n-7,4,8,c);px(m,n-10,2,3,c);px(m-1,n-7,1,7,'#fff6e4')}},1,PAD));
[['#b8231a','#fff6e4','#ffe2b0'],['#2f7fc0','#fff','#e3f2fb'],['#c98f22','#2f8f5a','#257a4b']].forEach((C,st)=>SPR['table'+(st||'')]=sprite(52,50,26,40,()=>{ell(26,41,8,3,'#5d6b80');px(25,20,3,21,'#c2ccd4');px(27,20,1,21,'#7d8fa0');ell(26,22,17,7,C[0]);ell(26,20,17,7,C[1]);ell(26,20,14,5.4,C[2]);
 if(st===2){px(19,17,4,5,'#fff');px(20,18,2,2,'#e0283a');px(23,18,4,5,'#fff');px(24,19,2,2,INK);for(const[x,y,n,c]of[[31,19,4,'#e0283a'],[35,21,2,'#4fe0ff'],[29,23,3,'#ffd766']])for(let i=0;i<n;i++){px(x,y-i*2,5,2,c);px(x,y-i*2+1,5,1,shade(c,.7))}}
 else{px(30,13,4,7,st?'#58b4ea':'#f23d2c');px(30,11,4,2,'#fff6e4');px(18,17,5,3,'#3fb3a2')}},1,PAD));
SPR.rep=[0,1,2].map(f=>sprite(52,70,26,56,()=>{box(-6,-8,0,11,16,36,'#c2ccd4','#7d8fa0','#94a3b0');faceR(-6,6,5,12,32,INK);faceR(-5,5,5,13,31,f?f>1?'#5dffe0':'#2fb8a8':'#123a46');if(f)for(let i=0;i<5;i++)faceR(-4+i*2,-3+i*2,5,13,31,(i+f)%2?'#c9fff4':'#2fb8a8');faceR(-5,5,5,12,14,'#f2f6f7');faceR(-6,6,5,4,9,'#f23d2c');faceR(-5,-3,5,5.5,7.5,f?'#8fe04e':'#ffc531');faceR(-6,6,5,33,35,f?'#8dffe0':'#3f7f8a')},1,PAD));
[['#8e1d18','#f23d2c','#ff9d88','#c2ccd4'],['#b4cfe0','#fff','#fff','#8fb0c6'],['#6e1440','#c9203f','#ff7a9a','#ffd766']].forEach((C,st)=>SPR['stool'+(st||'')]=sprite(24,30,12,26,()=>{ell(12,26,6,2,'#5d6b80');px(11,12,3,14,C[3]);ell(12,13,8,3,C[0]);ell(12,11,8,3,C[1]);px(8,9,5,1,C[2]);if(st===1)for(let i=0;i<7;i++)px(4+i*2.5,13+(i%2),2,2,i%2?'#dcebf5':'#fff')},1,PAD));
SPR.plant=sprite(30,46,15,42,()=>{for(const[a,b,c]of[[4,12,'#5fae3b'],[10,4,'#86d04e'],[20,7,'#5fae3b'],[25,16,'#8a7a3a'],[14,14,'#86d04e']]){line([15,32],[a,b],c);line([16,32],[a+1,b],c);disc(a,b,3,c,.7)}box(-5,-5,0,10,10,10,'#8a4a2a','#ffc531','#d99a12')},1,PAD);
SPR.bucket=sprite(18,18,9,15,()=>{for(let i=0;i<9;i++)px(3+(i>>2),5+i,12-(i>>2)*2,1,i%4?'#c2ccd4':'#94a3b0');ell(9,5,6,2,'#5fd0c4')},1,PAD);
/* a small pine, a snowman in a paper hat, a golden palm and a one-armed bandit */
SPR.plant1=sprite(34,56,17,52,()=>{for(let k=0;k<4;k++)for(let y=0;y<13;y++){const w=Math.round((4+k*3.2)*(y/13)+1),Y=2+k*9+y;px(17-w,Y,w*2+1,1,y<3?'#f6fbff':y>10?'#1f5f4a':'#2f8a62');if(y===12)for(let x=-w;x<w;x+=4)px(17+x,Y-1,2,1,'#fff');px(17+Math.round(w*.4),Y,Math.ceil(w*.6)+1,1,y<3?'#cfe3f0':'#1f6b4c')}px(16,47,3,4,'#6b3a22');box(-5,-5,0,10,10,6,'#8a4a2a','#2f7fc0','#225f96')},1,PAD);
SPR.bucket1=sprite(30,50,15,46,()=>{ell(15,38,11,9,'#fff');ell(19,39,7,8,'#cfe3f0');ell(15,25,8,7,'#fff');ell(18,26,5,6,'#cfe3f0');ell(15,14,6,6,'#fff');ell(17,15,4,5,'#dcebf5');px(13,12,2,2,INK);px(18,12,2,2,INK);px(16,15,7,2,'#ff8a2a');px(12,18,6,1,INK);for(const y of[23,27,36])px(16,y,2,2,INK);px(9,4,12,5,'#fff');px(9,7,12,2,'#f23d2c');px(8,20,14,3,'#f23d2c');px(19,22,3,7,'#b8231a');line([7,25],[0,19],'#6b3a22');line([23,25],[29,18],'#6b3a22')},1,PAD);
SPR.plant2=sprite(38,56,19,52,()=>{for(let i=0;i<9;i++)px(17+Math.round(Math.sin(i*.5)),44-i*3,4,3,i%2?'#d99a12':'#ffc531');for(const[a,b]of[[-1,-.2],[-.8,-.8],[0,-1],[.8,-.8],[1,-.2],[-.9,.3],[.9,.3]])for(let k=0;k<15;k++){const x=19+a*k*1.15,y=18+b*k*.75+k*k*.045;px(Math.round(x),Math.round(y),3,2,k%3?'#ffd766':'#c98f22')}disc(17,20,2,'#b8231a');disc(21,21,2,'#b8231a');box(-5,-5,0,10,10,8,'#3a1740','#8e1430','#6e1028')},1,PAD);
SPR.bucket2=[0,1,2].map(f=>sprite(40,66,20,58,()=>{box(-7,-7,0,13,13,15,'#ffd766','#c9203f','#8e1430');box(-7,-7,15,13,13,15,'#ffd766','#e0283a','#a0162c');faceL(-5,4,6,18,27,INK);for(let i=0;i<3;i++){faceL(-4.6+i*3,-2.2+i*3,6,18.6,26.4,'#fff6e4');faceL(-4+i*3,-2.8+i*3,6,21,24,['#f23d2c','#ffc531','#8fe04e'][(i*2+f)%3])}faceL(-6,5,6,8,12,'#ffd766');faceL(-4,3,6,9,11,INK);box(-5,-5,30,9,9,5,f%2?'#fff0a8':'#ffc531');line(P(6,0,16),P(9,0,24),'#c2ccd4');const[a,b]=P(9,0,26);disc(a,b,2,'#f23d2c')},1,PAD));
const sp=n=>SPR[n+(S.st||'')]||SPR[n];
const put=(s,x,y,z=0,flip)=>{const[a,b]=P(Math.round(x),Math.round(y),z),X=Math.round(a),Y=Math.round(b);if(flip){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(s,-s.ax-1,Y-s.ay);g.restore()}else g.drawImage(s,X-s.ax,Y-s.ay)};
function bubble(x,y,w,h){px(x-1,y+1,w+2,h-2,INK);px(x+1,y-1,w-2,h+2,INK);px(x,y,w,h,INK);px(x+1,y+1,w-2,h-2,'#fff6e4');px(x+w/2-2,y+h-1,4,2,'#fff6e4');px(x+w/2-3,y+h,1,2,INK);px(x+w/2+2,y+h,1,2,INK);px(x+w/2-1,y+h+1,2,2,INK)}
const facing=p=>{const[a,b]=p.dir||[1,0];return{back:a-b<-.01?a<0:b<0,flip:Math.abs(b)>Math.abs(a)}};/* +x front, -x back, +-y mirrored */
const HEAD={Babe:50,Vex:66,Maw:42,Lull:54,Echo:50,Sniff:56,Hauler:44,Gloop:34,Quill:54,Zib:46,Unit:54,Flurf:56,Drift:58,Vant:54,Morrow:40,Skrit:44};
/* her entrance, for both looks: is it on, how far the lights are down, and where the ship is */
const vexScene=()=>!!(D&&phase==='day'&&(D.vex&&D.vex.scene||D.honor)),vexGlow=()=>{const q=D.honor,t=q?q.t:D.vex.t,end=q?HONOR:SCENE;return calm?1:clamp(Math.min(t/1.2,(end-t)/.8),0,1)},
 /* who has the floor, and whether the clan should be bowing yet */
 vexStar=()=>(D.honor||D.vex).p,vexBow=()=>!!D.honor||D.vex.t>DOCK+1,
 moorShip=()=>{const v=D&&phase==='day'&&D.vex,here=v&&D.ppl.includes(v.p)&&v.p.st!=='out';FLEET.moor(here?v.scene&&!D.honor&&!calm?clamp(v.t/DOCK,0,1):1:null,calm&&berth()!==null?1:berth())};
/* she is not there until her ship is; and every sister in the room kneels once she is */
const unseen=p=>!!(p.vex&&D.vex&&D.vex.p===p&&D.vex.scene&&D.vex.t<LAND),kneels=p=>sisOf(p)>=0&&p.st!=='out'&&vexScene()&&vexBow(),
 sisterIn=n=>D.ppl.some(p=>sisOf(p)===n&&p.st!=='out');
const litN=t=>S.gear.neon||calm||!(Math.sin(t*23)>.2&&Math.sin(t*3.1)>.1)?1:0;
let clock=0;
const cookX=()=>D&&D.honor?0:D&&phase==='day'&&live1()[0]?clamp(-70+live1()[0].u*112,-34,46):clock%16<8?-10:30;
let ckx=0,ckT=0;
function miniTrays(f){if(D)for(const t of D.trays)if(!t.fly&&!t.hood)f(-70+t.u*110,t)}
/* how far down he is: quickly into the bow and out of it again */
const bowK=()=>D&&D.bow>0?clamp(Math.min(BOW-D.bow,D.bow)/.35,0,1):0;
/* drawn after the counter: everything above his hips, tipped over the front of it, and the sign swinging below */
function bowOver(){
 const k=bowK(),c=cook(0,!!S.perk.collar,false),H=c.ay-10,[a,b]=P(ckx,-15),[u,v]=P(ckx,-9,21),x=Math.round(a+(u-a)*k),y=Math.round((b-10)+(v-(b-10))*k),q=-1.95*k;
 g.save();g.translate(x,y);g.rotate(q);g.drawImage(c,0,0,c.width,H,-c.ax,-H,c.width,H);g.restore();
 if(S.shame&&k>.5){const nx=Math.round(x+22*Math.sin(q)),ny=Math.round(y-22*Math.cos(q));line([nx-2,ny],[nx-9,ny+7],INK);line([nx+2,ny],[nx+9,ny+7],INK);px(nx-13,ny+7,26,11,INK);px(nx-12,ny+8,24,9,'#fff6e4');for(const[i,j,w]of[[-9,10,18],[-10,13,8],[0,13,10],[-7,15,13]])px(nx+i,ny+j,w,1,'#c9143c')}}
/* the wronged sister or Mei steps up to the counter, points at the cook and hangs the plaque */
function shameAdmin(){
 const q=D&&D.pun;if(!q)return;
 const p=q.p,e=q.ph==='intro'?clamp(q.t/.35,0,1):1,u=e*e*(3-2*e),x=ckx+36-8*u,y=-1;
 const sp=p.vex?vexS(false,0,0,0,false,true):person('Babe',p.v,false,0,0,false,true);
 put(sp,x,y,0,true);
}
/* what the place earned: a pennant for each finished season, the last nine, coloured by its title, a star on a career stop. Then the lanterns over the windows */
const PENN=['#94a3b0','#c9803f','#e4edf2','#ffc531','#8dffe0'];
function doneUp(t){
 wall().slice(-9).forEach((q,i)=>{const x=5+i*9;poly([P(x,Y0,WH-1),P(x+7,Y0,WH-1),P(x+3.5,Y0,WH-8)],INK);poly([P(x+1,Y0,WH-1.5),P(x+6,Y0,WH-1.5),P(x+3.5,Y0,WH-6.6)],PENN[q.r]);if(q.c)px(...P(x+3.5,Y0,WH-3).map(Math.round),2,2,'#f23d2c')});
 if(S.reno)for(let i=0;i<10;i++){const x=-86+i*9,z=x=>WH-3-3*Math.abs(Math.sin((x+86)/27*Math.PI)),[a,b]=P(x+4,Y0,z(x+4));line(P(x,Y0,z(x)),P(x+9,Y0,z(x+9)),INK);const c=['#ffc531','#ff8a4a','#8dffe0'][i%3],lit=calm||(Math.floor(t*2)+i)%4;px(Math.round(a)-2,Math.round(b),5,6,INK);px(Math.round(a)-1,Math.round(b)+1,3,4,lit?c:shade(c,.6))}}
function jukebox(t){const x=-40,y=31;box(x,y,0,13,9,20,'#ff8a4a','#c9143c','#8e1030');faceL(x+2,x+11,y+9,11,18,'#241a36');const k=calm?0:Math.floor(t*3);for(let i=0;i<4;i++)faceL(x+2.5+i*2.2,x+4+i*2.2,y+9,11.5,13+(k*7+i*5)%5,['#ffd84a','#8dffe0','#ff8a4a','#c779ff'][(i+k)%4]);faceL(x+2,x+11,y+9,3,9,'#ffc531');for(let i=0;i<3;i++)faceL(x+3,x+10,y+9,4+i*2,5+i*2,'#8e1030');
 if(D&&phase==='day'&&!calm){const u=(t*.5)%1,[a,b]=P(x+6,y+4,24+u*14),X=Math.round(a+Math.sin(u*9)*3),Y=Math.round(b);px(X,Y,1,5,'#fff6e4');px(X-2,Y+4,3,2,'#fff6e4');px(X,Y,3,1,'#fff6e4')}}
function goldCounter(){box(-44,-10,14,126,11,3,'#ffe27a','#ffc531','#c98f22');for(let i=0;i<10;i++)faceL(-42+i*12.6,-39+i*12.6,1,2,13,'#ffc531');faceL(-44,82,1,0,1.6,'#c98f22');if(!calm){const u=(clock*.25)%1;if(u<.6)faceL(-44+u*200,-40+u*200,1,14,17,'#fffbe0')}}
function drawDiner(){
 g=vg;ox=Math.round(VW/2)+2;oy=Math.round(VH/2)+26;const t=calm?0:clock;g.drawImage(space,0,0);moorShip();
 const st=S.st||0;if(st!==1)for(let i=0;i<14;i++)if((t*1.3+i)%4<.4)px((i*137)%VW,(i*59)%VH,2,1,'#fff');
 for(const q of FLEET.traffic(t,st,VW)){if(calm&&!q.still)continue;const c=FLEET.image(q.kind,q.f,q.k,q.dim||0);g.save();g.translate(Math.round(q.x),Math.round(VH*q.y));if(q.dir>0)g.scale(-1,1);g.drawImage(c,-(c.width>>1),-(c.height>>1));g.restore()}
 if(st===1)for(let i=0;i<70;i++){const k=jag(i,3),q=(t*(7+k*9)+jag(i,8)*VH)%VH;px(Math.round((jag(i,1)*VW+Math.sin(t*.8+i)*5+t*4)%VW),Math.round(q),k>.6?2:1,k>.6?2:1,'#fff')}
 g.drawImage(room,0,0);
 if(st===2){const on=i=>(Math.floor(t*4)+i)%3?'#ffd766':'#fff8d8';for(let i=0;i<23;i++){const[a,b]=P(X0+4+i*8,Y0,WH+1);px(Math.round(a),Math.round(b)-1,2,2,on(i))}for(let i=0;i<9;i++){const[a,b]=P(X0,Y0+4+i*8.5,WH+1);px(Math.round(a),Math.round(b)-1,2,2,on(-i+9))}}
 /* neon */
 {const on=litN(t),w=(s,u,z,c)=>{for(const ch of s){const m=GL[ch];for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+m[j]>>(2-i)&1)faceL(u+i*2,u+i*2+2,Y0,z-j*2-2,z-j*2,ch==='R'&&!on?'#7a3a3a':c);u+=8}};
  faceL(4,54,Y0,21,49,'#3a2148');w('ZERO-G',6,47,'#8dffe0');w('GRILL',9,34,'#ffd84a');for(let i=0;i<9;i++)faceL(7+i*5,9+i*5,Y0,22,23.4,(Math.floor(t*3)+i)%3?'#f23d2c':'#fff0a8')}
 doneUp(t);
 for(let i=0;i<20;i++){const x=-74+((i*6+(D&&phase==='day'&&D.run?t*6:0))%120);line(P(x,-32,15),P(x,-22,15),'#2c2545')}
 miniTrays((x,tr)=>{const[a,b]=P(x,-27,15);ell(a,b,7,3,'#f2f6f7');ell(a,b-1,5,2,'#e0943b');tr.lay.forEach((i,k)=>px(Math.round(a)-5,Math.round(b)-3-k*2,11,2,{patty:'#6b3319',cheese:'#ffc42e',lettuce:'#78d043',tomato:'#f2442f',sauce:'#e62a1a',house:'#f49a6c',mustard:'#eebc00',onion:'#f9e9ff',pickle:'#9ccb3a',bacon:'#b5271f',jelly:'#c779ff',frost:'#58b4ea',truffle:'#8a6a4c',top:'#e8993c'}[i]))});
 if(!calm)for(let i=0;i<5;i++){const q=(t*.5+i*.2)%1,[a,b]=P(60+i*5,-26,18+q*22);disc(a,b,1+q*3,q<.5?'#ffd9b8':'#f5b596')}
 const it=[];ckx+=(cookX()-ckx)*.06;
 it.push([-30,()=>{if(!(D&&D.bow>0))put(cook(D&&D.act>0?1:0,!!S.perk.collar,!!S.shame&&!(D&&D.pun&&D.pun.ph==='intro')),ckx,-15)}],[20.7,()=>{if(D&&D.bow>0)bowOver()}],[20.8,()=>{if(D&&D.pun)shameAdmin()}],[20,()=>put(sp('counter'),0,0)],...(S.reno>2?[[20.1,goldCounter]]:[]),...(S.reno>1?[[25,()=>jukebox(t)]]:[]),[20.5,counterBags],[-60,()=>put(sp('plant'),-82,-24)],[-55,()=>cabLive()],[96,()=>put(st===2?SPR.bucket2[calm?0:Math.floor(t*3)%3]:sp('bucket'),80,12)]);
 for(const[x,y]of[[22,35],[62,35]])it.push([x+y,()=>put(sp('table'),x,y)],[x+y-14,()=>put(sp('stool'),x-13,y-2)],[x+y+15,()=>put(sp('stool'),x+14,y+1)]);
 if(D)for(const p of D.ppl)if(!unseen(p)&&!(D.pun&&D.pun.p===p))it.push([p.y>6?Math.max(p.x+p.y+20,20.8+(p.x+p.y+200)*.001):p.x+p.y,()=>{const{back,flip}=facing(p),o=partyPose(p),x=p.x+(o?o.sway:0),y=p.y-(o?o.sway:0),[a,b]=P(p.x,p.y);const fl=p.kind==='Drift';ell(Math.round(a),Math.round(b),8,3,th().shade);put(p.vex?vexS(back,Math.floor(p.f/1.2)%4,p.food,p.bare):p.hood?hoodS(back,Math.floor(p.f/2)%4,p.food&&!!p.wish.sh):person(p.kind,p.v,back,fl?Math.floor(t*3+p.id)%4:Math.floor(p.f)%4,p.food,kneels(p)),x,y,(fl?3+Math.round(Math.sin(t*2+p.id)*1.5):0)+(o?Math.round(o.lift+o.sq*20):0),o&&o.flip?!flip:flip);if(p.food&&p.bag&&!(p.hood&&p.wish.sh)&&!kneels(p))drawBag(p.bag,a+((o&&o.flip?!flip:flip)?-11:11),b-(52-HELD[p.kind])+(p.bag.clan?CBH:BAGH)[p.bag.n]*.6-(o?Math.round(o.lift):0),PACK,1)}]);
 /* her crimson banner, once you are a friend of the clan */
 if(S.perk.vex){faceL(63,77,Y0,13,46,'#8e1030');faceL(63,77,Y0,44,46,'#ffd766');faceL(65,75,Y0,16,42,'#c9143c');faceL(68,72,Y0,23,36,'#1d1730');faceL(66,74,Y0,28,31,'#1d1730')}
 it.sort((a,b)=>a[0]-b[0]);for(const q of it)q[1]();
 if(vexScene()){const k=vexGlow();g.globalAlpha=.8*k;g.globalCompositeOperation='multiply';px(0,0,VW,VH,'#8a2a52');g.globalCompositeOperation='source-over';g.globalAlpha=1;
  /* the clan bows, and she stays in the light. At the collar the cook does too, with the counter in front of whoever is behind it */
  const p=vexStar(),{back,flip}=facing(p),her=()=>{if(!unseen(p))put(vexS(back,Math.floor(p.f/1.2)%4),p.x,p.y,0,flip)},behind=D.honor&&p.y<0;
  if(D.honor){put(cook(0),ckx,-15);if(behind)her();put(sp('counter'),0,0)}
  /* two of the clan attend her, unless that sister is already in the room */
  for(const[i,x,y]of[[0,-32,13],[1,5,13]]){if(sisterIn(i+1))continue;const c=person('Babe',[.5,.84][i],false,0,0,vexBow()),[a,b]=P(x,y);g.save();g.translate(Math.round(a),Math.round(b));g.scale(i?-1:1,1);g.globalAlpha=k;g.drawImage(c,-c.ax,-c.ay);g.restore();g.globalAlpha=1}
  if(!behind)her()}
 if(!calm&&!st){const q=(t*.8)%1,[a,b]=P(80,12,54*(1-q*q)+8);px(Math.round(a),Math.round(b),1,3,'#8ff0e4')}
 if(D)for(const p of D.ppl){if(unseen(p))continue;const[a0,b0]=P(p.x,p.y),a=Math.round(a0),b=Math.round(b0)-HEAD[p.vex?'Vex':p.kind]+(kneels(p)?11:0);
  if(heelLit(p)){const[x,y]=P(p.x,p.y),X=Math.round(x),Y=Math.round(y);for(const s of[-1,1])for(const[x1,y1,x2,y2]of[[9,-3,15,-7],[10,1,17,1],[8,4,13,9]]){const a=[X+s*x1,Y+y1],b=[X+s*x2,Y+y2];for(const d of[-1,1]){line([a[0],a[1]+d],[b[0],b[1]+d],INK)}line(a,b,'#ffd766')}}
  const left=patOf(p);if(p.mt>0){bubble(a-9,b-20,20,18);g.drawImage(ico[p.mood],a-7,b-19)}else if(left!=null){px(a-8,b-4,16,4,INK);const f=clamp(left,0,1);px(a-7,b-3,Math.ceil(14*f),2,f>.5?'#8fe04e':f>.25?'#ffc531':'#f23d2c')}}
 if(phase==='night'){g.globalCompositeOperation='multiply';px(0,0,VW,VH,'#a58fc4');g.globalCompositeOperation='source-over'}
}

/* ---------- layout: the diner, and the belt close-up ---------- */
let RD={x:0,y:0,w:1,h:1},RB={x:0,y:0,w:1,h:1},BG=null,DPR=1,bv=canvas(1,1),bx,laySig='',bbg=null;
function fit(){
 const r=$('stage').getBoundingClientRect();DPR=devicePixelRatio||1;const w=Math.max(1,Math.round(r.width*DPR)),h=Math.max(1,Math.round(r.height*DPR)),sig=[w,h,phase,look,S.day>=3,S.day>=5,lanes(),S.grill,S.fries,S.drinks,S.plates,S.oven,S.shake,S.st,S.gear.prep].join();
 if(sig===laySig)return;laySig=sig;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const play=phase==='day',slim=innerWidth<=860,cut=play?Math.round(h*(slim?((S.drinks||S.oven||S.shake)&&(S.grill||S.fries)?.24:S.grill||S.fries||S.drinks||S.oven||S.shake?.27:.35):.4)):Math.round(h*.57);
 if(play||!slim){RD={x:0,y:0,w,h:cut};RB={x:0,y:cut,w,h:h-cut}}else{const c=Math.round(w*.56);RD={x:0,y:0,w:c,h};RB={x:c,y:0,w:w-c,h}}
 const kf=Math.min(RD.w/250,RD.h/176);KD=look==='modern'?kf*(play?1.14:1.04):Math.max(1,Math.round(kf));VW=Math.ceil(RD.w/KD);VH=Math.ceil(RD.h/KD);view=canvas(VW,VH);vg=view.getContext('2d');if(look!=='modern')bake();
 /* close-up */
 const L=lanes(),ids=[...open4(S.day),'top'],kit=[];if(S.grill){for(let q=0;q<4;q++)kit.push({k:'g',q});for(let q=0;q<2;q++)kit.push({k:'h',q})}if(S.fries)kit.push({k:'f',q:0},{k:'f',q:1},{k:'t'},...SAUCES.map(i=>({k:'s',i})));if(S.drinks)kit.push(...DRINKS.map((i,q)=>({k:'d',q,dk:i})),{k:'i',i:'ice'});if(S.shake)kit.push(...FLAVS.map((fl,q)=>({k:'u',q,fl})),{k:'m',q:'m'});if(S.plates)kit.push({k:'w'},{k:'p'});if(S.oven)kit.push({k:'o',q:0},{k:'o',q:1});const kn=kit.length;if(S.gear.prep&&play)kit.push({k:'b'});/* rows are counted without the prep board: it fills a gap and never costs the bins their size */const tall=play&&RB.h/RB.w>.85,LH=tall?98:66,kr=!kn?+!!kit.length:tall?kn<=6?1:Math.ceil(kn/(kn>18||kn===13||kn===14?7:kn>15||kn===11||kn===12?6:5)):RB.w/DPR<980&&kn>10?2:1,KH=34;let rows=1,K,W,HH,bw;
 if(play){for(rows=1;rows<3;rows++){const c=Math.ceil(ids.length/rows),nh=rows*36+kr*KH+L*LH+6,mw=tall?Math.max(S.drinks+S.fries+S.oven+S.shake>1?206:S.fries||S.drinks||S.oven||S.shake?186:150,c*30):Math.max(218,c*42);K=Math.min(RB.h/nh,RB.w/mw);if(rows===2||!tall&&RB.w/(c*42)>=RB.h/nh*.8)break}rows=Math.min(rows,2)}else K=Math.min(RB.h/104,RB.w/92);
 K=look==='modern'?K:Math.max(1,Math.floor(K+.12));W=Math.ceil(RB.w/K);HH=Math.ceil(RB.h/K);
 const c=Math.ceil(ids.length/rows);bw=Math.min(56,Math.floor((W-4)/c));const bh=36,by=HH-rows*bh-1,bins=ids.map((i,n)=>{const ro=Math.floor(n/c),cnt=Math.min(c,ids.length-ro*c);return{i,x:Math.round((W-bw*cnt)/2)+(n%c)*bw,y:by+ro*bh,w:bw,h:bh}});
 const ct=by-kr*KH,kc=Math.ceil(kit.length/Math.max(1,kr)),kw=Math.min(50,Math.floor((W-4)/Math.max(1,kc)));kit.forEach((q,n)=>{const ro=Math.floor(n/kc),cnt=Math.min(kc,kit.length-ro*kc);Object.assign(q,{x:Math.round((W-kw*cnt)/2)+(n%kc)*kw,y:ct+ro*KH,w:kw,h:KH,ro})});bins.forEach((b,n)=>b.ro=kr+Math.floor(n/c));
 const lh=ct/L,ys=[...Array(L)].map((_,l)=>Math.round(ct-lh*l-Math.max(11,tall?(lh-LH)/2+12:(lh-58)/2)));
 BG={K,W,H:HH,bins,kit,ys,by:ct,tall,row:(tall?14.5:20)*DPR/K,tw:(tall?92:124)*DPR/K,hero:!play};BG.row=Math.min(BG.row,(lh-6)/7.8,tall?Math.max(11.5*DPR/K,(lh-52)/(Math.max(...S.menu.map(b=>b.l.length))+2.2)):99);
 bv=canvas(W,HH);bx=bv.getContext('2d');bbg=null;
 $('upnext').style.bottom=(h-cut)/DPR+(slim?54:8)+'px';/* the closing sign sits right above the buttons, so a long message has room over it */$('shut').style.top=(slim&&innerHeight<=700?cut/DPR-54:Math.max(slim?50:58,cut/DPR-54-(slim?52:64)))+'px';const b=$('bar');b.style.top=play?(cut/DPR-54)+'px':'auto';b.style.bottom=play?'auto':'10px';
}
/* a tray rolls in quickly and only starts its slow ride once its ticket is readable */
const trayX=t=>{const s=BG.tall?22:BG.tw+34;return t.u<.2?lerp(-46,s,t.u*5):lerp(s,BG.W-44,(t.u-.2)/.8)};
/* where layer k sits, including the drop-in bounce and the zero-g exit */
function stackY(t,k){let y=TH('bun')-1;for(let i=0;i<k;i++)y+=TH(t.lay[i])-1;const a=t.an[k]??1;return y+(1-a)*(1-a)*16}
const flyT=t=>{const q=Math.max(0,t.fly);return{dx:q*q*(BG.W+40-trayX(t)),dy:Math.sin(Math.min(1,q*1.6)*1.57)*22+Math.sin(q*9)*1.5}};
function beltBg(){
 bbg=canvas(BG.W,BG.H);g=bbg.getContext('2d');const{W,H:h,ys,by}=BG;const bk=th().brick,st=S.st;px(0,0,W,h,bk[0]);for(let y=0;y<by;y+=12)for(let x=(y/12%2)*12-12;x<W;x+=24){px(x,y,23,11,bk[1]);px(x,y,23,1,bk[2]);if(st===2){poly([[x+11,y+2],[x+14,y+5.5],[x+11,y+9],[x+8,y+5.5]],'#c98f22');px(x+11,y+5,1,1,'#fff0a8')}if(st===1&&jag(x,y)<.4)px(x+2,y,Math.floor(jag(y,x)*18)+3,3,'#f2fbff')}
 const r=rngOf(4);for(let i=0;i<W/5;i++){const x=Math.floor(r()*W),y=Math.floor(r()*by);px(x,y,2+Math.floor(r()*3),4+Math.floor(r()*10),bk[3])}
 if(st===1)for(const y of ys)for(let x=0;x<W;x+=5){const k=3+Math.floor(jag(x,y)*11);poly([[x,y+15],[x+4,y+15],[x+2,y+15+k]],x%2?'#c9e8f8':'#fff')}
 for(const y of ys){px(0,y+6,W,9,'#7d8fa0');px(0,y+6,W,1,'#f2f6f7');px(0,y+13,W,2,'#454f66');for(let x=5;x<W;x+=16){disc(x,y+10,2,'#454f66');px(x,y+9,1,1,'#c2ccd4')}px(0,y-10,W,16,'#3a3350');px(0,y-11,W,1,'#f2f6f7')}
 px(0,by-1,W,h-by+1,'#5d6b80');px(0,by-1,W,2,'#f2f6f7');
}
const HOV={bin:null,tray:null};
/* the top bun bin turning over: a barrel on an axle, a mouth on two opposite sides, one with top buns and one with middle buns */
function drumFlip(b,y,p){const a=drumA(p),cx=b.x+b.w/2,R=12,hw=(b.w-8)>>1,cy=Math.round(y+12-Math.sin(Math.PI*p)*9*DRUM.lift),rest=.95,
  faces=[[D.drum?'top':'mid',rest+DRUM.dir*a],[D.drum?'mid':'top',rest+DRUM.dir*(a-Math.PI)]],diff=(u,v)=>Math.abs(Math.atan2(Math.sin(u-v),Math.cos(u-v)));
 px(b.x+3,y+9,b.w-6,9,'#120d2b');
 /* the barrel, row by row: lit from above, ribbed, open where a mouth passes */
 for(let r=-R;r<=R;r++){const al=Math.asin(-r/(R+.3)),open=faces.some(f=>diff(al,f[1])<.72),rib=[...Array(8)].some((_,k)=>diff(al,rest+DRUM.dir*a+k*Math.PI/4+.4)<.07),lit=Math.cos(al-.6);
  px(cx-hw,cy+r,hw*2,1,open?'#2c2545':lit>.9?'#f2f6f7':lit>.55?'#c2ccd4':lit>0?'#94a3b0':'#5d6b80');if(rib&&!open)px(cx-hw,cy+r,hw*2,1,'#7d8fa0');if(open){px(cx-hw,cy+r,2,1,'#94a3b0');px(cx+hw-2,cy+r,2,1,'#94a3b0')}}
 px(cx-hw,cy-R-1,hw*2,1,INK);px(cx-hw,cy+R+1,hw*2,1,INK);
 /* the buns ride in their mouth, foreshortened as it turns away */
 for(const[id,al]of faces){const k=Math.cos(al-rest);if(k<.12||Math.cos(al)<0)continue;const s=FOOD[id],sc=Math.min(.6,(b.w-8)/68),yy=cy-R*Math.sin(al)+11;
  for(let n=0;n<3;n++)g.drawImage(s,Math.round(cx-38*sc+(n-1)*3),Math.round(yy-(34*sc+n*3)*k),Math.round(76*sc),Math.max(1,Math.round(54*sc*k)))}
 /* end plates with a spoke, so you can see it turn */
 for(const x of[cx-hw-1,cx+hw]){disc(x,cy,4,INK);disc(x,cy,3,'#ffc531');const t=rest+DRUM.dir*a;for(const u of[t,t+Math.PI/2])line([x-Math.cos(u)*3,cy+Math.sin(u)*3],[x+Math.cos(u)*3,cy-Math.sin(u)*3],INK)}}
function drawBelt(){
 if(!bbg)beltBg();g=bx;const{W,H:h,ys,by,bins}=BG,t=calm?0:clock;
 if(BG.hero)return drawHero();
 g.drawImage(bbg,0,0);D.roll=(D.roll||0);const off=Math.round(D.roll)%12;
 for(const y of ys)for(let x=off-12;x<W;x+=12){poly([[x,y-10],[x+2,y-10],[x-2,y+6],[x-4,y+6]],'#544c74')}
 for(const tr of D.trays){const x=Math.round(trayX(tr)),y=ys[tr.lane];if(!tr.fly&&!tr.hood){ell(x,y+2,31,9,'#231c3a');ell(x,y,30,9,'#94a3b0');ell(x,y-2,30,9,'#f2f6f7');ell(x,y-2,26,7,'#c2ccd4');if(HOV.tray===tr){ell(x,y-2,30,9,'#8dffe0');ell(x,y-2,26,7,'#c2ccd4')}}}
 for(const tr of[...D.trays].sort((a,b)=>a.fly-b.fly)){let x=Math.round(trayX(tr)),y=ys[tr.lane]-3;const f=flyT(tr);x+=Math.round(f.dx);y-=Math.round(f.dy);
  if(!tr.hood)g.drawImage(FOOD.bun,x-37,y-34);if(tr.fr)g.drawImage(carton(tr.fr),x+46-19,y+3-44);if(tr.dr){const d=tr.dr,X=x+cupX(tr);if(d.cup){const top=Math.round(y+5-40-(1-(d.an??1))**2*14),ic=d.gi&&!calm&&d.ip<1;g.drawImage(cupS(d.cup,1,d.gi&&!ic,1),X-14,top);if(ic)iceFx(X,top+16,d)}else if(!tr.fly){ell(X,y+4,9,3,'#8dffe0');ell(X,y+4,7,2,'#3a3350')}}if(tr.sh){const m=tr.sh,X=x+cupX(tr);if(m.got)g.drawImage(cupS(P_(m.got.f[0]),1,0,1),X-14,Math.round(y+5-40-(1-(m.an??1))**2*14));else if(!tr.fly){ell(X,y+4,9,3,'#8dffe0');ell(X,y+4,7,2,'#3a3350')}}if(tr.pi){const X=x+pieX(tr);if(tr.pi.got)g.drawImage(FOOD[P_('slice')],X-Math.round(37*.72),Math.round(y+5-34*.72-(1-(tr.pi.an??1))**2*14),55,39);else if(!tr.fly){ell(X,y+4,12,4,'#8dffe0');ell(X,y+4,10,3,'#3a3350')}}tr.lay.forEach((i,k)=>g.drawImage(FOOD[lid(tr,k)],x-37+((tr.id*7+k*5)%3-1),Math.round(y-stackY(tr,k))-34));
  if(tr.off)g.drawImage(FOOD[tr.off.i],Math.round(x-37+tr.off.t*46),Math.round(y-34-30-Math.sin(tr.off.t*3)*16))}
 /* exit hatch */
 for(const y of ys){px(W-15,y-54,15,66,INK);px(W-13,y-52,13,62,'#ffc531');for(let k=-1;k<9;k++)poly([[W-13,y-52+k*9],[W,y-60+k*9],[W,y-56+k*9],[W-13,y-48+k*9]],INK);px(W-9,y-48,9,56,'#120d2b');px(W-7,y-46,7,52,'#2c2545')}
 for(const b of bins){const hi=HOV.bin===b.i,y=b.y+(hi?-1:0);px(b.x+1,y+7,b.w-2,b.h-8,INK);px(b.x+2,y+8,b.w-4,b.h-10,'#94a3b0');px(b.x+2,y+8,b.w-4,1,'#f2f6f7');px(b.x+3,y+9,b.w-6,9,'#2c2545');
  const top=b.i==='top',n=top?6:S.stock[b.i],s=FOOD[top?drumShown():b.i==='patty'&&S.grill?'patty0':b.i],sc=Math.min(.6,(b.w-8)/68),p=top&&bigOn()?drumP():1,sq=p<1?Math.abs(Math.cos(p*Math.PI)):1;
  const barrel=p<1&&!autoDrum;if(barrel)drumFlip(b,y,p);
  else for(let k=0;k<Math.min(3,Math.ceil(n/3));k++)g.drawImage(s,Math.round(b.x+b.w/2-38*sc+(k-1)*3),Math.round(y+14-34*sc*sq-k*3*sq),Math.round(76*sc),Math.max(1,Math.round(54*sc*sq)));
  if(p<1&&!barrel)for(let k=0;k<4;k++)px(b.x+4,y+4+((k*5+Math.floor(p*40))%18),b.w-8,1,'#8dffe0');
  beamIn(b.i,b.x,y,b.w,c=>{const s=FOOD[b.i==='patty'&&S.grill?'patty0':b.i];for(let k=0;k<2;k++)c.drawImage(s,Math.round(b.w/2-38*sc+(k-1)*3),Math.round(28-k*3-34*sc),Math.round(76*sc),Math.round(54*sc))});
  px(b.x+3,y+18,b.w-6,b.h-21,hi?'#8dffe0':'#fff6e4');px(b.x+3,y+b.h-3,b.w-6,1,'#d9cbbd')}
 drawKit();
 const hd=D.hand;if(hd){if(hd.prep){if(hd.moved)prepPile(g,Math.round(hd.x),Math.round(hd.y+8),1,99)}else if(SAUCE[hd.i])bottle(Math.round(hd.x),Math.round(hd.y+6),hd.i,1,level(hd.i));else if(DRINK[hd.i])g.drawImage(cupS(hd.i,1,0,1),Math.round(hd.x-14),Math.round(hd.y-24));else if(hd.i==='shake')g.drawImage(cupS(P_(D.mix.s[0]),1,0,1),Math.round(hd.x-14),Math.round(hd.y-24));else if(hd.i==='ice')g.drawImage(FOOD.icescoop,Math.round(hd.x-33),Math.round(hd.y-30),66,47);else if(hd.i==='fries'){const s=FOOD.fries;g.drawImage(s,Math.round(hd.x-24),Math.round(hd.y-22),49,35);px(Math.round(hd.x-15),Math.round(hd.y),31,3,'#c2ccd4');px(Math.round(hd.x+14),Math.round(hd.y-6),3,8,'#7d8fa0')}else g.drawImage(FOOD[handId()],Math.round(hd.x-37),Math.round(hd.y-30))}
}
/* the replicator: pixels drift in from nowhere and settle row by row, from the bottom up */
const mc=canvas(64,44),mx=mc.getContext('2d',{willReadFrequently:true}),hash=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
function beamIn(i,x0,y0,w,fn,at){
 const j=D.rep[0],on=j&&j.i===i&&(at===undefined||j.at===at),pop=D.pop&&D.pop.i===i&&(at===undefined||D.pop.at===at)?D.pop.t:0,t=clock;
 if(pop){if(!calm)for(let k=0;k<14;k++){const a=k/14*6.283,r=6+pop*20;px(Math.round(x0+w/2+Math.cos(a)*r),Math.round(y0+12+Math.sin(a)*r*.5),pop<.5?2:1,pop<.5?2:1,k%2?'#fff':'#8dffe0')}return}
 if(!on)return;const p=j.t;mx.clearRect(0,0,64,44);mx.imageSmoothingEnabled=false;fn(mx);const im=mx.getImageData(0,0,64,44),d=im.data;
 /* light columns behind the food */
 for(let x=2;x<w-2;x++)if(hash(x,Math.floor(t*(calm?0:9)))<.16+p*.18)for(let y=(x&1);y<21;y+=2)px(x0+x,y0-5+y,1,1,y%4?'#1f8f8a':'#3fd8c4');
 let lo=44,hi=0;for(let y=0;y<44;y++)for(let x=0;x<64;x++)if(d[(y*64+x)*4+3]>100){lo=Math.min(lo,y);hi=Math.max(hi,y)}
 const lift=Math.round((1-Math.max(0,(p-.86)/.14)**2)*5);
 for(let y=lo;y<=hi;y++)for(let x=0;x<64;x++){const k=(y*64+x)*4;if(d[k+3]<100)continue;const z=(hi-y)/(hi-lo+1)*.66+hash(x,y)*.3,e=p-z,X=x0+x,Y=y0+y-14-lift;
  if(e>.1)px(X,Y,1,1,`rgb(${d[k]},${d[k+1]},${d[k+2]})`);else if(e>.05)px(X,Y,1,1,'#8dffe0');else if(e>0)px(X,Y,1,1,'#fff');
  /* on its way in: a spiral of strays */
  else if(!calm&&e>-.16&&hash(y,x)<.2){const q=-e/.16,a=hash(x+3,y)*6.28+q*3;px(Math.round(X+Math.cos(a)*q*17),Math.round(Y+Math.sin(a)*q*10-q*5),1,1,q<.5?'#8dffe0':'#3fd8c4')}}
 const ln=Math.round(y0+hi-14-lift-(hi-lo)*Math.min(1,p/.94));if(p<.95){px(x0+3,ln,w-6,1,'#fff');px(x0+5,ln+1,w-10,1,'#8dffe0')}
}
const handId=()=>{const h=D.hand,p=h.w===undefined?h.g===undefined?null:D.grill[h.g]:D.hold[h.w];return h.i==='patty'&&S.grill?'patty'+(p?done(p):0):P_(h.i)};
const SC={mayo:'#fff0c0',ketchup:'#e62a1a',pmayo:'#f0d565'};
/* how full the bottle in use is; any more are spares */
const level=i=>S.stock[i]>0?((S.stock[i]-1)%SQ+1)/SQ:0;
function bottle(x,y,i,tip,lv=1){const c=SC[i],h=Math.ceil(12*lv);if(tip){px(x-6,y-18,13,13,INK);px(x-5,y-17,11,11,'#cfe0e6');px(x-5,y-17,2,11,'#fff');if(lv>0){const t=Math.ceil(11*lv);px(x-5,y-6-t,11,t,c);px(x-5,y-6-t,3,t,shade(c,1.25));px(x-5,y-6-t,11,1,shade(c,1.4))}px(x-3,y-5,7,3,INK);px(x-2,y-5,5,2,'#fff6e4');px(x-1,y-3,3,4,INK);px(x,y-3,1,3,c)}else{px(x-7,y-13,15,14,INK);px(x-6,y-12,13,12,'#cfe0e6');px(x-6,y-12,2,12,'#fff');if(h){px(x-6,y-h,13,h,c);px(x-6,y-h,3,h,shade(c,1.25));px(x+4,y-h,3,h,shade(c,.78));px(x-6,y-h,13,1,shade(c,1.4))}px(x-4,y-16,9,4,INK);px(x-3,y-15,7,3,'#c2ccd4');px(x-1,y-20,3,5,INK);px(x,y-19,1,4,c)}if(i==='pmayo')for(const[a,b]of tip?[[-3,-15],[2,-13],[-1,-9],[3,-8]]:[[-3,-11],[2,-10],[-5,-4],[0,-2],[3,-4],[4,-1]]){if(b<(tip?-6-Math.ceil(11*lv):-h))continue;px(x+a,y+b,2,2,'#4f8a1c');px(x+a,y+b,1,1,'#a9d24a')}}
/* what is on the prep board, drawn small enough to stay inside its tile */
function prepPile(c,x,y,q,room){const b=D.prep,L=b.lay,h=L.map(i=>(TH(i)-1)*q),tot=h.reduce((a,v)=>a+v,0),f=Math.min(1,(room-8*q)/Math.max(1,tot));let up=0;L.forEach((i,k)=>{const s=FOOD[b.dn[k]?'patty'+b.dn[k]:P_(i)];c.drawImage(s,Math.round(x-37*q),Math.round(y-up-34*q),Math.round(76*q),Math.round(54*q));up+=h[k]*f})}
function drawKit(){
 const t=calm?0:clock;for(const c of BG.kit){const m=c.x+(c.w>>1),y=c.y,hi=HOV.kit===c;px(c.x,y,c.w,c.h,INK);
  if(c.k==='g'){const G=S.cal==='sear'?['#3a1a24','#5a3a44','#e8501f','#ffb02a']:S.cal==='slow'?['#6f6878','#a9a2b0','#8a5a4a','#a8664a']:['#2c2545','#4a4468','#8a2a1a','#c9431f'];px(c.x+1,y+1,c.w-2,c.h-2,G[0]);for(let x=c.x+3;x<c.x+c.w-2;x+=4){px(x,y+2,2,20,G[1]);px(x+2,y+2,1,20,(x+Math.floor(t*4))%3?G[2]:G[3])}
   const p=D.grill[c.q];if(p&&!(D.hand&&D.hand.g===c.q&&D.hand.moved)){const s=FOOD['patty'+Math.max(done(p),p.fl?1:0)],q=Math.min(.62,(c.w-4)/60),hop=p.hop>0?Math.sin(p.hop*3.14)*9:0;g.drawImage(s,Math.round(m-37*q),Math.round(y+15-hop-34*q),Math.round(76*q),Math.round(54*q));if(!calm&&done(p)<4)for(let i=0;i<3;i++){const u=(t*.9+i*.33+c.q*.2)%1;px(Math.round(m-8+i*8+Math.sin(u*6)*2),Math.round(y+8-u*12),2,2,'#f5dccf')}}}
  else if(c.k==='h'){const p=D.hold[c.q];px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+3,y+3,c.w-6,4,'#7d8fa0');px(c.x+4,y+7,c.w-8,2,calm||Math.sin(t*3+c.q)>-.5?'#ff8a2a':'#e8702a');px(c.x+3,y+17,c.w-6,4,'#5d6b80');px(c.x+3,y+17,c.w-6,1,'#f2f6f7');
   if(p&&!(D.hand&&D.hand.w===c.q&&D.hand.moved)){const s=FOOD['patty'+done(p)],q=Math.min(.62,(c.w-4)/60);g.drawImage(s,Math.round(m-37*q),Math.round(y+16-34*q),Math.round(76*q),Math.round(54*q))}}
  else if(c.k==='u'){const k=TUB[P_(c.fl)].c;px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+3,y+12,c.w-6,9,'#4f86a0');ell(m-4,y+12,5,4,shade(k,.8));ell(m+4,y+12,5,4,shade(k,.8));ell(m,y+9,6,5,k);px(m-3,y+6,3,2,shade(k,1.3));px(c.x+2,y+19,c.w-4,3,'#94a3b0');
   beamIn('icecream',c.x,y,c.w,x=>x.drawImage(FOOD.icecream,Math.round(c.w/2-19),3,38,27),c.q)}
  else if(c.k==='m'){const x=D.mix,gone=D.hand&&D.hand.i==='shake'&&D.hand.moved;px(c.x+1,y+1,c.w-2,c.h-2,'#3fb3a2');px(c.x+1,y+1,c.w-2,1,'#8dffe0');px(c.x+3,y+4,c.w-6,17,'#241d38');px(m-4,y+1,8,4,'#f2f6f7');
   if(x.s.length&&!gone){const s=cupS(P_(x.s[0]),x.s.length/2,0,0);g.drawImage(s,m-9,y+23-25,19,29);if(x.s.length>1)ell(m,y+11,4,2,TUB[P_(x.s[1])].c);if(x.on===3)ell(m,y+10,6,2,'#6a5a48')}
   if(x.on===1){const w=calm?0:Math.round(Math.sin(t*40)*3);px(m+w,y+4,2,12,'#f2f6f7');px(m-3+w,y+15,8,2,'#c2ccd4')}
   beamIn('cup',c.x,y,c.w,k=>k.drawImage(cupS('cola',0,0,0),(c.w>>1)-9,8,19,29),c.q)}
  else if(c.k==='f'){const f=D.fry[c.q];px(c.x+1,y+1,c.w-2,c.h-2,'#94a3b0');px(c.x+3,y+9,c.w-6,12,'#8a5200');px(c.x+3,y+10,c.w-6,11,'#f0a81c');px(c.x+3,y+10,c.w-6,1,'#ffe07a');const dy=f?6:-1,q=Math.min(.55,(c.w-8)/52);
   if(f){g.drawImage(FOOD[f<GOLD?'potato':f>DARK?'fries2':'fries'],Math.round(m-37*q),Math.round(y+13+dy*.5-34*q),Math.round(76*q),Math.round(54*q));if(!calm)for(let i=0;i<6;i++){const u=(t*1.7+i*.17)%1;px(c.x+5+((i*7+Math.floor(t*2))%(c.w-10)),Math.round(y+19-u*7),2,2,'#fff0a8')}}
   const bx0=c.x+5,bw=c.w-10;for(let x=bx0;x<bx0+bw;x+=3)px(x,y+7+dy,1,9,'#5d6b80');px(bx0,y+7+dy,bw,1,'#f2f6f7');px(bx0,y+11+dy,bw,1,'#5d6b80');px(bx0,y+15+dy,bw,1,'#5d6b80');px(m-1,y+1,3,7+dy,'#3a3350');beamIn('potato',c.x,y,c.w,k=>k.drawImage(FOOD.potato,Math.round(c.w/2-37*q),Math.round(26-34*q),Math.round(76*q),Math.round(54*q)),c.q)}
  else if(c.k==='t'){px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+3,y+8,c.w-6,13,'#5d6b80');const n=D.tub,q=Math.min(.62,(c.w-4)/52);for(let k=0;k<Math.min(3,Math.ceil(n/3));k++)g.drawImage(FOOD.fries,Math.round(m-37*q+(k-1)*2),Math.round(y+20-k*3-34*q),Math.round(76*q),Math.round(54*q));px(c.x+2,y+19,c.w-4,3,'#94a3b0')}
  else if(c.k==='d'){const d=DRINK[c.dk],v=D.tap[c.q],gone=D.hand&&D.hand.cup===c.q&&D.hand.moved;px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+1,y+1,c.w-2,7,d.c);px(c.x+1,y+1,c.w-2,1,shade(d.c,1.4));px(c.x+1,y+7,c.w-2,1,INK);px(c.x+3,y+9,c.w-6,13,'#3a3350');px(m-2,y+8,5,4,'#f2f6f7');px(m+2,y+8,1,4,'#7d8fa0');
   if(v&&!gone){const s=cupS(c.dk,v,0,0);g.drawImage(s,m-9,y+23-25,19,29);if(v<1){px(m,y+12,1,Math.max(1,Math.round(9-v*8)),d.c)}}px(m-2,y+8,5,3,'#f2f6f7');beamIn('cup',c.x,y,c.w,k=>k.drawImage(cupS('cola',0,0,0),(c.w>>1)-9,8,19,29),c.q)}
  else if(c.k==='w'){const p=D.plates,w=p.wash,run=w&&w.t<1;px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+1,y+9,c.w-2,1,'#f2f6f7');
   ell(m,y+16,Math.min(9,c.w/2-4),6,'#5d6b80');ell(m,y+16,Math.min(7,c.w/2-6),4.6,w?run?'#2f8fb5':'#d5f3ff':'#241d38');if(run&&!calm)for(let i=0;i<6;i++){const a=t*5+i*1.05;px(Math.round(m+Math.cos(a)*5),Math.round(y+16+Math.sin(a)*3),2,1,i%2?'#fff':'#8dffe0')}if(w&&!run)px(m-3,y+15,7,2,'#fff');
   px(c.x+c.w-5,y+11,2,2,run?'#ffc531':w?'#8fe04e':'#7d8fa0');const q=Math.min(.42,(c.w-6)/58);for(let k=0;k<Math.min(5,p.dirty);k++)g.drawImage(FOOD.dish,Math.round(m-37*q),Math.round(y+8-k*3-37*q),Math.round(76*q),Math.round(54*q));
   if(run&&!calm)for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;px(Math.round(m-8+i*7+Math.sin(u*6)),Math.round(y+8-u*9),2,2,'#e8fbff')}}
  else if(c.k==='o'){const o=D.oven[c.q],on=o&&!o.n,w=c.w-6;px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+1,y+1,c.w-2,1,'#f2f6f7');px(c.x+3,y+4,w,18,'#3a3350');px(c.x+4,y+5,w-2,16,on?(calm||Math.sin(t*5+c.q)>-.3?'#e8702a':'#d95f20'):'#241d38');if(on){px(c.x+4,y+5,w-2,2,'#ffc531');px(c.x+4,y+19,w-2,2,'#ffc531')}
   for(let x=c.x+5;x<c.x+w+1;x+=3)px(x,y+17,1,1,'#94a3b0');px(c.x+4,y+18,w-2,1,'#94a3b0');px(c.x+c.w-5,y+2,2,1,on?'#f23d2c':o?'#8fe04e':'#7d8fa0');
   if(on){const q=Math.min(.5,(c.w-8)/60);g.drawImage(FOOD[o.t<BAKE?P_('pie'):o.t>CHAR?'piex':P_('pied')],Math.round(m-37*q),Math.round(y+19-37*q),Math.round(76*q),Math.round(54*q));if(!calm&&o.t>=BAKE)for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;px(Math.round(m-6+i*6+Math.sin(u*6)),Math.round(y+8-u*9),2,2,o.t>CHAR-9?'#5a4f70':'#fff6e4')}}
   else if(o){const q=Math.min(.5,(c.w-4)/62);for(let k=0;k<o.n;k++)g.drawImage(FOOD[P_('slice')],Math.round(m-37*q+(k-(o.n-1)/2)*5),Math.round(y+12+k*3-34*q),Math.round(76*q),Math.round(54*q))}
   beamIn('pie',c.x,y,c.w,k=>{const q=Math.min(.5,(c.w-8)/60);k.drawImage(FOOD[P_('pie')],Math.round(c.w/2-37*q),Math.round(33-37*q),Math.round(76*q),Math.round(54*q))},c.q)}
  else if(c.k==='b'){px(c.x+1,y+1,c.w-2,c.h-2,'#b9793f');px(c.x+1,y+1,c.w-2,1,'#e0a566');for(let k=0;k<3;k++)px(c.x+3,y+7+k*5,c.w-6,1,'#96602f');px(c.x+c.w-6,y+3,3,3,'#5a3416');
   const b=D.prep,q=Math.min(.6,(c.w-6)/60);if(!(D.hand&&D.hand.prep&&D.hand.moved))prepPile(g,m,y+21,q,Math.min(19,c.h));if(b.lay.length&&prepFits()&&(calm||Math.sin(clock*8)>-.3)){px(c.x+1,y+1,c.w-2,2,'#8dffe0');px(c.x+1,y+1,2,21,'#8dffe0');px(c.x+c.w-3,y+1,2,21,'#8dffe0')}}
  else if(c.k==='p'){px(c.x+1,y+1,c.w-2,c.h-2,'#3fb3a2');px(c.x+3,y+4,c.w-6,17,'#2b7f7a');px(c.x+3,y+20,c.w-6,2,'#f2f6f7');const q=Math.min(.5,(c.w-6)/58);for(let k=0;k<D.plates.clean;k++)g.drawImage(FOOD.plate,Math.round(m-37*q),Math.round(y+18-k*2-37*q),Math.round(76*q),Math.round(54*q))}
  else if(c.k==='i'){px(c.x+1,y+1,c.w-2,c.h-2,'#c2ccd4');px(c.x+3,y+8,c.w-6,13,'#4f86a0');const q=Math.min(.8,(c.w-4)/40);g.drawImage(FOOD.ice,Math.round(m-38*q),Math.round(y+22-44*q),Math.round(76*q),Math.round(54*q));px(c.x+2,y+19,c.w-4,3,'#94a3b0');const n=Math.floor(clock*1.4),u=clock*1.4-n;if(!calm&&u<.45){const gx=Math.round(m+((n*7)%5-2)*c.w/8),gy=y+9+(n*3)%7,l=u<.22?3:1;px(gx-l,gy,l*2+1,1,'#fff');px(gx,gy-l,1,l*2+1,'#fff')}}
  else{px(c.x+1,y+1,c.w-2,c.h-2,'#3fb3a2');px(c.x+1,y+1,c.w-2,1,'#8dffe0');const gone=D.hand&&D.hand.i===c.i&&D.hand.moved;bottle(m,y+22,c.i,0,gone?0:level(c.i));beamIn(c.i,c.x,y,c.w,k=>{const was=g;g=k;bottle(c.w>>1,32,c.i);g=was},c.q)}
  px(c.x+2,y+23,c.w-4,c.h-25,hi?'#8dffe0':'#fff6e4')}}
/* planning: the burger you are designing, gently coming apart in free fall */
function drawHero(){
 const{W,H:h}=BG,b=heroB(),t=calm?.6:clock;g.drawImage(bbg,0,0);const he=th().hero;px(0,0,W,h,he[0]);const cx=Math.round(W/2),cy=Math.round(h*.8);
 for(let i=0;i<18;i++){const a=i/18*6.283+t*.05,c=i%2?he[1]:he[0];poly([[cx,h*.5],[cx+Math.cos(a)*400,h*.5+Math.sin(a)*400],[cx+Math.cos(a+.35)*400,h*.5+Math.sin(a+.35)*400]],c)}
 const L=[...b.l,'top'],tot=L.reduce((a,i)=>a+TH(i)-1,TH('bun')),big=b.l.includes('mid'),lid=FOOD.top.lid??=(d=>{let y=0;while(y<53&&!d.slice(y*304,y*304+304).some((v,i)=>i%4===3&&v))y++;return y})(FOOD.top.getContext('2d').getImageData(0,0,76,54).data),sp=(big?clamp((cy+3-(tot-TH('top'))-34+lid-heroF()*.9/BG.K)/(L.length+.3),0,12):clamp((h*.72-tot)/(L.length+1),0,7))*(.55+.45*Math.sin(t*.9));
 ell(cx,cy+8,32,8,he[2]);let y=cy+3-Math.round(sp*.3);g.drawImage(FOOD.bun,cx-37,y-34);y-=TH('bun')-1;L.forEach((i,k)=>{y-=sp;const d=Math.round(y+Math.sin(t*1.3+k)*sp*.15)-34;g.drawImage(FOOD[i],cx-37,d);BG.lid=big&&i==='top'?[cx-37,d]:null;y-=TH(i)-1});
}
function drawRetro(){drawDiner();drawBelt();cg.setTransform(1,0,0,1,0,0);cg.imageSmoothingEnabled=false;cg.clearRect(0,0,cv.width,cv.height);
 cg.save();cg.beginPath();cg.rect(RD.x,RD.y,RD.w,RD.h);cg.clip();cg.drawImage(view,RD.x,RD.y,VW*KD,VH*KD);cg.restore();cg.save();cg.beginPath();cg.rect(RB.x,RB.y,RB.w,RB.h);cg.clip();cg.drawImage(bv,RB.x,RB.y,BG.W*BG.K,BG.H*BG.K);cg.restore();tags(HEAD,1);
 cg.fillStyle=INK;if(RB.y)cg.fillRect(0,RB.y-2*DPR,RB.w,4*DPR);else cg.fillRect(RB.x-2*DPR,0,4*DPR,RB.h);labels();partyDraw()}
/* ---------- On the House: the treats and the party, drawn over the room in both looks ---------- */
/* where a spot on the floor (and z above it) lands on the screen, in either look */
const roomAt=(x,y,z=0)=>[RD.x+(x-y+RD.w/KD/2+2)*KD,RD.y+((x+y)/2+RD.h/KD/2+26-z)*KD];
const onCabinet=(sx,sy)=>{const[x,y]=roomAt(-86,0);return Math.abs(sx-x)<15*KD&&sy<y+9*KD&&sy>y-40*KD};
/* ---------- the cabinet is never quite still. What it shows follows what it's doing: breathing when idle, busy
   while it replicates a refill, dim amber once the day's party is spent. Under a mouse, and by itself now and then,
   it knocks three times: that's the hint ---------- */
const CAB={over:null};
const rainbow=['#ff5c6c','#ffd23a','#8fe04e','#35d8ff','#8b63d6','#ff7fb6'];
function cab(){
 const d=D&&phase==='day'?D:null,q=d&&d.party,t=calm?0:clock,job=d&&d.rep[0],spent=!!(d&&d.partied);
 let u=null;if(d&&!q&&!spent){if(CAB.over!==null)u=(clock-CAB.over)%2.4;else{const v=(d.t+20)%50;if(v<2.4)u=v}}
 const act=q&&q.st==='show'?q.t<ACT?1:q.t<DEMO?2:3:0,mode=q?act?'show':'boot':u!==null?'hint':job?'busy':spent?'spent':'idle';
 const speed={idle:.35,busy:1.6,hint:2.2,boot:1.2,show:3,spent:.12}[mode],w=(t*speed)%2;
 const knocks=u===null?0:Math.min(3,1+Math.floor(u/.45));let hop=0;if(u!==null&&!calm&&u<1.35){const v=(u%.45)/.22;if(v<1)hop=Math.sin(v*Math.PI)*2}
 return{mode,act,t,u,knocks,hop,job,fill:calm?1:w<1?w:2-w,
  shake:!calm&&act===2?Math.round(Math.sin(clock*47)):0,
  /* the doors burst open as the second act starts, and close again after the last treat */
  open:act===2?Math.min(1,(q.t-ACT)*5)*Math.min(1,Math.max(0,(DEMO-q.t)*3)):0,
  col:k=>mode==='spent'?'#c98a2a':mode==='hint'||mode==='show'?rainbow[(k+Math.floor(t*(mode==='show'?5:3)))%6]:mode==='busy'?'#8fe04e':'#5dffe0',
  lamp:k=>mode==='spent'?k===0&&Math.floor(t)%2===0:calm||Math.floor(t*(mode==='idle'?2:6))%3===k}}
/* the screen in the cabinet, on a 10 x 18 grid */
function cabScreen(c,o){
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},t=o.t;
 if(o.mode==='hint'||o.mode==='boot'){box(0,0,10,18,'#6c5eb5');box(1,1,8,16,'#352879');
  if(o.mode==='hint'){for(let k=0;k<3;k++)box(2,3+k*4,6,2,k<o.knocks?'#fff6e4':'#6c5eb5');if(Math.floor(t*3)%2)box(2,14,2,2,'#8a7fd6')}
  else{box(2,3,5,1,'#8a7fd6');box(2,5,3,1,'#8a7fd6');if(Math.floor(t*3)%2)box(2,8,2,2,'#8a7fd6')}}
 else if(o.mode==='show'){box(0,0,10,18,o.act===2?'#c9fff4':'#160c38');
  for(let k=0;k<9;k++){const y=((t*(o.act===2?22:9)+k*2)%18);box(o.act===2?0:(k*3)%9,y,o.act===2?10:2,1,rainbow[k%6])}}
 else if(o.mode==='spent'){box(0,0,10,18,'#1d150c');box(0,(t*3)%18,10,1,'#3a2a12');box(3,6,4,1,'#c98a2a');box(5,7,1,1,'#c98a2a');box(4,8,1,1,'#c98a2a');box(3,9,4,1,'#c98a2a')}
 else{box(0,0,10,18,'#0e2c36');for(let y=0;y<18;y+=3)box(0,y+(t*4)%3,10,.5,'#14404c');
  /* a burger hologram, turning on the spot. While a refill is on its way it fills up from the bottom */
  const s=Math.abs(Math.cos(t*(o.mode==='busy'?5:1.3))),w=Math.max(1,Math.round(7*s)),x=Math.floor((10-w)/2),p=o.job?o.job.t:1;
  [['#e8993c',2],['#8fe04e',1],['#ffd23a',1],['#a8501f',2],['#e8993c',2]].reduce((y,[f,h],i)=>{const done=(5-i)/5<=p+.001;box(x,y,w,h,done?f:'#245a64');return y+h+(i<4?.5:0)},4);
  box(2,15,6,1,'#5dffe0');if(o.mode==='busy')for(let i=0;i<4;i++)box((i*7+Math.floor(t*11))%10,14-((t*14+i*5)%12),1,1,'#c9fff4')}}
const scr=canvas(10,18),scx=scr.getContext('2d');
/* old skool: the box is a sprite, and everything that moves is painted over it, in the room's own pixels */
function cabLive(){
 const o=cab(),t=o.t,up=Math.round(o.hop),at=(x,y,z)=>{const[a,b]=P(x,y,z);return[Math.round(a)+o.shake,Math.round(b)-up]},dot=(x,y,z,w,h,f)=>{const[a,b]=at(x,y,z);px(a,b,w,h,f)};
 put(SPR.rep[o.mode==='busy'?1+(calm?0:Math.floor(t*8)%2):0],-85+o.shake,0,up);
 cabScreen(scx,o);{const[a,b]=at(-80,5,31);for(let i=0;i<10;i++)g.drawImage(scr,i,0,1,18,a+i,b-Math.ceil(i/2),1,18)}
 for(const y of[7,-7])for(let k=0;k<10;k++)dot(-80,y,4+k*3.2,1,2,k<o.fill*10?o.col(k):'#22324a');
 for(let k=0;k<3;k++)dot(-80,3-k*3,35,2,1,o.lamp(k)?['#ff5c6c','#ffd23a','#8fe04e'][k]:'#3a2a3a');
 dot(-85,0,40,1,4,'#94a3b0');dot(-85,0,42,2,2,calm||Math.floor(t*(o.mode==='idle'?1.5:6))%2?o.col(0):'#44566e');
 if(o.open)for(let i=1;i<=Math.ceil(o.open*5);i++)for(const s of[1,-1]){const[a,b]=at(-80+i,s*(5+i*.7),31);px(a,b,1,18,i%2?'#c2ccd4':'#94a3b0')}
 if(!calm&&o.mode!=='spent'){g.globalAlpha=.3;for(let i=0;i<3;i++){const v=(t*(o.mode==='idle'?.3:.9)+i/3)%1;g.globalAlpha=.4*(1-v);dot(-88+i*3,-3+i*3+Math.sin(v*6)*2,38+v*16,2,2,'#e8f7ff')}g.globalAlpha=1}}
const treatPic={};
/* a treat in a 16 x 18 box, standing on its bottom edge: crisp pixels in old skool, smooth in modern */
function treatArt(kind){
 const m=look==='modern',key=kind+m;if(treatPic[key])return treatPic[key];
 const S0=m?8:1,c=canvas(18*S0,20*S0),x=c.getContext('2d',{willReadFrequently:true});x.scale(S0,S0);x.translate(1,1);
 const box=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},oval=(a,b,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()},tri=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
 if(kind==='nova'||kind==='shake'){const nv=kind==='nova';tri([[3,6],[13,6],[11,17],[5,17]],nv?'#35b8ff':'#ff8fc2');box(5,9,2,7,nv?'#a8ecff':'#ffd0e6');box(10,1,2,6,'#f23d2c');
  if(nv){box(7,10,2,2,'#fff');box(9,13,1,1,'#fff');box(3,6,10,1,'#e8fbff')}else{oval(8,6,6,2.6,'#fff6e4');oval(8,4,4,2.2,'#fff6e4');oval(6,3,1.8,1.8,'#e02a1a')}}
 else if(kind==='slider'||kind==='gold'){const g=kind==='gold';oval(8,14.6,7,2.6,g?'#c98f22':'#d9822c');box(1,11,14,3,g?'#e8a81c':'#6b3319');box(1,10,14,1.6,g?'#fff0a8':'#ffc42e');box(1.5,9,13,1.4,g?'#ffd84a':'#78d043');oval(8,8.6,7,3.8,g?'#ffd23a':'#e8993c');box(1,9,14,1,g?'#c98f22':'#c46f1e');box(5,6,2,1,'#fff6e4');box(9,7,2,1,'#fff6e4');box(8,0,1,6,'#c2ccd4');tri([[9,0],[14,1.8],[9,3.6]],g?'#fff':'#f23d2c')}
 else if(kind==='cake'){tri([[1,10],[13,7],[15,10],[15,17],[1,17]],'#f6c77a');box(1,10,14,2,'#ff7fb6');box(1,13,14,1.6,'#ff7fb6');tri([[1,10],[13,7],[15,10]],'#fff6e4');box(7,3,2,6,'#35b8ff');oval(8,2,1.5,2,'#ffc531');box(7.5,1.5,1,1,'#fff0a8')}
 else if(kind==='duck'){oval(9,13,6.5,4.5,'#ffd23a');oval(6,7,4,4,'#ffd23a');tri([[0,7],[3,6],[3,9.5]],'#ff8a2a');box(5,5,1.6,1.6,'#1b1438');tri([[13,10],[16,8],[15,13]],'#ffd23a');oval(10,13,3,2,'#e8a81c')}
 else{tri([[8,1],[14,16],[2,16]],'#8b63d6');box(5.4,8,5.2,2,'#ffd23a');box(3.6,13,8.8,2,'#35d8ff');oval(8,1.6,2,2,'#f23d2c')}
 if(!m){const im=x.getImageData(0,0,18,20),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;x.putImageData(im,0,0);x.setTransform(1,0,0,1,0,0);outline(c,18,20,x)}
 return treatPic[key]=c}
/* each species is happy in its own way: a hop (lift), a turn, a squash or a sway, from the first beat to the last */
function partyPose(p){
 const q=D&&D.party;if(!q||q.st!=='show'||calm||!q.guests.some(g=>g.p===p))return null;const u=q.t-.8;if(u<0)return null;
 const hop=(f,h)=>Math.abs(Math.sin(u*f))*h,w=f=>Math.sin(u*f),o={lift:0,flip:false,spin:0,sq:0,sway:0};
 switch(p.kind){case'Hauler':o.lift=hop(6,7);break;case'Gloop':o.sq=w(11)*.2;break;case'Quill':o.spin=u*7;o.flip=w(7)<0;o.lift=hop(7,2);break;case'Zib':o.lift=hop(13,4);break;case'Unit':o.spin=Math.floor(u*4)*Math.PI/2;o.flip=Math.floor(u*4)%2>0;break;
  case'Flurf':o.sway=w(6)*3;o.sq=w(12)*.05;break;case'Drift':o.lift=6+w(3)*5;o.spin=u*2;break;case'Vant':o.sq=-Math.max(0,w(4))*.14;break;case'Morrow':o.sq=w(3)*.08;o.lift=hop(3,1.5);break;default:o.sway=w(30)*1.6;o.lift=hop(15,2)}
 return o}
/* what the scroller says: old demo manners, greetings to whoever is in the house */
const greets=q=>{const k=[...new Set(q.guests.map(g=>g.p.kind+'s'))],r=q.guests.filter(g=>g.p.reg).map(g=>g.p.reg.n),all=[...r,...k],last=all.pop();return`JW PRESENTS ... ON THE HOUSE ... GREETINGS TO THE ${all.length?all.join(', ')+' AND ':''}${last} ...`.toUpperCase()};
function partyDraw(){
 if(!D||phase!=='day')return;const q=D.party,c=cg,u=KD,t=clock,o=cab();
 const knocked=D.knocks&&D.t-D.knockT<.7;if(!(q&&q.st==='show')&&!knocked&&o.u===null)return;
 c.save();c.beginPath();c.rect(RD.x,RD.y,RD.w,RD.h);c.clip();c.imageSmoothingEnabled=look==='modern';
 const[cx,cy]=roomAt(-82,0,20),dot=(x,y,s,f)=>{c.fillStyle=f;c.fillRect(Math.round(x-s*u/2),Math.round(y-s*u/2),Math.ceil(s*u),Math.ceil(s*u))};
 const ring=(r,a,f)=>{c.globalAlpha=a;c.strokeStyle=f;c.lineWidth=u*1.4;c.beginPath();c.ellipse(cx,cy,r*u,r*1.25*u,0,0,7);c.stroke();c.globalAlpha=1};
 /* knock, knock, knock: one ring each */
 if(o.u!==null&&!calm)for(let k=0;k<3;k++){const a=(o.u-k*.45)/.8;if(a>0&&a<1){ring(10+a*20,1-a,'#1b1438');ring(9+a*20,1-a,k===2?'#ffd84a':'#8dffe0')}}
 if(knocked){const a=(D.t-D.knockT)/.7;for(let k=0;k<14;k++){const an=k/14*6.283;dot(cx+Math.cos(an)*(8+a*16)*u,cy+Math.sin(an)*(10+a*14)*u,2*(1-a)+.5,k%2?'#fff':'#8dffe0')}}
 if(q&&q.st==='show')show(q,c,u,cx,cy,dot);
 c.restore()}
function show(q,c,u,cx,cy,dot){
 const T0=q.t,t=clock,mid=RD.x+RD.w/2,fade=Math.max(0,Math.min(1,T0/.5,(SHOW-T0)/.8)),demo=T0>=DEMO,glow=f=>{c.globalCompositeOperation='lighter';f();c.globalCompositeOperation='source-over';c.globalAlpha=1};
 const feet=q.guests.map(g=>roomAt(g.p.x,g.p.y));
 /* act one: the lights go down, a mirror ball comes out of nowhere */
 c.globalAlpha=.4*fade;c.fillStyle='#0a0622';c.fillRect(RD.x,RD.y,RD.w,RD.h);c.globalAlpha=1;
 const R=9*u,bx=mid,by=RD.y-R+(RD.h*.16+R)*Math.min(1,Math.max(0,T0-.2)/1.2)-(1-Math.min(1,(SHOW-T0)/.8))*(RD.h*.3);
 if(!calm)glow(()=>{for(let i=0;i<5;i++){const x=mid+Math.sin(t*(.7+i*.17)+i*1.9)*RD.w*.46,y=RD.y+RD.h*.86;c.globalAlpha=(demo?.07:.14)*fade;c.fillStyle=rainbow[i];c.beginPath();c.moveTo(bx,by);c.lineTo(x-16*u,y);c.lineTo(x+16*u,y);c.fill();c.beginPath();c.ellipse(x,y,16*u,6*u,0,0,7);c.fill()}
   if(!demo)for(let i=0;i<3;i++){const an=-.35+i*.3+Math.sin(t*1.9+i*2)*.35;c.globalAlpha=.55*fade*Math.min(1,T0);c.strokeStyle=['#5dffe0','#ff5c9c','#ffd23a'][i];c.lineWidth=u;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(an)*RD.w,cy+Math.sin(an)*RD.w);c.stroke()}})
 /* a spot on every guest, changing colour twice a second */
 glow(()=>feet.forEach(([x,y],i)=>{c.globalAlpha=.28*fade;c.fillStyle=rainbow[(i+(calm?0:Math.floor(t*2)))%6];c.beginPath();c.ellipse(x,y,13*u,6*u,0,0,7);c.fill()}));
 c.globalAlpha=fade;c.strokeStyle='#c2ccd4';c.lineWidth=u;c.beginPath();c.moveTo(bx,RD.y);c.lineTo(bx,by-R);c.stroke();c.fillStyle='#94a3b0';c.beginPath();c.arc(bx,by,R,0,7);c.fill();
 for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){const px0=((x+(calm?0:t*2.5))%4.5+4.5)%9-4.5,py=y*2.4,qx=px0*2*Math.sqrt(Math.max(0,1-(py/9)**2));if(qx*qx+py*py<70)dot(bx+qx*u,by+py*u,1.8,(x*7+y*3+Math.floor(t*4))%5?'#d3e6f2':'#fff')}
 c.globalAlpha=1;
 /* act three, behind the guests' treats: stars and copper bars */
 const k3=Math.min(1,Math.max(0,T0-DEMO)*2)*fade;
 if(k3){for(let i=0;i<46;i++){const f=i*.6180339%1,v=((calm?0:t*(.05+f*.12))+i*.137)%1;c.globalAlpha=k3*(.35+f*.65);dot(RD.x+(1-v)*RD.w,RD.y+(i*.381966%1)*RD.h*.85,.8+f,'#fff6e4')}
  const C64=['#883932','#b86962','#8b5429','#bfce72','#94e089','#67b6bd','#6c5eb5','#8b3f96'],bh=1.3*u;
  for(let b=0;b<5;b++){const y=RD.y+RD.h-24*DPR+(calm?(b-2)*4*u:Math.sin(t*2.4+b*.75)*10*u);for(let l=-3;l<=3;l++){c.globalAlpha=k3*(.85-Math.abs(l)*.18);c.fillStyle=l?C64[(b*2+1)%8]:'#fff6e4';c.fillRect(RD.x,Math.round(y+l*bh),RD.w,Math.ceil(bh))}}
  c.globalAlpha=1}
 /* act two: the cabinet fires, one treat per guest, in a glowing arc */
 const art=(k,x,y,s,clip=1)=>{const im=treatArt(k),w=18*s*u,h=20*s*u;if(clip<=0)return;c.drawImage(im,0,im.height*(1-clip),im.width,im.height*clip,Math.round(x-w/2),Math.round(y-h*clip),w,h*clip)};
 q.guests.forEach((g,n)=>{const p=g.p,a=T0-g.at;if(a<0)return;const hd=HEAD[p.kind],o=partyPose(p),lift=o?o.lift:0,[x,y]=roomAt(p.x,p.y,lift),face=p.dir[0]-p.dir[1]<0?-1:1,hx=x+face*8*u,hy=y-hd*.34*u,kind=q.what,col=rainbow[n%6];
  if(a<BEAM){const high=Math.max(10*u,Math.min(34*u,Math.min(cy,hy)-RD.y-20*u)),fly=v=>[cx+(hx-cx)*v,cy+(hy-cy)*v-Math.sin(v*Math.PI)*high],v=a/BEAM;
   glow(()=>{if(a<.18){c.globalAlpha=1-a/.18;c.fillStyle=col;c.beginPath();c.arc(cx,cy,(5+a*60)*u,0,7);c.fill()}
    for(let i=1;i<14;i++){const w=v-i*.035;if(w<0)break;const[X,Y]=fly(w);c.globalAlpha=1-i/14;dot(X,Y-8*u,6.5*(1-i/16),i%3?col:'#fff')}
    const[X,Y]=fly(v);c.globalAlpha=.4;c.fillStyle=col;c.beginPath();c.arc(X,Y-8*u,11*u,0,7);c.fill()});
   const[X,Y]=fly(v);art(kind,X,Y,calm?.8:1.1-.3*v)}
  else{const after=a-BEAM,e=after/EAT,keep=kind==='duck'||kind==='hat';
   if(after<.35&&!calm){const r=(5+after*50)*u;for(let i=0;i<10;i++){const an=i*.628;dot(hx+Math.cos(an)*r,hy-8*u+Math.sin(an)*r*.6,2.2*(1-after/.35)+.6,i%2?'#fff':col)}}
   if(kind==='hat')art('hat',x,y-(hd-7)*u,.8);else if(keep)art(kind,hx,hy-Math.abs(Math.sin(t*6+g.at*9))*2*u,.8);
   else if(e<1){const up=Math.min(1,e*3),bite=e>.3?Math.abs(Math.sin(t*14))*2:0;art(kind,hx+(x+face*4*u-hx)*up,hy+(y-hd*.55*u-hy)*up+bite*u,.8*(1-Math.max(0,e-.55)/.45));if(e>.3&&!calm)for(let i=0;i<4;i++){const v=(t*3+i*.29)%1;dot(x+face*5*u+(i-1.5)*3*u,y-hd*.55*u+v*10*u,1.3,kind==='nova'?'#a8ecff':kind==='shake'?'#ffd0e6':'#ffd84a')}}
   /* and once it's gone, hearts */
   else if(!calm)for(let i=0;i<2;i++){const v=(t*.8+n*.31+i*.5)%1,X=x+Math.sin(v*7+i*3)*5*u,Y=y-(hd+4+v*16)*u;c.globalAlpha=1-v;for(const[dx,dy]of[[-1.2,0],[1.2,0],[0,1],[-.4,.4],[.4,.4]])dot(X+dx*u,Y+dy*u,1.8,'#ff5c9c');c.globalAlpha=1}
   if(g.crown){const top=y-(hd-3)*u;c.fillStyle='#ffd23a';c.strokeStyle='#1b1438';c.lineWidth=u*.8;c.beginPath();[[-7,0],[-7,-7],[-3.5,-3],[0,-9],[3.5,-3],[7,-7],[7,0]].forEach(([i,j],m)=>m?c.lineTo(x+i*u,top+j*u):c.moveTo(x+i*u,top+j*u));c.closePath();c.fill();c.stroke()}
   if(g.tip&&after<2.2){c.font=`700 ${Math.max(10*DPR,7*u)}px Rubik,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=3*DPR;c.strokeStyle='#1b1438';c.fillStyle='#ffd84a';const s='+'+g.tip+' cr',Y=y-(hd+22+after*6)*u;c.strokeText(s,x,Y);c.fillText(s,x,Y)}}});
 if(!calm&&!q.dud&&T0>ACT)for(let i=0;i<70;i++){const f=i*.6180339%1,v=((T0-ACT)*(.22+f*.2)+i*.137)%1;if(T0-ACT<v*1.2)continue;c.globalAlpha=fade;dot(RD.x+(f*RD.w+Math.sin(T0*3+i)*6*u),RD.y+v*RD.h,1.8,rainbow[i%6])}
 c.globalAlpha=fade;c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#1b1438';
 /* the scroller, on a sine wave */
 const s2=Math.max(15*DPR,Math.min(13*u,30*DPR)),from=DEMO-1;
 if(T0>from){c.font=`400 ${s2}px Bungee,sans-serif`;c.textAlign='left';c.lineWidth=4*DPR;const text=greets(q),wide=[...text].map(ch=>c.measureText(ch).width),all=wide.reduce((a,b)=>a+b,0);
  let x=calm?mid-all/2:RD.x+RD.w-(T0-from)*(RD.w*.8+all)/(SHOW-from-.6);
  [...text].forEach((ch,i)=>{if(x>RD.x-s2&&x<RD.x+RD.w){const y=RD.y+RD.h-26*DPR+(calm?0:Math.sin(i*.45+t*6)*s2*.4);c.fillStyle=calm?'#ffd84a':rainbow[(i+Math.floor(t*4))%6];c.strokeText(ch,x,y);c.fillText(ch,x,y)}x+=wide[i]})}
 const s=Math.min(30*DPR,RD.w/13)*Math.min(1,T0*3);c.font=`400 ${s}px Bungee,sans-serif`;c.textAlign='center';c.lineWidth=5*DPR;c.fillStyle=Math.floor(t*4)%2&&!calm?'#8dffe0':'#ffd84a';const Y=RD.y+RD.h-24*DPR,msg={duck:'RUBBER DUCKS?!',hat:'PARTY HATS?!',gold:'JACKPOT!',cake:'HAPPY BIRTHDAY!'}[q.what]||'ON THE HOUSE!';if(T0<from){c.globalAlpha=fade*Math.min(1,(from-T0)*3);c.strokeText(msg,mid,Y);c.fillText(msg,mid,Y);c.globalAlpha=fade}
 if(T0>1.2&&!q.skip){c.font=`700 ${11*DPR}px Rubik,sans-serif`;c.textAlign='right';c.fillStyle='rgba(255,246,228,.75)';c.fillText('tap to skip',RD.x+RD.w-8*DPR,RD.y+10*DPR)}
 c.globalAlpha=1}
/* name tags for the regulars */
function tags(hd,k){if(!D)return;const c=cg;
 /* the cook's placard: during the preamble the wronged clan member lowers it onto him */
 if(S.shame&&phase==='day'&&!vexScene()){const pl=plaqueK(),intro=D.pun&&D.pun.ph==='intro';if(!intro||pl>0){const f=12*DPR,e=pl*pl*(3-2*pl),x=RD.x+(ckx+15+RD.w/KD/2+2)*KD+(1-e)*34*DPR,y=Math.min(RD.y+((ckx-15)/2+RD.h/KD/2+26-4+34*bowK())*KD-(1-e)*18*DPR,RD.y+RD.h-58*DPR-f*1.6),t='I FAILED THE CLAN';c.font=`700 ${f}px Rubik,sans-serif`;const w=c.measureText(t).width+12*DPR,X=clamp(x,RD.x+w/2+2,RD.x+RD.w-w/2-2);c.globalAlpha=pl;c.fillStyle='#fff6e4';c.fillRect(X-w/2,y,w,f*1.6);c.strokeStyle='#1b1438';c.lineWidth=2*DPR;c.strokeRect(X-w/2,y,w,f*1.6);c.fillStyle='#c9143c';c.textAlign='center';c.textBaseline='middle';c.fillText(t,X,y+f*.85);c.globalAlpha=1}}
 for(const p of D.ppl)if((p.reg||p.vex||sisOf(p)>=0)&&!unseen(p)&&!(D.pun&&D.pun.p===p)){const f=13*DPR,x=RD.x+(p.x-p.y+RD.w/KD/2+2)*KD,y=RD.y+((p.x+p.y)/2+RD.h/KD/2+26+5)*KD;c.font=`700 ${f}px Rubik,sans-serif`;const w=c.measureText(who(p)).width+12*DPR,X=clamp(x,RD.x+w/2+2,RD.x+RD.w-w/2-2);c.fillStyle='#f23d2c';c.beginPath();c.roundRect(X-w/2,y,w,f*1.5,look==='modern'?f*.75:0);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(who(p),X,y+f*.8)}}
/* what to reach for next, shown during the first two days */
function hint(){const pl=D.plates;if(pl&&!D.hand&&(pl.wash?pl.wash.t===1:pl.dirty>1||pl.dirty&&!pl.clean))return BG.kit.find(c=>c.k==='w');const t=live1()[0];if(!t||!right(t)||D.hand)return null;const w=wants(t),g=BG.kit;if(D.prep&&prepOn(t))return g.find(c=>c.k==='b');
 if(w==='patty'&&S.grill){const n=D.hold.findIndex(p=>p&&done(p)>=(t.od[t.lay.length]||1));if(n>=0)return g.find(c=>c.k==='h'&&c.q===n);const i=D.grill.findIndex(Boolean);if(i<0)return BG.bins.find(b=>b.i==='patty');const p=D.grill[i];return p.fl?done(p)>=(t.od[t.lay.length]||1)?g.find(c=>c.k==='g'&&c.q===i):null:p.s[p.u]>=SIDE[1]?g.find(c=>c.k==='g'&&c.q===i):null}
 if(w)return BG.bins.find(b=>b.i===(w==='mid'?'top':w));if(t.fr&&!frOk(t)&&!frBad(t)){if(t.fr.n<2){if(D.tub)return g.find(c=>c.k==='t');const i=D.fry.findIndex(x=>x>GOLD);return i>=0?g.find(c=>c.k==='f'&&c.q===i):D.fry.some(Boolean)?null:g.find(c=>c.k==='f')}const s=t.fr.s.find(i=>t.fr.x?t.fr.got.length<t.fr.x:!t.fr.got.includes(i));return g.find(c=>c.i===s)}
 if(t.dr&&!drOk(t)&&!drBad(t)){if(t.dr.cup)return g.find(c=>c.k==='i');const q=DRINKS.indexOf(t.dr.k);return D.tap[q]>0&&D.tap[q]<1?null:g.find(c=>c.k==='d'&&c.q===q)}if(t.sh&&!shOk(t)&&!shBad(t)){const m=D.mix,mx=g.find(c=>c.k==='m');return!m.on&&m.s.length<2?g.find(c=>c.k==='u'&&c.fl===t.sh.f[m.s.length]):m.on===1&&m.t<(t.sh.th?SMOOTH:MIXED)?null:mx}if(t.pi&&!t.pi.got){const i=D.oven.findIndex(o=>o&&(o.n||o.t>=BAKE&&o.t<=CHAR));return i>=0?g.find(c=>c.k==='o'&&c.q===i):D.oven.some(Boolean)?null:g.find(c=>c.k==='o')}return null}
const repBar=(c,j,x,y,w)=>{c.fillStyle='rgba(27,20,56,.85)';c.fillRect(x,y-5*DPR,w,6*DPR);c.fillStyle='#5dffe0';c.fillRect(x+DPR,y-4*DPR,(w-2*DPR)*Math.min(1,j.t),4*DPR)};
/* tickets and bin labels, at full resolution so they stay readable */
/* the new-game title; The Big Mess stretches up until its lid hides part of it */
const heroF=()=>Math.round(Math.min(22*DPR,RB.w/11));
function heroTitle(c,x,y){const f=heroF(),max=RB.w*.9,w=[];c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff6e4';c.font=`400 ${f}px Bungee,sans-serif`;for(const q of heroB().n.split(' '))if(w.length&&c.measureText(w.at(-1)+' '+q).width<max)w[w.length-1]+=' '+q;else w.push(q);w.slice(0,2).forEach((s,i)=>c.fillText(s,x,y+f*(1.6+i*1.1),max))}
function labels(){
 const c=cg,K=BG.K,m=look==='modern',ic=m?icon2:ico,F=(s,w=700)=>`${w} ${s}px ${m?'Rubik':'"Pixelify Sans",Rubik'},sans-serif`;c.textBaseline='middle';
 const R0=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,m?r:0)};c.imageSmoothingEnabled=m;
 if(BG.hero){if(look==='modern'&&three)return;heroTitle(c,RB.x+RB.w/2,RB.y);if(BG.lid)c.drawImage(FOOD.top,RB.x+BG.lid[0]*K,RB.y+BG.lid[1]*K,FOOD.top.width*K,FOOD.top.height*K);return}
 c.save();c.beginPath();c.rect(RB.x,RB.y,RB.w,RB.h);c.clip();
 const at=(x,y)=>[RB.x+x*K,RB.y+y*K],tw=BG.tw*K;
 const ticket=big=>{for(const t of D.trays){if(t.fly>.12||!!t.big!==big||t.hood)continue;const wn=mustWait(t),hd=(t.mod?1.15:.25)+(wn?1.08:0),L=t.ord,n=L.length,[x0,y0]=at(trayX(t)-31,BG.ys[t.lane]+4),up=BG.tall?(stackY({lay:t.lay,an:[]},t.lay.length)+11)*K:0,lo=n>9?clamp(t.lay.length-1,0,n-7):0,hi=n>9?lo+7:n,more=n-hi,rows=hi-lo+(more?1:0),rh=Math.min(BG.row*K,(y0-up-RB.y-4*DPR)/(rows+hd)),fs=Math.min(rh*.86,17*DPR),hh=rh*rows+rh*hd,x=BG.tall?clamp(x0+31*K-tw/2,3*DPR,RB.w-tw-16*K):x0-tw,y=y0-hh-up;
  if(m){c.save();c.shadowColor='rgba(20,10,40,.45)';c.shadowBlur=10*DPR;c.shadowOffsetY=3*DPR}c.fillStyle='#fffaf0';R0(x,y,tw,hh,6*DPR);c.fill();if(m)c.restore();else{c.strokeStyle=INK;c.lineWidth=2*DPR;c.strokeRect(x,y,tw,hh)}
  let yy=y;c.textAlign='left';/* a sister who ordered earlier comes first: say so before it goes wrong */for(const[s,bg,fg]of[...(wn?[['After the clan',INK,'#ffd84a']]:[]),...(t.mod?[[t.mod[0].toUpperCase()+t.mod.slice(1),'#f23d2c','#fff']]:[])]){c.fillStyle=bg;R0(x,yy,tw,rh*1.05,5*DPR);c.fill();c.fillStyle=fg;c.font=F(fs*.95);c.textAlign='center';c.fillText(s,x+tw/2,yy+rh*.56,tw*.94);c.textAlign='left';yy+=rh*1.08}
  const ok=right(t),done=t.lay.length;if(more){c.fillStyle='#8a85a8';c.font=F(fs*.9);c.textAlign='center';c.fillText(`+ ${more} more`,x+tw/2,yy+rh*.54,tw*.94);c.textAlign='left';yy+=rh}
  for(let k=hi-1;k>=lo;k--){const y1=yy+(hi-1-k)*rh,nx=ok&&k===done;
   if(nx){c.fillStyle='#ffc531';R0(x+DPR,y1,tw-2*DPR,rh,4*DPR);c.fill()}c.globalAlpha=ok&&k<done?.32:1;const iw=rh*1.7,im=ic[L[k]];c.drawImage(im,x+3*DPR,y1+rh*.5-iw*.224,iw,iw*.447);c.fillStyle=INK;c.font=F(fs);c.fillText(L[k]==='patty'&&t.od[k]?['','Rare patty','Medium patty','Well done'][t.od[k]]:NAME(L[k]),x+iw+6*DPR,y1+rh*.54,tw-iw-8*DPR);c.globalAlpha=1}
  if(!ok){c.strokeStyle='#f23d2c';c.lineWidth=3*DPR;R0(x,y,tw,hh,6*DPR);c.stroke();const s='Tap to peel',[a,b]=at(trayX(t),BG.tall?BG.ys[t.lane]+13:BG.ys[t.lane]-Math.min(58,stackY(t,t.lay.length)+10));c.font=F(13*DPR);c.textAlign='center';const w=c.measureText(s).width+12*DPR;c.fillStyle='#f23d2c';R0(a-w/2,b-10*DPR,w,20*DPR,8*DPR);c.fill();c.fillStyle='#fff';c.fillText(s,a,b+DPR)}}};
 ticket(false);
 /* one ticket for everything beside the burger floats above it */
 for(const t of D.trays){const f=t.fr,d=t.dr,e=t.pi,z=t.sh;if(!f&&!d&&!e&&!z||t.fly>.12)continue;const rows=[...(e?[['slice',!!e.got,1]]:[]),...(d?[...(d.ice?[['ice',!!d.gi,d.cup]]:[]),[d.k,d.x?d.done>=d.x:!!d.cup,1,d.x&&`${NAME(d.k)} ${d.done}/${d.x}`]]:[]),...(z?[['icecream',!!z.got&&z.got.th===z.th,z.got,THICK[z.th]],...[1,0].map(n=>[z.f[n],!!z.got&&sameShake(z.got.f,z.f),1])]:[]),...(f?[...f.s.map(i=>[i,f.x?f.got.length>=f.x:f.got.includes(i),f.n>=2,f.x&&`${f.got.length}/${f.x} ${NAME(i).toLowerCase()}`]),['fries',f.n>=2,1]]:[])],r1=15*DPR,w1=(f&&f.x?140:e?110:z?108:d?(d.x?122:96):86)*DPR,[cx,cy]=at(trayX(t)+(!!f+!!d+!!e+!!z>1?57:f?46:44),BG.ys[t.lane]-(BG.tall?31:37)),lb=BG.tall?clamp(trayX(t)*K-tw/2,3*DPR,RB.w-tw-16*K)+tw+3*DPR+RB.x:0,x=Math.max(lb,clamp(cx-w1/2,0,RB.w-w1-2)),pl=d&&d.gi&&d.ip<.9&&!calm?Math.max(0,Math.min(1,d.ip/.06,(.9-d.ip)/.2)):0,y=Math.max(RB.y+4*DPR,cy-r1*rows.length-((d?10+34*pl:0)+(f&&f.x?26:0))*K),bad=frBad(t)||drBad(t)||shBad(t);if(m){c.save();c.shadowColor='rgba(20,10,40,.45)';c.shadowBlur=8*DPR}c.fillStyle='#fffaf0';R0(x,y,w1,r1*rows.length,5*DPR);c.fill();if(m)c.restore();else{c.strokeStyle=INK;c.lineWidth=2*DPR;c.strokeRect(x,y,w1,r1*rows.length)}
  c.textAlign='left';rows.forEach(([i,ok,now,say2],k)=>{const yy=y+k*r1;if(!ok&&now&&!bad){c.fillStyle='#ffc531';R0(x+DPR,yy,w1-2*DPR,r1,4*DPR);c.fill()}c.globalAlpha=ok?.35:1;c.drawImage(ic[P_(i)],x+2*DPR,yy+r1/2-5.6*DPR,25*DPR,11.2*DPR);c.fillStyle=INK;c.font=F(12.5*DPR);c.fillText(say2||(i==='fries'&&f.n===1?'1 more':NAME(i)),x+29*DPR,yy+r1*.55,w1-31*DPR);c.globalAlpha=1});
  if(bad){c.strokeStyle='#f23d2c';c.lineWidth=3*DPR;R0(x,y,w1,r1*rows.length,5*DPR);c.stroke();const[a,b]=at(trayX(t)+(frBad(t)?46:cupX(t)),BG.ys[t.lane]+8);c.font=F(12.5*DPR);c.textAlign='center';const q=c.measureText('Tap to empty').width+10*DPR;c.fillStyle='#f23d2c';R0(a-q/2,b-9*DPR,q,18*DPR,7*DPR);c.fill();c.fillStyle='#fff';c.fillText('Tap to empty',a,b+DPR)}}
 ticket(true);
 /* grill and fryer read-outs */
 for(const q of BG.kit){const wide=m?1.3:0,[x,y]=at(q.x+2-wide,q.y+23),bw=(q.w-4+wide*2)*K,bh=(q.h-25)*K,f=Math.min(bh*.78,13.5*DPR,bw/4.4);c.textAlign='center';if(m){c.fillStyle=HOV.kit===q?'#b8ffec':'rgba(255,250,240,.95)';R0(x,y,bw,bh,4*DPR);c.fill()}let s='',col=INK,bar=0,tick=[],big=1;
  if(q.k==='g'){const p=D.grill[q.q];if(p){const d=done(p),v=p.s[p.u];bar=Math.min(1,(p.s[0]+p.s[1])/HEAT);tick=SIDE.map(z=>2*z/HEAT);s=d===4?'Burnt':d?DN[d]==='Well done'?'Well':DN[d]:v>=SIDE[0]&&!p.fl?'Flip':'';col=d===4||v>BURN-4?'#f23d2c':d?'#0f6f72':INK;big=d||v>=SIDE[0]}else s=''}
  else if(q.k==='f'){const t=D.fry[q.q];if(t){bar=Math.min(1,t/DARK);tick=[GOLD/DARK];s=t<GOLD?'Frying':t>DARK?'Burnt':'Lift';col=t>DARK?'#f23d2c':t<GOLD?INK:'#0f6f72'}else{s='Fry';if(S.stock.potato<1){const jb=making('potato');s=jb?jb.at===q.q?'Wait':'':`${price('potato')*REPN*REPX()} cr`;if(jb&&jb.at===q.q)repBar(c,jb,x,y,bw);col='#f23d2c'}}}
  else if(q.k==='d'){const v=D.tap[q.q];s=NAME(q.dk);if(v){bar=v;col=v===1?'#0f6f72':INK}else if(S.stock.cup<1){const jb=making('cup');s=jb?jb.at===q.q?'Wait':'':`Cups ${price('cup')*REPN*REPX()} cr`;if(jb&&jb.at===q.q)repBar(c,jb,x,y,bw);col='#f23d2c'}}
  else if(q.k==='w'){const p=D.plates,w=p.wash;if(w){bar=w.t;s=w.t<1?'Washing':'Unload';col=w.t<1?INK:'#0f6f72'}else{s=p.dirty?`Wash ${p.dirty}`:'Washer';if(!p.clean&&p.dirty)col='#f23d2c'}}
  else if(q.k==='p'){s=`${D.plates.clean} clean`;col=D.plates.clean?'#0f6f72':'#f23d2c'}
  else if(q.k==='o'){const o=D.oven[q.q];if(o&&o.n){s=o.n>1?o.n+' slices':'1 slice';col='#0f6f72'}else if(o){bar=Math.min(1,o.t/CHAR);tick=[BAKE/CHAR];s=o.t<BAKE?'Baking':o.t>CHAR?'Burnt':'Take out';col=o.t>CHAR?'#f23d2c':o.t<BAKE?INK:'#0f6f72'}else{s='Bake pie';if(S.stock.pie<1){const jb=making('pie');s=jb?jb.at===q.q?'Wait':'':`${price('pie')*REPN*REPX()} cr`;if(jb&&jb.at===q.q)repBar(c,jb,x,y,bw);col='#f23d2c'}}}
  else if(q.k==='h'){const p=D.hold[q.q];if(p){const d=done(p);bar=Math.min(1,(p.s[0]+p.s[1])/HEAT);tick=SIDE.map(z=>2*z/HEAT);s=DN[d]==='Well done'?'Well':DN[d];col='#0f6f72'}else s='Keep warm'}
  else if(q.k==='u'){s=NAME(q.fl);if(S.stock.icecream<1){const jb=making('icecream');s=jb?jb.at===q.q?'Wait':'':`${price('icecream')*REPN*REPX()} cr`;if(jb&&jb.at===q.q)repBar(c,jb,x,y,bw);col='#f23d2c'}}
  else if(q.k==='m'){const v=D.mix,held=D.hand&&D.hand.i==='shake';if(v.on){bar=Math.min(1,v.t/SOUP);tick=[MIXED/SOUP,SMOOTH/SOUP]}
   if(v.on===1){s=v.t<MIXED?'Blending':v.t<SMOOTH?'Thick: stop?':'Smooth: stop?';col=v.t<MIXED?INK:'#0f6f72'}else if(v.on===2){s=held?'Tap to dump':THICK[v.k];col=held?'#f23d2c':'#0f6f72'}else if(v.on===3){s='Soup! Dump';col='#f23d2c'}else{s=v.s.length<2?`Scoop ${2-v.s.length}`:'Mix';if(v.s.length>1&&S.stock.cup<1){const jb=making('cup');s=jb?jb.at===q.q?'Wait':'':`Cups ${price('cup')*REPN*REPX()} cr`;if(jb&&jb.at===q.q)repBar(c,jb,x,y,bw);col='#f23d2c'}}}
  else if(q.k==='s'){const n=S.stock[q.i],jb=making(q.i);const sp=Math.ceil(n/SQ)-1;if(sp>0){const[a,b]=at(q.x+1.5,q.y+1.5),u=K*.75;c.fillStyle=INK;c.fillRect(a,b+4*u,7*u,11*u);c.fillRect(a+2*u,b,3*u,5*u);c.fillStyle=SC[q.i];c.fillRect(a+u,b+5*u,5*u,9*u);c.fillRect(a+3*u,b+u,u,4*u);if(sp>1){c.font=`700 ${9*u}px Rubik,sans-serif`;c.textAlign='center';c.lineWidth=3*u;c.strokeStyle=INK;c.strokeText(sp,a+3.5*u,b+21*u);c.fillStyle='#fff';c.fillText(sp,a+3.5*u,b+21*u);c.font=F(f)}}s=n>0?NAME(q.i):jb?'Wait':`Refill ${price(q.i)*REPX()} cr`;if(n<=3)col='#f23d2c';if(!n&&jb)repBar(c,jb,x,y,bw)}
  else if(q.k==='b'){const n=D.prep.lay.length,ok=n&&prepFits();s=ok?'Send it':n?`Prep ${n}`:'Prep';if(ok)col='#0f6f72'}
  else if(q.k==='t')s=D.tub?`Fries ${D.tub}`:'Fries';else s=NAME(q.i);
  if(bar){const warm=q.k==='g'?bar>.82&&!safe():q.k==='f'&&bar>.8||q.k==='o'&&bar>.84||q.k==='m'&&bar>(SOUP-3)/SOUP;c.fillStyle='rgba(27,20,56,.85)';const by=y-4.5*DPR;c.fillRect(x,by-2*DPR,bw,6*DPR);c.fillStyle=warm?'#f23d2c':(q.k==='f'||q.k==='o'||q.k==='m')&&bar<tick[0]?'#fff0a8':'#8fe04e';c.fillRect(x+DPR,by-DPR,(bw-2*DPR)*bar,4*DPR);c.fillStyle='#fff';for(const z of tick)c.fillRect(x+bw*z-DPR*.75,by-2*DPR,1.5*DPR,6*DPR)}
  /* flash before it burns */
  const hot=q.k==='g'?D.grill[q.q]&&!safe()&&bar>.76&&s!=='Burnt':q.k==='w'?!D.plates.clean&&(D.plates.wash?D.plates.wash.t===1:D.plates.dirty>0):q.k==='o'?bar>.84&&s!=='Burnt':q.k==='m'?D.mix.on===1&&bar>(SOUP-3)/SOUP:q.k==='f'&&D.fry[q.q]>GOLD+7&&s!=='Burnt';if(hot&&(calm||Math.sin(clock*9)>-.2)){const[a,d]=at(q.x+1,q.y+1);c.strokeStyle='#f23d2c';c.lineWidth=4*DPR;R0(a,d,(q.w-2)*K,(q.h-2)*K,6*DPR);c.stroke()}
  c.fillStyle=col;c.font=F(f);if(s)c.fillText(s,x+bw/2,y+bh*.54,bw*.96)}
 const hb=S.day<=2?hint():null,ring=(b)=>{const[a,d]=at(b.x+1,b.y+(b.k?1:4)),q=calm?1:.6+.4*Math.sin(clock*6);c.strokeStyle=`rgba(255,197,49,${q})`;c.lineWidth=4*DPR;R0(a,d,(b.w-2)*K,(b.h-(b.k?2:4))*K,8*DPR);c.stroke()};
 /* the streak */
 if(D.run1>1){const s=`${D.run1} in a row, tips ×${mult()}`;c.font=F(15*DPR);c.textAlign='center';const w=c.measureText(s).width+20*DPR,x=RB.w-w-10*DPR;c.fillStyle='#ffc531';R0(RB.x+x,RB.y+9*DPR,w,26*DPR,13*DPR);c.fill();if(!m){c.strokeStyle=INK;c.lineWidth=2*DPR;c.stroke()}c.fillStyle=INK;c.fillText(s,RB.x+x+w/2,RB.y+22.5*DPR)}
 BG.bins.forEach((b,k)=>{const bwide=m?1.2:0,[x,y]=at(b.x+3-bwide,b.y+18),bw=(b.w-6+bwide*2)*K,bh=(b.h-21)*K,n=b.i==='top'?null:S.stock[b.i],f=Math.min(bh*.5,14*DPR,bw/4.6);c.textAlign='center';c.fillStyle=INK;c.font=F(f);
  if(m){c.fillStyle='rgba(255,250,240,.94)';R0(x,y,bw,bh,5*DPR);c.fill();c.fillStyle=INK}
  if(n===null){if(!bigOn()||autoDrum)c.fillText(face()==='mid'?'Mid bun':'Top bun',x+bw/2,y+bh*.53,bw*.96);else{/* the lever: this half of the bin flips the drum */
    const mid=face()==='mid',w=Math.min(bw*.62,34*DPR),h=Math.min(bh*.34,9*DPR),X=x+(bw-w)/2,Y=y+bh*.6;c.fillText(mid?'Mid bun':'Top bun',x+bw/2,y+bh*.3,bw*.96);
    c.fillStyle=mid?'#0f6f72':'#8a85a8';R0(X,Y,w,h,h/2);c.fill();c.fillStyle='#ffc531';R0(X+(mid?w*.52:0),Y-h*.2,w*.48,h*1.4,h*.7);c.fill();c.strokeStyle=INK;c.lineWidth=DPR;R0(X+(mid?w*.52:0),Y-h*.2,w*.48,h*1.4,h*.7);c.stroke()}}else{c.fillText(NAME(b.i),x+bw/2,y+bh*.3,bw*.96);c.fillStyle=n?'#0f6f72':'#f23d2c';c.font=`700 ${f}px Rubik,sans-serif`;const jb=making(b.i);if(jb){repBar(c,jb,x,y,bw);c.fillStyle='#0f6f72'}c.fillText(n?String(n):jb?jb===D.rep[0]?'Replicating':'Queued':`${REPN} for ${price(b.i)*REPN*REPX()} cr`,x+bw/2,y+bh*.74,bw*.96)}
  });if(hb)ring(hb);
 c.restore();
}
