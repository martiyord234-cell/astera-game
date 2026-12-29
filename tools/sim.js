const fs=require('fs');
let frameinfo={},shaders=[],geoms={};
const doc={style:{},hidden:false,classList:{toggle(){},add(){},remove(){}},addEventListener(){},getContext(){return dummy},getBoundingClientRect(){return {width:1240,height:708}},querySelectorAll:()=>[],appendChild(){},replaceChildren(){},play(){return Promise.resolve()},pause(){}};
const dummy=new Proxy({
createBuffer:()=>({}),createVertexArray:()=>({}),createProgram:()=>({}),shaderSource:(_,s)=>shaders.push(s),
getShaderParameter:()=>1,getProgramParameter:()=>1,getUniformLocation:()=>0,FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>1,UNSIGNED_SHORT:1,UNSIGNED_INT:2
},{get:(o,k)=>k in o?o[k]:(()=>{})});
const innerWidth=+(process.argv[2]||1280),innerHeight=+(process.argv[3]||720),matchMedia=()=>({matches:false}),document={getElementById:()=>doc,querySelectorAll:()=>[],createElement:()=>doc,body:doc,addEventListener(){}},window=doc,addEventListener=()=>{},localStorage={getItem(){},setItem(){}}
