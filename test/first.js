/* the first day keeps pace with the cook: the next guest comes in as the last burger is nearly made, a busy cook is left alone, and only on day one */
const fs=require('fs');const mk=day=>{const G=new Function('document','matchMedia','localStorage',fs.readFileSync(__dirname+'/../2-sim.js','utf8')+';function ui(){};return{get S(){return S},set S(v){S=v},get D(){return D},get phase(){return phase},fresh,openDay,step,DUR,SOON}')({},()=>({matches:true}),{getItem(){return null},setItem(){}});
 G.S=G.fresh();G.S.begun=1;G.S.seed=5;G.S.day=day;for(const k in G.S.stock)G.S.stock[k]=99;G.openDay();G.D.reg=null;G.D.vexAt=0;G.D.t=50;G.D.next=20;G.D.id=3;return G};
let bad=0;const want=(n,ok,v='')=>{if(!ok)bad++;console.log(ok?'   ':'ERR ',n,v)},run=(G,s)=>{for(let i=0;i<s*60&&G.phase==='day';i++)G.step(1/60)};
{const G=mk(1);run(G,G.SOON+.2);want('day 1, empty: the next guest is in within a second or so',G.D.id===4,G.D.id)}
{const G=mk(1);G.D.ppl.push({id:9,kind:'Gloop',v:.5,x:-40,y:30,f:0,st:'in',k:1,dir:[1,0],mt:0,want:0,wish:{},pat:99,max:99});G.D.q.push(G.D.ppl[0]);run(G,5);want('day 1, somebody to serve: no hurry',G.D.id===3)}
/* a burger on the belt with so many layers still to go */
const tray=(G,left)=>{const ord=['lettuce','patty','sauce','cheese','top'];G.D.trays.push({t0:50,pc:G.S.pace,id:9,lane:0,u:.3,c:{kind:'Gloop',pat:99,max:99},ord,fr:null,dr:null,pi:null,sh:null,od:ord.map(()=>0),lay:ord.slice(0,ord.length-left),dn:[],an:[],name:'x',mod:'',b:0,fly:0})};
{const G=mk(1);tray(G,2);run(G,G.SOON+.2);want('day 1, last burger all but made: the next guest walks in',G.D.id===4,G.D.id)}
{const G=mk(1);tray(G,3);run(G,3);want('day 1, still building: no hurry',G.D.id===3,G.D.id)}
{const G=mk(1);tray(G,2);G.D.trays[0].lay[0]='cheese';run(G,3);want('day 1, a layer to take off again: no hurry',G.D.id===3,G.D.id)}
{const G=mk(1);for(const k in G.S.stock)G.S.stock[k]=0;G.S.cash=100;G.D.msgT=0;run(G,5);want('day 1, sold out: nobody is rushed in for nothing',G.D.id===3);want('and it says how to get more',/^Out of .*Tap the empty bin/.test(G.D.msg),G.D.msg)}
{const G=mk(2);run(G,5);want('day 2 keeps its own pace',G.D.id===3)}
{const G=mk(1);G.D.t=G.DUR+.01;run(G,3);want('and nobody after closing',G.D.id===3)}
process.exitCode=bad?1:0;
