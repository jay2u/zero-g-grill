/* the recorded tune: picked in the sound menu, it plays, pauses where it was, and gives way to the others */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const root=path.join(__dirname,'..'),srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split(/[?#]/)[0]);if(f.endsWith('/'))f+='index.html';try{const d=fs.readFileSync(path.join(root,'site',f));r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)}catch{r.writeHead(404);r.end()}});
await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const[name,url]of[['served',`http://localhost:${srv.address().port}/#test`],['from disk','file://'+root+'/index.html#test']]){const c=await b.newContext({serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.route(/fonts\.g|jsdelivr/,r=>r.abort());await p.goto(url);await p.waitForTimeout(400);await p.click('#begin');
 const state=()=>p.evaluate(()=>{const R=T.rec;return{tune:T.tune,playing:!!R.src||!!R.el&&!R.el.paused,pos:R.el?R.el.currentTime:R.pos}}),check=(what,ok,s)=>console.log(ok?'ok ':'ERR',name,what,JSON.stringify(s));
 await p.click('#snd');await p.click('[data-u="3"]');await p.waitForFunction(()=>T.rec.src||T.rec.el&&!T.rec.el.paused,null,{timeout:30000});await p.waitForTimeout(1500);let s=await state();check('plays',s.tune===3&&s.playing,s);
 await p.click('[data-n="0"]');await p.waitForTimeout(300);s=await state();check('stops, keeps its place',!s.playing&&s.pos>.5,s);
 await p.click('[data-u="3"]');await p.waitForTimeout(500);s=await state();check('resumes',s.playing,s);
 await p.click('[data-u="1"]');await p.waitForTimeout(400);s=await state();check('gives way to another tune',s.tune===1&&!s.playing,s);
 await p.click('[data-u="3"]');await p.reload();await p.waitForTimeout(400);await p.mouse.click(5,300);await p.waitForTimeout(2500);for(let i=0;i<40&&!(s=await state()).playing;i++)await p.waitForTimeout(500);check('remembered after reload',s.tune===3&&s.playing,s);await c.close()}
await b.close();srv.close()})();
