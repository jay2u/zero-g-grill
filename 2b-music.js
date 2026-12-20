/* ---------- music: three original tunes, two bands, and one recording ----------
   Old skool gets a four-channel chip arrangement, modern a lounge trio. The two bands share every note, so you can switch mid-bar.
   Eight steps to a bar; 0 rests. Form: A A B A. The first tune is Burger Swing. */
const CH={C:[48,[60,64,67,69]],A7:[45,[61,64,67,69]],Dm:[50,[60,62,65,69]],G7:[43,[59,62,65,67]],Em:[52,[59,62,64,67]],F:[53,[60,64,65,69]],Fo:[54,[60,63,66,69]],CG:[43,[60,64,67,72]],D7:[50,[60,62,66,69]],DG:[50,[59,62,65,67]]};
const PA=[['C',76,0,79,0,81,79,0,76],['A7',73,0,76,0,79,0,76,0],['Dm',77,0,81,0,84,81,0,77],['G7',74,77,0,83,0,0,81,79],['Em',79,0,83,0,86,83,0,79],['A7',81,0,0,79,76,0,73,0],['DG',74,0,77,81,79,0,77,74],['C',72,0,0,76,79,0,0,0]],
 PB=[['F',81,0,84,0,81,0,77,0],['Fo',81,0,84,0,78,0,75,0],['CG',79,0,84,0,88,0,84,0],['A7',85,0,81,0,79,0,76,0],['D7',78,0,81,0,84,0,81,78],['D7',74,0,78,0,81,0,0,0],['G7',79,0,83,0,86,0,83,79],['G7',77,0,74,0,71,0,74,0]],SONG=[...PA,...PA,...PB,...PA];
/* Meteor Rush: surf rock in A minor, straight and quick */
Object.assign(CH,{Am:[45,[60,64,69,72]],G:[43,[59,62,67,71]],F2:[41,[60,65,69,72]],E7:[40,[59,62,64,68]],D2:[38,[62,65,69,74]],C2:[48,[60,64,67,72]],B7:[47,[59,63,66,69]],
/* Slow Orbit: a bossa in F */
 FM:[41,[57,60,64,67]],Gm:[43,[58,62,65,69]],C9:[48,[58,62,64,69]],Am7:[45,[60,64,67,72]],BM:[46,[57,62,65,69]],Bm6:[46,[58,61,65,67]]});
const RA=[['Am',76,0,76,74,72,0,69,0],['Am',72,74,76,0,79,76,74,72],['G',74,0,74,72,71,0,67,0],['G',71,72,74,0,79,0,74,0],['F2',72,0,72,71,69,0,65,0],['D2',69,0,72,74,77,0,74,72],['E7',71,0,76,0,80,0,76,74],['E7',71,68,71,74,76,0,0,0]],
 RB2=[['D2',81,0,0,77,74,0,77,0],['Am',76,0,0,72,69,0,72,0],['D2',77,0,79,0,81,0,84,0],['Am',81,0,84,81,76,0,0,0],['F2',81,0,0,84,81,0,77,0],['C2',79,0,0,76,72,0,76,0],['B7',78,0,81,0,78,0,75,0],['E7',76,74,71,74,68,0,71,0]],
 OA=[['FM',72,0,0,76,0,0,74,0],['FM',72,0,69,0,0,67,0,69],['Gm',70,0,0,74,0,0,77,0],['C9',76,0,74,0,0,70,0,72],['Am7',76,0,0,79,0,0,76,0],['D7',78,0,74,0,0,72,0,69],['Gm',70,0,74,0,77,0,81,0],['C9',79,0,0,76,0,0,0,0]],
 OB=[['BM',81,0,0,77,0,0,74,0],['Bm6',79,0,0,77,0,0,73,0],['FM',76,0,0,72,0,0,69,0],['D7',78,0,0,81,0,0,0,0],['Gm',82,0,81,0,77,0,74,0],['C9',76,0,74,0,72,0,70,0],['FM',69,0,72,0,76,0,0,0],['C9',74,0,0,70,0,0,67,0]];
const TUNES=[{n:'Burger Swing',d:'Cheerful lounge',bpm:126,song:SONG},{n:'Meteor Rush',d:'Fast surf rock',bpm:158,song:[...RA,...RA,...RB2,...RA]},{n:'Slow Orbit',d:'Laid-back bossa',bpm:112,song:[...OA,...OA,...OB,...OA]},
 /* JW's own song, arranged for two SID chips: a recording, the same in both looks */
 {n:'Sunday in the Marina',d:'By JW, on two SIDs',file:'tunes/sunday-in-the-marina.mp3'}];
let sm=0,tune=0,mus=null;const hz=m=>440*2**((m-69)/12);
function band(){
 const g=ac.createGain(),c=ac.createDynamicsCompressor();g.gain.value=0;c.threshold.value=-18;c.ratio.value=5;g.connect(c).connect(ac.destination);
 const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0),r=rngOf(5);for(let i=0;i<d.length;i++)d[i]=r()*2-1;
 /* a narrow pulse, the classic chip lead */
 const N=24,re=new Float32Array(N),im=new Float32Array(N);for(let k=1;k<N;k++)im[k]=2/(k*Math.PI)*Math.sin(Math.PI*k*.25);
 return{g,n,pulse:ac.createPeriodicWave(re,im),pos:0,at:0}}
function note1(w,f,t,d,v,o={}){const a=ac.createOscillator(),g=ac.createGain();w==='pulse'?a.setPeriodicWave(mus.pulse):a.type=w;a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+d);if(o.vib){const l=ac.createOscillator(),h=ac.createGain();l.frequency.value=o.vib;h.gain.value=f*.006;l.connect(h).connect(a.frequency);l.start(t);l.stop(t+d)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.006));if(o.hold)g.gain.setValueAtTime(v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0002,t+d);let out=a;if(o.lp){const q=ac.createBiquadFilter();q.frequency.value=o.lp;out=a.connect(q)}out.connect(g).connect(mus.g);a.start(t);a.stop(t+d+.02)}
function hit(t,d,v,hp,type='highpass'){const a=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();a.buffer=mus.n;q.type=type;q.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0002,t+d);a.connect(q).connect(g).connect(mus.g);a.start(t,(t*7.3)%.8);a.stop(t+d+.02)}
function play1(pos,t){
 const s=pos%8,bar=Math.floor(pos/8),row=TUNES[tune].song[bar%32],[root,ch]=CH[row[0]],E=30/TUNES[tune].bpm,busy=phase==='day',sec=Math.floor(bar%32/8),lead=row[s+1],solo=sec===1&&Math.floor(bar/32)%2;let len=1;while(s+len<8&&!row[s+1+len])len++;
 if(tune===1)return surf(s,t,root,ch,E,busy,sec,lead,solo,len,bar);if(tune===2)return bossa(s,t,root,ch,E,busy,sec,lead,solo,len,bar);
 if(look!=='modern'){
  for(let k=0;k<3;k++)note1('pulse',hz(ch[(s+k)%ch.length]),t+k*E/3,E/3*.95,busy?.04:.034,{hold:1,a:.002});
  if(s%2===0||s===7)note1('triangle',hz(s===4?root+7-(root>50?12:0):s===7?root-1:root),t,E*(s===7?.8:1.5),busy?.1:.085,{hold:1,a:.002});
  if(lead&&(busy||sec!==0))note1(solo?'square':'pulse',hz(lead+(solo&&s%4===2?12:0)),t,Math.min(len,3)*E*.92,busy?.125:.085,{hold:1,a:.002,vib:len>2?6:0});
  if(busy){if(s===0||s===4||s===5)note1('triangle',150,t,.1,.2,{to:45,a:.001});if(s===2||s===6)hit(t,.12,.13,1600);hit(t,s%2?.03:.05,.05,7500)}
 }else{
  t+=s%2?E*.3:0; /* a little swing */
  if(s===0||s===3||s===6&&bar%2){for(const m of ch){note1('sine',hz(m),t+Math.random()*.012,E*(s?1.8:2.8),.066,{a:.008});note1('sine',hz(m)*2,t,E*.9,.022,{a:.004})}}
  if(s%2===0){const w=[root,root+4-(row[0]==='Dm'||row[0]==='Em'||row[0]==='Fo'?1:0),root+7-(row[0]==='Fo'?1:0),root+9][s/2];note1('triangle',hz(w-(w>54?12:0)),t,E*1.75,.15,{lp:520,a:.012});hit(t,.03,.018,1200,'bandpass')}
  if(lead&&(busy||sec!==0)&&!(solo&&s%2)){const v=busy?.17:.11;note1('sine',hz(lead),t,E*Math.max(2.4,len*1.5),v,{vib:5.2,a:.004});note1('sine',hz(lead)*4,t,.16,v*.28,{a:.002})}
  if(busy||s%4===0){hit(t,s%4===0?.28:.09,busy?.05:.026,6200);if(s%4===2)hit(t,.12,.022,2600,'bandpass')}
 }}
function surf(s,t,root,ch,E,busy,sec,lead,solo,len,bar){const sing=lead&&(busy||sec!==0),back=s===2||s===6,fill=bar%8===7&&s>3;
 if(look!=='modern'){
  for(let k=0;k<2;k++)note1('pulse',hz(ch[(s*2+k)%ch.length]),t+k*E/2,E/2*.8,busy?.042:.034,{hold:1,a:.002});
  note1('triangle',hz(root+(s%4===3?7:s%2?12:0)),t,E*.85,busy?.1:.08,{hold:1,a:.002});
  if(sing)note1(sec===2?'square':'pulse',hz(lead+(solo&&s%2?12:0)),t,Math.min(len,3)*E*.9,busy?(sec===2?.085:.125):.08,{hold:1,a:.002,vib:len>2?7:0});
  if(busy){if(s===0||s===3||s===4)note1('triangle',160,t,.09,.2,{to:45,a:.001});if(back||fill)hit(t,.1,.12,1700);hit(t,.03,.045,8000)}
 }else{
  /* twangy lead, picked twice on long notes, over off-beat guitar chops */
  if(s%2)for(const m of ch.slice(1))note1('sawtooth',hz(m),t,E*.6,.052,{lp:2300,a:.003});else if(s===0)for(const m of ch)note1('sine',hz(m),t,E*3.6,.05,{a:.03,vib:6});
  note1('triangle',hz(root+(s===3?7:s===7?10:0)),t,E*.95,.12,{lp:620,a:.005});
  if(sing){const v=busy?.2:.13,pick=len>1&&solo?2:1;for(let k=0;k<pick;k++){const u=t+k*E/2;note1('sawtooth',hz(lead),u,E*Math.max(1.5,len*1.15),v/(k+1),{lp:3200,vib:5.6,a:.003});note1('triangle',hz(lead)*2,u,.14,v*.5/(k+1),{a:.002})}}
  if(busy){if(s===0||s===3||s===4)note1('sine',130,t,.13,.22,{to:46,a:.001});if(back){hit(t,.15,.1,1500);note1('triangle',205,t,.07,.06,{to:150,a:.001})}if(fill)note1('sine',[230,190,150,120][s-4],t,.16,.14,{to:70,a:.001});hit(t,s===0&&bar%8===0?.9:.06,s%2?.022:.036,6800)}else if(back)hit(t,.07,.026,3000,'bandpass')
 }}
function bossa(s,t,root,ch,E,busy,sec,lead,solo,len,bar){const sing=lead&&(busy||sec!==0),odd=bar%2,comp=odd?s===1||s===4||s===6:s===0||s===3||s===6,clave=odd?s===2||s===5:s===0||s===3||s===6,low=s===0||s===3?root:s===4||s===7?root+(root>46?-5:7):0;
 if(look!=='modern'){
  if(comp)ch.forEach((m,k)=>note1('pulse',hz(m),t+k*.035,E*1.5,.026,{a:.002}));
  if(low)note1('triangle',hz(low),t,E*(s===0||s===4?2.6:.8),busy?.1:.085,{hold:1,a:.003});
  if(sing)note1(sec===2?'pulse':'square',hz(lead+(solo?12:0)),t,Math.min(len,4)*E*.94,(busy?.085:.058)*(sec===2?1.4:1),{hold:1,a:.006,vib:len>1?5:0});
  if(busy){if(s===0||s===4)note1('triangle',110,t,.09,.15,{to:45,a:.001});if(clave)note1('square',1750,t,.025,.035,{a:.001});hit(t,.03,s%2?.022:.034,8500)}
 }else{
  if(comp)ch.forEach((m,k)=>{const u=t+k*.011;note1('triangle',hz(m),u,E*2,.062,{lp:1900,a:.003});note1('sine',hz(m)*2,u,.22,.014,{a:.002})});
  if(low)note1('triangle',hz(low),t,E*(s===0||s===4?2.8:.9),.15,{lp:480,a:.01});
  if(sing){const v=busy?.15:.1;note1('sine',hz(lead),t,E*Math.max(2,len*1.25),v,{vib:4.8,a:.035});note1('triangle',hz(lead)*2,t,E*Math.max(1.6,len),v*.17,{vib:4.8,a:.05});hit(t,.07,v*.09,3200,'bandpass')}
  if(busy||s%2===0){hit(t,.055,s%2?.014:busy?.028:.016,7200);if(clave&&busy)hit(t,.035,.07,2100,'bandpass')}if(busy&&(s===0||s===4))note1('sine',95,t,.12,.1,{to:48,a:.002})
 }}
/* the recorded tune. Served, it loops through Web Audio and remembers where it paused. Opened straight from disk
   the file can't be fetched, so a plain audio element plays it */
const rec={buf:null,src:null,gain:null,el:null,at:0,pos:0,wait:0};
function record(on){
 const file=TUNES[tune].file;
 if(on&&location.protocol==='file:'){rec.el=rec.el||Object.assign(new Audio(file),{loop:true});rec.el.volume=phase==='night'?.25:.45;if(rec.el.paused)rec.el.play().catch(()=>{});return}
 if(!on){rec.el?.pause();if(rec.src){rec.pos=(rec.pos+ac.currentTime-rec.at)%rec.buf.duration;rec.src.stop();rec.src=null}return}
 if(!rec.buf){if(performance.now()>rec.wait){rec.wait=performance.now()+8000;fetch(file).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).then(b=>rec.buf=b).catch(()=>{})}return}
 if(!rec.gain){rec.gain=ac.createGain();rec.gain.connect(ac.destination)}
 rec.gain.gain.setTargetAtTime(phase==='night'?.22:.4,ac.currentTime,.12);
 if(!rec.src){const a=ac.createBufferSource();a.buffer=rec.buf;a.loop=true;a.connect(rec.gain);a.start(0,rec.pos);rec.src=a;rec.at=ac.currentTime}
}
/* On the House: twelve seconds of dance floor, the same in both looks. Six voices: kick, snare, hat, bass,
   arpeggio and lead. Sixteen steps to a bar: a drum fill, five bars of groove and a last chord */
const PE=60/140/4,PCH=[[45,[69,72,76]],[45,[69,72,76]],[41,[65,69,72]],[48,[67,72,76]],[43,[67,71,74]],[41,[65,69,72]],[48,[72,76,79]]],
 PL=[[],[81,0,84,81,0,88,86,84],[81,0,84,81,0,89,88,84],[88,0,91,88,0,84,86,88],[86,0,83,86,0,91,89,86],[81,84,88,89,88,86,84,83]];
let pg=null;
function party1(k,t){
 const bar=Math.floor(k/16),s=k%16,[root,ch]=PCH[bar],kick=v=>note1('triangle',165,t,.11,v,{to:44,a:.001}),snare=v=>{hit(t,.13,v,1500);note1('triangle',220,t,.07,v*.5,{to:140,a:.001})};
 if(bar===6){if(!s){kick(.24);hit(t,1.1,.12,6000);note1('triangle',hz(36),t,1.2,.13,{hold:1});note1('pulse',hz(96),t,1.2,.08,{hold:1,vib:7});ch.forEach(m=>note1('square',hz(m),t,1,.03,{hold:1}))}if(s<8)note1('pulse',hz(ch[s%3]+(s>3?12:0)),t,PE*.9,.04,{a:.002});return}
 note1('pulse',hz(ch[s%3]+(s%8>5?12:0)),t,PE*.85,bar?.045:.022+s*.002,{hold:1,a:.002});
 if(!bar){if(!(s%8))kick(.22);if([0,4,8,10,12,13,14,15].includes(s))snare(.05+s*.007);if(s>11)note1('triangle',hz(root+s-12),t,PE*.9,.09,{hold:1,a:.002});return}
 if(!(s%4)){kick(.22);note1('triangle',hz(root+(s===12?7:0)),t,PE*1.8,.13,{hold:1,a:.002})}
 if(s%4===2){snare(.13);note1('triangle',hz(root+12),t,PE*.9,.06,{hold:1,a:.002})}
 if(s%2)hit(t,.035,.045,8000);
 if(!(s%2)&&PL[bar][s/2])note1(bar>3?'square':'pulse',hz(PL[bar][s/2]),t,PE*(PL[bar][s/2+1]?1.8:3.4),bar>3?.075:.11,{hold:1,a:.002,vib:5})}
function dance(q){
 if(!mus)mus=band();
 if(!pg){pg={g:ac.createGain(),k:Math.ceil(q.t/PE),t0:ac.currentTime+.05-q.t};pg.g.gain.value=.85;pg.g.connect(ac.destination)}
 if(Math.abs(ac.currentTime+.05-q.t-pg.t0)>.15)pg.t0=ac.currentTime+.05-q.t;
 const own=mus.g;mus.g=pg.g;while(pg.k<PCH.length*16&&pg.k*PE<q.t+.2){party1(pg.k,Math.max(ac.currentTime,pg.t0+pg.k*PE));pg.k++}mus.g=own}
/* called every frame: schedules a fraction of a second ahead, and simply stops while the game is paused */
function music(){
 if(!ac)return;const on=sm===1&&!paused,file=!!TUNES[tune].file,q=on&&phase==='day'&&D.party;
 /* the party has its own tune: yours waits, and picks up where it was */
 /* she brings her own silence, and the theme plays into it */
 if(on&&vexScene()){record(false);if(mus)mus.g.gain.setTargetAtTime(0,ac.currentTime,.08);return}
 if(q&&q.st==='show'){record(false);if(mus)mus.g.gain.setTargetAtTime(0,ac.currentTime,.04);if(ac.state!=='suspended')dance(q);return}
 if(pg){pg.g.gain.setTargetAtTime(0,ac.currentTime,.05);pg=null}
 if(on&&file){record(true);if(mus)mus.g.gain.setTargetAtTime(0,ac.currentTime,.06);return}record(false);if(!on){if(mus)mus.g.gain.setTargetAtTime(0,ac.currentTime,.06);return}
 if(ac.state==='suspended')return;if(!mus)mus=band();mus.g.gain.setTargetAtTime(phase==='night'?.5:.85,ac.currentTime,.12);
 const E=30/TUNES[tune].bpm;if(mus.at<ac.currentTime)mus.at=ac.currentTime+.06;while(mus.at<ac.currentTime+.22){play1(mus.pos++,mus.at);mus.at+=E}}
const SMN=['Sound off','Music on','Sound only'];
function setSound(n,quiet){sm=n;mute=!n;$('snd').textContent=SMN[n];$('snd').classList.toggle('on',!!n);soundMenu();if(!quiet){snd('ok');try{localStorage.setItem(KEY+'-sound',n);localStorage.setItem(KEY+'-tune',tune)}catch{}}}
function setTune(n){if(n!==tune){if(ac)record(false);tune=n;rec.pos=0;if(mus)mus.pos=0}setSound(1)}
/* the sound menu stays open while you try things, and closes on a tap elsewhere */
const soundMenu=()=>{$('smenu').innerHTML=TUNES.map((u,i)=>`<button data-u="${i}" aria-pressed="${sm===1&&tune===i}"><b>${u.n}</b><small>${u.d}</small></button>`).join('')+`<button data-n="2" aria-pressed="${sm===2}"><b>Sound only</b><small>No music</small></button><button data-n="0" aria-pressed="${!sm}"><b>Sound off</b></button>`};
function openSound(o){const m=$('smenu'),r=$('snd').getBoundingClientRect();m.hidden=!o;$('snd').setAttribute('aria-expanded',o);if(o){m.style.top=r.bottom+6+'px';m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px'}}
$('smenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.u?`[data-u="${b.dataset.u}"]`:`[data-n="${b.dataset.n}"]`;if(b.dataset.u)setTune(+b.dataset.u);else setSound(+b.dataset.n);$('smenu').querySelector(k).focus()});
addEventListener('pointerdown',e=>{if(!$('smenu').hidden&&!e.target.closest?.('#smenu,#snd'))openSound(false)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('smenu').hidden){openSound(false);$('snd').focus()}});addEventListener('resize',()=>openSound(false));
/* browsers only allow sound after a tap, so a remembered setting wakes up with the first one */
addEventListener('pointerdown',()=>{if(!mute){try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}},true);
