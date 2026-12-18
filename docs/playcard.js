/* builds docs/playcard.pdf, a three-page guide to the game with annotated screenshots. Run from anywhere after `sh build.sh`: node docs/playcard.js */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
/* likes, avoids, layers and purse come from the rules themselves, so the table follows the game */
const G=new Function('document','matchMedia','localStorage',fs.readFileSync(path.join(root,'2-sim.js'),'utf8')+';return{WHO,ING,STN,READY,SLOTS}')({},()=>({matches:true}),{});
const WHO=Object.entries(G.WHO).map(([k,w])=>{const home=G.STN.findIndex(s=>s.new&&s.new[0]===k),ok=([i])=>G.ING[i].st===undefined||G.ING[i].st===(k==='Flurf'?1:k==='Drift'?2:-1),
 by=f=>Object.entries(w.w).filter(ok).filter(([,v])=>f(v)).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([i])=>G.ING[i].n.toLowerCase());
 return[k,by(v=>v>0).slice(0,3).join(', '),by(v=>v<=-.15).slice(0,2).join(', '),w.i,w.b<=13?'small':w.b<=16?'middling':w.b<=18?'deep':'deepest',home>0?G.STN[home].n:'']}).sort((a,b)=>!!a[5]-!!b[5]);
const table=(head,rows)=>`<table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});await p.goto('file://'+root+'/index.html#test');await p.waitForTimeout(400);
 /* the species as the game draws them, from "Who you feed" at each station */
 const img={};for(let st=0;st<3;st++){await p.click('#anew').catch(()=>{});await p.evaluate(st=>{T.S.begun=0;T.S.st=st;T.ui()},st);await p.click('#begin');Object.assign(img,await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.feed .who span')].map(s=>[s.childNodes[1].textContent,s.querySelector('img').src]))))}
 /* the pictures: a phone on day 4, with numbers on the things to look at */
 const shots={},hints={},ph=await b.newPage({viewport:{width:390,height:1000},deviceScaleFactor:2});await ph.route(/fonts\.g/,r=>r.fulfill({path:path.join(root,'fonts.css'),contentType:'text/css'}));
 await ph.goto('file://'+root+'/index.html#test');await ph.waitForTimeout(400);await ph.click('#begin');
 const shot=async(name,marks,first)=>{if(first)await ph.evaluate(q=>{const e=document.querySelector(q),b=document.getElementById('body');b.scrollTop+=e.getBoundingClientRect().top-b.getBoundingClientRect().top-8},first);await ph.waitForTimeout(200);
  const lost=await ph.evaluate(marks=>marks.map(([q,x,y],i)=>{let px=x,py=y;if(q){const e=document.querySelector(q);if(!e)return q;const r=e.getBoundingClientRect();px=r.left+x;py=r.top+y}
   const m=document.createElement('i');m.className='mark';m.textContent=i+1;m.style.cssText=`position:fixed;z-index:99;left:${px-13}px;top:${py-13}px;width:22px;height:22px;border:2px solid #fff;border-radius:50%;background:#1b1438;color:#ffd84a;font:700 14px/22px sans-serif;text-align:center;font-style:normal`;document.body.append(m)}).filter(Boolean),marks);
  if(lost.length)console.log('ERR not found in',name,lost);shots[name]=(await ph.screenshot({type:'jpeg',quality:88})).toString('base64');await ph.evaluate(()=>document.querySelectorAll('.mark').forEach(e=>e.remove()))};
 await ph.setViewportSize({width:390,height:1150});const small=await ph.addStyleTag({content:'#app{grid-template:auto 190px minmax(0,1fr)/minmax(0,1fr)!important}'});await ph.evaluate(()=>{const S=T.S;S.seed=5;S.day=4;S.cash=400;S.rep=70;S.gear.screen=1;S.tired={'Gloop|cheese,lettuce,sauce,tomato':.2};T.ui()});
 await shot('plan',[['#tabs',8,2],['#body .card',0,0],['.lo',0,-4],['.feed',0,0],['.menu',0,0],['#open',0,0]]);
 await ph.setViewportSize({width:390,height:1330});await ph.click('[data-m="1"]');await shot('edit',[['#lay',0,0],['.pal',0,-10],['div:has(>.pal) ~ .card',0,0],['div:has(>.pal) ~ .card ~ .card',0,0],['.tnote ~ .tnote',0,8],['div:has(>.pal) ~ .sum',0,4]],'#lay');
 await small.evaluate(e=>e.remove());await ph.setViewportSize({width:390,height:844});await ph.evaluate(()=>{T.preset();T.openDay();self.HOLD=1;for(let i=0;i<690;i++){T.fit();T.tick(1/30)}T.lay1(0);for(let i=0;i<90;i++){T.fit();T.tick(1/30)}T.D.msg='';T.D.msgT=0;T.tick(0);T.render(0)});
 const at=await ph.evaluate(()=>{const cv=document.getElementById('cv').getBoundingClientRect(),dpr=devicePixelRatio,xy=(x,y)=>[cv.left+(T.RB.x+x*T.BG.K)/dpr,cv.top+(T.RB.y+y*T.BG.K)/dpr],t=T.live1()[0],g=T.BG.kit.find(c=>c.k==='g'),n=T.BG.bins[0];
  return{ticket:t&&xy(T.trayX(t)-34,T.BG.ys[t.lane]-58),grill:g&&xy(g.x+4,g.y),bins:xy(n.x+2,n.y)}});
 await shot('day',[[null,30,120],['#upnext',2,2],[null,...(at.ticket||[60,420])],[null,...(at.grill||[20,640])],[null,...at.bins],['#pace',4,0]]);
 await ph.evaluate(()=>{for(let i=0;i<20000&&T.phase==='day';i++){T.askNo();T.tick(1/15)}Object.assign(T.D,{why:{'Queue too long':6,'Bored of the menu':3,'Too expensive':2,'Nothing they like':1},nk:{Zib:1},sold:11,perfect:10,top1:6,rev:178,tips:61,spent:74,news:[],rot:4,gift:0,fsold:6,dsold:7,psold:0});T.S.hist[T.S.hist.length-1]=143;T.S.cash=520;T.ui();T.fit();T.render(0)});
 const why=await ph.evaluate(()=>{const b=document.getElementById('body'),e=b.querySelector('.gr');return!!e});if(!why)console.log('ERR no report');
 await shot('night',[['.gr',-10,-20],['.gr ~ p',-10,9],['.gr ~ p ~ p',-10,9],['#next',0,0]],'.gr');
 hints.plan=['<b>Menu, Stock, Kitchen:</b> plan here before you open.','<b>Today’s crowd</b> and what’s in and out of fashion.','<b>Stations:</b> tap to choose three. “Lost” means sales you’ll miss.','<b>Who you feed:</b> each species’ best burger. “Nothing yet” means add one.','<b>Your burgers</b> with price, likely sales and who is bored of it.','<b>Open.</b> It shows what your shopping will cost.'];
 hints.edit=['<b>The layers,</b> top to bottom. Drag to reorder.','<b>Add on top:</b> the ingredients on sale.','<b>Layer order:</b> combos this burger makes.','<b>Each species:</b> their face, what they’d pay, and boredom. Red means your price is too high for them.','<b>The hint:</b> the change that would win a bored species back.','<b>Price.</b> Keep it just under what your main customers pay.'];
 hints.day=['<b>The diner:</b> watch the queue. Four is full, and more will leave.','<b>Order screen</b> (kitchen upgrade): the next two customers and their extras.','<b>Ticket:</b> build from the bottom up. The next layer is highlighted.','<b>Grill:</b> tap to flip, drag to the bun when done.','<b>Bins:</b> drag onto the burger. The number is your stock. Empty? Tap to replicate.','<b>Belt speed:</b> Slow is fine while you learn.'];
 hints.night=['<b>Who you missed,</b> most common reason first.','<b>What to try</b> about the top reason.','<b>Species who found nothing:</b> cook for them.','<b>Next day:</b> then act on it in the Menu tab.'];
 const pic=(n,t)=>`<div><h2>${t}</h2><img class="shot" src="data:image/jpeg;base64,${shots[n]}"><ol>${hints[n].map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
 /* the newcomers, who are not in port on day one */
 await p.evaluate(()=>{T.S.port=['Vant','Morrow','Skrit','Zib','Unit'];T.ui()});Object.assign(img,await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.feed .who span')].map(s=>[s.childNodes[1].textContent,s.querySelector('img').src]))));
 const font=(f,w)=>`@font-face{font-family:${f};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${root}/node_modules/@fontsource/${f.toLowerCase()}/files/${f.toLowerCase()}-latin-${w}-normal.woff2`).toString('base64')})}`;
 const html=`<!DOCTYPE html><meta charset="utf-8"><style>${font('Bungee',400)}${font('Rubik',400)}${font('Rubik',700)}
 @page{size:A4;margin:11mm}body{margin:0;font:9.2pt/1.3 Rubik,sans-serif;color:#1b1438}h1,h2{font-family:Bungee;font-weight:400;margin:0}h1{font-size:23pt}h2{font-size:11.5pt;margin:9px 0 4px;border-bottom:2.5px solid #1b1438}
 p{margin:3px 0}ul{margin:3px 0;padding-left:15px}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:middle;padding:1px 7px 1px 0;border-bottom:1px solid #c9c2dd}th{font-size:8.4pt}
 img{width:22px;height:22px;object-fit:contain;image-rendering:pixelated;vertical-align:middle;margin-right:5px}.two{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
 .page{break-before:page;display:grid;grid-template-columns:1fr 1fr;gap:0 9mm;align-items:start}.page h2{margin-top:0}img.shot{display:block;width:100%;height:178mm;object-fit:contain;object-position:top;image-rendering:auto;margin:0 0 4px}ol{margin:4px 0;padding-left:17px;font-size:9pt}</style>
 <h1>Zero-G Grill: the play card</h1><p><b>The short version:</b> keep two or three strong burgers, raise prices when the queue overflows, and change an ingredient when a species gets bored.</p>
 <h2>When to change the menu</h2>${table(['What you see','What to do'],[
  ['“Gloops are bored of it” (Menu tab)','Open the burger: the hint names a change that wins them back. Or rest it. Reordering layers doesn’t count.'],
  ['“In fashion” and “Out” (from day 3, every 3 days)','Add the fashionable one where it suits. Drop the other.'],
  ['New ingredients (days 3 and 5)','Onion with pickle, then bacon and glow jelly.'],
  ['“Queue too long” (day report)','Raise prices 1 or 2 cr. You can’t serve them all anyway.'],
  ['“Too expensive”','Lower the price, or drop a layer they dislike.'],
  ['“Nothing they like” or “Nothing yet”','Add a burger made of what that species likes.'],
  ['A regular visits today','Meet their wish. Two perfect orders earn a lasting favour.'],
  ['“Forecast: mostly Haulers”','Have your best burger for them on, and stock for it.'],
  ['“Tomorrow in port” (evening report)','Cook for the newcomers before you open: see what they like below.'],
  ['Grill left out today',`Favour burgers without a patty: meat pays ${G.READY*100}% less.`]])}
 <h2>Who likes what</h2>${table(['Species','Likes','Avoids','Layers','Purse'],WHO.map(([k,l,a,n,m,st])=>[`<img src="${img[k]}"><b>${k}</b>${st?` <small>(${st})</small>`:''}`,l,a,n,m]))}
 <div class="two"><div><h2>Building a burger</h2><ul><li>Check “pays X cr” under each species and price a little below your main customers.</li><li>A second helping of one ingredient counts for much less.</li><li>Cheese or sauce right on the patty helps. Something wet on the bottom bun hurts. The rest you discover by selling.</li><li>Boredom grows with each sale and wears off by about two sales a day. Alternate your favourites.</li></ul></div>
 <div><h2>Running the day</h2><ul><li><b>Stock:</b> “Stock for about” goes by what you served yesterday. Add a few if you sold out. An empty bin can be replicated, at double price.</li><li><b>Grill:</b> flip once. The longer it lies, the more done it gets. Red means it’s about to burn.</li><li><b>Three stations a day:</b> without fries, drinks or oven you miss those sales; without the washer, plates cost 1 cr each.</li><li><b>Pies</b> take a while: start one before anybody asks.</li><li><b>Vant and Morrow</b> are rich and unforgiving: letting one down costs double reputation.</li><li><b>Line-up:</b> from day 4 two species leave and two arrive every few days.</li><li><b>Easy going</b> (new-game screen) makes all of it gentler.</li></ul></div></div>
 <div class="page">${pic('plan','Before you open')}${pic('edit','Building a burger')}</div><div class="page">${pic('day','During the day')}${pic('night','After closing')}</div>`;
 await p.setContent(html,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 const pdf=await p.pdf({path:path.join(__dirname,'playcard.pdf'),preferCSSPageSize:true,printBackground:true});console.log('pages',(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,'species drawn',Object.keys(img).length);await b.close()})();
