/* ---------- helpers ---------- */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,cr=v=>(v<0?'−':'')+Math.abs(Math.round(v))+' cr';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[Math.floor(r()*a.length)],esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- what things are ---------- */
const DAYS=10,DUR=160,LASTO=20;
/* the day has a shape: a quiet opening, a lunch rush, a lull and a smaller dinner rush. Averages about 1 */
const rush=x=>.85+.55*Math.exp(-(((x-.2)/.12)**2))+.3*Math.exp(-(((x-.8)/.1)**2));
/* c: price each, d: first day on sale, h: layer height, t: how it reads */
const ING={
 patty:{n:'Patty',c:2,d:1,h:7,t:'Beef-adjacent.'},
 cheese:{n:'Cheese',c:2,d:1,h:2,t:'Melts politely.'},
 lettuce:{n:'Lettuce',c:1,d:1,h:4,t:'Grown in the shower.'},
 tomato:{n:'Tomato',c:1,d:1,h:4,t:'Round in all gravities.'},
 sauce:{n:'Red Shift',c:1,d:1,h:2,t:'Red. That is the recipe.'},
 house:{n:'House sauce',c:2,d:1,h:2,t:'The recipe is classified. There are bits in it.'},
 mustard:{n:'Mustard',c:1,d:1,h:2,t:'Yellow, and proud of it.'},
 onion:{n:'Onion',c:1,d:1,h:3,t:'Makes robots cry.'},
 pickle:{n:'Pickle',c:1,d:1,h:3,t:'Expiry date: yes.'},
 bacon:{n:'Bacon',c:2,d:5,h:3,t:'From a pig, allegedly.'},
 jelly:{n:'Glow jelly',c:2,d:5,h:6,t:'Glows. Do not ask.'},
 /* st: only sold at that station */
 frost:{n:'Frost cap',c:2,d:1,h:5,st:1,t:'A mushroom. Bites back, coldly.'},
 truffle:{n:'Moon truffle',c:3,d:1,h:4,st:2,t:'Tastes of dust and money.'}
},IDS=Object.keys(ING),BINS=[...IDS,'top'],H={...Object.fromEntries(IDS.map(i=>[i,ING[i].h])),bun:8,top:16,mid:6},BUNC=1;
for(let i=0;i<5;i++)H['patty'+i]=H.patty;
const SAUCE={mayo:{n:'Mayo'},ketchup:{n:'Ketchup'},pmayo:{n:'Pickle mayo'}},SAUCES=Object.keys(SAUCE),SQ=12,pack=i=>SAUCE[i]?SQ:1;
const DRINK={lemonade:{n:'Lemonade',c:'#ffe24a'},cola:{n:'Cola',c:'#5c2412'},orange:{n:'Orange',c:'#ff8a1c'},nova:{n:'Blue Nova',c:'#3f86ff'}},DRINKS=Object.keys(DRINK);
/* milkshake flavours. 'local' is the station's own, so it has one entry per station */
const TUB={vanilla:{n:'Vanilla',c:'#fff0b8'},choc:{n:'Chocolate',c:'#8a4a22'},berry:{n:'Starberry',c:'#ff6f9f'},local0:{n:'Rust fudge',c:'#d88a2a'},local1:{n:'Glacier mint',c:'#8fe8c8'},local2:{n:'Gold ripple',c:'#ffd23f'}},FLAVS=['vanilla','choc','berry','local'];
const EXTRA={icecream:'Ice cream',fries:'Fries',potato:'Frozen fries',cup:'Cups',ice:'Ice',pie:'Frozen pies'},PIES=['Apple pie','Frostberry pie','Gold-dust pie'];
const NAME=i=>i==='mid'?'Mid bun':i==='slice'?PIES[S.st]:i==='top'?'Top bun':i==='bun'?'Bun':EXTRA[i]||(SAUCE[i]||DRINK[i]||TUB[i]||i==='local'&&TUB[i+S.st]||ING[i]).n;
/* w: taste per ingredient, b: budget, i: how many layers they like */
const WHO={
 Hauler:{w:{house:.2,mustard:.1,patty:.4,cheese:.2,tomato:.05,sauce:.1,onion:.1,pickle:.05,bacon:.35,jelly:-.3,truffle:.1},b:16,i:5,pat:62,sp:34,dn:2,fr:.75,tag:'Wants meat, and then more meat.'},
 Gloop:{w:{house:.3,mustard:-.1,sauce:.35,jelly:.45,tomato:.25,cheese:.1,lettuce:-.05,patty:.05,onion:-.2,bacon:-.2,frost:.25},b:14,i:4,pat:70,sp:24,dn:1,fr:.4,tag:'Likes anything wetter than itself.'},
 Quill:{w:{house:.05,mustard:.05,lettuce:.35,tomato:.2,pickle:.25,onion:.15,cheese:.1,patty:-.3,bacon:-.4,jelly:.1,frost:.15,truffle:.3},b:15,i:4,pat:56,sp:34,dn:2,fr:.5,tag:'Strictly greens. Keeps receipts.'},
 Zib:{w:{house:.2,mustard:-.2,cheese:.35,sauce:.25,patty:.2,pickle:-.25,onion:-.35,lettuce:-.15,bacon:.15,jelly:.3,frost:-.1,truffle:-.2},b:11,i:3,pat:52,sp:38,dn:3,fr:.85,tag:'Small eater, small pocket money.'},
 Unit:{w:{house:.1,mustard:.3,onion:.3,pickle:.3,bacon:.3,patty:.1,sauce:-.3,tomato:-.05,lettuce:.15,jelly:-.2,frost:.2,truffle:.05},b:17,i:5,pat:80,sp:30,dn:3,fr:.35,tag:'Eats for the crunch. Has no stomach.'},
 Flurf:{w:{house:.15,mustard:.05,patty:.3,frost:.4,bacon:.25,cheese:.2,sauce:.1,lettuce:-.25,tomato:-.1,jelly:-.2,onion:.05},b:18,i:5,pat:75,sp:26,dn:1,fr:.6,tag:'Two metres of fur. Prefers it barely cooked.'},
 Vant:{w:{house:.1,mustard:.1,lettuce:.35,tomato:.3,cheese:.12,pickle:.1,onion:.05,sauce:.05,jelly:-.15,bacon:-.15,truffle:.15,frost:.1},b:24,i:6,pat:58,sp:24,dn:2,fr:.3,rich:1,tag:'Three metres of crystal and protocol. Likes it tall.'},
 Morrow:{w:{house:.05,mustard:.1,onion:.35,tomato:.3,cheese:.12,pickle:.12,patty:.08,lettuce:.05,jelly:-.2,sauce:-.05,frost:.1,truffle:.1},b:22,i:4,pat:95,sp:14,dn:3,fr:.25,rich:1,full:1,tag:'Older than the station. Pays for perfect, and only perfect.'},
 Skrit:{w:{house:-.05,mustard:.3,pickle:.4,onion:.35,patty:.1,bacon:.1,cheese:.05,sauce:-.2,jelly:-.25,lettuce:-.1,tomato:-.05,frost:.05},b:13,i:3,pat:36,sp:44,dn:2,fr:.7,tag:'Six legs, no patience. Smells faintly of ore.'},
 Drift:{w:{house:.1,mustard:-.1,truffle:.45,jelly:.3,tomato:.15,lettuce:.1,cheese:.15,sauce:.1,pickle:-.1,onion:-.3,patty:-.05},b:20,i:4,pat:60,sp:28,dn:1,fr:.35,tag:'Floats in, judges everything.'},
 Maw:{w:{house:.15,patty:.35,bacon:.3,cheese:.3,sauce:.2,onion:.05,lettuce:-.2,tomato:-.1,jelly:-.15,frost:.1,truffle:.05},b:21,i:6,pat:65,sp:26,dn:3,fr:.95,tag:'Mostly mouth. Wants it tall and dripping.'},
 Lull:{w:{house:.05,mustard:-.2,tomato:.3,lettuce:.3,cheese:.2,patty:.05,onion:-.3,pickle:-.2,bacon:-.2,jelly:.1,frost:.1},b:12,i:3,pat:120,sp:12,dn:1,fr:.4,tag:'Half asleep. Will wait as long as it takes.'},
 Echo:{w:{house:.35,mustard:.1,pickle:.3,cheese:.25,patty:.2,sauce:-.1,lettuce:.05,onion:-.1,tomato:-.15,jelly:-.1,bacon:.05,truffle:.05},b:18,i:4,pat:65,sp:32,dn:2,fr:.6,tag:'Two heads, one stomach. They agree on everything.'},
 Sniff:{w:{house:-.1,mustard:.25,lettuce:.25,tomato:.2,pickle:.05,sauce:-.3,patty:-.05,cheese:-.05,onion:-.1,jelly:-.2,bacon:-.2,frost:.05,truffle:.35},b:26,i:4,pat:45,sp:30,dn:2,fr:.3,rich:1,tag:'Writes for a food guide. Has no time for you.'},
 /* the Leather Babes of Hang-Ging. strict: a flaw pays nothing. tips: what a perfect order tips, times */
 Babe:{w:{house:.1,mustard:.1,patty:.3,bacon:.15,cheese:.1,sauce:.35,onion:.25,lettuce:.2,pickle:.1,tomato:.05,jelly:-.2,frost:.05,truffle:.2},b:24,i:5,pat:65,sp:30,dn:1,fr:.5,strict:1,tips:2,tag:'Black leather, no second chances. Perfect or nothing, and they tip like royalty.'}
},SP=Object.keys(WHO),NEWSP=['Vant','Morrow','Skrit','Maw','Lull','Echo','Sniff','Babe'];
const CR=(n,h,g,q,z,u)=>({n,h:[h,g,q,z,u]});
/* the stations: five species each, their crowds, and a quirk */
const STN=[
 {n:'Rust Belt',sp:['Hauler','Gloop','Quill','Zib','Unit'],t:'Where it all started. Leaks a little.',q:'No surprises. A good place to learn the job.',cr:[CR('Ore freighter in dock',6,1,1,1,2),CR('School shuttle stopover',1,1,2,6,1),CR('Swamp moon pilgrims',2,6,1,1,1),CR('Tax auditors aboard',1,1,6,1,2),CR('Robot maintenance day',2,1,1,1,6),CR('A bit of everyone',3,2,2,2,1)]},
 {n:'Frostbite Dock',new:['Flurf','frost'],sp:['Hauler','Gloop','Flurf','Zib','Unit'],t:'An ice moon with a view of more ice.',q:'Stock never spoils and hot combos count double, but the grill heats slowly and nobody likes to queue in the cold.',cr:[CR('Ice drillers off shift',6,1,2,1,1),CR('Slime spa weekend',1,6,1,1,1),CR('Flurf family reunion',1,1,6,2,1),CR('Snowball championship',1,1,2,6,1),CR('Thaw crew, all robots',1,1,2,1,6),CR('A bit of everyone',2,2,3,2,1)]},
 {n:'Casino Nova',new:['Drift','truffle'],sp:['Drift','Gloop','Quill','Zib','Unit'],t:'All that glitters is sticky.',q:'People pay more and tip double. The rent is steep too, and mistakes get talked about.',cr:[CR('High rollers in town',6,1,2,1,1),CR('Jelly wrestling night',2,6,1,1,1),CR('Accountants’ jackpot tour',1,1,6,1,2),CR('Lost school trip',1,1,1,6,1),CR('Card-counting robots',2,1,1,1,6),CR('A bit of everyone',3,2,2,1,2)]}
],here=()=>STN[S.st];
/* who is in port: five at a time. Games from before the rotation keep their station's five */
const port=()=>S.port||here().sp,own=()=>here().new?here().new[0]:null,poolOf=()=>[...here().sp,...NEWSP];
const turnDay=d=>!!S.rot&&d>=4&&(d-4)%(S.easy?4:3)===0;
/* two leave and two arrive. Arrivals favour faces not seen yet this season; the station's own species stays */
function rotate(){const r=rngOf(S.seed*13+S.day*7),P=[...port()],seen=S.seen||(S.seen=[...P]),go=P.filter(k=>k!==own()&&k!=='Babe'),out=[],inn=[];
 for(let i=0;i<2;i++)out.push(go.splice(Math.floor(r()*go.length),1)[0]);
 const c=poolOf().filter(k=>!P.includes(k));for(let i=0;i<2&&c.length;i++){const f=c.filter(k=>!seen.includes(k)),q=f.length?f:c,k=!i&&f.includes('Babe')?'Babe':q[Math.floor(r()*q.length)];/* the clan comes with the first change of the line-up */inn.push(k);c.splice(c.indexOf(k),1)}
 out.length=inn.length;S.port=P.map(k=>out.includes(k)?inn[out.indexOf(k)]:k);for(const k of inn)if(!seen.includes(k))seen.push(k);return{out,inn}}
/* letting down a wealthy customer costs double, unless easy going; Envoy Ilsabet's favour halves it */
const repHit=k=>(WHO[k].rich&&!S.easy?2:1)*(S.perk.ilsa?.5:1);
/* what the order of the layers does. up: b lies directly on a; by: they touch */
const up=(l,a,b)=>l.some((x,i)=>x===a&&l[i+1]===b),by=(l,a,b)=>up(l,a,b)||up(l,b,a);
const COMBO=[
 {id:'melt',n:'Proper melt',t:'cheese right on the patty',v:.12,hot:1,f:l=>up(l,'patty','cheese')},
 {id:'juicy',n:'Juicy',t:'sauce right on the patty',v:.08,hot:1,f:l=>up(l,'patty','sauce')},
 {id:'stack',n:'Special stack',t:'house sauce touching lettuce',v:.1,f:l=>by(l,'house','lettuce')},
 {id:'deli',n:'Deli bite',t:'mustard touching pickle',v:.1,f:l=>by(l,'mustard','pickle')},
 {id:'fresh',n:'Garden fresh',t:'lettuce touching tomato',v:.08,f:l=>by(l,'lettuce','tomato')},
 {id:'crunch',n:'Big crunch',t:'onion touching pickle',v:.1,f:l=>by(l,'onion','pickle')},
 {id:'smoky',n:'Smoky melt',t:'bacon touching cheese',v:.1,hot:1,f:l=>by(l,'bacon','cheese')},
 {id:'thaw',n:'Slow thaw',t:'frost cap right on the patty',v:.1,hot:1,st:1,f:l=>up(l,'patty','frost')},
 {id:'rich',n:'High roller',t:'moon truffle touching cheese',v:.12,st:2,f:l=>by(l,'truffle','cheese')},
 {id:'sweet',n:'Sweet and sour',t:'glow jelly touching pickle',v:.12,f:l=>by(l,'jelly','pickle')},
 {id:'soggy',n:'Soggy bun',t:'something wet right on the bottom bun',v:-.12,f:l=>['sauce','house','mustard','tomato','jelly'].includes(l[0])},
 {id:'wilt',n:'Wilted lettuce',t:'a hot patty on the lettuce',v:-.08,f:l=>up(l,'lettuce','patty')},
 {id:'boil',n:'Boiling jelly',t:'glow jelly touching the patty',v:-.1,f:l=>by(l,'jelly','patty')}
];
const local=q=>q.st===undefined||q.st===S.st,combos=l=>COMBO.filter(c=>c.f(l)),comboV=c=>c.v*(c.hot&&S.st===1?2:1);
const DN=['Raw','Rare','Medium','Well done','Burnt'];
const has=(l,...a)=>a.some(i=>l.includes(i));
/* regulars: serve their wish perfectly twice and they do you a favour */
const REG=[
 {id:'rosa',n:'Big Rosalind',k:'Hauler',v:.1,w:'Meat, and nothing that ever grew in soil.',ok:l=>has(l,'patty','bacon')&&!has(l,'lettuce','tomato','onion','pickle'),s:['“Forty years hauling ore. First lunch that didn’t taste of it.”','“I told my supplier about you. He owes me for the incident.”'],r:'Patties now cost 1 cr less.'},
 {id:'blup',n:'Blup',k:'Gloop',v:.5,w:'Any sauce touching tomato or jelly. Wet on wet.',ok:l=>['sauce','house','mustard'].some(x=>by(l,x,'tomato')||by(l,x,'jelly')),s:['“Blup.” You sense this was a long and moving story.','“Blup blup.” It leaves some of itself behind. People find it soothing.'],r:'Queues stay patient a quarter longer.'},
 {id:'thrace',n:'Inspector Thrace',k:'Quill',v:.9,w:'Exactly four layers. No meat.',ok:l=>l.length===4&&!has(l,'patty','bacon'),s:['“I shall note the bucket as decorative.”','“I have misfiled your rent assessment. Do not thank me. Ever.”'],r:'Docking rent drops by 30%.'},
 {id:'pim',n:'Pim',k:'Zib',v:.4,w:'Three layers at most, with cheese on top.',ok:l=>l.length<=3&&l[l.length-1]==='cheese',s:['“I paid with my own money. It was mum’s, but I was holding it.”','“I gave a talk about you in class. I got a six.”'],r:'More visitors, most of them short.'},
 {id:'toast',n:'TOAST-4',k:'Unit',v:.1,w:'The same from top to bottom as from bottom to top. Three layers or more.',ok:l=>l.length>2&&l.every((x,i)=>x===l[l.length-1-i]),s:['“SYMMETRY DETECTED. EMOTION DETECTED. INVESTIGATING.”','“I HAVE SPOKEN TO YOUR BELT. IT WILL BEHAVE.”'],r:'The belt gives you 12% more time.'},
 {id:'morten',n:'Old Morten',k:'Flurf',v:.2,w:'Frost cap right on a patty.',ok:l=>up(l,'patty','frost'),s:['“Tastes like the avalanche of ’62. Good avalanche.”','“Here, some of my winter coat. For the customers’ chairs.”'],r:'Tips go up by 30%.'},
 {id:'ilsa',n:'Envoy Ilsabet',k:'Vant',v:.3,w:'Six layers, with lettuce touching tomato.',ok:l=>l.length===6&&by(l,'lettuce','tomato'),s:['“Protocol requires me to hate this. Protocol is wrong.”','“I have filed a report. It says: more.”'],r:'Mistakes cost half the reputation.'},
 {id:'shell',n:'Old Grandshell',k:'Morrow',v:.6,w:'Onion touching tomato, and nothing that was ever hot.',ok:l=>by(l,'onion','tomato')&&!has(l,'patty','bacon'),s:['“In my first century we had no tomatoes. Or centuries.”','“I shall add your diner to my collection. Do not ask how.”'],r:'Every perfect order earns 1 cr more.'},
 {id:'umbra',n:'Madame Umbra',k:'Drift',v:.6,w:'Five layers or more, all different, for at least 16 cr. Cheap is suspicious.',ok:(l,p)=>l.length>4&&new Set(l).size===l.length&&p>=16,s:['“Adequate. Darling, I never say adequate.”','“I have mentioned you. To whom, you needn’t know.”'],r:'People will pay a little more here.'},
 {id:'gorbo',n:'Gorbo',k:'Maw',v:.2,w:'Two patties and two cheese.',ok:l=>l.filter(x=>x==='patty').length>1&&l.filter(x=>x==='cheese').length>1,s:['“MORE. No. Wait. That was enough. First time.”','“I told my stomachs about you. All of them.”'],r:'The Big Mess pays 10 cr more.'},
 {id:'hush',n:'Aunt Hush',k:'Lull',v:.5,w:'Three layers, and nothing that was ever hot.',ok:l=>l.length===3&&!has(l,'patty','bacon'),s:['“Mmm.” She dozes off, smiling.','“I dreamt of this place. It was busier.”'],r:'Drinks and shakes earn 1 cr more.'},
 {id:'twins',n:'The Twins',k:'Echo',v:.8,w:'The same thing twice in a row.',ok:l=>l.some((x,i)=>x===l[i+1]),s:['“Good.” “Good.”','“We told our cousin.” “He makes sauce.”'],r:'House sauce and Mustard are free.'},
 {id:'verd',n:'M. Verdigris',k:'Sniff',v:.4,w:'Four layers, all different, with mustard.',ok:l=>l.length===4&&new Set(l).size===4&&l.includes('mustard'),s:['“Not entirely regrettable.”','“Two stars. I have never given two.”'],r:'Reputation from perfect orders grows a quarter faster.'}
];
const GEAR={
 burner:{n:'Smart burners',c:55,g:1,t:'Patties on the grill can’t burn any more.'},
 dishes:{n:'Three extra plates',c:40,p:1,t:'Eight plates in all instead of five, so the washer can lag behind.'},
 steam:{n:'Steam washer',c:55,p:1,t:'A wash takes three seconds instead of ten.'},
 soda:{n:'High-pressure taps',c:45,d:1,t:'Cups fill in under a second.'},
 fryer:{n:'Bigger fryer baskets',c:50,f:1,t:'Six scoops from each basket instead of four.'},
 lamps:{n:'Heat lamps',c:40,t:'People in the queue stay patient 40% longer.'},
 brake:{n:'Belt brake',c:45,t:'Hold it to stop the belt for up to 6 seconds. It recharges.'},
 fridge:{n:'Working fridge',c:50,warm:1,t:'Leftover stock survives the night. Now 40% doesn’t.'},
 screen:{n:'Order screen',c:35,s:1,t:'Shows the next burger, layer by layer, and the extras of the next two, while they’re still queueing.'},
 prep:{n:'Prep board',c:45,t:'One spot off the belt to start the next burger. When a guest orders just that, tap the board and it slides onto their bun.'},
 neon:{n:'Fix the last neon letter',c:65,t:'A quarter more customers find you.'},
 belt:{n:'Second belt',c:110,t:'Two more trays at once. More money, more sweat.'}
};
/* ---------- pacing: every number here is checked against simulated human players ----------
   travel = seconds a tray gives you; a drag takes a person roughly 1.2 to 2.3 s */
const PACE=[{n:'Slow',s:44,tip:.7},{n:'Steady',s:34,tip:1},{n:'Brisk',s:25,tip:1.5}];
/* skill pays: Brisk sells dearer on a faster belt, a perfect burger finished within FAST seconds an item earns FASTCR, and streaks build to 15 */
const BRISK=1.5,FAST=2.5,FASTCR=14,STREAK=15;
/* two belts run slower each, so the work per minute stays human */
/* every station you run yourself slows the belt a little, so the work per minute stays human */
const ease=()=>(S.grill?1.28:1)*(S.fries?1.18:1)*(S.drinks?1.12:1)*(S.shake?1.1:1)*(S.plates?1.05:1)*(S.oven?1.06:1)*(S.st===1&&S.grill?1.12:1);
const travel=()=>Math.max(20,PACE[S.pace].s*(1-.012*Math.min(S.day-1,15)))*(S.gear.belt?1.5:1)*ease()*(S.perk.toast?1.12:1)*(S.pace===2?1:1.35);

let S,D=null,phase='plan',basket={},paused=false;
/* the loadout: S.has is what exists in this game, S.grill and friends what is on the counter today. You pick three each morning.
   Leaving one out costs something: no sales, disposable plates, or ready-made patties that sell for less */
/* The Big Mess, JW's signature: a fifth menu slot with a locked recipe. It has its own fame, so about one customer
   in ten asks for it whatever they like, more when it's cheap and fewer when it's dear. 'mid' is a bun used in the middle */
/* three floors, each with its own character: two after the burger that inspired it, the top one after the other chain's */
const BIGL=['patty','cheese','house','lettuce','mid','patty','house','onion','pickle','mid','patty','tomato','sauce'],BIGSHARE=.1,BIGSLOW=2,BIGP=75,BIGCR=30,BIGRUN=4,BIGGO=.5,BIGGAP=.35;
let bigView=0;
/* what drifts beside the panel: the signature on the new game screen, otherwise the burger being edited */
const heroB=()=>(bigView||!S.begun)&&S.big?bigB():S.menu[sel]||S.menu[0];
const bigOn=()=>!!(S.big&&S.big.on),bigB=()=>({n:'The Big Mess',l:[...BIGL],p:S.big.p,big:1}),bigOdds=()=>bigOn()?clamp(BIGSHARE*(1-(S.big.p-BIGP)/40),0,.14):0;
/* the top bun bin is a drum with middle buns on its other side */
/* how the drum turns on a desktop: seconds, how far it swings past, how high it lifts out of the counter, which way. A phone keeps the quick flip */
const DRUM={t:.6,over:.15,lift:.6,dir:1},drumA=u=>Math.PI*(u<.72?(1+DRUM.over)*(x=>x*x*(3-2*x))(u/.72):1+DRUM.over*(1-(u-.72)/.28)*Math.cos((u-.72)/.28*Math.PI*1.5));
const face=()=>bigOn()&&D.drum?'mid':'top',drumP=()=>clamp((D.t-(D.drumAt??-9))/(autoDrum?.35:DRUM.t),0,1),drumShown=()=>!bigOn()?'top':drumP()<.5?(D.drum?'top':'mid'):face();
function roll(to=D.drum?0:1){if(!bigOn()||!D||+!!D.drum===to)return;D.drum=to;D.drumAt=D.t;snd('peel')}
/* on a phone there is no lever: the bin shows the bun the leading burger needs next, and a bun dropped on any burger
   turns into the one that burger is waiting for. 4-ui.js decides what counts as a phone */
let autoDrum=false;
const isBun=i=>i==='top'||i==='mid',autoRoll=()=>{if(!autoDrum||!bigOn())return;const t=live1().find(t=>isBun(wants(t)));roll(t&&wants(t)==='mid'?1:0)}
const STA=['grill','fries','drinks','plates','oven','shake'],SLOTS=3,READY=.25;
const bare=k=>S.has[k]&&!S[k],picked=()=>STA.filter(k=>S[k]).length,trim=s=>{let n=0;for(const k of STA)if(s[k]&&++n>SLOTS)s[k]=false;return s};
/* three sockets on the counter. S.grill and friends say what is plugged in; S.sock only remembers which socket each one sits in */
const sockets=()=>{const s=[...Array(SLOTS)].map((_,i)=>{const k=(S.sock||[])[i];return k&&S[k]?k:null});for(const k of STA)if(S[k]&&!s.includes(k)){const i=s.indexOf(null);if(i>=0)s[i]=k}return s};
/* at: a socket number to drop k on (swapping what is there), null to unplug, or nothing for a tap: unplug, or take the first free socket */
function pickStation(k,at){if(!S.has[k])return false;const s=sockets(),from=s.indexOf(k),off=x=>{S[x]=false;delete basket[{fries:'potato',oven:'pie',shake:'icecream'}[x]];if(x==='fries')for(const i of SAUCES)delete basket[i];if(!S.drinks&&!S.shake)delete basket.cup};
 if(at===undefined)at=from<0?s.indexOf(null):null;
 if(at===null){if(from<0)return false;s[from]=null;off(k)}else{const old=s[at];if(at<0||old===k)return false;if(from>=0)s[from]=old;else{if(old)off(old);S[k]=true}s[at]=k}
 S.sock=s;return true}
const fresh=(grill=true,fries=true,drinks=true,plates=true,st=0,oven=true,shake=true)=>({v:1,begun:0,st,grill,fries,drinks,plates,oven,shake,has:{grill,fries,drinks,plates,oven,shake},fp:5,dp:4,pp:6,mp:8,seed:Math.floor(Math.random()*1e6),day:1,cash:120,rep:50,pace:1,gear:{},perk:{},reg:{},rot:1,easy:false,port:[...STN[st].sp,'Babe'],seen:[...STN[st].sp,'Babe'],big:{p:75,on:1,v:2},tired:{},found:{},bestRun:0,earned:0,endless:0,
 stock:{bun:0,potato:0,cup:0,pie:0,icecream:0,mayo:SQ,ketchup:SQ,pmayo:SQ,...Object.fromEntries(IDS.map(i=>[i,0]))},hist:[],
 /* something for every species from the first day: three meat burgers, one of them cheap for Zibs, and one for the greens lovers */
 menu:[{n:'The Regular',l:['lettuce','patty','house','cheese','onion'],p:17},{n:'Garden Variety',l:['lettuce','tomato','cheese','sauce'],p:14},{n:'Cheese Rocket',l:['patty','cheese','sauce'],p:13},{n:'Red Giant',l:['patty','tomato','sauce'],p:14}]});
/* games saved before grills, fries and stations existed keep the ones they had, three at a time */
const fill=s=>{const f=fresh(false,false,false,false,0,false,false),o={...f,...s,stock:{...f.stock,...s.stock}};
 /* The Big Mess cost 60 cr in 1.12.0: a game still at that price moves to the new one */
 if(s.big&&!s.big.v)o.big={...s.big,v:2,p:s.big.p===60?75:s.big.p};if(!STN[o.st])o.st=0;if(s.begun===undefined)o.begun=o.old=1;if(s.drinks===undefined){o.nod=1;if(!o.begun)o.drinks=true}if(s.plates===undefined){o.nop=1;if(!o.begun)o.plates=true}if(s.oven===undefined){o.noo=1;if(!o.begun)o.oven=true}
 /* a game from before the sockets gets them now, with its first three stations plugged in */
 if(!s.port){o.port=null;o.seen=null;o.rot=o.begun?0:1}
 if(!s.has){o.has=Object.fromEntries(['grill','fries','drinks','plates','oven'].map(k=>[k,!!o[k]]));}/* the milkshake mixer arrives on the shelf of a game already under way */
 if(s.shake===undefined){o.shake=!o.begun;o.has={...o.has,shake:true}}delete o.free;if(o.begun)trim(o);return o};
/* three games side by side, each with a save of its own: your own game, the challenge of the day and the career. Your own keeps the key it always had */
const KEY='zero-g-grill-1',SLOTK={own:'',daily:'-daily',career:'-career'};let slot='own';
const save=()=>{try{localStorage.setItem(KEY+SLOTK[slot],JSON.stringify(S));localStorage.setItem(KEY+'-slot',slot)}catch{}},load=(k=slot)=>{try{const s=JSON.parse(localStorage.getItem(KEY+SLOTK[k]));return s&&s.v===1?fill(s):null}catch{return null}},
 kept=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(KEY+k));localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}return null};
/* a season runs from S.from to S.end, day 1 to 10 unless the game says otherwise. dayNo is the day as the player counts it */
const lastDay=()=>S.end||DAYS,dayNo=d=>d-(S.from||1)+1,seasonOver=()=>S.day>lastDay()&&!S.endless;
/* ---------- grill plates ----------
   Two ways to set up the grill, one at a time: fast and unforgiving, or slow and patient. Switching costs the full price again */
const CALC=45,CALS={sear:{n:'Searing plates',t:'Patties cook 40% faster, and burn 40% faster too. Smart burners can’t keep up with them.'},slow:{n:'Stone plates',t:'Patties cook 15% slower, but take about twice as long to burn. The warming tray keeps them exactly as they are.'}},
 safe=()=>!!S.gear.burner&&S.cal!=='sear',heatOf=v=>(S.cal==='sear'?1.4:S.cal==='slow'?v>=SIDE[2]?.42:.85:1)*(S.st===1?.72:1);
function calibrate(k){if(!CALS[k]||S.cal===k||S.cash-cost()<CALC)return false;S.cash-=CALC;S.cal=k;S.calc=(S.calc||0)+CALC;return true}
/* ---------- doing the place up ----------
   Three steps, in order, for looks only. They count in full towards the season and stay when you start again */
const RENO=[{n:'Lanterns over the windows',c:40,t:'Warmer than the void. Slightly.'},{n:'A jukebox',c:90,t:'Plays one song. Nobody knows how to stop it.'},{n:'A golden counter',c:180,t:'Solid gold paint.'}];
function renovate(){const q=RENO[S.reno||0];if(!q||S.daily||S.cash-cost()<q.c)return false;S.cash-=q.c;S.reno=(S.reno||0)+1;S.renoc=(S.renoc||0)+q.c;return true}
/* what a season comes to: the till, plus everything bought for the place this season */
const gearWorth=()=>Object.keys(S.gear).reduce((a,k)=>a+GEAR[k].c,0)+(S.calc||0)+(S.renoc||0),seasonValue=()=>S.cash+gearWorth(),TIERS=[400,850,1500,2500],tierOf=v=>TIERS.filter(t=>v/(S.st===2?2:1)/1.85>=t).length;
/* finished seasons, for the pennants on the wall: venue, value, title, easy going, career stop won */
let wallL=null;const wall=()=>wallL||(wallL=kept('-wall')||[]);
function hangUp(){const v=Math.round(seasonValue());wallL=[...wall(),{st:S.st,v,r:tierOf(v),d:today(),...(S.easy?{e:1}:{}),...(S.car&&v>=goalOf()?{c:1}:{})}].slice(-30);kept('-wall',wallL)}
/* ---------- the career ----------
   Three venues in a row, each with a goal for its ten days. Reach it and one thing you earned there comes along to the next. Fail and you try that season again, with everything you had */
const GOALS=[1000,1500,2000],EASYGOAL=.25,goalOf=()=>Math.round(GOALS[S.car.stop]*(S.easy?EASYGOAL:1)),SAVED=100;
function careerGame(stop=0,keep=[],easy=false,reno=0){const s=trim({...fresh(true,true,true,true,stop),begun:1,easy:!!easy,car:{stop,keep},reno});
 for(const q of keep){if(q.k==='perk'){s.perk[q.id]=1;s.reg[q.id]=2}if(q.k==='notes')s.found={...s.found,...q.found};if(q.k==='cal')s.cal=q.id;if(q.k==='cash')s.cash+=SAVED}return s}
const careerWon=()=>!!S.car&&S.day>DAYS&&seasonValue()>=goalOf();
/* what could come along: a friend's favour, the notebook of discoveries, the grill plates, or simply some savings */
function offers(){const K=S.car.keep,has=(k,id)=>K.some(q=>q.k===k&&(!id||q.id===id)),n=Object.keys(S.found).length;
 return[...REG.filter(q=>S.perk[q.id]&&!has('perk',q.id)).map(q=>({k:'perk',id:q.id,n:`${q.n}’s favour`,t:q.r})),...(n&&!K.some(q=>q.k==='notes'&&Object.keys(q.found).length>=n)?[{k:'notes',found:{...S.found},n:'Your notebook',t:`All ${n} layer combination${n>1?'s':''} you discovered, known from the first day.`}]:[]),...(S.cal&&!has('cal',S.cal)?[{k:'cal',id:S.cal,n:CALS[S.cal].n,t:'Already on the grill when you arrive.'}]:[]),{k:'cash',n:'Savings',t:`${SAVED} cr more to start with.`}]}
function careerOn(i){const q=offers()[i];if(!careerWon()||!q||S.car.stop>=GOALS.length-1)return null;const{n,t,...r}=q;/* one set of plates at a time */return careerGame(S.car.stop+1,[...S.car.keep.filter(x=>!(q.k==='cal'&&x.k==='cal')&&!(q.k==='notes'&&x.k==='notes')),r],S.easy,S.reno)}
/* ---------- the challenge of the day ----------
   One date, one seed: the same venue, guests, menu, gear and money for everyone. Three days, starting where a normal game gets busy, as often as you like */
const D3=[4,6],DCASH=250,DGEAR=['lamps','brake','screen','neon','fryer','soda','burner'],
 DW1=['Reheated','Lost','Crimson','Unlicensed','Floating','Second-hand','Polite','Midnight','Overdue','Suspicious','Quiet','Magnetic'],DW2=['Comet','Onion','Airlock','Pickle','Orbit','Invoice','Asteroid','Bun','Satellite','Gravy','Eclipse','Napkin'];
const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,seedOf=k=>{let h=2166136261;for(const c of k)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)%1e6};
function dailyOf(k=today()){const seed=seedOf(k),r=rngOf(seed*41),st=Math.floor(r()*3),l=DGEAR;const name=pick(r,DW1)+' '+pick(r,DW2),a=pick(r,l),b=pick(r,l.filter(i=>i!==a));return{k,seed,st,name,gear:[a,b]}}
function dailyGame(k=today()){const q=dailyOf(k),s=trim({...fresh(true,true,true,true,q.st),seed:q.seed,day:D3[0],from:D3[0],end:D3[1],cash:DCASH,rep:60,begun:1,daily:k});for(const g of q.gear)s.gear[g]=1;return s}
/* what the till holds after the last day is the score. The best one per date is kept, for the last thirty dates */
const dailyBest=k=>(kept('-dailybest')||{})[k]||{c:0,n:0};
function dailyDone(){const a=kept('-dailybest')||{},b=a[S.daily]||{c:0,n:0},c=Math.round(S.cash);S.won=c>b.c;a[S.daily]={c:Math.max(b.c,c),n:b.n+1};kept('-dailybest',Object.fromEntries(Object.entries(a).sort().slice(-30)))}
const best=n=>{try{const K=KEY+'-best'+(S.st||'')+(S.easy?'e':''),b=+localStorage.getItem(K)||0;if(n>b)localStorage.setItem(K,n);return Math.max(b,n)}catch{return n}};
const open4=d=>IDS.filter(i=>ING[i].d<=d&&local(ING[i])),price=i=>SAUCE[i]?4:i==='bun'||i==='mid'||i==='potato'||i==='cup'||i==='icecream'?1:i==='pie'?3:S.perk.twins&&(i==='house'||i==='mustard')?0:ING[i].c-(i==='patty'&&S.perk.rosa?1:0);
const cost=()=>Object.keys(basket).reduce((a,k)=>a+basket[k]*price(k),0),have=k=>S.stock[k]/pack(k)+(basket[k]||0);
const made=b=>BUNC+b.l.reduce((a,i)=>a+price(i),0);
const CROWD2=[{n:'Vant embassy reception',w:{Vant:6}},{n:'Morrow collectors’ convention',w:{Morrow:6}},{n:'Skrit miners off shift',w:{Skrit:6}},{n:'Maw eating contest',w:{Maw:6}},{n:'Lull sleep retreat',w:{Lull:6}},{n:'Echo choir rehearsal',w:{Echo:6}},{n:'Food guide inspection',w:{Sniff:6}},{n:'Leather Babes night out',w:{Babe:6}}];
/* only crowds of a species in port can happen. A game without rotation gets exactly the old draw */
const crowdOf=d=>{const a=here().cr,sp=here().sp,P=port(),as=c=>({n:c.n,w:Object.fromEntries(sp.map((k,i)=>[k,c.h[i]]))}),mix=as(a[5]),ok=[...a.slice(0,5).map(as),...CROWD2].filter(c=>{const k=Object.keys(c.w).sort((x,y)=>c.w[y]-c.w[x])[0];return P.includes(k)&&!(k==='Babe'&&d<4)}),i=Math.floor(rngOf(S.seed+d*101)()*(ok.length+1)),c=d===1||i>=ok.length?mix:ok[i];
 return{n:c.n,w:Object.fromEntries(P.map(k=>[k,c.w[k]||(c===mix?2:1)]))}};
const rent=d=>(d<=DAYS?5+d*1.5:20+(d-DAYS)*11)*(S.perk.thrace?.7:1)*(S.st===2?1.5:1)*(S.easy?.8:1);
/* fashion: every three days one ingredient is in and another is out */
function trend(d=S.day){if(d<3)return null;const p=Math.floor((d-3)/3),r=rngOf(S.seed*3+p*77),a=open4(3+p*3).filter(i=>i!=='patty'),hot=pick(r,a);return{hot,cold:pick(r,a.filter(i=>i!==hot)),till:5+p*3}}
/* species tire of the same ingredients, whatever you call the burger */
const sig=(k,l)=>k+'|'+[...new Set(l)].sort().join(),bored=(k,l)=>S.tired[sig(k,l)]||0;
function appeal(sp,l,fresh){const w=WHO[sp].w,seen={},t=trend();let a=.2;for(const i of l){const v=w[i]||0;a+=seen[i]?v*.3:v;seen[i]=1}for(const c of combos(l))a+=comboV(c);if(t){if(seen[t.hot])a+=.15;if(seen[t.cold])a-=.1}return clamp(a-.07*Math.abs(l.length-WHO[sp].i)-(fresh?0:bored(sp,l)),0,1)}
/* a species is bored of this burger: the one change to its ingredients they would like best, or null if none helps.
   Ties go to what the others like too */
function winBack(k,l){const now=appeal(k,l),av=open4(S.day),c=[];
 l.forEach((x,i)=>{for(const y of av)if(!l.includes(y))c.push({out:x,in:y,l:l.map((v,j)=>j===i?y:v)});if(l.length>2)c.push({out:x,l:l.filter((v,j)=>j!==i)})});
 if(l.length<6)for(const y of av)if(!l.includes(y))for(let i=0;i<=l.length;i++)c.push({in:y,l:[...l.slice(0,i),y,...l.slice(i)]});
 let best=null,top=0;for(const q of c){if(sig(k,q.l)===sig(k,l)||appeal(k,q.l)<now+.05)continue;const v=appeal(k,q.l)+.1*port().reduce((a,s)=>a+appeal(s,q.l),0)/port().length;if(v>top){top=v;best=q}}return best}
const worth=(sp,b,k=1,fresh)=>WHO[sp].b*k*(.45+.75*appeal(sp,b.l,fresh))*(.91+S.rep*.0018)*(S.st===2?1.15:1)*(S.perk.umbra?1.07:1);
const visits=()=>.7+S.rep*.006+(S.gear.neon?.25:0)+(S.perk.pim?.14:0);
const gap=()=>Math.max(6.4,10.4-.3*S.day)*(S.gear.belt?.84:1)*(S.grill?1.06:1)*(S.fries?1.06:1)*(S.drinks?1.04:1)*(S.shake?1.04:1)/visits();
/* [how often they want one, favourites first, how often with ice] */
const THIRST={Hauler:[.6,'cola lemonade orange nova',.7],Gloop:[.75,'nova orange lemonade cola',.3],Quill:[.5,'lemonade orange cola nova',.5],Zib:[.8,'orange nova cola lemonade',.6],Unit:[.35,'nova cola lemonade orange',1],Flurf:[.5,'lemonade cola orange nova',1],Drift:[.7,'nova orange lemonade cola',.5],Vant:[.5,'nova lemonade orange cola',.8],Morrow:[.4,'lemonade orange cola nova',0],Skrit:[.85,'cola orange lemonade nova',.7],Maw:[.9,'cola orange nova lemonade',.9],Lull:[.6,'lemonade nova orange cola',.2],Echo:[.65,'orange cola lemonade nova',.5],Sniff:[.45,'nova lemonade orange cola',.4],Babe:[.55,'nova cola lemonade orange',1]};
const thirst=k=>clamp(THIRST[k][0]*(1.7-S.dp/5.5),0,.85),drinkOdds=k=>S.drinks?thirst(k):0;
/* [how often they want a shake, favourite flavour]. Nobody takes a drink and a shake */
const SHAKE={Hauler:[.25,'choc'],Gloop:[.7,'local'],Quill:[.35,'berry'],Zib:[.75,'vanilla'],Unit:[.15,'vanilla'],Flurf:[.6,'local'],Drift:[.65,'local'],Vant:[.55,'berry'],Morrow:[.8,'vanilla'],Skrit:[.2,'choc'],Maw:[.5,'choc'],Lull:[.8,'vanilla'],Echo:[.45,'berry'],Sniff:[.3,'local'],Babe:[.3,'berry']};
const creamy=k=>clamp(SHAKE[k][0]*(1.7-S.mp/11.4),0,.85),shakeOdds=k=>S.shake?creamy(k):0;
const SWEET={Hauler:.35,Gloop:.5,Quill:.45,Zib:.85,Unit:.15,Flurf:.45,Drift:.6,Vant:.3,Morrow:.9,Skrit:.4,Maw:.6,Lull:.7,Echo:.5,Sniff:.25,Babe:.3},sweet=k=>clamp(SWEET[k]*(1.7-S.pp/8.5),0,.85),pieOdds=k=>S.oven?sweet(k):0;
const hungry=k=>clamp(WHO[k].fr*(1.75-S.fp/6.5),0,.9),friesOdds=k=>S.fries?hungry(k):0;
/* how many of today's buyers would want each extra, whether or not it is on the counter */
function demand(buy){const c=crowdNow(),tot=Object.values(c).reduce((a,b)=>a+b),n=f=>Math.round(buy*Object.keys(c).reduce((a,k)=>a+f(k)*c[k]/tot,0));return{fries:n(hungry),drinks:n(thirst),oven:n(sweet),shake:n(creamy)}}
/* ---------- the ore freighter ----------
   Some days a hungry crew docks over lunch, and the morning says so. They come instead of the usual walk-ins, not on top of them.
   The ship brings its own Haulers, whoever is in port. Its own dice, so nothing else in the day depends on who looked at which tab. Never on a day Mei is due: one star a day */
const CREW=4,CREWKIND='Hauler',FREIGHT=.6,HAIL=12,CREWTIP=20;
function eventOf(d=S.day){if(d<3||vexDue())return null;const r=rngOf(S.seed*17+d*4099);if(r()>=FREIGHT)return null;return{at:Math.round(32+r()*14),n:S.easy?CREW-1:CREW,gap:S.easy?6:1.6}}
/* today's crowd, with the crew counted in: n visitors in all, some of them already known */
function crowdNow(){const c=crowdOf(S.day).w,e=eventOf(),n=DUR*.9/gap();if(!e)return c;const tot=Object.values(c).reduce((a,b)=>a+b),o={};for(const k in c)o[k]=c[k]/tot*Math.max(0,n-e.n);o[CREWKIND]=(o[CREWKIND]||0)+Math.min(n,e.n);return o}
const regOf=d=>{if(d<2)return null;const l=REG.filter(q=>port().includes(q.k)&&!S.perk[q.id]);return l.length?l[(d+S.seed)%l.length]:null};
/* who would buy what today */
function forecast(){
 const c=crowdNow(),tot=Object.values(c).reduce((a,b)=>a+b),n=DUR*.9/gap(),f=S.menu.map(()=>0);let buy=0;
 for(const sp in c)for(let i=0;i<9;i++){const k=.86+i*.035,v=S.menu.map(b=>b.l.length?pull(worth(sp,b,k)-b.p):0),all=v.reduce((a,x)=>a+x,0);if(all){const q=n*c[sp]/tot/9;v.forEach((x,i)=>f[i]+=q*x/all);buy+=q}}
 let fr=0,dr=0,pi=0,sh=0;for(const sp in c){const d=drinkOdds(sp),m=shakeOdds(sp);pi+=pieOdds(sp)*c[sp]/tot;fr+=friesOdds(sp)*c[sp]/tot;dr+=d*(1-m/2)*c[sp]/tot;sh+=m*(1-d/2)*c[sp]/tot}const big=buy*bigOdds();for(let k=0;k<f.length;k++)f[k]*=1-bigOdds();return{big,sh:Math.round(buy*sh),pi:Math.round(buy*pi),dr:Math.round(buy*dr),n:Math.round(n),buy:Math.round(buy),f,fr:Math.round(buy*fr)};
}
/* what to stock for: today's demand, held down to what the kitchen managed yesterday. Stocking for everyone who'd like to eat
   filled the bins with food that spoiled, and lost slow players their money */
const toStock=buy=>Math.min(buy,S.last===undefined?S.day>1?buy:8:S.last+2);
function need(){const q={bun:0};if(S.fries)q.potato=0;if(S.drinks||S.shake)q.cup=0;if(S.shake)q.icecream=0;if(S.oven)q.pie=0;for(const i of IDS)q[i]=0;const F=forecast(),h=F.buy?toStock(F.buy)/F.buy:0;S.menu.forEach((b,k)=>{const n=F.f[k]*h*1.1;q.bun+=n;for(const i of b.l)q[i]+=n});if(F.big){const n=F.big*h*1.1+1;/* one spare set: it's three patties at a time */q.bun+=n;for(const i of BIGL)q[i==='mid'?'bun':i]+=n}/* buns are the one thing the replicator won’t make, so the first day gets spares */if(S.day===1)q.bun+=6;if(S.fries){q.potato=Math.ceil(F.fr*h*1.2)*2+2;for(const i of SAUCES)q[i]=(Math.ceil(F.fr*h*1.2/3)+2)/SQ}if(S.drinks||S.shake)q.cup=Math.ceil((F.dr+F.sh)*h*1.2)+2;if(S.shake)q.icecream=Math.ceil(F.sh*h*1.2)*2+2;if(S.oven)q.pie=Math.ceil(F.pi*h*1.2/SLICES)+1;for(const k in q)if(!SAUCE[k])q[k]=Math.ceil(q[k]);return q}

function openDay(){
 const spent=cost();S.cash-=spent;for(const k in basket)S.stock[k]+=basket[k]*pack(k);basket={};
 D={bags:[],w:crowdOf(S.day),r:rngOf(S.seed*7+S.day),t:0,ppl:[],q:[],trays:[],next:.4,hand:null,brake:1,braking:false,grill:S.grill?[null,null,null,null]:[],hold:S.grill?[null,null]:[],fry:S.fries?[0,0]:[],tub:0,tap:S.drinks?[0,0,0,0]:[],oven:S.oven?[null,null]:[],mix:S.shake?{s:[],t:0,on:0,k:0}:null,prep:S.gear.prep?{lay:[],dn:[],an:0}:null,plates:S.plates?{clean:S.gear.dishes?8:5,dirty:0,wash:null,back:[]}:null,rep:[],pop:null,run1:0,top1:0,news:[],sp:{},reg:regOf(S.day),ev:(e=>e&&{...e,skip:e.n,sent:0,k:0,out:0})(eventOf()),vexAt:vexDue()?VEXAT:0,vex:null,regT:20+rngOf(S.seed*19+S.day)()*40,sold:0,perfect:0,rev:0,tips:0,spent,why:{},items:S.menu.map(b=>({n:b.n,l:[...b.l],m:worthOf(b),o:0,k:0})),cards:[],msg:S.day===1?(S.grill?'Tap the patty bin to start grilling. The belt waits for you on the first burger.':'Match the ticket from the bottom up. The belt waits for you on the first one.'):'Open for business. Try to look hygienic.',msgT:7,rep0:S.rep,id:0};
 phase='day';paused=false;ui();
}
/* ---------- customers ---------- */
const DOOR=[-84,22],QX=i=>[-16-i*18,9],PX=i=>[8+i*19,9];
const blame=k=>D.why[k]=(D.why[k]||0)+1,say=(t,s=4)=>{D.msg=t;D.msgT=s},react=(p,m)=>{p.mood=m;p.mt=2.4};
const onBoard=i=>D.prep?D.prep.lay.filter(j=>j===i).length:0,pattiesOut=()=>[...D.grill,...D.hold].filter(q=>q&&done(q)<4).length;
/* why somebody walked out, and what they say about it. Checked in order: what would have changed their mind */
const short=b=>{const q={bun:1};for(const i of b.l){const j=i==='mid'?'bun':i;q[j]=(q[j]||0)+1}for(const t of D.trays)if(!t.fly){for(const i of t.ord)if(i!=='top'&&q[i]!==undefined)q[i]+=1;for(const i of t.lay)if(q[i]!==undefined&&t.ord.includes(i))q[i]-=1}return Object.keys(q).find(i=>S.stock[i]+onBoard(i)+(i==='patty'?pattiesOut():0)+(making(i)?REPN:0)<q[i])};
/* off-menu requests: someone who finds nothing they like may ask for their own burger, built from what they like and what's in stock */
function wishOf(p){const w=WHO[p.kind].w,a=open4(S.day).filter(i=>w[i]>0&&S.stock[i]>0).sort((x,y)=>w[y]-w[x]),n=clamp(WHO[p.kind].i,2,4);if(a.length<2||S.stock.bun<1)return null;
 const l=a.slice(0,n);while(l.length<n&&S.stock[a[0]]>1)l.push(a[0]);l.sort((x,y)=>(y==='patty')-(x==='patty'));const c=1+l.reduce((s,i)=>s+price(i),0),b={n:`${p.kind}’s special`,l,p:0};b.p=Math.round(worth(p.kind,b,p.k,1)*.92);return b.p>=c+2?b:null}
function askYes(){const a=D.ask;if(!a)return;D.ask=null;const p=a.p;p.cust=a.b;p.want=-2;p.wish=extras(p);p.st='in';D.q.push(p);react(p,'heart');say(`${who(p)}: “Lovely. I’ll wait.”`,2);snd('ok')}
function askNo(){const a=D.ask;if(!a)return;D.ask=null;const p=a.p;p.st='out';blame('Nothing they like');D.nk=D.nk||{};D.nk[p.kind]=(D.nk[p.kind]||0)+1;react(p,'meh');say(`${who(p)}: “Suit yourself.”`,2)}
function whyNot(p){const m=S.menu.filter(b=>b.l.length),ok=(b,k=p.k,f)=>worth(p.kind,b,k,f)>=b.p;let b=m.find(b=>ok(b)&&!inStock(b));if(b)return['Sold out',`${who(p)}: “No ${NAME(short(b)).toLowerCase()}? Then no ${b.n}.”`];
 b=m.find(b=>inStock(b)&&ok(b,p.k,1));if(b)return['Bored of the menu',`${who(p)}: “The ${b.n} again? Had it yesterday.”`];
 b=m.filter(b=>inStock(b)&&appeal(p.kind,b.l)>=.4).sort((a,c)=>worth(p.kind,c,p.k)-c.p-(worth(p.kind,a,p.k)-a.p))[0];if(b)return['Too expensive',`${who(p)}: “${b.p} cr for the ${b.n}? I’ll pass.”`];
 return['Nothing they like',`${who(p)}: “Nothing here for a ${p.kind}.”`]}
const inStock=b=>{const q={bun:1};for(const i of b.l){const j=i==='mid'?'bun':i;q[j]=(q[j]||0)+1}for(const t of D.trays)if(!t.fly){for(const i of t.ord)if(i!=='top'&&q[i]!==undefined)q[i]+=1;for(const i of t.lay)if(q[i]!==undefined&&t.ord.includes(i))q[i]-=1}return Object.keys(q).every(i=>S.stock[i]+onBoard(i)+(i==='patty'?pattiesOut():0)+(making(i)?REPN:0)>=q[i])};
/* nobody always takes the best deal: any burger worth its price has a chance, the better the deal the bigger */
const LOOSE=3,pull=v=>v>=0?(v+LOOSE)**2:0;
function choose(p){let m=-1,w=-1;if(p.reg){S.menu.forEach((b,k)=>{if(b.l.length&&p.reg.ok(b.l,b.p)&&inStock(b)){const v=worth(p.kind,b,1);if(v>m){m=v;w=k}}});return w}const l=S.menu.map(b=>b.l.length&&inStock(b)?pull(worth(p.kind,b,p.k)-b.p):0);let n=(p.r||D.r)()*l.reduce((a,v)=>a+v,0);return l.findIndex(v=>v&&(n-=v)<0)}
/* what goes next to the burger, decided in the queue so the order screen can tell. Two extras at most, for everyone's sake */
function extras(p){const w={},r=p.r||D.r;if(S.day<2&&p.id<2)return w;
 if(r()<friesOdds(p.kind)){const q=r(),a=[...SAUCES].sort(()=>r()-.5);w.fr={s:a.slice(0,S.day<2?1:q<.22?0:q<.75?1:2),n:0,got:[]}}
 if(r()<drinkOdds(p.kind)){const q=r(),t=THIRST[p.kind],l=t[1].split(' ');w.dr={k:l[q<.45?0:q<.75?1:q<.9?2:3],ice:r()<t[2],cup:null,gi:0}}
 if(S.shake&&r()<shakeOdds(p.kind)){const f=()=>r()<.55?SHAKE[p.kind][1]:FLAVS[Math.floor(r()*4)];w.sh={f:[f(),f()],th:+(r()<.5),got:null};if(w.dr){if(r()<.5)delete w.dr;else delete w.sh}}
 if(r()<pieOdds(p.kind))w.pi={got:0};if(w.fr&&(w.dr||w.sh)&&w.pi)delete w[['fr',w.dr?'dr':'sh','pi'][Math.floor(r()*3)]];return w}
/* every guest brings their own dice, so who walks in and what they fancy doesn't depend on what the cook did before */
const diceOf=n=>rngOf(S.seed*31+S.day*1013+n*7919);
function spawn(reg,ret,r=diceOf(1000+D.id)){
 const w=D.w.w;let n=r()*Object.values(w).reduce((a,b)=>a+b),kind=port()[0];for(const k in w)if((n-=w[k])<0){kind=k;break}if(reg)kind=reg.k;if(ret)kind=ret.kind;
 const p={id:++D.id,kind,reg,v:reg?reg.v:r(),x:DOOR[0]-8,y:DOOR[1],f:r()*4,st:'in',k:ret?ret.k:.86+r()*.28,dir:[1,0],mt:0,back:ret?1:0,ev:ret&&ret.ev,r};p.pat=p.max=WHO[kind].pat*(.9+r()*.25)*(S.gear.lamps?1.4:1)*(S.perk.blup?1.25:1)*(S.grill?1.15:1)*(S.fries?1.15:1)*(S.drinks?1.1:1)*(S.shake?1.08:1)*(S.oven?1.05:1)*(S.st===1?.85:1)*(reg?1.6:1)*(S.easy?1.25:1)*1.4;
 if(kind==='Babe'&&S.day===1&&D.id===1)kind=port()[0];
 if(kind==='Babe'){const out=D.ppl.filter(o=>o.st!=='out').map(sisOf),free=[0,1,2].filter(i=>!out.includes(i)),n=free.length?pick(r,free):Math.floor(r()*3);p.v=(n+.5)/3;if(n===1&&S.day>=4)p.pat=p.max*=.7}/* her hurry waits out the gentle start */
 p.want=choose(p);
 if(!reg&&!ret&&p.id>2&&bigOn()&&r()<bigOdds()&&inStock(bigB())){p.cust=bigB();p.want=-2;p.pat=p.max*=1.5}
 /* nobody should start their first day looking at an empty belt */
 if(S.day===1&&p.id===1)for(let i=0;p.want<0&&i<40;i++){p.kind=pick(r,port());p.k=.9+r()*.24;p.want=choose(p)}
 if(p.want<0&&!p.cust)p.st='look';else if(D.q.length>=4&&!reg){p.st='look';p.full=1}else{p.wish=extras(p);D.q.push(p)}
 D.ppl.push(p);
}
function walk(p,tx,ty,dt){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<.8){p.x=tx;p.y=ty;p.f=0;return true}const m=Math.min(d,WHO[p.kind].sp*dt);p.x+=dx/d*m;p.y+=dy/d*m;p.f+=m/6;p.dir=[dx/d,dy/d];return false}
/* the clan's three sisters, told apart by their hair: v picks one */
const SIS=['Jade','Suki','Ren'],sisOf=p=>p.kind==='Babe'&&!p.vex&&!p.hood?Math.floor(p.v*3):-1,INSPECT=1.8;
const who=p=>p.vex?'Lady Mei Vex':p.hood?'The stranger':p.reg?p.reg.n:SIS[sisOf(p)]||p.kind;
const UP=[0,-1],lanes=()=>S.gear.belt?2:1;
function freeLane(){for(let l=0;l<lanes();l++){const a=D.trays.filter(t=>t.lane===l&&!t.fly);if(a.length<2&&a.every(t=>t.u>(t.big||t.vex?BIGGO:.72))&&!D.trays.some(t=>!t.fly&&t.u<.25))return l}return-1}
/* Mei out of hours: her treat and nothing else, so there is no burger and no plate */
function orderHood(p){
 const l=freeLane();if(l<0)return;
 D.q.shift();p.st='wait';p.slot=freeSlot(p);D.trays.push({t0:D.t,pc:S.pace,id:p.id,lane:l,u:0,c:p,ord:[],fr:null,dr:null,pi:null,sh:null,...p.wish,od:[],lay:[],dn:[],an:[],name:p.cust.n,mod:'',b:-2,cu:p.cust,hood:1,fly:0,first:false});snd('bell')}
const freeSlot=p=>{let s=0;while(D.ppl.some(o=>(o.st==='wait'||o.st==='bag')&&o!==p&&o.slot===s))s++;return s};
/* what exactly they will order, made up once and out of their own dice, so the order screen and the ticket always agree.
   A second helping the bins can't spare any more is dropped; nothing else changes on the way to the belt */
const spare=i=>i==='mid'?S.stock.bun:S.stock[i]+onBoard(i)+(i==='patty'?pattiesOut():0);
function compose(p){
 const b=p.cust||S.menu[p.want],ord=[...b.l],r=rngOf(S.seed*13+S.day*997+p.id*7919);let mod='',add=0,x=null;const dn=p.vex?+(S.grill&&!!b.rare):S.grill&&S.day>2?WHO[p.kind].dn:0;
 /* Ren always wants one layer twice, and pays for it */
 if(sisOf(p)===2&&!b.big&&ord.length<7){const a=ord.filter(i=>i!=='mid'&&S.stock[i]>1);if(a.length){x=pick(r,a);ord.splice(ord.indexOf(x),0,x);mod=`double ${nameOf(x)}`;add=price(x)}}
 if(S.day>1&&!p.reg&&!p.cust&&sisOf(p)!==2&&r()<.26&&ord.length>2){const i=Math.floor(r()*ord.length),y=ord[i];
  if(r()<.6){ord.splice(i,1);mod=`${ord.includes(y)?'less':'no'} ${nameOf(y)}`}else if(S.stock[y]>2&&ord.length<6){x=y;ord.splice(i,0,x);mod=`double ${nameOf(x)}`}}
 return{of:b,ord,mod,add,dn,x}}
function ticketOf(p){const t=p.tk&&p.tk.of===(p.cust||S.menu[p.want])?p.tk:p.tk=compose(p);if(t.x&&spare(t.x)<t.ord.filter(i=>i===t.x).length){t.ord.splice(t.ord.indexOf(t.x),1);t.mod='';t.add=0;t.x=null}return t}
/* for the order screen: the first thing they want that has run out, or null */
const lacks=p=>{const b=p.cust||S.menu[p.want];return!b||p.vex||inStock(b)?null:[...b.l,'bun'].find(i=>!inStock({l:i==='bun'?[]:b.l.filter(j=>j===i)}))||'bun'};
function order(p){
 if(p.hood)return orderHood(p);
 /* out of the makings for the big one: they settle for something else */
 if(p.cust&&p.cust.big&&!inStock(p.cust)){p.cust=null;p.want=choose(p)}
 if(!p.vex&&(!p.cust&&p.want<0||!inStock(p.cust||S.menu[p.want]))){p.want=p.cust?-1:choose(p);if(p.want<0){blame('Sold out');say(`${who(p)}: “Sold out? It’s a burger place.”`);react(p,'bad');D.q.shift();p.st='out';return}}
 const l=freeLane();if(l<0)return;if(D.plates){if(!D.plates.clean){if(!(D.np>D.t)){D.np=D.t+7;say(D.plates.wash?'No clean plates yet. The washer is on it.':D.plates.dirty?'No clean plates! Tap the washer.':'All plates are out with customers.',4)}return}D.plates.clean--}
 const b=p.cust||S.menu[p.want],{ord,mod,add,dn}=ticketOf(p),{fr=null,dr=null,pi=null,sh=null}=p.wish;p.tk=null;
 S.stock.bun=Math.max(0,S.stock.bun-1-ord.filter(i=>i==='mid').length);/* Mei's rite is served whatever the bins say */ord.push('top');D.q.shift();p.st='wait';p.slot=freeSlot(p);
 D.trays.push({t0:D.t,pc:S.pace,id:p.id,lane:l,u:0,c:p,ord,fr,dr,pi,sh,od:ord.map(i=>i==='patty'?dn:0),lay:[],dn:[],an:[],name:b.n,mod:clanP(p)?mod?`Clan first, ${mod}`:'Clan first':mod,add,b:p.want,cu:p.cust,big:b.big,vex:p.vex,fly:0,first:S.day===1&&!D.trays.length&&!D.sold});if(!p.cust)D.items[p.want].o++;if(b.big){D.big=(D.big||0)+1;(D.bigI=D.bigI||{n:b.n,l:b.l,m:worthOf(b),o:0,k:0}).o++;say(`${who(p)}: “The Big Mess, please!”`,3)}if(p.vex)say('Lady Mei Vex: “The rite. Exactly.”',4);snd('bell');
}
/* ---------- the belt ---------- */
const wants=t=>t.lay.length<t.ord.length?t.ord[t.lay.length]:null;
const right=t=>t.lay.every((v,i)=>v===t.ord[i]&&t.dn[i]!==4);
/* doneness grows with the heat of both sides together, once both have had some; one side too hot burns it */
const SIDE=[2,5,8],BURN=21,HEAT=20,done=q=>Math.max(q.s[0],q.s[1])>BURN?4:Math.min(q.s[0],q.s[1])<SIDE[0]?0:SIDE.filter(x=>q.s[0]+q.s[1]>=2*x).length;
/* the warming tray takes two cooked patties off the grill. They creep on, rare to medium to well done, and never burn */
const WARM=.1;
function park(g,q=D.hold.indexOf(null)){const p=D.grill[g];if(!p||q<0||D.hold[q]){if(p)say('The warming tray is full.',2);return false}const d=done(p);if(!d||d===4){say(d?'That one is past saving.':'Cook it first.',2);return false}D.hold[q]=p;D.grill[g]=null;snd('plop');if(S.day===1&&!D.tk){D.tk=1;say('It keeps warm there, and slowly cooks on.',4)}return true}
function warm(dt){if(S.cal!=='slow')for(const p of D.hold)if(p&&done(p)<3)p.s[p.s[0]<p.s[1]?0:1]+=WARM*dt}
const frOk=t=>!t.fr||t.fr.n>=2&&t.fr.got.length===(t.fr.x||t.fr.s.length)&&t.fr.s.every(i=>t.fr.got.includes(i)),frBad=t=>t.fr&&t.fr.got.some((i,k)=>!t.fr.s.includes(i)||!t.fr.x&&t.fr.got.indexOf(i)!==k);
const drOk=t=>!t.dr||t.dr.cup===t.dr.k&&!!t.dr.gi===t.dr.ice&&(!t.dr.x||t.dr.done>=t.dr.x),drBad=t=>t.dr&&(t.dr.cup&&t.dr.cup!==t.dr.k||t.dr.gi&&!t.dr.ice);
const sameShake=(a,b)=>[...a].sort().join()===[...b].sort().join(),shOk=t=>!t.sh||!!t.sh.got&&t.sh.got.th===t.sh.th&&sameShake(t.sh.got.f,t.sh.f),shBad=t=>t.sh&&t.sh.got&&!shOk(t);
const piOk=t=>!t.pi||!!t.pi.got,ready=t=>t.hood?frOk(t)&&drOk(t)&&piOk(t)&&shOk(t):t.lay[t.lay.length-1]==='top'&&frOk(t)&&drOk(t)&&piOk(t)&&shOk(t);
function lay1(q){if(S.stock.patty<1&&!grab('patty'))return false;if(q<0||D.grill[q]){say('The grill is full. Take one off first.');return false}S.stock.patty--;D.grill[q]={s:[0,0],u:0,fl:0};snd('sizzle');if(S.day===1&&!D.tg){D.tg=1;say('Wait for the bar, then tap the patty to flip it.')}return true}
function flip(q){const p=D.grill[q];if(!p)return;if(done(p)===4){D.grill[q]=null;say('Scraped off the burnt one. It was brave.');snd('peel');return}if(p.s[p.u]<1)return;p.u^=1;p.fl=1;snd('sizzle');if(S.day===1&&!D.tf){D.tf=1;say('Now drag it onto the bun when it’s done.')}}
const scoops=()=>S.gear.fryer?6:4,GOLD=5,DARK=17;
function basket1(q){const t=D.fry[q];if(!t){if(S.stock.potato<1&&!grab('potato',q))return;const n=Math.min(scoops(),S.stock.potato);S.stock.potato-=n;D.fry[q]=.001;D['fn'+q]=n;snd('sizzle');if(S.day===1&&!D.tb){D.tb=1;say('Fries are in the oil. Tap the basket again when they turn golden.')}}
 else if(t<GOLD)say('Still pale. Give them a moment.',2);else if(t>DARK){D.fry[q]=0;say('Those are charcoal now. Charcoal is not a side dish.');snd('bad')}else if(D.tub>=10)say('The fries container is full. Scoop some out first.',2);else{D.tub+=D['fn'+q];D.fry[q]=0;snd('ok')}}
/* fries go in the carton by the scoop, then the sauce on top */
function side(t,i){const f=t&&!t.fly&&t.fr;if(!f){if(t)say(i==='fries'?'They didn’t order fries.':'Sauces go on the fries.',2);return false}
 if(i==='fries'){if(D.tub<1){say('No fries in the container yet. Tap a basket.',2);return false}if(f.n>=2)return false;D.tub--;f.n++;snd('plop')}
 else{if(f.n<2){say('Fill the carton first: two scoops.',2);return false}if(f.got.length>=(f.x||3))return false;if(S.stock[i]<1){grab(i);return false}S.stock[i]--;f.got.push(i);const ok=!frBad(t);snd(ok?'plop':'bad');if(!ok)say('Wrong sauce. Tap the carton to start it again.',3)}
 f.an=0;if(ready(t)){t.fly=.001;t.first=false}return true}
/* plates come back dirty. One tap loads and starts the washer, one tap unloads it */
const WASH=()=>S.gear.steam?3:10;
function wash1(){const p=D.plates;if(!p)return;if(p.wash){if(p.wash.t<1)return say('Still washing. It’s thinking about the sauce.',2);p.clean+=p.wash.n;p.wash=null;snd('plates')}
 else if(p.dirty){const n=Math.min(3,p.dirty);p.dirty-=n;p.wash={n,t:0};snd('slosh')}else say('Nothing to wash. Enjoy it while it lasts.',2)}
function dishes(dt){const p=D.plates;if(!p)return;if(!p.clean)D.dry=(D.dry||0)+dt;for(let i=p.back.length;i--;)if((p.back[i]-=dt)<=0){p.back.splice(i,1);p.dirty++;snd('clink');if(S.day===1&&!D.tw){D.tw=1;say('The first dirty plate is back. Tap the washer to clean it, and again to unload.',6)}}
 if(p.wash&&p.wash.t<1){p.wash.t=Math.min(1,p.wash.t+dt/WASH());if(p.wash.t===1)snd('ding')}}
/* drinks: a tap fills its cup and stops by itself, so you can pour ahead */
const FILL=()=>S.gear.soda?.8:2.8;
function tap1(q){if(D.tap[q])return;if(S.stock.cup<1&&!grab('cup',q))return;S.stock.cup--;D.tap[q]=.001;snd('fizz');if(S.day===1&&!D.td){D.td=1;say('The tap stops by itself. Then drag the cup next to the burger.')}}
function drink(t,i,q){const d=t&&!t.fly&&t.dr;if(!d){if(t)say(i==='ice'?'Ice goes in a drink.':'They didn’t order a drink.',2);return false}
 if(i==='ice'){if(!d.cup){say('Drink first, then the ice.',2);return false}if(d.gi)return false;d.gi=1;d.ip=0;snd('ice')}
 else{if(d.cup)return false;d.cup=i;if(q!==undefined)D.tap[q]=0;snd('plop')}
 if(drBad(t)){snd('bad');say(d.cup!==d.k?`That’s ${NAME(d.cup).toLowerCase()}. Tap the cup to pour it away.`:'No ice, the ticket says. Tap the cup to start over.',3)}
 if(i!=='ice')d.an=0;
 /* a round of several: each full cup is set aside for the next */
 if(d.x&&d.cup===d.k&&!!d.gi===d.ice&&++d.done<d.x){d.cup=null;d.gi=0;say(`${d.done} of ${d.x}.`,2)}
 if(ready(t)){t.fly=.001;t.first=false}return true}
/* milkshakes: two scoops, then the mixer. It starts thick, thins to smooth and ends as soup. One cup at a time, and you can
   mix ahead. on: 0 scooping, 1 running, 2 ready (k: 0 thick, 1 smooth), 3 soup */
const MIXED=2,SMOOTH=8.75,SOUP=26,THICK=['Thick','Smooth'];
const idle=()=>Object.assign(D.mix,{s:[],t:0,on:0,k:0});
function scoop(q){const m=D.mix;if(!m)return;if(m.on){say('The mixer is busy.',2);return}if(m.s.length>1){say('Two scoops is the limit. Tap the mixer.',2);return}if(S.stock.icecream<1&&!grab('icecream',q))return;S.stock.icecream--;m.s.push(FLAVS[q]);snd('plop')}
function mixTap(){const m=D.mix;if(!m)return;
 if(!m.on){if(m.s.length<2){say('Two scoops first.',2);return}if(S.stock.cup<1&&!grab('cup','m'))return;S.stock.cup--;m.on=1;m.t=0;snd('fizz');if(S.day===1&&!D.tm){D.tm=1;say('Tap the mixer again to stop it: early for thick, later for smooth.',6)}}
 else if(m.on===1){if(m.t<MIXED){say('Still lumpy.',1.5);return}m.on=2;m.k=+(m.t>=SMOOTH);snd('full')}
 else if(m.on===3){idle();snd('peel');say('Soup. Down the drain.',2)}}
function pourOut(){if(D.mix&&D.mix.on>1){idle();snd('peel')}}
function blend(dt){const m=D.mix;if(!m||m.on!==1)return;const a=m.t;m.t+=dt;for(const[x,n]of[[MIXED,'ding'],[SMOOTH,'ding'],[SOUP-3,'warn']])if(a<x&&m.t>=x)snd(n);if(m.t>=SOUP){m.on=3;snd('bad')}}
function shake(t){const m=D.mix,w=t&&!t.fly&&t.sh;if(!w){if(t)say('They didn’t order a shake.',2);return false}if(w.got||!m||m.on!==2)return false;
 w.got={f:m.s,th:m.k};idle();snd('plop');if(shBad(t)){snd('bad');say(sameShake(w.got.f,w.f)?`${THICK[w.th]}, the ticket says. Tap the cup to pour it away.`:'Wrong flavours. Tap the cup to pour it away.',3)}
 w.an=0;if(ready(t)){t.fly=.001;t.first=false}return true}
/* pies bake slowly, keep for a while, then burn. Out of the oven a pie is three slices that never go off */
const BAKE=25,CHAR=58,SLICES=3,PIEQ=['Pie doesn’t care about your schedule.','Still baking. Try looking busy.'];
function oven1(q){const o=D.oven[q];if(!o){if(S.stock.pie<1&&!grab('pie',q))return;S.stock.pie--;D.oven[q]={t:.001,n:0};snd('door');if(S.day===1&&!D.to){D.to=1;say('The pie needs a while. Tap the oven again when it’s golden.')}}
 else if(o.n)say('Drag a slice onto a tray.',2);else if(o.t<BAKE)say(pick(D.r,PIEQ),2);else if(o.t>CHAR){D.oven[q]=null;say('That pie is now a roof tile.');snd('peel')}else{o.n=SLICES;snd('door')}}
function slice(t,q){const o=D.oven[q],p=t&&!t.fly&&t.pi;if(!p){if(t)say('They didn’t order pie. Their loss.',2);return false}if(p.got||!o||!o.n&&(o.t<BAKE||o.t>CHAR))return false;
 if(!o.n)o.n=SLICES;if(!--o.n)D.oven[q]=null;p.got=1;p.an=0;snd('plop');if(ready(t)){t.fly=.001;t.first=false}return true}
function dumpCup(t){const d=t&&!t.fly&&t.dr,m=t&&!t.fly&&t.sh;if(d&&d.cup){d.cup=null;d.gi=0;snd('peel')}if(m&&m.got){m.got=null;snd('peel')}}
function dump(t){const f=t&&!t.fly&&t.fr;if(f&&f.n){f.n=0;f.got=[];snd('peel')}}
const live1=()=>D.trays.filter(t=>!t.fly).sort((a,b)=>b.u-a.u);
/* take one from a bin. An empty bin asks the replicator for four more, at double price. It makes one batch at a time, and
   the few seconds it needs are exactly as long as the animation */
const REPT=4.5,REPN=4,REPX=()=>S.easy?1.5:2,QUIP=['Please stand clear of the onions.','It used to be the neighbour’s electricity.','Atoms supplied by you.','Side effects may include lunch.'];
const repN=i=>SAUCE[i]?SQ:REPN,making=i=>D.rep.find(j=>j.i===i),nameOf=i=>NAME(i).toLowerCase();
function grab(i,at=0){
 if(i==='top'||i==='mid'||S.stock[i]>0)return true;if(!EXTRA[i]&&!SAUCE[i]&&!open4(S.day).includes(i))return false;
 if(making(i)){say('It’s on its way. Reality takes a moment.',2);return false}
 const c=price(i)*repN(i)/pack(i)*REPX();if(S.cash<c){say(`Out of ${nameOf(i)}, and the replicator wants ${c} cr. Awkward.`);snd('bad');return false}
 S.cash-=c;D.spent+=c;D.rep.push({i,at,t:0,s:0});say(D.rep.length>1?`${NAME(i)} is next in line, for ${c} cr.`:`Replicating ${SAUCE[i]?'a bottle of '+nameOf(i):REPN+' × '+nameOf(i)} for ${c} cr. ${pick(D.r,QUIP)}`);return false}
function replicate(dt){const j=D.rep[0];if(D.pop){D.pop.t+=dt*2.2;if(D.pop.t>1)D.pop=null}if(!j)return;if(!j.t)snd('hum');j.t+=dt/REPT;
 /* a rising shimmer, a few notes at a time so pausing pauses it too */
 if(j.t*22>j.s){j.s++;snd('spark',j.t)}
 if(j.t>=1){S.stock[j.i]+=repN(j.i);D.rep.shift();D.pop={i:j.i,at:j.at,t:0};snd('done')}}
function put1(t,i,c){
 if(autoDrum&&bigOn()&&isBun(i)&&t&&!t.fly&&isBun(wants(t)))i=wants(t);
 if(!t||t.fly||t.hood||t.lay.length>=Math.max(9,t.ord.length)||t.lay[t.lay.length-1]==='top')return false;const hot=S.grill&&i==='patty';
 if(hot&&!(c>0)){say('That’s still raw. Grill it first, both sides.',3);return false}if(hot&&c===4){say('Burnt. Even the robots say no.',3);return false}
 if(i!=='top'&&i!=='mid'&&!hot){if(S.stock[i]<1)return false;S.stock[i]--}
 const ok=right(t)&&wants(t)===i,k=t.lay.length;t.lay.push(i);t.dn.push(hot?c:0);t.an.push(0);snd(ok?'plop':'bad');if(i==='mid')roll(0);
 if(ok&&hot&&t.od[k]&&t.od[k]!==c)say(`${who(t.c)} asked for ${DN[t.od[k]].toLowerCase()}, this one is ${DN[c].toLowerCase()}. Close, but no tip.`,3);
 if(!ok&&S.day<=2)say('That isn’t the next one on the ticket. Tap the burger to peel it off.');
 if(i==='top'&&ready(t)){t.fly=.001;t.first=false}return true}
/* ---------- the prep board ----------
   One burger started off the belt, without its buns. It goes onto a tray only if it is exactly how that ticket begins, patty and all,
   and only onto an empty bun. What is on it is used up, whatever happens next */
const PREPMAX=6,prepOn=t=>{const b=D.prep;return!!b&&b.lay.length>0&&!t.fly&&!t.hood&&!t.lay.length&&t.ord.length>b.lay.length&&b.lay.every((i,k)=>i===t.ord[k]&&(!t.od[k]||t.od[k]===b.dn[k]))},prepFits=()=>D.prep&&live1().find(prepOn)||null;
function prepPut(i,c){const b=D.prep;if(!b)return false;
 if(i==='top'||i==='mid'){say('Buns go on at the belt.',2);return false}if(!ING[i]){say('Only burger layers on the prep board.',2);return false}
 const hot=S.grill&&i==='patty';if(hot&&!(c>0)){say('That’s still raw. Grill it first, both sides.',3);return false}if(hot&&c===4){say('Burnt. Even the robots say no.',3);return false}
 if(b.lay.length>=PREPMAX){say('The prep board is full.',2);return false}if(!hot){if(S.stock[i]<1)return false;S.stock[i]--}
 b.lay.push(i);b.dn.push(hot?c:0);b.an=0;snd('plop');return true}
function prepPeel(){const b=D.prep;if(!b||!b.lay.length)return;b.lay.pop();b.dn.pop();snd('peel')}
function prepSend(t=prepFits()){const b=D.prep;if(!b||!t)return false;if(!prepOn(t)){say(t.lay.length?'That bun has a burger on it already.':'Not what this ticket starts with.',3);return false}
 for(let k=0;k<b.lay.length;k++){t.lay.push(b.lay[k]);t.dn.push(b.dn[k]);t.an.push(0)}b.lay=[];b.dn=[];D.preps=(D.preps||0)+1;snd('ok');return true}
function peel(t){if(!t||t.fly||!t.lay.length)return;const i=t.lay.pop(),c=t.dn.pop();t.an.pop();t.off={i:c?'patty'+c:i,t:0};snd('peel')}
function dist(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const q=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=q}}return d[b.length]}
const LOVE=['“Five stars. All visible from here.”','“I have eaten worse in better places.”','“My compliments to the belt.”','“I’ll tell the whole hive.”','“Structurally sound. Delicious.”'],BAD=['“I ordered food.”','“Is this a puzzle?”','“My lawyer also eats here.”'];
const mult=()=>1+Math.min(D.run1,STREAK)*.25;
/* a perfect Big Mess pays a bonus that climbs with the streak, and a fast one earns the speed bonus once per floor */
const bigBonus=()=>BIGCR+BIGRUN*Math.min(D.run1,STREAK),BIGFAST=8;
/* ---------- On the House: three knocks on the replicator cabinet and everyone in the room gets a treat, once a day.
   The shift stands still while it lasts. c is the price a head ---------- */
const TREATS={nova:{n:'Blue Nova round',c:3},shake:{n:'Milkshakes',c:5},slider:{n:'Sliders',c:6},cake:{n:'Birthday cake',c:9},surprise:{n:'Surprise me',c:2}};
/* the show runs in three acts: the lights drop, at ACT the cabinet fires the treats, at DEMO the C64 takes over */
const BOOT=3.2,SHOW=12,ACT=2.5,DEMO=6.6,GIVE=.45,BEAM=.75,EAT=2.6,BUZZ=30,BOOST=1.25,REPMAX=8;
function knock(){
 if(phase!=='day'||paused||D.party||D.vex&&D.vex.scene||D.honor)return;
 if(D.partied){say('The replicator needs to cool down. Come back tomorrow.',3);snd('knock');return}
 if(D.t-D.knockT>1.2)D.knocks=0;D.knockT=D.t;D.knocks=(D.knocks||0)+1;snd('knock');
 if(D.knocks<3){if(D.knocks===1)say('The replicator hums. It seems to like a good knock.',2.5);return}
 D.knocks=0;if(!D.ppl.length){say('The replicator looks around. Nobody to treat yet.',3);return}
 D.hand=null;D.braking=false;D.party={st:'boot',t:0};snd('load')}
/* pick a treat from the menu, or nothing to close it without using up the day's turn */
function treat(k){
 const q=D.party;if(!q||q.st!=='menu')return false;if(!k){D.party=null;return true}
 const n=D.ppl.length,c=TREATS[k].c*n;if(S.cash<c){snd('bad');return false}
 S.cash-=c;D.spent+=c;D.partied=1;
 let what=k;if(k==='surprise'){const x=D.r();what=x<.4?pick(D.r,['nova','shake','slider','cake']):x<.7?'gold':pick(D.r,['duck','hat'])}
 q.what=what;q.dud=what==='duck'||what==='hat';q.st='show';q.t=0;
 q.guests=[...D.ppl].sort((a,b)=>a.x-b.x).map((p,i,all)=>{const w=WHO[p.kind],tip=q.dud?0:w.rich?Math.round(w.b*.25):what==='gold'||D.r()<.35?Math.round(w.b*.2):0;return{p,at:ACT+.4+i*Math.min(GIVE,2.4/all.length),tip:what==='gold'?tip*2:tip}});
 if(what==='cake'){const g=pick(D.r,q.guests);g.crown=1;g.tip+=20}
 q.end=SHOW;snd('party');
 say({duck:'The replicator misread that. Rubber ducks for everyone.',hat:'Party hats. Just the hats.',gold:'Jackpot! Golden sliders, on the house.'}[what]||`On the house: ${TREATS[what].n.toLowerCase()}!`,5);return true}
/* a tap cuts the show short. Everyone still gets their treat and their tip */
function skipShow(){const q=D&&D.party;if(q&&q.st==='show'&&q.t>1){q.t=q.end;q.skip=1}}
function partyStep(dt){
 const q=D.party;q.t+=dt;
 if(q.st==='boot'){if(q.t>=BOOT)q.st='menu';return}
 if(q.st!=='show')return;
 q.guests.forEach((g,i)=>{if(!g.on&&q.t>=g.at){g.on=1;if(!q.skip)snd('spark',i/q.guests.length)}
  if(!g.got&&q.t>=g.at+BEAM){g.got=1;react(g.p,'heart');if(g.tip){S.cash+=g.tip;D.tips+=g.tip;if(!q.skip)snd('coin')}}});
 if(q.t>=q.end)endParty()}
function endParty(){
 const q=D.party,was=S.rep;let back=0;
 for(const{p}of q.guests){back+=p.lost||0;p.lost=0;if(p.st==='look')p.st='out';if(p.st==='in')p.pat=p.max;react(p,'heart')}
 if(D.ask)D.ask.t=8;
 S.rep=clamp(S.rep+Math.min(REPMAX,q.guests.length)*(q.dud?.5:1)+back,S.endless?0:25,100);
 D.buzz=BUZZ;if(!q.dud)D.boost=BOOST;D.party=null;
 say(`The house is happy. Reputation +${Math.round(S.rep-was)}${q.dud?'':', and tips are up until closing'}.`,5)}
/* what an order comes to, line by line, for the customer display */
function bill(t){const b=t.cu||S.menu[t.b],cut=bare('grill')&&b.l.includes('patty')?Math.max(1,Math.round(b.p*READY)):0,l=t.hood?[]:[['burger',null,b.p-cut+(t.add||0)]];if(t.fr)l.push(['fries',null,S.fp]);if(t.dr)l.push(['drink',t.dr.k,S.dp*(t.dr.x||1)]);if(t.sh)l.push(['shake',t.sh.f[0],S.mp]);if(t.pi)l.push(['pie',null,S.pp]);return t.c&&owes(t.c)?l.map(([k,x,c])=>[k,x,c*2]):l}
/* what a burger leaves over at its listed price, after its ingredients */
const worthOf=b=>b.p-(bare('grill')&&b.l.includes('patty')?Math.max(1,Math.round(b.p*READY)):0)-made(b);
/* ---------- what went wrong ----------
   Plain facts for the result card. The score is worked out in serve() and never looks at this */
function edits(a,b){const d=[...Array(a.length+1)].map((_,i)=>[...Array(b.length+1)].map((_,j)=>i&&j?0:i+j)),o=[];let i,j;
 for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
 for(i=a.length,j=b.length;i||j;)if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]!==b[j-1])){i--;j--;if(a[i]!==b[j])o.unshift({k:'swap',want:b[j],got:a[i]})}else if(j&&d[i][j]===d[i][j-1]+1)o.unshift({k:'miss',want:b[--j]});else o.unshift({k:'extra',got:a[--i]});return o}
function audit(t){
 const F=[],add=(k,o)=>F.push({k,...o}),{fr:f,dr:d,sh:m,pi}=t,a=t.lay.filter(i=>i!=='top'),b=t.ord.filter(i=>i!=='top'),top=t.lay.includes('top');
 if(t.snub)add('snub',{by:t.snubBy});
 if(t.ord.length&&!t.lay.length)add('empty');
 else if(t.ord.length){const at=a.findIndex((i,k)=>i!==b[k]);
  if(!top&&at<0)add('short',{left:b.slice(a.length)});
  else{if(at>=0&&[...a].sort().join()===[...b].sort().join())add('order',{want:b[at],on:b[at-1]});else for(const e of edits(a,b)){const same=e.k!=='swap'&&F.find(x=>x.k===e.k);if(same)same.l.push(e.want||e.got);else add(e.k,e.k==='swap'?e:{l:[e.want||e.got]})}if(!top)add('top')}}
 t.lay.forEach((i,k)=>{if(i==='patty'&&t.ord[k]==='patty'&&t.od[k]&&t.od[k]!==t.dn[k]&&!F.some(x=>x.k==='done'))add('done',{want:t.od[k],got:t.dn[k]})});
 if(f){if(f.n<2)add('fries',{n:f.n});else{for(const i of f.s)if(!f.got.includes(i))add('sauce',{want:i});for(const i of new Set(f.got))if(!f.s.includes(i))add('sauce',{got:i});if(f.x&&f.got.length<f.x)add('dips',{n:f.got.length,x:f.x})}}
 if(d){if(d.cup!==d.k)add('drink',{want:d.k,got:d.cup,n:d.done||0,x:d.x});else if(!!d.gi!==!!d.ice)add('ice',{k1:d.k,want:!!d.ice})}
 if(m){if(!m.got)add('shake',{});else{if(!sameShake(m.got.f,m.f))add('flav',{want:m.f,got:m.got.f});if(m.got.th!==m.th)add('thick',{want:m.th})}}
 if(pi&&!pi.got)add('pie');return F}
const AND=l=>l.map(nameOf).join(', ').replace(/, ([^,]*)$/,' and $1'),FAULT={
 snub:f=>`${f.by||'Someone else'} was served first`,empty:()=>'Nothing on the bun in time',top:()=>'No top bun',
 short:f=>!f.left.length?'No top bun in time':f.left.length>2?`Out of time, ${f.left.length} layers to go`:`Out of time: no ${AND(f.left).replace(' and ',' or ')}`,
 order:f=>`Wrong order: ${nameOf(f.want)} goes ${f.on?`on the ${nameOf(f.on)}`:'first'}`,swap:f=>`${NAME(f.got)} instead of ${nameOf(f.want)}`,miss:f=>`Missing ${AND(f.l)}`,extra:f=>`Extra ${AND(f.l)}`,
 done:f=>`Patty ${DN[f.got].toLowerCase()}, not ${DN[f.want].toLowerCase()}`,fries:f=>f.n?'Fries only half full':'No fries',sauce:f=>f.want?`No ${nameOf(f.want)} on the fries`:`${NAME(f.got)} they didn’t want`,dips:f=>`${f.n} of ${f.x} dips on the fries`,
 drink:f=>f.got?`${NAME(f.got)} instead of ${nameOf(f.want)}`:f.x>1?`${f.n} of ${f.x} drinks`:`No ${nameOf(f.want)}`,ice:f=>f.want?`No ice in the ${nameOf(f.k1)}`:`Ice in the ${nameOf(f.k1)}, not wanted`,
 shake:()=>'No milkshake',flav:f=>`Shake should be ${f.want[0]===f.want[1]?'all '+nameOf(f.want[0]):AND(f.want)}`,thick:f=>f.want?'Shake too thick, not smooth':'Shake too smooth, not thick',pie:()=>`No ${nameOf('slice')}`},faultText=f=>FAULT[f.k](f);
/* the result card: one at a time, and the next one waits until this one has been readable */
const CARD=3.6,CARDMIN=1.8;
function result(r){r.t=0;D.cards.push(r);if(D.cards.length>2)D.cards.splice(1,1)}
function cardStep(dt){const c=D.cards[0];if(c&&(c.t+=dt)>=(D.cards[1]?CARDMIN:CARD))D.cards.shift()}
function serve(t){
 const p=t.c,under=owes(p),b=t.cu||S.menu[t.b],r=D.r,f=t.fr,dk=t.dr,pe=t.pi,sk=t.sh,tot=t.ord.length+(sk?2:0)+(f?1+f.s.length:0)+(dk?1+dk.ice:0)+(pe?1:0),cut=bare('grill')&&b.l.includes('patty')?Math.max(1,Math.round(b.p*READY)):0,per=(b.p-cut+(t.add||0)+(f?S.fp:0)+(dk?S.dp*(dk.x||1):0)+(pe?S.pp:0)+(sk?S.mp:0))*(under?2:1);const faults=t.hood?[]:audit(t),plus=[];let off=dist(t.lay,t.ord);
 if(sk)off+=sk.got?!sameShake(sk.got.f,sk.f)+(sk.got.th!==sk.th):2;
 t.lay.forEach((i,k)=>{if(i==='patty'&&t.ord[k]==='patty'&&t.od[k]&&t.od[k]!==t.dn[k])off+=.5});
 if(f)off+=f.n<2?1+f.s.length:f.s.filter(i=>!f.got.includes(i)).length+f.got.filter(i=>!f.s.includes(i)).length+(f.x&&f.got.length<f.x?1:0);
 if(pe&&!pe.got)off++;
 if(dk)off+=dk.cup!==dk.k?1+dk.ice:+(!!dk.gi!==dk.ice);
 /* kept waiting is as good as wrong */const acc=Math.min(t.snub?.99:1,clamp(1-off/tot,0,1)),harsh=Math.max(S.st===2?1.5:1,repHit(p.kind));D.trays.splice(D.trays.indexOf(t),1);if(D.plates&&!t.hood)D.plates.back.push(5+r()*3);let pay=0,tip=0,mood;
 const quick=acc===1&&(D.t-t.t0)/tot<=FAST,brisk=t.pc===2;
 if(S.mei&&p.kind==='Babe'&&!p.vex&&!p.hood)gossip(acc===1?1:-1);
 if(p.hood){[pay,tip,mood]=acc===1?[per,HOODTIP,'heart']:[0,0,'meh'];say(acc===1?'The stranger: “You saw nothing.”':'The stranger leaves without a word.',6)}
 else if(p.vex){[pay,tip,mood]=vexJudge(p,acc,per)}
 else if(acc===1){D.run1++;D.top1=Math.max(D.top1,D.run1);S.bestRun=Math.max(S.bestRun,D.run1);
  tip=Math.max(1,Math.round(per*(.09+.13*clamp(1.1-t.u,0,1))*PACE[S.pace].tip*mult()*(S.perk.morten?1.3:1)*(S.st===2?2:1)*(D.boost||1)*(WHO[p.kind].tips||1)))+(S.perk.shell?1:0)+(quick?FASTCR*(t.big?BIGFAST:1):0)+(t.big?bigBonus():0);if(quick)plus.push(`Fast +${FASTCR*(t.big?BIGFAST:1)}`);if(t.big)plus.push(`Big Mess +${bigBonus()}`);if(mult()>1)plus.push(`Streak ×${mult()}`);if(t.big)say(`A perfect Big Mess: ${bigBonus()+(quick?FASTCR*BIGFAST:0)} cr on top${quick?', and fast with it':''}.`,4);if(quick)D.fast=(D.fast||0)+1;pay=per;S.rep+=.9*(S.perk.verd?1.25:1);D.perfect++;mood='heart';
  for(const c of combos(b.l))if(!S.found[c.id]){S.found[c.id]=1;D.news.push(`Discovered: ${c.n} (${c.t}). ${c.v>0?'People love it.':'People do not love it.'}`);say(`You discovered “${c.n}”: ${c.t}.`,6)}
  if(p.reg){const n=S.reg[p.reg.id]=(S.reg[p.reg.id]||0)+1;say(`${p.reg.n}: ${p.reg.s[Math.min(n,2)-1]}`,8);if(n>=2){S.perk[p.reg.id]=1;D.news.push(`${p.reg.n} did you a favour. ${p.reg.r}`)}else D.news.push(`${p.reg.n} left happy. One more perfect visit and you’ll have a friend.`)}
  else if(D.run1===3||D.run1===6||D.run1===10||D.run1===STREAK)say(`${D.run1} perfect in a row. Tips are now ×${mult()}.`,4);else if(r()<.35||S.day===1)say(`${who(p)}: ${pick(r,p.kind==='Babe'?CLANLOVE:LOVE)}`)
  /* Jade pays for having looked, Suki for not being kept waiting */
  const n=sisOf(p);if(n===0){tip=Math.round(tip*1.4);plus.push('Jade ×1.4')}if(n===1&&(D.t-t.t0)/tot<=FAST*1.3){tip=Math.round(tip*1.6);plus.push('Suki ×1.6');say('Suki: “Quick. Good.”',3)}}
 /* the clan: perfect or nothing from day one, unless Mei calls you a friend */
 else if(WHO[p.kind].strict){pay=S.perk.vex&&!S.perk.collar?Math.round(per/2):0;mood='bad';const h=(acc<.7?1.5:.5)*(S.perk.ilsa?.5:1)*(S.st===2?1.5:1);S.rep-=h;p.lost=h;blame(t.u>=1?'Fell off the belt':'Wrong order');if(!t.snub)punish(`${who(p)}: “Imperfect.” ${pay?'Pays half, for a friend of the clan.':'No payment.'}`,`${who(p)}: “You failed the clan. Bow.”`,p);else say(`${who(p)}: “Imperfect.” ${pay?'Pays half, for a friend of the clan.':'No payment.'}`)}
 else if(acc>=.7&&WHO[p.kind].full){pay=Math.round(per/2);mood='meh';say(`${who(p)}: “Close is not perfect.” Pays half.`)}
 else if(acc>=.7){pay=per;mood='good';say(`${who(p)}: “Close enough.”`)}
 else if(acc>=.4){pay=Math.round(per/2);S.rep-=harsh;p.lost=harsh;blame('Wrong order');mood='meh';say(t.lay.includes('top')?`${who(p)}: “This isn’t what I ordered.” Pays half.`:`${who(p)}: “An open sandwich. How modern.” Pays half.`)}
 else{S.rep-=2*harsh;p.lost=2*harsh;blame(t.u>=1?'Fell off the belt':'Wrong order');mood='bad';say(`${who(p)}: ${pick(r,BAD)} No payment.`)}
 if(!p.hood){if(WHO[p.kind].strict&&acc<1)D.run1=0;if(acc<1&&D.run1>2&&acc<.7)say(`There goes a streak of ${D.run1}.`,3);if(acc<.7)D.run1=0}
 if(clanP(p)){if(acc===1)redeem(p);else if(p.vex&&!t.snub)punish('Lady Mei Vex: “Disappointing. No payment.”','Lady Mei Vex: “You failed the clan. Bow.”',p)}
 /* after the customer's own words, so that hers are what you read */obey(t);
 if(!p.hood){const k=sig(p.kind,b.l);D.sp[k]=(D.sp[k]||0)+1;D.sold++}if(f)D.fsold=(D.fsold||0)+1;if(dk)D.dsold=(D.dsold||0)+1;if(pe)D.psold=(D.psold||0)+1;if(sk)D.shsold=(D.shsold||0)+1;if(pay&&S.perk.hush&&(dk||sk))pay++;if(pay&&t.big&&S.perk.gorbo)pay+=10;if(brisk)pay=Math.round(pay*BRISK);if(brisk&&pay&&acc===1)plus.push(`Brisk ×${BRISK}`);if(acc===1&&!p.hood){const i=t.big?D.bigI:!t.cu&&D.items[t.b];if(i)i.k++;if(p.ev)D.ev.k++}
 /* the burger itself was right: remember what wasn't, for the night report */
 if(acc<1&&!p.hood&&faults.length&&faults.every(f=>ASIDE[f.k])){const i=t.big?D.bigI:!t.cu&&D.items[t.b],k=ASIDE[faults[0].k];if(i){i.x=i.x||{};i.x[k]=(i.x[k]||0)+1}}if(bare('plates')&&!t.hood){S.cash--;D.spent++;D.disp=(D.disp||0)+1}
 /* the money changes hands when the bag does */
 const card=p.hood?null:{kind:p.kind,vex:!!p.vex,who:who(p),acc,pay,tip,mood,faults,plus,said:D.msg};if(card&&acc<1)result(card);
 const settle=()=>{react(p,mood);if(card&&acc===1)result(card);S.cash+=tip+pay;D.tips+=tip;D.rev+=pay;snd(acc===1?'coin':acc<.7?'bad':'ok')},fries=!!f&&f.n>0,drink=dk&&dk.cup||null,shake=sk&&sk.got&&sk.got.f[0]||null,pie=!!pe&&!!pe.got;
 if(!t.lay.length&&!fries&&!drink&&!shake&&!pie){p.st='out';p.food=0;settle();return}
 p.st='bag';p.food=0;p.bag={t:0,clan:p.kind==='Babe'&&!p.hood,n:t.big?3:Math.min(2,fries+!!(drink||shake)+pie),burger:t.lay.length>0,fries,drink,shake,pie,bad:acc<.7||acc<1&&!!(WHO[p.kind].full||WHO[p.kind].strict),left:!pay&&!tip,bill:bill(t),paid:pay+tip,settle};
}
/* packed at the counter: dropped in, rolled shut and stamped, then picked up. A bag nobody pays for stays behind */
const PACK=1,LINGER=2.4;
function pickup(p){const b=p.bag;p.st='out';b.settle();if(p.honor){honour(p);return}if(b.left){D.bags.push({x:p.x,b,t:0});p.bag=null}else p.food=1}
/* the freighter: hail, dock, let the crew in as the queue has room, and cast off once they have all eaten */
function freight(){const e=D.ev;
 if(!e.hail&&D.t>=e.at-HAIL){e.hail=1;snd('hum')}
 if(e.hail===1&&D.t<e.at&&!(D.msgT>1.2)){e.hail=2;say(`Ore freighter docking. ${e.n} Haulers, and they want meat.`,4)}
 if(!e.shut&&e.sent<e.n&&D.t>=e.at+e.sent*e.gap){if(D.t>=Math.min(DUR,e.at+75))e.shut=1;else if(D.q.length<4){if(!e.sent&&!(D.msgT>1.2))say('Forty years of ore, one lunch break. Here comes the crew.',3);spawn(null,{kind:CREWKIND,k:.9+D.r()*.2,ev:1});e.sent++}}
 if(!e.out&&(e.shut||e.sent>=e.n)&&D.t>e.at+4&&!D.ppl.some(p=>p.ev&&p.st!=='out')){e.out=D.t;if(e.k===e.n){S.cash+=CREWTIP;D.tips+=CREWTIP;D.news.push(`The whole freighter crew ate perfectly. The captain left ${CREWTIP} cr on the counter.`);say(`Freighter captain: “Not one complaint. Here’s ${CREWTIP} cr.”`,5);snd('coin')}}}
/* where the freighter is: 0 to 1 coming in, 1 at the dock, 1 to 2 leaving. Null when it isn't there */
const berth=()=>{const e=D&&phase==='day'&&D.ev;if(!e||D.t<e.at-HAIL)return null;if(!e.out)return Math.min(1,(D.t-e.at+HAIL)/(HAIL-1));const v=1+(D.t-e.out)/9;return v<2?v:null};
const SOON=1,NEARLY=2,todo=t=>t.fly?0:right(t)?t.ord.length-t.lay.length+!frOk(t)+!drOk(t)+!piOk(t)+!shOk(t):9,idleHall=()=>D.trays.every(t=>todo(t)<=NEARLY)&&!D.ppl.some(p=>p.st==='in'||p.st==='ask');
function step(dt){
 if(D.party)return partyStep(dt);
 if(D.vex&&D.vex.scene)return vexStep(dt);
 if(D.honor)return honorStep(dt);
 if(D.pun&&D.pun.ph==='intro')return punStep(dt);
 /* easy going: the whole diner holds still for the bow, so one mistake never causes the next */
 if(S.easy&&D.bow>0){D.run=false;if(D.msgT>0)D.msgT-=dt;else D.msg='';cardStep(dt);D.bow-=dt;if(D.bow<=0)D.pun=null;return}
 D.t+=dt;cardStep(dt);if(D.msgT>0)D.msgT-=dt;else D.msg='';if(D.bow>0)D.bow-=dt;if(D.bow<=0)D.pun=null;
 D.next-=dt;if(D.buzz>0){D.buzz-=dt;D.next-=dt*.7}if(D.next<=0&&D.t<DUR){const g=diceOf(D.wn=(D.wn||0)+1);if(D.ev&&D.ev.skip&&D.t>D.ev.at-HAIL)D.ev.skip--;else spawn(null,null,g);D.next=gap()/(S.day===1?.8:rush(D.t/DUR))*(.7+g()*.6)}
 /* the first day keeps pace with the cook: nobody queueing and the last burger all but made brings the next guest in, so the walk to the counter costs no time. Whoever is behind never notices */
 if(S.day===1&&D.t<DUR&&D.next>SOON&&idleHall()&&S.menu.some(b=>b.l.length&&inStock(b)))D.next=SOON;
 /* and says once what to do about an empty bin, before it costs a guest */
 if(S.day===1&&!D.tipped&&D.t<DUR&&!(D.msgT>1.2)){const i=S.menu.flatMap(b=>b.l).find(i=>!S.stock[i]&&!making(i)&&!onBoard(i)&&!(i==='patty'&&pattiesOut())&&S.cash>=price(i)*REPN*REPX());if(i){D.tipped=1;say(`Out of ${nameOf(i)}. Tap the empty bin and the replicator makes ${REPN} more.`,6)}}
  if(!D.lr&&D.t>DUR*.1&&S.day>1){D.lr=1;if(!(D.msgT>1.2))say('Lunch rush. Here they come.',2.5)}
  if(D.lr===1&&D.t>DUR*.68&&S.day>1){D.lr=2;if(!(D.msgT>1.2))say('Dinner crowd at six. Brace.',2.5)}
 if(D.ev)freight();
 if(D.later&&D.later.length&&D.t>=D.later[0].t&&D.t<DUR)spawn(null,D.later.shift());if(D.reg&&D.t>D.regT){const q=D.reg;D.reg=null;spawn(q);say(`${q.n} just walked in.`,3)}
 if(!D.lasto&&D.t>=DUR-LASTO&&!(D.msgT>1.2)){D.lasto=1;say('Last orders. The door closes at eight.',4)}if(!D.shut&&D.t>=DUR)shut();
 if(D.vexAt&&D.t>=D.vexAt)vexCome();
 if(D.hoodAt&&D.t>=D.hoodAt&&D.q.length<4&&!D.ppl.some(o=>o.kind==='Babe'&&!o.hood&&o.st!=='out'))hoodCome();
 heelStep(dt);
 autoRoll();replicate(dt);dishes(dt);blend(dt);warm(dt);for(const o of D.oven)if(o&&!o.n){const a=o.t;o.t+=dt;if(a<BAKE&&o.t>=BAKE)snd('oven');if(a<CHAR-9&&o.t>=CHAR-9)snd('warn')}
 for(let i=0;i<D.tap.length;i++)if(D.tap[i]&&D.tap[i]<1){D.tap[i]=Math.min(1,D.tap[i]+dt/FILL());if(D.tap[i]===1)snd('full')}
 for(const q of D.grill)if(q){const a=q.s[q.u];q.s[q.u]=Math.min(safe()?BURN-.1:99,a+dt*heatOf(a));for(const x of[SIDE[1],BURN-4])if(a<x&&q.s[q.u]>=x&&!(x>9&&safe()))snd(x>9?'warn':'ding')}for(let i=0;i<D.fry.length;i++)if(D.fry[i]){const a=D.fry[i];D.fry[i]+=dt;if(a<GOLD&&D.fry[i]>=GOLD)snd('ding');if(a<DARK-4&&D.fry[i]>=DARK-4)snd('warn')}
 for(const p of D.q)if(!p.hood&&(p.cust||p.want>=0))ticketOf(p);
 for(const p of[...D.ppl]){
  if(p.mt>0)p.mt-=dt;
  if(p.st==='look'){if(walk(p,-58,24,dt)){p.st='out';if(p.reg){react(p,'meh');say(`${p.reg.n}: “Nothing for me?” (${p.reg.w})`,7);D.news.push(`${p.reg.n} found nothing suitable. The wish: ${p.reg.w}`)}else if(p.full&&!p.back&&D.t<DUR-30&&D.r()<.5){(D.later=D.later||[]).push({t:D.t+22+D.r()*14,kind:p.kind,k:p.k});react(p,'meh');if(!(D.msgT>1.2))say(`${who(p)}: “Busy. I’ll come back in a bit.”`,2.4)}else if(p.full){blame('Queue too long');react(p,'meh');if(!(D.msgT>1.2))say(`${who(p)}: “${pick(D.r,['Four in the queue? I’ll eat at home.','I’m not queueing behind a Gloop.','Busy place. Next time, maybe.'])}”`,2.6)}else{const[k,t]=whyNot(p),b=k==='Nothing they like'&&!D.ask&&S.day>1&&D.t<DUR&&D.q.length<4&&D.r()<.6?wishOf(p):null;if(b){p.st='ask';D.ask={p,b,t:8};snd('bell');continue}blame(k);if(k==='Nothing they like'){D.nk=D.nk||{};D.nk[p.kind]=(D.nk[p.kind]||0)+1}react(p,k==='Too expensive'?'price':k==='Bored of the menu'?'meh':'bad');if(!(D.msgT>1.2))say(t,2.6)}}}
  else if(p.st==='ask'){if((D.ask.t-=dt)<=0)askNo()}
  else if(p.st==='in'){const i=D.q.indexOf(p),[x,y]=QX(i);p.here=walk(p,x,y,dt);if(p.here){p.dir=i?[1,0]:UP;if(!i)order(p)}
   if(p.st==='in'){p.pat-=dt*(i||p.here?.5:1);if(p.pat<=0){D.q.splice(i,1);p.st='out';if(p.vex){vexLeft(p);if(clanP(p))punish('Lady Mei Vex: “I do not wait. No payment.”','Lady Mei Vex: “You failed the clan. Bow.”',p);continue}if(p.hood)continue;if(S.mei&&p.kind==='Babe')gossip(-1);const cl=clanP(p);if(cl)punish(`${who(p)}: “You kept us waiting. No payment.”`,`${who(p)}: “You failed the clan. Bow.”`,p);p.lost=.7*repHit(p.kind);S.rep-=p.lost;blame('Waited too long');react(p,'bad');if(!cl){say(`${who(p)} gave up and will eat a vending machine instead.`);snd('bad')}}}}
  else if(p.st==='wait'||p.st==='bag'){const[x,y]=PX(p.slot),here=walk(p,x,y,dt);if(here)p.dir=UP;if(p.st==='bag'){p.bag.t+=dt;/* Jade lifts the bun and has a look first */const look=sisOf(p)===0?INSPECT:0;if(look&&p.bag.t>=PACK&&!p.looked){p.looked=1;react(p,'look');p.mt=look;say('Jade lifts the bun and inspects every layer.',2)}if(p.bag.t>=PACK+look&&here)pickup(p)}}
  else{if(p.y<21&&p.x>-60)walk(p,p.x-5,23,dt);else if(walk(p,DOOR[0]-9,DOOR[1]+2,dt))D.ppl.splice(D.ppl.indexOf(p),1)}
 }
 for(let i=D.bags.length;i--;)if((D.bags[i].t+=dt)>LINGER)D.bags.splice(i,1);
 /* brake, belt, finished burgers floating off */
 if(D.braking&&S.gear.brake&&D.brake>0){D.brake=Math.max(0,D.brake-dt/6);if(!D.brake)D.braking=false}else{D.braking=false;D.brake=Math.min(1,D.brake+dt/22)}
 const v=D.braking?0:.8/travel();D.run=v>0;
 for(const t of[...D.trays]){
  for(let i=0;i<t.an.length;i++)t.an[i]=Math.min(1,t.an[i]+dt*5);if(t.fr)t.fr.an=Math.min(1,(t.fr.an??1)+dt*5);if(t.dr)t.dr.an=Math.min(1,(t.dr.an??1)+dt*5);if(t.dr&&t.dr.ip<1)t.dr.ip+=dt;if(t.pi)t.pi.an=Math.min(1,(t.pi.an??1)+dt*5);if(t.sh)t.sh.an=Math.min(1,(t.sh.an??1)+dt*5);if(t.off&&(t.off.t+=dt*2)>1)t.off=null;
  if(t.fly){t.fly+=dt/.95;if(t.fly>=1)serve(t);continue}
  if(t.first&&t.u>.42){t.held=1;continue}
  if(S.pace<t.pc)t.pc=S.pace;t.u+=t.u<.2?dt*.22:v*dt/(t.big||t.vex?BIGSLOW:1);
  /* the next order may follow a Big Mess down the belt, but not drive through it */
  if(!t.big&&!t.vex){const b=D.trays.find(o=>(o.big||o.vex)&&!o.fly&&o.lane===t.lane&&o.t0<t.t0);if(b)t.u=Math.min(t.u,Math.max(.2,b.u-BIGGAP))}
  if(t.u>=1){t.first=false;serve(t)}
 }
 S.rep=clamp(S.rep,S.endless?0:25,100);if(D.t>=DUR&&!D.ppl.length&&!D.trays.length&&!D.hoodAt)endDay();
}
/* ---------- closing ----------
   At eight the door shuts: nobody new, nobody coming back, no more requests. Whoever is in the queue still gets served, unless you send them home. The clan doesn't go */
const goable=p=>p.kind!=='Babe',toGo=()=>D.q.length+D.trays.filter(t=>!t.fly).length;
function shut(){D.shut=1;D.lasto=1;D.later=[];D.hoodAt=0;if(D.ask){const p=D.ask.p;D.ask=null;p.st='out';react(p,'meh')}const n=toGo();if(n&&!(D.msgT>1.2))say(`The door is closed. ${n} to go.`,4);snd('door')}
function sendHome(){
 if(!D||!D.shut||D.party||D.honor||D.vex&&D.vex.scene||D.pun&&D.pun.ph==='intro')return 0;if(D.bow>0){say('Head down. She has not finished with you.',1.5);return 0}
 const a=D.q.filter(goable);if(!a.length)return 0;D.q=D.q.filter(p=>!goable(p));for(const p of a){p.st='out';react(p,'meh')}D.home=(D.home||0)+a.length;
 const c=D.q[0];say(c?`${who(c)}: “${c.vex||c.hood?'I':'We'} do not leave.”`:a.length>1?'“Closed? Fine. Tomorrow, then.”':`${who(a[0])}: “Closed? Fine. Tomorrow, then.”`,4);snd('ok');return a.length}
/* last night's burgers, busiest first, and at most one thing to say about them */
const sold=()=>[...D.items,...(D.bigI?[D.bigI]:[])].filter(i=>i.l.length).sort((a,b)=>b.o-a.o||b.k-a.k);
const ASIDE={snub:'turn',fries:'fries',sauce:'fries',dips:'fries',drink:'drink',ice:'drink',shake:'shake',flav:'shake',thick:'shake',pie:'pie'},beside=i=>Object.values(i.x||{}).reduce((a,n)=>a+n,0);
function advice(){const l=sold(),n=l.reduce((a,i)=>a+i.o,0),q=i=>`“${i.n}”`;if(n<4)return'';
 const bad=l.filter(i=>i.o>2&&i.k/i.o<.5)[0],poor=l.find(i=>i.o>2&&i.m<=2&&i.n!=='The Big Mess'),none=l.find(i=>!i.o);
 if(bad&&beside(bad)*2>=bad.o-bad.k){const w=Object.keys(bad.x).sort((a,b)=>bad.x[b]-bad.x[a])[0];return w==='turn'?`${q(bad)} was fine, but out of turn. Serve the clan first.`:`${q(bad)} was fine, but the ${w} that went with it ${w==='fries'?'were':'was'}n’t. ${w==='pie'?'Bake one before anybody asks.':`Start with the ${w} next time.`}`}
 if(bad)return`${q(bad)} went wrong more often than not. One layer less makes it easier.`;
 if(poor)return`${q(poor)} sells, but leaves only ${Math.max(0,poor.m)} cr each. Try a credit more.`;
 if(none&&n>7)return`Nobody ordered ${q(none)} today. If that happens again, change an ingredient or let something new have its place.`;
 const rich=l.filter(i=>i.o>2).sort((a,b)=>b.m-a.m)[0];return rich&&rich.k===rich.o?`${q(rich)}: ${rich.o} orders, all perfect, ${rich.m} cr left over on each. Keep that one.`:''}
function endDay(){
 phase='night';S.last=D.sold;for(const j of D.rep)S.stock[j.i]+=repN(j.i);D.rent=Math.round(rent(S.day));for(const k in S.tired){S.tired[k]-=.07;if(S.tired[k]<=.01)delete S.tired[k]}for(const k in D.sp)S.tired[k]=Math.min(.32,(S.tired[k]||0)+.035*D.sp[k]);S.cash-=D.rent;D.rot=0;if(!S.gear.fridge&&S.st!==1)for(const k in S.stock){if(SAUCE[k])continue;const n=Math.floor(S.stock[k]*.4);D.rot+=n;S.stock[k]-=n}
 const net=D.rev+D.tips-D.spent-D.rent;S.hist.push(net);S.earned+=D.rev+D.tips;S.tot={o:(S.tot?S.tot.o:0)+D.sold,k:(S.tot?S.tot.k:0)+D.perfect};S.day++;if(turnDay(S.day)){D.turn=rotate();S.turn={d:S.day,...D.turn}}
 if(S.endless&&(S.cash<0||S.rep<10))D.over=1;
 else if(!S.endless&&S.cash<90||S.cash<25){D.gift=(S.endless?25:90)-Math.floor(S.cash);S.cash+=D.gift}
 if(S.day===lastDay()+1&&!S.endless)S.daily?dailyDone():hangUp();
 save();ui();
}
/* ---------- Lady Mei Vex, who leads the clan ----------
   She docks the day after her clan first turns up (day 3 at the earliest), then every other day. The shift stands still while she makes her entrance.
   Her rite is exact, and each success adds a rule to it and lifts your standing */
const RANKS=['Worm','Tolerable','Acceptable','Worthy','Friend of the Clan'],RITE=['patty','sauce','onion','cheese','lettuce'],TRIBUTE=[60,80,110,150,150],VEXAT=45,VEXGAP=2,DOCK=2.4,LAND=DOCK+.3,SCENE=8.5,VEXHIT=3,
 CLANLOVE=['“Acceptable.”','“You may continue.”','“Hm. Good.”','“The clan will hear of this.”'];
function vexDue(){if(!S.mei&&port().includes('Babe'))S.mei={day:Math.max(3,S.day+1),rank:0,n:0};return!!S.mei&&S.day>=S.mei.day}
/* what her rite asks for at this standing, from the stations on the counter */
const riteOf=r=>({rare:r>0&&S.grill,fries:r>1&&S.fries,drink:r>2&&S.drinks});
function vexCome(){
 const m=S.mei,q=riteOf(m.rank),p={id:++D.id,kind:'Babe',vex:1,v:0,x:DOOR[0]-8,y:DOOR[1],f:0,st:'in',k:1,dir:[1,0],mt:0,back:0,want:-2,wish:{},cust:{n:'Mei’s rite',l:[...RITE],p:22,vex:1,rare:q.rare}};
 const gos=gosOf();p.gos=gos;p.pat=p.max=110*(1+.25*gos);m.g=0;if(q.fries)p.wish.fr={s:['pmayo'],n:0,got:[]};if(q.drink)p.wish.dr={k:'nova',ice:true,cup:null,gi:0};
 m.day=S.day+VEXGAP;m.n++;D.vexAt=0;D.ppl.push(p);D.q.unshift(p);D.vex={p,t:0,scene:1};D.hand=null;D.braking=false;D.run=false;say('A crimson ship is docking. Nobody breathes.',DOCK+1);snd('theme')}
function vexStep(dt){
 const v=D.vex,p=v.p,[x,y]=QX(0);v.t+=dt;if(D.msgT>0)D.msgT-=dt;
 /* the queue steps aside, and she walks up slowly, heels first */
 D.q.forEach((o,i)=>{if(o!==p){const[a,b]=QX(i);walk(o,a,b+15,dt)}});
 if(v.t>LAND){const was=Math.floor(p.f/2.4);if(walk(p,x,y,dt*.6))p.dir=UP;else if(Math.floor(p.f/2.4)!==was)snd('heel')}
 if(v.t>=SCENE){v.scene=0;p.x=x;p.y=y;p.f=0;p.here=true;p.dir=UP;say(`Lady Mei Vex: ${p.gos?GOSSIP[p.gos+1]:'“You may try.”'}`,5)}}
/* a tap cuts the entrance short */
function skipVex(){const v=D&&D.vex;if(v&&v.scene&&v.t>1)v.t=SCENE;const q=D&&D.honor;if(q&&q.t>1)q.t=HONOR}
function vexJudge(p,acc,per){
 const m=S.mei,r=m.rank;
 if(acc<1){S.rep-=VEXHIT;p.lost=VEXHIT;D.run1=0;blame('Wrong order');D.news.push(`Lady Mei Vex was not pleased. You remain: ${RANKS[r]}.`);say('Lady Mei Vex: “Disappointing.”',6);return[0,0,'bad']}
 D.run1++;D.perfect++;D.top1=Math.max(D.top1,D.run1);S.bestRun=Math.max(S.bestRun,D.run1);S.rep+=4;p.bare=1;m.rank=Math.min(RANKS.length-1,r+1);
 say(`Lady Mei Vex draws off one glove. “${['Tolerable.','Acceptable.','Worthy.','You are clan now.','As expected.'][r]}”`,7);
 if(m.rank>r){D.news.push(`Lady Mei Vex now calls you: ${RANKS[m.rank]}.`);if(m.rank===RANKS.length-1){S.perk.vex=1;D.news.push('Her crimson banner is yours.')}}
  /* every other time, she is back later without the crown, so to speak */
 m.won=(m.won||0)+1;if(m.won%2)D.hoodAt=D.t+20;
 if(m.rank===RANKS.length-1&&!S.perk.collar)p.honor=1;
 return[per,Math.round(TRIBUTE[r]*(1+.3*p.gos))*(S.perk.collar?2:1),'heart']}
function vexLeft(p){S.rep-=VEXHIT;p.lost=VEXHIT;blame('Waited too long');react(p,'bad');D.news.push('Lady Mei Vex does not wait.');say('Lady Mei Vex: “I do not wait.”',6);snd('bad')}

/* ---------- what the sisters tell her, and her heel ---------- */
const gossip=d=>{S.mei.g=clamp((S.mei.g||0)+d,-4,4)},gosOf=()=>{const g=S.mei&&S.mei.g||0;return g>=2?1:g<0?-1:0},
 GOSSIP=['“My sisters say you are careless.”','','“My sisters speak well of you.”'];
/* how much of her patience is left: in the queue, and then until her tray runs off the belt */
function heelStep(dt){
 const v=D.vex;if(!v)return;const p=v.p;let f=null;
 if(p.st==='in'&&p.here)f=p.pat/p.max;else if(p.st==='wait'){const t=D.trays.find(o=>o.vex&&!o.fly);if(t)f=clamp(1-t.u,0,1)}
 v.f=f;if(f===null)return;v.tap=(v.tap??1)-dt;if(v.tap<=0){v.tap=.22+1.2*f;v.at=D.t;snd('heel')}}
const patOf=p=>p.st==='in'&&p.here?p.pat/p.max:p.vex&&p.st==='wait'&&D.vex&&D.vex.p===p?D.vex.f:null,heelLit=p=>!!(p.vex&&!D.honor&&(p.st==='in'||p.st==='wait')&&D.vex&&D.vex.p===p&&D.vex.f!=null&&D.t-D.vex.at<.16);
/* ---------- the secret sweet tooth ---------- */
const HOODTIP=40;
/* her shake, or the nearest thing to a treat that is on the counter today */
const treatOf=()=>S.shake?['Starberry & Vanilla',{sh:{f:['berry','vanilla'],th:+(D.r()<.5),got:null}}]:S.oven?['A slice of pie',{pi:{got:0}}]:S.drinks?['Three Blue Novas, with ice',{dr:{k:'nova',ice:true,cup:null,gi:0,x:3,done:0}}]:['Fries, eight pickle mayo',{fr:{s:['pmayo'],n:0,got:[],x:8}}];/* eight, for luck */
function hoodCome(){
 D.hoodAt=0;const[n,wish]=treatOf(),p={id:++D.id,kind:'Babe',hood:1,v:.5,x:DOOR[0]-8,y:DOOR[1],f:0,st:'in',k:1,dir:[1,0],mt:0,back:0,want:-2,cust:{n,l:[],p:0},wish};
 p.pat=p.max=90;D.q.push(p);D.ppl.push(p);say('Someone in a hooded cloak slips in, alone.',4)}
/* ---------- the collar of honour. The shift stands still while she comes round the counter ---------- */
const HONOR=10,LOCK=4.8,WAY=[[58,9],[58,-15],[13,-15]];
function honour(p){p.st='honor';p.food=0;D.honor={p,t:0,from:[p.x,p.y]};D.hand=null;D.braking=false;D.run=false;/* the card does the talking, and the room stays in sight */D.msg='';D.msgT=0;snd('theme')}
/* a point along the way there, u from 0 to 1 */
const along=(pts,u)=>{const d=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));let n=clamp(u,0,1)*d.reduce((a,v)=>a+v,0),i=0;while(i<d.length-1&&n>d[i])n-=d[i++];const k=d[i]?n/d[i]:1;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]};
function crown(){if(S.perk.collar)return;S.perk.collar=1;D.news.push('Lady Mei Vex locked her collar round your neck. Only she holds the key. The clan now pays double, comes first, and expects perfection.')}
function honorStep(dt){
 const q=D.honor,p=q.p,was=q.t;q.t+=dt;if(D.msgT>0)D.msgT-=dt;
 if(q.t>=LOCK&&!S.perk.collar){crown();snd('lock')}
 const way=[q.from,...WAY],back=q.t>7.6,u=back?1-(q.t-7.6)/(HONOR-7.6):(q.t-.8)/(LOCK-1.4),[x,y]=along(way,u),dx=x-p.x,dy=y-p.y,m=Math.hypot(dx,dy);
 if(m>.05){const s=Math.floor(p.f/2.4);p.f+=m/6;p.dir=[dx/m,dy/m];if(Math.floor(p.f/2.4)!==s)snd('heel')}else{p.f=0;if(!back&&u>=1)p.dir=[0,1]}
 p.x=x;p.y=y;
 if(q.t>=HONOR){crown();D.honor=null;p.honor=0;p.st='out';p.food=1;[p.x,p.y]=q.from}}

/* ---------- strict from day one: a failed or walked-out clan order means the bow and the sign ----------
   S.shame counts the perfect clan orders still owed before the sign comes off. Under the collar they also pay double */
const SHAME=3,BOW=4,PUN=2.4,PUNLINE=1.15,PUNPLACE=.65,clanP=p=>p.kind==='Babe'&&!p.hood,owes=p=>!!S.perk.collar&&clanP(p);
/* the wronged sister or Mei steps up, says her piece, hangs the plaque, and only then does the bow start */
function punish(l1,l2,p){S.shame=SHAME;D.bow=0;D.pun={p,t:0,l1,l2,ph:'intro'};D.hand=null;D.braking=false;D.run=false;say(l1,6);snd('heel')}
function punBow(){const q=D&&D.pun;if(!q||q.ph!=='intro')return;q.ph='bow';q.t=0;D.bow=BOW;say(`${who(q.p)} hangs the sign round your neck: “I failed the clan.”`,6);snd('lock')}
function punStep(dt){const q=D.pun;q.t+=dt;if(D.msgT>0)D.msgT-=dt;else D.msg='';if(q.t>=PUNLINE&&!q.spoke){q.spoke=1;say(q.l2,5);snd('heel')}if(q.t>=PUN)punBow()}
function skipPun(){const q=D&&D.pun;if(q&&q.ph==='intro'&&q.t>.45)punBow()}
const plaqueK=()=>D&&D.pun&&D.pun.ph==='intro'?clamp((D.pun.t-(PUN-PUNPLACE))/PUNPLACE,0,1):1;
function redeem(p){if(!S.shame)return;S.shame=p.vex?0:S.shame-1;if(!S.shame){D.news.push('The clan is satisfied. The sign comes off.');say('The clan is satisfied. The sign comes off.',5)}}
/* finishing somebody else's order while a sister who ordered first is still waiting */
const before=(o,t)=>o!==t&&!o.fly&&!o.snub&&o.t0<t.t0&&clanP(o.c)&&!clanP(t.c),mustWait=t=>D.trays.some(o=>before(o,t));
function obey(t){if(!ready(t))return;for(const o of D.trays)if(before(o,t)){o.snub=1;o.snubBy=who(t.c);punish(`${who(o.c)}: “Others before us? No payment.”`,`${who(o.c)}: “You failed the clan. Bow.”`,o.c)}}

/* ---------- sound ---------- */
let ac,mute=true;
function snd(n,v0=0){if(mute||n==='party'&&typeof sm==='number'&&sm===1)return;try{ac=ac||new AudioContext();const t=ac.currentTime,b=(f,d,w,u,v=.06,to=f)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t+u);o.frequency.linearRampToValueAtTime(to,t+u+d);a.gain.setValueAtTime(v,t+u);a.gain.exponentialRampToValueAtTime(.0005,t+u+d);o.connect(a).connect(ac.destination);o.start(t+u);o.stop(t+u+d)};
 ({knock(){b(170,.09,'sine',0,.22,70);b(900,.03,'triangle',0,.04)},load(){for(let i=0;i<44;i++)b(Math.random()<.5?1100:2200,.03,'square',.9+i*.05,.012)},party(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>b(f,i>5?.4:.1,'square',i*.11,.03))},coin(){b(880,.08,'square',0,.03);b(1320,.16,'square',.07,.03)},plop(){b(420,.09,'sine',0,.14,170)},peel(){b(200,.12,'sawtooth',0,.03,520)},take(){b(640,.04,'triangle',0,.07)},ok(){b(523,.1,'triangle',0);b(784,.16,'triangle',.1)},bad(){b(220,.22,'square',0,.03,130)},fizz(){for(let i=0;i<9;i++)b(3200+Math.random()*2600,.04,'triangle',i*.07,.01);b(260,2,'sine',0,.035,620)},clink(){b(2350,.09,'triangle',0,.05);b(3120,.07,'sine',.03,.03)},plates(){for(let i=0;i<3;i++)b(1900+i*260,.09,'triangle',i*.07,.05)},slosh(){for(let i=0;i<7;i++)b(300+Math.random()*260,.13,'sine',i*.09,.05,180+Math.random()*120)},full(){b(990,.12,'sine',0,.05);b(1320,.16,'sine',.08,.04)},ice(){for(let i=0;i<5;i++)b(1500+Math.random()*900,.025,'square',i*.022,.012);[2350,2800,2500,3150].forEach((f,i)=>{b(f,.08,'triangle',.18+i*.09,.075);b(f*1.34,.05,'sine',.19+i*.09,.025)});b(950,.14,'sine',.2,.035,320)},hum(){b(70,4.2,'sine',0,.07,210);b(105,4.2,'triangle',0,.025,318)},spark(){const q=[523,587,698,784,932,1047,1175,1397,1568,1865],k=Math.min(9,Math.floor(v0*7+Math.random()*3));b(q[k],.34,'sine',0,.035,q[k]*1.01);b(q[k]*2.01,.22,'sine',.05,.016)},done(){b(784,.5,'sine',0,.06);b(1175,.6,'sine',.07,.05);b(1568,.9,'sine',.15,.045);b(3136,.5,'sine',.2,.012)},door(){b(150,.12,'triangle',0,.12,90);b(1250,.05,'square',.02,.012)},oven(){b(1319,.5,'sine',0,.07);b(1760,.8,'sine',.16,.06)},ding(){b(1760,.18,'triangle',0,.05)},warn(){b(880,.09,'square',0,.025);b(880,.09,'square',.14,.025)},lock(){b(1700,.03,'square',0,.05);b(520,.09,'triangle',.02,.09,260);b(2600,.04,'square',.14,.04);b(1100,.5,'sine',.16,.05)},heel(){b(2300,.025,'square',0,.02);b(760,.04,'triangle',0,.05,380)},theme(){[[57,0],[64,.9],[65,1.8],[64,2.7],[60,3.6],[62,4.5],[58,5.4],[57,6.3]].forEach(([m,u])=>{const f=440*2**((m-69)/12);b(f,1.3,'triangle',u,.07);b(f*2.005,.7,'sine',u+.02,.02)});b(55,8,'sine',0,.06)},sizzle(){for(let i=0;i<5;i++)b(2600+Math.random()*1800,.05,'sawtooth',i*.05,.012)},bell(){b(1480,.4,'triangle',0,.05)}})[n]()}catch{}}
