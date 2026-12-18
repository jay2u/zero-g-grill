/* the milkshake mixer and the warming tray, played with the mouse on a phone, in both looks. And a game from before them gets the mixer on its shelf */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/fonts\.g/,r=>r.fulfill({path:'fonts.css',contentType:'text/css'}));await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(300);
const want=(n,a,b)=>console.log(a===b?'   ':'ERR ',n,a,a===b?'':'wanted '+b),ev=(f,a)=>p.evaluate(f,a),dir=process.env.SHOT||require('os').tmpdir();
await p.click('#begin');
/* the menu editor redraws after every button */
const txt=s=>p.locator(s).first().textContent(),layers=()=>p.locator('.ly').count();
await p.click('[data-m="1"]');want('choosing a burger shows it',await p.locator('[data-m="1"]').getAttribute('aria-pressed'),'true');
const n=await layers();await p.click('[data-a=patty]');want('adding a layer',String(await layers()),String(n+1));await p.click('.ly .rm');want('removing one',String(await layers()),String(n));
/* every price button, once its station is on the counter */
const priced=async(k,l)=>{const b=p.locator(`button[data-${k}$=",1"]`),out=b.locator('xpath=../output'),was=parseInt(await out.textContent());await b.click();want(`the ${l} button`,String(parseInt(await out.textContent())-was),'1')};
await priced('p','burger price');await priced('fp','fries price');await priced('dp','drinks price');
await p.click('.socks [data-lo=fries]');await p.click('.socks [data-lo=drinks]');await p.click('.shelf [data-lo=shake]');want('mixer plugged in',await ev(()=>[+T.S.grill,+T.S.shake,+T.S.drinks].join('')),'110');
await priced('mp','shake price');await p.click('.socks [data-lo=grill]');await p.click('.shelf [data-lo=oven]');await priced('pp','pie price');await p.click('.socks [data-lo=oven]');await p.click('.shelf [data-lo=grill]');
await ev(()=>{T.S.cash=300;T.S.day=4;T.S.seed=5});await p.click('#open');if(await ev(()=>T.phase!=='day'))await p.click('#open');await p.waitForTimeout(400);
/* a canvas cell, or the burger on the first tray, in page pixels */
const at=(k,q=0)=>ev(([k,q])=>{const r=document.querySelector('#cv').getBoundingClientRect(),dpr=devicePixelRatio,c=k==='tray'?null:T.BG.kit.filter(c=>c.k===k)[q],x=c?c.x+c.w/2:T.trayX(T.D.trays[0]),y=c?c.y+c.h/2:T.BG.ys[T.D.trays[0].lane]-12;return[r.left+(T.RB.x+x*T.BG.K)/dpr,r.top+(T.RB.y+y*T.BG.K)/dpr]},[k,q]);
const tap=async(k,q)=>{await p.mouse.click(...await at(k,q));await p.waitForTimeout(60)},drag=async(a,b)=>{const A=await at(...a),B=await at(...b);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:8});await p.mouse.up();await p.waitForTimeout(60)},run=s=>ev(s=>{for(let i=0;i<s*60;i++)T.tick(1/60)},s),mix=()=>ev(()=>[T.D.mix.s.join('+'),T.D.mix.on,T.D.mix.k].join());
want('cells on the counter',await ev(()=>T.BG.kit.map(c=>c.k).join('')),'gggghhuuuum');
await tap('u',0);await tap('u',1);await tap('u',2);want('two scoops at most',await mix(),'vanilla+choc,0,0');
await tap('m');await tap('m');want('too early to stop',await mix(),'vanilla+choc,1,0');
await run(4);await tap('m');want('stopped thick',await mix(),'vanilla+choc,2,0');
await ev(()=>{T.pourOut();T.scoop(3);T.scoop(3);T.mixTap()});await run(12);await tap('m');want('stopped smooth',await mix(),'local+local,2,1');
await ev(()=>{T.pourOut();T.scoop(0);T.scoop(2);T.mixTap()});await run(27);want('left too long',await mix(),'vanilla+berry,3,0');await tap('m');want('soup poured away',await mix(),',0,0');
/* a patty: onto the grill, flipped, cooked, then into the warming tray */
await ev(()=>{T.D.grill[0]={s:[6,6],u:1,fl:1}});await drag(['g',0],['h',0]);want('patty in the warming tray',await ev(()=>[!T.D.grill[0],!!T.D.hold[0],T.done(T.D.hold[0])].join()),'true,true,2');
await run(14);want('it cooks on to well done',String(await ev(()=>T.done(T.D.hold[0]))),'3');await run(60);want('and never burns',String(await ev(()=>T.done(T.D.hold[0]))),'3');
/* serve both onto a tray whose ticket asks for them */
await ev(()=>{for(let i=0;i<60*90&&!T.D.trays.length;i++)T.tick(1/60)});await ev(()=>{const t=T.D.trays[0];Object.assign(t,{ord:['patty','top'],od:[3,0],lay:[],fr:null,dr:null,pi:null,sh:{f:['choc','berry'],th:0,got:null},u:.4});T.scoop(2);T.scoop(1);T.mixTap()});
await run(3.5);await tap('m');await p.screenshot({path:dir+'/zg-shake-retro.png'});
await drag(['m'],['tray']);want('shake on the tray, either flavour order',await ev(()=>[!!T.D.trays[0].sh.got,T.shOk(T.D.trays[0])].join()),'true,true');
await drag(['h',0],['tray']);want('patty from the warming tray',await ev(()=>[T.D.trays[0]?.lay[0],!T.D.hold[0]].join()),'patty,true');
await ev(()=>{T.D.grill[1]={s:[6,6],u:1,fl:1};T.park(1,1);T.scoop(0);T.scoop(1);T.mixTap();T.setLook('modern')});await p.waitForFunction(()=>T.three,null,{timeout:150000});await p.waitForTimeout(1500);await p.screenshot({path:dir+'/zg-shake-modern.png'});
await ev(()=>{const s=JSON.parse(JSON.stringify(T.S));delete s.shake;delete s.has.shake;delete s.stock.icecream;delete s.mp;Object.assign(s,{begun:1,grill:true,fries:true,drinks:true});localStorage.setItem('zero-g-grill-1',JSON.stringify(s))});await p.reload();await p.waitForTimeout(500);
want('an older game gets the mixer on its shelf',await ev(()=>[+T.S.has.shake,+T.S.shake,T.S.mp,T.S.stock.icecream].join()),'1,0,8,0');
await b.close()})();
