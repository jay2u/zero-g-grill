/* Simulated human players. A person sees a change late, reads the ticket, does one thing at a time, sometimes wrongly. */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../2-sim.js','utf8');
const mk=new Function('document','matchMedia','localStorage',src+`;function ui(){};
return{get S(){return S},set S(v){S=v},get D(){return D},get phase(){return phase},fresh,fill,openDay,step,need,forecast,live1,wants,right,put1,peel,grab,setB(b){basket=b},price,pack,GEAR,ING,IDS,travel,open4,lay1,flip,done,basket1,side,frOk,drOk,drink,tap1,DRINKS,wash1,GOLD,DARK,oven1,slice,BAKE,CHAR,regOf,combos,appeal,crowdOf,SIDE,BURN,REG,trend,askYes,scoop,mixTap,shake,pourOut,shOk,dumpCup,park,prepPut,prepPeel,prepFits,prepSend,ticketOf,MIXED,SMOOTH,FLAVS,roll,sendHome}`);
const P={fluster:{lag:8,d:4.6,s:1.3,read:4,err:.13,pace:1,smart:0},slow:{lag:3.5,d:2.5,s:.5,read:1.8,err:.05,pace:0,smart:0},average:{lag:2.4,d:1.7,s:.35,read:1.2,err:.03,pace:1,smart:0},averageSmart:{lag:2.4,d:1.7,s:.35,read:1.2,err:.03,pace:1,smart:1},quick:{lag:1.4,d:1.2,s:.25,read:.8,err:.015,pace:2,smart:1}};
const order=['burner','dishes','soda','steam','fryer','neon','brake','lamps','fridge','belt'];
/* PROF=quick,slow runs only those players, so several can run side by side. PREP=1 gives them the prep board and the order screen */
/* CAL=sear or CAL=slow fits those grill plates */
/* HOME1=1 sends the queue home at eight */
function run(name,seed,grill,fries,drinks,plates,oven,shk=false,days=10,st=+(process.env.ST||0),scr=+(process.env.SCR||0)){
 const h=P[name],G=mk({},()=>({matches:true}),{getItem(){return null},setItem(){}}),R=(()=>{let s=seed*9301+7;return()=>(s=(s*16807)%2147483647)/2147483647})(),n=()=>{let a=0;for(let i=0;i<6;i++)a+=R();return(a-3)/.707};
 G.S=G.fresh(grill,fries,drinks,plates,st,oven,shk);G.S.begun=1;if(process.env.LOAD)G.S.has={grill:true,fries:true,drinks:true,plates:true,oven:true,shake:true};if(scr)G.S.gear.screen=1;if(process.env.PREP)G.S.gear.prep=G.S.gear.screen=1;G.S.seed=seed*977;if(process.env.CAL)G.S.cal=process.env.CAL;G.S.pace=h.pace;const log=[],tap=h.d*.45;
 for(let d=1;d<=days;d++){const S=G.S;
  if(h.smart){for(const g of order)if(!S.gear[g]&&!(G.GEAR[g].warm&&st===1)&&(!G.GEAR[g].g||grill)&&(!G.GEAR[g].f||fries)&&(!G.GEAR[g].d||drinks)&&(!G.GEAR[g].p||plates)&&S.cash>G.GEAR[g].c+100){S.gear[g]=1;S.cash-=G.GEAR[g].c;break}
   /* every day try a few recipe changes and keep what the forecast likes; also please today's regular */
   const val=()=>{const f=G.forecast();return S.menu.reduce((a,b,i)=>a+f.f[i]*(b.p-1-b.l.reduce((x,i)=>x+G.price(i),0)),0)};
   for(let k=0;k<160;k++){const was=JSON.stringify(S.menu),v=val(),b=S.menu[Math.floor(R()*S.menu.length)],q=R();if(q<.25)b.p=Math.max(5,b.p+(R()<.5?-1:1));else if(q<.5&&b.l.length<5)b.l.splice(Math.floor(R()*(b.l.length+1)),0,G.open4(d)[Math.floor(R()*G.open4(d).length)]);else if(q<.7&&b.l.length>2)b.l.splice(Math.floor(R()*b.l.length),1);else if(q<.9){const x=b.l.splice(Math.floor(R()*b.l.length),1)[0];b.l.splice(Math.floor(R()*(b.l.length+1)),0,x)}else if(S.menu.length<3)S.menu.push({n:'x',l:['cheese','sauce'],p:9});if(val()<v)S.menu=JSON.parse(was)}
   const q=G.regOf(d);if(q&&!S.menu.some(b=>q.ok(b.l,b.p))){for(let k=0;k<3000;k++){const l=[...Array(3+Math.floor(R()*(q.id==='umbra'?3:2)))].map(()=>G.open4(d)[Math.floor(R()*G.open4(d).length)]);if(q.ok(l,q.id==='umbra'?16:12)){const it={n:'r',l,p:q.id==='umbra'?16:12};if(q.ok(l,it.p)){if(S.menu.length>3)S.menu[3]=it;else S.menu.push(it)}break}}}}
  const q=G.need(),b={};if(h.smart&&S.menu[3])for(const i of S.menu[3].l)q[i]++;let left=S.cash;for(let go=1;go;){go=0;for(const k in q)if(S.stock[k]/G.pack(k)+(b[k]||0)<q[k]&&left>=G.price(k)){b[k]=(b[k]||0)+1;left-=G.price(k);go=1}}G.setB(b);
  const f=G.forecast();G.openDay();const D=()=>G.D;let busy=.5,act=null,seen=new Set(),waits=0;
  for(let t=0;G.phase==='day'&&t<700;t+=1/60){
   G.step(1/60);{const a=D().ask;if(a&&a.t<6.5&&D().q.length<3)G.askYes()}if(process.env.HOME1)G.sendHome();if(G.phase!=='day')break;busy-=1/60;if(busy>0)continue;if(act){act();act=null;continue}
   const D0=D(),go=(s,fn)=>{busy=Math.max(.4,s+n()*h.s*s/h.d);act=fn},on=t=>!t.fly&&D().trays.includes(t);
   const trs=G.live1().filter(x=>x.u>.1);const nw=trs.find(x=>!seen.has(x.id));if(nw){seen.add(nw.id);busy=h.read*(1+(nw.fr?.4:0)+(nw.dr?.3:0)+(nw.sh?.4:0))+.3;continue}
   /* grill housekeeping: flip when the side is ready for what is wanted */
   const wantDn=trs.map(x=>{const k=x.ord.indexOf('patty',x.lay.length);return k<0?-1:(x.od[k]||2)}).filter(x=>x>=0),tgt=wantDn.length?Math.max(...wantDn):2,tgts=wantDn.length?wantDn:[2];
   if(grill){let g=D0.grill.findIndex(p=>p&&G.done(p)===4);if(g>=0){go(tap,()=>{D().bn=(D().bn||0)+1;G.flip(g)});continue}
    g=D0.grill.findIndex((p,i)=>p&&!p.fl&&p.s[p.u]>=G.SIDE[(p.goal||2)-1]+(p.lag??(p.lag=h.lag*(.4+R()*1.2)))*(st===1?.72:1));if(g>=0){go(tap,()=>G.flip(g));continue}}
   if(fries){const f=D0.fry.findIndex((x,i)=>x>G.GOLD+(D0['lg'+i]??=h.lag*(.4+R()*1.4)));if(f>=0&&(D0.tub<=10)){go(tap,()=>{delete D()['lg'+f];G.basket1(f)});continue}}
   if(plates){const p=D0.plates,w=p.wash;if(w?w.t===1:p.dirty>1||p.dirty&&p.clean<2){D0.lw??=h.lag*(.4+R()*1.4);D0.lw-=.35;if(D0.lw<=0){D0.lw=null;go(tap,()=>G.wash1());continue}}}
   if(shk){const m=D0.mix,t=trs.find(x=>x.sh&&!G.shOk(x));
    if(t&&t.sh.got){go(h.d*.6,()=>on(t)&&G.dumpCup(t));continue}
    if(m.on===3){go(tap,()=>G.mixTap());continue}
    if(m.on===1){const goal=t?(t.sh.th?G.SMOOTH:G.MIXED):G.MIXED;if(m.t>=goal+(m.lg??=h.lag*(.2+R()*.6))){go(tap,()=>{delete D().mix.lg;G.mixTap()});continue}}
    if(t&&m.on===2){/* give it to the tray it suits; if it suits nobody, pour it away */const u=trs.find(x=>x.sh&&!x.sh.got&&x.sh.th===m.k&&[...x.sh.f].sort().join()===[...m.s].sort().join());if(u)go(h.d,()=>on(u)&&G.shake(u));else go(tap,()=>G.pourOut());continue}
    if(t&&!m.on){if(m.s.length<2){let fl=G.FLAVS.indexOf(t.sh.f[m.s.length]);if(R()<h.err)fl=Math.floor(R()*4);go(tap,()=>G.scoop(fl))}else go(tap,()=>G.mixTap());continue}}
   /* the prep board: send what fits. Further down, with nothing else to do, start on the guest at the front */
   if(D0.prep){const t=G.prepFits();if(t&&trs.includes(t)){go(tap,()=>G.prepSend());continue}}
   let did=0;for(const tr of trs){
    if(!G.right(tr)){go(h.d*.6,()=>on(tr)&&G.peel(tr));did=1;break}
    let i=G.wants(tr);if(i==='patty'&&grill){const k=tr.lay.length,w=tr.od[k]||2;const j=D0.hold.findIndex(p=>p&&(tr.od[k]?G.done(p)===w:true));if(j>=0){go(h.d,()=>{const p=D().hold[j];if(p&&on(tr)&&G.put1(tr,'patty',G.done(p)))D().hold[j]=null});did=1;break}let g=D0.grill.findIndex(p=>p&&(tr.od[k]?G.done(p)===w:G.done(p)>0&&G.done(p)<4));/* running out of time: serve the one that overshot */if(g<0&&(tr.u>.6||!D0.grill.includes(null)))g=D0.grill.findIndex(p=>p&&G.done(p)>0&&G.done(p)<4);if(g>=0){go(h.d,()=>{const p=D().grill[g];if(p&&on(tr)){const c=G.done(p);if(G.put1(tr,'patty',c))D().grill[g]=null}});did=1;break}i=null}
    else if(i){if(R()<h.err&&i!=='top'){const a=G.open4(d).filter(x=>x!=='patty');i=a[Math.floor(R()*a.length)]}if(i==='mid'&&!D0.drum){go(tap,()=>G.roll(1));did=1;break}go(h.d,()=>on(tr)&&G.grab(i)&&G.put1(tr,i));did=1;break}
    if(tr.fr&&!G.frOk(tr)){if(tr.fr.n<2){if(D0.tub>0){go(h.d*.9,()=>on(tr)&&G.side(tr,'fries'));did=1;break}}else{const q=tr.fr.s.find(x=>!tr.fr.got.includes(x));if(q){go(h.d*.9,()=>on(tr)&&G.side(tr,q));did=1;break}}}
    if(tr.dr&&!G.drOk(tr)){if(!tr.dr.cup){const q=G.DRINKS.indexOf(tr.dr.k);if(D0.tap[q]===1){go(h.d,()=>on(tr)&&G.drink(tr,tr.dr.k,q));did=1;break}}else if(tr.dr.ice&&!tr.dr.gi){go(h.d*.9,()=>on(tr)&&G.drink(tr,'ice'));did=1;break}}}
   if(did)continue;
   /* a patty nobody is waiting for goes to the warming tray before it burns */
   if(grill&&process.env.HOLD!=='0'){const g=D0.grill.findIndex(p=>p&&G.done(p)>0&&G.done(p)<4&&G.done(p)>=(p.goal||2));if(g>=0&&D0.hold.includes(null)){go(h.d*.8,()=>G.park(g));continue}}
   if(oven){/* take a pie out when it is done, hand out slices, keep one on the go */
    const i=D0.oven.findIndex(o=>o&&!o.n&&o.t>=G.BAKE+(o.lg??=h.lag*(.4+R()*1.4)));if(i>=0){go(tap,()=>{if(D().oven[i]&&D().oven[i].t>G.CHAR)D().brn=(D().brn||0)+1;G.oven1(i)});continue}
    const t=trs.find(x=>x.pi&&!x.pi.got),q=D0.oven.findIndex(o=>o&&o.n);if(t&&q>=0){go(h.d,()=>on(t)&&G.slice(t,q));continue}}
   if(drinks){const t=trs.find(x=>x.dr&&!x.dr.cup&&!x.fly&&!D0.tap[G.DRINKS.indexOf(x.dr.k)]);if(t){go(tap,()=>G.tap1(G.DRINKS.indexOf(t.dr.k)));continue}}
   /* waiting: get patties and fries going */
   if(grill){const e=D0.grill.indexOf(null),have=[...D0.grill,...D0.hold].filter(Boolean).map(p=>Math.max(p.goal||2,G.done(p))),open=[...tgts];for(const x of have){const k=open.indexOf(x);if(k>=0)open.splice(k,1)}if(e>=0&&(wantDn.length?open.length:have.length<1)&&S.stock.patty>0&&(wantDn.length||D0.t<160)){const go1=open[0]||2;go(tap,()=>{if(G.lay1(e))D().grill[e].goal=go1});continue}}
   if(fries){const e=D0.fry.indexOf(0),needF=trs.some(x=>x.fr&&x.fr.n<2&&!x.fly);if(e>=0&&D0.tub+D0.fry.filter(Boolean).length*4<(needF?4:2)&&(S.stock.potato>0||needF)&&(needF||D0.t<175)){go(tap,()=>G.basket1(e));continue}}
   if(oven){const e=D0.oven.indexOf(null),left=D0.oven.reduce((a,o)=>a+(o?o.n||3:0),0),seen2=scr?D0.q.slice(0,2).filter(p=>p.wish.pi).length:0,want=trs.filter(x=>x.pi&&!x.pi.got).length+seen2;
    if(e>=0&&(want>left||left<(scr?1:2)&&D0.t<140)&&(S.stock.pie>0||want)){go(tap,()=>G.oven1(e));continue}}
   if(D0.prep){const p=D0.q[0],b=p&&!p.hood&&!p.vex&&(p.cust||p.want>=0)&&!(p.cust&&p.cust.big)?G.ticketOf(p):null;
    if(b&&!trs.some(x=>G.wants(x)&&!(G.wants(x)==='patty'&&!D0.grill.some(q=>q&&G.done(q)>0)))){const l=D0.prep.lay;
     if(!l.every((i,k)=>i===b.ord[k]&&(i!=='patty'||!b.dn||D0.prep.dn[k]===b.dn))){go(tap,()=>G.prepPeel());continue}
     const i=b.ord[l.length];if(i&&i==='patty'&&grill){const at=[D0.hold,D0.grill].map(a=>[a,a.findIndex(q=>q&&(b.dn?G.done(q)===b.dn:G.done(q)>0&&G.done(q)<4))]).find(x=>x[1]>=0);if(at){go(h.d,()=>{const q=at[0][at[1]];if(q&&G.prepPut('patty',G.done(q)))at[0][at[1]]=null});continue}}
     else if(i){go(h.d,()=>G.grab(i)&&G.prepPut(i,0));continue}}}
   busy=.2;waits+=.2}
  const D1=D();log.push({d,sold:D1.sold,fr:D1.fsold||0,dr:D1.dsold||0,sh:D1.shsold||0,pi:D1.psold||0,brn:D1.brn||0,perf:D1.perfect,top:D1.top1,tips:D1.tips,rent:D1.rent,net:S.hist.at(-1),cash:Math.round(S.cash),rep:Math.round(S.rep),fc:f.buy+'/'+f.n+'+'+f.fr,why:D1.why,len:Math.round(D1.t),dry:D1.dry||0,idle:Math.round(waits),burn:D1.bn||0,perk:Object.keys(S.perk).length,found:Object.keys(S.found).length,menu:S.menu.length})}
 return{log,G}}
if(process.argv[2]){for(const l of run(process.argv[2],3,!/n/.test(process.argv[3]||''),!/x/.test(process.argv[3]||''),true,true,true,false).log)console.log(JSON.stringify(l))}
else for(const[g,f,dd,pp,oo,sh] of JSON.parse(process.env.KIT||(process.env.LOAD?JSON.stringify([...Array(64).keys()].map(m=>[0,1,2,3,4,5].map(i=>m>>i&1)).filter(c=>c.reduce((a,b)=>a+b)===3)):'[[1,1,1,1,0],[1,1,1,1,1]]'))){console.log(g?'GRILL':'-',f?'FRIES':'-',dd?'DRINKS':'-',pp?'PLATES':'-',oo?'OVEN':'-',sh?'SHAKES':'-');for(const k in P){if(process.env.PROF&&!process.env.PROF.split(',').includes(k))continue;let a={sold:0,perf:0,fr:0,top:0,idle:0,len:0,rep:0,perk:0},c=[],lost={},N=10;for(let s=1;s<=N;s++){const{log}=run(k,s,!!g,!!f,!!dd,!!pp,!!oo,!!sh);for(const l of log){a.sold+=l.sold;a.perf+=l.perf;a.fr+=l.fr;a.dr=(a.dr||0)+l.dr;a.pi=(a.pi||0)+l.pi;a.sh=(a.sh||0)+l.sh;a.brn=(a.brn||0)+l.brn;a.top+=l.top;a.idle+=l.idle;a.dry=(a.dry||0)+l.dry;a.len+=l.len;for(const w in l.why)lost[w]=(lost[w]||0)+l.why[w]}c.push(log.at(-1).cash);a.rep+=log.at(-1).rep;a.perk+=log.at(-1).perk;a.burn=(a.burn||0)+log.reduce((x,l)=>x+l.burn,0)}c.sort((x,y)=>x-y);const q=x=>(x/N/10).toFixed(1);
 console.log(' ',k.padEnd(13),'sold',q(a.sold),'fries',q(a.fr),'drinks',q(a.dr),'pies',q(a.pi),'shakes',q(a.sh),'burnt',q(a.brn),'perfect',(a.perf/a.sold*100).toFixed(0)+'%','streak',q(a.top),'idle',(a.idle/a.len*100).toFixed(0)+'%','no plates',q(a.dry)+'s','len',q(a.len),'cash',c[1],c[4],c[8],'rep',(a.rep/N).toFixed(0),'burnt/day',q(a.burn),'perks',(a.perk/N).toFixed(1),JSON.stringify(Object.fromEntries(Object.entries(lost).map(([x,y])=>[x,+(y/N/10).toFixed(1)]))))}}
