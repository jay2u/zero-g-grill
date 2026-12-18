/* the sockets on a phone: tap, drag by mouse and finger, swap, a day, a reload. And old saves get sockets */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640},hasTouch:true});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/fonts\.g/,r=>r.fulfill({path:'fonts.css',contentType:'text/css'}));await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(300);
const st=()=>p.evaluate(()=>['grill','fries','drinks','plates','oven'].map(k=>+T.S[k]).join('')),want=(n,a,b)=>console.log(a===b?'   ':'ERR ',n,a,a===b?'':'wanted '+b);
await p.click('#begin');want('new game',await st(),'11100');await p.click('.shelf [data-lo=plates]');want('a tap with full sockets changes nothing',await st(),'11100');
const socks=()=>p.evaluate(()=>[...document.querySelectorAll('.socks>*')].map(e=>e.dataset.lo||'-').join()),mid=async s=>{await p.locator(s).scrollIntoViewIfNeeded();const r=await p.locator(s).boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const drag=async(a,b)=>{await p.locator(b).scrollIntoViewIfNeeded();const A=await mid(a),B=await mid(b);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:8});await p.mouse.up();await p.waitForTimeout(50)};
await drag('.shelf [data-lo=oven]','.socks [data-sock="0"]');want('drop on a full socket swaps',await socks(),'oven,fries,drinks');
await drag('.socks [data-lo=oven]','.socks [data-sock="2"]');want('socket to socket trades places',await socks(),'drinks,fries,oven');
await drag('.socks [data-lo=drinks]','.shelf');want('dragged out',await socks(),'-,fries,oven');
await p.click('.socks [data-lo=oven]');want('tap unplugs',await socks(),'-,fries,-');
await p.click('.shelf [data-lo=oven]');want('tap plugs into the first free socket',await socks(),'oven,fries,-');
await drag('.shelf [data-lo=drinks]','.socks [data-sock="2"]');want('drag into a free socket',await socks(),'oven,fries,drinks');
{/* a finger */const t=await p.context().newCDPSession(p),a='.shelf [data-lo=plates]',b='.socks [data-sock="0"]',B=await mid(b),A=await mid(a),touch=(type,pt)=>t.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt[0],y:pt[1]}]:[]});
await touch('touchStart',A);for(let i=1;i<=8;i++)await touch('touchMove',[A[0]+(B[0]-A[0])*i/8,A[1]+(B[1]-A[1])*i/8]);await touch('touchEnd');await p.waitForTimeout(80);want('drag by finger',await socks(),'plates,fries,drinks')}
await drag('.socks [data-lo=plates]','.socks [data-sock="0"]');await drag('.shelf [data-lo=oven]','.socks [data-sock="0"]');await drag('.shelf [data-lo=plates]','.socks [data-sock="2"]');await p.click('.socks [data-lo=plates]');await p.click('.socks [data-lo=fries]');await p.click('.shelf [data-lo=fries]');await p.click('.shelf [data-lo=drinks]');want('ready to open',await st(),'01101');
await p.click('#open');if(await p.evaluate(()=>T.phase!=='day'))await p.click('#open');
want('counter follows the pick',await p.evaluate(()=>[T.D.grill.length,T.D.fry.length,T.D.tap.length,!!T.D.plates,T.D.oven.length].join()),'0,2,4,false,2');
await p.reload();await p.waitForTimeout(300);want('after a reload',await st(),'01101');
await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(T.S));delete s.has;Object.assign(s,{begun:1,grill:true,fries:true,drinks:true,plates:true,oven:true,day:4});localStorage.setItem('zero-g-grill-1',JSON.stringify(s))});
for(const[n,extra]of[['old save gets sockets',{}],['and one from earlier today',{free:1,has:{grill:true,fries:true,drinks:true,plates:true,oven:true}}]]){await p.evaluate(x=>{const s=JSON.parse(JSON.stringify(T.S));delete s.has;delete s.sock;Object.assign(s,{begun:1,grill:true,fries:true,drinks:true,plates:true,oven:true,day:4},x);localStorage.setItem('zero-g-grill-1',JSON.stringify(s))},extra);
await p.reload();await p.waitForTimeout(300);want(n,await st(),'11100');want('with a shelf',String(await p.locator('.shelf .dev').count()),'2')}
await p.screenshot({path:process.env.SHOT||require('os').tmpdir()+'/zg-sockets.png'});
await b.close()})();
