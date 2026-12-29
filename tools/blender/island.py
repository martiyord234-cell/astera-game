import os,bpy,json,math
from mathutils import Matrix,Vector as V
data=json.load(open('map.json'))
base=bpy.context.scene
base.name='02   •   Библиотека моделей'
scene=bpy.data.scenes.new('01   •   Астера — Ханами')
bpy.context.window.scene=scene
scene.render.fps=24
scene.frame_end=144
scene.render.resolution_x=1440
scene.render.resolution_y=810
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new("Sky • Сакура")
scene.world.color=(.237,.555,.861)
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.37,.68,1,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.72
def newCollection(name):
 c=bpy.data.collections.new(name)
 scene.collection.children.link(c)
 return c
actor=newCollection('01   Каэль   •   144 кадра')
village=newCollection('02   Архитектура')
terrain=newCollection('03   Земля и вода')
plants=newCollection('04   Деревья и камни')
grass=newCollection('05   Луг')
trinkets=newCollection('06   Находки и стражи')
light=newCollection('07   Солнце и камера')
def make(name,me,c):
 ob=bpy.data.objects.new(name,me);c.objects.link(ob);return ob
def matrix(m):
 return Matrix([m[i::4] for i in range(4)])
def add(name,v,f):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 return make(name,me,terrain)
land=add('Ханами',data['land'],data['tris'])
mat=bpy.data.materials.new('Остров • Тропинки')
mat.use_nodes=True
me=land.data;cd=me.color_attributes.new(name='Ground',type='BYTE_COLOR',domain='POINT')
cd.data.foreach_set('color_srgb',[v for c in data['colors'] for v in c+[1]])
me.color_attributes.active_color=cd
nt=mat.node_tree
attr=nt.nodes.new('ShaderNodeVertexColor');attr.layer_name='Ground';attr.location=(-431,294)
nt.links.new(attr.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
me.materials.append(mat)
for p in me.polygons:p.use_smooth=True
sea=add('Море',[(-266,-266,0),(266,-266,0),(266,266,0),(-266,266,0)],[(0,1,2,3)])
wat=bpy.data.materials.new('Река');wat.diffuse_color=(.019,.551,.69,1);wat.roughness=.21
sea.data.materials.append(wat)
for name,m in data['placed']:
 col=village if name in ['Azalea','Cart','Paving','Forge','Fence','Inn','InnL','SkyTemple','SkyTempleL','Gate','Bridge','Lamp','Bell','Pot','Beacon','Spire','Arena'] else plants if name.startswith(('Bloom','Grove','Bluff','Bush','Cliff')) else grass if name in ['Grass','Daisy','Iris','Floret','Reed','Pebble'] else trinkets
 obj=make(name,bpy.data.meshes[name],col);obj.matrix_world=matrix(m)
rig=[]
for i,(n,_) in enumerate(data['anim'][0]['items']):
 o=make('Каэль • '+n,bpy.data.meshes[n],actor);o.rotation_mode='QUATERNION'
 rig.append(o)
camera=make('Тропа в деревню',bpy.data.cameras.new('Камера'),light);scene.camera=camera
camera.data.lens=36
camera.data.clip_end=470
for i,f in enumerate(data['anim']):
 for part,(name,m) in zip(rig,f['items']):
    loc,rot,scale=matrix(m).decompose()
    if i and part.rotation_quaternion.dot(rot)<0:rot.negate()
    part.location=loc;part.rotation_quaternion=rot;part.scale=scale
    for p in ['location','rotation_quaternion','scale']:part.keyframe_insert(p,frame=i+1)
 camera.location=f['cam']
 camera.rotation_euler=(V(f['target'])-camera.location).to_track_quat('-Z','Y').to_euler()
 for p in ['location','rotation_euler']:camera.keyframe_insert(p,frame=i+1)
sun=make('Полдень',bpy.data.lights.new('Sun',type='SUN'),light);sun.location=(-11,-8,55);sun.rotation_euler=V((.485,.207,-.85)).to_track_quat('-Z','Y').to_euler();sun.data.energy=3.12;sun.data.angle=math.radians(1.75)
for n,j in [('Спуск',39),('Кувырок',73),('Ворота',119)]:scene.timeline_markers.new(n,frame=j)
scene.frame_set(1)
scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
    v=a.spaces.active;v.camera=camera;v.overlay.show_overlays=False;v.clip_end=600
    v.shading.type='SOLID';v.shading.color_type='VERTEX';v.shading.light='STUDIO'
    v.region_3d.view_distance=9.6;v.region_3d.view_location=(0,-47,10)
    v.region_3d.view_rotation=camera.rotation_euler.to_quaternion();v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=9
txt=bpy.data.texts.new('Остров • С чего начать')
txt.write('АСТЕРА   /   ПЕСНЬ ВЕТРА\n\n01   Остров Ханами\nКамера смотрит на спуск к деревне. Нажми пробел для просмотра анимации. Кувырок начинается на кадре 73.\n\n02   Библиотека моделей\nВторая сцена содержит исходные объекты, локации и эффекты.\n\nИгровая логика и отрисовка работают в отдельном HTML-файле. В Blender освещение, вода и листва выглядят немного иначе.\n')
print('Island',len(scene.objects),'objects, hero parts',len(rig))

s=scene

for m in bpy.data.meshes:
    if m.color_attributes.active_color or not m.materials:continue
    paint=m.color_attributes.new(name="Palette",type="BYTE_COLOR",domain="CORNER")
    colors=[list(o.diffuse_color) for o in m.materials]
    paint.data.foreach_set("color",[c for p in m.polygons for i in p.loop_indices for c in colors[p.material_index]])
    m.color_attributes.active_color=paint
def sun(name,d,e,tint):
    l=bpy.data.lights.new(name,type="SUN")
    l.color=tint;l.energy=e;l.use_shadow=True
    ob=bpy.data.objects.new(name,l);s.collection.objects.link(ob)
    ob.rotation_euler=V(d).to_track_quat('-Z','Y').to_euler()
    return ob
sun('Небо • блик',(-.534,.83,-.122),1.11,(.88,.925,1))
sun('Небо • контур',(.42,-.5,-.549),.584,(.83,.916,1))
s.cycles.samples=22
s.cycles.max_bounces=4
s.cycles.use_denoising=True
s.render.film_transparent=False
s.view_settings.view_transform='Khronos PBR Neutral'
s.view_settings.exposure=.146
s.render.resolution_x=1728
s.render.resolution_y=972
s.render.image_settings.file_format='PNG'
cam2=make('Площадь • Кузница',bpy.data.cameras.new('Кузница'),light)
cam2.location=(-.65,-30.36,4.74);cam2.rotation_euler=(V((-.176,-26.4,4.36))-cam2.location).to_track_quat('-Z','Y').to_euler()
cam2.data.lens=34.3
cam2.data.clip_end=370
f=make('Огонь в кузнице',bpy.data.lights.new('Тёплый свет',type='POINT'),light)
f.location=(3.59,-22.49,4.72);f.data.color=(1,.25,.045);f.data.energy=76;f.data.shadow_soft_size=.52
for i in range(5):
 o=make('Пламя',bpy.data.meshes['Fire'],trinkets)
 o.location=(3.59+.173*math.cos(1.256*i),-22.49+.161*math.sin(1.256*i),4.32)
 o.scale=(.118,.146,.23+.08*(i%3))
# Filmic material for the river
wat.use_nodes=True
bs=wat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(.014,.436,.587,1)
bs.inputs['Roughness'].default_value=.169
bs.inputs['Coat Weight'].default_value=.28
bs.inputs['Coat Roughness'].default_value=.116
noise=wat.node_tree.nodes.new('ShaderNodeTexNoise');noise.location=(-740,-160)
noise.inputs['Scale'].default_value=1.931;noise.inputs['Detail'].default_value=3.12
uv=wat.node_tree.nodes.new('ShaderNodeTexCoord');uv.location=(-995,-160)
bump=wat.node_tree.nodes.new('ShaderNodeBump');bump.location=(-342,-24)
bump.inputs['Strength'].default_value=.244;bump.inputs['Distance'].default_value=.093
wat.node_tree.links.new(uv.outputs['Object'],noise.inputs['Vector']);wat.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
wat.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
# A third scene: the very same square with a portrait camera, no duplicates of the world meshes
portrait=bpy.data.scenes.new('03   •   У кузницы')
portrait.world=s.world
for c in [light,village,grass,terrain,plants,trinkets]:portrait.collection.children.link(c)
close=bpy.data.collections.new('Каэль • Звезда рассвета')
portrait.collection.children.link(close)
for n,m in json.load(open('front.json'))['demo']:
 o=make('Портрет • '+n,bpy.data.meshes[n],close);o.matrix_world=matrix(m)
portrait.camera=cam2
fill=make('Портрет • Отражённый свет',bpy.data.lights.new('Портретный свет',type='AREA'),close)
fill.location=(-.5,-28.43,5.63);fill.data.shape='DISK';fill.data.size=2.7
fill.data.color=(1,.896,.78);fill.data.energy=34
fill.rotation_euler=(V((-.17,-26.4,4.69))-fill.location).to_track_quat('-Z','Y').to_euler()
portrait.render.engine='CYCLES';portrait.cycles.samples=28;portrait.cycles.max_bounces=4;portrait.cycles.use_denoising=True
portrait.render.resolution_x=1728;portrait.render.resolution_y=972;portrait.render.resolution_percentage=100
portrait.view_settings.view_transform='Khronos PBR Neutral';portrait.view_settings.exposure=.26
portrait.camera.data.dof.use_dof=True
portrait.camera.data.dof.focus_distance=3.97;portrait.camera.data.dof.aperture_fstop=1.72
s.frame_set(1)
s['Редактор']='Blender '+bpy.app.version_string
for i,n in enumerate(['Dawnglass','Maple','Tide','Dawnstar']):
 b=bpy.data.meshes[n]
 b['Название']=['Первый луч','Алый клён','Лунный прилив','Звезда рассвета'][i]
 b['Цена']=[0,45,125,260][i]
 b['Удары']=['15 · 17 · 26','20 · 23 · 36','27 · 30 · 47','37 · 42 · 66'][i]
txt.write('\n03   У кузницы\nВыбери эту сцену и нажми F12 для портрета Каэля с легендарным клинком. Все мечи лежат в библиотеке моделей. У каждого меча есть цена и параметры в свойствах сетки.\n\nВ игре кнопка с монетами или клавиша T открывает кузницу. Сохраняются уровень, опыт и купленные мечи.\n')
exec(compile(open('shaders.py').read(),'shaders.py','exec'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.getcwd(),'wind.blend'),compress=True)
