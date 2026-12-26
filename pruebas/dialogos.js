// muestra lo que se dice en una partida sin adelantar a los rivales, con el tiempo del juego en segundos
const {juega}=require('./base.js');
(async()=>{let ult='',t0=0,uv='',n=0,callado=0,peor=0,ant=0;const au=process.argv[2]||'si',L=[];
const r=await juega('jLider',()=>Math.random()<.9?'ok':'paso',{au:au==='no'?0:au,ade:false,max:45000,ls:{n:2313,v:2,mic1:true,aj:{narra:au==='no'?'no':'auto'}},cada:X=>{const d=X.d,s=X.w.performance.now()/1000,g=d.querySelector('.globo'),v=d.getElementById('voz').textContent,q=d.getElementById('qTurno').textContent+' '+d.getElementById('preg').textContent,di=d.getElementById('dial');
 const k=(g?g.parentElement.querySelector('.nom').firstChild.textContent+': '+g.textContent:di&&di.textContent)||'';
 const rival=!d.getElementById('pregunta').hidden&&/^Responde/.test(q);if(!rival||k+v!==ult+uv)ant=s;else peor=Math.max(peor,s-ant);
 if(k!==ult&&k)L.push(s.toFixed(0)+'s ['+d.getElementById('seg').textContent+'] '+k);if(v!==uv&&v)L.push(s.toFixed(0)+'s ['+d.getElementById('seg').textContent+'] > '+v);if(q!==t0&&d.getElementById('panel').hidden)L.push('   -- '+q);t0=q;ult=k;uv=v;}});
console.log(L.slice(0,+process.argv[3]||90).join('\n'));console.log('peor silencio en turno de rival',peor.toFixed(1),'s |',r.fin.slice(0,60),r.seen.stuck||'',r.errs.join(),JSON.stringify({c:r.X.w.__au&&r.X.w.__au.clips,f:r.X.w.__au&&r.X.w.__au.fallas}));process.exit()})();
