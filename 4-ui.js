/* ---------- interface ---------- */
let look='retro',sel=0,tab='menu',icon2={};
const ic=n=>(look==='modern'&&icon2[n]||ico[n]).url,im=(n0,s=24,n=P_(n0))=>`<img src="${ic(n)}" width="${s}" height="${FOOD[n]?Math.round(s*.447):s}" alt="">`;
const step2=(a,k,v,l,no,full)=>`<div class="step"><button data-${a}="${k},-1" aria-label="Less ${l}"${no?' disabled':''}>−</button><output>${v}</output><button data-${a}="${k},1" aria-label="More ${l}"${full?' disabled':''}>+</button></div>`;
/* sauce is counted in spare bottles; the open one is described underneath */
const bottles=i=>Math.max(0,Math.ceil(S.stock[i]/SQ)-1)+(basket[i]||0),sauceLine=i=>{const n=bottles(i),open=S.stock[i]?(S.stock[i]-1)%SQ+1:0;return open?`Open bottle: ${open} of ${SQ} squeezes left${n?`, ${n} spare`:''}.`:n?'No bottle open.':'None left.'};
function head(){const d=S.day-(phase==='night'||seasonOver()?1:0),h=phase==='day'?11+Math.min(D.t,DUR)/DUR*9:0,T=(i,t)=>{if($(i).dataset.v!==t){$(i).dataset.v=t;$(i).innerHTML=t}};
 T('hday',(d>lastDay()?`Day ${d}`:`Day ${dayNo(d)}/${dayNo(lastDay())}`)+(h?`, ${Math.floor(h)}:${String(Math.floor(h%1*6)*10).padStart(2,'0')}`:''));T('hcash',im('price',22)+cr(S.cash-cost()));T('hrep',im('heart',22)+Math.round(S.rep)+'%');$('anew').disabled=!S.begun}
function ui(){
 $('app').className=phase==='day'?'play':'';document.body.dataset.st=S.st;$('pause').disabled=phase!=='day';$('pause').className=paused?'on':'';$('pace').hidden=phase!=='day';$('brake').hidden=phase!=='day'||!S.gear.brake;
 for(const b of $('pace').children)b.setAttribute('aria-pressed',+b.dataset.s===S.pace);laySig='';
 if(phase==='plan')plan();else if(phase==='night')night();else $('say').textContent=D.msg;if(phase!=='day')$('say').textContent='';head();
}
/* the order screen: faces and extras of whoever orders next. No layers, so nobody mistakes it for a ticket */
let nextK='';/* an off-menu request, with a bar that runs out */
/* On the House: the replicator boots like a C64, types its way into the party and shows the menu */
let otrK='';function partyUI(){
 const e=$('otr'),q=phase==='day'&&D.party;$('stage').classList.toggle('party',!!q);if(!q||q.st==='show'){if(!e.hidden)e.hidden=true;otrK='';return}if(e.hidden)e.hidden=false;
 if(q.st==='boot'){const L='LOAD"PARTY",8,1',n=Math.floor(clamp((q.t-.6)/1.1,0,1)*L.length),k='b'+n+(q.t>2)+(q.t>2.4);if(k===otrK)return;otrK=k;
  e.classList.toggle('load',q.t>2.4);$('otrm').innerHTML='';$('otrt').innerHTML=`**** Zero-G Basic V2 ****\n\nReady.\n${L.slice(0,n)}${q.t>2?'\n\nSearching for party\nLoading':''}<i></i>`;return}
 const n=D.ppl.length,k='m'+n+Math.floor(S.cash);if(k===otrK)return;otrK=k;e.classList.remove('load');
 $('otrt').innerHTML=`Ready.\nOn the house! ${n} guest${n===1?'':'s'}.<i></i>`;
 $('otrm').innerHTML=Object.entries(TREATS).map(([id,o],i)=>`<button data-t="${id}"${S.cash<o.c*n?' disabled':''}><span>${i+1} ${o.n}</span><span>${o.c*n} cr</span></button>`).join('')+'<button data-t=""><span>0 Not now</span></button>'}
$('otr').onclick=e=>{const b=e.target.closest('[data-t]');if(b)treat(b.dataset.t||null);else if(phase==='day'&&D.party&&D.party.st==='boot')D.party.t=BOOT};
/* her close-up, while she makes her entrance */
let vexK='';function vexUI(){const e=$('vexcard'),q=D&&D.honor,v=vexScene()&&(q||D.vex.t>DOCK+.6);if(e.hidden===!!v)e.hidden=!v;if(!v){vexK='';return}const r=S.mei.rank,late=q?q.t>=LOCK:D.vex.t>DOCK+2.2,k=[look,r,late,!!q,!!S.perk.collar].join();if(k===vexK)return;vexK=k;
 $('vexpic').src=look==='modern'&&three?three.portrait():vexS(false,0,0,0).toDataURL();$('vexline').textContent=q?late?'Click. “Mine to unlock. You are clan.”':'“Hold still.”':late?D.vex.p.gos?GOSSIP[D.vex.p.gos+1]:['“You may try.”','“Again. With care.”','“Show me.”','“Do not spoil it.”','“Clan friend. I am hungry.”'][r]:'…';$('vexrank').textContent=q?S.perk.collar?'Collared':'Hold still':`You are: ${RANKS[r]}`}
$('vexcard').onclick=()=>skipVex();
let askK='';function asking(){const e=$('ask'),a=phase==='day'&&!D.party&&D.ask;if(e.hidden===!!a)e.hidden=!a;if(!a){askK='';return}const k=a.p.id+look;if(k!==askK){askK=k;$('askt').textContent=`${who(a.p)}: “Nothing here for me. Could you do ${a.b.l.map(i=>NAME(i).toLowerCase()).join(', ').replace(/, ([^,]*)$/,' and $1')} for ${a.b.p} cr?”`;$('askl').innerHTML=a.b.l.map(i=>im(i,48)).join('')}$('askbar').style.transform=`scaleX(${Math.max(0,a.t/8)})`}
/* after eight: how many are left, and the way out */
let shutK='';function shutUI(){const e=$('shut'),n=phase==='day'&&D.shut&&!D.party&&!vexScene()?toGo():0;if(e.hidden===!!n){e.hidden=!n;$('stage').classList.toggle('shut',!!n)}if(!n){shutK='';return}const g=D.q.filter(goable).length,k=n+','+g;if(k===shutK)return;shutK=k;$('shutt').innerHTML=`<span>Door closed. </span>${n} to go`;$('home').hidden=!g;$('homet').textContent=g>1?`Send ${g} home`:'Send 1 home'}
$('home').onclick=()=>{if(!paused)sendHome();$('home').blur()};
/* how the last order went. It sits over the diner between the message and the buttons; on a small phone the message makes room */
let resK=null;function resUI(){const e=$('res'),c=phase==='day'&&!D.party&&!vexScene()&&!(D.pun&&D.pun.ph==='intro')&&D.cards[0]||null,sg=$('stage');
 if(c!==resK){resK=c;e.hidden=!c;sg.classList.remove('quiet')}if(!c)return;
 const ok=c.acc===1,no=!c.pay&&!c.tip,draw=(n,pic,small)=>{const l=ok?[c.plus.slice(0,3).join(' · ')||'Every layer right']:c.faults.slice(0,n).map(faultText),more=ok?0:c.faults.length-l.length,k=[c.n0??=++cardN,n,pic,small,look].join();if(e.dataset.k===k)return;e.dataset.k=k;e.className=ok?'ok':no?'no':'so';
  e.innerHTML=`${pic?im(c.kind,44):''}<div><b>${ok?`Perfect: ${c.pay} cr${c.tip?` + ${c.tip} tip`:''}`:no?'No payment':c.mood==='good'?`Paid ${c.pay} cr, no tip`:`Half pay: ${c.pay} cr`}</b>${l.map((x,i)=>`<p>${esc(x)}${!small&&i===l.length-1&&more>0?` <i>+${more} more</i>`:''}</p>`).join('')}</div>`};
 const R=q=>$(q).getBoundingClientRect(),o=R('stage').top,say=$('say').textContent?R('say').bottom-o:0,end=Math.min(R('bar').top,$('shut').hidden?1e9:R('shut').top,$('ask').hidden||innerWidth>860?1e9:R('ask').top)-o-4,u=$('upnext');
 /* a request is open: beside it where there is room */e.style.left=innerWidth>860&&!$('ask').hidden?R('ask').right-R('stage').left+10+'px':'';
 /* the order screen keeps its corner */e.style.maxWidth=innerWidth<=860&&!u.hidden?`calc(100% - ${u.offsetWidth+22}px)`:'';
 /* short of room: one fault instead of two, then without the face, then in smaller type */let h;for(const[n,pic,small]of[[2,1],[1,1],[1,0],[1,0,1]]){draw(n,pic,small);e.classList.toggle('small',!!small);h=e.offsetHeight;if(h+4<=end)break}
 const top=say?say+5:8,fits=top+h<=end;sg.classList.toggle('quiet',!fits);e.style.top=Math.max(4,fits?top:Math.floor(end-h))+'px'}
let cardN=0;
function nextUp(){const e=$('upnext'),on=phase==='day'&&S.gear.screen;if(e.hidden===!!on)e.hidden=!on;if(!on)return;
 const l=D.q.slice(0,2).map(p=>[p.kind,...(p.wish.fr?['fries']:[]),...(p.wish.dr?[p.wish.dr.k]:[]),...(p.wish.pi?['slice']:[]),...(p.wish.sh?[p.wish.sh.f[0]]:[])]),p=D.q[0],t=p&&!p.hood&&(p.cust||p.want>=0)?ticketOf(p):null,big=t&&t.of.big,out=t&&lacks(p),k=look+S.st+JSON.stringify([l,t&&t.ord,t&&t.dn,out]);if(k===nextK)return;nextK=k;
 /* no plate, no buns and a frame of its own: it must never look like a burger you can build on */
 const pat=t&&t.dn?'patty'+t.dn:'patty',lay=!t?'':big?`<div class="nl"><p>${im('patty',44)}<span>The Big Mess</span></p></div>`:`<div class="nl">${[...t.ord].reverse().map(i=>`<p${i===out?' class="out"':''}>${im(i==='patty'?pat:i,44)}<span>${i==='patty'&&t.dn?['','Rare patty','Medium patty','Well done'][t.dn]:NAME(i)}</span></p>`).join('')}</div>`;
 /* on a phone the pictures have no names, so the heading says what matters most */const tip=out?`<em>Out of ${nameOf(out)}</em>`:t&&t.dn&&t.ord.includes('patty')?`<em class="dn">${DN[t.dn]} patty</em>`:'';
 e.innerHTML=`<b>Next<u>, not on belt</u>${tip}</b><div>${lay}<div class="nq">${[0,1].map(i=>`<p>${l[i]?im(l[i][0],22)+(l[i].length>1?l[i].slice(1).map(x=>`<span class="${DRINK[x]?'dk':''}">${im(x,DRINK[x]?60:44)}</span>`).join(''):'<i>no extras</i>'):'<i>nobody yet</i>'}</p>`).join('')}</div></div>`;e.classList.toggle('tip',!!tip)}
/* new game: pick a venue and start. How much of the kitchen you run, and easy going, wait under Advanced */
let adv=false;
function setup(){
 const on=STA.filter(k=>S[k]),basic=on.length===STA.length&&!S.easy,few=a=>a.join(', ').replace(/, ([^,]*)$/,' and $1'),mine=on.length?few(on.map(k=>({grill:'grill',fries:'fries',drinks:'drinks',plates:'dish washer',oven:'oven',shake:'milkshake mixer'})[k])):'just you and the belt';
 $('tabs').innerHTML='';$('body').innerHTML=`<h2>New game</h2><div><b>Where do you want to work?</b><div class="stns">${STN.map((q,i)=>`<button data-st="${i}" aria-pressed="${S.st===i}">${q.n}</button>`).join('')}</div></div>
 <div class="card"><b>${here().t}</b><p>${here().q}</p>${here().new?`<div class="new">${im(here().new[0],48)}<p><b>${here().new[0]}</b>${WHO[here().new[0]].tag}</p>${im(here().new[1],48)}<p><b>${NAME(here().new[1])}</b>${ING[here().new[1]].t}</p></div>`:''}</div>
 ${ways()}
 <p>${basic?'You start with grill, fries and drinks. Three more wait on the shelf.':`Your setup: ${mine}${S.easy?', easy going':''}.`}</p>
 ${basic?'':'<button id="basic">Back to basic</button>'}<button id="adv" aria-expanded="${adv}" aria-controls="advp">Advanced ${adv?'▴':'▾'}</button>
 <div id="advp" ${adv?'':'hidden'}><p><b>How much of the kitchen do you want to run yourself?</b> You can’t change this halfway. The counter holds three stations a day.</p>
 ${[['grill','Grill the patties yourself','patty0','Cook both sides and take them off in time. From day 3, customers ask for rare, medium or well done. When off, patties arrive cooked.'],['fries','Fries station','fries','Deep-fry, scoop into cartons and add mayo, ketchup or pickle mayo. When off, nobody orders fries.'],['drinks','Drinks station','cola','Pour lemonade, cola, orange or Blue Nova, and add ice if they want it. When off, nobody orders drinks.'],['plates','Wash the dishes','dish','You start with five plates, and they come back dirty. No clean plate, no new order. When off, plates clean themselves.'],['oven','Dessert oven','slice','Pies take a while to bake, so start one before anybody asks. Each pie is three slices. When off, nobody orders pie.'],['shake','Milkshake mixer','vanilla','Two scoops into the mixer, then stop it: early for thick, later for smooth. When off, nobody orders shakes.']].map(([k,n,i,t])=>`<button class="opt" data-o="${k}" aria-pressed="${S[k]}">${im(i,64)}<span><b>${n}</b><small>${t}</small></span><em>${S[k]?'On':'Off'}</em></button>`).join('')}
 <button class="opt" data-easy="1" aria-pressed="${!!S.easy}">${im('heart',64)}<span><b>Easy going</b><small>Customers change less often and wait longer. Rent is lower, the replicator cheaper and wealthy guests forgiving. Best scores are kept separately.</small></span><em>${S.easy?'On':'Off'}</em></button>
 <div class="card"><p>${['All off: just you and the belt. The gentlest way to start.','One on: a good middle ground. The belt runs a little slower.','Two on: plenty to juggle. The belt runs slower to make up for it.','Three on: a busy kitchen. The belt runs slower to make up for it.','Four on: each morning you pick three of them for the counter.','Five on: each morning you pick three of them for the counter.','All on: each morning you pick three of the six for the counter.'][S.grill+S.fries+S.drinks+S.plates+S.oven+S.shake]}</p></div></div>`;
 $('foot').innerHTML='<button class="go" id="begin">Start</button>';head()}
/* what this order of layers does; you learn each one by selling it */
const taste=b=>{const c=combos(b.l),all=COMBO.filter(local),n=all.filter(q=>S.found[q.id]);return`<div class="card"><b>Layer order</b>${c.length?c.map(q=>S.found[q.id]?`<p>${q.n}: ${q.t}. ${q.v>0?'Loved.':'Disliked.'}</p>`:'<p>Something happens between these layers. Sell one to find out what.</p>').join(''):'<p>Nothing special about this order yet.</p>'}<small>${n.length} of ${all.length} discovered${n.length?': '+n.map(q=>q.n.toLowerCase()).join(', '):''}</small></div>`};
/* who the menu feeds: each species' best deal for a typical customer, and what they like on sale today */
const likes=k=>Object.entries(WHO[k].w).filter(([i,v])=>v>0&&open4(S.day).includes(i)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([i])=>NAME(i).toLowerCase()),
 bestFor=k=>{let m=null,v=-1e9;for(const b of S.menu)if(b.l.length){const x=worth(k,b,1)-b.p;if(x>v){v=x;m=b}}return[m,v]},
 plural=(k,n)=>k+(n>1&&!k.endsWith('s')?'s':''),
 feed=()=>`<div class="card feed"><b>Who you feed</b><div class="who">${port().map(k=>{const[b,v]=bestFor(k);return`<span>${im(k,40)}${k}${v>=0?`<small>${esc(b.n)}</small>`:`<small class="tired">${b&&v>-3?`${esc(b.n)} costs too much`:'Nothing yet'}</small><small>Likes ${likes(k).join(', ')}</small>`}</span>`}).join('')}</div></div>`;
/* the freighter, announced in the morning: when, who, and whether the menu is ready for them */
const evCard=()=>{const e=eventOf();if(!e)return'';const h=11+e.at/DUR*9,[b,v]=bestFor(CREWKIND);return`<div class="card reg">${im(CREWKIND,40)}<div><b>Ore freighter docks about ${Math.floor(h)}:${Math.floor(h%1*6)}0</b><p>${['','One','Two','Three','Four'][e.n]} ${plural(CREWKIND,e.n)} for lunch, all at once. They like ${likes(CREWKIND).join(', ')}.</p><small>${b&&v>=0?`Your ${esc(b.n)} suits them best. ${S.grill&&b.l.includes('patty')?'Have patties on the grill.':'Stock up for it.'}`:'Nothing on your menu suits them yet.'} All perfect earns ${CREWTIP} cr extra.</small></div></div>`};
/* the morning pick: who is coming, and three sockets to plug stations into. The rest wait on the shelf below */
const LO=[['grill','Grill','patty0'],['fries','Fries','fries'],['drinks','Drinks','cola'],['plates','Dishes','dish'],['oven','Oven','slice'],['shake','Shakes','vanilla']];
function loadout(c,f){const pool=LO.filter(([k])=>S.has[k]),[top,w]=Object.entries(c.w).sort((a,b)=>b[1]-a[1])[0],m=demand(f.buy),s=sockets(),shelf=pool.filter(([k])=>!S[k]);
 const tile=([k,n,i],at)=>`<button class="dev" data-lo="${k}"${at===undefined?'':` data-sock="${at}"`} aria-pressed="${S[k]}">${im(i,40)}${n}<small>${k==='grill'?S[k]?'full pay':`meat −${READY*100}%`:k==='plates'?S[k]?'no bill':'1 cr each':`${m[k]} want${S[k]?'':', lost'}`}</small></button>`;
 return`<div class="card">${w>3?`<p>Forecast: mostly <b>${plural(top,2)}</b>. ${WHO[top].tag}</p>`:''}<b>On the counter today: ${picked()} of ${SLOTS}</b><div class="socks">${s.map((k,i)=>k?tile(pool.find(p=>p[0]===k),i):`<div class="dev free" data-sock="${i}">Free<small>${shelf.length?'drag one here':'nothing to add'}</small></div>`).join('')}</div>${shelf.length?`<div class="shelf">${shelf.map(p=>tile(p)).join('')}</div>${s.includes(null)?'<p class="tnote">A socket is free. You can open like this, or plug in one more.</p>':''}`:''}</div>`}
/* what would win a bored species back */
const low=i=>NAME(i).toLowerCase(),swapHint=(k,l)=>{const q=winBack(k,l);return q?`<p class="tnote">${plural(k,2)} would come back if you ${q.out&&q.in?`swap the ${low(q.out)} for ${low(q.in)}`:q.in?`add ${low(q.in)}`:`leave out the ${low(q.out)}`}.</p>`:''};
const faceOf=a=>a>=.62?'heart':a>=.42?'good':a>=.25?'meh':'bad';
function plan(keep){
 if(!S.begun)return setup();
 if(seasonOver())return S.daily?dailyEnd():S.car?careerEnd():finale();
 const y=keep?$('body').scrollTop:0,c=crowdOf(S.day),f=forecast(),q=need(),short=Object.keys(q).filter(k=>have(k)<q[k]),tr=trend(),rg=regOf(S.day),fit1=rg&&S.menu.find(m=>rg.ok(m.l,m.p)),news=S.day===1&&here().new?`Local speciality: ${NAME(here().new[1]).toLowerCase()}.`:S.day===5?'Bacon and glow jelly are now on sale.':S.turn&&S.turn.d===S.day?`New in port: ${S.turn.inn.map(k=>plural(k,2)).join(' and ')}.`:'';sel=clamp(sel,0,S.menu.length-1);
 $('tabs').innerHTML=[['menu','Menu'],['stock','Stock'],['gear','Kitchen']].map(([k,n])=>`<button data-t="${k}" aria-selected="${tab===k}" role="tab">${n}</button>`).join('');
 const b=S.menu[sel],av=open4(S.day);let h='';
 if(tab==='menu'){
  h=`${S.car?`<div class="card"><b>Career, stop ${S.car.stop+1} of 3: ${STN[S.car.stop].n}</b><p>Goal by day ten: ${cr(goalOf())}. You are at ${cr(seasonValue())}, gear included.</p></div>`:''}<div class="card"><b>${c.n}</b><p>About ${f.n} visitors today. ${f.buy} would buy from this menu${(x=>x.length?', '+x.join(', ').replace(/, ([^,]*)$/,' and $1'):'')([S.fries&&f.fr+' with fries',S.drinks&&f.dr+' with a drink',S.oven&&f.pi+' with pie',S.shake&&f.sh+' with a shake'].filter(Boolean))}.</p>${tr?`<p>In fashion until day ${dayNo(tr.till)}: <b>${NAME(tr.hot).toLowerCase()}</b>. Out: ${NAME(tr.cold).toLowerCase()}.</p>`:''}${news?`<p><b>${news}</b></p>`:''}</div>${loadout(c,f)}${rg?`<div class="card reg">${im(rg.k,40)}<div><b>${rg.n} visits today</b><p>${rg.w}</p><small>${fit1?`${esc(fit1.n)} will do. ${S.reg[rg.id]?'One more perfect one earns a favour.':'Make it perfectly.'}`:'Nothing on your menu fits yet.'}</small></div></div>`:''}${evCard()}
  ${feed()}<div class="menu">${S.menu.map((m,i)=>`<button data-m="${i}" aria-pressed="${i===sel&&!bigView}">${esc(m.n)}<small>${m.p} cr, about ${Math.round(f.f[i])} sold</small>${(x=>x.length?`<small class="tired">${x.join(', ').replace(/, ([^,]*)$/,' and $1')} are bored of it</small>`:'')(port().filter(k=>bored(k,m.l)>.06).map(k=>k+(k.endsWith('s')?'':'s')))}</button>`).join('')}${S.menu.length<4?'<button id="new">New burger<small>Invent something</small></button>':''}</div>
  <div class="sum big"><button id="bigsee" aria-pressed="${!!bigView}"><b>★ The Big Mess</b><small>${S.big.on?`Signature, about ${Math.round(f.big)} sold`:'Off the menu'}</small></button>${S.big.on?step2('bp',0,S.big.p+' cr','Big Mess price'):''}<button id="bigon">${S.big.on?'Take off':'Put back'}</button></div>
  ${bigView?`<div class="card"><p>Three floors, two middle buns: cheese and lettuce below, onion and pickle above that, tomato and Red Shift on top. The recipe is locked. Ingredients cost ${made(bigB())} cr.${bare('grill')?` Ready-made patties: pays ${READY*100}% less.`:''} Some customers ask for it whatever they like. Build it perfectly for ${BIGCR} cr on top of the tip, more on a streak, and fast for ${FASTCR*BIGFAST} cr more.</p></div>`:''}
  ${bigView?'':`<label><small><b>Name</b></small><input id="nm" maxlength="22" value="${esc(b.n)}"></label>
  <div class="lay" id="lay"><p>${im('top',48)}<span>Top bun</span>${b.l.length>1?'<small>Drag to reorder</small>':''}</p>${b.l.map((x,i)=>`<div class="ly" data-i="${i}">${im(x,48)}<span>${NAME(x)}</span><button class="rm" data-x="${i}" aria-label="Remove ${NAME(x)}">×</button><button class="grip" data-k="${i}" aria-label="Move ${NAME(x)}. Use the up and down arrow keys."><i></i></button></div>`).reverse().join('')}<p>${im('bun',48)}<span>Bun</span></p></div>
  <div><b>Add on top</b><div class="pal">${av.map(i=>`<button data-a="${i}" ${b.l.length>=6?'disabled':''}>${im(i,48)}<span>${NAME(i)}</span></button>`).join('')}</div></div>
  ${taste(b)}<div class="card"><div class="who">${port().map(k=>`<span>${im(k,40)}${k}${im(b.l.length?faceOf(appeal(k,b.l)):'bad',24)}${b.l.length?(w=>`<small${w<b.p?' class="tired"':''}>pays ${w} cr</small>`)(Math.round(worth(k,b,1))):''}${bored(k,b.l)>.06?`<small class="tired">${bored(k,b.l)>.18?'very bored':'getting bored'}</small>`:''}</span>`).join('')}</div>${port().some(k=>bored(k,b.l)>.06)?`<p class="tnote">Eaten too often lately. Change an ingredient, or wait a few days. A new order of the same layers fools nobody.</p>${port().filter(k=>bored(k,b.l)>.06).map(k=>swapHint(k,b.l)).join('')}`:''}</div>
  <div class="sum"><span>Price<small>Ingredients cost ${made(b)} cr${bare('grill')&&b.l.includes('patty')?`. Ready-made patty: pays ${READY*100}% less`:''}</small></span>${step2('p',sel,b.p+' cr','price')}</div>
  `}
  ${S.fries?`<div class="sum"><span>Fries with sauce<small>Potatoes cost 2 cr, plus a squeeze of sauce</small></span>${step2('fp',0,S.fp+' cr','fries price')}</div>`:''}
  ${S.drinks?`<div class="sum"><span>Drinks<small>A cup costs 1 cr, for every drink</small></span>${step2('dp',0,S.dp+' cr','drinks price')}</div>`:''}
  ${S.shake?`<div class="sum"><span>Milkshakes<small>Two scoops and a cup cost 3 cr</small></span>${step2('mp',0,S.mp+' cr','shake price')}</div>`:''}
  ${S.oven?`<div class="sum"><span>${NAME('slice')}<small>A slice costs 1 cr to make</small></span>${step2('pp',0,S.pp+' cr','pie price')}</div>`:''}
  ${S.menu.length>1&&!bigView?'<button id="del">Take this one off the menu</button>':''}`;
 }else if(tab==='stock'){
  h=`<div class="card"><p>${short.length?'You’d probably run out of '+short.slice(0,3).map(k=>NAME(k).toLowerCase()).join(', ')+'.':'Enough for everyone you expect.'} If something runs out, the replicator makes four more${S.fries?', or a bottle of sauce,':''} at double price.${S.gear.fridge||S.st===1?'':' Without a fridge, 40% of leftovers spoil.'}</p></div><button id="preset">Stock for about ${toStock(f.buy)} burgers</button>
  <div>${['bun',...av,...(S.fries?['potato',...SAUCES]:[]),...(S.drinks||S.shake?['cup']:[]),...(S.shake?['icecream']:[]),...(S.oven?['pie']:[])].map(i=>`<div class="row">${im(i,48)}<div><b>${NAME(i)}</b><small>${price(i)} cr${SAUCE[i]?' a bottle':''}. ${SAUCE[i]?'For fries. Keeps.':i==='bun'?'Top and bottom.':i==='potato'?'Two scoops fill a carton.':i==='cup'?'For drinks and shakes. Physics permitting.':i==='icecream'?'One scoop each, any flavour.':i==='pie'?'Three slices each. Frozen since the last owner.':ING[i].t}</small><small>${q[i]?'Need about '+(SAUCE[i]?Math.round(q[i]*SQ)+' squeezes today':q[i]):'Not needed today'}</small>${SAUCE[i]?`<small>${sauceLine(i)}</small>`:''}</div>${step2('b',i,SAUCE[i]?bottles(i):have(i),NAME(i),!basket[i],S.cash-cost()<price(i))}</div>`).join('')}</div>`;
 }else h=`<div>${Object.keys(GEAR).filter(k=>(!GEAR[k].g||S.has.grill)&&(!GEAR[k].f||S.has.fries)&&(!GEAR[k].d||S.has.drinks)&&(!GEAR[k].p||S.has.plates)&&(!GEAR[k].s||S.has.fries||S.has.drinks||S.has.oven||S.has.shake)&&(!GEAR[k].warm||S.st!==1)).map(k=>`<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${GEAR[k].n}</b><small>${GEAR[k].t}</small></div>${S.gear[k]?'<b>Installed</b>':`<button data-g="${k}" ${S.cash-cost()<GEAR[k].c?'disabled':''}>${GEAR[k].c} cr</button>`}</div>`).join('')}</div>
  ${S.has.grill?`<div class="ways"><b>Grill plates</b><small>One kind at a time, ${CALC} cr to fit.${S.cal?'':' You have the plain ones that came with the place.'}</small>${Object.entries(CALS).map(([k,q])=>`<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${q.n}</b><small>${q.t}</small></div>${S.cal===k?'<b>Fitted</b>':`<button data-cal="${k}" ${S.cash-cost()<CALC?'disabled':''}>${CALC} cr</button>`}</div>`).join('')}</div>`:''}
  ${S.daily?'':`<div class="ways"><b>Doing the place up</b><small>For looks only. It counts in full towards your season, and stays when you start again.</small>${RENO.slice(0,(S.reno||0)+1).map((q,i)=>`<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${q.n}</b><small>${q.t}</small></div>${i<(S.reno||0)?'<b>Done</b>':`<button id="reno" ${S.cash-cost()<q.c?'disabled':''}>${q.c} cr</button>`}</div>`).join('')}</div>`}
  <div><b>Belt speed</b><p style="margin:2px 0 8px">How long each tray gives you. You can switch during the day too.</p><div class="lay">${PACE.map((p,i)=>`<button style="grid-template-columns:1fr auto" data-s="${i}" aria-pressed="${S.pace===i}"><span>${p.n}</span><small>${Math.round(p.s*ease()*(i===2?1:1.35))} s per tray, ${['smaller tips','normal tips',`bigger tips, sales pay ${Math.round(BRISK*100-100)}% more`][i]}</small></button>`).join('')}</div></div>
  <div class="card"><p>Docking rent tonight: ${Math.round(rent(S.day))} cr.</p></div>${Object.keys(S.perk).length?`<div class="card"><b>Favours</b>${REG.filter(q=>S.perk[q.id]).map(q=>`<p>${q.n}: ${q.r}</p>`).join('')}</div>`:''}${wall().length?`<div class="card"><b>Finished seasons</b>${wall().slice(-5).reverse().map(q=>`<p>${pennant(q)}${STN[q.st].n}${q.e?', easy going':''}: ${cr(q.v)}. ${TITLE[q.r][0]}.</p>`).join('')}</div>`:''}${slot==='own'?ways():''}<button id="fresh">${S.daily?'Start this challenge again':S.car?'Start this season again':'Start a new game'}</button>`;
 if(tab==='gear'&&S.mei)h=`<div class="card"><b>Lady Mei Vex</b><p>You are: <b>${RANKS[S.mei.rank]}</b>. She may dock from day ${dayNo(S.mei.day)}.</p><p>${['Her sisters are telling her you are careless: she will be short with you, and pay less.','Her sisters have nothing to tell her yet.','Her sisters speak well of you: she will wait longer and pay more.'][gosOf()+1]}</p>${S.shame?`<p><b>The sign stays on:</b> ${S.shame} more perfect clan order${S.shame>1?'s':''}, or one perfect rite.</p>`:''}${S.perk.collar?`<p>You wear her collar. Only she holds the key. The clan pays double and expects perfection.</p>`:''}${S.perk.vex?`<p>Her banner hangs in your diner.${S.perk.collar?'':' The clan pays half for a flawed order.'}</p>`:`<small>Her rite, exactly, from the bottom: ${RITE.map(i=>NAME(i).toLowerCase()).join(', ')}${(q=>(q.rare?', patty rare':'')+(q.fries?', fries with pickle mayo':'')+(q.drink?', Blue Nova with ice':''))(riteOf(S.mei.rank))}.</small>`}</div>`+h;
 if(tab==='gear'&&slot!=='own')h=ways()+h;
 $('body').innerHTML=h;$('body').scrollTop=y;
 const can=have('bun')>0&&S.menu.some(b=>b.l.length&&b.l.every(i=>have(i)>=b.l.filter(x=>x===i).length));
 $('foot').innerHTML=`<button class="go" id="open" ${S.day===1&&!can?'data-k="1"':can?'':'disabled'}>${can?(cost()?`Pay ${cr(cost())} and open`:'Open the grill'):S.day===1?'Stock up first':'Buy ingredients first'}</button>`;head();
}
const TIP={'Too expensive':'Trim a price, or leave out an ingredient nobody here likes.','Queue too long':'More people came than you could serve. Simpler burgers are quicker, or raise prices.','Waited too long':'Heat lamps keep the queue calmer.','Sold out':'Add a few to what “Stock for about” suggests. It goes by what you served yesterday.','Nothing they like':'“Who you feed” in the Menu tab shows who your menu leaves out, and what they like. Or say yes when they ask for something of their own.','Wrong order':'Tap a burger to peel off a mistake, or a carton to empty it. Try the Slow belt if it feels rushed.','Fell off the belt':'Set the belt to Slow. There’s no shame in it.'};
function bars(l,u=''){const m=Math.max(1,...l.map(x=>Math.abs(x[1])));return l.map(([k,v])=>`<div class="gr"><span>${k}</span><i style="width:${Math.abs(v)/m*100}%;${v<0?'background:#8a7aa8':''}"></i><b>${u?cr(v):v}</b></div>`).join('')}
function night(){
 const net=S.hist.at(-1),why=Object.entries(D.why).sort((a,b)=>b[1]-a[1]);$('tabs').innerHTML='';
 $('body').innerHTML=`<h2>${D.over?'Station licence revoked':'Lights out'}</h2><div><div class="big">${net>0?'+':''}${cr(net)}</div><p>on day ${dayNo(S.day-1)}</p></div>
 <div>${[['Burgers served',D.sold],...(S.fries?[['With fries',D.fsold||0]]:[]),...(S.drinks?[['With a drink',D.dsold||0]]:[]),...(S.oven?[['With pie',D.psold||0]]:[]),...(S.shake?[['With a shake',D.shsold||0]]:[]),...(D.home?[['Sent home at closing',D.home]]:[]),['Best streak',D.top1],['Made perfectly',D.perfect],...(D.fast?[['Served fast',D.fast]]:[]),...(D.ev&&D.ev.n?[['Freighter crew, perfect',`${D.ev.k} of ${D.ev.n}`]]:[]),['Sales',cr(D.rev)],['Tips',cr(D.tips)],['Ingredients',cr((D.disp||0)-D.spent)],...(D.disp?[['Disposable plates',cr(-D.disp)]]:[]),['Docking rent',cr(-D.rent)]].map(r=>`<div class="sum"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>
 ${D.items.length?`<div><b>What they ordered</b><div class="sold">${sold().map(i=>`<div><span class="pic">${['top',...[...i.l].reverse(),'bun'].map(x=>im(x,48)).join('')}</span><p><b>${esc(i.n)}</b>${i.o?`${i.o} ordered, ${i.k===i.o?i.o>1?'all perfect':'perfect':i.k+' perfect'}`:'Nobody ordered it'}</p><em>${cr(i.m)}</em></div>`).join('')}</div><small>On the right: price minus ingredients, for one burger. Tips and rent not counted.</small>${(a=>a?`<p style="margin-top:8px">${esc(a)}</p>`:'')(advice())}</div>`:''}
 ${why.length?`<div><b>Who you missed</b>${bars(why)}<p style="margin-top:8px">${TIP[why[0][0]]||''}</p>${D.nk?`<p>Found nothing they liked: ${Object.entries(D.nk).sort((a,b)=>b[1]-a[1]).map(([k,n])=>n+' '+plural(k,n)).join(', ')}. The Menu tab shows what they like.</p>`:''}</div>`:'<p>Not one lost customer. Suspicious.</p>'}
 ${D.turn?`<div class="card"><b>Tomorrow in port</b>${D.turn.inn.map(k=>`<div class="reg">${im(k,40)}<div><b>${plural(k,2)} arrive</b><p>${WHO[k].tag}${WHO[k].rich?' Deep pockets, and a long memory.':''}</p><small>Likes ${likes(k).join(', ')}</small></div></div>`).join('')}<p>${D.turn.out.map(k=>plural(k,2)).join(' and ')} move on.</p></div>`:''}${D.news.length?`<div class="card">${D.news.map(x=>`<p>${x}</p>`).join('')}</div>`:''}${D.rot?`<p>${D.rot} leftover ingredients spoiled. One of them waved.</p>`:''}${D.gift?`<div class="card"><p>The harbour computer mistook you for a charity and sent ${D.gift} cr.</p></div>`:''}
 ${D.over?`<div class="card"><p>You lasted ${S.day-1} days and took ${cr(S.earned)} in total. Best ever: ${cr(best(S.earned))}.</p></div>`:''}`;$('body').scrollTop=0;
 $('foot').innerHTML=D.over?'<button class="go" id="again">Start a new grill</button>':`<button class="go" id="next">${seasonOver()?S.daily?'See your score':'See how the season went':'Next day'}</button>`;
}
const TITLE=[['Crumb collector','Everyone starts at the bottom bun.'],['Solid short-order cook','The belt respects you. Mostly.'],['Captain of the grill','Freighters reroute for lunch.'],['Galactic institution','Three species now claim to have invented you.'],['Legend of the Outer Rim','A comet has been named after your sauce.']],
 pennant=q=>`<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M1 1h14L8 17z" fill="${PENN[q.r]}" stroke="#1b1438" stroke-width="2"/>${q.c?'<path d="M6 4h4v4H6z" fill="#f23d2c"/>':''}</svg>`;
/* the other games, each with its own save: leaving one never touches it */
const when=k=>new Date(k+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const ways=()=>{const q=dailyOf(),b=dailyBest(q.k),on=load('daily'),mid=on&&on.daily===q.k&&on.day<=on.end&&(on.day>on.from),cc=slot==='career'?null:load('career'),cq=cc&&cc.car?cc:null;return`<div class="card ways">${slot==='daily'?'':`<b>Challenge of the day: ${q.name}</b><p>${STN[q.st].n}, three days. Everybody gets the same guests, menu and money today. ${b.n?`Your best: ${cr(b.c)}, in ${b.n} ${b.n>1?'tries':'try'}.`:'What’s in the till at the end is your score.'}</p><button id="daily">${mid?'Continue the challenge':'Play the challenge'}</button>`}${slot==='career'?'':`<b>Career${(q=>q?`: ${STN[q.car.stop].n}, stop ${q.car.stop+1} of 3`:'')(cq)}</b><p>Three venues, each with a goal for its ten days. Take one thing you earned along to the next.${cq||!S.easy?'':' Easy going, like this game.'}</p><button id="career">${cq?'Continue the career':'Start a career'}</button>`}${slot==='own'?'':'<button id="own">Back to your own game</button>'}${slot==='own'?'<small>Your own game stays as it is.</small>':''}</div>`};
/* switch to another of the games. What was going on in this one is saved first */
function goTo(k,s){save();slot=k;S=s||load()||fresh();save();D=null;basket={};sel=0;bigView=0;tab='menu';phase='plan';paused=false;adv=false;snd('ok');ui()}
function goDaily(){const s=load('daily');goTo('daily',s&&s.day<=s.end&&(s.daily===today()||s.day>s.from)?s:dailyGame())}
const shareText=()=>{const q=dailyOf(S.daily);return`Zero-G Grill, challenge of ${when(S.daily)}: ${q.name} (${STN[q.st].n})\n${Math.round(S.cash)} cr, ${S.tot.k} of ${S.tot.o} perfect, best streak ${S.bestRun}${/^http/.test(location.protocol)?'\n'+location.origin+location.pathname:''}`};
function dailyEnd(){
 const q=dailyOf(S.daily),b=dailyBest(S.daily),old=S.daily!==today();$('tabs').innerHTML='';
 $('body').innerHTML=`<h2>${q.name}</h2><p>Challenge of ${when(S.daily)}, ${STN[q.st].n}.</p><div><div class="big">${cr(S.cash)}</div><p>in the till after three days. ${S.won?b.n>1?'<b>Your best yet.</b>':'That’s the one to beat.':`Your best is ${cr(b.c)}.`}</p></div><div>${[['Made perfectly',`${S.tot.k} of ${S.tot.o}`],['Best streak',S.bestRun],['Tries',b.n]].map(r=>`<div class="sum"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div><div>${bars(S.hist.map((v,i)=>['Day '+(i+1),v]),1)}</div><div class="card"><b>Tell somebody</b><textarea id="sharet" readonly rows="4" aria-label="Your result">${esc(shareText())}</textarea><button id="share">Copy the result</button></div><button id="own">Back to your own game</button>`;
 $('foot').innerHTML=`<button class="go" id="retry">${old?'Play today’s challenge':'Try again'}</button>`;$('body').scrollTop=0;head()}
/* the end of a career season: reached the goal or not, and what to take along */
let keepI=-1;
function careerEnd(){
 const v=seasonValue(),g=goalOf(),won=careerWon(),end=S.car.stop===GOALS.length-1,o=offers(),next=STN[S.car.stop+1];$('tabs').innerHTML='';
 $('body').innerHTML=`<h2>${won?end?'Career complete':'On to the next':'Not this time'}</h2><p>${STN[S.car.stop].n}, stop ${S.car.stop+1} of 3${S.easy?', easy going':''}.</p><div><div class="big">${cr(v)}</div><p>${won?`Goal reached: ${cr(g)}.`:`The goal was ${cr(g)}. ${cr(Math.ceil(g-v))} short.`} That is ${cr(S.cash)} in cash and ${cr(gearWorth())} put into the place.</p></div>
 ${won&&!end?`<div class="ways"><b>What comes along to ${next.n}?</b>${o.map((q,i)=>`<button class="keep" data-keep="${i}" aria-pressed="${keepI===i}"><b>${q.n}</b><small>${q.t}</small></button>`).join('')}</div>`:`<div class="card"><p>${won?'Three venues, one apron. The harbour has named a docking bay after you. A small one.':'You start this season again with everything you brought along. Nothing is lost.'}</p></div>`}
 <div>${bars(S.hist.slice(0,DAYS).map((v,i)=>['Day '+(i+1),v]),1)}</div><button id="own">Back to your own game</button>`;
 $('foot').innerHTML=won?end?'<button class="go" id="career1">Start a new career</button>':`<button class="go" id="onward" ${keepI<0?'disabled':''}>${keepI<0?'Pick one thing first':'On to '+next.n}</button>`:'<button class="go" id="again">Try this season again</button>';head()}
function finale(){
 const g0=gearWorth(),v=seasonValue(),r=TITLE[tierOf(v)];
 $('tabs').innerHTML='';$('body').innerHTML=`<h2>${r[0]}</h2>${S.easy?'<p><b>Easy going</b></p>':''}<p>${r[1]}</p><div><div class="big">${cr(v)}</div><p>after ten days: ${cr(S.cash)} in cash and ${cr(g0)} put into the place. Longest streak: ${S.bestRun}.</p></div><div>${bars(S.hist.slice(0,DAYS).map((v,i)=>['Day '+(i+1),v]),1)}</div><div class="card"><p>In endless mode the rent keeps climbing. You’re out when you can’t pay it, or when your reputation drops below 10%.</p></div>`;
 $('foot').innerHTML='<div style="display:grid;gap:10px"><button class="go" id="endless">Keep the grill open</button><button id="again">Start over</button></div>';head();
}
$('side').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,m=S.menu[sel];let re=1;
 if(d.t){tab=d.t;re=0;plan()}
 else if(d.m){sel=+d.m;bigView=0}
 else if(b.id==='bigsee'){bigView^=1;re=0;plan(1)}else if(b.id==='bigon'){S.big.on^=1}else if(d.bp){S.big.p=clamp(S.big.p+ +d.bp.split(',')[1],40,110)}
 else if(b.id==='new'){S.menu.push({n:pick(Math.random,['Orbital Decay','The Airlock','Dark Matter','Event Horizon','Space Debris','The Big Bang']),l:['patty','sauce'],p:10});sel=S.menu.length-1}
 else if(b.id==='del'){S.menu.splice(sel,1);sel=0}
 else if(d.x){m.l.splice(+d.x,1);snd('peel')}else if(d.a){m.l.push(d.a);snd('plop')}
 else if(d.fp){S.fp=clamp(S.fp+ +d.fp.split(',')[1],1,12)}
 else if(d.dp){S.dp=clamp(S.dp+ +d.dp.split(',')[1],1,10)}
 else if(d.mp){S.mp=clamp(S.mp+ +d.mp.split(',')[1],1,16)}
 else if(d.pp){S.pp=clamp(S.pp+ +d.pp.split(',')[1],1,12)}
 else if(d.p){m.p=clamp(m.p+ +d.p.split(',')[1],1,40)}
 else if(d.b){const[k,s]=d.b.split(',');let n=+s*(SAUCE[k]?1:k==='bun'?3:k==='potato'?4:2);if(n>0)n=Math.min(n,Math.floor((S.cash-cost())/price(k)));basket[k]=Math.max(0,(basket[k]||0)+n)}
 else if(b.id==='preset')preset();
 else if(d.g){if(S.cash-cost()>=GEAR[d.g].c){S.cash-=GEAR[d.g].c;S.gear[d.g]=1;snd('ok');save()}}
 else if(d.s){S.pace=+d.s}
 else if(b.id==='open'){if(d.k){tab='stock';preset();plan()}else openDay();return}
 else if(b.id==='next'){phase='plan';D=null;tab='menu';basket={};ui();return}
 else if(b.id==='endless'){S.endless=1;save();ui();return}
 else if(d.st){S.st=+d.st;snd('ok');ui();return}
 else if(d.o){S[d.o]=!S[d.o];setup();return}
 else if(d.easy){S.easy=!S.easy;setup();return}
 else if(b.id==='adv'){adv=!adv;setup();$('adv').focus();return}
 else if(b.id==='basic'){for(const k of STA)S[k]=true;S.easy=false;snd('ok');setup();return}
 else if(d.lo){if(pickStation(d.lo)){snd('ok');save()}else tell('All three sockets are in use. Drag it onto the one you want to replace.')}
 else if(b.id==='begin'){S.port=[...here().sp,'Babe'];S.seen=[...S.port];S.rot=1;S.has={grill:S.grill,fries:S.fries,drinks:S.drinks,plates:S.plates,oven:S.oven,shake:S.shake};trim(S);S.begun=1;save();snd('ok');laySig='';plan();return}
 else if(b.id==='fresh'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=S.daily?'Sure? This wipes this try':S.car?'Sure? This wipes this season':'Sure? This wipes your current game';return}restart();return}
 else if(d.cal){if(calibrate(d.cal)){snd('ok');save()}}
 else if(b.id==='reno'){if(renovate()){snd('coin');save()}}
 else if(d.keep){keepI=+d.keep;careerEnd();return}
 else if(b.id==='onward'){const s=careerOn(keepI);if(s){keepI=-1;goTo('career',s)}return}
 else if(b.id==='career'){const s=load('career');goTo('career',s&&s.car?s:careerGame(0,[],S.easy));return}
 else if(b.id==='career1'){goTo('career',careerGame(0,[],S.easy,S.reno));return}
 else if(b.id==='daily'){goDaily();return}
 else if(b.id==='own'){goTo('own');return}
 else if(b.id==='retry'){goTo('daily',dailyGame());return}
 else if(b.id==='share'){const t=$('sharet'),ok=()=>{b.textContent='Copied'},no=()=>{t.focus();t.select();try{document.execCommand('copy')?ok():b.textContent='Select and copy it yourself'}catch{b.textContent='Select and copy it yourself'}};navigator.clipboard&&self.isSecureContext?navigator.clipboard.writeText(t.value).then(ok,no):no();return}
 else if(b.id==='again'){restart();return}
 else re=0;if(re)plan(1);
});
/* reorder layers: drag a row (by its grip on touch), or use the arrow keys on the grip */
const moved=(l,a,b)=>{const q=[...l];q.splice(b,0,q.splice(a,1)[0]);return q};let mv=null;
{const body=$('body');
const end=ok=>{if(!mv)return;const m=mv;mv=null;if(!ok)S.menu[sel].l=m.base;else if(m.to!==m.from)snd('plop');plan(1)};
const roll=()=>{if(mv){shift(mv.cy);requestAnimationFrame(roll)}};
const shift=y=>{const m=mv,r=body.getBoundingClientRect();m.cy=y;if(y!==m.y||m.go){m.go=1;if(y<r.top+30)body.scrollTop-=5;else if(y>r.bottom-30)body.scrollTop+=5}
 const n=m.base.length,at=n-1-m.from,dy=clamp(y-m.y+body.scrollTop-m.sc,-at*m.h,(n-1-at)*m.h),to=at+Math.round(dy/m.h);m.el.style.transform=`translateY(${dy}px)`;
 if(n-1-to!==m.to){m.to=n-1-to;S.menu[sel].l=moved(m.base,m.from,m.to);m.rows.forEach((e,k)=>{if(e!==m.el)e.style.transform=k>at&&k<=to?`translateY(${-m.h}px)`:k<at&&k>=to?`translateY(${m.h}px)`:''})}};
body.addEventListener('pointerdown',e=>{const el=e.target.closest('.ly');if(!el||mv||e.button||e.target.closest('.rm')||e.pointerType!=='mouse'&&!e.target.closest('.grip'))return;const base=S.menu[sel].l;if(base.length<2)return;
 const rows=[...body.querySelectorAll('.ly')],from=+el.dataset.i;mv={el,rows,base,from,to:from,id:e.pointerId,y:e.clientY,sc:body.scrollTop,h:rows[1].offsetTop-rows[0].offsetTop};if(e.pointerType==='mouse')e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}el.classList.add('up');el.parentNode.classList.add('mv');mv.cy=mv.y;requestAnimationFrame(roll)});
body.addEventListener('pointermove',e=>{if(mv&&e.pointerId===mv.id)shift(e.clientY)});
body.addEventListener('pointerup',e=>{if(mv&&e.pointerId===mv.id)end(true)});body.addEventListener('pointercancel',()=>end(false));
addEventListener('keydown',e=>{if(e.key==='Escape')end(false);const b=e.target.closest?.('.grip');if(!b||mv||e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();const m=S.menu[sel],i=+b.dataset.k,to=i+(e.key==='ArrowUp'?1:-1);if(to<0||to>=m.l.length)return;m.l=moved(m.l,i,to);snd('plop');plan(1);body.querySelector(`[data-k="${to}"]`)?.focus()})}
/* plug stations in by dragging: onto a socket to put it there, out of the sockets to unplug it. A tap is handled with the other buttons */
let dnd=null;
{const body=$('body'),sockAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sock]');
const dndEnd=e=>{if(!dnd||e&&e.pointerId!==dnd.id)return;const d=dnd;dnd=null;d.ghost?.remove();body.querySelector('.over')?.classList.remove('over');if(!d.ghost)return;
 /* the click that follows a drag must not count as a tap */
 const eat=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener('click',eat,true);setTimeout(()=>removeEventListener('click',eat,true),0);
 if(e?.type==='pointerup'){const to=sockAt(e);if(pickStation(d.k,to?+to.dataset.sock:null)){snd('plop');save();plan(1)}}};
body.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-lo]');if(!el||dnd||e.button)return;dnd={el,k:el.dataset.lo,id:e.pointerId,x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch{}});
body.addEventListener('pointermove',e=>{if(!dnd||e.pointerId!==dnd.id)return;if(!dnd.ghost){if(Math.hypot(e.clientX-dnd.x,e.clientY-dnd.y)<8)return;const r=dnd.el.getBoundingClientRect(),g=dnd.ghost=dnd.el.cloneNode(true);g.removeAttribute('data-lo');g.removeAttribute('data-sock');g.classList.add('ghost');g.style.width=r.width+'px';document.body.append(g)}
 dnd.ghost.style.left=e.clientX+'px';dnd.ghost.style.top=e.clientY+'px';body.querySelector('.over')?.classList.remove('over');sockAt(e)?.classList.add('over')});
body.addEventListener('pointerup',dndEnd);body.addEventListener('pointercancel',dndEnd);addEventListener('keydown',e=>{if(e.key==='Escape')dndEnd()})}
function preset(){basket={};const q=need();let left=S.cash;for(let go=1;go;){go=0;for(const k in q)if(have(k)<q[k]&&left>=price(k)){basket[k]=(basket[k]||0)+1;left-=price(k);go=1}}}
$('side').addEventListener('input',e=>{if(e.target.id==='nm'){S.menu[sel].n=e.target.value||'Nameless';const b=document.querySelector(`[data-m="${sel}"]`);if(b)b.firstChild.textContent=S.menu[sel].n}});
/* the maker's mark: the real outline, or the same outline caught on a coarse grid for old skool */
const JW=new Path2D($('jw').querySelector('path').getAttribute('d'));
function pixJW(w,neon){const h=Math.round(w*.481),m=neon?3:0,c=canvas(w+m*2,h+m*2),x=c.getContext('2d'),t=canvas(w,h),q=t.getContext('2d',{willReadFrequently:true});q.scale(w/47.2,w/47.2);q.translate(-1.1,-.95);q.fill(JW);const d=q.getImageData(0,0,w,h).data,on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&d[(j*w+i)*4+3]>127,P1=(i,j,k)=>{x.fillStyle=k;x.fillRect(i+m,j+m,1,1)};
 for(let j=-m;j<h+m;j++)for(let i=-m;i<w+m;i++){if(!neon){if(on(i,j))P1(i,j,'#1b1438');continue}const edge=on(i,j)&&!(on(i-1,j)&&on(i+1,j)&&on(i,j-1)&&on(i,j+1));if(edge)P1(i,j,'#ffd84a');else if(on(i,j))P1(i,j,j%2?'#5a2436':'#4a1d34');else{let n=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(Math.abs(a)+Math.abs(b)<3&&on(i+a,j+b))n=1;if(n&&(i+j)%2===0)P1(i,j,'#8a3f2c')}}return c.toDataURL()}
$('jw').querySelector('img').src=pixJW(30);$('about').querySelector('img').src=pixJW(60,1);
/* the about page pauses a running day */
let abHeld=false;$('jw').onclick=()=>{abHeld=phase==='day'&&!paused;if(abHeld){paused=true;D.hand=null;D.braking=false}$('about').showModal()};
$('abx').onclick=()=>$('about').close();$('about').addEventListener('click',e=>{if(e.target===$('about'))$('about').close()});$('about').addEventListener('close',()=>{if(abHeld&&phase==='day')paused=false;abHeld=false});
/* new game from the top bar: a first tap pauses and asks, a second one within five seconds does it */
function restart(){if(S.daily){goTo('daily',dailyGame());return}if(S.car){goTo('career',careerGame(S.car.stop,S.car.keep,S.easy,S.reno));return}const h=S.has,e=S.easy,rn=S.reno;S=fresh(!!(S.old||h.grill),!!(S.old||h.fries),!!(S.old||S.nod||h.drinks),!!(S.old||S.nop||h.plates),S.st,!!(S.old||S.noo||h.oven),h.shake!==false);S.easy=e;if(rn)S.reno=rn;adv=false;D=null;basket={};sel=0;tab='menu';phase='plan';paused=false;save();ui()}
let asked=0,askT=0,held=false;
const unask=()=>{if(!asked)return;clearTimeout(askT);asked=0;$('anew').textContent='New game';$('anew').classList.remove('ask');if(held&&phase==='day')paused=false;held=false;note='';head()};
$('anew').onclick=()=>{if(!S.begun)return;if(!asked){asked=performance.now();held=phase==='day'&&!paused;if(held){paused=true;D.hand=null;D.braking=false}$('anew').textContent='Sure?';$('anew').classList.add('ask');note=S.daily?'Tap “Sure?” to start the challenge again.':S.car?'Tap “Sure?” to start this season again.':'Tap “Sure?” to wipe this run and start a new game.';noteT=5;head();askT=setTimeout(unask,5000);return}
 if(performance.now()-asked<400)return;unask();snd('ok');restart()};
addEventListener('pointerdown',e=>{if(asked&&!e.target.closest?.('#anew'))unask()},true);
$('ay').onclick=()=>{if(D&&!paused)askYes()};$('an').onclick=()=>{if(D&&!paused)askNo()};
$('pause').onclick=()=>{paused=!paused;if(D){D.hand=null;D.braking=false}$('pause').className=paused?'on':''};
$('snd').onclick=()=>openSound($('smenu').hidden);
$('pace').onclick=e=>{const b=e.target.closest('button');if(b){S.pace=+b.dataset.s;for(const q of $('pace').children)q.setAttribute('aria-pressed',q===b)}};
{const b=$('brake'),on=v=>{if(D)D.braking=v&&D.brake>.04};b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}on(true)};b.onpointerup=b.onpointercancel=()=>on(false);b.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(phase!=='day'||e.ctrlKey||e.metaKey||e.altKey)return;if(D.party){const k=e.key;if(D.party.st==='menu'){if(k==='Escape'||k==='0')treat(null);else if(Object.keys(TREATS)[k-1])treat(Object.keys(TREATS)[k-1])}else if(D.party.st==='show'&&(k==='Escape'||k===' '||k==='Enter')){e.preventDefault();skipShow()}return}if(vexScene()){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();skipVex()}return}if(D.pun&&D.pun.ph==='intro'){if(e.key===' '||e.key==='Enter'||e.key==='Escape'){e.preventDefault();skipPun()}return}if(D.bow>0)return;const k=e.key.toLowerCase(),t=live1()[0],ft=live1().find(x=>x.fr&&!frOk(x)),dt=live1().find(x=>x.dr&&!drOk(x));
 if(k===' '&&!$('brake').hidden){e.preventDefault();if(!e.repeat)on(true);return}if(e.repeat||paused)return;
 if(D.ask&&(k==='y'||k==='n')){k==='y'?askYes():askNo();return}
 if(k==='b'&&D.shut){sendHome();return}
 if(S.gear.prep&&e.shiftKey&&/^Digit/.test(e.code)){const i=BG.bins[(+e.code[5]+9)%10];if(!i)return;let p=null,a;if(i.i==='patty'&&S.grill){a=[D.hold,D.grill].find(l=>l.some(q=>q&&done(q)>0&&done(q)<4));if(!a)return;const n=a.findIndex(q=>q&&done(q)>0&&done(q)<4);if(prepPut('patty',done(a[n])))a[n]=null}else if(i.i==='top'||grab(i.i))prepPut(i.i,0);return}
 if(S.gear.prep&&k==='u'){prepTap();return}
 if(k==='g')setLook(look==='modern'?'retro':'modern');
 else if(/^[0-9]$/.test(k)){const i=BG.bins[(+k+9)%10];if(!i)return;if(i.i==='patty'&&S.grill){const w=t&&wants(t)==='patty'?t.od[t.lay.length]:-1,q=w<0?-1:D.grill.findIndex(p=>p&&done(p)>0&&done(p)<4&&(!w||done(p)===w));const n=w<0?-1:D.hold.findIndex(p=>p&&(!w||done(p)===w));if(n>=0){if(put1(t,'patty',done(D.hold[n]))){D.hold[n]=null;D.act=.3}}else if(q>=0){if(put1(t,'patty',done(D.grill[q]))){D.grill[q]=null;D.act=.3}}else lay1(D.grill.indexOf(null))}else if(t&&grab(i.i)){put1(t,i.i==='top'?face():i.i);D.act=.3}}
 else if(k==='t'&&bigOn())roll();
 else if(k==='f'&&S.grill){let m=-1;D.grill.forEach((p,i)=>{if(p&&(m<0||p.s[p.u]>D.grill[m].s[D.grill[m].u])&&!p.fl)m=i});if(m>=0)flip(m)}
 else if(S.grill&&k==='d'){const g=D.grill.findIndex(p=>p&&done(p)>0&&done(p)<4);if(g>=0)park(g)}
 else if(S.plates&&k==='r')wash1();
 else if(S.oven&&(k==='a'||k==='s')){const q=k==='a'?0:1,o=D.oven[q];if(o&&o.n)slice(live1().find(x=>x.pi&&!x.pi.got),q);else oven1(q)}
 else if(S.drinks&&'zxcv'.includes(k)){const q='zxcv'.indexOf(k);if(D.tap[q]===1)drink(live1().find(x=>x.dr&&!x.dr.cup),DRINKS[q],q);else tap1(q)}else if(S.drinks&&k==='i')drink(dt,'ice');
 else if(S.fries&&(k==='q'||k==='w'))basket1(k==='q'?0:1);else if(S.fries&&k==='e')side(ft,'fries');else if(S.fries&&'mkp'.includes(k))side(ft,SAUCES['mkp'.indexOf(k)]);
 else if(S.shake&&'hjlo'.includes(k))scoop('hjlo'.indexOf(k));else if(S.shake&&k==='n'){if(D.mix.on===2)shake(live1().find(x=>x.sh&&!x.sh.got));else mixTap()}
 else if(e.key==='Backspace'){e.preventDefault();peel(t)}});
addEventListener('keyup',e=>{if(e.key===' ')on(false)});addEventListener('blur',()=>on(false))}

/* a phone is a touch screen that is small one way or the other */
{const q=matchMedia('(pointer:coarse) and (max-width:600px),(pointer:coarse) and (max-height:500px)'),f=()=>autoDrum=q.matches;f();q.addEventListener('change',f)}

/* ---------- drag and drop: press a bin and drag, or tap a bin and then tap a burger ---------- */
const toBelt=e=>{const r=cv.getBoundingClientRect();return[((e.clientX-r.left)*DPR-RB.x)/BG.K,((e.clientY-r.top)*DPR-RB.y)/BG.K]};
const binAt=(x,y)=>BG.bins.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y-3&&y<b.y+b.h);
/* generous on purpose: anywhere near a burger counts */
function trayAt(x,y,grow=26){if(y>BG.by+(grow>0?4:0))return null;let m=null,w=1e9;for(const t of D.trays)if(!t.fly&&trayX(t)>-24){const mid=trayX(t),dx=Math.min(Math.abs(x-mid),t.fr?Math.abs(x-mid-46)+(x>mid+23?0:99):999,(t.dr||t.sh)?Math.abs(x-mid-cupX(t))+(x>mid+23?0:99):999,t.pi?Math.abs(x-mid-pieX(t))+(x>mid+23?0:99):999),top0=BG.ys[t.lane]-66,bot=BG.ys[t.lane]+16;if(dx>31+grow)continue;const dy=y<top0?top0-y:y>bot?y-bot:0;if(dy>22)continue;const d=dx+dy*2;if(d<w){w=d;m=t}}return m}
const kitAt=(x,y,k)=>BG.kit.find(c=>(!k||c.k===k)&&x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h);
const onCarton=(t,x)=>{if(!t)return 0;const d=x-trayX(t);return(t.dr||t.sh)&&Math.abs(d-cupX(t))<(t.fr?11:15)?2:t.fr&&d>31?1:0};
let press=null;
cv.addEventListener('pointerdown',e=>{
 if(phase!=='day'||paused||e.button)return;const[x,y]=toBelt(e);if(D.party){if(D.party.st==='boot')D.party.t=BOOT;else skipShow();return}if(vexScene()){skipVex();return}if(D.pun&&D.pun.ph==='intro'){skipPun();return}if(D.bow>0){say('Head down. She has not finished with you.',1.5);return}if(y<0){const r=cv.getBoundingClientRect();if(onCabinet((e.clientX-r.left)*DPR,(e.clientY-r.top)*DPR))knock();return}e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}press=null;
 if(D.hand){const t=trayAt(x,y),h=D.hand;if(t){drop(t);return}if(boardAt(x,y)&&!h.prep){dropPrep();return}D.hand=null;const b=binAt(x,y)||kitAt(x,y);if(h.i==='shake'&&b&&b.k==='m'){pourOut();return}if(b&&(b.i===h.i||b.i==='top'&&h.i==='mid')&&!(b.i==='top'&&bigOn()&&!autoDrum&&y>b.y+22))return}
 const b=binAt(x,y),c=kitAt(x,y);if(b&&b.i==='top'&&bigOn()&&!autoDrum&&y>b.y+22)roll();
 else if(b)take(b,x,y);
 else if(c){if(c.k==='g'){if(D.grill[c.q])D.hand={i:'patty',g:c.q,x,y,sx:x,sy:y,held:1,tap:()=>{const p=D.grill[c.q];flip(c.q);if(p)p.hop=1}}}else if(c.k==='f')basket1(c.q);else if(c.k==='t'){if(D.tub)take({i:'fries'},x,y);else say(D.fry.some(Boolean)?'Nothing to scoop yet. Wait for the fryer.':'The container is empty. Tap a basket to fry some.',3)}else if(c.k==='w'||c.k==='p')wash1();else if(c.k==='b'){if(D.prep.lay.length)D.hand={i:'prep',prep:1,x,y,sx:x,sy:y,held:1,tap:prepTap};else say('The prep board: start the next burger here, bottom layer first.',3)}else if(c.k==='u')scoop(c.q);else if(c.k==='h'){if(D.hold[c.q]){snd('take');D.hand={i:'patty',w:c.q,x,y,sx:x,sy:y,held:1}}else say('Drag a cooked patty here to keep it warm.',2)}else if(c.k==='m'){if(D.mix.on===2){snd('take');D.hand={i:'shake',x,y,sx:x,sy:y,held:1}}else mixTap()}else if(c.k==='o'){const o=D.oven[c.q];if(o&&(o.n||o.t>=BAKE&&o.t<=CHAR)){snd('take');D.hand={i:'slice',o:c.q,x,y,sx:x,sy:y,held:1,tap:o.n?null:()=>oven1(c.q)}}else oven1(c.q)}else if(c.k==='d'){if(D.tap[c.q]===1){snd('take');D.hand={i:DRINKS[c.q],cup:c.q,x,y,sx:x,sy:y,held:1}}else tap1(c.q)}else take(c,x,y)}
 else{const t=trayAt(x,y,0);if(t)press={t,x,y,c:onCarton(t,x)}}
});
function take(b,x,y){const raw=b.i==='patty'&&S.grill,kit=b.i==='fries'||b.i==='ice';if(!kit&&!grab(b.i))return;snd('take');D.hand={i:b.i==='top'?face():b.i,x,y,sx:x,sy:y,held:1,tap:raw?()=>lay1(D.grill.indexOf(null)):null}}
/* the prep board takes whatever a burger would: a drop anywhere on or just around it counts */
const boardAt=(x,y)=>S.gear.prep&&BG.kit.some(c=>c.k==='b'&&x>=c.x-4&&x<c.x+c.w+4&&y>=c.y-6&&y<c.y+c.h+6);
function dropPrep(){const h=D.hand;D.hand=null;HOV.kit=null;const at=h.i!=='patty'||!S.grill?null:h.w!==undefined?D.hold:h.g!==undefined?D.grill:null,n=h.w??h.g,p=at&&at[n];if(prepPut(h.i,p?done(p):0)){if(p)at[n]=null;D.act=.3}}
function prepTap(){if(prepFits())prepSend();else prepPeel()}
function drop(t){const h=D.hand;D.hand=null;HOV.tray=null;let ok;if(h.prep)ok=prepSend(t);else if(h.i==='fries'||SAUCE[h.i])ok=side(t,h.i);else if(h.i==='ice'||DRINK[h.i])ok=drink(t,h.i,h.cup);else if(h.i==='slice')ok=slice(t,h.o);else if(h.i==='shake')ok=shake(t);else if(h.i==='patty'&&S.grill){const at=h.w===undefined?D.grill:D.hold,n=h.w??h.g,p=n===undefined?null:at[n];ok=put1(t,'patty',p?done(p):0);if(ok&&p)at[n]=null}else ok=put1(t,h.i);if(ok)D.act=.3}
/* a mouse over the replicator wakes it: see cab() */
cv.addEventListener('pointerleave',()=>{CAB.over=null});
cv.addEventListener('pointermove',e=>{if(phase!=='day')return;const[x,y]=toBelt(e),r=cv.getBoundingClientRect(),on=e.pointerType==='mouse'&&y<0&&!D.party&&onCabinet((e.clientX-r.left)*DPR,(e.clientY-r.top)*DPR);CAB.over=on?CAB.over??clock:null;b=binAt(x,y),c=kitAt(x,y);HOV.bin=D.hand?null:b&&b.i;HOV.kit=D.hand&&!D.hand.prep&&boardAt(x,y)?BG.kit.find(c=>c.k==='b'):D.hand?(D.hand.i==='patty'&&S.grill?kitAt(x,y,D.hand.g!==undefined?'h':D.hand.w===undefined?'g':'-'):null):c;if(D.hand){D.hand.x=x;D.hand.y=y;if(Math.hypot(x-D.hand.sx,y-D.hand.sy)>6)D.hand.moved=1;HOV.tray=trayAt(x,y)}else HOV.tray=null;cv.style.cursor=on?'pointer':D.hand?'grabbing':b||c||y>=0&&trayAt(x,y,0)?'grab':'default'});
const up1=e=>{if(phase!=='day')return;const[x,y]=toBelt(e);if(press){if(Math.hypot(x-press.x,y-press.y)<9)press.c?press.c>1?dumpCup(press.t):dump(press.t):peel(press.t);press=null;return}const h=D.hand;if(!h||!h.held)return;h.held=0;
 if(!h.moved){if(h.tap){D.hand=null;h.tap()}return}
 const t=trayAt(x,y);if(t)return drop(t);if(!h.prep&&boardAt(x,y))return dropPrep();D.hand=null;HOV.tray=HOV.kit=null;
 /* off the grill and into the warming tray */
 if(h.g!==undefined){const c=BG.kit.find(c=>c.k==='h'&&x>=c.x-6&&x<c.x+c.w+6&&y>=c.y-8&&y<c.y+c.h+8);if(c){park(h.g,c.q);return}}
 /* a raw patty dropped anywhere near the grill finds a free spot */
 if(h.i==='patty'&&S.grill&&h.g===undefined&&y>BG.by-12){const f=BG.kit.filter(c=>c.k==='g'&&!D.grill[c.q]&&Math.abs(x-c.x-c.w/2)<c.w*1.6&&Math.abs(y-c.y-c.h/2)<c.h).sort((a,b)=>Math.hypot(x-a.x-a.w/2,y-a.y-a.h/2)-Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2))[0];if(f)lay1(f.q)}};
cv.addEventListener('pointerup',up1);cv.addEventListener('pointercancel',()=>{if(D)D.hand=null;press=null});
