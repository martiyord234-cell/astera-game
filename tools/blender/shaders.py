# Surface library. PBR node groups share the packed data across all material variants.
exec(open('surfaces.py').read())
from array import array
names=['Cedar','Granite','Flagstone','Steel','Silk','Ceramic','Water','Leather','Bark','Earth']
scales=[.714,1.06,4.1,1.71,2.36,.479,.182,2.38,.51,.68]
strengths=[.85,.89,.92,.72,.54,.46,.74,.68,.77,.94]
groups={}
def surfaceGroup(mid):
    if mid in groups:return groups[mid]
    n=names[mid]
    graph=bpy.data.node_groups.new('PBR   /   '+n,'ShaderNodeTree')
    groups[mid]=graph
    graph.use_fake_user=True
    for socket,kind,way in [('Albedo','NodeSocketColor','INPUT'),('Tint','NodeSocketColor','OUTPUT'),('Roughness','NodeSocketFloat','OUTPUT'),('Normal','NodeSocketVector','OUTPUT')]:
        graph.interface.new_socket(name=socket,in_out=way,socket_type=kind)
    link=graph.links.new
    def create(kind,x,y,title):
        nd=graph.nodes.new(kind);nd.location=x,y;nd.label=title
        return nd
    src=create('NodeGroupInput',-1290,790,'Базовый цвет')
    out=create('NodeGroupOutput',613,159,'Поверхность')
    uv=create('ShaderNodeTexCoord',-1260,308,'Координаты')
    maps={}
    for j,key in enumerate(['AO','Roughness','Normal']):
        im=bpy.data.images.load(os.path.abspath(os.path.join('maps',n+'_'+key+'.png')),check_existing=True)
        im.colorspace_settings.name='Non-Color';im.pack()
        nd=create('ShaderNodeTexImage',-955,245-j*333,n+' / '+key)
        nd.image=im;nd.interpolation='Linear';nd.extension='REPEAT'
        link(uv.outputs['UV'],nd.inputs['Vector']);maps[key]=nd
    normal=create('ShaderNodeNormalMap',-408,-447,'Мелкий рельеф')
    normal.inputs['Strength'].default_value=strengths[mid];normal.space='TANGENT';normal.uv_map='SurfaceUV'
    link(maps['Normal'].outputs['Color'],normal.inputs['Color'])
    link(maps['Roughness'].outputs['Color'],out.inputs['Roughness'])
    link(normal.outputs['Normal'],out.inputs['Normal'])
    ao=create('ShaderNodeAmbientOcclusion',-663,574,'Затенение геометрией')
    ao.samples=4;ao.inputs['Distance'].default_value=[.52,.47,.74,.128,.097,.216,.426,.143,.582,.78][mid]
    link(maps['AO'].outputs['Color'],ao.inputs['Color'])
    noise=create('ShaderNodeTexNoise',-955,854,'Процедурный шум')
    noise.inputs['Scale'].default_value=[3.,5.46,7.,12.,16.,6.,2.,11.,6.,4.7][mid]
    noise.inputs['Detail'].default_value=5;noise.inputs['Roughness'].default_value=.647
    noise.inputs['Distortion'].default_value=.263
    link(uv.outputs['Object'],noise.inputs['Vector'])
    tint=create('ShaderNodeValToRGB',-627,899,'Неоднородность')
    a=[.267,.282,.237,.071,.104,.119,.07,.159,.311,.316][mid]
    ramp=tint.color_ramp
    ramp.elements[0].position=.293;ramp.elements[0].color=(1-a,1-a*.97,1-a*.89,1.)
    ramp.elements[1].position=.69;ramp.elements[1].color=(1+a*.62,1+a*.59,1+a*.534,1.)
    link(noise.outputs['Fac'],tint.inputs[0])
    def mult(x,y,t,left,right,label):
        nd=create('ShaderNodeMixRGB',x,y,label);nd.blend_type='MULTIPLY';nd.inputs[0].default_value=t
        link(left,nd.inputs[1]);link(right,nd.inputs[2])
        return nd.outputs[0]
    base=mult(-205,753,1,src.outputs[0],tint.outputs[0],'Фактура')
    tinted=mult(183,546,.643,base,ao.outputs['Color'],'AO')
    link(tinted,out.inputs['Tint'])
    return graph
for i in range(10):surfaceGroup(i)
def apply(m,i):
    graph=m.node_tree;link=graph.links.new
    bs=graph.nodes.get('Principled BSDF')
    if not bs:return
    if i==10:
        if bs.inputs['Emission Strength'].default_value<.112:bs.inputs['Emission Strength'].default_value=.055
        return
    nd=graph.nodes.new('ShaderNodeGroup');nd.node_tree=groups[i];nd.width=232
    nd.location=(-432,284);nd.label=names[i]+'   •   Maps + AO'
    base=bs.inputs['Base Color']
    if base.links:
        original=base.links[0].from_socket;original.node.location=(-763,287);link(original,nd.inputs[0])
    else:nd.inputs[0].default_value=base.default_value
    link(nd.outputs['Tint'],base);link(nd.outputs['Roughness'],bs.inputs['Roughness'])
    normal=bs.inputs['Normal']
    if normal.links and normal.links[0].from_node.type=='BUMP':
        bump=normal.links[0].from_node;link(nd.outputs['Normal'],bump.inputs['Normal']);bump.location=(-252,-263)
    else:link(nd.outputs['Normal'],normal)
    if i==3:
        bs.inputs['Metallic'].default_value=.755;bs.inputs['Coat Weight'].default_value=.069
    if i==5:
        bs.inputs['Coat Weight'].default_value=.22;bs.inputs['Coat Roughness'].default_value=.26
    if bs.inputs['Emission Strength'].default_value<.112:bs.inputs['Emission Strength'].default_value=.026
def projectUV(mesh,ids):
    if not mesh.polygons or min(ids)==10:return
    uv=mesh.uv_layers.new(name='SurfaceUV',do_init=False)
    coords=array('f',[0.]*(2*len(mesh.loops)))
    points=[tuple(p.co) for p in mesh.vertices]
    for f in mesh.polygons:
        layer=ids[f.material_index]
        x,y,z=map(abs,f.normal)
        a,b=(0,1) if z>=max(x,y) else ((1,2) if x>y else (0,2))
        scale=scales[layer] if layer<10 else 1.
        for j,index in zip(f.loop_indices,f.vertices):
            p=points[index];coords[j*2]=p[a]*scale;coords[j*2+1]=p[b]*scale
    uv.data.foreach_set('uv',coords)
    mesh.update()
used={}
for me in list(bpy.data.meshes):
    if not me.materials:continue
    layers=[]
    for j,m in enumerate(list(me.materials)):
        if m==mat or m==wat:
            mid=9 if m==mat else 6
            apply(m,mid)
        else:
            c=m.name.split(' ')[-1]
            mid=surfaceKind(me.name,c)
            key=(m.name,mid)
            if key not in used:
                nu=m.copy();nu.name=(names[mid] if mid<10 else 'Anime')+' • '+c
                apply(nu,mid);used[key]=nu
            me.materials[j]=used[key]
        layers.append(mid)
    projectUV(me,layers)
for m in list(bpy.data.materials):
    if m.users==0 and m.name.startswith('Ink '):bpy.data.materials.remove(m)
for l in bpy.data.lights:l.use_shadow=True
for sc in [s,portrait,base]:
    sc.render.engine='CYCLES';sc.cycles.max_bounces=4;sc.cycles.use_denoising=True
    sc['Поверхности']='10 PBR • Normal, Roughness, Ambient Occlusion'
    sc['Текстуры']='Встроены в файл'
    sc.render.image_settings.file_format='PNG'
base.cycles.samples=21
txt.write('\n04   Материалы и тени\nКарты нормалей, шероховатости и затенения упакованы в проект. Открой материал в редакторе шейдеров и нажми Tab на узле PBR, чтобы настроить текстуры, шум и Ambient Occlusion. Для проверки теней выбери Rendered или нажми F12. В режиме Solid карты и освещение скрыты.\n')
print('PACKED',len([i for i in bpy.data.images if i.packed_file]),'materials',len(used))
