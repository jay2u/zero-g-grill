/* On the House: three knocks on the replicator, a treat for everyone in the room, once a day. With the mouse, in both looks */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const dir=process.env.SHOT||require('os').tmpdir();
await Promise.all([['retro',390,844],['modern',1280,800]].map(async([look,w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route(/fonts\.g/,r=>r.fulfill({path:'fonts.css',contentType:'text/css'}));await p.route(/jsdelivr.*three/,r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'text/javascript'}));
 await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(300);
 const want=(n,a,b)=>console.log(a===b?'   ':'ERR ',look,n,a,a===b?'':'wanted '+b),ev=(f,a)=>p.evaluate(f,a);
 if(look==='modern'){await ev(()=>T.setLook('modern'));await p.waitForFunction(()=>T.look==='modern',null,{timeout:180000})}
 await p.click('#begin');await ev(()=>{T.S.day=3;T.S.cash=500;for(const k in T.S.stock)T.S.stock[k]=99;T.openDay();self.HOLD=1});
 const run=s=>ev(s=>{for(let i=0;i<s*60;i++)T.tick(1/60);T.render(1/60)},s),shot=n=>p.screenshot({path:`${dir}/party-${look}-${n}.png`});
 const knock=async()=>{const q=await ev(()=>{T.fit();const[x,y]=T.roomAt(-86,0,14),r=document.getElementById('cv').getBoundingClientRect();return{x:r.left+x/devicePixelRatio,y:r.top+y/devicePixelRatio}});await p.mouse.click(q.x,q.y)};
 /* a mouse over the cabinet wakes it: the hint */
 {const q=await ev(()=>{T.fit();const[x,y]=T.roomAt(-86,0,14),r=document.getElementById('cv').getBoundingClientRect();return{x:r.left+x/devicePixelRatio,y:r.top+y/devicePixelRatio}});await run(1);await shot('0idle');await p.mouse.move(q.x,q.y);want('the pointer says there is something here',await ev(()=>document.getElementById('cv').style.cursor),'pointer');await run(1.1);await shot('0hint');await p.mouse.move(5,h-5)}
 await ev(()=>{T.D.ppl.length=0;T.D.q.length=0});
 for(let i=0;i<3;i++)await knock();want('an empty room does not start a party',await ev(()=>!!T.D.party),false);
 for(let i=0;i<120&&await ev(()=>T.D.ppl.length<3||!T.D.ppl.some(p=>p.st==="in"&&p.x>-50&&p.kind!=='Babe'));i++)await run(1);
 /* let one of them walk out angry, so there is somebody to turn round */
 await ev(()=>{/* not somebody still by the door, who would be gone before we look, nor a sister: her scene takes the knocks */const q=T.D.ppl.find(p=>p.st==='in'&&p.x>-50&&p.kind!=='Babe');if(q)q.pat=.01});await run(.3);
 await knock();await knock();want('two knocks are not enough',await ev(()=>!!T.D.party),false);await knock();want('three knocks boot the cabinet',await ev(()=>T.D.party?.st),'boot');
 console.log("    in the room:",await ev(()=>T.D.ppl.map(p=>p.st).join()));const t0=await ev(()=>T.D.t);await run(2.7);await shot('1boot');await run(1);want('then the menu',await ev(()=>T.D.party.st),'menu');await shot('2menu');want('the shift stands still',await ev(()=>T.D.t),t0);
 await p.keyboard.press('0');await run(.1);want('not now closes it',await ev(()=>!T.D.party&&!T.D.partied),true);
 for(let i=0;i<3;i++)await knock();await run(3.5);
 const was=await ev(()=>({cash:T.S.cash,rep:T.S.rep=50,n:T.D.ppl.length,lost:T.D.ppl.reduce((a,p)=>a+(p.lost||0),0),angry:T.D.ppl.filter(p=>p.lost).length}));want('somebody to turn round',was.angry>0,true);
 await p.click(look==='modern'?'[data-t=cake]':'[data-t=slider]');/* the party tune takes over while music is on */
 await ev(()=>T.setTune(0));await run(1.6);await shot('3disco');await run(1.7);await shot('3cannon');await run(2);await shot('4eat');await run(3.5);await shot('4demo');await run(20);
 const is=await ev(()=>({party:!!T.D.party,done:T.D.partied,rep:T.S.rep,boost:T.D.boost,tips:T.D.tips,full:T.D.ppl.filter(p=>p.st==='in').every(p=>p.pat>p.max-25)}));
 want('the party ends',is.party,false);want('patience refilled',is.full,true);want('tips are up',is.boost,1.25);console.log('   ',look,'guests',was.n,'reputation +',(is.rep-was.rep).toFixed(1),'lost won back',was.lost.toFixed(1),'tips',is.tips,'cash',Math.round(was.cash),'-> paid');
 await knock();await knock();await knock();want('only once a day',await ev(()=>!!T.D.party),false);
 /* surprise me, on fresh days, until both a treat and a mishap have been seen */
 const seen={};for(let k=0;k<12&&!((seen.duck||seen.hat)&&Object.keys(seen).length>1);k++){await ev(k=>{T.S.day=3;T.S.seed=k+1;T.S.cash=500;for(const k in T.S.stock)T.S.stock[k]=99;T.openDay()},k);for(let i=0;i<60&&await ev(()=>T.D.ppl.length<2);i++)await run(1);for(let i=0;i<3;i++)await ev(()=>T.knock());await run(3.3);
  const what=await ev(()=>{T.treat('surprise');return T.D.party.what});if(!seen[what]){seen[what]=1;await run(5);await shot('5'+what);if(k%2){const c=await ev(()=>{const r=document.getElementById('cv').getBoundingClientRect();return{x:r.left+r.width/4,y:r.top+40}});await p.mouse.click(c.x,c.y);await run(.1);want('a tap cuts the show short',await ev(()=>!!T.D.party),false)}}await run(20)}
 want('a mishap turned up',!!(seen.duck||seen.hat),true);console.log('   ',look,'surprises seen:',Object.keys(seen).join());
 await p.close()}));
await b.close()})();
