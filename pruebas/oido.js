// falsos positivos del oido y niveles
const fs=require('fs');const D=require('path').join(__dirname,'..')+'/';const {abre,esp,vis,ir,pone}=require('./base.js');
let js=fs.readFileSync(D+'juego.js','utf8');
const {JSDOM}=require('jsdom');
(async()=>{const X=abre({n:640,mic1:true,aj:{respondo:'mic'}},'si','sr'),{w,d,errs}=X;
// reproduce las funciones puras
const toma=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const cod=toma('const plano=','/* ---------- sonido')+toma('const suena=','/* abre el microfono; fn');
const f=new Function(cod+';return{dicho,dicePaso,alias,acierta};')();const B=w.BANCO;
let m=[];B.P.forEach(p=>{const ok=[p[1],...p[2]],x=!!p[6];if(f.dicho([p[0]],ok,x))m.push(p[1]+' | '+p[0]);if(f.dicho([p[5]],ok,x))m.push('pista '+p[1]+' | '+p[5]);if(!f.dicho(['eh creo que es '+p[1].toLowerCase()],ok,x))m.push('NO RECONOCE '+p[1]);if(f.dicePaso([p[0]]))m.push('paso '+p[0])});console.log(m.join('\n'));
B.E.forEach(e=>{const al=f.alias(e);e.o.forEach((o,i)=>{const c=al.map((l,k)=>f.dicho([o],l,true)?k:-1).filter(k=>k>=0);if(c.length!==1||c[0]!==i)console.log('OPC',o,c)});e.i.forEach(([t])=>{const c=al.map((l,k)=>f.dicho([t],l,true)?k:-1).filter(k=>k>=0);if(c.length)console.log('ITEM delata',t,c)})});
console.log(f.dicho(['la caza'],['Casa']),f.dicho(['siglo diecinueve'],f.alias(B.E.find(e=>/Siglo XVI/.test(e.t)))[1]),f.dicePaso(['Paso.']),f.dicho(['no sé'],['Sé']));
const $=i=>d.getElementById(i);ir(d,'ajustes');const b=d.querySelector('#ajustes .bmic');console.log('boton',vis(b));b.click();await esp(300);console.log(d.querySelector('#ajustes .omic').textContent);w.__mic.di('valparaíso');console.log(d.querySelector('#ajustes .omic').textContent);b.click();console.log(b.textContent,w.__mic.act);
pone(w,d,'nivel','b',$('inicio'));console.log('nivel',d.querySelector('#ajustes fieldset[data-aj=nivel] input:checked').value,errs);
const E=f.dicho,x=t=>B.P.find(p=>p[1]===t&&p[6]);console.log('exactas',E(['comieran'],['Comieron'],true),E(['comieron'],['Comieron'],true),E(['sesenta'],['Setenta'],true));process.exit()})();
