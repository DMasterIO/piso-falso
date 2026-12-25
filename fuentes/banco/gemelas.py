# Rehace gemelas.txt con una lista de palabras (paquete wspanish). Se corre despues de build.py si cambia el banco.
import json,re,subprocess,unicodedata,collections
pl=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
B=json.loads(subprocess.check_output(['node','-e',"global.window={};require('vm').runInThisContext(require('fs').readFileSync('../../preguntas.js','utf8'));console.log(JSON.stringify([window.BANCO.D.map(x=>x[0]),window.BANCO.P.filter(p=>!p[6]).map(p=>p[1])]))"]))
W=collections.defaultdict(set)
for w in open('/usr/share/dict/spanish',encoding='latin1'):
    t=pl(w.strip())
    if 5<=len(t)<=10 and t.isalpha():W[''.join(sorted(t))].add(t)
o={}
for w in B[0]+[a for a in B[1] if re.fullmatch('[a-záéíóúüñ]{5,9}',a,re.I)]:
    p=pl(w);x=sorted(W[''.join(sorted(p))]-{p})
    if x:o[p]=x
open('gemelas.txt','w').write('\n'.join(k+':'+','.join(v) for k,v in sorted(o.items()))+'\n');print(len(o))
