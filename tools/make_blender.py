"""Build the models, animated island, grammar and nine cinematics. Run with --help for options."""
import argparse,subprocess,shutil,tempfile,os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('--blender',default=os.getenv('BLENDER','blender'),help='Path to Blender 5.3.1')
args.add_argument('--check',action='store_true',help='Reopen the result and render a sample frame')
args.add_argument('--jobs',type=int,default=5,help='Blender CPU threads')
args=args.parse_args()
blender=shutil.which(args.blender)
if not blender:raise SystemExit('Pass the Blender executable path with --blender')
blender=str(Path(blender).resolve())
def run(folder,*cmd):subprocess.run(list(map(str,cmd)),cwd=folder,check=True)
def bake(folder,infile,script):
    run(folder,blender,'-b',*([infile] if infile else ['--factory-startup']),'-t',args.jobs,'--python-exit-code','1','-P',script+'.py')
def game(folder,name):
    s='\n'.join((root/(n+'.js')).read_text(encoding='utf-8') for n in ('tools/sim','engine','world','grammar','actors','play','story','tools/blender/'+name))
    (folder/'bake.cjs').write_text(s,encoding='utf-8')
    run(folder,'node','bake.cjs',1280,720)
dst=root/'dist'
dst.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=root) as temp:
    d=Path(temp)/'daylight'
    c=Path(temp)/'cinema'
    d.mkdir();c.mkdir()
    for file in (root/'tools'/'blender').glob('*.py'):
        shutil.copy(file,d if file.stem in ('models','shaders','island','surfaces') else c)
    for name in ['grammar.js','story.js']:shutil.copy(root/name,c)
    run(d,'node',root/'tools'/'blender'/'material.js')
    bake(d,None,'models')
    # The base library predates the new protagonist, lanterns and winged guide.
    # Export positions from the complete game and leave the base mesh table intact.
    old=d/'original.json'
    (d/'assets.json').rename(old)
    shutil.copy(root/'assets.json',d)
    game(d,'bake')
    old.replace(d/'assets.json')
    bake(d,'Astera.blend','island')
    bake(c,d/'wind.blend','newpieces')
    (c/'assets.json').rename(c/'pieces.json')
    bake(c,'pieces.blend','grammarprops')
    game(c,'attachment')
    game(c,'baking')
    bake(c,'library.blend','stagebl')
    if args.check:
        bake(c,'AsteraStory.blend','checkstory')
        shutil.copy(c/'blender-check.png',dst)
        shutil.copy(c/'sword-check.png',dst)
    shutil.copy(c/'AsteraStory.blend',dst/'Astera.blend')
    for f in ['assets.json','timeline.json','facades.json','sword.json']:shutil.copy(c/f,dst)
    shutil.copy(d/'maps.bin',dst)
print('Generated',dst/'Astera.blend')
