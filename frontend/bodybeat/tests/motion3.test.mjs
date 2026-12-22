import test from "node:test";
import assert from "node:assert/strict";
import {runFrame,fullBody,sampleJump,appleMove} from "../src/engine/petRun.js";
import {AdaptivePlayerTracker} from "../src/engine/AdaptivePlayerTracker.js";
import {refinePeople} from "../src/engine/colorAssist.js";
import {startReport,lastReport} from "../src/engine/trackingReport.js";

function pose(side=-1,scale=1,lift=.12){
  const p=Array.from({length:33},()=>({x:.5,y:.5,visibility:.95}));
  p[0].y=.16;
  for(const k of [0,1]){
    const dy=side===k?lift:0;
    p[11+k].y=.3;p[23+k].y=.55;p[25+k].y=.72-dy*7/12;
    p[27+k].y=.9-dy;p[31+k].y=.93-dy;
  }
  for(const point of p)point.y=.93-(.93-point.y)*scale;
  return p;
}

function trial(fps,scale,lift,cadence,missing){
  const run={lanes:[],seconds:0};
  for(let i=0;i<10*fps;i++){
    const p=pose(Math.floor(i*cadence/fps)%2,scale,lift);
    if(missing&&i%fps===fps-1)p[missing].visibility=.3;
    runFrame(run,[p],[0],1000*i/fps);
  }
  return run;
}
test("10 seconds with one hidden joint per second",()=>{
  const results=[null,15,27].map(k=>trial(15,1,.12,3,k).seconds.toFixed(2));
  assert.deepEqual(results,["9.33","9.33","8.67"]);
});
test("height, cadence, stride and camera rate matrix",()=>{
  for(const fps of [6,10,15,24,30,60])for(const scale of [.45,.7,1])
    for(const lift of [.035,.12])for(const rate of [2.5,3,4]){
      const run=trial(fps,scale,lift,rate);
      assert.ok(run.seconds>8.5,JSON.stringify({fps,scale,lift,rate,s:run.seconds}));
      assert.ok(Math.abs(run.lanes[0].height-.77*scale)<.001);
      assert.equal(trial(fps,scale,.012,rate).seconds,0);
    }
});
test("brief gaps preserve cadence without credit, sustained loss or overlap resets it",()=>{
  const run=trial(15,1,.12,3),before=run.seconds;
  runFrame(run,[],[0],10000);
  assert.equal(run.seconds,before);
  runFrame(run,[pose(0)],[0],10080);
  assert.ok(run.seconds>before);
  const resumed=run.seconds;
  runFrame(run,[pose(1)],[0],10200,null,true);
  runFrame(run,[pose(0)],[0],10300);
  runFrame(run,[pose(1)],[0],10600);
  runFrame(run,[],[0],11000);
  runFrame(run,[pose(0)],[0],11100);
  assert.equal(run.seconds,resumed);
});
test("unseen hands cannot throw, the other hand and knees still work",()=>{
  for(const i of [16,25,26]){
    const p=pose(),lane={};
    p[15].visibility=.1;p[15].y=.1;
    assert.equal(fullBody(p),false);
    assert.equal(appleMove(lane,p,1),false);
    p[i].y=i===16?.12:.54;
    assert.equal(appleMove(lane,p,1.2),true);
  }
});
test("jump requires both feet, shoulders, hips and head, survives wrist loss and repeats after landing",()=>{
  const jump=pose();
  jump[15].visibility=.1;
  for(const point of jump)point.y-=.07;
  for(const ids of [[0],[23,24],[11,12],[27],[28]]){
    const lane={},p=structuredClone(jump);
    sampleJump(lane,pose(),0);
    for(const i of ids)p[i].y+=.07;
    assert.ok(!sampleJump(lane,p,100));
  }
  const lane={};
  sampleJump(lane,pose(),0);
  const crouch=pose();
  for(const i of [0,11,12,23,24])crouch[i].y+=.07;
  for(let t=50;t<=500;t+=50)assert.ok(!sampleJump(lane,crouch,t));
  assert.ok(!sampleJump(lane,pose(),600));
  assert.ok(sampleJump(lane,jump,700));
  assert.ok(!sampleJump(lane,jump,1200));
  sampleJump(lane,pose(),1300);
  assert.ok(sampleJump(lane,jump,1800));
});
function person(cx,width){
  const lm=pose();
  lm[11].x=cx-width/2;lm[12].x=cx+width/2;
  return {cx,lm};
}
test("pair stays locked through reversed ordering, overlap, swapped sides and recovery",()=>{
  const t=new AdaptivePlayerTracker(),a=person(.25,.1),b=person(.75,.21);
  for(let i=0;i<8;i++)assert.equal(t.assignPoses([b,a],2,i*50)[0],a.lm);
  t.assignPoses([person(.49,.1),person(.51,.21)],2,400);
  assert.ok(t.identityAmbiguous);
  for(let ms=450;ms<950;ms+=50){
    t.assignPoses([{...a,cx:.75},{...b,cx:.25}],2,ms);
    assert.ok(t.identityAmbiguous);
  }
  for(let ms=950;ms<=1200;ms+=50){
    t.assignPoses([a,b],2,ms);
    assert.equal(t.identityAmbiguous,ms<1200);
  }
});
function cuffs(states,frame,swap=false,same=false){
  const pixels=new Uint8ClampedArray(320*180*4);
  const poses=[.25,.75].map((cx,lane)=>{
    const {lm}=person(cx,.2);
    for(const k of [0,1]){
      const x=cx*320+(k?14:-14),y=50+3*frame;
      const color=(same||k===lane)?[255,0,0]:[0,255,255];
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)pixels.set(color,4*((y+j)*320+x+i));
      lm[15+(swap&&!lane?1-k:k)]={x:x/320,y:y/180,visibility:.95};
    }
    return lm;
  });
  if(frame%2)poses.reverse();
  const result=refinePeople(states,poses,pixels,320,180,frame*50);
  return frame%2?result.reverse():result;
}
test("two players with opposite wristbands, reciprocal swap, identical colors and overlap",()=>{
  for(const same of [true,false]){
    const states=[];
    for(let i=0;i<7;i++)cuffs(states,i,false,same);
    const [a,b]=cuffs(states,7,true,same);
    assert.equal(a[15].x<a[16].x,!same);
    assert.ok(b[15].x<b[16].x);
    assert.equal(states[0].corrected,!same);
    refinePeople(states,[pose(),pose()],[],320,180,400);
    assert.equal(states.length,0);
    assert.equal(cuffs(states,9,true,same)[0][15].x>.25,true);
  }
});
test("report counts blocked transitions once and includes cuff corrections",()=>{
  const report=startReport(1),run={lanes:[],seconds:0},p=pose();
  p[27].visibility=.1;
  for(let i=0;i<10;i++)runFrame(run,[p],[0],50*i,report);
  report.sample(0,[],[null],false,0,{mode:"Worker",cost:1,cuffFixes:2});
  report.finish();
  assert.match(lastReport(),/feet hidden ×1/);
  assert.match(lastReport(),/2 wrist label corrections/);
});
test("a runner can switch to shorter strides without leaving the camera",()=>{
  const run=trial(15,1,.12,3);
  const before=run.seconds;
  for(let i=0;i<75;i++)runFrame(run,[pose(Math.floor(i/5)%2,1,.035)],[0],10000+i*1000/15);
  assert.ok(run.seconds-before>3.5);
});
test("walking out of frame, stationary feet and jitter cannot build cadence",()=>{
  for(const kind of ["crop","jitter","arms","ankles"]){
    const run={lanes:[],seconds:0};
    for(let i=0;i<450;i++){
      const p=pose(Math.floor(i/5)%2,1,kind==="jitter"?.013:kind==="arms"?0:.1);
      if(kind==="crop")p[14].x=-.01;
      if(kind==="ankles")p[25].y=p[26].y=.72;
      p[15].y=i%10<5?.13:.65;
      runFrame(run,[p],[0],i*1000/15);
    }
    assert.equal(run.seconds,0);
  }
});
test("low jogging with out-of-phase knees and feet, missing toes, alternate heel signal",()=>{
  for(const offset of [-1,1])for(const heel of [false,true]){
    const run={lanes:[],seconds:0};
    for(let i=0;i<150;i++){
      const p=pose();
      const side=Math.floor(i/5)%2;
      if(i%5===2)p[27+side].y-=.026;
      if(i%5===2+offset)p[25+side].y-=.018;
      for(const k of [0,1]){
        p[31+k].visibility=.1;
        p[29+k].y=p[27+k].y;
        if(heel)p[27+k].visibility=.1;
      }
      runFrame(run,[p],[0],1000*i/15);
    }
    assert.ok(run.seconds>8.9);
    const p=pose();p[31].y=1.02;
    assert.equal(fullBody(p),false);
  }
});
