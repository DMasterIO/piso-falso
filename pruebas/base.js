const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const D=require('path').join(__dirname,'..')+'/';
const V=40;
function micro(w,tipo){const h={act:null,inicios:0,n:0};w.__mic=h;const st=w.setTimeout.bind(w);
 if(tipo==='sr'||tipo==='niega'){w.webkitSpeechRecognition=class{start(){if(this.on)throw 0;this.on=1;h.inicios++;st(()=>{if(!this.on)return;if(tipo==='niega'){this.on=0;this.onerror&&this.onerror({error:'not-allowed'});this.onend&&this.onend();return}h.act=this;this.res=[];this.onstart&&this.onstart()},1)}abort(){if(!this.on)return;this.on=0;if(h.act===this)h.act=null;st(()=>this.onend&&this.onend(),1)}};
  h.di=(t,fin)=>{const r=h.act;if(!r)return false;const x=[{transcript:t}];x.isFinal=fin!==false;if(r.res.length&&!r.res.at(-1).isFinal)r.res.pop();r.res.push(x);r.onresult({resultIndex:r.res.length-1,results:r.res});if(++h.n%7===0){r.on=0;h.act=null;r.onend()}return true};}
 else{let P=[],F=[],E=[],on=false;const d={onPartial:f=>P.push(f),onFinal:f=>F.push(f),onState:f=>E.push(f),start(){h.inicios++;on=true;h.act=d;E.forEach(f=>f({state:'listening'}));return Promise.resolve()},stop(){on=false;h.act=null;E.forEach(f=>f({state:'idle',reason:'stopped'}));return Promise.resolve()}};
  w.claude={use:async n=>n==='dictation'?d:null};let seg='';
  h.di=(t,fin)=>{if(!on)return false;seg=(seg+' '+t).trim();if(++h.n%3===0||fin===true){const s=seg;seg='';F.forEach(f=>f({text:' '+s}))}else P.forEach(f=>f({text:seg}));return true};}}
function abre(ls,au,mi){const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))errs.push(e.message+(e.detail&&e.detail.stack||''));});vc.on('error',e=>errs.push(String(e)));
 let html=fs.readFileSync(D+'index.html','utf8').replace(/\?v=\w+/g,'').replace(/<link[^>]*googleapis[^>]*>|<link[^>]*gstatic[^>]*>/g,'');
 html=html.replace('<script src="preguntas.js"></script>',()=>'<script>'+fs.readFileSync(D+'preguntas.js','utf8')+'</script>');for(const f of ['guion.js','sonido.js','oido.js','juego.js'])html=html.replace('<script src="'+f+'"></script>',()=>'<script>'+fs.readFileSync(D+f,'utf8')+'</script>');
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',virtualConsole:vc,beforeParse(w){const t0=process.hrtime.bigint();w.performance.now=()=>Number(process.hrtime.bigint()-t0)/1e6*V;const si=w.setInterval;w.setInterval=(f,ms)=>si(f,Math.max(2,ms/V));if(au)audio(w,au);if(mi)micro(w,mi);if(ls)w.localStorage.setItem('pisofalso1',JSON.stringify(ls));w.addEventListener('unhandledrejection',e=>errs.push('UNH '+e.reason));}});
 return{w:dom.window,d:dom.window.document,errs,dom};}
const LOG=[];let AU={dichos:0,sin:0,musica:[],solapes:0};
function audio(w,au){const st={k:0};w.__au=st;st.dicho=[];st.clips=0;st.fallas=0;st.mus=0;
 const P=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(v){this.value=v}});
 if(au!=='sinaudio'){w.fetch=async u=>{const f=D+u;if(!fs.existsSync(f)){st.fallas++;return{ok:false}}const b=fs.readFileSync(f);return{ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
 w.AudioContext=class{constructor(){this.state='running';this.destination={}}get currentTime(){return w.performance.now()/1000}createGain(){return{gain:P(),connect(){}}}createOscillator(){return{frequency:P(),connect(){},start(){},stop(){}}}
  createBufferSource(){const n={playbackRate:P(),connect(){},stop(){},start(){if(n.loop)st.mus++;else st.clips++}};return n}
  decodeAudioData(b,ok){const u=new Uint8Array(b);if(u.length<200||u[0]!==0xff||(u[1]&0xe0)!==0xe0){st.fallas++;}setTimeout(()=>ok({duration:b.byteLength/4000}),1)}suspend(){this.state='suspended';return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}};}
 if(au==='equipo'||au==='mudo'){w.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};let cur=null;w.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'x'},{lang:'es-ES',name:'a'},{lang:'es-US',name:'Google'}],cancel(){cur=null},pause(){},resume(){},speak(u){cur=u;if(au==='mudo')return;st.dicho.push(u.text);setTimeout(()=>{if(cur===u){u.onstart&&u.onstart();setTimeout(()=>{if(cur===u)u.onend&&u.onend()},u.text.length*65/V)}},2)}};}}
process.on('unhandledRejection',e=>{console.log('UNHANDLED',e);});
const esp=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>{for(let x=e;x&&x.nodeType===1;x=x.parentElement)if(x.hidden)return false;return !!e;};
const ir=(d,x)=>d.querySelector('#nav [data-ir='+x+']').click();
const pone=(w,d,k,v,z)=>{const e=[...(z||d).querySelectorAll('fieldset[data-aj='+k+'] input')].find(i=>i.value===v);e.checked=true;e.dispatchEvent(new w.Event('change',{bubbles:true}));};
async function juega(inicio,estr,cfg={}){
 const X=abre(cfg.ls,cfg.au,cfg.mi),{w,d,errs}=X;if(cfg.g!==0)global.__d=d;const $=i=>d.getElementById(i),B=w.BANCO;
 const resp=new Map(B.P.map(p=>[p[0],p[1]]));const des=B.D.map(x=>x[0]).concat(B.P.map(p=>p[1]));const e3=new Map();B.E.forEach(e=>e.i.forEach(i=>e3.set(e.t+i[0],i[1])));
 const pist=new Map();B.A.forEach(a=>a.p.forEach(p=>pist.set(p,a.a)));
 const plano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const fir=s=>[...plano(s).toUpperCase()].sort().join('');
 if(inicio.startsWith('p:')){ir(d,'practicar');pone(w,d,'ptipo',inicio.slice(2));$('jPrac').click();}else{pone(w,d,'rol',{jLider:'lider',jRival:'rival',jAzar:'azar'}[inicio]);$('jEmpezar').click();}
 if(cfg.alPartir)cfg.alPartir(X);
 const seen={tipos:{},avisos:[],n:0};let last='';const t0=Date.now();let lastAv='';
 while(!vis($('fin'))){ await esp(4);
  if(Date.now()-t0>(cfg.max||120000)){seen.stuck=$('panel').textContent.slice(0,200)+'|'+$('preg').textContent+'|'+$('voz').textContent;break;}
  if(errs.length)break;
  if(cfg.cada)await cfg.cada(X);
  if(vis($('panel'))){const h=$('panel').querySelector('h2')?.textContent||'';if(h!==lastAv){lastAv=h;seen.avisos.push(h);}
   const b=[...$('panel').querySelectorAll('button')];if(b.length){(b[cfg.b&&b[1]&&/botaste/i.test(h)?1:cfg.salta&&b[1]&&/Cae/.test(h)?1:0]).click();continue;}
   const r=[...$('escena').querySelectorAll('button:not(:disabled)')];if(r.length)r[Math.floor(Math.random()*r.length)].click();continue;}
  if(!vis($('pregunta')))continue;
  if(vis($('bAde'))){if(cfg.ade!==false)$('bAde').click();continue;}
  const tipo=$('qTipo').textContent;
  if(cfg.mi&&cfg.mi!=='niega'&&!/Te escucho|Escuch/.test($('voz').textContent)&&!vis($('diez')))continue;
  const di=t=>w.__mic.di(t);
  if(vis($('opc'))&&cfg.mi&&cfg.mi!=='niega'){const b=[...$('opc').querySelectorAll('button:not(:disabled)')];if(!b.length)continue;const c=e3.get(tipo+$('preg').textContent),a=estr('e3');seen.tipos.e3=(seen.tipos.e3||0)+1;const o=b.map(x=>x.textContent.toLowerCase());if(a==='ok')di('es '+o[c]);else if(a==='mal')di(o[(c+1)%3]);else di('ehh no sé');await esp(12);continue;}
  if(vis($('opc'))){const b=[...$('opc').querySelectorAll('button:not(:disabled)')];if(!b.length)continue;const c=e3.get(tipo+$('preg').textContent);if(c===undefined)errs.push('e3?');const a=estr('e3');seen.tipos.e3=(seen.tipos.e3||0)+1;if(a==='ok')b[c].click();else if(a==='mal')b[(c+1)%3].click();else await esp(30);continue;}
  if(vis($('bSi'))){(estr('juez')==='ok'?$('bSi'):$('bNo')).click();seen.juez=(seen.juez||0)+1;continue;}
  if(vis($('bTengo'))&&cfg.mi&&cfg.mi!=='niega'){let q,a;if(vis($('pistas'))){q=$('pistas').lastElementChild.textContent;a=pist.get(q);}else{q=$('preg').textContent;if(q==='Ordena las letras'){const f=fir([...$('letras').querySelectorAll('.l')].map(x=>x.textContent).join(''));a=des.find(x=>fir(x)===f);}else a=resp.get(q);}
   if(!a)continue;const z=estr('t');seen.hab=(seen.hab||0)+1;if(z==='ok')di(['','creo que es ','ehh el '][seen.hab%3]+a.toLowerCase());else if(z==='paso')di('paso');else di(['no sé','a ver','mmm espera'][seen.hab%3]);await esp(12);continue;}
  if(vis($('bTengo'))){const z=estr('t');if(z==='paso'&&vis($('bPaso')))$('bPaso').click();else if(z==='nada'||z==='mal')await esp(20);else $('bTengo').click();continue;}
  const i=$('inp');if(i.hidden||i.readOnly||!vis(i))continue;
  let q,a;if(vis($('pistas'))){q=$('pistas').lastElementChild.textContent;a=pist.get(q);seen.tipos.ad=(seen.tipos.ad||0)+1;}
  else{q=$('preg').textContent;(seen.qs=seen.qs||new Set()).add(q);if(q==='Ordena las letras'){const f=fir([...$('letras').querySelectorAll('.l')].map(x=>x.textContent).join(''));a=des.find(x=>fir(x)===f);q+=f;if(!a)errs.push('des? '+f);}else a=resp.get(q);}
  if(!a){errs.push('sin resp '+q);break;}
  const z=estr(vis($('pistas'))?'ad':'t');
  if(z==='paso'&&vis($('bPaso'))){$('bPaso').click();seen.pasos=(seen.pasos||0)+1;continue;}
  if(z==='nada'){await esp(20);continue;}
  seen.n++;
  if(z==='mal'){i.value='zzz';i.dispatchEvent(new w.Event('input'));$('form').dispatchEvent(new w.Event('submit',{cancelable:true}));await esp(20);continue;}
  const f=cfg.form||(x=>plano(x).toUpperCase());i.value=f(a);i.dispatchEvent(new w.Event('input'));
  if(!i.readOnly&&cfg.enter)$('form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 }
 const fin=$('fin').textContent.replace(/\s+/g,' ').slice(0,260);
 return{fin,seen,errs,X};}
module.exports={ir,pone,juega,abre,esp,vis};
if(require.main===module)(async()=>{
 const R=(n,r)=>console.log(n,'=>',r.fin,'| malas',r.X.d.querySelectorAll('.lista li').length,JSON.stringify(r.seen.tipos),'pasos',r.seen.pasos||0,'|',r.seen.stuck||'',r.errs.slice(0,2),'\n   ',r.seen.avisos.slice(0,14).join(' > '));
 const ok=()=>'ok',nada=()=>'nada',mal=()=>'mal';const mix=p=>()=>Math.random()<p?'ok':Math.random()<.3?'paso':Math.random()<.5?'mal':'nada';
 const js=[['lider gana','jLider',ok,{}],['lider nada','jLider',nada,{}],['lider mal','jLider',mal,{}],['rival gana','jRival',ok,{salta:true}],['rival nada','jRival',nada,{}],['azar mix','jAzar',mix(.8),{}],
 ['lider paso','jLider',()=>'paso',{}],['retiro','jLider',ok,{b:1,ls:{n:640,aj:{retiro:true}}}],['sin sobres dificil','jLider',mix(.9),{ls:{n:640,aj:{sobres:false,nivel:"2",lectura:"0"}}}],
 ...['normal','desord','entre3','adivina','final'].flatMap(t=>[['P '+t,'p:'+t,ok,{}],['Pmix '+t,'p:'+t,mix(.5),{}]])];
 for(const [n,a,b,c] of js){R(n,await juega(a,b,c));}
 process.exit()})();
