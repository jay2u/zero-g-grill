/* npm test: build, then run the tests side by side. Fails on a crash, a page error or a timeout; read the logs for the results themselves. */
const{spawn,execSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');process.chdir(path.join(__dirname,'..'));
const out=fs.mkdtempSync(path.join(os.tmpdir(),'zg-test-'));execSync('npm run site',{stdio:['ignore','ignore','inherit']});
const run=t=>new Promise(r=>{const s=Date.now();let o='';const c=spawn(process.execPath,['-r','./test/patient.js','test/'+t+'.js'],{timeout:900000});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);
c.on('close',code=>{const ok=code===0&&!/(^|\s)ERR\s/m.test(o),log=path.join(out,t+'.log');fs.writeFileSync(log,o);console.log(ok?'ok  ':'FAIL',t.padEnd(6),((Date.now()-s)/1000|0)+'s',ok?'':log);r(ok)})});
/* pwa and pwa2 share a port, so they take turns */
Promise.all([...['bot','big','hint','species','loadout','mig','why','ask','play2','touch','sw404','who','shake','rec','setup','party','shut','clan','first','result','next','freight'].map(run),run('pwa').then(async a=>await run('pwa2')&&a)]).then(r=>{console.log('logs in',out);process.exit(r.every(x=>x)?0:1)});
