/* the morning pick on a phone: three on the counter, a fourth refused, a swap, a day, a reload. And an old save keeps every station */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/fonts\.g/,r=>r.fulfill({path:'fonts.css',contentType:'text/css'}));await p.goto('file://'+__dirname+'/../index.html#test');await p.waitForTimeout(300);
const st=()=>p.evaluate(()=>['grill','fries','drinks','plates','oven'].map(k=>+T.S[k]).join('')),want=(n,a,b)=>console.log(a===b?'   ':'ERR ',n,a,a===b?'':'wanted '+b);
await p.click('#begin');want('new game',await st(),'11100');await p.click('[data-lo=plates]');want('a fourth is refused',await st(),'11100');
await p.click('[data-lo=grill]');await p.click('[data-lo=oven]');want('swapped',await st(),'01101');
await p.click('#open');if(await p.evaluate(()=>T.phase!=='day'))await p.click('#open');
want('counter follows the pick',await p.evaluate(()=>[T.D.grill.length,T.D.fry.length,T.D.tap.length,!!T.D.plates,T.D.oven.length].join()),'0,2,4,false,2');
await p.reload();await p.waitForTimeout(300);want('after a reload',await st(),'01101');
await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(T.S));delete s.has;Object.assign(s,{begun:1,grill:true,fries:true,drinks:true,plates:true,oven:true,day:4});localStorage.setItem('zero-g-grill-1',JSON.stringify(s))});
await p.reload();await p.waitForTimeout(300);want('old save keeps everything',await st(),'11111');want('and shows no picker',String(await p.locator('[data-lo]').count()),'0');
await b.close()})();
