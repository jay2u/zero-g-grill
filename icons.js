/* app icons from the game's own pixel burger */
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts\.g/,r=>r.abort());await p.goto('file://'+__dirname+'/index.html#test');await p.waitForTimeout(400);
const out=await p.evaluate(()=>{const mk=(size,round)=>{const k=Math.max(1,Math.round(size/88)),L=Math.ceil(size/k),m=Math.floor(L/2),c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d',{willReadFrequently:true});
 for(let Y=0;Y<L;Y++)for(let X=0;X<L;X++){const a=Math.atan2(Y-m+.5,X-m+.5);x.fillStyle=Math.floor((a+Math.PI)/(Math.PI/8))%2?'#16969a':'#0f6f72';x.fillRect(X,Y,1,1)}
 if(L>70){x.fillStyle='#fff6e4';for(const[a,b]of[[.12,.16],[.86,.13],[.8,.86],[.14,.84],[.93,.5],[.06,.45],[.5,.07]])x.fillRect(Math.round(a*L),Math.round(b*L),2,2)}
 const F=T.FOOD,H={bun:6,patty:6,cheese:1,lettuce:3,sauce:1},base=m+20;x.fillStyle='#0a4d52';for(let i=-27;i<=27;i++){const h=Math.round(Math.sqrt(1-(i/28)**2)*7);x.fillRect(m+i,base+5-h,1,h*2)}
 let y=base;for(const i of['bun','patty','cheese','lettuce','sauce','top']){x.drawImage(F[i],m-37,y-34);y-=H[i]||0}
 const d=document.createElement('canvas');d.width=d.height=size;const z=d.getContext('2d');z.imageSmoothingEnabled=false;if(round){z.beginPath();z.roundRect(0,0,size,size,size*.2);z.clip()}z.drawImage(c,0,0,L*k,L*k);return d.toDataURL('image/png').split(',')[1]};
 return{'icon-192.png':mk(192,1),'icon-512.png':mk(512,1),'maskable-192.png':mk(192,0),'maskable-512.png':mk(512,0),'apple-touch-icon.png':mk(192,0),'favicon.png':mk(96,1)}});
fs.mkdirSync('site',{recursive:true});for(const k in out)fs.writeFileSync('site/'+k,Buffer.from(out[k],'base64'));await b.close()})()
