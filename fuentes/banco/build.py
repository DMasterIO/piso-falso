import re,unicodedata,json,collections,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def n(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
Q=[];tema=None;warn=0
for f in ['p1','p2','p3','p4']:
    for i,l in enumerate(open(f+'.txt')):
        l=l.strip()
        if not l: continue
        if l[0]=='@': tema=l[1:];continue
        p=l.split(';')
        if len(p)!=4: print('BAD',f,i+1,l);warn+=1;continue
        d,q,a,h=p; v=a.split('|')
        Q.append(dict(q=q,a=v[0],v=v[1:],t=tema,d=int(d),h=h))
VIEJAS=len(Q)
# tablas: una plantilla y muchas palabras
def genero(l):
    o=list(l)
    for x in l:
        if ' ' in x: continue
        if x.endswith('o'): y=x[:-1]+'a'
        elif x.endswith('és'): y=x[:-2]+'esa'
        elif re.search('(d|t|s|lt)or$',x): y=x+'a'
        else: continue
        if y not in o:o.append(y)
    return o
tema=None;pl=None
for i,l in enumerate(open('tablas.txt')):
    l=l.strip()
    if not l or l[0]=='#': continue
    if l[0]=='@': tema=l[1:];continue
    if l[0]=='%': d0,pl,pi=l[1:].split(';');continue
    for it in l.split(', '):
        d=d0
        if '~' in it: it,d=it.split('~')
        if it.count('>')!=1: print('BAD tabla',i+1,it);continue
        w,r=it.split('>');v=r.split('|')
        if pl.startswith(('Así se llama a quien','Es la persona que','Es el adjetivo')): v=genero(v)
        a=v[0][0].upper()+v[0][1:];s1=re.sub('[^a-zñáéíóúü]','',v[0].lower())
        h=pi.replace('{n}',str(len(s1))).replace('{u}',s1[-3:]).replace('{p}',s1[0].upper())
        Q.append(dict(q=pl.replace('{}',w),a=a,v=v[1:],t=tema,d=int(d),h=h,x=1))
import cuentas
for d,q,v,h in cuentas.todas(): Q.append(dict(q=q,a=v[0],v=v[1:],t='Números y cálculo',d=d,h=h,x=1))
tema=None
for i,l in enumerate(open('p6.txt')):
    l=l.strip()
    if not l: continue
    if l[0]=='@': tema=l[1:];continue
    p=l.split(';')
    if len(p)!=4: print('BAD p6',i+1,l);continue
    v=p[2].split('|');Q.append(dict(q=p[1],a=v[0],v=v[1:],t=tema,d=int(p[0]),h=p[3]))
seen=collections.defaultdict(list)
for x in Q:
    seen[n(x['q'])].append(x)
    for v in ([] if x.get('x') else [x['a']]+x['v']):
        for w in n(v).split():
            if len(w)>3 and w[:max(4,len(w)-2)] in n(x['q']) : print('LEAK q',x['a'],'|',x['q'])
            if len(w)>3 and w[:max(4,len(w)-2)] in n(x['h']) : print('LEAK h',x['a'],'|',x['h'])
    if len(n(x['a']).replace(' ',''))>24: print('LONG',x['a'])
for k,v in seen.items():
    if len(v)>1: print('DUP',k)
c=collections.Counter(n(x['a']) for x in Q)
print('RESP REP',sum(1 for v in c.values() if v>1));print('viejas',VIEJAS)
print('una palabra corta',[x['a'] for x in Q if len(n(x['a']))<3])
E3=[]
for l in open('e3.txt'):
    l=l.strip()
    if not l: continue
    if l[0]=='#':
        p=l[1:].split('|');E3.append(dict(t=p[0],o=p[1:],i=[]));continue
    s,k=l.rsplit('>',1);E3[-1]['i'].append([s,int(k)-1])
AD=[]
for l in open('ad.txt'):
    l=l.strip()
    if not l: continue
    if l[0]=='#':
        p=l[1:].split('|');AD.append(dict(c=p[0],a=p[1],v=[z for z in p[2].split(';') if z],p=[]));continue
    AD[-1]['p'].append(l)
for a in AD:
    if len(a['p'])!=8: print('AD!=8',a['a'],len(a['p']))
    for v in [a['a']]+a['v']:
        for p in a['p']:
            if n(v) in n(p): print('LEAK ad',v,p)
for e in E3:
    if len(e['i'])<10 or len(set(k for _,k in e['i']))<3: print('E3',e['t'],len(e['i']))
D=[l.strip().split('|') for l in open('des.txt') if l.strip()]
an=collections.defaultdict(list)
for w,_ in D: an[''.join(sorted(n(w)))].append(w)
allw=set(n(x['a']) for x in Q)
print('ANAG',[v for v in an.values() if len(v)>1]); print('DESLEN',[w for w,_ in D if not 5<=len(w)<=10])
print(len(Q),collections.Counter(x['t'] for x in Q),collections.Counter(x['d'] for x in Q),len(E3),sum(len(e['i']) for e in E3),len(AD),len(D))
# hay que decir la forma exacta: 'comieron' no vale por 'comieran', ni 'sesenta' por 'setenta'
def exacta(x): return x['t'] in('Palabras y verbos','Números y cálculo') or bool(re.match('Es el (diminutivo|aumentativo|plural|femenino|masculino|superlativo)|Completa con el verbo|Completa la orden',x['q']))
# gemelas.txt: otras palabras que salen con las mismas letras y tambien valen en 'letras desordenadas'
GEM={k:v.split(',') for k,v in (l.strip().split(':') for l in open('gemelas.txt') if ':' in l)}
def j(o): return json.dumps(o,ensure_ascii=False,separators=(',',':'))
o='// Banco de preguntas de Piso Falso. Se genera con fuentes/banco/build.py.\nwindow.BANCO={\nP:[\n'+',\n'.join(j([x['q'],x['a'],x['v'],x['t'],x['d'],x['h']]+([1] if exacta(x) else [])) for x in Q)+'\n],\nE:[\n'+',\n'.join(j(e) for e in E3)+'\n],\nA:[\n'+',\n'.join(j(a) for a in AD)+'\n],\nD:[\n'+',\n'.join(j(d) for d in D)+'\n],\nG:'+j(GEM)+'};\n'
open('../../preguntas.js','w').write(o)
