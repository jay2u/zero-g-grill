/* off-menu requests: someone finds nothing, asks for their own burger; take it, build it, get paid. Then one that runs out. args: phone, modern */
const {chromium}=require('playwright');(async()=>{const modern=process.argv.includes('modern'),phone=process.argv.includes('phone'),tag=(modern?'m':'r')+(phone?'p':'d');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:800},deviceScaleFactor:phone?2:1});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/three\.min\.js/,r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'text/javascript'}));await p.route(/fonts\.g/,r=>r.fulfill({path:__dirname+'/../fonts.css',contentType:'text/css'}));await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(400);await p.evaluate(()=>{self.HOLD=1});
if(modern){await p.evaluate(()=>T.setLook('modern'));await p.waitForFunction(()=>T.three,{timeout:120000});await p.waitForTimeout(300)}
/* the first seed that brings somebody with a wish */
const setup=async()=>{for(let s=1;s<40;s++){const a=await setup1(s);if(a)return a}return null},setup1=s=>p.evaluate(seed=>{const S=T.S;Object.assign(S,{begun:1,day:4,cash:500,grill:false,fries:false,drinks:false,plates:false,oven:false,seed});S.menu=[{n:'Garden Variety',l:['lettuce','tomato','cheese','sauce'],p:11}];for(const k in S.stock)S.stock[k]=20;T.ui();T.openDay();
 const D=T.D;for(let i=0;i<60*90&&!D.ask;i++)T.tick(1/60);return D.ask?{who:D.ask.p.kind,l:D.ask.b.l,p:D.ask.b.p}:null},s);
const a=await setup();console.log('asked',JSON.stringify(a));if(!a)process.exit(1);
await p.evaluate(()=>{T.fit();T.render&&T.render(0)});await p.waitForTimeout(300);await p.screenshot({path:`ask-${tag}.png`});
const over=await p.evaluate(()=>{T.D.msg='A long line that needs more than one row on a telephone, so it would end up behind the request.';T.D.msgT=9;T.tick(.001);return document.getElementById('say').textContent});if(over)process.exitCode=1;console.log(over?'ERR':'ok','nothing said behind the request',over);
console.log('box says',await p.locator('#askt').textContent());
await p.click('#ay');const r=await p.evaluate(async()=>{const D=T.D,S=T.S,c0=S.cash,id=D.ask?-1:D.q.at(-1).id;for(let i=0;i<60*60&&!D.trays.some(t=>t.id===id);i++)T.tick(1/60);const t=D.trays.find(t=>t.id===id);if(!t)return{err:'no tray'};
 const ord=[...t.ord];for(const x of ord){T.put1(t,x)}for(let i=0;i<60*60&&(D.trays.includes(t)||D.ppl.some(p=>p.st==="bag"));i++)T.tick(1/60);return{name:t.name,ord,served:!D.trays.includes(t),cash:Math.round(S.cash-c0),sold:D.sold}});
console.log('built',JSON.stringify(r));
const a2=await setup();console.log('asked again',!!a2);await p.evaluate(()=>{for(let i=0;i<60*9;i++)T.tick(1/60)});console.log('after 9 s',await p.evaluate(()=>({ask:!!T.D.ask,why:T.D.why,nk:T.D.nk,msg:T.D.msg})),'box hidden',await p.locator('#ask').isHidden());
await b.close()})();
