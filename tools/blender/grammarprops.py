import os,json,bpy
from pathlib import Path
src=Path('../daylight/models.py').read_text()
# Keep all loaded characters and world collections intact. Create the new parts in a separate collection.
exec(src[:src.index("group('01  •")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)","").replace('scene=bpy.context.scene','scene=bpy.data.scenes[1]').replace('scene.world=bpy.data.worlds.new("Sky")','').replace('scene.world.color=(.32,.56,.77)',''))
group('15   •   Ханами   /   Shape Grammar')
baseKind=surfaceKind
def surfaceKind(n,c):return baseKind('Inn',c)
exec(src[src.index("wood='903945'"):src.index("def house(")].replace('18 if iv in [0,2] else 13','10 if iv in [0,2] else 8'))
start()
# 1 unit = one window opening. The grammar supplies the actual width in local space.
for theme in [0,1,2]:
    box(0,0,.722,1,.086,1.444,paper if theme==0 else oak)
    box(0,-.051,.755,.891,.051,1.076,lamp if theme!=2 else '148eaa')
    for s in [-1,1]:
        box(.473*s,-.069,.746,.064,.125,1.492,cinn)
        box(0,-.098,.752+.522*s,1,.072,.089,wood)
        box(0,-.112,.741+.397*s,1,.04,.031,gold if theme else wood)
        if theme==0:box(s*.198,-.086,.752,.032,.055,1.023,wood)
        if theme==1:
            for j in [-1,1]:
                bar((.386*s,-.113,.756),(0,-.113,.756+.387*j),.032,wood,4)
        if theme==2:
            box(s*.317,-.106,.738,.036,.057,1.06,gold)
    if theme==1:egg((0,-.128,.756),(.104,.04,.104),gold,6,3,False)
    if theme==2:tor((0,-.149,.787),.213,.031,gold,12,True)
    finish(['PaperBay','DiamondBay','JadeBay'][theme],(-16+theme*2,43,0))
box(0,0,.695,1,1,1.4,oak)
box(0,0,1.489,1.097,1.123,.207,cinn)
box(0,0,.032,1.091,1.135,.13,wood)
box(0,0,.124,1.101,1.133,.033,gold)
finish('BayCore',(-9,43,0))
# Wraparound balcony pieces.
box(0,-.278,.011,1,.624,.154,wood)
box(0,-.57,.524,1,.083,.086,cinn)
box(0,-.57,.105,1,.061,.041,gold)
for i in [-1,0,1]:
    box(i/3,-.568,.29,.04,.06,.484,wood)
box(0,-.57,.598,.102,.107,.081,gold)
finish('Handrail',(-7,43,0))
roofTop(0,2.81,2.49,1.124)
finish('ClayEaves',(-2,43,0))
# Corner posts with double brackets.
box(0,0,.745,.156,.156,1.51,cinn)
for z in [.21,1.156]:box(0,0,z,.174,.174,.1,gold)
for j in range(3):box(0,0,1.275+.123*j,.251+.146*j,.257+.14*j,.112,wood if j%2==0 else cinn)
finish('RedPost',(2,43,0))
lantern(0,0,0,.156)
finish('FestivalLight',(3.25,43,1))
bar((0,0,0),(0,0,1.617),.11,gold,6,.008)
for j in range(3):tor((0,0,.212+j*.24),.296-j*.047,.048,gold,10)
tor((0,0,1.014),.309,.047,gold,14,True)
egg((0,0,1.014),.124,ice,6,4)
finish('WindFinial',(4.51,43,0))
for s in [-1,1]:
    wire([(0,0,0),(s*.261,0,.269),(s*.278,0,.563),(s*.193,0,.787)],[.122,.087,.045,.009],gold,6)
egg((0,0,.378),(.141,.141,.196),'ff573056',7,4)
finish('FishFinial',(5.7,43,0))
for i in [-1,1]:
    bar((0,0,0),(0,0,.65),.064,gold,6)
    box(i*.193,0,.338,.319,.032,.456,'148eaa')
    egg((i*.193,-.034,.338),(.067,.034,.127),gold,4,2,False)
finish('MarketBanner',(6.91,43,0))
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
            cp=m.copy();cp.name='Grammar / '+c+' / '+str(mid)
            apply(cp,mid);copies[(m,mid)]=cp
        me.materials[i]=copies[(m,mid)]
    projectUV(me,ids)
    if n=='SoftGlow':o.hide_render=True
data=json.load(open('pieces.json'))
data.update(out)
json.dump(data,open('assets.json','w'),separators=(',',':'))
print('meshes',len(data),'added',[(k,len(v[2])//8) for k,v in out.items()])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.getcwd(),'library.blend'),compress=True)
