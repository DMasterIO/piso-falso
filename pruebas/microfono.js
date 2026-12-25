const {juega,abre,esp,vis}=require('./base.js');const fs=require('fs');
const mix=p=>()=>Math.random()<p?'ok':Math.random()<.25?'paso':Math.random()<.5?'mal':'nada';
(async()=>{const T=[];const run=(n,...a)=>T.push(juega(...a).then(r=>console.log(n,'=>',r.fin.slice(0,70),r.seen.stuck||'',r.errs.join().slice(0,300),'juez',r.seen.juez||0,'inicios',r.X.w.__mic.inicios,'habló',r.seen.hab||0)));
const L=n=>({n:640,mic1:true,aj:{respondo:'mic',tele:true,nivel:n}});
for(const mi of ['sr','dic','niega'])for(const [i,n] of ['a','1','b','v'].entries())run(mi+' '+n,i%2?'jRival':'jLider',mix(.8),{au:'si',ls:L(n),mi,salta:true,max:50000});
for(const t of ['normal','desord','entre3','adivina','final'])for(const mi of ['sr','dic'])run('P '+mi+' '+t,'p:'+t,mix(.75),{au:'si',ls:L('1'),mi,max:50000});
run('viejo voz->mic','p:normal',()=>'ok',{au:'si',ls:{n:640,aj:{respondo:'voz',tele:true,nivel:'0'}},mi:'sr',max:50000});
await Promise.all(T);process.exit()})();
