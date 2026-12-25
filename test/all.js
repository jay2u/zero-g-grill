/* npm test: build, then run the tests side by side. Fails on a crash, a page error or a timeout; read the logs for the results themselves. */
const{spawn,execSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');process.chdir(path.join(__dirname,'..'));
const out=fs.mkdtempSync(path.join(os.tmpdir(),'zg-test-'));execSync('npm run site',{stdio:['ignore','ignore','inherit']});
/* bot:quick runs one kind of player, so the five can run side by side */
const run=n=>new Promise(r=>{const[t,who]=n.split(':'),s=Date.now();let o='';const c=spawn(process.execPath,['-r','./test/patient.js','test/'+t+'.js'],{timeout:900000,env:{...process.env,...(who?{PROF:who}:{})}});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);
c.on('close',code=>{const ok=code===0&&!/(^|\s)ERR\s/m.test(o),log=path.join(out,n.replace(':','-')+'.log');fs.writeFileSync(log,o);console.log(ok?'ok  ':'FAIL',n.padEnd(6),((Date.now()-s)/1000|0)+'s',ok?'':log);r(ok)})});
/* the slowest first, and never more at once than the machine can carry: a crowded one makes tests miss their moment.
   pwa and pwa2 share a port, so they take turns */
const L=['play2',['pwa','pwa2'],'party','bot:averageSmart','bot:quick','shake','bot:fluster','bot:slow','bot:average','prep','daily','rec','loadout','ask','career','hint','freight','mig','why','touch','setup','sw404','big','result','next','who','first','species','clan','shut'],N=Math.max(3,Math.floor(os.cpus().length*2/3)),R=[];
const lane=async()=>{while(L.length)for(const n of[L.shift()].flat())R.push(await run(n))};
Promise.all([...Array(N)].map(lane)).then(()=>{console.log(R.filter(x=>x).length+' of '+R.length+' passed, logs in',out);process.exit(R.every(x=>x)?0:1)});
