# Musica original para Piso Falso. Bucles sin costura: la cola del eco se suma al comienzo.
import numpy as np,subprocess,os
SR=32000
rng=np.random.default_rng(7)
def hz(m):return 440*2**((m-69)/12)
class Pista:
    def __init__(s,bpm,comp):
        s.b=60/bpm;s.n=int(round(comp*4*s.b*SR));s.L=np.zeros(s.n);s.R=np.zeros(s.n)
    def pon(s,t,x,pan=0,g=1):
        i=int(t*s.b*SR);ix=(i+np.arange(len(x)))%s.n
        np.add.at(s.L,ix,x*g*np.cos((pan+1)*np.pi/4));np.add.at(s.R,ix,x*g*np.sin((pan+1)*np.pi/4))
    def reverb(s,seg=1.8,mez=.25):
        k=int(seg*SR);t=np.arange(k)/SR
        for a in('L','R'):
            ir=rng.normal(size=k)*np.exp(-t*5/seg);ir=np.convolve(ir,np.ones(6)/6,'same');ir/=np.sqrt((ir**2).sum())
            H=np.zeros(s.n);np.add.at(H,np.arange(k)%s.n,ir)
            x=getattr(s,a);w=np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(H),s.n);setattr(s,a,x+mez*w)
def env(n,a,d,s=0,r=.02):
    t=np.arange(n)/SR;e=np.minimum(1,t/a)*((1-s)*np.exp(-t/d)+s);k=int(r*SR);e[-k:]*=np.linspace(1,0,k);return e
def lp(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(f/fc)**4)**.5,len(x))
def pad(ms,dur):
    n=int(dur*SR);t=np.arange(n)/SR;x=0
    for m in ms:
        for d in(-.07,0,.08):
            f=hz(m+d);x=x+sum(np.sin(2*np.pi*f*k*t+rng.random()*6)/k**1.6 for k in range(1,6))
    e=np.minimum(1,t/.5)*np.minimum(1,(dur-t)/.6);return x*e/len(ms)/3
def bajo(m,dur):
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);return lp(sum(np.sin(2*np.pi*f*k*t)/k for k in(1,2,3,4)),500)*env(n,.006,.35,.25)
def pluc(m,dur=.5):
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);return(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*9)+.18*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*16))*env(n,.004,.16)
def bombo():
    n=int(.28*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*13)
def hat(d=.03):
    n=int(.09*SR);x=rng.normal(size=n);x=x-lp(x,6000);return x*np.exp(-np.arange(n)/SR/d)
def chas():
    n=int(.16*SR);x=rng.normal(size=n);x=lp(x,5200)-lp(x,900);return x*np.exp(-np.arange(n)/SR/.05)
def guarda(p,nom,rms=.11,br='64k'):
    y=np.stack([p.L,p.R],1);y=y/np.sqrt((y**2).mean())*rms;y=np.tanh(y*1.1)/1.1
    y2=np.concatenate([y,y]);d=(y2*32000).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',br,'-write_xing','0','-id3v2_version','0',nom],input=d,check=True)
    j=np.abs(y[0]-y[-1]).max();print(nom,round(p.n/SR,4),'s bucle; pico',round(np.abs(y).max(),2),'salto',round(j,3))
O=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'voz','')
def sala(): # espera entre duelos: relajada, 96 bpm
    p=Pista(96,8);ac=[(50,[62,65,69,72]),(46,[62,65,70,74]),(53,[60,65,69,76]),(48,[60,64,67,74])]
    for i in range(8):
        r,c=ac[i%4];p.pon(i*4,pad(c,4*p.b+.3),0,.55)
        for q,d in((0,1),(1.5,.4),(2.5,.9)):p.pon(i*4+q,bajo(r-12,d*p.b),0,.55)
        for k,s in enumerate((0,1.5,2,3,3.5)):p.pon(i*4+s,pluc(c[(k*2+i)%4]+12),.45*(-1)**k,.17)
        for q in(0,2):p.pon(i*4+q,bombo(),0,.42)
        for q in(1,3):p.pon(i*4+q,chas(),.1,.10)
        for q in range(8):p.pon(i*4+q/2+(.04 if q%2 else 0),hat(),.3,.05+.03*(q%2))
    p.reverb();guarda(p,O+'m_sala.mp3')
def duelo(): # pregunta en curso: pulso de suspenso, 112 bpm
    p=Pista(112,8);ac=[(45,[57,60,64]),(45,[57,60,65]),(41,[57,60,65]),(44,[56,59,64])]
    for i in range(8):
        r,c=ac[i//2%4];
        if i%2==0:p.pon(i*4,pad([x+(12 if k==0 else 0) for k,x in enumerate(c)],8*p.b+.3),0,.5)
        for q in range(8):p.pon(i*4+q/2,bajo(r-12+(12 if q in(3,6) else 0),.42*p.b),0,.42)
        for q in(0,.33,2,2.33):p.pon(i*4+q,bombo(),0,.38 if q in(0,2) else .2)
        for k in range(8):
            if (k*3+i)%8<5:p.pon(i*4+k/2+.25,pluc(c[k%3]+24,.3),.6*np.sin(k),.075)
        for q in range(4):p.pon(i*4+q+.5,hat(.02),-.3,.06)
    p.reverb(1.6,.3);guarda(p,O+'m_duelo.mp3',.10)
def final(): # juego final: mas rapida, 132 bpm
    p=Pista(132,8);ac=[(50,[62,65,69]),(50,[62,65,70]),(46,[62,65,70]),(45,[61,64,69])]
    for i in range(8):
        r,c=ac[i//2%4]
        if i%2==0:p.pon(i*4,pad(c,8*p.b+.2),0,.5)
        for q in range(16):p.pon(i*4+q/4,bajo(r-12+(12 if q%4==2 else 0),.22*p.b),0,.34)
        for q in range(4):p.pon(i*4+q,bombo(),0,.42)
        for q in(1,3):p.pon(i*4+q,chas(),0,.13)
        for k in range(16):p.pon(i*4+k/4,pluc(c[(k+i)%3]+12+(12 if k%5==0 else 0),.22),.5*(-1)**k,.075)
        for q in range(8):p.pon(i*4+q/2+.25,hat(.018),.3,.06)
    p.reverb(1.2,.22);guarda(p,O+'m_final.mp3',.11)
def cortina(nom,notas,bpm,fin): # golpes cortos
    p=Pista(bpm,3)
    for t,ms,d in notas:
        for m in ms:
            p.pon(t,pad([m],d*p.b+.35),0,.35);p.pon(t,pluc(m+12,.6),0,.35)
        p.pon(t,bajo(min(ms)-24,d*p.b),0,.6);p.pon(t,bombo(),0,.6)
    p.reverb(1.4,.3)
    y=np.stack([p.L,p.R],1)[:int(fin*SR)];y=y/np.abs(y).max()*.6;k=int(.5*SR);y[-k:]*=np.linspace(1,0,k)[:,None]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','64k','-write_xing','0','-id3v2_version','0',O+nom],input=(y*32000).astype('<i2').tobytes(),check=True);print(nom,fin)
sala();duelo();final()
cortina('m_entrada.mp3',[(0,[62,65,69],.5),(.75,[62,65,69],.5),(1.5,[64,67,70],.5),(2,[65,69,72],1),(3.5,[67,70,74],.5),(4,[69,73,76],1),(5.5,[69,73,76],.4),(6,[62,66,69,74],3)],126,4.8)
cortina('m_triunfo.mp3',[(0,[65,69,72],.4),(.5,[65,69,72],.4),(1,[67,70,74],.4),(1.5,[69,72,77],2.4)],120,2.6)
