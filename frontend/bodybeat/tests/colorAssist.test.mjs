import test from "node:test";
import assert from "node:assert/strict";
import {refineJoints,colorAssist} from "../src/engine/colorAssist.js";
import {pose} from "./testPose.js";
const w=320,h=180;
function sample(frame,kind="bands",center=.5){
  const lm=pose(center,.09),pixels=new Uint8ClampedArray(w*h*4);
  const expected=[];
  for(const [k,i] of [15,16,27,28].entries()){
    const x=Math.round(lm[i].x*w),y=(k<2?70:144)+Math.round(15*Math.sin(frame*.17+k));
    expected[i]=y;
    lm[i].y=(y+(frame%2?2:-2))/h;
    const color=[[250,30,100],[30,162,224],[34,220,60],[255,219,25]][kind==="same"?0:k];
    const size=kind==="clothes"?16:3;
    if(kind==="bare")continue;
    const by=kind==="wall"?(k<2?70:144):y-2;
    for(let j=by-size;j<=by+size;j++)for(let u=x-size;u<=x+size;u++){
      if(j===by&&u===x)continue;
      pixels.set(color,(j*w+u)*4);
    }
  }
  return {lm,pixels,expected};
}
test("moving wrist and ankle patches reduce jitter without losing the motion",()=>{
  for(const fps of [10,15,30]){
    const state={};
    let total=0,raw=0;
    for(let i=0;i<100;i++){
      const {lm,pixels,expected}=sample(i);
      const refined=refineJoints(state,lm,pixels,w,h,i*1000/fps);
      for(const k of [15,16,27,28]){
        total+=Math.abs(refined[k].y*h-expected[k]);
        raw+=Math.abs(lm[k].y*h-expected[k]);
        assert.equal(refined[k].visibility,lm[k].visibility);
      }
    }
    assert.ok(total<raw*.65,JSON.stringify({fps,total,raw}));
  }
});
test("bare skin, a bright sleeve, a single hue or stationary color cannot arm corrections",()=>{
  for(const kind of ["bare","clothes","same","wall"]){
    const state={};
    for(let i=0;i<60;i++){
      const {lm,pixels}=sample(i,kind);
      assert.equal(refineJoints(state,lm,pixels,w,h,i*50),lm,kind);
    }
  }
});
test("occlusion, loss of pose and camera gaps leave no invented joints",()=>{
  const state={};
  for(let i=0;i<25;i++){
    const {lm,pixels}=sample(i);
    if(i===18)lm[15].visibility=.1;
    const result=refineJoints(state,lm,pixels,w,h,i*40);
    if(i===18)assert.equal(result[15],lm[15]);
  }
  const {lm,pixels}=sample(25);
  assert.equal(refineJoints(state,lm,pixels,w,h,1500),lm);
  assert.equal(refineJoints(state,null,pixels,w,h,1540),null);
});
test("unavailable pixel access leaves ordinary pose tracking intact",()=>{
  const p=[pose(),null],read=colorAssist();
  assert.equal(read({srcObject:{}},p,500),p);
});
test("one read per frame, isolated players and automatic reset on camera restart",()=>{
  const reader=colorAssist(),video={videoWidth:1280,videoHeight:720,srcObject:{}};
  const previous=globalThis.document;
  let pixels,reads=0;
  globalThis.document={createElement:()=>({getContext(){return {canvas:this,drawImage(){},getImageData(){reads++;return {data:pixels}}}}})};
  try{
    let engaged=false;
    for(let i=0;i<22;i++){
      const a=sample(i,"bands",.25),b=sample(i,"bare",.75);
      pixels=a.pixels;
      const pair=[a.lm,b.lm];
      if(i===21)video.srcObject={};
      const result=reader(video,pair,100+i*40);
      assert.equal(result[1],b.lm);
      if(i===21)assert.equal(result[0],a.lm);
      else if(result[0]!==a.lm)engaged=true;
    }
    assert.ok(engaged);
    assert.equal(reads,22);
  }finally{globalThis.document=previous;}
});
