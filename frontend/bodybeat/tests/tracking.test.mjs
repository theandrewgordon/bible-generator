import {test} from "node:test";
import assert from "node:assert/strict";
import {trackFrame,neutralBody,confirmGesture} from "../src/engine/tracking.js";
import {measure} from "../src/engine/movement.js";
import {cleared} from "../src/engine/sky.js";
import {ALL_LIMBS,EXTRA_LANDMARKS} from "../src/constants/gameConfig.js";
import {pose} from "./testPose.js";

const w=1280,h=720,items=[...EXTRA_LANDMARKS,...ALL_LIMBS];
const frame=(p,lm,ms)=>trackFrame(p,lm,items,w,h,ms);
test("a bad last calibration frame doesn't offset the rider",()=>{
  const samples=[.5,.49,.51,.5,.64].map(x=>measure(pose(x),w,h));
  const b=neutralBody(samples);
  assert.equal(b.noseX,.5);
  assert.equal(b.x,.5);
});
test("a hidden wrist uses a visible palm, never a stale hand",()=>{
  const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{}};
  lm[15].visibility=.1;
  lm[17]={x:.58,y:.16,visibility:.93};
  lm[19]={x:.61,y:.15,visibility:.89};
  frame(p,lm,0);
  assert.ok(cleared("leap",p,w,h));
  assert.ok(measure(lm,w,h));
  lm[19].x=.12;
  frame(p,lm,33);
  assert.ok(!cleared("leap",p,w,h));
  frame(p,null,68);
  assert.ok(!cleared("bank_left",p,w,h));
});
test("fast hands register at different distances, camera speeds and heights",()=>{
  for(const size of [.046,.08,.15])for(const ms of [17,33,67,100]){
    const lm=pose(.5,size);
    const p={body:measure(lm,w,h),smoothedLandmarks:{}};
    for(const k of [11,12])lm[k].y=.58;
    for(const k of [15,16])lm[k].y=.73;
    frame(p,lm,0);
    assert.ok(!cleared("leap",p,w,h));
    for(const k of [15,16])lm[k].y=.58-1.75*size;
    const goal={};
    let hit=false;
    for(let t=ms;t<=205;t+=ms){
      frame(p,lm,t);
      if(confirmGesture(goal,cleared("leap",p,w,h),t))hit=true;
    }
    assert.ok(hit);
  }
});
test("a frozen frame cannot score, short gaps can recover",()=>{
  const g={};
  assert.equal(confirmGesture(g,true,10),false);
  assert.equal(confirmGesture(g,true,10),false);
  assert.equal(confirmGesture(g,true,240),false);
  assert.equal(confirmGesture(g,false,275),false);
  assert.equal(confirmGesture(g,true,314),true);
});
test("shoulders can steer when the rider turns away briefly",()=>{
  const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{}};
  lm[0].visibility=0;
  lm[11].x+=.06;lm[12].x+=.06;
  frame(p,lm,0);
  assert.ok(cleared("bank_left",p,w,h));
  assert.ok(!cleared("bank_right",p,w,h));
});

import {followRider} from "../src/engine/tracking.js";
test("a hop needs feet and shoulders, raising hands still works with feet cropped",()=>{
  for(const mode of ["hop","knees","shoulders","cropped","raise"]){
    const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{}};
    lm[15].y=lm[16].y=.65;
    frame(p,lm,0);
    followRider(p,w,h,0);
    if(mode!=="knees")for(const i of [0,11,12])lm[i].y-=.12;
    if(mode!=="shoulders")for(const i of [27,28])lm[i].y-=.12;
    if(["cropped","raise"].includes(mode))lm[27].visibility=lm[28].visibility=0;
    if(mode==="raise")lm[15].y=lm[16].y=.13;
    frame(p,lm,60);
    followRider(p,w,h,60);
    assert.equal(Boolean(cleared("leap",p,w,h)),["hop","raise"].includes(mode),mode);
  }
});
test("holding both hands up cannot collect consecutive jumps",()=>{
  const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{},jumpHeld:true};
  for(const [ms,y,ok] of [[0,.17,false],[100,.68,false],[200,.18,true]]){
    lm[15].y=lm[16].y=y;
    frame(p,lm,ms);
    followRider(p,w,h,ms);
    assert.equal(Boolean(cleared("leap",p,w,h)),ok);
  }
});

test("a child stepping back after calibration can hop at different camera rates",()=>{
  for(const fps of [10,15,24,30,60,120]){
    const lm=pose();
    lm[27].visibility=lm[28].visibility=0;
    const p={body:measure(lm,w,h),smoothedLandmarks:{}},goal={};
    lm[15].y=lm[16].y=.65;
    const sample=(t,up)=>{
      for(const k of [11,12])lm[k].y=.46-up;
      for(const k of [27,28])lm[k].y=.9-up;
      frame(p,lm,t);
      followRider(p,w,h,t);
      return confirmGesture(goal,cleared("leap",p,w,h),t);
    };
    sample(0,0);
    lm[27].visibility=lm[28].visibility=.95;
    let hit=false;
    for(let i=0;i<=fps*.8;i++){
      const t=i*1000/fps;
      const u=Math.max(0,Math.min(1,(t-300)/340));
      if(sample(t+200,.075*4*u*(1-u)))hit=true;
    }
    assert.ok(hit,"hop at "+fps+" fps");
    sample(1400,.12);
    assert.equal(p.hopping,false);
  }
});

import {sideMove} from "../src/engine/sky.js";
import {startReport,lastReport} from "../src/engine/trackingReport.js";

test("a fresh lean beats the old lane and a reversal needs its own confirmation",()=>{
  const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{},race:{lane:-1}};
  const g={open:true,name:"bank_left"};
  for(const [ms,x,expected,hit] of [[0,.58,"bank_left",false],[70,.42,"bank_right",false],[140,.42,"bank_right",true]]){
    lm[0].x=x;
    frame(p,lm,ms);
    const turn=sideMove(g,p,w,h);
    assert.equal(turn,expected);
    assert.equal(confirmGesture(g,!!turn,ms,turn),hit);
  }
  lm[15].x=.75;lm[16].x=.25;
  frame(p,lm,220);
  assert.equal(sideMove({open:true,name:"steer_left"},p,w,h),null);
});
test("a single lowered hand releases a jump but missing wrists alone cannot",()=>{
  const lm=pose(),p={body:measure(lm,w,h),smoothedLandmarks:{},jumpHeld:true};
  for(const [ms,left,right,y,ok] of [[0,0,0,.7,false],[80,1,1,.18,false],[160,1,0,.7,false],[240,1,1,.18,true]]){
    lm[15].visibility=left;lm[16].visibility=right;
    lm[15].y=lm[16].y=y;
    frame(p,lm,ms);followRider(p,w,h,ms);
    assert.equal(!!cleared("leap",p,w,h),ok);
  }
});
test("two real frames at 5 fps count, a missing sample between them does not",()=>{
  for(const gap of [false,true]){
    const g={};
    assert.equal(confirmGesture(g,true,0),false);
    if(gap)confirmGesture(g,false,100);
    assert.equal(confirmGesture(g,true,200),!gap);
  }
});
test("round summary distinguishes camera stalls and lost players without counting pause time",()=>{
  const report=startReport(1),p={smoothedLandmarks:{}};
  report.sample(0,[p],[true],false,2);
  report.sample(100,[p],[null],false,0);
  report.pause("camera");
  report.sample(5100,[p],[true],false,1);
  report.pause("tracking");
  report.finish();
  assert.match(lastReport(),/10 tracking fps · 0 gaps.*1 camera pauses · 1 player pauses.*Extra person detected 33%.*P1 missing 33%, hands partly or fully hidden 67%/);
});
