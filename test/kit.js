const {chromium}=require('playwright');
(async()=>{const modern=process.argv.includes('modern'),which=process.argv[2]||'all',tag=modern?'m':'r';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const[n,w,h,dpr]of[['desk',1280,800,1],['phone',390,844,2]]){if(which!=='all'&&which!==n)continue;
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});p.on('pageerror',e=>console.log(n,'ERR',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>m.type()==='error'&&console.log(n,m.text().slice(0,300)));
await p.route(/three\.min\.js/,r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'text/javascript'}));await p.route(/fonts\.g/,r=>r.fulfill({path:'fonts.css',contentType:'text/css'}));
await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(400);await p.evaluate(()=>Promise.all(['700 20px "Pixelify Sans"','400 20px Bungee','700 20px Rubik'].map(f=>document.fonts.load(f))));
await p.evaluate(()=>{self.HOLD=1});if(modern){await p.evaluate(()=>T.setLook('modern'));await p.waitForFunction(()=>T.three,{timeout:120000}).catch(()=>console.log('no three'));await p.waitForTimeout(300)}
const R=async f=>{await p.evaluate(()=>{T.fit();T.render(1/30);T.render(1/30)});await p.screenshot({path:`${tag}-${n}-${f}.png`,timeout:120000})};
await R('setup');await p.click('#begin');
await p.evaluate(()=>{T.S.seed=5;T.S.found={melt:1};T.S.day=4;T.S.cash=200;T.ui()});await R('plan');
await p.evaluate(()=>{T.S.fp=2;T.preset();T.openDay()});
const step=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++){T.fit();T.tick(1/30)}},s);
await step(8);await p.evaluate(()=>{T.lay1(0);T.lay1(1);T.basket1(0);T.tap1(0);if(T.D.plates){T.D.plates.dirty=2;T.D.plates.clean=1}});await step(4.3);await p.evaluate(()=>{T.flip(0);T.lay1(2)});await step(3);await p.evaluate(()=>{T.basket1(0);T.basket1(1);T.wash1();if(T.D.plates)T.D.plates.dirty=2});
await step(2);await p.evaluate(()=>{const t=T.live1()[0];T.D.run1=4;if(t){t.fr={s:['mayo','ketchup'],n:0,got:[]};T.side(t,'fries');T.side(t,'fries');T.side(t,'mayo');const i=T.wants(t);if(i==='patty')T.put1(t,'patty',2);else T.put1(t,i);const j=T.wants(t);if(j!=='patty')T.put1(t,j);t.dr={k:'cola',ice:true,cup:null,gi:0};T.drink(t,'cola')}T.tap1(1)});await step(1);await R('cook');
await p.evaluate(()=>{T.S.gear.belt=1;T.ui()});await step(9);await p.evaluate(()=>{for(const t of T.live1()){if(!t.fr)t.fr={s:['peanut'],n:1,got:[]};if(!t.dr){t.dr={k:'nova',ice:false,cup:null,gi:0}}}});await step(.3);await R('two');
await p.close()}await b.close()})()
