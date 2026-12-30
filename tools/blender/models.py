import bpy, bmesh, json, os, math, random as R, struct, base64
from math import sin,cos,pi,sqrt,tau
from mathutils import Vector as V, Matrix
R.seed(435)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.world=bpy.data.worlds.new("Sky")
scene.world.color=(.32,.56,.77)
out={}; palette={}; meshes={}; actors={}
def group(name):
    global col
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
def start():
    global vs,fs,ms,sm
    vs=[];fs=[];ms=[];sm=[]
def ring(points):
    k=len(vs); vs.extend(points)
    return list(range(k,len(vs)))
def face(ids,c,s=False):
    fs.append(ids);ms.append(c);sm.append(s)
def patch(points,c):
    face(ring(points),c)
def link(a,b,c,s=False,closed=True):
    n=len(a)
    for i in range(n if closed else n-1):
        j=(i+1)%n;face([a[i],a[j],b[j],b[i]],c if isinstance(c,str) else c[i%len(c)],s)
def loft(lines,c,s=False,closed=True,cap=True):
    last=None
    for line in lines:
        cur=ring(line)
        if last: link(last,cur,c,s,closed)
        elif cap: face(cur[::-1],c if isinstance(c,str) else c[0])
        last=cur
    if cap:face(cur,c if isinstance(c,str) else c[0])
def body(x,y,rows,c,n=12,s=True,ph=0):
    lines=[]
    for row in rows:
        z,w,h,*extra=row
        dx,dy=extra if extra else (0,0)
        lines.append([(x+dx+w*cos(i*tau/n+ph),y+dy+h*sin(i*tau/n+ph),z) for i in range(n)])
    loft(lines,c,s)
def egg(p,rad,c,n=10,m=6,s=True,rough=0):
    x,y,z=p
    if isinstance(rad,(float,int)): rad=(rad,)*3
    a,b,d=rad
    lines=[]
    for j in range(m+1):
        t=(j/m-.5)*3.1315
        row=[]
        for i in range(n):
            l=i*tau/n+.27*(j%2);f=1+R.uniform(-rough,rough) if rough else 1
            row.append((x+a*f*cos(l)*cos(t),y+b*f*sin(l)*cos(t),z+d*f*sin(t)))
        lines.append(row)
    loft(lines,c,s)
def bar(p,q,w,c,n=7,w2=None,s=False):
    p=V(p);q=V(q);d=(q-p).normalized()
    u=d.cross(V((0,0,1)) if abs(d.z)<.95 else V((0,1,0))).normalized()
    v=d.cross(u)
    if w2==None:w2=w
    loft([[a+r*(cos((i+.5)*tau/n)*u+sin((i+.5)*tau/n)*v) for i in range(n)] for a,r in [(p,w),(q,w2)]],c,s)
def wire(ps,w,c,n=6,s=False):
    for i in range(len(ps)-1):
        bar(ps[i],ps[i+1],w[i] if isinstance(w,list) else w,c,n,w[i+1] if isinstance(w,list) else w,s)
def box(x,y,z,a,b,h,c,yaw=0):
    u,v=cos(yaw),sin(yaw)
    loft([[(x+.5*(i*a*u-j*b*v),y+.5*(i*a*v+j*b*u),z+t*h*.5) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]],c)
def tor(p,r,w,c,n=36,vert=False):
    x,y,z=p
    lines=[]
    for i in range(n+1):
        a=tau*i/n
        row=[]
        for k in range(5):
            b=k*tau/5
            l=(r+w*cos(b))
            row.append((x+l*cos(a),y-w*sin(b),z+l*sin(a)) if vert else (x+l*cos(a),y+l*sin(a),z+w*sin(b)))
        lines.append(row)
    loft(lines,c,True,True,False)
def color(c):
    return [int(c[i:i+2],16) for i in (0,2,4)]+[int(c[6:8],16) if len(c)>6 else 0]
def lin(x):return (x/255)**2.2
def mat(c):
    if c not in palette:
        m=bpy.data.materials.new('Ink '+c); r,g,b,e=color(c)
        m.diffuse_color=(lin(r),lin(g),lin(b),1.0);m.roughness=.65
        if True:
            m.use_nodes=True; sh=m.node_tree.nodes.get("Principled BSDF")
            sh.inputs["Base Color"].default_value=m.diffuse_color
            sh.inputs["Roughness"].default_value=.31 if c in ['ffe3977f','eaa848','f6c268','ffc357','e5f1fc','fff4b6','ffdc83ee'] else .72
            if sh.inputs["Roughness"].default_value<.4:sh.inputs["Metallic"].default_value=.52
            sh.inputs['Emission Color'].default_value=m.diffuse_color
            sh.inputs['Emission Strength'].default_value=.108+e/225
        palette[c]=m
    return palette[c]
from mathutils.bvhtree import BVHTree
def surfaceKind(n,c):
    c=c[:6]
    if c in ('f6c268','eaa848','ffcd68','d79848','e5a450','ffd594','ffcb77','bc763c','e5f1fc','a9a9bb','b98143','a57a48','dca657','e9bd7a','464158','b79664'):return 3
    if n in ('Dawnglass','Maple','Dawnstar','Tide','Gauntlet','Raiken','LuckyCharm'):return 3
    if n in ('SilkLink','SilkEnd') and c not in ('ffc65a','ffd780'):return 4
    if n in ('Jacket','Coat','Thigh','Arm1','Arm-1','Glove','Boot','Ribbon'):
        if c in ('74f4ff','ffcead','1ac5de'):return 10
        if n in ('Boot','Glove') or c in ('a75e37','442541','774038','ae5539'):return 7
        return 4
    if n in ('Bloom','Grove','BloomL','GroveL'):return 8 if c in ('533044','3f3842') else 10
    if n in ('Paving','Cliff','Bluff','Spire','Pebble','Beacon'):return 1
    if n=='Kitsura' and c in ('fff1cc','fff5dc','923144','c93c31','e5393b'):return 5
    if n=='Arena':return 2
    if n=='Azalea':return 5 if c in ('216388','184567','fff1ce','52bac4') else 10
    if n in ('Inn','SkyTemple','SkyTempleL','InnL','Forge','Bridge','Fence','Gate','Lamp','Chest','Bell','Pot','Cart'):
        if c in ('263861','3383a1','245377','343653','1b4860'):return 5
        if c in ('768095','837888','746578','384050','625664','4c4651'):return 1
        if c in ('ffda65','ffb662','ff5730','ff6f24','fa3425','ffd670','74f4ff'):return 10
        if c in ('148eaa','ffe7b6','e5393b','1c4670','774190','ab2946','da433d','af3242','ef6254'):return 4
        return 0
    return 10

# Cosine-distributed short range visibility integration, deterministic per vertex.
def visibility(me,name):
    radius=.145 if name in ('Jacket','Coat','Ribbon','Boot','Arm1','Arm-1','Thigh','Glove','Kuro','KuroHead','Azalea','Cart') else .052 if name=='Head' else .23 if name in ('Paving','Chest','Forge','Maple','Dawnstar','Dawnglass','Tide') else .88 if name in ('Inn','InnL','Gate','SkyTemple','SkyTempleL','Bridge','Grove','Bloom') else .431
    if name in ('Grass','Fire','Spark','Disk','Slash','Bird','Petal','Ring','Sphere','Iris','Floret','Daisy','Reed','Bush','BloomL','GroveL','BloomCanopy','GroveCanopy'):return lambda v,n:255
    tree=BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[tuple(t.vertices) for t in me.loop_triangles],all_triangles=True)
    count=20 if radius<.5 else 13
    rays=[(sqrt((i+.5)/count)*cos(i*2.39996),sqrt((i+.5)/count)*sin(i*2.39996),sqrt(1-(i+.5)/count)) for i in range(count)]
    def at(v,n):
        if n.length_squared<.2:return 255
        u=n.orthogonal().normalized();w=n.cross(u);p=v+n*(radius*.009)
        loss=0.
        for a,b,c in rays:
            d=tree.ray_cast(p,u*a+w*b+n*c,radius)[3]
            if d!=None:loss+=1-(d/radius)**.73
        return round(255*(1-.79*loss/count))
    return at

# Preserve smooth irises, but give hair, armour and spirit silhouettes real planar facets.
facetedCast={'Jacket','Coat','Thigh','Glove','Boot','Arm1','Arm-1','Kitsura','Tail',
             'Raiken','Gauntlet','Imp','Kuro','KuroHead','KuroTail','Wing','Corona','LumaCoat','LumaFace'}
def finish(name,loc=(0,0,0),parent=None):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vs,[],fs)
    colors=list(dict.fromkeys(ms))
    for c in colors:me.materials.append(mat(c))
    for i,p in enumerate(me.polygons):
        c=ms[i][:6]
        is_cast=name in facetedCast or name in ('Head','HeadStory')
        is_eye=c in ('11244a','137da5','ffdd64','f7a533','191837','135088','26adaf','fff9f9','ffffff','74f4ff','71fff7','1d2142')
        p.use_smooth=sm[i] and (not is_cast or is_eye)
        p.material_index=colors.index(ms[i])
    me.update();me.calc_loop_triangles()
    ob=bpy.data.objects.new(name,me);meshes[name]=ob;col.objects.link(ob)
    if parent:ob.parent=parent
    ob.location=loc
    occlusion=visibility(me,name);extra=bytearray();types=[surfaceKind(name,c) for c in colors]
    buf=bytearray();index=bytearray();hashes={}
    bounds=max(.01,max(abs(d) for v in me.vertices for d in v.co))
    for t in me.loop_triangles:
        for i in t.vertices:
            v=me.vertices[i]
            no=v.normal if t.use_smooth else t.normal
            cc=color(colors[t.material_index])
            datum=struct.pack('<3h3b4B',*[round(f*32765/bounds) for f in v.co],*[round(max(-1,min(1,f))*127) for f in no],*cc)
            if datum not in hashes:
                extra.extend([occlusion(v.co,no),types[t.material_index]])
                hashes[datum]=len(hashes);buf.extend(datum)
            index.extend(struct.pack('<H',hashes[datum]))
    out[name]=[bounds/32765,base64.b64encode(buf).decode(),base64.b64encode(index).decode(),base64.b64encode(extra).decode()]
    start()
    return ob
def empty(n,loc):
    o=bpy.data.objects.new(n,None);o.empty_display_size=.1;col.objects.link(o);o.location=loc;return o
def clone(name,loc,parent,rot=(0,0,0),sc=1):
    m=bpy.data.objects.new(name,meshes[name].data);col.objects.link(m)
    m.parent=parent;m.location=loc;m.rotation_euler=rot;m.scale=(sc,)*3;return m
start()
navy='192442';dark='182035';ink='17152f';ind='334975';sea='148eaa';ice='74f4ffee';cyan='1ac5de';gold='f6c268';shadow='a75e37';cloud='fff5dc';silver='e5f1fc';red='e5393b';ember='ff7833';skin='ffcead'
group('01  •  Kael  /  Windblade')
hero=empty("Kael",(0,0,0))
body(0,0,[(-.095,.157,.115),(.055,.145,.093),(.23,.184,.122),(.37,.224,.119),(.425,.175,.101),(.46,.065,.074)],navy,10)
body(0,0,[(.406,.082,.08),(.613,.063,.071)],skin)
for i in [-1,1]:
    def sym(points,c):patch([(x*i,y,z) for x,y,z in points],c)
    sym([(.02,.128,.26),(.175,.075,.405),(.225,.053,.386),(.15,.077,.11)],sea)
    wire([(i*.184,.08,.398),(i*.028,.128,.206),(-i*.106,.091,.044)],.012,gold,5)
    wire([(i*.2,-.073,.38),(i*.03,-.138,.19),(i*.099,-.101,.075)],.012,sea,4)
    egg((.185*i,0,.402),(.078,.106,.045),cloud,8,4)
body(0,0,[(.00,.171,.12),(.059,.16,.113)],shadow,16,False)
for z in [0,.064]:body(0,0,[(z,.17,.121),(z+.012,.17,.121)],gold)
for i in [-1,1]:
    egg((0,.121*i,.034),(.063,.02,.067),gold,4,2,False)
    egg((0,.134*i,.036),(.031,.019,.041),cyan,4,2,False)
body(0,0,[(.369,.162,.13),(.416,.189,.157),(.49,.141,.133),(.52,.117,.11)],red,12)
body(0,0,[(.401,.185,.166),(.411,.189,.165)],ember,12)
egg((-.13,-.119,.439),(.08,.078,.073),red)
# Silk collar, embroidered panels and travel harness
for side in [-1,1]:
    def coord(x,y,z):return(side*x,y,z)
    for j in range(3):
        pts=[coord(.169,.071,.392),coord(.089,.12,.325-.04*j),coord(.021,.142,.345-.058*j)]
        wire(pts,[.003,.007,.002],['ffd594','ffcd68','bc763c'][j],5)
    wire([coord(.165,.092,.166), coord(.134,.116,.135), coord(.112,.129,.072),coord(.091,.126,.041)],[.016,.009,.012,.008],'442541')
    # rolled silk piping
    wire([coord(.216,.042,.355),coord(.147,.117,.271),coord(.04,.137,.203)],[.014,.016,.018],'104d74',6)
    wire([coord(.192,-.084,.371),coord(.107,-.127,.333),coord(.007,-.15,.275)],[.017,.013,.008],gold)
    wire([coord(.208,-.056,.338),coord(.11,-.125,.274),coord(.008,-.15,.162)],[.018,.017,.007],ind)
    for h in range(3):
        egg(coord(.078,.132,.224-h*.051),(.009,.007,.009),gold,6,3)
    for j in range(2):
        ps=[coord(.167,-.067,.034),coord(.15,-.091,-.03-j*.028),coord(.064,-.127,-.02-j*.028),coord(.021,-.131,.024)]
        wire(ps,.0055,gold,5)
    # folded waist sash
    wire([coord(.008,.137,-.012),coord(.134,.093,.017),coord(.166,0,.063),coord(.104,-.091,.055)],[.009,.011,.016,.016],'e64442')
    patch([coord(.014,.131,.391),coord(.085,.112,.354),coord(.014,.143,.283)],'ffeeda')
for sign in [-1,1]:
    for c,y,w,h in [(shadow,.143,.063,.078),(gold,.156,.051,.069),(navy,.16,.036,.055),(ice,.168,.026,.043)]:
        egg((0,sign*y,.245),(w,.014,h),c,4,2,False)
    egg((0,.169*sign,.161),(.01,.008,.015),light if 'light' in globals() else gold,6,3)
for j in range(4):
    path=[(.182*cos(i*pi/20),.161*sin(i*pi/20),.43-.012*j+.021*sin(i*pi/10+j*.78)) for i in range(41)]
    wire(path,[.007,.014,.006,.003][j],['c32641','fe553b','b6203d','ffcb77'][j],4)
for t in range(2):
    wire([(-.14,-.111,.452),(-.21,-.135,.418),(-.252,-.13,.436),(-.142,-.119,.464)],[.017,.033,.019,.011],['e12335','fa6644'][t])
egg((-.13,-.17,.449),(.051,.042,.051),gold,7,5)
egg((-.13,-.205,.449),(.028,.014,.038),ice,4,2,False)
# waist pouch and compass
box(-.17,.007,.031,.067,.135,.13,'774038',-.13)
box(-.177,.006,.045,.072,.149,.063,'ae5539',-.13)
egg((-.216,.015,.037),(.008,.023,.023),gold,7,4)

# Folded lapels and a raised kite shield between the shoulder blades.
for x in (-1,1):
    for y in (-1,1):
        a,b,c,d=(.005,.148*y,.126),(.127*x,.113*y,.267),(.132*x,.109*y,.344),(.005,.147*y,.279)
        m=(.067*x,.159*y,.255)
        for t,ink0 in enumerate(['123657','236087','3298a3','174266']):
            patch([[a,b,c,d][t],[b,c,d,a][t],m],ink0)
        wire([a,b,c],[.006,.009,.003],gold,5)
egg((0,-.165,.235),(.061,.026,.097),gold,4,2,False)
egg((0,-.191,.235),(.042,.019,.072),ice,4,2,False)
torso=finish('Jacket',(0,0,.964),hero)
# The jaw, eyelids and hair are separate continuous curved surfaces
satin='ffdeca42'
body(0,0,[(-.19,.018,.018,0,.088),(-.176,.049,.05,0,.075),(-.144,.093,.106,0,.044),(-.11,.128,.139,0,.023),(-.073,.148,.154,0,.014),(-.034,.161,.161,0,.009),(.029,.17,.163),(.103,.158,.15),(.171,.118,.121),(.204,.017,.02)],satin,22)
for s in [-1,1]:
    egg((.157*s,.01,-.051),(.028,.026,.046),satin,12,8)
    egg((.161*s,.027,-.056),(.015,.011,.029),'ee998b',9,5)
    tor((s*.176,.033,-.092),.017,.003,gold,16,True)
    egg((.176*s,.033,-.125),(.009,.009,.021),'5edddb96',6,2,False)
    def eye(a,b,z):return (s*a,.175-a*a*3.165-.82*(z+.037)**2+b,z)
    rows=[]
    for j in range(17):
        t=j/16;x=.021+.098*t
        z=-.046+.016*t
        rows.append([eye(x,.001,z+.028*sin(t*pi)**.72),eye(x,.001,z-.033*sin(t*pi)**.72)])
    loft(rows,'fff9f9b9',True,False,False)
    def lens(x,z,w,h,b,c):
        rows=[]
        for j in range(15):
            t=pi*j/14
            rows.append([eye(x+u*w*sin(t),b,z+h*cos(t)) for u in [-1,-.5,0,.5,1]])
        loft(rows,c,True,False,False)
    lens(.066,-.04,.028,.032,.003,'1d214279')
    lens(.066,-.039,.024,.029,.004,'13508896')
    lens(.066,-.049,.022,.018,.005,'26adafc0')
    lens(.066,-.057,.017,.009,.006,'71fff7de')
    lens(.066,-.033,.013,.022,.007,'191837ba')
    lens(.057,-.024,.0078,.0075,.009,'fffffffe')
    lens(.078,-.048,.003,.003,.009,'fffffffe')
    wire([eye(.021,.006,-.047),eye(.036,.007,-.023),eye(.057,.007,-.011),eye(.082,.007,-.008),eye(.106,.007,-.014),eye(.12,.008,-.027),eye(.138,.008,-.006)],[.0005,.0031,.005,.0064,.007,.005,.0001],'2118347f',7)
    wire([eye(.115,.006,-.02),eye(.13,.006,-.018),eye(.138,.006,-.016)],[.004,.003,.0001],ink)
    wire([eye(.091,.005,-.063),eye(.106,.005,-.053),eye(.119,.005,-.032)],[.0001,.0018,.003],'8a4859',5)
    wire([eye(.027,.001,.012),eye(.057,.001,.023),eye(.092,.001,.036),eye(.126,.001,.033)],[.003,.005,.005,.001],'634865',6)
    for k in range(3):
        x=.089+.009*k
        wire([eye(x,.0001,-.073-.0007*k),eye(x+.005,.0001,-.065-.0007*k)],.00125,'ffaca4',4)
wire([(-.028,.156,-.124),(-.013,.16,-.127),(.008,.162,-.127),(.027,.157,-.121)],[.0005,.0031,.0031,.0005],'873c4c',6)
wire([(-.01,.156,-.133),(.0,.157,-.134),(.012,.153,-.132)],[.0002,.0023,.0001],'fff4da84',5)
patch([(-.005,.168,-.091),(0,.184,-.085),(.011,.164,-.08),(0,.168,-.094)],'ed997f')
patch([(-.001,.168,-.071),(0,.184,-.085),(-.004,.169,-.091)],'fff7eb89')
hair=['fff8f1','e9eeff','e1edff','c1ceec','92a4d5','7f83c2']
egg((0,-.033,.053),(.19,.178,.188),hair[2],15,9)
egg((0,-.094,-.02),(.174,.121,.189),hair[4],12,8)
def wave(points,widths,c,g,sub=12,flip=0,streak=False):
    sub=max(5,round(sub*.61))
    a,b,d,e=map(V,points)
    prev=None
    for j in range(sub+1):
        t=j/sub;u=1-t
        pos=a*u**3+3*b*t*u*u+3*d*t*t*u+e*t**3
        vec=(3*(b-a)*u*u+6*(d-b)*t*u+3*(e-d)*t*t).normalized()
        up=V((pos.x,(pos.y+.01)*1.12,(pos.z+.014)*1.07)).normalized()
        if flip:up=V((0,1,.28)).normalized()
        axis=vec.cross(up).normalized()
        oth=axis.cross(vec).normalized()
        w=sum(f*q for f,q in zip(widths,[u**3,3*t*u*u,3*t*t*u,t**3]))
        r=ring([pos+w*(cos(i*pi/4)*axis+.49*sin(i*pi/4)*oth) for i in range(8)])
        if prev:link(r,prev,[c,c,c,g,g,g,g,g],True)
        if streak and j>1 and j<sub*.8:
            h=w*(.12 if j/sub<.52 else .035)
            center=pos+w*(axis*.27+oth*.45)+.001*oth
            st=ring([center-axis*h,center+axis*h])
            if j>2:link(st,lst,'fff7e99d',False,False)
            lst=st
        prev=r
for k in range(16):
    a=k*tau/16
    if sin(a)>.59:continue
    for j in range(3):
        r=.207+j*.017
        def at(a,r,z):return (r*cos(a),r*sin(a)-.023,z)
        h=R.uniform(-.255,-.188)+.115*j
        wave([at(a-.93,.046,.183+.023*j),at(a-.51,.196,.183+.028*j),at(a-.22,r,.023+.029*j),at(a+.24,r+R.uniform(-.09,.033),h)],[.028,.103,.071,.0007],hair[max(0,3-j-(k%2))],hair[4-j],10,streak=k%3==0)
for j,(x,z) in enumerate([(-.187,-.157),(-.106,-.073),(-.078,.003),(-.018,-.068),(.025,.056),(.034,-.026),(.086,-.002),(.13,-.092),(.17,-.163)]):
    shift=[-.018,.004,.046,.062,.025,-.03,-.069,-.066,-.028][j]
    lift=(.019 if j in [3,5,7] else 0)
    wave([(x*.35+shift*.7,.008,.201),(x*.851+shift,.147-x*x*2+lift,.221),(x+shift,.206-x*x*1.98+lift,.037),(x,.198-x*x*2.85,z)],[.027,.073,.043,.0002],hair[j%3],hair[3],15,1,j%2==1)
for i in [-1,1]:
    wave([(i*.06,0,.202),(i*.222,-.04,.144),(i*.18,.092,.01),(i*.154,.109,-.183)],[.074,.119,.047,.001],hair[1],hair[3])
    wave([(i*.05,-.012,.202),(i*.228,-.034,.221),(i*.194,.038,.007),(i*.241,.038,-.049)],[.052,.064,.043,.0003],hair[2],hair[4])
    wave([(i*.039,-.012,.202),(i*.194,-.066,.25),(i*.184,.072,.077),(i*.302,.007,.098)],[.064,.076,.031,.0003],hair[0],hair[3])
wave([(-.011,0,.231),(-.145,-.009,.343),(-.253,-.019,.28),(-.261,-.04,.199)],[.024,.028,.009,.0001],hair[1],hair[3],14,1)
wave([(.028,0,.204),(.074,.006,.285),(.142,.012,.293),(.197,0,.277)],[.021,.021,.015,.0003],hair[2],hair[3],13,1)
for i in range(2):
    wire([(-.139,.152,.055+i*.025),(-.186,.097,.083+i*.02),(-.219,.048,.095+i*.021)],[.008,.009,.001],gold,7)
egg((-.166,.134,.072),(.022,.014,.029),gold,4,2,False)
egg((-.166,.144,.072),(.013,.012,.019),ice,4,2,False)
head=finish('Head',(0,0,.676),torso)
head.scale=(.922,)*3

# Articulated double scarf. Each panel pivots at the preceding embroidered seam.
# The shared red and gold edge bands align at both ends.
for end in [0,1]:
    rows=[]
    for j,y in enumerate([.072,-.213,-.67,-1.077]):
        rows.append([(u,-1.425 if (end and j==3 and abs(u)>.45) else -.815 if end and j==3 else y,.075*(1-abs(u))+.025*u)
                     for u in (-1,-.923,-.84,-.764,-.39,.031,.61,.794,.85,.951,1)])
    loft(rows,['922242','ffc65a','b92339','ec3545','ed2838','de1739','fa4141','a61831','ffd780','bc2235'],False,False,False)
    if end:
        for sign in (-1,1):
            patch([(0,-.198,.116*sign),(.418,-.472,.105*sign),(0,-.721,.116*sign),(-.418,-.472,.105*sign)],gold)
            patch([(0,-.321,.122*sign),(.181,-.471,.115*sign),(0,-.622,.122*sign),(-.181,-.471,.115*sign)],'e8253e')
    ob=finish('SilkEnd' if end else 'SilkLink',(-.129,-.228-.118*end,.432),torso)
    ob.scale=(.081,.122,.083)
for s in [-1,1]:
    rows=[]
    for k in range(6):
        t=k/5
        def point(u):
            a=u*1.93+.09
            r=.162+.102*t+.05*t*t
            return (s*r*sin(a),-r*.84*cos(a)-.155*t*t,.011-(.67-.32*u+.088*sin(pi*u))*t)
        row=[point(u) for u in (0,.05,.22,.46,.66,.91,.96,1)]
        rows.append(row)
    loft(rows,[gold,'197798',sea,'2474a0',ind,gold,navy],False,False,False)
    for t in [.74,.89]:
        wire([tuple((V(a)*(1-t)+V(b)*t)+V((0,-.005,0))) for a,b in zip(rows[0],rows[-1])],.007,gold,4)
    wire([rows[2][1],(s*.129,-.267,-.39),(s*.058,-.35,-.546)],.008,gold,5)
    for k in range(3):
        d=.098+k*.107
        wire([(s*.021,-.193-.228*d,-d),(s*.108,-.199-.192*d,-d-.091),(s*.165,-.173-.137*d,-d-.112)],[.004,.007,.0018],gold)
    egg((s*.083,-.274,-.281),(.024,.009,.057),gold,4,2,False)
    egg((s*.083,-.283,-.281),(.014,.007,.041),ice,4,2,False)

# Brocade tabard panels (rosette-fitted front folds)
for s in (-1,1):
    def broc(u,t,dy=0):
        a=.03+1.42*u+.126*t
        r=.17+.087*t
        z=.012-t*(.182+.131*u+.041*sin(pi*u))
        return (s*r*sin(a),(.135+.024*t)*cos(a)+.045*t+.009*sin(u*4*pi)+dy,z)
    rows=[[broc(u,t) for u in (0,.044,.115,.14,.36,.41,.77,.937,.976,1)] for t in (0,.29,.51,.76,.95,1)]
    loft(rows,[gold,'95354a','ffd594','163d66','22597f','105680','26869a',gold,navy],False,False,False)
    for t in (.83,.956):wire([broc(j/13,t,.005) for j in range(14)],.0045,gold,5)
    for i in range(3):
        t=.4+.137*i
        wire([broc(.18,t,.009),broc(.37,t+.074,.009),broc(.62,t-.042,.009)],[.0014,.005,.0015],gold,5)
    for h in range(3):
        t=(h+1)*.153
        x,y,z=broc(.876,t,.008)
        egg((x,y,z),.011,gold,6,3)
    x,y,z=broc(.88,.96,.01)
    wire([(x,y,z),(x+s*.015,y+.009,z-.047),(x+s*.014,y+.01,z-.082)],[.006,.007,.004],gold,5)
    egg((x+s*.014,y+.01,z-.068),(.016,.016,.027),ice,6,3)
    for j in range(5):
        bar((x+s*.014,y+.01,z-.085),(x+s*.015+.026*cos(j*1.256),y+.014+.019*sin(j*1.256),z-.17+.01*sin(j*2.76)),.0045,red,4,.012)

finish('Coat',(0,0,0),torso)
for s in [1,-1]:
    body(0,0,[(-.34,.052,.059),(-.251,.083,.086),(-.135,.084,.093),(-.048,.096,.099),(.021,.068,.071)],cloud if s==1 else ind)
    for z,colr,r in [(-.065,gold,.104),(-.113,navy,.1),(-.267,navy,.086),(-.291,gold,.078)]:
        body(0,0,[(z,r,r+.004),(z+.022,r,r)],colr)
    egg((s*.092,0,-.165),(.016,.052,.064),gold,4,2,False)
    egg((s*.106,0,-.165),(.012,.025,.038),sea,4,2,False)
    # fitted pauldron
    for j in range(3):
        z=.005-j*.037
        body(.013*s,0,[(z-.022,.106-.003*j,.119-.004*j),(z+.026,.097-.002*j,.098-.002*j),(z+.061,.059,.073)],['fff3de','234971','185a76'][j],8,False,pi/8)
        body(.013*s,0,[(z-.023,.108-.003*j,.12-.004*j),(z-.012,.107-.003*j,.118-.004*j)],gold,8,False,pi/8)
    for j in [1,-1]:
        wire([(.119*s,0,-.071),(.084*s,.076*j,-.038),(.04*s,.111*j,-.064)],[.011,.008,.005],gold)
        patch([(.109*s,.012*j,.053),(.16*s,.026*j,.122),(.12*s,.037*j,-.019),(.09*s,0,-.024)],gold)
    egg((.118*s,0,-.031),(.016,.043,.053),gold,6,3,False)
    egg((.129*s,0,-.031),(.019,.028,.034),ice,4,2,False)

    # A pair of angular overlapping shoulder plates.
    for j in range(2):
        a,b,c,d=(s*.067,-.061,.051-j*.051),(s*.159,-.114,.029-j*.048),(s*(.225-j*.033),.009,.095-j*.084),(s*.128,.111,.008-j*.049)
        m=(.129*s,-.013,.105-j*.058)
        for k,col0 in enumerate(['143358','21758b','4695ac','193658']):
            patch([[a,b,c,d][k],[b,c,d,a][k],m],col0)
        wire([a,b,c,d],[.007,.014,.006,.009],gold,5)
    arm=finish("Arm"+str(s),(.217*s,0,.361),torso);arm.rotation_euler[1]=-.13*s
    if s==1:
        body(0,0,[(-.295,.045,.043),(-.238,.057,.058),(-.088,.068,.066),(0,.061,.061),(.035,.048,.043)],navy)
        body(0,0,[(-.216,.061,.062),(-.067,.073,.073)],ind)
        for z,r in [(-.218,.064),(-.081,.074)]:body(0,0,[(z,r,r),(z+.022,r,r)],gold)
        egg((0,.008,-.301),(.051,.065,.071),dark)
        egg((0,.061,-.283),(.04,.023,.04),shadow)
        for j in range(4):
            egg((-.028+.02*j,.045,-.298),(.015,.028,.046),'2e3354',7,5)
        for k in [-1,1]:
            wire([(0,-.08,-.041),(.04*k,-.067,-.107),(0,-.064,-.181)],[.008,.008,.003],gold,5)
            wire([(0,.08,-.041),(.04*k,.067,-.107),(0,.064,-.181)],[.008,.008,.003],gold,5)
        egg((0,.069,-.111),(.019,.012,.039),ice,4,2,False)

        palm=finish("Glove",(0,0,-.304),arm);palm.rotation_euler[0]=.23
    else:clone("Glove",(0,0,-.304),arm,(.22,0,0))
    if s==1:
        body(0,0,[(-.459,.062,.064),(-.366,.083,.085),(-.187,.098,.103),(-.019,.092,.098),(.065,.083,.082)],navy)
        body(0,0,[(-.274,.099,.098),(-.231,.099,.104)],shadow)
        body(0,0,[(-.234,.1,.103),(-.224,.1,.103)],gold)
        thigh=finish("Thigh",(.098,0,.968),hero)
        body(0,0,[(-.435,.068,.074),(-.36,.06,.073),(-.159,.087,.09),(-.074,.089,.085),(.008,.067,.074),(.051,.043,.055)],dark)
        for z,r in [(-.37,.07),(-.096,.095),(-.07,.091)]:
            body(0,0,[(z,r,r+.004),(z+.016,r,r+.004)],gold)
        egg((0,.067,-.124),(.075,.035,.112),ind,6,3,False)
        egg((0,.104,-.125),(.035,.009,.069),gold,4,2,False)
        body(0,.061,[(-.519,.074,.144),(-.489,.083,.153),(-.435,.079,.134),(-.392,.069,.086,0,-.058)],dark,10)
        body(0,.061,[(-.523,.079,.15),(-.507,.081,.151)],shadow,10,False)
        for k in [-1,1]:
            wire([(.067*k,.063,-.112),(.061*k,.047,-.2),(.049*k,.04,-.35)],[.013,.009,.004],gold,6)
            wire([(.057*k,.145,-.482),(.077*k,.093,-.438),(.036*k,.049,-.369)],[.004,.012,.006],gold,5)
        for j in range(3):
            wire([(-.041,.071,-.215-j*.04),(0,.086,-.229-j*.04),(.041,.071,-.215-j*.04)],.005,'527996',5)
        egg((0,.168,-.454),(.058,.04,.027),ind,8,4)

        finish('Boot',(0,0,-.449),thigh)
    else:
        thigh=clone("Thigh",(-.098,0,.968),hero);clone("Boot",(0,0,-.449),thigh)
# blade points towards +Z
bar((0,0,-.259),(0,0,.06),.027,navy,8)
for i in range(6):tor((0,0,-.245+.043*i),.027,.005,gold,8)
bar((0,0,-.27),(0,0,-.231),.039,gold)
wire([(-.169,0,.086),(-.094,0,.022),(0,0,.01),(.102,0,.002),(.183,0,.054)],[.006,.032,.041,.029,.006],gold,6)
body(0,0,[(.022,.058,.025),(.188,.071,.019),(1.05,.037,.015),(1.231,.0001,.001)],[silver,'92b9e8','5592bf','faffff'],4,False)
for k in [-1,1]:
    wire([(0,.026*k,.087),(0,.022*k,.24),(0,.015*k,1.12)],[.016,.012,.001],cyan,4)
    egg((0,.038*k,.07),(.053,.028,.098),gold,4,2,False)
    egg((0,.06*k,.07),(.03,.016,.055),ice,4,2,False)
sword=finish("Dawnglass",(.33,.09,.81),hero);sword.rotation_euler[0]=2.11
# Physical grips, forged blades and stone inlays, modelled in metres along local +Z.
group('10  •  Кузница  /  Новые клинки')
ivory='fff5cf'; brass='eaa848'; bronze='a14b30'; sunlit='ffe3977f'; moon='b3fffbda'
def lozenge(x,y,z,w,h,depth,c):
    rim=ring([(x-w,y,z),(x,y,z-h),(x+w,y,z),(x,y,z+h)])
    for t in [-1,1]:
        u=ring([(x,y+t*depth,z)])[0]
        for i in range(4):face([rim[i],rim[(i+1)%4],u][::(-t)],c)
def handle(c,r,h):
    bar((0,0,-h),(0,0,.026),r,c,12)
    for i in range(10):
        z=-h+.033+i*(h-.059)/9
        tor((0,0,z),r,.0038,'d79848',10)
        for t in [-1,1]:lozenge(0,t*(r+.002),z+.01,.011,.014,.004,ivory)
    for z,sz in [(-h,.95),(-h+.024,1.3),(-.029,1.12),(-.008,1.46)]:bar((0,0,z),(0,0,z+.014),sz*r,gold,10)
def faceted(rows,col):
    # A sharpened cross-section with a raised fuller
    loft([[(x+w*u,d*v,z) for u,v in [(1,0),(.66,.65),(.16,1),(-.16,1),(-.66,.65),(-1,0),(-.66,-.65),(-.16,-1),(.16,-1),(.66,-.65)]] for z,x,w,d in rows],col+col[::-1],False)
def vane(xz,dep,y,c,c2):
    pts=[(x,y,z) for x,z in xz]
    mid=sum((V(p) for p in pts),V((0,0,0)))/len(pts)
    for j in range(len(pts)):
        a,b=pts[j],pts[(j+1)%len(pts)]
        patch([a,b,mid+V((0,dep,0))],c if j%3 else c2)
        patch([b,a,mid-V((0,dep,0))],c if j%3 else c2)
def gem(z,c,w=.078,h=.142):
    for i in [1,-1]:
        lozenge(0,.053*i,z,w,h,.025,brass)
        lozenge(0,.065*i,z,w*.746,h*.75,.026,ivory)
        lozenge(0,.077*i,z,w*.538,h*.592,.032,c)
        lozenge(-w*.1,.108*i,z+h*.211,.008,.019,.004,'ffffffee')
def tassel(x,z,c):
    wire([(x,0,z),(x+.029,0,z-.044),(x-.007,0,z-.11)],.006,gold)
    egg((x-.007,0,z-.129),.025,c,8,4)
    bar((x-.007,0,z-.146),(x+.027,0,z-.307),.012,c,7,.034)
    tor((x,0,z-.165),.018,.006,gold,10)
# scarlet, a swept single-edged sabre with a maple guard
handle('391e37',.029,.302)
faceted([(.021,0,.052,.022),(.143,0,.058,.021),(.241,-.001,.05,.021),(.702,.026,.046,.017),(1.029,.074,.042,.016),(1.212,.126,.038,.015),(1.354,.20,.0006,.001)],['fffdf5','ff9c6f','ffdc83ee','bc2550','60244c'])
for k in [-1,1]:
    wire([(0,.027*k,.142),(.003,.026*k,.322),(.026,.019*k,.716),(.074,.017*k,1.036),(.127,.016*k,1.215)],[.01,.007,.006,.005,.0001],'ffb459c8',5)
    vane([(k*x,z) for x,z in [(0,.002),(.139,-.04),(.196,.069),(.129,.058),(.176,.16),(.061,.099),(.028,.155)]],.045,.0,brass,ivory)
    vane([(k*x,z) for x,z in [(0,.082),(.024,.308),(.067,.234),(.144,.29),(.121,.173),(.207,.189),(.084,.083)]],.028,.002,'b41742','ff6136')
    wire([(0,.044*k,.004),(.125,.021*k,.02),(.17,.013*k,.083)],.008,gold)
tor((0,0,.034),.129,.017,brass,24)
gem(.079,'fb3e32fb',.06,.107)
tassel(-.141,.017,'e73837')
finish('Maple',(-1,3,1.22))
# blue-green moon glaive with split quillons
handle('155375',.031,.312)
faceted([(.025,0,.037,.021),(.19,0,.128,.027),(.37,0,.082,.022),(.831,0,.061,.022),(1.036,0,.087,.021),(1.317,0,.0001,.001)],['ecfff8','39cece','6affffe4','107197','a1ffff'])
for k in [-1,1]:
    vane([(k*x,z) for x,z in [(.037,-.036),(.13,-.077),(.212,-.014),(.244,.119),(.152,.054),(.106,.092),(.043,.029)]],.047,.00,gold,ivory)
    vane([(k*x,z) for x,z in [(.051,.031),(.192,.133),(.199,.29),(.122,.182),(.064,.239)]],.034,.022,'24b4c6','7effed9f')
    vane([(k*x,z) for x,z in [(.039,.232),(.13,.41),(.088,.507),(.053,.437)]],.012,0,'4cf4f4b4','1599be')
    for sgn in [-1,1]:
        wire([(k*.099,.018*sgn,.126),(k*.035,.029*sgn,.386),(0,.03*sgn,.498),(k*.034,.026*sgn,.606),(0,.026*sgn,.77)],[.009,.006,.008,.005,.0002],ivory,4)
    tor((0,.037*k,.096),.131,.012,brass,28,True)
    lozenge(0,.034*k,.985,.034,.101,.008,moon)
gem(.081,'40fff5f9',.086,.164)
lozenge(0,0,-.343,.035,.075,.026,moon)
finish('Tide',(-1.85,3,1.22))
# Dawnstar. Twin phoenix wings, double edge with an amethyst spine.
handle('372861',.032,.324)
faceted([(.01,0,.061,.033),(.151,0,.131,.039),(.254,0,.1,.036),(.433,0,.11,.029),(.497,0,.084,.026),(.907,0,.067,.024),(1.144,0,.093,.021),(1.426,0,.001,.001)],['fff4b6','c8c0ff','f9dc89ec','8053c8','fffed9'])
for s in [-1,1]:
    for j in range(3):
        vane([(s*(x-.033*j),z+.058*j) for x,z in [(.102,-.006),(.207,-.047),(.306,.162),(.196,.11),(.071,.077),(.056,.19),(.041,.032)]],.028,.0,brass,ivory)
    for k in [-1,1]:
        vane([(s*x,z) for x,z in [(.0,.032),(.114,.1),(.228,.166),(.18,.044),(.07,-.009)]],.021,.028*k,'7549c8','c5bfff')
        vane([(s*x,z) for x,z in [(.016,.09),(.042,.382),(.091,.292),(.144,.417),(.139,.192),(.079,.11)]],.02,.043*k,'ffc357','fff9bd')
        wire([(s*.219,.029*k,.078),(s*.117,.05*k,.116),(s*.106,.043*k,.251),(s*.056,.038*k,.38),(s*.077,.026*k,.47),(0,.029*k,.784)],[.002,.015,.013,.008,.009,.001],sunlit,5)
        vane([(s*x,z) for x,z in [(.018,.764),(.068,.872),(.055,1.016),(.0,1.193),(.034,.931)]],.004,k*.028,'fff6d5bd',gold)
    for z,w in [(.307,.032),(.398,.023),(.489,.016),(.56,.008),(1.094,.019)]:
        lozenge(0,s*.044,z,w,w*1.39,.012,'fff5abef')
    tor((0,.042*s,.082),.135,.011,sunlit,32,True)
    vane([(s*x,z) for x,z in [(.105,.026),(.178,-.031),(.274,-.113),(.206,.004),(.145,.076)]],.021,0,'ffe49c','d2813d')
gem(.094,'a585ffef',.094,.172)
lozenge(0,0,-.34,.054,.084,.051,brass)
for k in [-1,1]:lozenge(0,k*.041,-.348,.029,.057,.024,'c092fff1')
tassel(-.222,-.059,'5833b0')
finish('Dawnstar',(-2.74,3,1.22))

group('02  •  Hanami / Village')
wood='903945';oak='542c38';cinn='c93c31';roof='245377';ridge='3383a1';slate='263861';paper='ffe7b6';lamp='ffb66280';light='ffda65e0';rock='768095'
def lantern(x,y,z,r):
    bar((x,y,z),(x,y,z-r*.94),.082*r,oak,4)
    egg((x,y,z-r*1.94),(r,r,1.22*r),'ff573056',10,6)
    for t,colr,w in [(1,oak,.77),(1.19,gold,.84),(2.71,gold,.84),(2.9,oak,.72),(3.16,light,.36),(3.56,red,.14)]:
        bar((x,y,z-r*t),(x,y,z-r*(t+.21)),r*w,colr,8)
    for i in range(4):
        egg((x+.976*r*cos(i*pi/2),y+.976*r*sin(i*pi/2),z-r*1.94),(.31*r,.31*r,.48*r),light,4,2,False)
def roofTop(z,w,d,h):
    def point(a,b,t):
        return (a*w*(1-.74*t),b*d*(1-.984*t),z+h*(.38*t+.62*t*t+.252*(abs(a*b)**3)*(1-t)))
    for iv in range(4):
        def at(u,t):
            return point(*[(u,-1),(1,u),(-u,1),(-1,-u)][iv],t)
        n=(18 if iv in [0,2] else 13) if w<3.7 and z<4 else (12 if iv in [0,2] else 8)
        lines=[[at(2*i/n-1,j/5) for i in range(n+1)] for j in range(6)]
        loft(lines,roof,True,False,False)
        for t in range(n):
            wire([l[t] for l in lines],.04 if t else .086,ridge if t else gold,5)
        for j,c,wid in [(0,slate,.123),(1,ridge,.038)]:
            wire(lines[j],wid,c,5)
        wire([(x,y,zz-.088) for x,y,zz in lines[0]],.045,gold,5)
        a,b,zz=at(-1,0)
        wire([(a*.957,b*.957,zz),(a,b,zz+.03),(a*1.04,b*1.04,zz+.315)],[.108,.08,.008],gold)
    box(0,0,z+h,w*.53,.23,.26,slate)
    for i in [-1,1]:
        bar((i*w*.259,0,z+h),(i*w*.365,0,z+h+.31),.156,gold,5,.008)
    box(0,0,z-.074,w*1.64,d*1.63,.19,oak)
def house(layers):
    to=layers>1
    w=3.12 if to else 2.48;d=2.99 if to else 2
    box(0,0,.098,2*w+.28,2*d+.44,.75,rock)
    for i in range(3):box(0,-d-.21-i*.26,.33-.138*i,w,.43,.255,rock)
    for lv in range(layers):
        h=2.59 if not lv else 1.99
        z=.45+3*lv
        k=z+h
        box(0,0,z+.5*h,2*w,2*d,h,paper)
        for t in [0,.28,h-.25,h]:
            box(0,0,z+t,2*w+.22,2*d+.22,.16,wood)
        for i in [-1,1]:
            for j in [-1,1]:
                box(i*w,j*d,z+.5*h,.26,.26,h+.25,cinn)
                for t in [h-.22,.34]:
                    box(i*w,j*d,z+t,.292,.292,.119,gold)
                for r in range(3):box(i*w,j*d,k-.3+r*.163,.37+.25*r,.37+.25*r,.161,wood if r!=1 else cinn)
                if lv==0 or lv==layers-1:lantern(i*(w+.46),j*(d+.31),k-.056,.212)
        for a in range(4):
            u,v=cos(pi*.5*a),sin(pi*.5*a)
            length,depth=(w,d) if a%2==0 else (d,w)
            def slab(dx,dy,zz,ww,dd,hh,c):
                box(dx*u+(depth+dy)*v,dx*v-(depth+dy)*u,z+zz,ww,dd,hh,c,pi*.5*a)
            for x in [-.5,.5]:slab(x*length,.059,h*.5,.135,.14,h,cinn)
            for i in [-1,0,1]:
                ss=length/2.5
                dx=i*length*.726
                wt=(ss if i else length*.823)
                ht=h*(.55 if i or lv else .73)
                cz=h*.519 if i or lv else ht*.5+.03
                slab(dx,.032,cz,wt+.154,.08,ht+.19,oak)
                slab(dx,.09,cz,wt,.05,ht,lamp if lv or i else 'd66935')
                for t in [-.27,.0,.27]:slab(dx+t*wt,.126,cz,.041,.046,ht,wood)
                for t in [-.28,.28]:slab(dx,.122,cz+t*ht,wt,.047,.05,wood)
            if lv:
                slab(0,.35,.035,2*length+1.6,.956,.167,wood)
                slab(0,.798,.51,2*length+1.64,.075,.09,cinn)
                for j in range(11):slab((length+.72)*(.2*j-1),.769,.24,.085,.081,.56,cinn)
        if not to:
            for a in range(4):
                u,v=cos(pi*.5*a),sin(pi*.5*a)
                length,depth=(w,d) if a%2==0 else (d,w)
                for j in range(-5,6):
                    x=j*(length+.41)/5
                    slab(x,.44,h-.007,.114,1.15,.145,oak)
                    slab(x,.94,h-.007,.134,.106,.166,gold)
                for i in [-1,1]:
                    slab(i*length*.719,.153,.49,length*.478,.315,.113,wood)
                    slab(i*length*.719,.16,2.14,length*.474,.312,.095,wood)
                    for j in range(-2,3):
                        slab(i*length*.719+j*.068*length,.142,1.958,.014,.034,.262,wood)
                    slab(i*length*.719,.164,1.81,length*.41,.033,.02,wood)
                for j in range(12):
                    slab((j-5.5)*length/6,.14,.08,length/6-.015,.147,.165,'746578' if j%2 else '837888')
            for i in [-1,1]:
                for j in [-1,1]:
                    for k in range(4):
                        x=i*(w+.209+.092*k);y=j*(d+.31+.089*k)
                        box(x,y,k*.089+2.895,.11,.286,.07,oak if k%2 else gold)
                    wire([(i*(w+.46),j*(d+.31),2.44),(i*(w+.47),j*(d+.31),2.05)],[.036,.025],red,7)
                    egg((i*(w+.46),j*(d+.31),2.28),.056,gold,9,5)

        if lv==0:
            box(0,-d-.33,h+.16,2.38,.766,.126,roof)
            for i in range(5):box(-.77+i*.387,-d-.586,h-.156,.371,.051,.591,sea if i!=2 else cinn)
            egg((0,-d-.62,h-.17),(.123,.025,.167),gold,4,2,False)
        roofTop(k+.141,w+1.15,d+1.2,1.66 if to else 1.53)
        w*=.84;d*=.84
    if to:
        t=k+1.82
        bar((0,0,t),(0,0,t+3.1),.212,gold,8,.014)
        for j in range(5):tor((0,0,t+.21+j*.28),.471-.066*j,.062,gold,12)
        tor((0,0,t+2.01),.61,.083,gold,24,True)
        egg((0,0,t+2.02),(.22,.22,.47),light,6,2,False)
house(1);finish('Inn',(-8,-3,0))
house(4);finish('SkyTemple',(-15,8,0))
for i in [-1,1]:
    x=i*2.83
    bar((x,0,-.55),(x,0,5.99),.277,cinn,12,.224)
    for z,c,r,h in [(0,rock,.484,.45),(.44,slate,.38,.55),(1,gold,.367,.115),(4.34,wood,.304,.264),(5.32,gold,.285,.161),(5.5,oak,.43,.287)]:
        bar((x,0,z-.14),(x,0,z+h-.14),r,c,10)
    lantern(x*.77,0,4.27,.277)
    wire([(x,0,5.64),(x*1.23,0,5.731),(x*1.53,0,6.055)],[.365,.29,.131],cinn,4)
box(0,0,4.366,7.66,.25,.29,cinn)
box(0,0,5.591,6.96,.416,.403,cinn)
crv=[(4.541*i/12,0,5.895+.49*(i/12)**4) for i in range(-12,13)]
wire(crv,.292,slate,6)
wire([(x,y-.269,z) for x,y,z in crv],.047,gold)
box(0,0,4.969,.811,.511,1.155,wood)
for j in [-1,1]:
    box(0,j*.291,4.969,.701,.08,1.041,gold)
    box(0,j*.333,4.969,.567,.04,.915,slate)
    egg((0,j*.376,4.97),(.224,.06,.346),gold,4,2,False)
cord=[(2.81*i/12,-.11,3.54+.581*(i/12)**2) for i in range(-12,13)]
wire(cord,.042,'e5a450',5)
for x,y,z in cord[3:22:3]:
    wire([(x,y,z),(x-.048,y,z-.186),(x+.062,y,z-.207),(x-.035,y,z-.403)],.059,cloud,4)
finish('Gate',(0,-6,0))
for z,w,c,h in [(-.42,.368,rock,.61),(.173,.259,slate,.097),(.241,.16,rock,.916),(1.13,.321,slate,.139),(1.239,.219,light,.421),(1.63,.376,slate,.125)]:
    bar((0,0,z),(0,0,z+h),w,c,4)
for i in [-1,1]:
    for j in [-1,1]:box(i*.168,j*.168,1.435,.048,.048,.481,oak)
bar((0,0,1.722),(0,0,2.031),.432,roof,4,.083)
egg((0,0,2.056),.101,gold,6,3)
finish('Lamp',(4,-4,0))
for i in range(32):
    y=(i-15.5)*.51;z=.86*(1-(y/8)**2)
    box(0,y,z-.091,5,.51,.19,wood if i%2 else 'b35b45')
    for s in [-1,1]:
        if i%4==0 or i==31:
            bar((s*2.38,y,z-2.85),(s*2.38,y,z+1.16),.145,cinn,8)
            egg((s*2.38,y,z+1.179),.173,gold,6,3)
        if i:
            for h in [.369,.903]:
                bar((s*2.38,y-.51,.86*(1-((y-.51)/8)**2)+h),(s*2.38,y,z+h),.095,cinn,6)
        if i%4==0 or i==31:
            for dz,r in [(.071,.181),(.519,.15),(.988,.178),(1.095,.192)]:
                bar((s*2.38,y,z+dz),(s*2.38,y,z+dz+.037),r,'b98143',8)
            for dx in [-1,1]:
                egg((s*2.38+.151*dx,y,z+.709),(.014,.089,.129),gold,4,2,False)
        if i%2==0:
            for x in [-2.014,2.014]:bar((x,y,z-.015),(x,y,z+.016),.031,'464158',6)
finish("Bridge",(-24,0,0))
group('03  •  Grove / Flora')
def tree(kind,lod):
    bloom=kind=='Bloom'
    colors=['a94172','db5981','f486aa','ffa6c4','ffcbdb','fff0e4'] if bloom else ['144054','11635c','26866a','58b56d','9ace6a','c8e775']
    woodc='533044' if bloom else '3f3842'
    R.seed(588 if bloom else 221)
    ps=[(0,0,-.55),(.08,0,1.05),(-.28,.074,2.4),(.033,.13,3.54),(-.355,.23,5.12)]
    wire(ps,[.47,.341,.281,.206,.083],woodc,8 if not lod else 5)
    bulbs=[]
    for j in range(9):
        a=j*2.39
        d=R.uniform(2.12,3.26)*(1-j*.054)
        z=3.65+j*.305+R.random()*.32
        x=d*cos(a);y=d*sin(a)
        legs=[ps[1 if j<2 else 2 if j<6 else 3],(x*.42,y*.38,z-1.6),(x*.79,y*.76,z-.956),(x,y,z)]
        wire(legs,[.215,.153,.102,.018],woodc,4 if lod else 6)
        k=(x-.86*sin(a),y+.86*cos(a),z+.23)
        wire([legs[2],(k[0],k[1],z-.55),k],[.091,.066,.016],woodc,4)
        bulbs.append((x,y,z,d*.36+.773))
        if not lod:bulbs.append((*k,d*.23+.48))
    bulbs.append((.07,.06,6.52,1.76))
    if not lod:
        for i in range(6):
            a=1.046*i
            bar((.024,0,.718),(1.32*cos(a),1.32*sin(a),-.17),.25,woodc,5,.076)
    # flowering tips on the outer twigs
    if not lod:
        seed2=R.getstate()
        for x,y,z,d in bulbs[::2]:
            for k in range(4):
                a=tau*(k/4+R.uniform(-.13,.13))
                end=V((x+d*1.52*cos(a),y+d*1.46*sin(a),z+R.uniform(-.67,.17)*d))
                mid=V((x+d*.85*cos(a),y+d*.87*sin(a),z-.182*d))
                wire([(x*.8,y*.8,z-.53*d),mid,end],[.061,.024,.002],woodc,5)
                for j in range(17):
                    b=R.uniform(0,tau);r=R.uniform(.1,.45)
                    v=end.lerp(mid,R.uniform(.01,.88))+V((cos(b)*r,sin(b)*r,R.uniform(-.15,.21)))
                    rad=R.uniform(.061,.144)
                    c=R.choice(colors[1:5] if v.z<z else colors[3:6])
                    w=V((cos(b)*rad,sin(b)*rad,R.uniform(-.16,.11)));h=V((-.72*rad*sin(b),.72*rad*cos(b),.039))
                    patch([v-w,v+h,v+w*1.26,v-h],c)
                    if j%6==0:
                        patch([v-h,v+V((.042,.011,rad)),v+h,v-w*.41],colors[-1])
        R.setstate(seed2)

    for x,y,z,d in bulbs:
        ix=2 if z<4.4 else 3 if z<5.7 else 4
        egg((x,y,z),(d,d*.921,d*.584),colors[ix],6 if lod else 10,3 if lod else 6,True,.16)
        if lod:continue
        for j in range(8):
            a=2.4*j
            rad=d*R.uniform(.66,.977)
            xx=x+cos(a)*rad;yy=y+sin(a)*rad
            h=R.uniform(-.27,.32)
            zi=z+h*d
            ci=min(4,max(1,ix+(1 if h>0 else -1)))
            egg((xx,yy,zi),(d*.431,d*.41,d*.293),colors[ci],6,3,True,.24)
            for k in range(20):
                f=R.random()*tau; r=R.uniform(.26,.58)*d
                v=V((xx+r*cos(f),yy+r*sin(f),zi+R.uniform(-.32,.42)*d))
                b=R.random()*.145+.038
                rr=b*R.uniform(-1.32,1);color0=colors[max(0,min(5,ci+R.choice([-1,0,1])))]
                t=V((-sin(f)*b,cos(f)*b,.017))
                o=V((cos(f)*b,sin(f)*b,rr))
                if bloom and k%5==1:
                    # Small rosettes naturally pitched to face the exterior of each cluster
                    u=V((0,0,b*.8))+o*.63
                    for j2 in range(5):
                        a2=j2*1.256
                        p=(t*cos(a2)+u*sin(a2))*.67
                        q=(u*cos(a2)-t*sin(a2))*.42
                        patch([v,v+p*.74-q,v+p*1.19+o*.26,v+p*.74+q],colors[min(5,ci+1+j2%2)])
                    patch([v+o*.112+t*.22,v+o*.112+u*.175,v+o*.112-t*.22,v+o*.112-u*.174],'ffe9a4')
                elif k%3:
                    patch([v-o*.83,v-t*.438,v+o+V((0,0,.052)),v+t*.438],color0)
for i,name in enumerate(['Bloom','Grove']):
    tree(name,False);finish(name,(i*8+9,4,0))
    tree(name,True);finish(name+'L',(i*8+9,13,0))
def shard(x,y,z,r,h,c):
    body(x,y,[(z,r*.74,r*.74),(z+h*.34,r,r),(z+.74*h,r*.82,r*.82),(z+h,.01,.01)],c,5,False)
for j in range(2):
    colors=['365268','3c6475','58818d','729294'] if not j else ['527967','6e9a69','51857a','3a6968']
    lines=[]
    n=8
    rr=[R.uniform(.82,1.25) for i in range(n)]
    for h,w in [(-.6,.88),(.155,1),(.72,.85),(1,.54)]:
        lines.append([(w*rr[i]*cos(i*tau/n)+h*.11,w*rr[i]*sin(i*tau/n),h+R.uniform(-.144,.13)) for i in range(n)])
    loft(lines,colors,False)
    if j:
        loft([[(x*1.02,y*1.02,z+.03) for x,y,z in l] for l in lines[-2:]],'80b650',False)
    finish(['Cliff','Bluff'][j],(3+j*2,9,0))
for i in range(13):
    a=tau*i/13
    s=.9*R.random()
    egg((s*cos(a),s*sin(a),.31),(.43,.39,.39),R.choice(['569547','397754','8fbd43','a2c94e']),6,3,False,.14)
finish("Bush",(2,8,0))
for i in range(19):
    a=R.random()*tau
    x=R.uniform(-.384,.384);y=R.uniform(-.384,.384);z=R.uniform(.117,.357)
    w=R.uniform(.012,.036)
    u=cos(a)*w;v=sin(a)*w
    tx=.07*sin(a)+.045;ty=-.081*cos(a)
    c=R.choice(['67ae48','85c456','9cc947','88bd47','a8d05a'])
    lo=ring([(x-u,y-v,-.038),(x+u,y+v,-.038)])
    md=ring([(x-u*.61+tx*.36,y-v*.61+ty*.36,z*.57),(x+u*.61+tx*.36,y+v*.61+ty*.36,z*.57)])
    link(lo,md,c,False,False)
    face([*md,*ring([(x+tx,y+ty,z)])],c)

finish('Grass',(3,5,0))
for j in range(2):
    for i in range(6):
        x=R.uniform(-.451,.451);y=R.uniform(-.451,.451);z=R.uniform(.18,.42)
        bar((x,y,-.041),(x+.05,y,z),.012,'5c9b42',3)
        for t in range(5):
            a=tau*t/5
            patch([(x+.05,y,z-.03),(x+.05+.076*cos(a-.77),y+.076*sin(a-.77),z+.023),(x+.05+.076*cos(a+.7),y+.076*sin(a+.7),z+.023)],'fff7cf' if j==0 else 'aaa1ff')
        egg((x+.05,y,z+.016),(.03,.03,.021),'ffc821',5,2,False)
    finish(['Daisy','Iris'][j],(2+j,7,0))
# forage
for j in range(3):
    for i in range(7):
        a=i*tau/7
        bar((0,0,.033),(.24*cos(a),.24*sin(a),.246),.069,'308b52',4,.002)
    for i in range(3):
        a=i*tau/3;x=.146*cos(a);y=.146*sin(a);z=.31+i*.064
        if j==0:
            egg((x,y,z),(.14,.14,.15),'f33840',8,5)
            bar((x,y,z+.113),(x+.073,y,z+.216),.016,wood,4)
            bar((x,y,z+.128),(x-.153,y,z+.237),.064,'59af37',4,.001)
        elif j==1:
            bar((x,y,0),(x,y,z),.079,paper,7,.037)
            egg((x,y,z),(.172,.171,.128),'ff8833',8,4)
            for k in range(4):egg((x+.083*cos(k*1.571),y+.08*sin(k*1.571),z+.087),.038,cloud,5,3)
        else:
            bar((x,y,0),(x,y,z),.022,sea,4)
            for k in range(6):
                f=tau*k/6
                bar((x,y,z),(x+.124*cos(f),y+.124*sin(f),z+.15),.067,ice,5,.001)
            egg((x,y,z+.067),.067,light,6,3)
    finish(['Fruit','Shroom','Mint'][j],(-1.43+j*.747,3,0))
group('04  •  The old road / Objects')
# cooking tripod with kettle
for i in range(10):
    a=i*tau/10;egg((.666*cos(a),.666*sin(a),.102),(.214,.224,.151),rock,6,3,False,.23)
    bar((0,0,.095),(.507*cos(a),.507*sin(a),.125),.109,oak,6)
for i in range(3):
    a=i*tau/3;bar((.72*cos(a),.72*sin(a),.048),(.126*cos(a+pi),.126*sin(a+pi),1.854),.051,wood,6)
body(0,0,[(.537,.219,.219),(.673,.386,.386),(.873,.351,.351),(.945,.392,.392)],'343653')
tor((0,0,.928),.399,.025,gold,20)
bar((0,0,.959),(0,0,1.605),.018,oak)
bar((0,0,.918),(0,0,.939),.372,'f58934',20)
finish("Pot",(-3,0,0))
box(0,0,.318,1.149,.73,.604,'b65928')
body(0,0,[(.539,.822,.534),(.786,.77,.494),(.887,.653,.421)],wood,4,False,pi/4)
for i in [-1,1]:
    box(i*.423,0,.45,.117,.757,.88,gold)
    box(0,0,.339+i*.217,1.179,.759,.078,gold)
box(0,-.414,.514,.215,.119,.272,gold)
egg((0,-.484,.527),(.071,.044,.091),ice,4,2,False)
for s in (-1,1):
    for x in (-.423,.423):
        for z in (.121,.341,.543,.727):
            egg((x,.384*s,z),(.027,.024,.027),'b98143',6,3)
    for x in (-.555,.555):
        box(x,.367*s,.325,.043,.052,.579,'464158')
    for z in (.64,.78):box(0,.353*s,z,.827,.035,.021,'b98143')
    for x in (-.31,.31):
        egg((x,.383*s,.333),(.077,.015,.118),'b98143',4,2,False)
        egg((x,.398*s,.333),(.05,.013,.081),gold,4,2,False)
finish('Chest',(3,0,0))
for z,r,h,c in [(-.256,1.08,.461,slate),(.179,.89,.136,gold),(.311,.729,.19,rock),(.47,.649,.155,slate),(.602,.477,.12,ice)]:
    bar((0,0,z),(0,0,z+h),r,c,8)
for i in [-1,1]:
    wire([(i*.423,0,.39),(i*.751,0,1.191),(i*.874,0,1.845),(i*.644,0,2.699)],[.235,.122,.084,.013],gold)
tor((0,0,1.783),.746,.032,cyan,24,True)
shard(0,0,1.04,.285,1.391,ice)
finish('Beacon',(5,2,0))
for i in range(3):bar((0,0,-.541+i*.197),(0,0,-.346+i*.197),.99-i*.038,['54587b','838393','b4b1ac'][i],48)
for r in [.857,.78,.26]:tor((0,0,.059),r,.008,gold,48)
for k in range(8):
    a=k*tau/8
    patch([(.16*cos(a-.68),.16*sin(a-.68),.068),(.756*cos(a),.756*sin(a),.068),(.16*cos(a+.68),.16*sin(a+.68),.068)],'698396')
finish('Arena',(5,10,0))
for i in range(3):
    a=i*tau/3
    wire([(.331*cos(a),.331*sin(a),-.232),(.343*cos(a),.343*sin(a),2.92),(.441*cos(a),.441*sin(a),3.774)],[.387,.245,.031],slate)
for z in [0,.5,2.74]:
    bar((0,0,z),(0,0,z+.222),.704,rock,6,.623)
    tor((0,0,z+.239),.581,.052,gold,12)
shard(0,0,3.11,.316,1.711,'ff8166bb')
finish('Spire',(6,-3,0))
group('05  •  Spirits / Guardians')
flame='ff6741d0';glow='ffec8aff';ghost='a585ffee'
fox=empty('Kitsura',(1,15,0))
egg((0,0,0),(.883,.753,1.016),red,12,8)
body(0,0,[(-1,.179,.366,0,.316),(-.664,.661,.58,0,.197),(-.236,1.12,.744,0,.102),(.221,1.02,.746),(.656,.856,.626),(.876,.381,.36)],'fff1cc',16)
for s in [-1,1]:
    def sym(points,c):
        patch([(x*s,y,z) for x,y,z in points],c)
    body(.796*s,.006,[(.303,.412,.402),(.8,.414,.249,.133*s,-.02),(1.717,.024,.024,.54*s,-.12)],cloud,8,False)
    sym([(.721,.341,.611),(1.179,.341,.603),(1.31,.048,1.509)],red)
    sym([(.153,.894,-.176),(.526,.818,.081),(.983,.647,.175),(.735,.746,-.149),(.35,.894,-.291)],oak)
    sym([(.281,.914,-.154),(.829,.74,.071),(.643,.829,-.097),(.416,.91,-.216)],glow)
    for k in range(2):
        sym([(.387,.847,-.416-.133*k),(1.19,.486,-.193-.138*k),(.674,.766,-.404-.129*k)],cinn)
    wire([(s*.11,.773,.086),(s*.61,.633,.331),(s*.772,.493,.619)],[.017,.069,.005],red)
    wire([(s*.73,0,-.179),(s*1.019,.12,-.646),(s*1.16,.33,-.91)],[.226,.119,.016],gold)
    egg((s*1.073,.17,-.874),.149,light,7,4)
egg((0,.802,-.63),(.153,.103,.119),ink,6,3)
egg((0,.757,.356),(.239,.109,.391),gold,4,2,False)
egg((0,.859,.334),(.146,.06,.25),flame,4,2,False)
tor((0,-.558,.144),1.73,.062,gold,48,True)
# Lacquered mask around a cut-out eye and five engraved forehead panels
for i in [-1,1]:
    def mirrored(a,b,z):return (a*i,b,z)
    wire([mirrored(.38,.904,-.224),mirrored(.66,.813,-.131),mirrored(.939,.682,.073),mirrored(1.11,.529,.235)],[.016,.031,.034,.002],'923144',5)
    wire([mirrored(.199,.822,.094),mirrored(.442,.789,.281),mirrored(.691,.668,.36),mirrored(1.021,.441,.31)],[.011,.052,.061,.009],gold,6)
    for k in range(4):
        q=k/4
        egg(mirrored(.331+.406*q,.851-.158*q,.161+.213*q),(.026,.028,.041),'ffda65e0',6,3)
    wire([mirrored(.716,.361,.626),mirrored(.944,.311,.726),mirrored(1.309,.069,1.52)],[.031,.034,.008],gold)
    for k in range(3):
        q=k/3
        wire([mirrored(.815+.02*q,.287,.609),mirrored(1.122+.045*q,.247,.742+.079*q),mirrored(1.289,.112,1.33-.58*q)],[.013,.018,.009],'ffb66280',4)
    for k in range(3):
        wire([mirrored(.569,.714,-.535-.055*k),mirrored(.966,.726,-.387-.146*k),mirrored(1.521,.653,-.157-.257*k)],[.011,.014,.001],'ffd594',5)
    egg(mirrored(1.071,.341,-.864),(.091,.061,.127),gold,6,3)
    for k in range(5):
        bar(mirrored(1.071,.331,-.967),mirrored(1.068+.151*sin(k*2.39),.311+.104*cos(k*2.39),-1.383+.063*sin(k)),.022,cinn,5,.052)
for j in range(12):
    a=j*tau/12
    x=1.727*cos(a);z=.142+1.727*sin(a)
    egg((x,-.477,z),(.124,.077,.124),gold,6,3)
    egg((x,-.431,z),(.077,.071,.077),flame,6,3)
    bar((x,-.556,z),(x*1.173,-.532,.142+1.173*(z-.142)),.092,'eaa848',5,.005)

for side in [-1,1]:
    for j in range(3):
        q=side*(1.008+j*.049); h=.454-j*.208
        a,b,c,d=(q,.42,h),(q+side*.334,.346,h+.079),(side*(1.71+.066*j),.28,h+.553-j*.122),(q+side*.128,.38,h-.126)
        patch([a,b,d],'ffe5b1');patch([b,c,d],'e7572c');wire([a,b,c],[.011,.036,.002],gold,5)
finish("Kitsura" ,(0,0,2.1),fox)
wire([(0,0,-.1),(0,-.46,.63),(-.226,-.677,1.379),(0,-.653,2.092),(.34,-.433,2.688)],[.22,.397,.471,.34,.184],['ce3137','bd3147','de4c38','fd5537'],8,True)
wire([(.035,-.66,2.134),(.279,-.453,2.771),(.181,-.262,3.546)],[.37,.282,.005],['ff9950',glow,'ffc553'],8)
finish("Tail",(0,-.67,1.556),fox)
for i in [-3,-2,-1,1,2,3]:
    clone("Tail",(0,-.69,1.556),fox,(0,.59*i,0))
knight=empty("Storm king",(-5,15,0))
body(0,0,[(-1.315,.096,.096),(-.651,.826,.483),(.131,1.119,.621),(.408,.611,.477)],navy,8,False)
for i in range(3):
    body(0,0,[(-1.131+i*.334,.936+i*.161,.618+i*.065),(-.764+i*.334,.682+i*.173,.472+i*.066)],['353477','443c78','4d4793'][i],8,False)
    tor((0,0,-.985+i*.337),.58,.053,ghost,16)
for i in [-1,1]:
    egg((i*1.008,0,.043),(.667,.721,.62),ind,7,4,False)
    for j in range(3):
        body(i*1.248,0,[(-.509+j*.281,.697,.733),(-.08+j*.281,.558,.59)],['362e72','473685','6150a8'][j],6,False)
    wire([(i*.28,.611,.122),(i*1.155,.688,.246),(i*1.984,.411,.633)],[.083,.165,.009],gold)
    wire([(0,.637,-1.053),(i*.942,.491,-.607),(i*1.016,.356,-.32)],[.077,.083,.01],gold)
egg((0,.677,-.317),(.352,.24,.591),gold,4,2,False)
egg((0,.817,-.317),(.229,.134,.391),ghost,4,2,False)
egg((0,0,.88),(.666,.598,.724),ink,10,7)
body(0,0,[(.923,1.122,.918),(1.244,.693,.628),(1.555,.444,.411),(1.738,.08,.063)],'483d86',10,False)
body(0,0,[(.922,1.135,.927),(.975,1.073,.88)],gold,10,False)
for i in [-1,1]:
    wire([(i*.059,.622,.71),(i*.462,.497,.83)],[.043,.093],ghost,6)
    wire([(0,.851,1.036),(i*.634,.674,1.343),(i*1.105,.368,1.923),(i*1.22,.18,2.392)],[.139,.206,.122,.009],gold,6)
    wire([(0,.531,.334),(i*.339,.612,.404),(i*.573,.657,.633)],[.083,.109,.002],silver)
tor((0,-.669,.256),1.983,.086,gold,48,True)
for i in range(8):
    a=tau*i/8
    egg((2.02*cos(a),-.666,2.02*sin(a)+.246),(.23,.144,.34),ghost,4,2,False)
# Articulated cuirass and stitched lamellar edges
for i in [-1,1]:
    for j in range(3):
        z=-.419+.278*j
        for k in range(4):
            q=k/3
            egg((i*(.969+.538*q),.676+.047*sin(pi*q),z),(.034,.033,.039),'d79848',6,3)
        wire([(i*.661,.42,z),(i*1.061,.692,z-.115),(i*1.485,.69,z-.119),(i*1.856,.36,z-.16)],[.016,.024,.021,.015],gold,5)
    for j in range(3):
        z=-1.047+.338*j
        wire([(i*.071,.686+.072*j,z),(i*.429,.664+.061*j,z+.068),(i*(.819+.125*j),.498,z+.13)],[.024,.033,.029],gold,5)
    wire([(i*.234,.61,.787),(i*.641,.387,.964),(i*.739,.233,.692),(i*.519,.386,.188)],[.052,.133,.107,.029],'4e448c')
    wire([(i*.039,.63,.639),(i*.151,.647,.571),(i*.362,.578,.549),(i*.461,.467,.36)],[.011,.041,.045,.009],'d79848')
    for j in range(5):
        a=(j/5)*pi*.51
        wire([(i*1.126*sin(a),.932*cos(a),.924),(i*.703*sin(a),.645*cos(a),1.243),(i*.453*sin(a),.428*cos(a),1.555),(i*.084*sin(a),.079*cos(a),1.745)],[.022,.025,.02,.008],gold,5)
    for k in range(7):
        a=(k+.5)*pi/7
        egg((i*1.863*sin(a),-.56,.257+1.863*cos(a)),(.062,.065,.09),'eaa848',5,3)
    for k in range(4):
        z=-.236-.168*k
        egg((i*.483,.761,z),(.031,.035,.038),ghost,5,3)
egg((0,.908,1.158),(.155,.094,.242),'d79848',4,2,False)
egg((0,.991,1.146),(.083,.064,.175),ghost,4,2,False)

for side in [-1,1]:
    for j in range(2):
        x=side*(1.506+j*.229); h=.238-j*.176
        a,b,c,d=(x,.51,h),(x+.174*side,.214,h+.83),(x+.457*side,.216,h+.56),(x+.331*side,.458,h-.038)
        m=(x+.218*side,.516,h+.364)
        for k,c0 in enumerate(['434183','8276cc','584da8','372d63']):
            patch([[a,b,c,d][k],[b,c,d,a][k],m],c0)
        wire([a,b,c,d],[.028,.018,.023,.042],gold,5)
finish('Raiken',(0,0,2.543),knight)
body(0,0,[(-.666,.354,.387),(-.273,.478,.459),(.26,.538,.539),(.667,.373,.385)],'382a6e',8,False)
for z in [-.598,.285,.431]:tor((0,0,z),.495,.069,gold,8)
for i in range(4):box((i-1.5)*.216,.066,-.637,.191,.71,.366,ind)
shard(0,0,.56,.236,1.142,ghost)
finish('Gauntlet',(1.852,.4,1.788),knight)
clone('Gauntlet',(-1.852,.4,1.788),knight)
egg((0,0,0),(.491,.391,.524),'3f3769',10,7)
for i in [-1,1]:
    egg((i*.159,.349,.017),(.063,.044,.127),glow,6,4)
    bar((i*.28,.018,.24),(i*.482,.037,.684),.175,gold,6,.007)
    wire([(i*.404,0,-.051),(i*.677,0,.092),(i*.83,.067,.282)],[.119,.162,.003],red)
    egg((i*.162,0,-.45),(.113,.14,.121),red,6,4)
tor((0,0,-.213),.422,.043,gold,14)
for side in [-1,1]:
    def sidePt(x,y,z):return(side*x,y,z)
    a,b,c,d=sidePt(.018,.389,.136),sidePt(.262,.36,.226),sidePt(.441,.137,.263),sidePt(.272,.322,.107)
    patch([a,b,d],'665a9f');patch([b,c,d],'a682e2');wire([a,b,c],[.006,.025,.002],gold,4)
    patch([sidePt(.031,.379,-.095),sidePt(.349,.298,-.083),sidePt(.17,.315,-.333)],'7061b3')
egg((0,.388,.177),(.061,.036,.088),ghost,4,2,False)
finish("Imp" ,(5,15,1))
group("06  •  VFX")
shard(0,0,-.43,.34,.94,'fffffffa')
finish("Spark",(-12,21,0))
patch([(0,0,0),(.72,.201,.05),(1,0,0),(.76,-.246,-.05)],'ffc1d874')
finish("Petal",(-13,21,0))
wire([(-1,0,.236),(-.55,0,.254),(0,0,0),(.55,0,.254),(1,0,.236)],[.001,.069,.108,.069,.001],slate,4)
finish('Bird',(-15,21,0))
# ring, slash and area indicator
tor((0,0,0),1,.023,'ffffffef',56)
finish('Ring',(-20,21,0))
lines=[]
for i in range(33):
    a=(i/32-.5)*3.95;r=sin(pi*i/32)
    lines.append([((1-k*r)*sin(a),(1-k*r)*cos(a),.089*k) for k in [0,.025,.096,.239]])
loft(lines,['fffffffe','bbffffed','69ebffc1'],False,False,False)
finish('Slash',(-23,21,0))
# One triangle is transformed onto each half strip swept by the real blade.
patch([(0,0,0),(1,0,0),(0,1,0)],'fffffffe')
finish('Wake',(-22,22,0))
bar((0,0,-.1),(0,0,0),1,'fffffffa',48)
finish('Disk',(-26,21,0))
egg((0,0,0),1,'ffffffee',10,6)
finish('Sphere',(-29,21,0))
body(0,0,[(0,.292,.286),(.37,.566,.551),(.694,.413,.396,.083,0),(1,.007,.008,-.181,.028)],['ffde6fff','ff9c23ff','fff6aeff'],7,True)
finish('Fire',(-30,20,0))
group('08  •  Distance / Silhouettes')
for floors in (1,4):
    w,d=(3.12,2.99) if floors>1 else (2.48,2)
    for i in range(floors):
        z=.45+3*i;h=2.59 if not i else 1.99
        box(0,0,z+h*.5,2*w,2*d,h+.42,'f6cf8c')
        for s in [-1,1]:
            for t in [-1,1]:
                box(s*w,t*d,z+h*.5,.34,.34,h+.18,cinn)
                box(s*w*.43,t*d,z+h*.5,.184,.174,h+.06,wood)
                box(s*w,t*d*.43,z+h*.5,.161,.161,h+.05,wood)
                egg((s*(w+.52),t*(d+.31),z+h-.39),(.26,.26,.38),'fe674397',6,3)
        for t in [0,.45,h-.32,h]:box(0,0,z+t,2*w+.244,2*d+.244,.164,cinn)
        k=z+h
        box(0,0,k+.04,2*w+1.11,2*d+1.07,.221,wood)
        for u in range(4):
            def surf(a,b):
                a,bb=[(a,-1),(1,a),(-a,1),(-1,-a)][u]
                return (a*(w+1.15)*(1-.74*b),bb*(d+1.2)*(1-.97*b),k+.18+.383*abs(a*bb)**3*(1-b)+1.62*(.41*b+b*b*.59))
            lines=[[surf(t,b) for t in [-1,-.62,0,.62,1]] for b in [0,.39,1]]
            loft(lines,roof,True,False,False);wire(lines[0],.109,ridge,4)
            wire([l[0] for l in lines],.073,gold,4)
        w*=.84;d*=.84
    if floors>1:
        bar((0,0,k+1.66),(0,0,k+4.9),.214,gold,7,.014)
        tor((0,0,k+3.83),.619,.087,gold,14,True)
        egg((0,0,k+3.86),(.23,.23,.47),light,6,2,False)
    finish('InnL' if floors==1 else 'SkyTempleL',(-8 if floors==1 else -15,23,0))
for i in range(2):
    colors=['a94172','db5981','f486aa','ffa6c4','ffcbdb','fff0e4'] if i==0 else ['144054','11635c','26866a','58b56d','9ace6a','c8e775']
    R.seed(135+i)
    for j in range(110):
        a=j*2.39
        d=R.uniform(1.59,3.8)
        x,y=d*cos(a),d*sin(a);z=3.96+(4-d)*1.12+R.uniform(-.35,.81)
        egg((x,y,z),(.64,.62,.49),colors[max(1,min(5,round(z-2.24)))],6,3,True,.31)
    finish('BloomCanopy' if i==0 else 'GroveCanopy',(6+i*9,24,0))

group('09  •  Shrine / Bell of the winds')
for i in [-1,1]:
    box(i*1.35,0,1.66,.214,.326,3.54,cinn)
    box(i*1.35,0,.181,.48,.536,.42,slate)
    for z in [.41,2.638,2.946]:box(i*1.35,0,z,.276,.373,.122,gold)
    lantern(i*1.062,-.131,2.814,.145)
box(0,0,3.026,3.87,.474,.287,oak)
roofTop(3.441,1.966,.793,.806)
bar((0,0,2.11),(0,0,3.092),.073,oak)
body(0,0,[(.952,.674,.674),(1.139,.689,.689),(1.32,.56,.56),(1.96,.524,.524),(2.215,.39,.39),(2.31,.172,.172)],'187384',20)
for h,r,w in [(.971,.696,.045),(1.136,.696,.048),(1.391,.564,.033),(1.906,.534,.029),(2.275,.284,.045)]:tor((0,0,h),r,w,gold,20)
for j in range(10):
    a=j*tau/10
    egg((.551*cos(a),.551*sin(a),1.649),(.083,.081,.204),gold,4,2,False)
egg((0,0,1.005),.213,light)
bar((0,0,.386),(0,0,.955),.042,red)
egg((0,0,.416),(.091,.09,.16),gold)
finish("Bell",(-5,23,0))

group('11  •  Улица кузнецов')
# indigo cloth, stone masonry, racks, tongs, coals
plank='984e45';ash='443041';coal='382938'; iron='464158';steel='a9a9bb'
def lumber(x,y,z,a,b,h,c,yaw=0):
    box(x,y,z,a,b,h,c,yaw)
    for k in [-1,1]:
        bar((x+k*(a/2-.056),y-b/2-.009,z),(x+k*(a/2-.056),y-b/2+.011,z),.015,gold,6)
for i in [-1,1]:
    box(i*1.52,0,1.21,.133,.14,2.9,oak)
    for z in [.17,.52,1.6,2.1,2.5]:
        box(i*1.52,0,z,.184,.174,.059,brass)
    lantern(i*1.31,-.13,2.496,.158)
for j in range(10):lumber(0,.122,.11+.134*j,2.98,.092,.127,plank if j%2 else wood)
for i in [-1,1]:
    wire([(1.52*i,0,1.86),(.944*i,0,2.495)],.084,wood,5)
lumber(0,0,2.51,3.54,.21,.182,cinn)
roofTop(2.694,2.006,.831,.856)
for j in range(5):
    x=(j-2)*.429
    for z,h,c in [(2.176,.508,'1c4670'),(1.954,.026,gold),(2.258,.011,ridge)]:box(x,-.143,z,.412,.043,h,c)
    egg((x,-.179,2.102),(.094,.018,.099),gold,4,2,False)
    egg((x,-.192,2.102),(.051,.018,.061),sea,4,2,False)
    for i in [-1,1]:bar((x+i*.124,-.18,2.05),(x+i*.124,-.18,2.19),.008,brass)
for z in [.26,.59]:lumber(0,-.394,z,2.64,.685,.115,wood)
for j in range(15):box((j-7)*.164,-.541,.26,.159,.178,.6,oak if j%4 else wood)
lumber(0,-.76,.564,2.74,.068,.064,brass)
for i in [-1,1]:lumber(.821*i,-.133,1.089,.112,.129,.97,ash)
for j in range(3):
    z=.791+j*.287
    for i in [-1,1]:
        x=.824*i
        bar((x,-.12,z-.091),(x,-.39,z-.091),.034,gold)
        bar((x,-.392,z-.091),(x,-.392,z+.028),.03,gold)
    bar((-1.039,-.307,z),(.679,-.307,z),.06,[sea,'ab2946','774190'][j],10,.043)
    bar((-.020,-.307,z),(1.021,-.307,z),.031,brass,10)
    bar((.63,-.307,z),(.71,-.307,z),.146,gold,10)
    for k in range(5):bar((.704+k*.061,-.307,z),(.744+k*.061,-.307,z),.042,navy,8)
    egg((1.05,-.307,z),.061,gold,6,3)
# stone brazier, copper bands
body(1.432,-.847,[(-.19,.401,.38),(.14,.426,.42),(.45,.328,.318),(.76,.419,.415),(.876,.46,.452)],['384050','4c4651','625664'],10,False)
for h,r in [(.18,.439),(.731,.447),(.87,.486)]:tor((1.432,-.847,h),r,.034,brass,14)
for i in range(12):
    a=i*2.39;r=(1-i/12)*.331
    egg((1.432+r*cos(a),-.847+r*sin(a),.872+.024*(i%4)),(.15,.128,.097),['ff6f24dd','fa3425ce','ffd670fe'][i%3],6,4)
# anvil
bar((-1.06,-.916,-.17),(-1.06,-.916,.49),.327,plank,10,.293)
for z in [.086,.416]:tor((-1.06,-.916,z),.301,.034,iron,14)
body(-1.06,-.916,[(.48,.377,.228),(.565,.292,.201),(.609,.176,.107),(.724,.203,.157),(.87,.336,.186)],iron,8,False)
box(-1.06,-.916,.862,.696,.333,.144,iron)
box(-1.06,-.916,.951,.692,.342,.047,steel)
bar((-1.34,-.916,.838),(-1.839,-.916,.946),.154,steel,12,.006)
box(-1.123,-.98,1.046,.224,.165,.141,iron)
bar((-1.06,-.986,1.043),(-.604,-1.066,.935),.035,wood,8)
finish('Forge',(5,-8,0))
# scattered flowers pressed into grass
for i in range(15):
    y=R.uniform(-.504,.506);x=R.uniform(-.61,.62)
    a=R.random()*tau;r=R.uniform(.012,.053)
    u=V((r*cos(a),r*sin(a),.007));v=V((-r*.45*sin(a),r*.45*cos(a),.003))
    mid=V((x,y,.0))
    patch([mid-u,mid+v,mid+u*.88,mid-v],R.choice(['ffbacd','fff1ea','ff90ae','ffc1cc']))
finish('Floret',(7,-7,0))
for i in range(18):
    x=R.uniform(-.63,.623);y=R.uniform(-.56,.63);a=R.random()*tau;r=R.uniform(.024,.143)
    body(x,y,[(-.058,r*.93,r*.61),(.006,r,r*.742),(.025*r/.143,r*.57,r*.461)],R.choice(['ac9581','d8b794','ecce96','d9b891']),5,False,a)
finish('Pebble',(7,-8,0))
for i in [-1,1]:
    bar((i*.96,0,-.37),(i*.96,0,.92),.09,plank,7,.065)
    tor((i*.96,0,.76),.078,.014,brass,9)
    egg((i*.96,0,.934),(.08,.079,.063),gold,7,3)
for z in [.33,.68]:
    box(0,0,z,2.331,.092,.118,wood)
    for i in [-1,1]:box(i*.965,0,z,.175,.183,.095,brass)
finish('Fence',(9,-8,0))
for i in range(12):
    x=R.uniform(-.104,.126);y=R.uniform(-.104,.126);a=R.uniform(-.41,.4);h=R.uniform(.15,.38)
    box(x,y,h/2,.017,.024,h,sea,a)
    bar((x,y,h),(x+.06*cos(a),y+.061*sin(a),h+.12),.046,'ffeac1',6,.003)
finish('Reed',(11,-8,0))

group('12  •  Уголёк  /  Дух кузницы')
coal='191a35'; coal2='282745';coal3='35395b'
# Silhouette of a seated cat, paws, chest ruff, curved tail
body(0,0,[(.023,.102,.127),(.083,.167,.177,0,-.013),(.152,.163,.187,0,-.023),(.244,.135,.133,0,.011),(.313,.115,.107,0,.041),(.37,.081,.072,0,.04)],coal,10,False,pi/10)
for sign in [-1,1]:
    egg((.118*sign,-.05,.116),(.081,.128,.112),coal2,8,5)
    body(.069*sign,.122,[(.023,.04,.056),(.168,.046,.048),(.256,.054,.049,0,-.041)],coal2,10)
    egg((.069*sign,.156,.037),(.049,.067,.041),coal3)
    egg((.132*sign,.063,.048),(.044,.075,.05),coal2)
    for k in range(2):bar((.064*sign+k*.017,.219,.026),(.064*sign+k*.017,.217,.047),.0025,'9998bb')
    patch([(sign*.068,.171,.29),(0,.169,.194),(-.003*sign,.198,.297)],'e1ecfd')
tor((0,.041,.311),.129,.017,'d42b48',20)
egg((0,.182,.284),.032,gold,9,6)
tor((0,.21,.286),.021,.003,brass,12,True)
finish('Kuro',(4,1,0))
egg((0,0,0),(.18,.146,.148),coal2,12,8,False)
for sign in [-1,1]:
    body(sign*.113,0,[(.035,.069,.083),(.083,.081,.068),(.211,.008,.008,.044*sign,.022)],coal,10)
    patch([(sign*.064,.077,.089),(sign*.17,.061,.071),(sign*.153,.056,.177)],'e99a99')
    for j in range(2):bar((.10*sign,.006,.02-.024*j),(.202*sign,.05,-.023-.034*j),.052-j*.007,coal2,6,.001)
    for k in range(3):
        wire([(.046*sign,.141,-.048),(.183*sign,.163,-.053+.022*(k-1)),(.245*sign,.156,-.048+.025*(k-1))],[.0023,.0013,.0001],'9896a1',4)
    egg((.071*sign,.134,.009),(.042,.016,.047),'f7a533a0',16,9)
    egg((.071*sign,.144,.012),(.036,.012,.039),'ffdd6498',15,8)
    egg((.072*sign,.153,.017),(.016,.006,.037),coal,11,7)
    egg((.06*sign,.158,.031),.009,'fffffffe',7,5)
    wire([(0,.149,-.041),(.019*sign,.15,-.052),(.033*sign,.147,-.046)],.00256,'f9d1c7',5)
egg((0,.145,-.028),(.016,.01,.012),'fc9c96',6,3)
for i in [-1,0,1]:wire([(.042*i,.079,.12),(.04*i,.122,.079),(.036*i,.132,.066)],[.01,.009,.001],coal3,5)
# Two tufts and a copper crescent above the brow.
for s in (-1,1):
    for k in (0,1):
        bar((s*.128,.044,-.038-.035*k),(s*(.226-.021*k),.094,-.046-.047*k),.038-.007*k,coal3,4,.002)
    patch([(0,.146,.034),(s*.021,.136,.075),(0,.121,.112)],'f3b968')
finish('KuroHead',(4,1.052,.439))
p=[(0,0,0),(-.096,-.085,-.021),(-.19,-.091,.028),(-.268,-.09,.176),(-.245,-.063,.311),(-.192,-.043,.327)]
wire(p,[.029,.041,.041,.04,.034,.027],coal,10,True)
for pt in p[1:]:egg(pt,.04 if pt!=p[-1] else .03,coal,10,5)
finish('KuroTail',(3.909,.913,.11))
tor((0,0,.129),.057,.012,gold,21,True)
egg((0,0,-.017),(.109,.109,.115),'ffcf5bb9',16,10)
tor((0,0,-.042),.109,.011,'b95324',21)
tor((0,0,-.119),.055,.019,bronze,18)
for s in [-1,1]:
    egg((0,.109*s,-.069),(.024,.014,.025),oak,8,4)
    wire([(0,0,.139),(.126*s,0,.204),(.124*s,0,.127),(0,0,.14)],[.019,.026,.025,.02],red)
    wire([(0,0,.14),(.133*s,.018,.062),(.171*s,.013,-.118)],[.02,.024,.009],'e53532')
finish('LuckyCharm',(4.7,1,.4))

group('08  •  Hanami / Artisans')
rng=R.Random(5719)
# Rounded, chipped paving slabs with a small inset and four-petal copper seals
def slab(x,y,w,d,h,c):
    u=w*.5;v=d*.5
    a,b,e,f=[rng.uniform(.016,.063) for _ in range(4)]
    poly=[(-u+a,-v),(u-b,-v),(u,-v+b),(u,v-e),(u-e,v),(-u+f,v),(-u,v-f),(-u,-v+a)]
    bevel=rng.uniform(.012,.019)
    loft([[(x+i*(1-t/u),y+j*(1-t/v),z) for i,j in poly] for z,t in [(-.016,0),(h-.014,0),(h,bevel)]],c)
for i in range(22):
    y=(i-10.5)*.51
    l=-1.52
    for j in range(5 if i%2 else 4):
        r=1.52 if j==(4 if i%2 else 3) else -1.52+.76*(j+(0.5 if i%2 else 1))+rng.uniform(-.067,.067)
        h=rng.uniform(.038,.049)
        slab((l+r)*.5,y,r-l-.012,.499,h,rng.choice(['b9b1a3','b7afa2','bab5ad','d1c5af','b6b2ac','a4a4a3','c1bba8']))
        l=r
    for side in (-1,1):
        slab(side*1.622,y,.176,.494,.04,'8c8886' if i%2 else '93918b')
        if rng.random()<.54:slab(side*1.83,y+.047,.206,.28,.028,'9d9990')
        if i%4==0:
            x=side*1.62
            body(x,y,[(.039,.089,.111),(.045,.079,.1)],'b79664',4,False)
            body(x,y,[(.045,.056,.076),(.046,.044,.058)],'546275',4,False)
            for k in range(4):
                a=k*pi/2
                egg((x+.024*cos(a),y+.024*sin(a),.047),(.017,.017,.005),'e9bd7a',5,2)
finish('Paving',(20,-3,0))
# Thrown porcelain vases with open rim, gilded handles, glossy leaves and azaleas
body(0,0,[(-.07,.255,.255),(.067,.27,.27),(.177,.317,.317),(.391,.391,.391),(.49,.364,.364),(.546,.323,.323),(.61,.341,.341),(.629,.337,.337),(.635,.304,.304),(.554,.30,.30)],'216388',24)
for h,r,w,c in [(.069,.269,.012,gold),(.132,.298,.012,'52bac4'),(.425,.381,.016,'fff1ce'),(.473,.373,.009,gold),(.556,.328,.016,'52bac4'),(.62,.333,.017,gold)]:tor((0,0,h),r,w,c,24)
for i in range(12):
    a=i*tau/12
    def surf(b,z,r):return(r*cos(a+b),r*sin(a+b),z)
    for t,colr in [(1,'fff1ce'),(.64,'52bac4')]:
        wire([surf(-.163*t,.284,.369),surf(0,.284+t*.11,.369+.025*t),surf(.163*t,.284,.369),surf(0,.284-.10*t,.369-.035*t),surf(-.163*t,.284,.369)],.007,colr,4)
egg((0,0,.597),(.321,.321,.064),'594034')
for i in range(38):
    a=i*2.39;r=rng.uniform(.273,.579);h=rng.uniform(.22,.51);u=V((cos(a),sin(a),0));v=V((-sin(a),cos(a),0))
    def leaf(t,b):return V((0,0,.617+h*t*(1.73-t*1.32)+abs(b)*.032))+u*t*r+v*(.112*b*sin(.1+t*2.91))
    loft([[leaf(t,b) for b in (-1,0,1)] for t in (0,.34,.64,.85,1)],rng.choice([['28775e','49ab70'],['18545b','2b865b'],['669c51','97c459']]),False,False,False)
for j in range(13):
    a=j*2.39;r=.375*sqrt((j+.2)/13);x,y=r*cos(a),r*sin(a);z=1.155-.583*r+rng.uniform(-.05,.049)
    bar((0,0,.605),(x,y,z),.012,'227252',4)
    for k in range(7):
        a=k*2.39;d=.105*sqrt(k/7)
        p=V((x+d*cos(a),y+d*sin(a),z+.069-d*.72))
        for b in range(5):
            phi=b*tau/5+a
            v=V((cos(phi),sin(phi),.67+.55*cos(phi-a)))*.053
            t=V((-sin(phi),cos(phi),0))*.027
            patch([p,p+.73*v-t,p+v,p+.73*v+t],['fb677b','ff93ad','ffb8a5','ffede4','f05278'][(b+j*3+k%2)%5])
        egg(p+V((0,0,.012)),(.018,.018,.021),'ffda73',4,2)
finish('Azalea',(7,-1,0))
# Market handcart and ribbed oil-paper parasol
for s in (-1,1):
    for j in range(6):box(s*.406,.29+j*.102-.287,.569,.072,.096,.407,'be764b' if j%2 else '9e573d')
    for j in range(4):box(s*.52,-.72+j*.47,.481,.106,.4,.15,oak)
    for i in range(2):box(0,.33*s,.516+i*.161,.958,.053,.133,'b35b45')
    box(.394*s,-.65,.397,.088,2.1,.077,oak)
    for z in (.49,.636):box(s*.408,.008,z,.086,1.1,.069,oak)
    for z in [0,.013]:
        rad=.365-z*4
        wire([(.563*s,rad*cos(tau*i/18),.356+rad*sin(tau*i/18)) for i in range(19)],.039 if not z else .019,oak if not z else 'b98143',6)
    for j in range(10):
        a=tau*j/10
        bar((s*.563,0,.356),(s*.563,.325*cos(a),.356+.325*sin(a)),.022,'af633f',5)
    bar((s*.483,0,.356),(s*.656,0,.356),.079,'b98143',8)
box(0,0,.595,.788,.645,.05,'9e573d')
bar((0,.24,.14),(0,.24,2.874),.044,'873855',10)
for j in range(22):
    a=tau*j/22;b=a+tau/22
    def cap(t,a):return (1.29*t*cos(a),.24+1.29*t*sin(a),2.71-.411*t-.14*t*t)
    loft([[cap(t,b),cap(t,a)] for t in (.018,.364,.772,.928,1)],'da433d' if j%2 else 'af3242',False,False,False)
    loft([[V(cap(t,b))+V((0,0,.009)),V(cap(t,a))+V((0,0,.009))] for t in (.82,.85)],'ffdea8',False,False,False)
    wire([cap(t,a) for t in (0,.364,.772,1)],.014,'edb968',5)
    bar((0,.24,1.83),cap(.73,a),.012,'b35b45',5)
    if j%2==0:
        tip=V(cap(1,a))
        bar(tip,tip+V((0,0,-.116)),.009,gold,5)
        egg(tip+V((0,0,-.122)),(.038,.038,.057),gold,5,3)
        bar(tip+V((0,0,-.165)),tip+V((0,0,-.306)),.017,red,6,.037)
egg((0,.24,2.747),(.11,.11,.107),gold)
for j in range(28):
    x=(j%5-2)*.142;y=(j//5-2)*.119;z=.702+rng.random()*.082
    egg((x,y,z),(.078,.076,.084),['ff9260','f03652','d93241'][j%3],7,5)
    bar((x,y,z+.065),(x+.013,y,z+.114),.009,oak,4)
    patch([(x,y,z+.084),(x-.016,y+.036,z+.109),(x+.025,y+.075,z+.105),(x+.023,y+.036,z+.095)],'78bc51')
finish('Cart',(9,-2,0))

# set up in-file overview
group("07  •  Studio")
bpy.ops.object.light_add(type='SUN', location=(5,4,12))
sun=bpy.context.object;sun.rotation_euler=(.39,-.63,-.44);sun.data.energy=2.65
bpy.ops.object.camera_add(location=(3.1,5.36,2.06))
cam=bpy.context.object;cam.rotation_euler=(V((0,0,1.01))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=83;scene.camera=cam
scene.render.resolution_x=850;scene.render.resolution_y=1000
scene.view_settings.view_transform='Standard'
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        sh=a.spaces.active.shading;sh.type='SOLID';sh.color_type='MATERIAL';sh.show_cavity=True
        a.spaces.active.region_3d.view_distance=3.54
        a.spaces.active.region_3d.view_location=(0,0,.96)
        a.spaces.active.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
        a.spaces.active.overlay.show_overlays=False
note=bpy.data.texts.new('Астера • Модели')
note.write('Библиотека моделей игры «Астера. Песнь ветра».\n01 — Каэль и меч. 02 — храм и деревня. 03 — растения, камни и еда. 04 — костёр, сундук и арена. 05 — Кицура и Райкэн. 06 — эффекты.\nМодели собраны по коллекциям. Повороты частей тела, размещение объектов на острове и свет рассчитываются в браузере во время игры.')
json.dump(out,open('assets.json','w'),separators=(',',':'))
print('models:',len(out),'triangles:',sum(len(v[2])//8 for v in out.values()))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.getcwd(),'Astera.blend'),compress=True)
