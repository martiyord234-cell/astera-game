"""Build the portable, offline game. Only Python's standard library is needed."""
from pathlib import Path
import base64,json

base=Path(__file__).resolve().parent
def read(n):return (base/n).read_text(encoding="utf-8")
def enc(n):return base64.b64encode((base/n).read_bytes()).decode('ascii')

def game_meshes():
    """Index repeated RGBA + material values only in the portable file."""
    meshes=json.loads(read('assets.json'))
    def b64(data):return base64.b64encode(data).decode('ascii')
    for name,(scale,vertices,indices,details) in meshes.items():
        raw=base64.b64decode(vertices)
        aux=bytearray(base64.b64decode(details))
        table={}
        packed=bytearray()
        for i,k in enumerate(range(0,len(raw),13)):
            pair=raw[k+9:k+13]+aux[2*i+1:2*i+2]
            index=table.setdefault(pair,len(table))
            # The decoder also accepts original meshes with >256 materials.
            if index>255:break
            packed.extend(raw[k:k+9])
            aux[2*i+1]=index
        else:
            meshes[name]=[scale,b64(packed),indices,b64(aux),b64(b''.join(table))]
    return json.dumps(meshes,separators=(',',':'))

modules=('engine','world','grammar','actors','play','story','storyplay','ui')
js='\n'.join(read(x+'.js') for x in modules)
ht=read('index.html').replace('__GAME__',js).replace('__SURF__',enc('maps.bin')).replace('__ASSETS__',game_meshes())
for key,path in [('__FONT1__','cormorant-garamond.woff'),('__FONT2__','manrope.woff'),('__MP3__','track.mp3')]:
    ht=ht.replace(key,enc(path))
for i in range(4):ht=ht.replace(f'__W{i}__','data:image/webp;base64,'+enc(f'blade{i}.webp'))
for f in ['cormorant-garamond','manrope']:ht+='\n<!--\n'+read('licenses/'+f+'-OFL.txt')+'\n-->'
(base/'Astera.html').write_bytes(ht.encode('utf-8'))
