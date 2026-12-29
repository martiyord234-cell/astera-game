const fs=require('fs'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {parseHTML}=require('linkedom'),fileContent=fs.readFileSync('Astera.html','utf8');
let {document}=parseHTML(fileContent);
const dummy=new Proxy({
createBuffer:()=>({}),createVertexArray:()=>({}),createProgram:()=>({}),shaderSource:()=>{},getShaderParameter:()=>1,getProgramParameter:()=>1,getUniformLocation:()=>0,UNSIGNED_SHORT:1,UNSIGNED_INT:2
},{get:(o,k)=>k in o?o[k]:(()=>{})});
const events={};const addEventListener=(k,cb)=>(events[k]??=[]).push(cb);
let dims=[+process.argv[2]||840,+process.argv[3]||396],innerWidth=dims[0],innerHeight=dims[1],devicePixelRatio=1,requestAnimationFrame=()=>{},matchMedia=()=>({matches:true}),lastStorage={};
const window={devicePixelRatio},localStorage={getItem(k){return lastStorage[k]||null},setItem(k,v){lastStorage[k]=v},removeItem(k){delete lastStorage[k]}};
const create=document.createElement.bind(document);document.createElement=(n,...args)=>n==='canvas'?createCanvas(4,4):create(n,...args);
const proto=document.defaultView.HTMLCanvasElement.prototype;
proto.getContext=function(t){if(t==='webgl2')return dummy;if(!this.cv)this.cv=createCanvas(this.width||500,this.height||500);return this.cv.getContext('2d')};
proto.getBoundingClientRect=()=>({x:0,y:0,width:400,height:400});
proto.setPointerCapture=()=>{};
proto.toDataURL=()=>('data:image/png;base64,ABCD');
let music=document.getElementById('score');
music.play=()=>{music.paused=false;return Promise.resolve()};music.pause=()=>{music.paused=true};music.paused=true;
let push=el=>{assert(el,'button missing');assert(!el.hasAttribute('disabled'));return el.onclick({currentTarget:el,target:el})};
let tap=id=>push(document.getElementById(id));
