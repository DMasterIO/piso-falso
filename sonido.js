// Conductor con voz, musica y efectos. La voz usa la del equipo si hay una en espanol;
// si no, clips grabados en voz/*.mp3 (varios clips pegados por archivo, ver guion.js).
window.crearSonido=function(aj,alHablar){
"use strict";
let ac=null,bus={},falla=false,detenido=false;
const G=window.GUION||{},mapa=new Map();
for(const [arch,[ks,ls]] of Object.entries(window.VOZ||{})){let o=0;ks.forEach((k,i)=>{mapa.set(k,[arch,o,ls[i]]);o+=ls[i];});}
const pct=(v,d)=>{v=+v;return v>=0?v/100:d;}; // 0 a 100
function inicia(){ // llamar desde un toque
 if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}
  for(const n of["mus","voz","fx"]){bus[n]=ac.createGain();bus[n].connect(ac.destination);}bus.mus.gain.value=0;bus.voz.gain.value=pct(aj().volvoz,1);}
 if(ac.state==="suspended"&&!detenido)ac.resume().catch(()=>{});
 return ac;}

/* archivos */
const bajados=new Map();
function baja(a){if(!bajados.has(a))bajados.set(a,fetch("voz/"+a+".mp3"+(window.VER||"")).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(()=>{bajados.delete(a);return null;}));return bajados.get(a);}
const deco=b=>new Promise(res=>{try{const p=ac.decodeAudioData(b,res,()=>res(null));if(p&&p.catch)p.catch(()=>res(null));}catch(e){res(null);}});
async function clip(k){const m=mapa.get(k);if(!m||!ac)return null;const b=await baja(m[0]);return b?deco(b.slice(m[1],m[1]+m[2])):null;}
const archivos=new Map();
function archivo(a){if(!archivos.has(a))archivos.set(a,baja(a).then(b=>b?deco(b.slice(0)):null));return archivos.get(a);}

/* musica */
const LARGO={sala:20,duelo:120/7,final:160/11};
let suena=null,quiero=null,hablando=false,oyendo=false;
const volumen=()=>pct(aj().musica,.5)*.6*(hablando?.38:oyendo?.3:1);
function ajusta(t){if(ac)bus.mus.gain.setTargetAtTime(volumen(),ac.currentTime,t||.15);}
function apaga(s,t){if(!s)return;s.g.gain.setTargetAtTime(0,ac.currentTime,t/3);try{s.n.stop(ac.currentTime+t*2);}catch(e){}}
async function musica(n){
 if(quiero===n)return;quiero=n;if(!inicia())return;
 if(!n||!pct(aj().musica,.5)){apaga(suena,.5);suena=null;return;}
 const b=await archivo("m_"+n);if(quiero!==n||!b)return;
 apaga(suena,.7);const s=ac.createBufferSource(),g=ac.createGain(),T=LARGO[n];
 s.buffer=b;s.loop=true;s.loopStart=T*.4;s.loopEnd=T*1.4;s.connect(g);g.connect(bus.mus);
 g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(1,ac.currentTime+.8);s.start(0,.05);suena={n:s,g};ajusta();}
function tension(si){if(suena)suena.n.playbackRate.setTargetAtTime(si?1.07:1,ac.currentTime,.5);}
async function cortina(n){if(!inicia()||!aj().sonido)return;const b=await archivo("m_"+n);if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.45;s.connect(g);g.connect(bus.fx);s.start();}

/* efectos */
function tono(f,d,tipo,vol,f2){
 if(!aj().sonido||!inicia())return;
 try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.type=tipo||"triangle";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(bus.fx);o.start(t);o.stop(t+d);}catch(e){}}

/* conductor */
const sint=()=>{try{return window.speechSynthesis||null;}catch(e){return null;}};
const ORDEN=["es-cl","es-419","es-us","es-mx","es-ar","es-co","es-pe","es"];
function vozEquipo(){const s=sint();if(!s||falla)return null;const v=s.getVoices().filter(x=>/^es([-_]|$)/i.test(x.lang));
 const nota=x=>{const l=x.lang.toLowerCase().replace("_","-"),i=ORDEN.findIndex(o=>l.startsWith(o));return(i<0?99:i)-(/natural|google|online/i.test(x.name)?20:0);};
 return v.sort((a,b)=>nota(a)-nota(b))[0]||null;}
try{sint()&&sint().getVoices();}catch(e){}
function modo(){const m=aj().narra;if(m==="no")return"no";if(m!=="grabada"&&vozEquipo())return"equipo";return"grabada";}
let corta=null;
function estado(b){hablando=b;ajusta(b?.08:.35);if(alHablar)alHablar(b);}
function callar(){if(corta){const c=corta;corta=null;c();}}
/* segs: [{k:clave del clip,t:texto}]. Se resuelve cuando termina o cuando lo callan */
/* tono: los concursantes usan la voz grabada mas aguda o mas grave; sin tono habla el conductor */
function narra(segs,tono){
 callar();let m=modo();if(tono&&m==="equipo")m="grabada";segs=(segs||[]).filter(Boolean);
 if(m==="no"||!segs.length||!inicia())return Promise.resolve(false);
 return new Promise(res=>{
  let listo=false,vig=null,nodos=[],utt=null;
  const fin=v=>{if(listo)return;listo=true;clearInterval(vig);if(corta===para)corta=null;estado(false);res(v);};
  const para=()=>{nodos.forEach(n=>{try{n.stop();}catch(e){}});if(utt){utt.onend=utt.onerror=utt.onstart=null;try{sint().cancel();}catch(e){}}fin(false);};
  corta=para;estado(true);
  const graba=async()=>{
   const cs=await Promise.race([Promise.all(segs.map(s=>clip(s.k))),new Promise(r=>setTimeout(()=>r(null),4000))]);
   if(listo)return;const bs=(cs||[]).filter(Boolean);if(!bs.length)return fin(false);
   let t=ac.currentTime+.04;for(const b of bs){const n=ac.createBufferSource();n.buffer=b;if(tono)n.playbackRate.value=tono;n.connect(bus.voz);n.start(t);nodos.push(n);t+=b.duration/(tono||1)+.05;}
   let corre=0,tope=(t-ac.currentTime)*1000+2500;vig=setInterval(()=>{if(detenido)return;corre+=100;if(ac.currentTime>=t||corre>tope)fin(true);},100);};
  if(m==="grabada")return void graba();
  // voz del equipo
  const s=sint(),txt=segs.map(x=>x.t).join(" ").replace(/[«»]/g,"").replace(/\.\.\.(?=\s*$)/,",");let empezo=false,corre=0;
  utt=new SpeechSynthesisUtterance(txt);const v=vozEquipo();utt.voice=v;utt.lang=v.lang;utt.rate=1.06;utt.pitch=1;utt.volume=pct(aj().volvoz,1);
  utt.onstart=()=>{empezo=true;};utt.onend=()=>fin(true);
  const cae=()=>{if(listo)return;falla=true;utt.onend=utt.onerror=null;try{s.cancel();}catch(e){}utt=null;clearInterval(vig);graba();};
  utt.onerror=()=>{empezo?fin(false):cae();};
  vig=setInterval(()=>{if(detenido)return;corre+=100;if(!empezo&&corre>2500)cae();else if(corre>txt.length*130+6000)para();},100);
  try{s.cancel();s.speak(utt);}catch(e){cae();}});}
/* frase del guion, con nombre si la lleva. No repite una variante hasta haber usado las demas */
const usadas={};
function frase(k,n,cual){const v=G[k];if(!v)return null;let i=cual;
 if(i===undefined){let u=usadas[k];if(!u||!u.length){const ant=u&&u.ult;u=usadas[k]=v.map((_,x)=>x);for(let x=u.length-1;x>0;x--){const y=Math.floor(Math.random()*(x+1));[u[x],u[y]]=[u[y],u[x]];}
   if(u.length>1&&u[u.length-1]===ant)u.unshift(u.pop());}
  i=u.pop();u.ult=i;}
 const t=v[i];return t.includes("{n}")?{k:k+"."+i+"."+n,t:t.replace("{n}",n),i}:{k:k+"."+i,t,i};}
function pausar(b){detenido=b;try{if(ac){b?ac.suspend():ac.resume();}}catch(e){}try{const s=sint();if(s&&corta)b?s.pause():s.resume();}catch(e){}}
return{escucha:b=>{oyendo=b;ajusta(.2);},inicia,musica,tension,cortina,tono,narra,callar,frase,pausar,modo,habla:()=>hablando,
 trae:k=>{const m=mapa.get(k);if(m&&ac&&modo()!=="no")baja(m[0]);},
 cambio:()=>{const q=quiero;ajusta();if(ac)bus.voz.gain.value=pct(aj().volvoz,1);if(q&&(!suena)!==!pct(aj().musica,.5)){quiero=null;musica(q);}}};
};
