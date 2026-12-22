import test from "node:test";
import assert from "node:assert/strict";
import {pose} from "./testPose.js";
import {roomLight} from "../src/engine/motionQuality.js";
import {newCheck,checkFrame} from "../src/engine/practiceRound.js";
import {runFrame} from "../src/engine/petRun.js";
import {cameraFeed} from "../src/engine/motionFeed.js";
import {judge} from "../src/engine/movement.js";
import {trackFrame} from "../src/engine/tracking.js";
import {startReport,lastReport} from "../src/engine/trackingReport.js";

function standing(){
  const p=pose();
  for(let i=0;i<2;i++)for(const [j,y] of [[13,.52],[15,.63],[23,.62],[25,.76],[27,.9],[31,.93]])
    p[j+i]={x:p[11+i].x,y,visibility:.96};
  return p;
}
test("practice uses four distinct reaches then counts ten seconds without profile scoring",()=>{
  const s=newCheck();
  let ms=0;
  const sample=p=>checkFrame(s,{ms:ms+=50,w:1280,h:720,people:[{lm:p}]});
  for(let i=0;i<22;i++)sample(standing());
  assert.equal(s.phase,"reach");
  for(let i=0;i<4;i++){
    const neutral=standing();neutral[15].x=neutral[16].x=.5;sample(neutral);
    const p=standing();
    Object.assign(p[15+i%2],{x:1-s.target.x,y:s.target.y});
    assert.ok(sample(p));assert.equal(s.hits,i+1);
  }
  for(let i=0;i<200;i++){
    const p=standing(),k=Math.floor(i/6)%2;
    p[25+k].y-=.05;p[27+k].y-=.08;
    sample(p);
  }
  assert.equal(s.phase,"done");assert.ok(s.steps>=32);assert.ok(s.run.seconds>9);
});
test("hip cycle corroborates shallow alternating legs only",()=>{
  for(const mode of ["jog","bounce","knees","shake","shallow"]){
    const run={lanes:[],seconds:0};
    for(let i=0;i<200;i++){
      const p=standing(),side=Math.floor(i/6)%2,up=i%6>=2?.018:0;
      if(mode==="shake")for(const pt of p)pt.y-=up;
      else if(mode!=="shallow"){p[23].y-=up;p[24].y-=up;}
      if(["jog","knees","shallow"].includes(mode))p[25+side].y-=.025;
      if(["jog","shallow"].includes(mode))p[27+side].y-=.013;
      runFrame(run,[p],[0],50*i);
    }
    if(mode==="jog")assert.ok(run.seconds>8.8);else assert.equal(run.seconds,0,mode);
  }
});
test("backlight needs sustained contrast on a visible torso",()=>{
  const s={},data=new Uint8ClampedArray(100*100*4).fill(200),p=standing();
  for(let y=0;y<100;y++)data.fill(35,4*(100*y+30),4*(100*y+70));
  const sample=ms=>roomLight(s,data,100,100,p,ms).backlit;
  assert.ok(!sample(0)&&!sample(500)&&sample(1000));
  assert.ok(!sample(2000));
  data.fill(130);assert.ok(!sample(2500)&&!sample(3000));
});
test("an old worker packet cannot release a newer capture or count twice",()=>{
  const old=globalThis.VideoFrame;
  globalThis.VideoFrame=class{};
  const video={srcObject:{},readyState:4,videoWidth:640,currentTime:0};
  const q=[],worker={postMessage(p){q.push(p);},terminate(){}};
  const f=cameraFeed(video,worker,()=>assert.fail("unexpected fallback"));
  try{
    f.read();worker.onmessage({data:q[0]});
    video.currentTime++;assert.equal(f.read().seq,1);
    worker.onmessage({data:q[0]});
    video.currentTime++;assert.equal(f.read(),null);assert.equal(q.length,2);
    worker.onmessage({data:q[1]});assert.equal(f.read().seq,2);
  }finally{f.close();if(old)globalThis.VideoFrame=old;else delete globalThis.VideoFrame;}
});
test("contact tolerates edge jitter, ignores duplicated and stale observations",()=>{
  const t={x:.5,y:.5,radius:30,hitTime:1,window:.4};
  const reach=(x,ms)=>judge(t,{x,y:250,visible:true,ms},1,1000,500,160);
  assert.ok(!reach(400,0));assert.ok(reach(450,50));assert.ok(!reach(450,50));
  assert.ok(!reach(440,100));assert.ok(!reach(450,150));
  assert.ok(!reach(420,200));assert.ok(!reach(580,350));
});
test("low presence, occlusion and reversed timestamps do not generate hand velocity",()=>{
  const p={smoothedLandmarks:{}},q=standing();
  const sample=ms=>trackFrame(p,q,[{id:"hand",index:15}],1280,720,ms,true);
  sample(50);q[15].presence=.1;sample(100);
  assert.ok(!p.smoothedLandmarks.hand.visible);
  q[15].presence=.96;sample(75);assert.ok(!p.smoothedLandmarks.hand.visible);
  sample(150);assert.equal(p.smoothedLandmarks.hand.vx,undefined);
});
test("worker, decision and drawing metrics have separate clocks",()=>{
  const report=startReport(1);
  report.sample(10,[],[null],false,0,{cost:8,arrival:21,pixelsMs:2});
  report.decision(10,23);report.rendered(26);report.finish();
  assert.match(lastReport(),/Worker delivery median 11 ms/);
  assert.match(lastReport(),/Decision median 13 ms/);
  assert.match(lastReport(),/Canvas submission median 16 ms/);
});
