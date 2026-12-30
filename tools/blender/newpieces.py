import os,json,bpy
from pathlib import Path
src=Path('../daylight/models.py').read_text()
# Keep all loaded characters and world collections intact. Create the new parts in a separate collection.
exec(src[:src.index("group('01  •")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)","").replace('scene=bpy.context.scene','scene=bpy.data.scenes[1]').replace('scene.world=bpy.data.worlds.new("Sky")','').replace('scene.world.color=(.32,.56,.77)',''))
group("14   •   Анимация заданий")
baseKind=surfaceKind
def surfaceKind(n,c):
    if n in ('Bronze','Clapper'):return 3
    if n=='LacquerBowl' and c[:6]!='f6c268':return 5
    return baseKind('Bell' if n=='BellFrame' else n,c)
# Build a split version of the hero's face. Individual eye and mouth surfaces animate locally.
hs=src[src.index('# The jaw'):src.index("head=finish('Head'")]
eyes=hs[hs.index('    rows=[]'):hs.index('    wire([eye(.027')]
lips=hs[hs.index('wire([(-.028'):hs.index('patch([(-.005')]
exec(hs.replace(eyes,'').replace(lips,''))
finish('HeadStory',(-13,31,2))
exec('for s in [-1,1]:\n    def eye(a,b,z):return (s*a,.175-a*a*3.165-.82*(z+.037)**2+b,z)\n'+eyes)
finish('EyeOpen',(-13,31,2))
for s in (-1,1):
    def eye(a,b,z):return (s*a,.175-a*a*3.165-.82*(z+.037)**2+b,z)
    wire([eye(.022,.006,-.041),eye(.046,.008,-.052),eye(.085,.01,-.05),eye(.117,.009,-.032),eye(.132,.009,-.028)],[.0005,.0039,.0047,.004,.0002],'2118347f',7)
finish('EyeRest',(-13,31.7,2))
wire([(-.028,-.004,.003),(-.013,.002,-.001),(.008,.002,-.001),(.027,-.004,.003)],[.0005,.0029,.0029,.0005],'873c4c',6)
egg((0,.001,-.002),(.022,.003,.006),'883f5260',16,6)
egg((0,.004,-.005),(.016,.001,.002),'ef887d9b',12,4)
finish('Smile',(-13,31,1.874))
# The sounding bronze swings independently from the shrine and the clapper.
exec(src[src.index("wood='903945'"):src.index('def house(')])
bell=src[src.index("for i in [-1,1]:",src.index("group('09  •  Shrine")):src.index('finish("Bell"')]
one=bell.index('bar((0,0,2.11)')
two=bell.index('egg((0,0,1.005)')
exec(bell[:one]);finish('BellFrame',(-5,31,0))
exec(bell[one:two]);finish('Bronze',(-5,31,0))
exec(bell[two:]);finish('Clapper',(-5,31,0))
# Luma, the small spirit of Hanami. Lacquered forehead crest, feathery wings and a silk collar.
frost='fffaedb0';mint='60e4e6a8';aqua='1493bb83';shade='173665';yellow='ffcb6193'
body(0,0,[(-.33,.038,.041),(-.26,.144,.139),(-.11,.185,.163),(.034,.12,.117)],aqua,10,False)
egg((0,.062,-.158),(.121,.126,.159),frost,11,7,False)
for s in (-1,1):
    egg((.104*s,.055,-.294),(.066,.085,.057),frost,12,6)
    egg((.151*s,.068,-.143),(.065,.067,.095),mint,12,8)
    egg((.159*s,.071,-.201),(.043,.047,.051),frost,12,8)
tor((0,0,-.045),.187,.037,'d63757',28)
egg((0,.203,-.069),(.044,.022,.062),yellow,4,2,False)
egg((0,.218,-.079),(.02,.016,.028),ice,4,2,False)
for s in (-1,1):
    for i in range(3):
        a=.31+i*1.04
        def tunic(a,r,z):return (s*r*sin(a),r*cos(a),z)
        patch([tunic(a-.29,.155,-.074),tunic(a,.224,-.268),tunic(a+.29,.155,-.074)],'0d6ba1')
        wire([tunic(a-.29,.155,-.074),tunic(a,.224,-.268),tunic(a+.29,.155,-.074)],[.005,.013,.005],gold,4)
finish('LumaCoat',(-2,31,1.43))
egg((0,0,.117),(.302,.258,.248),mint,15,9,False)
egg((0,.057,.091),(.284,.239,.207),frost,16,10,False)
for s in (-1,1):
    body(s*.156,-.02,[(.218,.126,.091),(.319,.105,.068,.058*s,0),(.46,.057,.047,.13*s,-.011),(.555,.005,.006,.136*s,.032)],aqua,12)
    patch([(s*.153,.062,.301),(s*.261,.061,.302),(s*.292,.025,.5)],'ffe093d9')
    egg((s*.115,.265,.123),(.053,.03,.072),'11244a',18,12)
    egg((s*.116,.289,.106),(.038,.013,.043),'137da567',17,10)
    egg((s*.121,.301,.088),(.028,.006,.016),ice,12,6)
    egg((s*.102,.295,.154),.016,'fffffff5',10,6)
    egg((s*.178,.244,.056),(.041,.011,.014),'fc9e8e91',10,6)
    wire([(0,.292,.05),(.022*s,.292,.044),(.044*s,.289,.061)],[.003,.005,.001],shade,5)
    wire([(s*.061,.263,.204),(s*.124,.244,.231),(s*.19,.195,.214)],[.002,.008,.001],aqua)
    wire([(s*.232,-.014,.051),(s*.301,-.021,-.003),(s*.369,-.05,.034)],[.066,.046,.001],mint)
egg((0,.264,.245),(.05,.022,.074),yellow,4,2,False)
egg((0,.281,.245),(.031,.01,.049),'16c2e4d7',4,2,False)
egg((0,.295,.07),(.015,.009,.009),shade,8,4)
for s in (-1,1):
    for j in [0,1]:
        a,b,c=(.222*s,.109,.114-.051*j),((.398-j*.042)*s,.05,.138-.137*j),(.284*s,.089,.059-.056*j)
        patch([a,b,c],frost if j==0 else aqua)
        patch([a,b,(.281*s,.159,.124-.067*j)],mint)
finish('LumaFace',(-2,31,1.43))
for j in range(3):
    a=.56-.42*j;rr=.453-j*.061
    p=V((0,0,0));q=V((cos(a)*rr,-.05,sin(a)*rr))
    wire([p,q*.41+V((0,0,.035)),q*.81+V((0,0,.064)),q],[.023,.071,.051,.003],[aqua,mint,frost,frost,yellow,mint],6,False)
finish('Wing',(-1.83,31,1.33))
tor((0,0,0),.21,.012,yellow,38)
for j in range(4):
    a=j*tau/4
    egg((.21*cos(a),.21*sin(a),0),(.028,.029,.049),yellow,4,2,False)
finish('Corona',(-2,31,2))
# Cut-glass fire and storm seals. Counter-rotating filigree with a rotating jewel inside.
for j,(name,c,h,d) in enumerate([('EmberSeal','ff7924fc','ffdda5fe','bb3239'),('StormSeal','9076fffb','9cfffffc','624ad6')]):
    tor((0,0,0),.21,.018,gold,32,True)
    tor((0,0,0),.182,.007,h,30,True)
    egg((0,0,0),(.102,.079,.173),[c,h,d,h,c,h,d,h],8,2,False)
    for k in range(4):
        a=k*tau/4
        def pos(u,r):return(r*cos(a+u),.003,r*sin(a+u))
        wire([pos(-.46,.21),pos(-.15,.263),pos(0,.35),pos(.15,.263),pos(.46,.21)],[.008,.022,.005,.022,.008],gold,6)
        egg(pos(0,.238),(.035,.028,.034),c,6,3)
    finish(name,(-3+j*.87,29,1.6))
# A decorated bowl for the first meal. The surface varies with the chosen recipe.
body(0,0,[(-.092,.078,.078),(-.058,.113,.113),(.006,.157,.157),(.047,.174,.174),(.051,.157,.157),(.022,.148,.148)],'184b71',24)
tor((0,0,.049),.168,.008,gold,28);tor((0,0,-.071),.104,.006,gold,18)
for i in range(12):
    a=i*tau/12
    egg((.149*cos(a),.149*sin(a),.002),(.016,.016,.024),'e4f6ed',4,2,False)
finish('LacquerBowl',(-1,30,1))
for k,broth in enumerate(['ed7932','f2aa3a','90e6ce']):
    egg((0,0,.032),(.154,.154,.014),broth,26,6)
    for i in range(7):
        a=i*2.39;r=.112*sqrt(i/7)
        egg((r*cos(a),r*sin(a),.046),(.032,.025,.012),[['f7bc47','ff904c','e0d97c','68bb53'],['f3c873','ffdca6','f89b41','e86040'],['deffff','addfa0','b1efff','77ce9a']][k][i%4],7,4)
    finish('Meal'+str(k),(-1,30+k*.46,1))
# Sparks need a controllable radial falloff in the game shader.
patch([(-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1)],'ffffffff')
finish('SoftGlow',(-4,37,2))
# Keep the original models and their packed materials. Use the same managed surface library on new pieces.
from array import array
groups={i:bpy.data.node_groups['PBR   /   '+k] for i,k in enumerate(['Cedar','Granite','Flagstone','Steel','Silk','Ceramic','Water','Leather','Bark','Earth'])}
names=['Cedar','Granite','Flagstone','Steel','Silk','Ceramic','Water','Leather','Bark','Earth']
scales=[.714,1.06,4.1,1.71,2.36,.479,.182,2.38,.51,.68]
nodefile=Path('../daylight/shaders.py').read_text()
exec(nodefile[nodefile.index('def apply('):nodefile.index('used={}')])
copies={}
for n,o in meshes.items():
    me=o.data;ids=[]
    for i,m in enumerate(list(me.materials)):
        c=m.name.split(' ')[-1];mid=surfaceKind(n,c)
        if n=='LacquerBowl' and mid!=3:mid=5
        if n in ('Bronze','Clapper'):mid=3
        if n=='BellFrame': mid=surfaceKind('Bell',c)
        ids.append(mid)
        if (m,mid) not in copies:
            cp=m.copy();cp.name='Story / '+c+' / '+str(mid)
            apply(cp,mid);copies[(m,mid)]=cp
        me.materials[i]=copies[(m,mid)]
    projectUV(me,ids)
    if n=='SoftGlow':o.hide_render=True
data=json.load(open('../daylight/assets.json'))
data.update(out)
json.dump(data,open('assets.json','w'),separators=(',',':'))
print('meshes',len(data),'added',[(k,len(v[2])//8) for k,v in out.items()])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.getcwd(),'pieces.blend'),compress=True)
