# Pone una marca de version en index.html para que el navegador no mezcle archivos viejos guardados con los nuevos. Correr antes de subir.
import re,hashlib,glob,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
h=hashlib.md5()
for f in ['preguntas.js','guion.js','sonido.js','oido.js','juego.js']+sorted(glob.glob('voz/*.mp3')):h.update(open(f,'rb').read())
v='?v='+h.hexdigest()[:8];s=open('index.html').read()
s=re.sub(r'<script>window\.VER=.*?</script>\n','',s);s=re.sub(r'(<script src="\w+\.js)(\?v=\w+)?"',lambda m:m[1]+v+'"',s)
s=s.replace('<script src="preguntas.js','<script>window.VER="'+v+'"</script>\n<script src="preguntas.js',1)
open('index.html','w').write(s);print(v)
