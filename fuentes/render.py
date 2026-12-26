import re,json,subprocess,os,sys,hashlib
from concurrent.futures import ThreadPoolExecutor
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);TMP=os.environ.get('VOZ_TMP','/tmp/voz-piso-falso');os.makedirs(TMP,exist_ok=True)
from guion import N,G,R as DIALOGO
js="global.window={};require('vm').runInThisContext(require('fs').readFileSync('preguntas.js','utf8'));console.log(JSON.stringify(window.BANCO))"
B=json.loads(subprocess.check_output(['node','-e',js],cwd=RAIZ))
packs=[]  # (nombre,[(clave,texto)])
c=[(f'{k}.{i}',t) for k,v in G.items() for i,t in enumerate(v) if '{n}' not in t]
packs.append(('g',c))
# un paquete por nombre, para bajar solo los de quienes juegan
for x,n in enumerate(N):packs.append((f'n{x}',[(f'{k}.{i}.{n}',t.replace('{n}',n)) for k,v in G.items() for i,t in enumerate(v) if '{n}' in t]))
# los concursantes usan esta misma voz, y la pagina les cambia el tono
packs.append(('r',[(f'r_{k}.{i}',t) for k,v in DIALOGO.items() for i,t in enumerate(v)]))
P=B['P']
cortes=[(s,min(s+20,len(P))) for s in range(0,640,20)]+[(s,min(s+30,len(P))) for s in range(640,len(P),30)]
for num,(a,b) in enumerate(cortes):
    packs.append((f'p{num}',[x for i in range(a,b) for x in ((f'q{i}',P[i][0]),(f'h{i}',P[i][5]),(f'a{i}',P[i][1]))]))
E=B['E']
for s in range(0,len(E),5):
    l=[]
    for i in range(s,min(s+5,len(E))):
        l.append((f'et{i}',E[i]['t']))
        for j,o in enumerate(E[i]['o']):l.append((f'eo{i}.{j}',o))
        for j,o in enumerate(E[i]['i']):l.append((f'e{i}.{j}',o[0]))
    packs.append((f'e{s//5}',l))
A=B['A']
for s in range(0,len(A),9):
    l=[]
    for i in range(s,min(s+9,len(A))):
        l.append((f'ar{i}',A[i]['a']))
        for j,o in enumerate(A[i]['p']):l.append((f'ap{i}.{j}',o))
    packs.append((f'a{s//9}',l))
for s in range(0,len(B['D']),80):
    packs.append((f'd{s//80}',[x for i,d in list(enumerate(B['D']))[s:s+80] for x in ((f'da{i}',d[0]),(f'dh{i}',d[1]))]))
def seseo(t):
    t=t.replace("'",'').replace('«','').replace('»','').replace('...',',').replace('¡Eureka!','Eureka')
    t=re.sub(r'sc(?=[eiéí])','s',t);t=re.sub(r'(?<!c)c(?=[eiéí])','s',t);t=re.sub(r'C(?=[eiéí])','S',t);t=re.sub(r'cc(?=[eiéí])','cs',t)
    t=t.replace('z','s').replace('Z','S')
    return t if t[-1] in '.!?' else t.rstrip(',')+'.'
R=0.85
AF=f"asetrate={int(16000*R)},aresample=22050,atempo={1/R:.4f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=85,equalizer=f=2800:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,aecho=0.9:0.6:23|41:0.10|0.06,loudnorm=I=-17:TP=-2:LRA=7,aresample=22050,apad=pad_dur=0.06"
def uno(t):
    h=hashlib.md5(t.encode()).hexdigest();o=f'{TMP}/{h}.mp3'
    if not os.path.exists(o):
        import threading;u=threading.get_ident();w=f'{TMP}/{h}.{u}.wav';tt=f'{o}.{u}.t.mp3'
        subprocess.run(['pico2wave','-l','es-ES','-w',w,f'<speed level="108"><pitch level="88">{seseo(t)}</pitch></speed>'],check=True,capture_output=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',AF,'-ac','1','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',tt],check=True)
        os.rename(tt,o);os.remove(w)
    return open(o,'rb').read()
if __name__=='__main__':
    os.makedirs(RAIZ+'/voz',exist_ok=True)
    m={};tot=0
    with ThreadPoolExecutor(6) as ex:
        for name,l in packs:
            d=list(ex.map(lambda x:uno(x[1]),l));off=0
            for (k,t),b in zip(l,d):m[k]=[name,off,len(b)];off+=len(b)
            open(f'{RAIZ}/voz/{name}.mp3','wb').write(b''.join(d));tot+=off
    # manifiesto compacto: por paquete, claves y largos
    man={};
    for name,l in packs:man[name]=[[k for k,_ in l],[m[k][2] for k,_ in l]]
    open(RAIZ+'/guion.js','w').write('// Guion del conductor y mapa de la voz grabada (sintetica, SVOX Pico).\nwindow.GUION='+json.dumps({**G,**{'r_'+k:v for k,v in DIALOGO.items()}},ensure_ascii=False,indent=0)+';\nwindow.VOZ='+json.dumps(man,ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(m),'clips',len(packs),'paquetes',tot/1e6,'MB')
