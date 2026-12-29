decode(JSON.parse(fs.readFileSync('assets.json')));world();time=3;mode='play';quality=2;
let poses=0;
for(let ratio of [0.435,0.462,0.6,0.737,1,1.17,1.33,1.77,2.1]) {
 aspect=ratio;
 let lowest=[100,0,0];
 for(const [id,c] of chapters.entries()){
   for(let j=0;j<c.dur*12;j++){
     let t=j/12; storyFrame(id,t,{},true);poses++;
     let height=eye[2]-surface(...eye);
     if(height<=.24)throw Error('ground collision '+ratio+' / '+id+' / '+t);
     if(height<lowest[0])lowest=[height.toFixed(3),id,t.toFixed(3)];
     if(!vp.every(Number.isFinite))throw Error('camera matrix');
     for(const g of Object.values(geometry))if(g.n){if(!g.mem.subarray(0,g.n*20).every(Number.isFinite))throw Error(g.name);g.n=0}
   }
 }
 console.log('aspect',aspect,'minimum camera height, chapter, time',...lowest)
}
console.log('Verified',poses,'poses');
