"""Generate Blender Actions for the nine sequences, starting with the packed model library."""
import bpy,json,os
from pathlib import Path
from mathutils import Vector as V,Matrix
root=Path.cwd()
takes=json.load(open('timeline.json'))
houses=json.load(open('facades.json'))
base,lib,portrait=list(bpy.data.scenes)[:3]
def make(name,me,c):
    o=bpy.data.objects.new(name,me);c.objects.link(o);return o
def mat4(m):return Matrix([m[i::4] for i in range(4)])
def folder(name,par):
    c=bpy.data.collections.new(name);par.children.link(c);return c
def note(name,s):
    t=bpy.data.texts.new(name);t.write(s);t.cursor_set(0)
# Color attributes for Workbench while preserving the original packed Cycles materials.
for me in bpy.data.meshes:
    if me.color_attributes.active_color or not me.materials:continue
    paint=me.color_attributes.new(name="Palette",type="BYTE_COLOR",domain="CORNER")
    colors=[list(o.diffuse_color) for o in me.materials]
    paint.data.foreach_set("color",[c for p in me.polygons for i in p.loop_indices for c in colors[p.material_index]])
    me.color_attributes.active_color=paint
# Keep the guide in the open-world demo in sync with the new cutscene model.
npcGroup=next(c for c in base.collection.children if c.name.startswith("06"))
for old in list(npcGroup.objects):
    if old.data and old.data.name=='Imp' and (old.location.xy-V((2.16,-39.2))).length<.5:
        npcGroup.objects.unlink(old)
for row in json.load(open('spirit.json')):
    o=make('Лума • '+row[0],bpy.data.meshes[row[0]],npcGroup)
    o.matrix_world=mat4(row[1:17])
parts=folder('08   Ханами   •   Shape Grammar',base.collection)
portrait.collection.children.link(parts)
for n,lot in enumerate(houses):
    c=folder('Дом %02d   •   %d эт.'%(n+1,lot['levels']+1),parts)
    c['site']=[lot['x'],lot['y']];c['pattern']=lot['pattern'];c['levels']=lot['levels']
    for p in lot['parts']:
        o=make('Дом %02d • '%(n+1)+p[0],bpy.data.meshes[p[0]],c);o.matrix_world=mat4(p[1:17])
note('Ханами • grammar.js',Path('grammar.js').read_text())
note('Постановка • story.js',Path('story.js').read_text())
stage=bpy.data.scenes.new('04   •   Девять историй')
stage.world=base.world
stage.render.fps=24
stage.render.resolution_x=1920;stage.render.resolution_y=1080;stage.render.resolution_percentage=100
stage.render.engine='CYCLES';stage.cycles.samples=16;stage.cycles.max_bounces=4;stage.cycles.use_denoising=True
stage.view_settings.view_transform='Khronos PBR Neutral';stage.view_settings.exposure=.22
stage.render.image_settings.file_format='PNG';stage.render.filepath='//frames/hanami_'
stage.frame_end=sum(c['frames'][-1][0] for c in takes)
scenery=folder('Декорации и свет',stage.collection)
for c in base.collection.children:
    if c.name[:2] in ['03','04','05','08']:stage.collection.children.link(c)
    if c.name[:2]=='02':
        for ob in c.objects:
            if ob.data.name=='Bell' or (ob.data.name=='Azalea' and ob.location.x>0 and ob.location.y<-24.5):continue
            scenery.objects.link(ob)
    if c.name[:2]=='07':
        for o in c.objects:
            if o.type=='LIGHT':scenery.objects.link(o)
for o in base.collection.objects:
    if o.type=='LIGHT':scenery.objects.link(o)
camera=make('Камера • Сказания Ханами',bpy.data.cameras.new('Кинообъектив'),scenery)
camera.data.sensor_fit='VERTICAL';camera.data.sensor_height=24;camera.data.clip_start=.038;camera.data.clip_end=370
camera.rotation_mode='QUATERNION'
stage.camera=camera
# The camera and every articulated part get their own editable animation.
bpy.context.window.scene=stage
notes=['ПЕСНЬ ВЕТРА   /   9 историй Ханами','Сцена 04. Частота 24 кадра в секунду. Пробел — воспроизведение.',
       'На шкале времени отмечены начала глав и смены планов. Клавиши Page Up и Page Down переключают маркеры.',
       'Реплики приведены ниже. В игре текст, звук и частицы выводятся движком.',
       'Коллекция 08 содержит детали домов. Правила доступны в тексте «Ханами • grammar.js».',
       'Сцены 01–03 содержат прогулку, библиотеку моделей и портрет у кузницы.']
def key(ob,attr,fr):ob.keyframe_insert(data_path=attr,frame=fr)
def pose(ob,fr,p,q,scale,previous):
    if previous is not None and previous.dot(q)<0:q.negate()
    ob.location=p;ob.rotation_quaternion=q
    key(ob,'location',fr);key(ob,'rotation_quaternion',fr)
    if scale is not None:ob.scale=scale;key(ob,'scale',fr)
    return q.copy()
def hide(ob,fr):
    ob.scale=(0,0,0);key(ob,'scale',fr)
    for attr in ['hide_render','hide_viewport']:
        setattr(ob,attr,True);key(ob,attr,fr)
def show(ob,fr):
    for attr in ['hide_render','hide_viewport']:
        setattr(ob,attr,False);key(ob,attr,fr)
offset=0;prev=None
for i,take in enumerate(takes):
    desc='%02d • %s'%(i+1,take['title'])
    group=folder(desc,stage.collection)
    stage.timeline_markers.new(desc,frame=offset+1)
    notes+=['','%04d   /   %s   —   %s'%(offset+1,desc,take['place'])]
    for start,end,who,text in take['lines']:
        notes.append(f'{offset+1+round(start*24):04d}–{offset+1+round(end*24):04d}    {who}   «{text}»')
    items={};quats={};current=set();last=0
    for j,shot,eye,target,fov,nodes,right,up in take['frames']:
        fr=offset+j
        if shot!=last:
            stage.timeline_markers.new('◇ %02d.%d'%(i+1,shot+1),frame=fr)
            last=shot
        q=Matrix((right,up,(V(eye)-V(target)).normalized())).transposed().to_quaternion()
        prev=pose(camera,fr,V(eye),q,None,prev)
        camera.data.lens=12/fov;key(camera.data,'lens',fr)
        for k in current-set(nodes):hide(items[k],fr)
        for k,data in nodes.items():
            n=data[0]
            if k not in items:
                ob=make('%02d • '%(i+1)+k+' / '+n,bpy.data.meshes[n],group)
                items[k]=ob
                ob.rotation_mode='QUATERNION'
                if fr>1:hide(ob,1)
            ob=items[k]
            assert ob.data.name==n,(k,n,ob.data.name)
            if k not in current:
                if fr>1:hide(ob,fr-1)
                show(ob,fr)
            p,r,s=mat4(data[1:17]).decompose()
            quats[k]=pose(ob,fr,p,r,s,quats.get(k))
        current=set(nodes)
    offset=fr
    for k in current:hide(items[k],offset+1)
    print(desc,fr,len(items),flush=True)
# The separate sword study shares the island geometry and the character meshes.
combat=bpy.data.scenes.new('05   •   Три удара')
combo=json.load(open('sword.json'))
combat.world=stage.world
combat.render.fps=combo['fps'];combat.frame_end=len(combo['frames'])
combat.render.resolution_x=1920;combat.render.resolution_y=1080;combat.render.resolution_percentage=100
combat.render.engine='CYCLES';combat.cycles.samples=16;combat.cycles.max_bounces=4;combat.cycles.use_denoising=True
combat.view_settings.view_transform='Khronos PBR Neutral';combat.view_settings.exposure=.22
combat.render.image_settings.file_format='PNG';combat.render.filepath='//frames/kael_'
for c in stage.collection.children:
    if c==scenery or c in list(base.collection.children):combat.collection.children.link(c)
rig=folder('Каэль   •   Три удара',combat.collection)
cam=make('Камера • Три удара',camera.data.copy(),rig)
cam.data.animation_data_clear()
cam.rotation_mode='QUATERNION'
combat.camera=cam
bpy.context.window.scene=combat
for label,frame in zip(['I   •   Наискось','II   •   Снизу вверх','III   •   Сверху вниз'],combo['markers']):
    combat.timeline_markers.new(label,frame=frame)
fighters={};rotations={};previous=None
for fr,eye,target,fov,nodes,right,up in combo['frames']:
    q=Matrix((right,up,(V(eye)-V(target)).normalized())).transposed().to_quaternion()
    previous=pose(cam,fr,V(eye),q,None,previous)
    cam.data.lens=12/fov
    for part,data in nodes.items():
        if part not in fighters:
            obj=make('Комбо • '+part,bpy.data.meshes[data[0]],rig)
            obj.rotation_mode='QUATERNION'
            fighters[part]=obj
        p,r,s=mat4(data[1:17]).decompose()
        rotations[part]=pose(fighters[part],fr,p,r,s,rotations.get(part))
    assert set(fighters)==set(nodes)
note('01   •   Каэль   /   Три удара','''Сцена 05. На пробел запускается замедленная серия с мечом «Звезда рассвета».
Скорость 60% от игровой. Три маркера отмечают касание цели.
Комбо • Dawnstar0 — клинок. Обе ленты шарфа состоят из восьми секций SilkLink и кончика SilkEnd.
Световой след и искры дорисовывает игровой движок.
Для просмотра сюжетных эпизодов открой сцену 04.''')
# Linear interpolation through sampled poses, including the frame on either side of a camera cut.
for ob in [cam,*fighters.values(),camera,camera.data,*[o for group in stage.collection.children if group.name[2:5]==' • ' for o in group.objects]]:
    if not ob.animation_data or not ob.animation_data.action:continue
    action=ob.animation_data.action
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    if curve.data_path.startswith('hide'):continue
                    for kf in curve.keyframe_points:kf.interpolation='LINEAR'
                    curve.update()
note('00   •   Девять историй   /   Реплики и кадры','\n'.join(notes))
stage.frame_set(39)
combat.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active;v.camera=cam;v.overlay.show_overlays=False;v.clip_end=420
            v.shading.type='SOLID';v.shading.color_type='VERTEX';v.shading.light='STUDIO'
            v.region_3d.view_rotation=cam.rotation_quaternion;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=8
bpy.ops.wm.save_as_mainfile(filepath=str(root/'AsteraStory.blend'),compress=True)
