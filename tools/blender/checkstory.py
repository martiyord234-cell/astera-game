import os,bpy
print('version',bpy.app.version_string,'scenes',[(s.name,len(s.objects)) for s in bpy.data.scenes])
s=bpy.data.scenes[0]
assert len(bpy.data.scenes)==5 and len(s.objects)>10000 and s.frame_end==144
assert all(x in bpy.data.meshes for x in ['Dawnglass','Maple','Dawnstar','Tide','Forge','Cart','Azalea','Paving'])
assert len([i for i in bpy.data.images if i.packed_file])==30
assert all(l.use_shadow for l in bpy.data.lights)
for name in ['Dawnglass','Raiken','Jacket','Ханами','Море','Paving','Bridge','Azalea']:
 m=bpy.data.meshes[name]
 assert m.uv_layers.get('SurfaceUV'),name
 assert any(a.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].is_linked and a.node_tree.nodes.get('Principled BSDF').inputs['Normal'].is_linked for a in m.materials)
for g in [g for g in bpy.data.node_groups if g.name.startswith('PBR')]:
 assert g.users>1,(g.name,g.users)
 assert len([n for n in g.nodes if n.type=='TEX_IMAGE' and n.image.packed_file and n.image.colorspace_settings.name=='Non-Color'])==3
 assert all(any(e.type==t for e in g.nodes) for t in ['AMBIENT_OCCLUSION','TEX_NOISE','NORMAL_MAP'])
print('Packed textures, active PBR shaders, UV layers and real shadows verified')
import json
sc=bpy.data.scenes[3]
assert sc.frame_end==2257 and sc.render.fps==24 and len(sc.timeline_markers)==29 and sc.camera
assert len(bpy.data.collections['08   Ханами   •   Shape Grammar'].children)==13
combo=json.load(open('sword.json'))
fight=bpy.data.scenes[4]
assert bpy.context.window.scene==fight
assert fight.render.fps==48 and fight.frame_end==192 and len(fight.timeline_markers)==3
assert sorted(m.frame for m in fight.timeline_markers)==combo['markers']
assert sum(o.name.startswith('Комбо • Silk') for o in fight.objects)==18
for n in [1,*combo['markers'],192]:
    fight.frame_set(n)
    fr,eye,target,fov,nodes,right,up=combo['frames'][n-1]
    assert sum(abs(fight.camera.location[t]-eye[t]) for t in range(3))<.001
    for part,data in nodes.items():
        ob=fight.objects['Комбо • '+part]
        assert ob.data.name==data[0]
        assert max(abs(ob.matrix_world[i][k]-data[1+4*k+i]) for i in range(4) for k in range(4))<.0001,part
print('Sword timing, camera, stance, 18 scarf pieces and all three hits verified')
fight.frame_set(combo['markers'][1]+2)
fight.render.resolution_percentage=32;fight.cycles.samples=2
fight.render.filepath=os.path.abspath('sword-check.png')
bpy.ops.render.render(write_still=True,scene=fight.name)
bpy.context.window.scene=sc
offset=0
for i,ch in enumerate(json.load(open('timeline.json'))):
    for frame in [ch['frames'][0],ch['frames'][len(ch['frames'])//2],ch['frames'][-1]]:
        j,shot,eye,target,fov,nodes,right,up=frame
        sc.frame_set(j+offset)
        assert sum(abs(sc.camera.location[t]-eye[t]) for t in range(3))<.001
        assert abs(sc.camera.data.lens-12/fov)<.001
        active=[o for o in sc.objects if o.name[2:5]==' • ' and o.name[:2].isdigit() and not o.hide_render]
        assert len(active)==len(nodes),(i,j,len(active),len(nodes),[o.name for o in active][:6])
        for o in active:
            assert o.name.startswith('%02d • '%(i+1)) and not o.hide_viewport,(o.name,j)
            d=nodes[o.name.split(' • ')[1].split(' / ')[0]]
            assert sum(abs(o.location[t]-d[13+t]) for t in range(3))<.002
    print('OK',i,ch['title'])
    offset+=ch['frames'][-1][0]
print('27 verified sample poses, 9 scenes and 29 shots.')
sc.frame_set(39)
sc.render.resolution_percentage=32;sc.cycles.samples=2
sc.render.filepath=os.path.abspath('blender-check.png')
bpy.ops.render.render(write_still=True,scene=sc.name)
