from pathlib import Path
import base64,re,json,struct
h=Path('Astera.html').read_text()
assert all(x not in h for x in ('__GAME__','__SURF__','__ASSETS__','__FONT1__','__MP3__','__W0__','__W1__','__W2__','__W3__'))
assert not re.search('(?:href|src)="https?://',h)
assert base64.b64decode(h.split('data:audio/mpeg;base64,')[1].split('"')[0])==Path('track.mp3').read_bytes()
for i,b in enumerate(re.findall("data:image/webp;base64,([A-Za-z0-9+/=]+)'",h)):assert base64.b64decode(b)==Path('blade%d.webp'%i).read_bytes()
assert i==3
g=json.loads(h.split('const source=')[-1].split(';\nboot(source)')[0])
assert len(g)==95
for n,(_,v,idx,flags) in g.items():
 d=base64.b64decode(v);assert len(base64.b64decode(flags))==len(d)//13*2;l=base64.b64decode(idx)
 assert len(d)%13==0 and len(l)%6==0 and max(k for k, in struct.iter_unpack('<H',l))<len(d)/13,n
assert len(set(re.findall(' id="([^"]+)"',h.split('<script>')[0])))==len(re.findall(' id="([^"]+)"',h.split('<script>')[0]))
print('Offline assets verified. Meshes, music, font placeholders, IDs, 4 WEBP sword previews present')
flags=[base64.b64decode(o[3]) for o in g.values()]
assert set().union(*(set(d[1::2]) for d in flags))>=set([0,1,2,3,4,5,7,8,10])
ms=base64.b64decode(h.split("const inlineMaps='")[1].split("'")[0])
assert ms==Path("maps.bin").read_bytes() and len(ms)==256*256*4*10
for n in range(10):
 d=ms[262144*n:262144*(n+1)]
 # The steel grain runs along Y, inspect both the anisotropy and the variation along X.
 assert len(set(d[0::4]))>12 and len(set(d[1::4]))>1
 if n==3:assert max(d[0::4])-min(d[0::4])>6*(max(d[1::4])-min(d[1::4]))
 else:assert len(set(d[1::4]))>12
 assert len(set(d[2::4]))>10 and len(set(d[3::4]))>1
print('PASS embedded 10-layer normal, roughness and AO maps, per-vertex data and material IDs')
