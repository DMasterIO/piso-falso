{
"use strict";
const $=id=>document.getElementById(id);
const B=window.BANCO;
B.E.forEach((e,i)=>{e.id=i;});B.A.forEach((a,i)=>{a.id=i;});
const P=B.P.map((x,i)=>({id:i,q:x[0],a:x[1],v:x[2],t:x[3],d:x[4],h:x[5],x:!!x[6]}));

/* ---------- guardado ---------- */
const CLAVE="pisofalso1";
const base={aj:{nivel:"1",letras:"0.33",lectura:"2",extra:"4",final:"120",pista:true,sobres:true,retiro:false,sonido:true,narra:"auto",musica:"50",volvoz:"100",charla:"2",tele:"0",respondo:"escribir",rol:"lider",ptipo:"normal",ptema:""},
 v:2,n:P.length,vistos:{p:[],d:[],e:[],a:[]},mazo:[],tipos:[],tem:{},malas:[],part:0,finales:0,ganadas:0,mejor:0,duelos:0,mic1:true};
const copia=x=>JSON.parse(JSON.stringify(x));
let M=copia(base);
try{const g=JSON.parse(localStorage.getItem(CLAVE)||"null");
 if(g){if(!g.mic1&&g.aj&&g.aj.respondo==="voz")g.aj.respondo="mic";
  if(!(g.v>=2)){if(g.aj){if("musica"in g.aj)g.aj.musica={"0":"0","1":"50","2":"100"}[g.aj.musica]||"50";g.aj.tele=g.aj.tele?"1":"0";}if(g.vistos)g.vistos.d=[];}
  M=Object.assign(M,g,{v:2,mic1:true,aj:Object.assign({},base.aj,g.aj)});
  // las preguntas nuevas se agregan al final, asi que lo ya visto sigue valiendo
  if(!(g.n<=P.length)||!M.vistos)M.vistos=copia(base.vistos);M.n=P.length;}}catch(e){}
const guardar=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(M));}catch(e){}};
const tele=()=>M.aj.tele==="1";

/* ---------- utiles ---------- */
const az=n=>Math.floor(Math.random()*n);
const uno=a=>a[az(a.length)];
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=az(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const plata=n=>"$"+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,".");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plano=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const norma=s=>plano(s).replace(/[^a-z0-9]+/g," ").trim().replace(/^(el|la|los|las|lo|un|una|unos|unas|es|son|al|a)\s+(?=\S)/,"").replace(/\s+/g,"");
const dist1=(a,b)=>{ // a lo mas un error de tipeo
 if(Math.abs(a.length-b.length)>1)return false;
 let i=0,j=0,e=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}
  if(++e>1)return false;
  if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
 return e+(a.length-i)+(b.length-j)<=1;};
function acierta(txt,lista,flexible){
 const t=norma(txt);if(!t)return false;
 for(const r of lista){const n=norma(r),ns=plano(r).replace(/[^a-z0-9]+/g,"");
  if(t===n||plano(txt).replace(/[^a-z0-9]+/g,"")===ns)return true;
  if(flexible&&n.length>3&&(t+"s"===n||t===n+"s"||t+"es"===n||t===n+"es"))return true;
  if(flexible&&n.length>=7&&!/\d/.test(n)&&dist1(t,n))return true;}
 return false;}

/* ---------- sonido ---------- */
const SON=window.crearSonido(()=>M.aj,b=>$("cond").classList.toggle("habla",b));
const tono=SON.tono,callar=SON.callar,fr=SON.frase;
const son={tic:()=>tono(880,.05,"square",.03),bien:()=>{tono(523,.12);setTimeout(()=>tono(784,.2),90);},mal:()=>tono(180,.22,"sawtooth",.06),
 cae:()=>tono(620,.8,"sawtooth",.1,60),plata:()=>{tono(660,.1);setTimeout(()=>tono(990,.18),80);}};
let S=null,pausado=false;
const modoR=()=>S&&S.mr||M.aj.respondo; // el modo se fija al partir cada pregunta, por si cambia a media partida
const alta=()=>modoR()!=="escribir"; // responde hablando
const OIDO=window.crearOido(b=>{document.documentElement.classList.toggle("oyendo",!!b);SON.escucha(!!b);});
const mic=()=>modoR()==="mic"&&OIDO.sirve()!==false; // lo corrige el microfono; si no, se corrige solo
/* compara como suena, porque el dictado puede escribir "caza" por "casa" */
const suena=s=>norma(s).replace(/h/g,"").replace(/v/g,"b").replace(/z/g,"s").replace(/c(?=[ei])/g,"s").replace(/qu|c/g,"k").replace(/g(?=[ei])/g,"j").replace(/ll/g,"y").replace(/x/g,"s").replace(/([a-z])\1/g,"$1");
function trozos(t,max){const w=t.trim().split(/\s+/),o=[];for(let i=0;i<w.length;i++)for(let k=1;k<=max&&i+k<=w.length;k++)o.push(w.slice(i,i+k).join(" "));return o;}
function dicho(vs,lista,exacto){const max=Math.max(...lista.map(x=>x.split(/[\s-]+/).length))+1,son2=lista.map(suena);
 return vs.some(v=>trozos(v,max).some(g=>acierta(g,lista,!exacto)||son2.includes(suena(g))));}
const dicePaso=vs=>vs.some(v=>/^(yo )?(paso|pasapalabra|paso palabra|paso la pregunta)[.!]?$/.test(plano(v).trim()));
const ROM={XVI:["dieciseis","16"],XIX:["diecinueve","19"],XX:["veinte","20"]};
const alias=set=>set.o.map((o,i)=>{const ot=set.o.filter((_,k)=>k!==i).map(norma).join(" "),l=[o];for(const w of o.split(" ")){if(ROM[w])l.push(...ROM[w]);else if(w.length>3&&!set.o.some((x,k)=>k!==i&&plano(x).split(" ").includes(plano(w))))l.push(w);}return l;});
/* abre el microfono; fn devuelve true si ya resolvio */
function oye(fn){if(!mic())return()=>{};voz("Te escucho.");
 return OIDO.abre((vs,fin)=>{if(pausado)return;if(!fn(vs,fin)){if(SON.habla())return;voz("Escuché: "+vs[0]);if(fin&&vs[0].trim().split(/\s+/).length<4&&Math.random()<.4)SON.narra([fr("noes")]);}});}
/* el parlante no puede responder por ti: si lo que lee el conductor trae la respuesta, se ignora mientras habla */
const delata=q=>SON.habla()&&dicho([q.q,q.h],q.ok,q.x);
/* al acabarse el tiempo espera un momento si todavia hay voz por reconocer */
function agota(fin){let ya=false;return()=>{if(ya)return;ya=true;if(mic()&&OIDO.reciente(1500))setTimeout(fin,1300);else fin();};}

/* ---------- pantallas ---------- */
const PANT=["inicio","practicar","juego","fin","reglas","ajustes"];
function ver(id){for(const p of PANT)$(p).hidden=p!==id;const R=document.documentElement;
 R.classList.toggle("connav",id!=="juego");R.classList.toggle("enjuego",id==="juego");$("nav").hidden=id==="juego";
 $("nav").querySelectorAll("button").forEach(b=>{if(b.dataset.ir===id)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 try{window.scrollTo(0,0);}catch(e){}
 if(id!=="juego"&&id!=="fin"&&!S)SON.musica(null);
 if(id==="inicio")pintaInicio();if(id==="practicar")pintaPractica();if(id==="ajustes")pintaDatos();}
function pintaInicio(){
 $("marcador").innerHTML=M.part?`<span><b>${M.part}</b>${M.part===1?"partida jugada":"partidas jugadas"}</span><span><b>${M.duelos}</b>${M.duelos===1?"duelo ganado":"duelos ganados"}</span><span><b>${M.finales}</b>${M.finales===1?"final":"finales"}</span><span><b>${plata(M.mejor)}</b>mejor premio</span>`:"";
}

/* ---------- sesion cancelable y pausa ---------- */
const FUERA=Symbol("fuera");
function nueva(){if(S)cortar();S={viva:true,rech:new Set(),malas:[],resp:0,buenas:0};pausado=false;return S;}
function cortar(){const s=S;S=null;turnoCharla++;OIDO.apaga();if(!s)return;s.viva=false;callar();for(const r of [...s.rech])r(FUERA);s.rech.clear();}
function espera(monta){ // monta(resolver) devuelve limpieza
 const s=S;return new Promise((res,rej)=>{if(!s||!s.viva)return rej(FUERA);
  let limpia=null,listo=false;
  const fin=f=>v=>{if(listo)return;listo=true;s.rech.delete(r);if(limpia)limpia();f(v);};
  const r=fin(rej);s.rech.add(r);
  limpia=monta(fin(res));if(listo&&limpia)limpia();});}
function reloj(seg,cada){ // descuenta solo si se ve la pagina y no hay pausa
 let queda=seg*1000,ult=performance.now();
 const id=setInterval(()=>{const a=performance.now(),d=Math.min(a-ult,400);ult=a;
  if(pausado||document.hidden)return;
  queda=Math.max(0,queda-d);cada(queda/1000);},50);
 return()=>clearInterval(id);}
// el conductor habla; sigue cuando termina y pasaron al menos ms
async function dice(segs,ms,tono){const p=SON.narra(segs,tono);await Promise.all([pausa(ms||0),espera(ok=>{p.then(ok);return()=>{};})]);}
const pausa=ms=>espera(ok=>reloj(ms/1000,q=>{if(q<=0)ok();}));

/* ---------- nivel de los concursantes: [palabras, castigo por dificultad, entre tres, adivina] */
const NIV={a:[.55,.1,.62,.24],0:[.72,.1,.8,.42],1:[.84,.09,.89,.6],2:[.93,.06,.95,.78],b:[.985,.02,.985,.93]};
const NNIV={a:"muy fácil",0:"fácil",1:"medio",2:"difícil",b:"experto"};
const nivelar=()=>uno(["a","0","1","2","b"]); // el de cada uno, que se usa en "variado"
const niv=p=>NIV[M.aj.nivel==="v"?p.niv:M.aj.nivel]||NIV[1];

/* ---------- eleccion de preguntas ---------- */
/* vistos[k] va de lo mas antiguo a lo mas reciente */
function marca(k,i){const v=M.vistos[k].filter(x=>x!==i);v.push(i);M.vistos[k]=v;guardar();return i;}
/* primero lo que no ha salido; cuando ya salio todo, lo que salio hace mas tiempo */
function frescas(k,l){const v=M.vistos[k],ya=new Set(v),n=l.filter(i=>!ya.has(i));if(n.length)return n;
 const en=new Set(l),o=v.filter(i=>en.has(i));return o.slice(0,Math.max(1,Math.ceil(o.length*.2)));}
function saca(k,lista,filtro){const f=filtro?lista.filter(filtro):lista,ya=new Set(M.vistos[k]);
 return marca(k,uno(frescas(k,f.some(i=>!ya.has(i))||!lista.some(i=>!ya.has(i))?f:lista)));}
const TEMAS=[...new Set(P.map(p=>p.t))].sort((a,b)=>a.localeCompare(b,"es"));
/* clase de pregunta dentro del tema ("es el diminutivo"), para que no salgan siempre las del grupo mas grande */
{const c={};for(const p of P){p.c=p.t+plano(p.q).split(" ").filter(w=>!/\d/.test(w)).slice(0,3).join(" ");c[p.c]=(c[p.c]||0)+1;}for(const p of P)if(c[p.c]<6)p.c=p.t;}
const PORT={};for(const p of P)(PORT[p.t]=PORT[p.t]||[]).push(p.id);
/* mazo de temas: no se repite ninguno hasta que salgan los quince. Cada partida parte con los quince, y primero van los que faltaron en la anterior */
function barajaTemas(){const q=(M.mazo||[]).filter(t=>PORT[t]);M.mazo=[...mezcla(q),...mezcla(TEMAS.filter(t=>!q.includes(t)))];}
function otroTema(){let m=(M.mazo||[]).filter(t=>PORT[t]);
 if(!m.length){m=mezcla(TEMAS);if(m[0]===M.ult)m.push(m.shift());}
 M.ult=m.shift();M.mazo=m;return M.ult;}
function pregNormal(n,tema){
 const d=n<2?1:n<5?2:3,l=PORT[tema||otroTema()],ya=new Set(M.vistos.p),nu=l.filter(i=>!ya.has(i));
 let c=null;for(const f of[x=>x===d,x=>Math.abs(x-d)===1,()=>true]){const z=nu.filter(i=>f(P[i].d));if(z.length){c=z;break;}}
 if(!c)c=frescas("p",l);
 const g={};for(const i of c)(g[P[i].c]=g[P[i].c]||[]).push(i);
 const ks=Object.keys(g),w=ks.map(k=>Math.sqrt(g[k].length));let x=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while(j<ks.length-1&&(x-=w[j])>0)j++;
 return deP(P[marca("p",uno(g[ks[j]]))]);}
/* aciertos por tema */
function cuenta(q,ok){if(!q.p)return;const t=M.tem[q.p.t]||(M.tem[q.p.t]=[0,0]);t[1]++;if(ok)t[0]++;}
const deP=p=>({tipo:"normal",q:p.q,a:p.a,ok:[p.a,...p.v],x:p.x,h:p.h,d:p.d,p,kq:{k:"q"+p.id,t:p.q},kh:{k:"h"+p.id,t:p.h},ka:{k:"a"+p.id,t:p.a+"."}});
const DES=B.D.map((x,i)=>({a:x[0],h:x[1],ka:"da"+i,kh:"dh"+i}));
{const ya=new Set(DES.map(x=>norma(x.a)));const firma=s=>[...norma(s)].sort().join("");const fs=new Set(DES.map(x=>firma(x.a)));
 for(const p of P){if(!p.x&&/^[a-záéíóúüñ]{5,9}$/i.test(p.a)&&["Lenguaje","Naturaleza","Cocina","Chilenismos","Ciencia"].includes(p.t)&&!ya.has(norma(p.a))&&!fs.has(firma(p.a))&&!/s$/.test(p.a)){ya.add(norma(p.a));fs.add(firma(p.a));DES.push({a:p.a,h:p.q,ka:"a"+p.id,kh:"q"+p.id});}}}
// palabras que tambien salen con las mismas letras: valen igual
const GEMELAS=B.G||{};
const juego_letras=s=>[...plano(s).replace(/[^a-z0-9]/g,"")].sort().join("");
function pregDes(n){
 const x=DES[saca("d",DES.map((_,i)=>i),i=>n<3?DES[i].a.length<=7:DES[i].a.length>=6)];
 const L=[...x.a.toUpperCase().replace(/[ÁÉÍÓÚ]/g,c=>({"Á":"A","É":"E","Í":"I","Ó":"O","Ú":"U"}[c]))];let m;do m=mezcla(L);while(m.join("")===L.join(""));
 return{tipo:"desord",q:"Ordena las letras",a:x.a,ok:[x.a,...(GEMELAS[plano(x.a)]||[])],h:x.h,d:n<3?1:2,letras:m,kq:fr("ordena"),kh:{k:x.kh,t:x.h},ka:{k:x.ka,t:x.a+"."}};}
function patron(a){ // que letras quedan a la vista
 const pr=+M.aj.letras,out=[];
 for(const w of a.split(" ")){const cs=[...w],idx=cs.map((c,i)=>i).filter(i=>/[\p{L}\d]/u.test(cs[i]));
  const cand=mezcla(idx.slice(1));let k=Math.round(idx.length*pr);if(idx.length<=3)k=idx.length===3?1:0;
  const fij=new Set(cand.slice(0,k));
  out.push(cs.map((c,i)=>({c,fija:fij.has(i)||!/[\p{L}\d]/u.test(c)})));}
 return out;}

/* ---------- pinta pregunta ---------- */
let L=null; // letras activas
function pintaLetras(q){
 const z=$("letras");z.innerHTML="";L=null;
 if(q.tipo==="desord"){z.style.setProperty("--n",q.letras.length);
  z.innerHTML='<div class="pal">'+q.letras.map(c=>`<span class="l fija">${c}</span>`).join("")+"</div>";
  L={des:true,c:q.letras,el:[...z.querySelectorAll(".l")]};}
 else if(q.tipo==="normal"){q.pat=q.pat||patron(q.a);z.style.setProperty("--n",Math.max(...q.pat.map(w=>w.length)));
  z.innerHTML=q.pat.map(w=>'<div class="pal">'+w.map(x=>`<span class="l${x.fija?" fija":""}">${x.fija?esc(x.c):""}</span>`).join("")+"</div>").join("");
  const f=q.pat.flat();L={f,el:[...z.querySelectorAll(".l")]};}}
function eco(txt){ // muestra lo escrito en los cuadros
 if(!L)return;const t=[...plano(txt).replace(/[^a-z0-9]/g,"")];
 if(L.des){const r=t.slice();L.c.forEach((c,i)=>{const k=r.indexOf(plano(c));if(k>=0)r.splice(k,1);L.el[i].classList.toggle("usada",k>=0);});return;}
 let i=0;L.f.forEach((x,j)=>{if(!/[\p{L}\d]/u.test(x.c))return;const c=t[i++];if(!x.fija)L.el[j].textContent=c||"";});}
function revela(q,bien){
 if(!L)return;
 if(L.des)$("letras").innerHTML='<div class="pal">'+[...q.a].map(c=>`<span class="l ${bien?"bien":"mal"}">${esc(c)}</span>`).join("")+"</div>";
 else L.f.forEach((x,j)=>{L.el[j].textContent=x.c;if(!x.fija)L.el[j].classList.add(bien?"bien":"mal");});}
function pintaTiempo(q,tot){
 const f=Math.max(0,Math.min(1,q/tot));$("tiempo").style.setProperty("--q",f);
 $("seg").textContent=q>=60?Math.floor(q/60)+":"+String(Math.floor(q%60)).padStart(2,"0"):q>=10?Math.ceil(q):q.toFixed(1).replace(".",",");
 $("tiempo").classList.toggle("poco",f<.34);
 const t=document.querySelector(".puesto.turno .piso");if(t)t.style.setProperty("--ab",1-f);}
/* los concursantes hablan: globo sobre su cabeza y voz con su propio tono */
function globo(p,t){document.querySelectorAll(".globo").forEach(e=>e.remove());const e=p&&t&&puesto(p);if(!e)return;const g=document.createElement("span");g.className="globo";g.textContent=t;e.append(g);}
const largo=t=>SON.modo()==="no"?500+45*t.length:Math.min(900,200+20*t.length); // lo minimo que se queda en pantalla
async function habla(p,seg,ms){if(!seg)return;globo(p,seg.t.replace(/^[a-zñáéíóú]/,c=>c.toUpperCase()));await dice([seg],Math.max(ms||0,largo(seg.t)),p.tono);}
async function comenta(seg,ms){if(!seg)return;voz(seg.t);await dice([seg],Math.max(ms||0,largo(seg.t)));}
const azar=x=>Math.random()<x;
/* cuanto conversan los concursantes: 1 poco, 2 harto, 3 sin parar */
const ganas=()=>({1:.4,2:1,3:1.5})[M.aj.charla]||1;
const quiza=(x,f)=>azar(Math.min(.97,x*ganas()))?f():Promise.resolve();
const alguien=(k,l,x)=>{const c=l.filter(p=>p&&!p.human);return c.length&&azar(Math.min(.97,x*ganas()))?[c[az(c.length)],k]:null;}; // [persona, clave]
const dichoPor=a=>a?[a[0],cr(a[1])]:[null,null];
const cr=(k,p)=>fr("r_"+k+(k==="piensa"?"_"+(p.genio||"t"):""));
/* conversacion mientras hay un aviso en pantalla: [persona o null, frase]. Se corta al tocar el boton */
let turnoCharla=0;
function charla(l){const yo=++turnoCharla;(async()=>{for(const [p,seg] of l){if(yo!==turnoCharla)return;if(!seg)continue;const d=$("dial");
  if(d)d.innerHTML=`<b>${p?esc(p.nom):"Conductor"}:</b> ${esc(seg.t)}`;if(p)await habla(p,seg);else await dice([seg],SON.modo()==="no"&&d?largo(seg.t):0);}})().catch(e=>{if(e!==FUERA)throw e;});}
function voz(t,c){const v=$("voz");v.textContent=t||"";v.className=c||"";}
function modo(m){$("pregunta").hidden=m!=="p";$("panel").hidden=m!=="x";}
const inp=$("inp");
function campo(activo,ph){const v=alta();inp.readOnly=!activo;inp.placeholder=ph||"";inp.value="";inp.hidden=v;$("bOk").disabled=!activo;$("bOk").hidden=v||!activo;$("bTengo").hidden=!(v&&activo);$("bSi").hidden=$("bNo").hidden=true;}
const enfoca=()=>{const e=alta()?$("bTengo"):inp;if(!e.hidden)e.focus({preventScroll:true});};
/* en voz alta: se muestra la respuesta y la persona dice si acerto */
async function juzga(ka){
 $("bTengo").hidden=$("bPaso").hidden=true;$("bSi").hidden=$("bNo").hidden=false;$("bSi").focus({preventScroll:true});
 voz("Era "+ka.t+" ¿La dijiste?");SON.narra([fr("es"),ka]);
 const b=await espera(ok=>{const s=()=>ok(true),n=()=>ok(false);$("bSi").addEventListener("click",s);$("bNo").addEventListener("click",n);return()=>{$("bSi").removeEventListener("click",s);$("bNo").removeEventListener("click",n);};});
 callar();$("bSi").hidden=$("bNo").hidden=true;return b;}

const NTIPO={normal:"Palabra a medias",desord:"Letras revueltas",entre3:"Una de tres",adivina:"Pista a pista",sinayuda:"A secas",final:"Juego final"};
const COMO={normal:"Escribe la palabra completa. Puedes intentarlo las veces que quieras mientras haya tiempo.",
 desord:"Ordena las letras y escribe la palabra. Puedes intentarlo las veces que quieras.",
 entre3:"Las tres opciones son las mismas todo el duelo. Hay 5 segundos por respuesta y un solo intento.",
 adivina:"Se turnan las pistas. Tienes un solo intento por pista. Gana quien descubra la respuesta.",
 sinayuda:"Es igual que Palabra a medias, pero el conductor no da pistas."};
const COMOM={normal:"Di la palabra en voz alta cuando termine la pregunta. Puedes intentarlo las veces que quieras. Para pasar, di «paso».",desord:"Ordena las letras y di la palabra en voz alta.",
 entre3:"Di una de las tres opciones, o tócala. Hay 5 segundos por respuesta.",adivina:"Se turnan las pistas. Si la sabes, dila en voz alta. Gana quien descubra la respuesta."};
const COMOV={normal:"Di la palabra en voz alta, toca «¡La tengo!» y marca si acertaste.",desord:"Ordena las letras, di la palabra en voz alta, toca «¡La tengo!» y marca si acertaste.",
 adivina:"Se turnan las pistas. Si la sabes, dila, toca «¡La tengo!» y marca si acertaste. Si no era, gana tu rival."};
const como=t=>mic()&&COMOM[t==="sinayuda"?"normal":t]?COMOM[t==="sinayuda"?"normal":t]+(t==="sinayuda"?" El conductor no da pistas.":""):alta()&&COMOV[t==="sinayuda"?"normal":t]?COMOV[t==="sinayuda"?"normal":t]+(t==="sinayuda"?" El conductor no da pistas.":""):COMO[t];

/* Una pregunta de texto. Devuelve {r:"ok"|"paso"|"tiempo"|"mal",dijo,seg}; "mal" solo en voz alta */
async function preguntar(j,q,seg,o){
 o=o||{};S.mr=M.aj.respondo;modo("p");
 $("diez").hidden=$("pistas").hidden=$("opc").hidden=true;$("form").hidden=false;$("preg").hidden=false;$("preg").className="";
 $("qTurno").textContent=j.human?(o.rebote?"Rebote para ti":"Tu turno"):"Responde "+j.nom;$("qTipo").textContent=o.rotulo||"";
 $("preg").textContent=q.q;pintaLetras(q);voz(o.dice||"");pintaTiempo(seg,seg);turno(j);
 $("bPaso").hidden=!(j.human&&o.paso);$("bAde").hidden=!!j.human;SON.tension(false);
 const narra=SON.modo()!=="no"&&!o.rebote;let leido=o.rebote||!narra;
 if(narra){$("seg").textContent="Escucha";SON.narra([o.solo?o.intro||null:o.primera?fr(j.human?"primera_tu":"primera",j.nom):fr(j.human?"turno_tu":"turno",j.nom),q.kq]).then(()=>{leido=true;});}
 if(j.human){
  campo(true,"Escribe tu respuesta");enfoca();
  let ultimo="",t0=0;const lec=narra||o.rebote?0:+M.aj.lectura;
  const r=await espera(ok=>{
   let stop=null,pi=false,ani=azar(mic()?.15:.4),pica=!o.solo&&azar(.6*ganas())?9+Math.random()*4:0,apu=azar(mic()?.4:.7),ant=99,arr=null,cierra=null;const agotado=agota(()=>ok({r:"tiempo"}));
   const arranca=()=>{arr=null;cierra=oye(vs=>{if(delata(q))return;ultimo=vs[0];if(dicho(vs,q.ok,q.x)){ok({r:"ok"});return true;}if(o.paso&&dicePaso(vs)){ok({r:"paso"});return true;}});stop=reloj(seg,x=>{t0=seg-x;pintaTiempo(x,seg);
     if(x<=10&&Math.ceil(x)<ant&&x>0){if(ant===99)SON.tension(true);ant=Math.ceil(x);son.tic();}
     if(ani&&x<seg-8){ani=false;if(x>17&&!SON.habla())SON.narra([fr("anima")]);}
     if(pica&&seg-x>=pica&&!SON.habla()){pica=0;const ot=D&&D.find(p=>p!==j&&!p.human);if(ot){const f=cr("pica");globo(ot,f.t);if(!mic())SON.narra([f],ot.tono);setTimeout(()=>{const g=document.querySelector(".globo");if(g&&g.textContent===f.t)globo();},3500);}}
     if(apu&&x<=9.8){apu=false;if(!SON.habla())SON.narra([fr("apura_tu")]);}
     if(!pi&&o.pista&&x<=15&&M.aj.pista){pi=true;voz("Pista: "+q.h);SON.narra([fr("pista"),q.kh]);}
     if(x<=0)agotado();});};
   if(lec||!leido){if(lec)$("seg").textContent="Lee";arr=reloj(lec,x=>{if(x<=0&&leido){arr();arranca();}});}else arranca();
   const prueba=enter=>{const t=inp.value;if(t.trim())ultimo=t.trim();
     if(acierta(t,q.ok,enter&&!q.x))ok({r:"ok"});
     else if(enter&&t.trim()){voz(q.tipo==="desord"&&juego_letras(t)===juego_letras(q.a)?"«"+t.trim()+"» usa las mismas letras, pero buscamos otra.":"«"+t.trim()+"» no es. Sigue intentando.","no");son.mal();sacude();if(!SON.habla())SON.narra([fr(cerca(t,q.ok)?"casi":"noes")]);inp.value="";eco("");}};
   const e1=()=>{eco(inp.value);prueba(false);},e2=e=>{e.preventDefault();prueba(true);inp.focus({preventScroll:true});},e3=()=>ok({r:"paso"}),e4=()=>ok({r:"tengo"});
   inp.addEventListener("input",e1);$("form").addEventListener("submit",e2);$("bPaso").addEventListener("click",e3);$("bTengo").addEventListener("click",e4);
   return()=>{if(cierra)cierra();if(arr)arr();if(stop)stop();inp.removeEventListener("input",e1);$("form").removeEventListener("submit",e2);$("bPaso").removeEventListener("click",e3);$("bTengo").removeEventListener("click",e4);};});
  r.dijo=ultimo;r.seg=t0;callar();SON.tension(false);
  if(r.r==="tengo"){revela(q,true);r.r=await juzga(q.ka)?"ok":"mal";}
  campo(false);$("bPaso").hidden=true;
  S.resp++;cuenta(q,r.r==="ok");if(r.r==="ok"){S.buenas++;S.tsum=(S.tsum||0)+t0;guardar();}else{S.racha=0;anota(q,r);}
  return r;}
 // rival simulado: piensa en voz alta, prueba, conversa y el conductor lo apura
 campo(false,"Responde "+j.nom);
 const N=niv(j),p=Math.max(.12,N[0]-(q.d-1)*N[1]-(o.n||0)*N[1]/8-(o.rebote?N[1]*2.6:0));
 const sabe=Math.random()<p,malas=q.p?equivocadas(q.p):[];const G1=ganas(),t=sabe?(G1<1?2.5:4.5)+Math.random()*Math.min(G1<1?11:12,seg-8):seg;
 const plan=[],pon=(x,f,r)=>plan.push({t:x,f,r});
 const prueba=async()=>{const w=malas.pop();
  if(w){if(azar(.5))await habla(j,cr("duda"));eco(w.t);await habla(j,w,500);son.mal();await comenta(azar(.6)?fr("noes_n",j.nom):fr("noes"));eco("");await quiza(.65,()=>habla(j,cr("fallo")));}
  else{await habla(j,cr("duda"));}};
 const conversa=async()=>{const d=cr("di_r");await habla(j,d);await comenta(fr("di_c",null,d.i));await quiza(.35,()=>habla(j,cr("ret")));};
 const apura=()=>comenta(fr("apura",j.nom));
 pon(.8+Math.random(),()=>habla(j,cr("piensa",j)));
 if(sabe){if(t>6){const a=azar(j.genio==="h"?.75:.5)?conversa:malas.length?prueba:conversa;pon(3.2,azar(G1)?a:apura);if(t>12)pon(8.5,a===conversa&&malas.length?prueba:conversa);}
  pon(t,async()=>{await quiza(.55,()=>habla(j,cr("sabe")));eco(q.a);await habla(j,q.ka,500);},"ok");}
 else if(o.paso){const x=6+Math.random()*7;if(azar(.85*G1))pon(3.5,azar(.5)&&malas.length?prueba:conversa);pon(x,()=>habla(j,cr("paso")),"paso");}
 else{pon(3+Math.random()*2,malas.length?prueba:conversa);pon(seg*.33,G1<1?apura:conversa);pon(seg*.42,apura);
  if(o.pista&&M.aj.pista)pon(seg-15,()=>{voz("Pista: "+q.h);return dice([fr("pista"),q.kh],largo(q.h));});
  if(seg>25)pon(seg-10,malas.length?prueba:azar(.5)?conversa:()=>habla(j,cr("nose")));pon(seg-4,()=>habla(j,cr("nose")));}
 const r=await actua(seg,()=>leido,plan,sabe?"ok":"tiempo",()=>azar(.5)?habla(j,cr("mmm")):azar(.6)?habla(j,cr("piensa",j)):apura());
 $("bAde").hidden=true;callar();return r;}
/* lleva el turno de un concursante: hace cada cosa del plan cuando le toca y no deja silencios largos. Devuelve {r, dijo: si alcanzo a decir la respuesta} */
function actua(seg,leido,plan,final,relleno){plan.sort((a,b)=>a.t-b.t);
 return espera(ok=>{let stop=null,arr=null,ocupado=false,ult=0;const salta=()=>ok({r:final});
  const arranca=()=>{arr=null;stop=reloj(seg,x=>{pintaTiempo(x,seg);const t=seg-x;if(ocupado){ult=t;return;}
    if(relleno&&t-ult>(ganas()<1?4.5:ganas()>1?1.6:2.6)&&x>3&&!(plan.length&&plan[0].t-t<1.6))plan.unshift({t,f:relleno});
    if(plan.length&&seg-x>=plan[0].t){const e=plan.shift();ocupado=true;if(e.r&&stop){stop();}
     e.f().then(()=>{ocupado=false;if(e.r)ok({r:e.r,dijo:true});},err=>{if(err!==FUERA)throw err;});}
    else if(x<=0)ok({r:final});});};
  if(leido())arranca();else arr=reloj(0,()=>{if(leido()){arr();arranca();}});
  $("bAde").addEventListener("click",salta);return()=>{if(arr)arr();if(stop)stop();$("bAde").removeEventListener("click",salta);};});}
/* respuestas equivocadas creibles: de preguntas que piden lo mismo ("Es la capital de", "Autor de", "Resultado de") */
const MISMA=/^es la (capital|moneda|ciencia)|^es el (elemento|lugar)|^resultado de|^cantidad de|^es la persona/;
const PARECE={};{for(const x of P){const l=plano(x.q),k=MISMA.test(l)?x.c+(/^(resultado|cantidad)/.test(l)?"#":""):x.x||x.c!==x.t||/^es /.test(l)?"":x.t+l.split(" ")[0];if(k&&!/\.\.\.$/.test(x.q)){(PARECE[k]=PARECE[k]||[]).push(x);x.k=k;}}}
const COMUN=/^(el|la|los|las|en|un|una|lo|se|dos|que|es|asi|a|al|por|si|le)$/;
function equivocadas(x){const g=x.k&&!COMUN.test(plano(x.q).split(" ")[0].replace(/^es$/,""))?PARECE[x.k]:null;if(!g)return[];
 const L=norma(x.a).length,ok=[x.a,...x.v],c=g.filter(y=>y!==x&&y.a.length<24&&!dicho([y.a],ok)&&!dicho([x.a],[y.a,...y.v])&&!plano(x.q).includes(plano(y.a)));
 c.sort((a,b)=>Math.abs(norma(a.a).length-L)-Math.abs(norma(b.a).length-L));const v=new Set(),u=[];for(const y of mezcla(c.slice(0,10)))if(!v.has(norma(y.a))){v.add(norma(y.a));u.push({k:"a"+y.id,t:y.a+"."});}return u.slice(0,3);}
/* como celebra el conductor un acierto tuyo */
function elogio(r,seg){const n=S.racha=(S.racha||0)+1;if([3,5,8].includes(n))return fr("racha"+n);if(r&&seg&&r.seg>seg-3.5)return fr("justo");if(r&&r.seg>0&&r.seg<3.5&&azar(.6))return fr("rapido");return fr("bien_tu");}
const cerca=(t,l)=>l.some(x=>{const a=norma(t),b=norma(x);if(b.length<5||Math.abs(a.length-b.length)>2)return false;const m=Array.from({length:a.length+1},(_,i)=>[i]);for(let k=1;k<=b.length;k++)m[0][k]=k;for(let i=1;i<=a.length;i++)for(let k=1;k<=b.length;k++)m[i][k]=Math.min(m[i-1][k]+1,m[i][k-1]+1,m[i-1][k-1]+(a[i-1]===b[k-1]?0:1));return m[a.length][b.length]<=2;});
function sacude(){const c=$("form");c.classList.remove("tiembla");void c.offsetWidth;c.classList.add("tiembla");}
function anota(q,r){S.malas.push({q:q.tipo==="desord"?NTIPO.desord+": "+q.letras.join(" "):q.q,a:q.a,dijo:r.dijo||"",r:r.r});
 if(q.p){M.malas=M.malas.filter(x=>x!==q.q);M.malas.push(q.q);if(M.malas.length>150)M.malas.shift();guardar();}}

/* Entre tres: opciones tocables */
async function tres(j,set,it,seg,o){
 S.mr=M.aj.respondo;
 modo("p");$("diez").hidden=$("pistas").hidden=true;$("form").hidden=!!j.human;inp.hidden=true;$("bOk").hidden=$("bTengo").hidden=$("bSi").hidden=$("bNo").hidden=true;$("opc").hidden=false;$("letras").innerHTML="";L=null;
 $("preg").hidden=false;$("preg").className="";
 $("qTurno").textContent=j.human?(o.rebote?"Rebote para ti":"Tu turno"):"Responde "+j.nom;$("qTipo").textContent=set.t;
 $("preg").textContent=it[0];voz(o.dice||"");turno(j);$("bPaso").hidden=true;$("bAde").hidden=!!j.human;
 $("opc").innerHTML=set.o.map((x,i)=>`<button type="button" data-i="${i}" ${j.human?"":"disabled"}>${esc(x)}</button>`).join("");
 const bs=[...$("opc").children];let t0=0,leido=!!o.rebote||SON.modo()==="no";pintaTiempo(seg,seg);
 if(!leido){$("seg").textContent="Escucha";SON.narra([o.solo?null:fr(j.human?"turno_tu":"turno",j.nom),{k:"e"+set.id+"."+set.i.indexOf(it),t:it[0]+"."}]).then(()=>{leido=true;});}
 const p=niv(j)[2],sabe=Math.random()<p;let r;
 if(!j.human){const i=sabe?it[1]:(it[1]+1+az(2))%3;r=await actua(seg,()=>leido,[{t:.9+Math.random()*2,r:sabe?"ok":"mal",f:async()=>{await quiza(.5,()=>habla(j,cr("rapido")));bs[i].classList.add("elige");await habla(j,eoK(set,i),400);}}],sabe?"ok":"mal");r.i=i;}
 else r=await espera(ok=>{
  let stop=null,arr=null,cierra=null;const al=alias(set),agotado=agota(()=>ok({r:"tiempo",i:-1}));
  const arranca=()=>{arr=null;cierra=oye(vs=>{for(const v of vs){const c=al.map((l,i)=>dicho([v],l,true)?i:-1).filter(i=>i>=0);if(c.length===1){ok({r:c[0]===it[1]?"ok":"mal",i:c[0]});return true;}}});stop=reloj(seg,x=>{t0=seg-x;pintaTiempo(x,seg);if(x<=0)agotado();});};
  if(leido)arranca();else arr=reloj(0,()=>{if(leido){arr();arranca();}});
  const cl=e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const i=+b.dataset.i;ok({r:i===it[1]?"ok":"mal",i});};
  $("opc").addEventListener("click",cl);
  return()=>{if(cierra)cierra();if(arr)arr();if(stop)stop();$("opc").removeEventListener("click",cl);};});
 $("bAde").hidden=true;callar();bs.forEach((b,i)=>{b.disabled=true;if(i===r.i&&r.r!=="ok")b.classList.add("mal");});
 if(r.r==="ok"||!o.oculta)bs[it[1]].classList.add("bien");
 if(j.human){S.resp++;r.seg=t0;if(r.r==="ok"){S.buenas++;S.tsum=(S.tsum||0)+t0;}else S.racha=0,S.malas.push({q:set.t+" "+it[0],a:set.o[it[1]],dijo:r.i>=0?set.o[r.i]:"",r:r.r});}
 return r;}

/* Adivina: una pista. "quema": en voz alta, pidio la respuesta y no era */
async function unaPista(j,A,k,seg){
 S.mr=M.aj.respondo;
 modo("p");$("diez").hidden=$("opc").hidden=true;$("preg").hidden=true;$("pistas").hidden=false;$("form").hidden=false;$("letras").innerHTML="";L=null;
 $("qTurno").textContent=j.human?"Tu turno, pista "+(k+1)+" de "+A.p.length:"Responde "+j.nom;$("qTipo").textContent="Categoría: "+A.c.toLowerCase();
 $("pistas").innerHTML=A.p.slice(Math.max(0,k-(tele()?2:4)),k+1).map(x=>`<li>${esc(x)}</li>`).join("");
 turno(j);$("bPaso").hidden=true;$("bAde").hidden=!!j.human;const lista=[A.a,...A.v];let leido=SON.modo()==="no";
 const s=j.human&&!alta()?seg+ +M.aj.extra:seg;pintaTiempo(s,s);
 if(!leido){$("seg").textContent="Escucha";SON.narra([{k:"ap"+A.id+"."+k,t:A.p[k]+"."}]).then(()=>{leido=true;});}
 const conReloj=(cada,al)=>{let stop=null,arr=null;const va=()=>{arr=null;if(al)al();stop=reloj(s,cada);};if(leido)va();else arr=reloj(0,()=>{if(leido){arr();va();}});return()=>{if(arr)arr();if(stop)stop();};};
 if(j.human){campo(true,"Un solo intento");enfoca();voz("");
  const r=await espera(ok=>{let ant=99,cierra=null,oido="";const agotado=agota(()=>ok({r:acierta(inp.value,lista,true)?"ok":"tiempo",dijo:inp.value.trim()||oido}));
   const stop=conReloj(x=>{pintaTiempo(x,s);if(x<=3&&Math.ceil(x)<ant&&x>0){ant=Math.ceil(x);son.tic();}if(x<=0)agotado();},()=>{cierra=oye(vs=>{oido=vs[0];if(dicho(vs,lista)){ok({r:"ok",dijo:oido});return true;}});});
   const e1=()=>{if(acierta(inp.value,lista,false))ok({r:"ok",dijo:inp.value});};
   const e2=e=>{e.preventDefault();const t=inp.value.trim();if(t)ok({r:acierta(t,lista,true)?"ok":"mal",dijo:t});};
   const e4=()=>ok({r:"tengo",dijo:""});
   inp.addEventListener("input",e1);$("form").addEventListener("submit",e2);$("bTengo").addEventListener("click",e4);
   return()=>{if(cierra)cierra();stop();inp.removeEventListener("input",e1);$("form").removeEventListener("submit",e2);$("bTengo").removeEventListener("click",e4);};});
  callar();if(r.r==="tengo")r.r=await juzga({k:"ar"+A.id,t:A.a+"."})?"ok":"quema";
  campo(false);return r;}
 campo(false,"Responde "+j.nom);
 const f=(k+1)/A.p.length,p=niv(j)[3]*f*f,sabe=Math.random()<p,otra=B.A.filter(x=>x.c===A.c&&x!==A&&!A.p.slice(0,k+1).some(y=>plano(y).includes(plano(x.a)))),w=!sabe&&azar(.45)&&otra.length?uno(otra):null;
 const r=await actua(seg,()=>leido,[{t:1+Math.random()*2,r:sabe?"ok":"mal",f:async()=>{if(sabe){await quiza(.6,()=>habla(j,cr("sabe")));await habla(j,{k:"ar"+A.id,t:A.a+"."},400);}
   else if(w){await habla(j,{k:"ar"+w.id,t:"¿"+w.a+"?"},400);await comenta(fr("noes"));}else await habla(j,cr("noad"),500);}}],sabe?"ok":"mal");
 $("bAde").hidden=true;callar();return r;}

/* ---------- personas ---------- */
/* nombre, ciudad y como se ve: piel, pelo, ropa, peinado, 1 lentes, 1 barba */
const GENTE=[["Rosa","Curicó",0,2,0,2,1,0],["Marcelo","Quilpué",1,1,1,4,0,1],["Yasna","La Florida",2,4,6,1,0,0],["Eduardo","Osorno",0,2,5,0,1,0],["Javiera","Maipú",4,1,3,1,0,0],["Lorenzo","Iquique",2,0,2,0,0,1],["Ximena","Talca",1,5,7,3,0,0],["Bastián","Puente Alto",1,0,4,5,0,0],["Gladys","San Fernando",4,2,3,5,1,0],["Ignacio","Ñuñoa",0,1,7,0,0,0],["Carolina","Coquimbo",2,0,1,2,0,0],["Hernán","Temuco",1,2,0,4,1,0],["Paola","Los Ángeles",3,4,5,5,0,0],["Matías","Antofagasta",0,3,6,0,0,1],["Elena","Valdivia",4,5,2,3,0,0],["Sergio","Melipilla",2,2,4,4,0,1]];
const PIEL=["#F1C9A5","#D9A27A","#B97A56","#8D5638","#F6D7BD"],PELO=["#2A1B16","#5B3A22","#8A8F92","#C98B3C","#151515","#7A2E1D"],ROPA=["#FF4B3E","#FFD23F","#fff","#7A3E9D","#F58A07","#1F4E9E","#D6336C","#9BD770"];
function dibujo(p){
 const {pi,pe,ro,es}=p.f,rulo=(l)=>l.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
 const atras=es===1?`<path d="M20 60V30Q20 9 40 9t20 21v30z" fill="${pe}"/>`:es===5?`<g fill="${pe}">${rulo([[21,34,7],[59,34,7],[20,24,8],[60,24,8]])}</g>`:es===3?`<path d="M20 48V30Q20 9 40 9t20 21v18z" fill="${pe}"/>`:"";
 const cab=[
  `<path d="M22 32q-2-22 18-22t18 22q-3-9-9-12-9 3-19 0-6 4-8 12z" fill="${pe}"/>`,
  `<path d="M22 34q-2-24 18-24t18 24q-3-9-13-14-8 9-23 14z" fill="${pe}"/>`,
  `<circle cx="40" cy="8" r="7" fill="${pe}"/><path d="M22 32q-1-21 18-21t18 21q-6-12-18-12t-18 12z" fill="${pe}"/>`,
  `<path d="M21 36q-2-26 19-26t19 26q-3-3-4-11H25q-1 8-4 11z" fill="${pe}"/>`,
  `<path d="M23 36v-7m34 7v-7" stroke="${pe}" stroke-width="4" stroke-linecap="round"/>`,
  `<g fill="${pe}">${rulo([[27,18,7],[34,13,7],[42,12,7],[50,15,7],[55,21,6],[24,24,6]])}</g>`][es];
 const extra=(p.f.ba?`<path d="M23 38q17 9 34 0 0 16-17 16t-17-16z" fill="${pe}"/><path d="M34 45q6 4 12 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`:"")+(p.f.le?`<path d="M28 32h9v7h-9zM43 32h9v7h-9zM37 35h6" fill="none" stroke="#052B2E" stroke-width="2"/>`:"");
 return `<svg viewBox="0 0 80 108" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${atras}<path d="M28 82h10v26H27zM42 82h10l1 26H42z" fill="#052B2E"/><path d="M18 62q2-8 14-9h16q12 1 14 9l4 26-9 1-2-10v7H25v-7l-2 10-9-1z" fill="${ro}"/><path d="M35 46h10v9q-5 5-10 0z" fill="${pi}"/><ellipse cx="40" cy="34" rx="17" ry="19" fill="${pi}"/>${p.f.ba?extra+cab:cab+extra}<circle cx="33" cy="36" r="2" fill="#052B2E"/><circle cx="47" cy="36" r="2" fill="#052B2E"/>${p.f.ba?"":'<path d="M35 45q5 4 10 0" fill="none" stroke="#052B2E" stroke-width="2" stroke-linecap="round"/>'}</svg>`;}
/* voz y genio de cada concursante: mas de 1 es mas agudo que el conductor; n nervioso, c confiado, h conversador, t tranquilo */
const VOCES=[[1.14,"h"],[.9,"c"],[1.2,"n"],[.94,"t"],[1.22,"c"],[.88,"t"],[1.16,"h"],[1.06,"n"],[1.1,"h"],[.92,"n"],[1.18,"t"],[.86,"h"],[1.13,"c"],[1.05,"c"],[1.17,"n"],[.89,"h"]];
const facha=i=>{const g=GENTE[i];return{pi:PIEL[g[2]],pe:PELO[g[3]],ro:ROPA[g[4]],es:g[5],le:g[6],ba:g[7]};};
const MIA={pi:PIEL[0],pe:PELO[0],ro:ROPA[1],es:0,le:0,ba:0};
const PISO='<span class="piso"><i></i><i></i></span>';
const puntos=n=>`<span class="vidas" role="img" aria-label="${n} ${n===1?"vida":"vidas"}">${"<i></i>".repeat(n)}</span>`;

/* ---------- escena ---------- */
let D=null; // duelo en pantalla
function escenaDuelo(l,r){D=[l,r];const c=(p,rol)=>`<div class="puesto" data-id="${p.id}"><div class="nom">${esc(p.human?"Tú":p.nom)}<br><span class="nota">${rol}</span></div><div class="vd">${puntos(p.vidas)}</div>${dibujo(p)}${PISO}</div>`;
 $("escena").innerHTML=`<div class="duelo">${c(l,"líder")}${c(r,"rival")}</div>`;}
function escenaSolo(p){D=null;$("escena").innerHTML=`<div class="duelo" style="grid-template-columns:1fr"><div class="puesto turno" data-id="${p.id}"><div class="nom">Tú</div><div class="vd">${puntos(p.vidas||0)}</div>${dibujo(p)}${PISO}</div></div>`;}
const puesto=p=>document.querySelector(`.puesto[data-id="${p.id}"]`);
function turno(p){globo();document.querySelectorAll(".puesto").forEach(e=>{e.classList.toggle("turno",e.dataset.id===String(p.id));e.querySelector(".piso").style.setProperty("--ab",0);});}
function refrescaVidas(){if(D)D.forEach(p=>{const e=puesto(p);if(e)e.querySelector(".vd").innerHTML=puntos(p.vidas);});}
async function caer(p){inp.blur();refrescaVidas();const e=puesto(p);if(e){e.classList.add("turno");try{e.scrollIntoView({block:"nearest",behavior:"smooth"});}catch(x){}}
 const ot=D&&D.find(x=>x!==p);if(p.human){if(ot)await quiza(.85,()=>habla(ot,cr("gane")));}else await habla(p,cr("adios"));
 const d=dice([fr(p.human?"cae_tu":"cae",p.nom)],1500);await Promise.all([d,pausa(500).then(()=>{globo();if(e)e.classList.add("cae");son.cae();})]);}
function escenaRonda(G,elegibles,alTocar){
 $("escena").innerHTML='<div class="ronda">'+G.puestos.map(p=>{
  const el=elegibles&&elegibles.includes(p),l=p===G.lider,et=p.cayo?"cayó":l?"líder":p.inmune?"con escudo":p.vidas?"con vida":M.aj.nivel==="v"&&!p.human?NNIV[p.niv]:p.lugar;
  return `<${elegibles?"button type=\"button\"":"div"} class="riv${p.human?" yo":""}${p.cayo?" caido":""}" data-id="${p.id}" ${elegibles&&!el?"disabled":""}><span class="rt">${esc(p.human?"Tú":p.nom)}<em${et===p.lugar?' class="lug"':""}>${esc(et)}</em></span>${dibujo(p)}${PISO}</${elegibles?"button":"div"}>`;}).join("")+"</div>";
 if(alTocar)$("escena").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>alTocar(G.puestos.find(p=>String(p.id)===b.dataset.id))));}

/* ---------- panel ---------- */
function panel(html){modo("x");$("panel").innerHTML=html;}
function aviso(tit,txt,bot,extra,segs,lineas){
 if(S)S.mr=null;
 if(segs)SON.narra(segs);
 panel(`<h2>${esc(tit)}</h2><div class="cuerpo"><p>${txt}</p>${extra||""}<p class="dial" id="dial" role="status"></p><div class="fila">${[].concat(bot||"Seguir").map((b,i)=>`<button type="button" class="bt${i?" borde":""}" data-b="${i}">${esc(b)}</button>`).join("")}</div></div>`);
 if(lineas)charla(lineas);
 return espera(ok=>{const h=e=>{const b=e.target.closest("[data-b]");if(b){turnoCharla++;callar();ok(+b.dataset.b);}};$("panel").addEventListener("click",h);const f=$("panel").querySelector("[data-b]");try{f.focus({preventScroll:true});}catch(x){}
  return()=>$("panel").removeEventListener("click",h);});}
const elegir=(G,lista)=>espera(ok=>{escenaRonda(G,lista,ok);});

/* ---------- duelos ---------- */
const nom=p=>p.human?"Tú":p.nom;
/* p falla: pierde vida o cae. Devuelve true si cae */
async function golpe(p){if(p.vidas>0){p.vidas--;refrescaVidas();son.mal();return false;}await caer(p);return true;}

const eoK=(set,i)=>({k:"eo"+set.id+"."+i,t:set.o[i]+"."});
async function dueloTexto(G,l,r,tipo){
 let t=r,n=0,txt="";const rot=NTIPO[tipo];
 for(;;){
  const q=tipo==="desord"?pregDes(n):pregNormal(n);
  const o={rotulo:rot,n,dice:txt,pista:tipo!=="sinayuda",primera:n===0};txt="";
  const res=await preguntar(t,q,30,Object.assign({paso:t===l&&l.vidas>0},o));
  if(res.r==="ok"){revela(q,true);voz(t.human?"¡Correcto! Es "+q.a+".":t.nom+" responde bien: "+q.a+".","ok");son.bien();if(t.human){await dice([elogio(res,30)],1100);await quiza(.5,()=>habla(t===l?r:l,cr("admira")));}else{await dice(res.dijo?[fr("bien",t.nom)]:[q.ka,fr("bien",t.nom)],1000);await quiza(.65,()=>habla(t,cr("celebra")));}t=t===l?r:l;}
  else if(t===l&&l.vidas>0&&res.r!=="mal"){ // paso
   l.vidas--;refrescaVidas();son.mal();
   voz((l.human?"Usaste una vida. ":l.nom+" pasa. ")+(r.human?"Ahora te toca a ti.":"Responde "+r.nom+"."));
   await dice(res.r==="paso"||!l.human?[l.human?fr("paso_tu",r.nom):fr("paso_ia",l.nom)]:[fr("tiempo"),fr("falla_tu",r.nom)],1400);
   const r2=await preguntar(r,q,20,{rotulo:rot,n,rebote:true,pista:tipo!=="sinayuda",dice:r.human?"Si aciertas, te quedas con la vida.":""});
   revela(q,r2.r==="ok");
   if(r2.r==="ok"){r.vidas++;refrescaVidas();voz((r.human?"¡Correcto! Te quedas con la vida.":r.nom+" acierta y se queda con la vida.")+" Era "+q.a+".","ok");son.bien();if(r.human)await dice([fr("roba_tu")],1500);else{await dice(r2.dijo?[fr("roba",r.nom)]:[q.ka,fr("roba",r.nom)],1500);await quiza(.9,()=>habla(r,cr("robo")));}t=l;}
   else{voz("Era "+q.a+".","no");await dice(r2.r==="mal"?[]:[fr("era"),q.ka],1500);if(await golpe(r))return true;voz((r.human?"Pierdes la vida que tenías.":r.nom+" pierde una vida.")+" Era "+q.a+".","no");await dice([fr(r.human?"pierde_tu":"pierde",r.nom)],1500);t=l;}
  }else{revela(q,false);voz((res.r==="mal"?"Era ":"Tiempo. Era ")+q.a+".","no");await dice(res.r==="mal"?[]:[fr("tiempo"),fr("era"),q.ka],1500);
   if(await golpe(t))return t===r;
   voz((t.human?"Pierdes una vida":t.nom+" pierde una vida")+" y sigue el duelo.","no");await dice([fr(t.human?"pierde_tu":"pierde",t.nom)],1400);t=t===l?r:l;}
  n++;}}

async function dueloTres(G,l,r){
 let t=r,set=B.E[saca("e",B.E.map((_,i)=>i))],items=mezcla(set.i);const etK=()=>({k:"et"+set.id,t:set.t});
 modo("p");$("form").hidden=$("diez").hidden=$("pistas").hidden=true;$("preg").hidden=$("opc").hidden=false;$("letras").innerHTML="";$("preg").textContent=set.t;$("qTurno").textContent="";$("qTipo").textContent=NTIPO.entre3;
 $("opc").innerHTML=set.o.map(x=>`<button type="button" disabled>${esc(x)}</button>`).join("");voz("Estas son las opciones.");pintaTiempo(5,5);await dice([etK()],1500);
 for(;;){
  if(!items.length){set=B.E[saca("e",B.E.map((_,i)=>i))];items=mezcla(set.i);voz("Cambian las opciones: "+set.t);await dice([fr("cambian"),etK()],2000);}
  const it=items.pop(),rebota=t===l&&l.vidas>0,sol=()=>eoK(set,it[1]);
  const res=await tres(t,set,it,5,{oculta:rebota});
  if(res.r==="ok"){voz(t.human?"¡Correcto!":"Correcto para "+t.nom+".","ok");son.bien();await dice(t.human?[elogio(res)]:res.dijo?[fr("bien",t.nom)]:[sol(),fr("bien",t.nom)],800);await quiza(t.human?.2:.4,()=>habla(t.human?(t===l?r:l):t,cr(t.human?"admira":"celebra")));t=t===l?r:l;continue;}
  if(rebota){l.vidas--;refrescaVidas();son.mal();voz((l.human?"Pierdes una vida. ":l.nom+" falla. ")+(r.human?"Ahora te toca a ti.":"Responde "+r.nom+"."),"no");await dice([l.human?fr("falla_tu",r.nom):fr("falla_ia",l.nom)],1500);
   const r2=await tres(r,set,it,5,{rebote:true});
   if(r2.r==="ok"){r.vidas++;refrescaVidas();voz(r.human?"¡Correcto! Te quedas con la vida.":r.nom+" se queda con la vida.","ok");son.bien();await dice(r.human?[fr("roba_tu")]:r2.dijo?[fr("roba",r.nom)]:[sol(),fr("roba",r.nom)],1300);t=l;continue;}
   voz("Era "+set.o[it[1]]+".","no");await dice([fr("era"),sol()],1200);if(await golpe(r))return true;await dice([fr(r.human?"pierde_tu":"pierde",r.nom)],700);t=l;continue;}
  voz((res.r==="tiempo"?"Tiempo. ":"No. ")+"Era "+set.o[it[1]]+".","no");await dice([res.r==="tiempo"?fr("tiempo"):null,fr("era"),sol()],1400);
  if(await golpe(t))return t===r;
  voz((t.human?"Pierdes una vida":t.nom+" pierde una vida")+" y sigue el duelo.","no");await dice([fr(t.human?"pierde_tu":"pierde",t.nom)],1300);t=t===l?r:l;}}

async function dueloAdivina(G,l,r){
 let parte=r,van=0;
 for(;;){
  const A=B.A[saca("a",B.A.map((_,i)=>i))];let t=parte,gana=null,dijo="",vista=false,lo=false;const arK={k:"ar"+A.id,t:A.a+"."};
  modo("p");$("form").hidden=$("diez").hidden=$("opc").hidden=$("preg").hidden=true;$("pistas").hidden=false;$("letras").innerHTML="";$("pistas").innerHTML=`<li>Categoría: ${esc(A.c.toLowerCase())}</li>`;$("qTurno").textContent=parte.human?"Partes tú":"Parte "+parte.nom;$("qTipo").textContent=NTIPO.adivina;pintaTiempo(5,5);voz("");
  await dice([van++?fr("otra_adivina"):null,fr("cat_"+A.c.toLowerCase()),fr(parte.human?"primera_tu":"primera",parte.nom)].filter((x,i)=>i<2||van===1),1000);
  for(let k=0;k<A.p.length&&!gana;k++){
   const res=await unaPista(t,A,k,5);
   if(res.r==="ok"){gana=t;vista=t.human&&alta();lo=!t.human&&res.dijo;}else if(res.r==="quema"){gana=t===l?r:l;vista=true;}
   else{if(t.human&&res.dijo)dijo=res.dijo;voz(t.human?(res.dijo?"«"+res.dijo+"» no es.":"Sin respuesta."):t.nom+" no acierta.","no");if(t.human&&res.dijo&&azar(.5))await dice([fr("noes")],700);else await pausa(t.human?900:res.dijo?200:700);}
   t=t===l?r:l;}
  const yo=l.human?l:r.human?r:null;
  if(yo){S.resp++;if(gana===yo)S.buenas++;else S.racha=0,S.malas.push({q:NTIPO.adivina+" ("+A.c.toLowerCase()+"): "+A.p.slice(-3).join(". ")+".",a:A.a,dijo,r:"mal"});}
  parte=parte===l?r:l;
  if(!gana){voz("Nadie acertó. Era "+A.a+". Vamos con otra.");await dice([fr("nadie"),fr("era"),arK],2200);continue;}
  voz((gana.human?"¡Correcto! Es ":"Punto para "+gana.nom+". Es ")+A.a+".",gana.human?"ok":"no");son.bien();await dice(gana.human?[elogio()]:vista?[]:lo?[fr("bien",gana.nom)]:[arK,fr("bien",gana.nom)],1500);await quiza(gana.human?.5:.7,()=>habla(gana.human?(gana===l?r:l):gana,cr(gana.human?"admira":"celebra")));
  const p=gana===l?r:l,tenia=p.vidas>0;
  if(await golpe(p))return p===r;
  if(tenia&&gana===r){r.vidas++;refrescaVidas();}
  voz((p.human?"Pierdes una vida":p.nom+" pierde una vida")+(gana===r?(r.human?" y te la quedas tú.":" y se la queda "+r.nom+"."):".")+" Viene otra ronda de pistas.");await dice([fr(p.human?"pierde_tu":"pierde",p.nom)],1800);}}

/* ---------- pozo ---------- */
const PARES=[[150000,"x2"],[300000,100000],[70000,150000],["vida",70000],[100000,300000],[70000,"d2"],[70000,200000],[150000,"cero"],[50000,100000],[700000,150000]];
const rotM=m=>typeof m==="number"?plata(m):{x2:"Multiplica por 2",d2:"Divide por 2",cero:"Pierde todo",vida:"Vida extra"}[m];
function aplica(G,m,l){if(typeof m==="number")G.pozo+=m;else if(m==="x2")G.pozo*=2;else if(m==="d2")G.pozo=Math.round(G.pozo/2);else if(m==="cero")G.pozo=0;else l.vidas++;pintaPozo(G);}
function pintaPozo(G){$("pozo").innerHTML=G?`<small>Pozo</small>${plata(G.pozo)}`:"";}
async function huella(G,de){
 const l=G.lider,par=Math.random()<.5?de.par:de.par.slice().reverse();
 if(!l.human){const m=par[az(2)];aplica(G,m,l);return m;}
 escenaRonda(G);const quedan=G.puestos.filter(p=>!p.abierta&&p!==de&&p.par).flatMap(p=>p.par);
 panel(`<h2>Abre una baldosa</h2><div class="cuerpo"><p>${de.human?"Es la tuya.":"Es la de "+esc(de.nom)+"."} Elige blanca u oscura.</p><div class="huellas"><button type="button" data-h="0">Blanca</button><button type="button" data-h="1">Oscura</button></div></div>`);
 SON.narra([fr("huella")]);
 const i=await espera(ok=>{const h=e=>{const b=e.target.closest("[data-h]");if(b)ok(+b.dataset.h);};$("panel").addEventListener("click",h);return()=>$("panel").removeEventListener("click",h);});
 const antes=G.pozo;aplica(G,par[i],l);if(par[i]==="cero"||par[i]==="d2")son.mal();else son.plata();
 const malo=["cero","d2","x2","vida"].filter(x=>quedan.includes(x)).map(x=>rotM(x).toLowerCase());
 await aviso(rotM(par[i]),par[i]==="vida"?`Ahora tienes ${l.vidas} ${l.vidas===1?"vida":"vidas"}.`:`Tu pozo pasa de ${plata(antes)} a <b>${plata(G.pozo)}</b>.`,"Seguir",
  `<p class="nota">En la otra estaba: ${rotM(par[1-i]).toLowerCase()}.${malo.length?" Siguen en juego: "+malo.join(", ")+".":""}</p>`,null,[[null,fr("m"+par[i])],dichoPor(alguien("publico",G.puestos.filter(p=>!p.cayo),.75))]);
 return par[i];}

/* ---------- programa completo ---------- */
/* bolsa de juegos: cada cuatro duelos salen los cuatro. La tuya sigue en la partida siguiente */
const JUEGOS=["normal","desord","entre3","adivina"];
function sorteo(mio,G){let b=mio?M.tipos:G.tipos;if(!b||!b.length)b=mezcla(JUEGOS);const t=b.shift();if(mio)M.tipos=b;else G.tipos=b;return t;}
const SOBRE={inmune:["Escudo","va directo al último duelo"],cambio:["Relevo","elige a quien juega en su lugar"],bloqueo:["Candado","se salva y el líder debe elegir a otro"],nada:["En blanco","no pasa nada, se juega el duelo"]};
const DSOBRE='<svg class="sobre" viewBox="0 0 150 90" aria-hidden="true"><path d="M4 26 75 4l71 22v60H4z" fill="#087B76"/><path d="M20 14h110v44H20z" fill="#fff"/><path d="M34 26h82M34 38h56" stroke="#052B2E" stroke-width="5"/><path d="M4 26l71 40 71-40v60H4z" fill="#0E9F98" stroke="#052B2E" stroke-width="3" stroke-linejoin="round"/></svg>';

/* lo que se dice al empezar un duelo: presentacion, a veces una pregunta del conductor, y las reglas */
function presenta(l,r,tipo,ult){const x=l.human?r:l,c=azar(Math.min(1,.9*ganas()))?fr("cong",x.nom):null,c2=c&&azar(.45*ganas())?fr("cong",x.nom):null;for(const n of[r,l])if(!n.human)SON.trae("bien.0."+n.nom);SON.trae("r_piensa_t.0");
 return[[null,ult?fr("ultimo"):l.human?fr("rival",r.nom):null],...(!l.human?[[x,cr("reto")]]:[...(c?[[null,c],[x,fr("r_cona",null,c.i)]]:[]),...(c2?[[null,c2],[x,fr("r_cona",null,c2.i)]]:[])]),[null,fr("com_"+tipo)]];}
async function programa(inicio){
 nueva();const yoLider=inicio==="lider"||(inicio==="azar"&&az(11)===0);
 M.part++;barajaTemas();guardar();
 const g=mezcla(GENTE.map((x,i)=>i)).slice(0,10),yo={id:99,nom:"Tú",human:true,lugar:"tú",vidas:0,f:MIA};
 const ia=g.map(i=>({id:i,nom:GENTE[i][0],lugar:GENTE[i][1],vidas:0,f:facha(i),tono:VOCES[i][0],genio:VOCES[i][1],niv:nivelar()}));
 const G={pozo:0,duelos:0,mios:0,lider:null,puestos:null};
 let rivales;if(yoLider){G.lider=yo;rivales=ia;}else{G.lider=ia.pop();rivales=mezcla([...ia,yo]);}
 G.puestos=rivales.slice();G.lider.vidas=3;
 const pares=mezcla(PARES),sob=mezcla(["inmune","cambio","bloqueo",..."nnnnnnn"].map(x=>x==="n"?"nada":x));
 rivales.forEach((p,i)=>{p.par=pares[i];p.sobre=M.aj.sobres?sob[i]:"nada";});
 ver("juego");$("rotulo").textContent="";pintaPozo(G);escenaRonda(G);SON.cortina("entrada");SON.musica("sala");
 await aviso(yoLider?"Eres el líder":"Parte "+G.lider.nom,yoLider?"Tienes tres vidas y diez rivales por delante. La primera pregunta de cada duelo es para tu rival.":"Estás entre los diez rivales. Espera a que te elijan, gana tu duelo y pasas a ser líder.",yoLider?"Empezar":"Mirar los duelos",null,null,[[null,yoLider?fr("intro_lider"):fr("intro_rival",G.lider.nom)],...mezcla(ia).slice(0,ganas()<1?0:2).map(p=>[p,cr("hola")])]);
 let salta=false;
 for(;;){
  const viv=rivales.filter(p=>!p.cayo);if(!viv.length)break;
  const ult=viv.length===1,l=G.lider,tipo=G.duelos===0?"normal":ult?"sinayuda":sorteo(l.human,G);
  $("rotulo").textContent="Duelo "+(G.duelos+1)+" de 10";
  // elegir rival
  let r=null,libre=()=>{const x=viv.filter(p=>!p.inmune);return x.length?x:viv;},vetado=null;const cro=[];
  while(!r){
   let cand=libre().filter(p=>p!==vetado);if(!cand.length)cand=viv.filter(p=>p!==vetado);if(!cand.length)cand=viv;
   let c;
   if(l.human){
    if(ult)c=viv[0];
    else{panel(`<h2>Elige a tu rival</h2><div class="cuerpo"><p>El tablero marca: <b>${NTIPO[tipo]}</b>.</p><p class="nota">Te ${l.vidas===1?"queda":"quedan"} ${l.vidas} ${l.vidas===1?"vida":"vidas"}.</p><p class="dial" id="dial" role="status"></p></div>`);charla([[null,vetado?null:fr("tab_"+tipo)],[null,fr("elige")],dichoPor(alguien("elige",cand,.9)),dichoPor(alguien("elige",cand,.5))]);c=await elegir(G,cand);turnoCharla++;callar();}
   }else c=cand[az(cand.length)];
   let s=c.abierto||ult?null:c.sobre;c.abierto=true;
   const otros=libre().filter(p=>p!==c);
   if(s&&s!=="nada"&&!otros.length)s=null;
   if(!s||s==="nada"){
    if(M.aj.sobres&&s==="nada"&&(l.human||c.human)){escenaRonda(G);await aviso("Sobre en blanco",(c.human?l.nom+" te eligió. Tu sobre viene":"El sobre de "+esc(c.nom)+" viene")+" en blanco, así que no cambia nada. A jugar.","Seguir",DSOBRE,null,[[null,c.human?fr("te_eligen",l.nom):null],[null,fr("s_nada")],dichoPor(alguien("elegido",[c],.85))]);}
    r=c;break;}
   const visible=l.human||c.human,tx=SOBRE[s];
   cro.push(nom(c)+" abre su sobre: "+tx[0].toLowerCase());
   if(s==="inmune")c.inmune=true;
   if(s==="bloqueo")vetado=c;
   if(visible){escenaRonda(G);await aviso(tx[0],(c.human?l.nom+" te eligió, pero tu sobre te salva. Se llama «"+tx[0].toLowerCase()+"»: "+tx[1]+".":"El sobre de "+esc(c.nom)+" dice «"+tx[0].toLowerCase()+"»: "+tx[1]+"."),"Seguir",DSOBRE,null,[[null,c.human?fr("te_eligen",l.nom):null],[null,fr("s_"+s)],dichoPor(alguien("salvado",[c],.85))]);}
   if(s==="cambio"){
    if(c.human){panel('<h2>Elige quién va por ti</h2><div class="cuerpo"><p>Esa persona juega este duelo en tu lugar.</p></div>');r=await elegir(G,otros);}
    else{r=uno(otros);if(visible||r.human){escenaRonda(G);await aviso(r.human?"Te toca a ti":"Entra "+r.nom,esc(c.nom)+(r.human?" te eligió para jugar en su lugar.":" eligió a "+esc(r.nom)+"."),"Seguir",null,null,[[null,r.human?fr("entra_tu"):fr("entra",r.nom)],dichoPor(alguien("entro",[r],.85))]);}}
    r.abierto=true;}
  }
  let ganaL;
  if(l.human||r.human){
   if(r.human&&!l.human){escenaRonda(G);await aviso("Te toca a ti",esc(l.nom)+" tiene "+l.vidas+(l.vidas===1?" vida":" vidas")+". Si ganas, pasas a ser líder y heredas "+plata(G.pozo)+".","Voy",null,[fr("te_eligen",l.nom)]);salta=false;}
   escenaDuelo(l,r);
   await aviso(NTIPO[tipo],(ult?"Es el último duelo y se juega a secas. ":"")+como(tipo)+(r.human?" La primera es para ti.":" La primera es para "+esc(r.nom)+".")+(l.human&&l.vidas>0&&tipo!=="entre3"&&tipo!=="adivina"?(mic()?" Decir «paso» te cuesta una vida.":" Si no la sabes, toca «Paso» y gastas una vida."):""),"Listo",null,null,presenta(l,r,tipo,ult));globo();SON.musica("duelo");
   ganaL=tipo==="entre3"?await dueloTres(G,l,r):tipo==="adivina"?await dueloAdivina(G,l,r):await dueloTexto(G,l,r,tipo);
   inp.blur();SON.musica("sala");
  }else ganaL=Math.random()<Math.max(.08,Math.min(.94,.55+Math.min(l.vidas,3)*.07+(niv(l)[0]-niv(r)[0])*.9));
  G.duelos++;const cae=ganaL?r:l;cae.cayo=true;
  if(cae.human)return fin(G,"cayo",{ante:ganaL?l.nom:r.nom,tipo});
  if(ganaL){r.abierta=true;}
  else{rivales=rivales.filter(p=>p!==r);G.lider=r;r.abierta=true;}
  const huboYo=l.human||r.human;
  if(huboYo){G.mios++;M.duelos++;guardar();
   if(!ganaL){escenaRonda(G);await aviso("Eres el nuevo líder","Heredas un pozo de "+plata(G.pozo)+" y "+(r.vidas?"conservas "+(r.vidas===1?"la vida que robaste":"las "+r.vidas+" vidas que robaste"):"partes sin vidas, porque no robaste ninguna")+".","Seguir",null,[fr("nuevo")]);SON.cortina("triunfo");}
   await huella(G,r);
  }else{const m=await huella(G,r);
   cro.push(l.nom+" contra "+r.nom+", "+NTIPO[tipo].toLowerCase()+": cae "+cae.nom+(ganaL?"":" y "+r.nom+" es líder")+". Baldosa: "+rotM(m).toLowerCase()+".");
   if(!ganaL&&!r.vidas&&Math.random()<.4)r.vidas=1;
   son.cae();escenaRonda(G);
   if(!salta){SON.narra([fr("cae",cae.nom)]);panel(`<h2>Cae ${esc(cae.nom)}</h2><div class="cuerpo"><ul class="crono">${cro.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="fila"><button type="button" class="bt" data-b="0">Siguiente duelo</button><button type="button" class="bt borde" data-b="1">Saltar hasta mi turno</button></div></div>`);
    const b=await espera(ok=>{const h=e=>{const x=e.target.closest("[data-b]");if(x)ok(+x.dataset.b);};$("panel").addEventListener("click",h);return()=>$("panel").removeEventListener("click",h);});salta=b===1;}}
 }
 // juego final
 M.finales++;guardar();$("rotulo").textContent="Final";
 const y=G.lider,seg=+M.aj.final+5*y.vidas;escenaSolo(y);
 const op=await aviso("Botaste a todos","Tienes "+plata(G.pozo)+" en el pozo. Son diez preguntas en "+mmss(seg)+(y.vidas?", contando 5 segundos por cada vida guardada":"")+". Si aciertas las diez, el pozo se duplica.",M.aj.retiro?["Jugar la final","Retirarme con "+plata(G.pozo/2)]:"Jugar la final",null,[fr("final_in")]);
 if(op===1)return fin(G,"retiro",{premio:G.pozo/2});
 const n=await finalDiez(seg,null);
 if(n<10){await caer(y);return fin(G,"final",{n,premio:500000});}
 M.ganadas++;return fin(G,"gano",{n,premio:G.pozo*2});}
const mmss=s=>s<120?s+" segundos":Math.floor(s/60)+" minutos"+(s%60?" y "+s%60+" segundos":"");

async function finalDiez(seg,tema){
 const qs=[];for(let i=0;i<10;i++)qs.push(pregNormal(tema?0:i<3?2:i<6?3:6,tema));
 S.mr=M.aj.respondo;const est=qs.map(()=>"");let cola=qs.map((_,i)=>i),ult={};
 SON.musica("final");modo("p");$("pistas").hidden=$("opc").hidden=true;$("form").hidden=false;$("preg").hidden=false;$("diez").hidden=false;$("bAde").hidden=true;$("bPaso").hidden=false;$("bPaso").textContent="Paso";$("qTipo").textContent="Juego final";
 let act=0;const pinta=()=>{act=cola[0];const q=qs[act];$("qTurno").textContent="Llevas "+est.filter(x=>x==="v").length+" de 10";$("preg").textContent=q.q;pintaLetras(q);campo(true,"Escribe tu respuesta");$("bPaso").hidden=false;enfoca();SON.narra([q.kq]);
  $("diez").innerHTML=est.map((x,i)=>`<i class="${i===act&&x!=="v"?"a":x}"></i>`).join("");};
 voz("");turnoSolo();pinta();
 await espera(ok=>{let ant=99,juez=false;const dado=new Set();
  let queda=seg,stop=null;const anda=()=>{stop=reloj(queda,x=>{queda=x;pintaTiempo(x,seg);for(const [m,k] of[[60,"minuto"],[30,"treinta"],[10,"diezf"]])if(x<=m&&x>m-2&&!dado.has(k)&&!SON.habla()){dado.add(k);SON.narra([fr(k)]);}if(x<=10&&Math.ceil(x)<ant&&x>0){ant=Math.ceil(x);son.tic();}if(x<=0)agotado();});};const agotado=agota(()=>ok());anda();
  const bien=()=>{est[act]="v";cola.shift();son.bien();voz("¡Sí! "+qs[act].a+".","ok");if(!cola.length)return ok();pinta();};
  const prueba=en=>{const t=inp.value.trim();if(t)ult[act]=t;if(acierta(t,qs[act].ok,en&&!qs[act].x))bien();else if(en&&t){voz("«"+t+"» no es.","no");son.mal();sacude();inp.value="";eco("");}};
  const e1=()=>{eco(inp.value);prueba(false);},e2=e=>{e.preventDefault();prueba(true);inp.focus({preventScroll:true});},e3=()=>{est[act]="p";cola.push(cola.shift());voz(cola.length>1?"Vuelve al final.":"Es la última que queda.");pinta();};
  const cierra=oye(vs=>{if(juez||!cola.length)return true;if(delata(qs[act]))return;ult[act]=vs[0];if(dicho(vs,qs[act].ok,qs[act].x)){OIDO.marca();bien();return true;}if(dicePaso(vs)){OIDO.marca();e3();return true;}});
  const e4=async()=>{if(juez)return;juez=true;stop();callar();const q=qs[act];revela(q,true);let b;try{b=await juzga(q.ka);}catch(e){return;}juez=false;
   if(b)bien();else{est[act]="x";cola.shift();son.mal();voz("Esa no cuenta.","no");if(!cola.length)return ok();pinta();}
   if(cola.length)anda();};$("bTengo").addEventListener("click",e4);
  inp.addEventListener("input",e1);$("form").addEventListener("submit",e2);$("bPaso").addEventListener("click",e3);
  return()=>{cierra();stop();inp.removeEventListener("input",e1);$("form").removeEventListener("submit",e2);$("bPaso").removeEventListener("click",e3);$("bTengo").removeEventListener("click",e4);};});
 callar();campo(false);$("bPaso").hidden=true;const n=est.filter(x=>x==="v").length;S.resp+=10;S.buenas+=n;
 qs.forEach((q,i)=>{cuenta(q,est[i]==="v");if(est[i]!=="v")anota(q,{r:"tiempo",dijo:ult[i]});});
 $("diez").innerHTML=est.map(x=>`<i class="${x}"></i>`).join("");$("qTurno").textContent=n+" de 10";
 if(est[act]!=="v")revela(qs[act],false);voz(n===10?"¡Las diez!":cola.length?"Se acabó el tiempo.":"Terminaste.",n===10?"ok":"no");if(n===10)SON.cortina("triunfo");SON.musica("sala");await dice([fr(n===10?"final_si":"final_no")],1800);return n;}
function turnoSolo(){const e=document.querySelector(".puesto");if(e)e.classList.add("turno");}

/* ---------- practica ---------- */
async function practica(tipo,tema){
 const yo={id:99,nom:"Tú",human:true,vidas:0,f:MIA};
 let malas=null;
 if(tipo==="malas"){malas=mezcla(M.malas.map(t=>P.find(p=>p.q===t)).filter(Boolean)).slice(0,10);
  if(!malas.length)return;}
 nueva();ver("juego");pintaPozo(null);$("rotulo").textContent="Práctica";escenaSolo(yo);SON.musica("sala");
 const tt=tipo==="malas"?"normal":tipo;
 if(tipo==="final"){const s=+M.aj.final;await aviso("Juego final","Diez preguntas en "+mmss(s)+". Puedes pasar y la pregunta vuelve al final.","Listo",null,[fr("practica")]);const n=await finalDiez(s,tema);return finPractica(n,10);}
 await aviso(tipo==="malas"?"Tus falladas":NTIPO[tt],tipo==="adivina"?"Tres rondas con ocho pistas cada una. Tienes un solo intento por pista.":tt==="entre3"?"Diez preguntas de 5 segundos, con las mismas tres opciones.":como(tt),"Listo",null,[fr("practica"),fr("com_"+tt)]);SON.musica("duelo");
 let n=0,tot=0;
 if(tipo==="adivina"){for(let i=0;i<3;i++){const A=B.A[saca("a",B.A.map((_,x)=>x))];let ok=false,d="";tot++;$("rotulo").textContent="Ronda "+(i+1)+" de 3";let q=false;const arK={k:"ar"+A.id,t:A.a+"."};
   for(let k=0;k<A.p.length&&!ok&&!q;k++){const r=await unaPista(yo,A,k,5);if(r.r==="ok")ok=true;else if(r.r==="quema")q=true;else{if(r.dijo)d=r.dijo;voz(r.dijo?"«"+r.dijo+"» no es.":"Sin respuesta.","no");await pausa(600);}}
   S.resp++;if(ok){n++;S.buenas++;son.bien();}else S.malas.push({q:NTIPO.adivina+" ("+A.c.toLowerCase()+"): "+A.p.slice(-3).join(". ")+".",a:A.a,dijo:d,r:"mal"});
   voz((ok?"¡Correcto! Es ":"Era ")+A.a+".",ok?"ok":"no");await dice(ok?[elogio()]:q?[fr("animo")]:[fr("era"),arK],1700);if(i<2)await dice([fr("otra_adivina")],0);}
  return finPractica(n,tot);}
 if(tipo==="entre3"){const set=B.E[saca("e",B.E.map((_,i)=>i))],it=mezcla(set.i).slice(0,10);
  for(const x of it){tot++;$("rotulo").textContent="Pregunta "+tot+" de "+it.length;const r=await tres(yo,set,x,5,{solo:true});if(r.r==="ok"){n++;son.bien();voz("¡Correcto!","ok");}else{son.mal();voz((r.r==="tiempo"?"Tiempo. ":"No. ")+"Era "+set.o[x[1]]+".","no");}await dice(r.r==="ok"?[elogio(r)]:[fr("era"),eoK(set,x[1])],900);}
  return finPractica(n,tot);}
 const cuantas=malas?malas.length:tipo==="normal"&&!tema?TEMAS.length:10,deck=tipo==="normal"&&!tema?mezcla(TEMAS):null;
 for(let i=0;i<cuantas;i++){tot++;$("rotulo").textContent="Pregunta "+(i+1)+" de "+cuantas;
  const q=malas?deP(malas[i]):tipo==="desord"?pregDes(i):pregNormal(i/2,deck?deck[i]:tema);
  const r=await preguntar(yo,q,30,{rotulo:q.p?q.p.t:NTIPO.desord,pista:true,paso:true,solo:true,intro:i===0?fr("parte_pr"):i===cuantas-1?fr("ultima_pr"):i===Math.floor(cuantas/2)?fr("mitad_pr"):q.p&&!tema&&azar(.55)?fr("tema_"+q.p.t):azar(.6)?fr("sigue"):null});
  const ok=r.r==="ok";revela(q,ok);if(ok){n++;son.bien();if(malas){M.malas=M.malas.filter(x=>x!==q.q);guardar();}}else son.mal();
  voz(ok?"¡Correcto! Es "+q.a+".":(r.r==="paso"?"":"Tiempo. ")+"Era "+q.a+".",ok?"ok":"no");await dice(ok?[elogio(r,30)]:r.r==="mal"?[azar(.5)?fr("animo"):null]:[r.r==="tiempo"?fr("tiempo"):null,fr("era"),q.ka,azar(.45)?fr("animo"):null],ok?1100:2000);}
 finPractica(n,tot);}

/* ---------- final de partida ---------- */
let otra=null,practicando=false;
function listaMalas(){const m=S.malas;return m.length?`<ul class="lista">${m.map(x=>`<li>${esc(x.q)}<b>${esc(x.a)}</b>${x.dijo?`<span class="dijo">Pusiste: ${esc(x.dijo)}</span>`:`<span class="nota">${x.r==="paso"?"Dijiste paso.":"No alcanzaste a responder."}</span>`}</li>`).join("")}</ul>`:"<p>No fallaste ninguna.</p>";}
function pintaFin(tit,txt,datos,seg){
 inp.blur();const s=S;
 $("fin").innerHTML=`<div class="sep dos"><div class="sep"><h1 class="gran">${esc(tit)}</h1><p style="font-weight:600;max-width:44ch">${txt}</p><div class="marcador">${datos}</div><div class="fila"><button type="button" class="bt" id="fOtra">${practicando?"Practicar de nuevo":"Jugar de nuevo"}</button><button type="button" class="bt claro" id="fIni">${practicando?"Elegir otra práctica":"Volver al inicio"}</button></div></div><div class="bloque"><h2>Lo que fallaste</h2>${listaMalas()}</div></div>`;
 cortar();guardar();ver("fin");SON.musica("sala");if(seg)SON.narra([seg]);
 $("fOtra").addEventListener("click",()=>otra());{const a=practicando?"practicar":"inicio";$("fIni").addEventListener("click",()=>ver(a));}practicando=false;}
const medio=()=>S.tsum&&S.buenas?`<span><b>${(S.tsum/S.buenas).toFixed(1).replace(".",",")} s</b>por acierto</span>`:"";
function fin(G,como,o){
 const pr=o.premio||0;if(pr>M.mejor)M.mejor=pr;
 const d=`<span><b>${G.mios}</b>${G.mios===1?"duelo ganado":"duelos ganados"}</span><span><b>${S.buenas}/${S.resp}</b>respuestas buenas</span>${medio()}`;
 if(como==="cayo")pintaFin("Caíste",`Te ganó ${esc(o.ante)} en «${NTIPO[o.tipo]}». ${G.pozo?"El pozo de "+plata(G.pozo)+" sigue en juego sin ti.":""}`,d,fr("chao"));
 else if(como==="retiro")pintaFin(plata(pr),"Te retiraste antes de la final con la mitad del pozo.",d);
 else if(como==="final")pintaFin(o.n+" de 10",`No alcanzó para duplicar el pozo de ${plata(G.pozo)}. Te llevas el premio de participación de ${plata(pr)}.`,d);
 else pintaFin(plata(pr),"¡Ganaste! Botaste a los rivales, respondiste las diez y duplicaste el pozo.",d);}
function finPractica(n,t){practicando=true;pintaFin(n+" de "+t,n===t?"Todas buenas. Prueba con una partida completa.":"Abajo están las respuestas. Las de Palabra a medias quedan guardadas para repasarlas.",medio(),fr(n===t?"pr_todas":n/t>=.7?"pr_bien":n/t>=.4?"pr_medio":"pr_mal"));}

/* ---------- ajustes: cada control lleva data-aj y se repite donde haga falta ---------- */
let sobre=false; // ajustes abiertos encima del juego
document.querySelectorAll("fieldset.seg").forEach((f,k)=>{
 for(const o of f.dataset.op.split("|")){const i=o.indexOf(":"),l=document.createElement("label"),e=document.createElement("input");
  e.type="radio";e.name="g"+k;e.value=o.slice(0,i);l.append(e,o.slice(i+1));f.append(l);}});
const CTRL=[...document.querySelectorAll("[data-aj]")];
function pintaAj(){for(const e of CTRL){const v=M.aj[e.dataset.aj];
 if(e.matches("fieldset"))e.querySelectorAll("input").forEach(i=>{i.checked=i.value===String(v);});else if(e.type==="checkbox")e.checked=!!v;else e.value=v;}}
function pon(k,v){M.aj[k]=v;guardar();pintaAj();SON.cambio();if(k==="ptipo")pintaPractica();
 if(k==="respondo"&&v==="mic")OIDO.prepara().then(pintaMic);if(k==="tele")aplicaTele();pintaMic();}
for(const e of CTRL)e.addEventListener(e.type==="range"?"input":"change",ev=>pon(e.dataset.aj,e.type==="checkbox"?e.checked:(ev.target.value)));

/* ---------- practicar ---------- */
const QUE={normal:"Quince preguntas, una de cada tema. Si eliges un tema, son diez de ese tema.",desord:"Diez palabras con las letras revueltas.",entre3:"Diez preguntas de 5 segundos, con las mismas tres opciones.",
 adivina:"Tres rondas con ocho pistas cada una.",final:"Diez preguntas seguidas contra el reloj, como en el juego final."};
function pintaPractica(){const t=M.aj.ptipo,n=M.malas.length,con=t==="normal"||t==="final";
 $("temas").hidden=!con;$("pQue").textContent=t==="malas"?(n?`Tienes ${n} ${n===1?"pregunta fallada":"preguntas falladas"}. Salen hasta diez, y las que aciertas se borran de la lista.`:"Todavía no tienes preguntas falladas. Juega un rato y vuelve."):QUE[t];
 $("jPrac").disabled=t==="malas"&&!n;$("pMsg").textContent="";
 if(!con)return;
 $("listaTemas").innerHTML=["",...TEMAS].map((x,i)=>{const e=M.tem[x],p=e&&e[1]?Math.round(e[0]/e[1]*100):-1;
  return `<label><input type="radio" name="tema" value="${esc(x)}"${x===M.aj.ptema?" checked":""}><span>${x?esc(x):"Todos los temas"}</span>${x?`<small>${p<0?PORT[x].length+" preguntas":p+"% de "+e[1]+(e[1]===1?" respuesta":" respuestas")}</small>${p<0?"":`<span class="av"><i style="width:${p}%"></i></span>`}`:"<small>Una de cada uno</small>"}</label>`;}).join("");}
$("listaTemas").addEventListener("change",e=>{M.aj.ptema=e.target.value;guardar();});

/* ---------- arranque ---------- */
const lanza=f=>{SON.inicia();despierta();if(tele()&&document.fullscreenEnabled&&!document.fullscreenElement)llena();if(M.aj.respondo==="mic")OIDO.prepara().then(b=>{if(!b)voz(OIDO.porque());});otra=()=>{Promise.resolve(f()).catch(e=>{if(e!==FUERA)throw e;});};otra();};
$("jEmpezar").addEventListener("click",()=>lanza(()=>programa(M.aj.rol)));
$("jPrac").addEventListener("click",()=>{const t=M.aj.ptipo,m=t==="normal"||t==="final"?M.aj.ptema:"";lanza(()=>practica(t,m));});
function irA(id){const e=$(id);try{e.scrollIntoView({block:"start",behavior:"smooth"});}catch(x){}}
document.querySelectorAll("[data-ir]").forEach(b=>b.addEventListener("click",()=>{finPrueba();ver(b.dataset.ir);if(b.dataset.a)irA(b.dataset.a);}));
document.querySelectorAll(".indice button").forEach(b=>b.addEventListener("click",()=>irA(b.dataset.a)));
$("bOir").addEventListener("click",()=>{SON.inicia();if(SON.modo()==="no")return;SON.narra([fr("practica")]);});
// los botones del juego no quitan el foco al campo, para que el teclado siga abierto
for(const id of ["bOk","bPaso","bAde"])$(id).addEventListener("pointerdown",e=>{if(document.activeElement===inp)e.preventDefault();});
let mudo=false;
function velo(tit,txt,bots){const antes=pausado;pausado=true;mudo=true;SON.pausar(true);$("velo").innerHTML=`<div class="bloque" role="dialog" aria-modal="true" aria-label="${tit}"><h2>${tit}</h2><p>${txt}</p><div class="fila">${bots.map((b,i)=>`<button type="button" class="bt${i?" borde":""}" data-v="${i}">${b[0]}</button>`).join("")}</div></div>`;
 $("velo").hidden=false;$("velo").querySelectorAll("button").forEach((b,i)=>b.addEventListener("click",()=>{$("velo").hidden=true;pausado=antes;mudo=false;SON.pausar(document.hidden);bots[i][1]();}));$("velo").querySelector("button").focus();}
$("bPausa").addEventListener("click",()=>velo("Pausa","El reloj está detenido.",[["Seguir jugando",enfoca],["Ajustes",abreSobre]]));
$("bSalir").addEventListener("click",()=>velo("¿Salir?","Se pierde lo que llevas en esta partida.",[["Seguir jugando",()=>{}],["Salir",()=>{const a=$("rotulo").textContent==="Práctica"||/^(Pregunta|Ronda)/.test($("rotulo").textContent);cortar();ver(a?"practicar":"inicio");}]]));
/* ajustes sin salir de la partida: el reloj queda detenido y la musica sigue, para oir los cambios */
function abreSobre(){if(sobre)return;sobre=pausado=true;inp.blur();$("juego").inert=true;$("ajustes").classList.add("encima");$("ajustes").hidden=false;$("bVuelve").hidden=$("nSobre").hidden=false;$("ajustes").scrollTop=0;$("bVuelve").focus({preventScroll:true});}
function cierraSobre(){if(!sobre)return;finPrueba();sobre=pausado=false;$("juego").inert=false;$("ajustes").classList.remove("encima");$("ajustes").hidden=true;$("bVuelve").hidden=$("nSobre").hidden=true;enfoca();}
$("bAj").addEventListener("click",abreSobre);$("bVuelve").addEventListener("click",cierraSobre);
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!$("velo").hidden)$("velo").querySelector("button").click();else cierraSobre();});
document.addEventListener("visibilitychange",()=>SON.pausar(document.hidden||mudo));
/* teclas: sirven con teclado o control remoto */
document.addEventListener("keydown",e=>{
 if($("juego").hidden||sobre||!$("velo").hidden||e.ctrlKey||e.metaKey||e.altKey||document.activeElement===inp&&!inp.hidden&&!inp.readOnly)return;
 const enBoton=document.activeElement&&document.activeElement.tagName==="BUTTON",k=e.key.toLowerCase();
 const va=b=>{if(b&&!b.disabled&&!b.closest("[hidden]")){e.preventDefault();b.click();}};
 if((k===" "||k==="enter")&&!enBoton)va($("bTengo"));else if(k==="p")va($("bPaso"));else if(k==="s")va($("bSi"));else if(k==="n")va($("bNo"));
 else if("123".includes(k)&&!$("opc").hidden)va($("opc").children[+k-1]);});

/* ---------- datos ---------- */
const miles=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
function pintaDatos(){const v=M.vistos.p.length;$("dVistas").textContent=`Te han salido ${miles(v)} de ${miles(P.length)} preguntas. Primero salen las que no has visto; cuando se acaben, vuelven las que viste hace más tiempo.`;}
$("bFabrica").addEventListener("click",()=>velo("¿Restaurar ajustes?","Vuelven a como venían. Tus resultados no se tocan.",[["Dejarlos así",()=>{}],["Restaurar",()=>{M.aj=copia(base.aj);guardar();pintaAj();SON.cambio();aplicaTele();pintaMic();}]]));
$("bBorra").addEventListener("click",()=>velo("¿Borrar tus resultados?","Se borran tu marcador, tus falladas y los aciertos por tema. No se puede deshacer.",[["No borrar",()=>{}],["Borrar",()=>{for(const k of["malas","tem","part","finales","ganadas","mejor","duelos"])M[k]=copia(base[k]);guardar();pintaDatos();}]]));

/* ---------- modo tele ---------- */
let vela=null;
async function despierta(){try{if(tele()&&!vela&&navigator.wakeLock){vela=await navigator.wakeLock.request("screen");vela.addEventListener("release",()=>{vela=null;});}}catch(e){}}
function aplicaTele(){const t=tele();document.documentElement.classList.toggle("tele",t);$("notaTele").hidden=!t;$("bLlena").hidden=!document.fullscreenEnabled;
 if(!t&&document.fullscreenElement&&!sobre)llena();}
async function llena(){try{if(document.fullscreenElement){await document.exitFullscreen();return;}await document.documentElement.requestFullscreen();if(tele()&&screen.orientation&&screen.orientation.lock)await screen.orientation.lock("landscape");}catch(e){}}
$("bLlena").addEventListener("click",llena);
/* prueba del microfono */
let cierraPrueba=null;
function pintaMic(){const m=M.aj.respondo==="mic";document.querySelectorAll(".pmic").forEach(e=>{e.hidden=!m;});if(m&&OIDO.sirve()===false&&!cierraPrueba)document.querySelectorAll(".omic").forEach(e=>{e.textContent=OIDO.porque();});}
function finPrueba(t){if(cierraPrueba){cierraPrueba();cierraPrueba=null;if(!S)OIDO.apaga();}document.querySelectorAll(".bmic").forEach(b=>{b.textContent="Probar micrófono";});if(t)document.querySelectorAll(".omic").forEach(e=>{e.textContent=t;});}
document.querySelectorAll(".bmic").forEach(b=>b.addEventListener("click",async()=>{
 if(cierraPrueba)return finPrueba("");
 const o=t=>document.querySelectorAll(".omic").forEach(e=>{e.textContent=t;});o("Pidiendo permiso…");
 const va=await OIDO.prepara();if(!va)return o(OIDO.porque()||"No se pudo abrir el micrófono. Intenta otra vez.");
 let algo=false;setTimeout(()=>{o("Di algo, por ejemplo «Valparaíso».");document.querySelectorAll(".bmic").forEach(x=>{x.textContent="Terminar prueba";});
  const c=cierraPrueba=OIDO.abre(vs=>{algo=true;o("Escuché: "+vs[0]);});
  setTimeout(()=>{if(cierraPrueba===c)finPrueba(algo?"":"No escuché nada. Revisa el permiso y el volumen del micrófono.");},9000);},250);}));
/* el dictado de Claude se puede cortar solo; cualquier toque en el juego lo retoma */
document.addEventListener("click",()=>{if(!$("juego").hidden&&mic()&&OIDO.motor()==="dictado"&&!OIDO.activo())OIDO.prepara();});
OIDO.listo.then(pintaMic);
pintaAj();aplicaTele();pintaMic();
ver("inicio");
}
