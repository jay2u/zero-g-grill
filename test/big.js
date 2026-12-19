/* The Big Mess, without a browser: customers order it, it can be built from the bins through the drum, and it pays */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../2-sim.js','utf8');
const G=new Function('document','matchMedia','localStorage',src+`;function ui(){};return{fresh,openDay,step,live1,wants,put1,roll,grab,need,forecast,set S(v){S=v},set auto(v){autoDrum=v},get S(){return S},get D(){return D}}`)({},()=>({matches:true}),{getItem(){return null},setItem(){}});
const ok=(c,m)=>{if(!c){console.log('ERR',m);process.exitCode=1}};
let ordered=0,served=0,paid=0;
for(let seed=1;seed<=6;seed++){const S=G.S=G.fresh(true,false,false,false,0,false,false);S.begun=1;S.seed=seed*977;S.day=3;for(const k in S.stock)S.stock[k]=200;
 ok(G.forecast().big>0,'forecast expects none');ok(G.need().bun>=3,'no buns in the shopping list');G.openDay();
 for(let i=0;i<60*150;i++){G.step(1/60);const t=G.live1()[0];if(!t||t.u<.3)continue;
  const w=G.wants(t);if(!w)continue;if(t.big&&!t.seen){t.seen=1;ordered++}
  if(i%20)continue;if(w==='mid')G.roll(1);const before=S.cash;
  if(G.grab(w)&&G.put1(t,w,w==='patty'?t.od[t.lay.length]||2:0)){if(w==='mid')ok(!G.D.drum,'drum did not roll back');if(t.big&&w==='top'){served++;for(let k=0;k<300&&(G.D.trays.includes(t)||G.D.ppl.some(p=>p.st==="bag"));k++)G.step(1/60);paid+=S.cash-before}}}}
/* the makings run out under a queue that asked for it, and nothing else suits them: nobody must crash */
for(let seed=1;seed<=20;seed++){const S=G.S=G.fresh(true,false,false,false,0,false,false);S.begun=1;S.seed=seed*31;S.day=3;S.menu=[{n:'Nope',l:['patty'],p:40}];for(const k in S.stock)S.stock[k]=200;G.openDay();
 try{for(let i=0;i<60*170;i++){G.step(1/60);if(G.D.q.some(p=>p.cust))S.stock.house=0;else S.stock.house=200}}catch(e){ok(0,'ran out: '+e.message);break}}
/* a phone: no lever. The bin follows the burger, and either bun becomes the one wanted */
{G.auto=true;let seen=0;
 for(let seed=1;seed<=10&&!seen;seed++){const S=G.S=G.fresh(true,false,false,false,0,false,false);S.begun=1;S.day=3;S.seed=seed*977;for(const k in S.stock)S.stock[k]=200;G.openDay();
 for(let i=0;i<60*170&&!seen;i++){G.step(1/60);const t=G.live1()[0];if(!t||t.u<.3||i%20)continue;const w=G.wants(t);if(!w)continue;
  if(w==='mid'){G.step(1/60);ok(G.D.drum,'the drum did not follow the burger');ok(G.put1(t,'top')&&t.lay.at(-1)==='mid','a bun did not turn into a middle bun');seen=1;continue}
  if(G.grab(w))G.put1(t,w,w==='patty'?t.od[t.lay.length]||2:0)}
 }
 ok(seen,'no Big Mess reached its middle bun');G.auto=false}
console.log('ordered',ordered,'served',served,'paid each',(paid/served).toFixed(0));ok(ordered>=3,'customers hardly order it');ok(served>=3,'it could not be built');ok(paid/served>=80,'it does not pay');
