const fs=require('fs'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const dummy=new Proxy({
createBuffer:()=>({}),createVertexArray:()=>({}),createProgram:()=>({}),shaderSource:()=>{},getShaderParameter:()=>1,getProgramParameter:()=>1,getUniformLocation:()=>0,UNSIGNED_SHORT:1,UNSIGNED_INT:2
},{get:(o,k)=>k in o?o[k]:(()=>{})});
const events={};const addEventListener=(k,cb)=>(events[k]??=[]).push(cb);
let dims=[+process.argv[2]||972,+process.argv[3]||472],innerWidth=dims[0],innerHeight=dims[1],devicePixelRatio=1,requestAnimationFrame=()=>{},matchMedia=()=>({matches:true}),lastStorage=null;
const window={devicePixelRatio},localStorage={getItem(){return lastStorage},setItem(k,v){lastStorage=v},removeItem(){lastStorage=null}};
let ids={},game=fs.readFileSync('Astera.html','utf8');
const element=()=>({style:{},hidden:false,innerHTML:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},getContext(){return dummy},getBoundingClientRect(){return {x:0,y:0,width:100,height:100}},querySelectorAll:()=>[],appendChild(){},replaceChildren(){},play(){return Promise.resolve()},pause(){},dataset:{},setAttribute(){},insertAdjacentHTML(pos,html){this.innerHTML+=html},querySelector(){return this},setPointerCapture(){},get firstElementChild(){return this}});
for(let [,id] of game.matchAll(/\sid="([A-Za-z0-9]+)"/g))ids[id]=element()
Object.assign(ids,{mapcanvas:createCanvas(760,760),radar:createCanvas(300,300),overlay:createCanvas(...dims),speak:element(),vol:element(),quests:element(),bag:element(),fs:element(),settings:element(),sensitivity:element(),sensitivityLevel:element(),resetLook:element(),mix0:element(),mix1:element(),out0:element(),out1:element()})
const document={hidden:false,getElementById(s){if(!ids[s])throw Error('Missing id '+s);return ids[s]},createElement:()=>createCanvas(4,4),addEventListener};
