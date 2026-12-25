// varias partidas seguidas con la misma memoria: que salgan todos los temas y juegos y que no se repitan preguntas
const {juega}=require('./base.js');
(async()=>{let ls={n:2314,v:2};const v=new Set();let rep=0,tot=0;const tem={};
for(let i=0;i<5;i++){let T=new Set(),J=new Set(),P=null;const r=await juega(i%2?'jRival':'jLider',()=>'ok',{ls,salta:true,max:50000,cada:X=>{P=P||new Map(X.w.BANCO.P.map(p=>[p[0],p[3]]));const q=X.d.getElementById('preg').textContent,t=X.d.getElementById('qTipo').textContent;if(t)J.add(t);if(P.has(q))T.add(P.get(q));}});
 for(const q of r.seen.qs||[]){if(!P.has(q))continue;tot++;if(v.has(q))rep++;v.add(q);}ls=JSON.parse(r.X.w.localStorage.pisofalso1);console.log('partida',i+1,r.fin.slice(0,50),r.seen.stuck||'',r.errs.join(),'temas',T.size,'juegos',[...J].filter(x=>!/\?/.test(x)&&!x.startsWith('Categ')).join(', '));}
console.log('preguntas',tot,'repetidas',rep,JSON.stringify(ls.tem));process.exit()})();
