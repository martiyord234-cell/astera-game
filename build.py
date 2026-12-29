"""Build the portable, offline game. Only Python's standard library is needed."""
from pathlib import Path
import base64

base=Path(__file__).resolve().parent
def read(n):return (base/n).read_text(encoding="utf-8")
def enc(n):return base64.b64encode((base/n).read_bytes()).decode('ascii')

modules=('engine','world','grammar','actors','play','story','storyplay','ui')
js='\n'.join(read(x+'.js') for x in modules)
ht=read('index.html').replace('__GAME__',js).replace('__SURF__',enc('maps.bin')).replace('__ASSETS__',read('assets.json'))
for key,path in [('__FONT1__','cormorant-garamond.woff'),('__FONT2__','manrope.woff'),('__MP3__','track.mp3')]:
    ht=ht.replace(key,enc(path))
for i in range(4):ht=ht.replace(f'__W{i}__','data:image/webp;base64,'+enc(f'blade{i}.webp'))
for f in ['cormorant-garamond','manrope']:ht+='\n<!--\n'+read('licenses/'+f+'-OFL.txt')+'\n-->'
(base/'Astera.html').write_bytes(ht.encode('utf-8'))
