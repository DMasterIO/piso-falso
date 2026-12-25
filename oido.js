// Escucha respuestas por el microfono. Dos motores: el dictado de Claude (dentro de claude.ai)
// o el reconocimiento de voz del navegador (Chrome y Edge, en un sitio https propio).
window.crearOido=function(alEstado){
"use strict";
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
let marco=true;try{marco=window.top!==window;}catch(e){}
let motor=null,sirve=null,motivo="",dic=null,oyente=null,ultima=0;
// sirve: null = no se sabe, true, false
const listo=(async()=>{
 try{if(window.claude&&window.claude.use)dic=await window.claude.use("dictation");}catch(e){}
 if(dic){motor="dictado";
  dic.onPartial(e=>llega("d"+seg,[e.text],false));
  dic.onFinal(e=>{llega("d"+seg,[e.text],true);seg++;});
  dic.onState(e=>{activo=e.state!=="idle";if(e.state==="idle"&&/not_granted|unavailable/.test(e.reason||""))falla(e.reason==="not_granted"?"permiso":"vista");});}
 else if(SR&&!marco)motor="navegador";
 else falla(SR?"vista":"navegador");
 return motor;})();
let seg=0,activo=false;
function falla(m){sirve=false;motivo=m;alEstado&&alEstado(false);}

/* cada trozo de voz trae varias versiones posibles; se descarta lo dicho antes de abrir */
let corte={s:null,n:0},hoy={s:null,n:0};
const pals=t=>t.trim().split(/\s+/).filter(Boolean);
function llega(s,alts,fin){
 alts=alts.filter(Boolean);if(!alts.length)return;
 hoy={s,n:pals(alts[0]).length};ultima=performance.now();
 if(!oyente)return;
 const n=corte.s===s?corte.n:0,v=alts.map(a=>pals(a).slice(n).join(" ")).filter(Boolean);
 if(v.length)oyente(v,fin);}
const marca=()=>{corte={s:hoy.s,n:hoy.n};};

/* reconocimiento del navegador: una sesion por pregunta, que se reanuda si se corta sola */
let rec=null,vuelta=0,fallos=0;
function arrancaSR(probar){
 return new Promise(res=>{
  const r=new SR(),mia=++vuelta;let hecho=false;const fin=v=>{if(!hecho){hecho=true;res(v);}};
  r.lang="es-CL";r.continuous=true;r.interimResults=true;r.maxAlternatives=4;rec=r;
  r.onstart=()=>{sirve=true;fin(true);if(probar){if(rec===r)rec=null;try{r.abort();}catch(e){}if(oyente)arrancaSR(false);}};
  r.onresult=e=>{fallos=0;for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i],a=[];for(let k=0;k<x.length;k++)a.push(x[k].transcript);llega("s"+mia+"."+i,a,x.isFinal);}};
  r.onerror=e=>{if(/not-allowed|service-not-allowed/.test(e.error))falla("permiso");else if(e.error==="audio-capture")falla("microfono");else if(e.error==="network"&&++fallos>2)falla("red");fin(false);};
  r.onend=()=>{fin(false);if(rec===r)rec=null;if(!probar&&oyente&&sirve!==false&&mia===vuelta)setTimeout(()=>{if(oyente&&!rec&&mia===vuelta)arrancaSR(false);},120);};
  try{r.start();}catch(e){rec=null;fin(false);}});}
function paraSR(){const r=rec;rec=null;vuelta++;if(r)try{r.abort();}catch(e){}}

/* llamar desde un toque: pide permiso y deja listo el dictado */
function prepara(){
 if(sirve===false&&motivo!=="permiso")return Promise.resolve(false);
 if(motor==="dictado"){if(activo)return Promise.resolve(true);
  return dic.start({language:"es"}).catch(e=>{if(e&&e.code==="unavailable")return dic.start();throw e;}).then(()=>{sirve=true;return true;}).catch(e=>{const c=e&&e.code;if(c==="not_granted")falla("permiso");else if(c==="unavailable")falla("vista");return false;});}
 if(motor==="navegador"){if(rec)return Promise.resolve(true);if(sirve===true)return Promise.resolve(true);sirve=null;return arrancaSR(true);}
 return listo.then(()=>false);}
/* empieza a entregar lo que oye a fn(versiones,final). Devuelve la funcion que cierra */
function abre(fn){
 marca();oyente=fn;alEstado&&alEstado(true);
 if(motor==="navegador"&&sirve!==false&&!rec)arrancaSR(false);
 return()=>{if(oyente!==fn)return;oyente=null;alEstado&&alEstado(false);if(motor==="navegador")paraSR();};}
function apaga(){oyente=null;paraSR();if(dic&&activo)dic.stop().catch(()=>{});}
const TXT={permiso:"El navegador no dio permiso para el micrófono. Actívalo en los permisos de la página.",microfono:"No encontré un micrófono en este equipo.",red:"El reconocimiento de voz no respondió. Revisa tu conexión.",
 vista:"Esta vista no deja usar el micrófono. Abre la página en Chrome.",navegador:"Este navegador no reconoce la voz. Prueba con Chrome."};
return{listo,prepara,abre,marca,apaga,sirve:()=>sirve,motor:()=>motor,activo:()=>motor==="dictado"?activo:!!rec,porque:()=>TXT[motivo]||"",reciente:ms=>performance.now()-ultima<ms};
};
