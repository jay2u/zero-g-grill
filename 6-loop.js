
let three=null,loading=false,note='',noteT=0;
const tell=(t,s=4)=>{note=t;noteT=s};
function lookUI(){document.body.classList.toggle('modern',look==='modern');for(const e of[$('jw'),$('about').querySelector('.sign')]){e.querySelector('svg').toggleAttribute('hidden',look!=='modern');e.querySelector('img').hidden=look==='modern'}for(const b of $('look').children)b.setAttribute('aria-pressed',b.dataset.l===look);laySig='';ui()}
function setLook(l,quiet){
 if(l==='retro'){loading=false;note='';look=l;lookUI()}else if(three){look=l;lookUI()}
 else if(!loading){loading=true;tell('Warming up the 3D grill…',60);
  const fail=(m,e)=>{if(e)console.error(e);loading=false;tell(m,6)},go=()=>setTimeout(()=>{if(!loading)return;try{three=makeModern(self.THREE,$('gl'));look='modern';note='';lookUI()}catch(e){fail('This browser can’t show the 3D look, so you’re still in old skool.',e)}loading=false},40);
  if(self.THREE)go();else{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js';s.onload=go;s.onerror=()=>fail('The 3D library didn’t load, so you’re still in old skool.');document.body.append(s)}}
 if(!quiet)try{localStorage.setItem(KEY+'-look',l)}catch{}
}
$('look').onclick=e=>{const b=e.target.closest('button');if(b)setLook(b.dataset.l)};
$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();setLook('retro',true);tell('The 3D view stopped, so you’re back in old skool. Reload to try again.',8)});

/* ---------- loop: fixed 60 Hz simulation, free-running drawing ---------- */
let last=0,acc=0;const DT=1/60;
function live(dt){const t=note||(paused?'Paused.':phase==='day'?D.ask&&!D.party?''/* the request sits in the same corner */:D.msg:'');if($('say').textContent!==t)$('say').textContent=t;if(note&&(noteT-=dt)<=0)note='';head();nextUp();asking();shutUI();resUI();partyUI();vexUI();music();
 if(phase==='day'){if(D.run&&!paused&&!D.party)D.roll=(D.roll||0)+dt*BG.W*.8/travel();if(D.act>0)D.act-=dt;for(const p of D.grill)if(p&&p.hop>0)p.hop-=dt*2.6;const q=Math.round(D.brake*100)+'%',b=$('brake');if(b.dataset.q!==q){b.dataset.q=q;b.style.setProperty('--q',q)}b.classList.toggle('on',false)}}
function render(dt){fit();look==='modern'&&three?three.draw(dt):drawRetro()}
function tick(dt){if(phase==='day'&&!paused){acc+=dt;while(acc>=DT&&phase==='day'){step(DT);acc-=DT}}if(!paused)clock+=dt;live(dt)}
function frame(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;if(!self.HOLD){if(!document.hidden){fit();tick(dt)}render(dt)}requestAnimationFrame(frame)}
/* a mid-day refresh restarts that day from its morning */
let morning=null;const open0=openDay;openDay=function(){morning=JSON.stringify(S);open0()};
function start(d){try{const k=d&&d.slot||localStorage.getItem(KEY+'-slot');if(SLOTK[k]!==undefined)slot=k}catch{}S=d&&d.S&&d.S.v===1?fill(d.S):load();if(!S){slot='own';S=load()||fresh()}let l;try{l=localStorage.getItem(KEY+'-look')}catch{}lookUI();fit();try{tune=clamp(+localStorage.getItem(KEY+'-tune')||0,0,TUNES.length-1);setSound(+localStorage.getItem(KEY+'-sound')||0,1)}catch{setSound(0,1)}if(l==='modern')setLook(l,true);requestAnimationFrame(frame)}
const hot=self.claude?.hot;hot?.snapshot(()=>({slot,S:phase==='day'?JSON.parse(morning):S}));
if(location.hash==='#test')self.T={careerGame,careerOn,careerWon,offers,goalOf,seasonValue,calibrate,renovate,wall,hangUp,CALS,RENO,GOALS,dailyOf,dailyGame,dailyBest,today,goTo,goDaily,dayNo,get slot(){return slot},STN,here,setTune,get tune(){return tune},get rec(){return rec},get S(){return S},get D(){return D},get BG(){return BG},get RB(){return RB},get phase(){return phase},get three(){return three},get look(){return look},trayX,setLook,vexCome,skipVex,skipPun,vexS,hoodCome,honour,person,cook,askYes,askNo,wishOf,sendHome,inStock,serve,eventOf,berth,order,ticketOf,lacks,audit,faultText,result,sold,advice,mustWait,punish,knock,treat,onCabinet,roomAt,tick,render,fit,ui,live1,wants,put1,lay1,flip,done,basket1,side,tap1,drink,wash1,drOk,scoop,mixTap,shake,pourOut,shOk,park,prepPut,prepPeel,prepFits,prepSend,setSound,frOk,right,COMBO,SPR,FOOD,person,carton,cook,grab,openDay,preset,set tab(v){tab=v},set sel(v){sel=v},set clock(v){clock=v},FLEET,DRUM,roll};
hot?.ready?hot.ready(start):start(hot?.data);
}
</script>
</body>
</html>
