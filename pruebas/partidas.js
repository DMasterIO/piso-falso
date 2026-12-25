const {juega,abre,esp,vis}=require('./base.js');
const mix=p=>()=>Math.random()<p?'ok':Math.random()<.3?'paso':Math.random()<.5?'mal':'nada';
(async()=>{const T=[];const run=(n,...a)=>T.push(juega(...a).then(r=>console.log(n,'=>',r.fin.slice(0,60),r.seen.stuck||'',r.errs.join().slice(0,300),JSON.stringify((({clips,fallas,mus,dicho})=>({clips,fallas,mus,d:dicho.length}))(r.X.w.__au||{dicho:[]})),'juez',r.seen.juez||0)));
const voz={n:638,aj:{respondo:'voz',tele:true}};
for(const [k,au] of [['grab','si'],['equipo','equipo'],['mudo','mudo'],['nada',0]]){
 run(k+' lider','jLider',mix(.85),{au,ade:k!=='grab',max:95000});run(k+' rival','jRival',mix(.85),{au,salta:true,max:95000});
 run(k+' alta lider','jLider',mix(.93),{au,ls:voz,max:95000});run(k+' alta rival','jRival',mix(.93),{au,ls:voz,max:95000});}
for(const t of ['normal','desord','entre3','adivina','final'])run('P alta '+t,'p:'+t,mix(.7),{au:'si',ls:voz});
run('alta perfecta','jLider',()=>'ok',{au:'si',ls:voz,max:95000});
let rn;run('pierde final alta','jLider',()=>'ok',{au:'equipo',ls:voz,max:95000});
await Promise.all(T);process.exit()})();
