/* the swap hint for a bored species: it must change the ingredients and they must like it better. Every station, many burgers */
const fs=require('fs');const G=new Function('document','matchMedia','localStorage',fs.readFileSync(__dirname+'/../2-sim.js','utf8')+';return{get S(){return S},set S(v){S=v},fresh,open4,appeal,winBack,sig,here}')({},()=>({matches:true}),{});
let n=0,none=0,bad=0,r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;
for(let st=0;st<3;st++)for(let t=0;t<600;t++){G.S=G.fresh(true,true,true,true,st,true);G.S.day=1+Math.floor(R()*10);const av=G.open4(G.S.day),l=[...Array(2+Math.floor(R()*5))].map(()=>av[Math.floor(R()*av.length)]),k=G.here().sp[Math.floor(R()*5)];
 G.S.tired[G.sig(k,l)]=.1+R()*.22;const q=G.winBack(k,l);n++;if(!q){none++;continue}if(G.sig(k,q.l)===G.sig(k,l)||G.appeal(k,q.l)<=G.appeal(k,l)||q.l.length>6||q.l.some(i=>!av.includes(i)))bad++}
console.log(bad?'ERR ':'   ','hints',n-none,'of',n,'bored burgers, wrong ones',bad);
