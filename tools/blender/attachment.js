const assetTable=JSON.parse(fs.readFileSync('assets.json'));
decode(assetTable);world();time=3;mode='play';quality=2;
let spirit={};sceneCapture=spirit;
wingSpirit([npc.x,npc.y,surface(npc.x,npc.y)+1.336+.132*sin(time*2.52)],PI+.405*sin(time),time,.871);
fs.writeFileSync('spirit.json',JSON.stringify(Object.values(spirit)));
