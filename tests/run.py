"""Offline DOM, game logic and camera tests. No browser, device or network calls."""
import subprocess,sys,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(n):return (root/n).read_text(encoding="utf-8")
def run(*a):subprocess.run(a,cwd=root,check=True)
run(sys.executable,'build.py')
run(sys.executable,'tests/validate.py')
src=read('Astera.html').split('<script>')[-1].split('</script>')[0]
def check(folder,script,w,h):
    f=folder/'test.cjs'
    f.write_text(script,encoding='utf-8')
    subprocess.run(['node',f,str(w),str(h)],cwd=folder,check=True)
with tempfile.TemporaryDirectory(dir=root) as tmp:
    folder=Path(tmp)
    (folder/'Astera.html').write_bytes((root/'Astera.html').read_bytes())
    (folder/'assets.json').write_bytes((root/'assets.json').read_bytes())
    for name,w,h in [('unit_check',1280,720),('touch_check',840,396),('cat-test',393,848),('dom-test',845,392),('saves-test',393,848),('intro-test',844,390),('scene-test',393,848),('scene-test',844,390),('combat-test',844,390)]:
        print('Testing',name,w,h,flush=True)
        setup='unit_prep' if name.endswith('_check') else 'dom-pre'
        check(folder,'\n'.join([read('tests/'+setup+'.js'),src,read('tests/'+name+'.js')]),w,h)
    check(folder,'\n'.join(read(x+'.js') for x in ('tools/sim','engine','world','grammar','actors','play','story','tests/trajectory')),844,390)
print('All checks passed')
