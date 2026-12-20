import {test} from "node:test";
import assert from "node:assert/strict";
import {pose} from "./testPose.js";
import {readMenu,holdMenu,menuPose} from "../src/engine/motionMenu.js";
import {replaySignal,updateVote} from "../src/engine/playSignals.js";

test("mirrored menu uses screen direction even if wrists switch labels",()=>{
  const lm=pose();
  lm[16].y=.68;
  assert.equal(menuPose(lm),"left");
  [lm[15],lm[16]]=[lm[16],lm[15]];
  assert.equal(menuPose(lm),"left");
  lm[16].y=.68;lm[15].y=.16;
  assert.equal(menuPose(lm),"right");
  lm[15].x=.73;lm[16].x=.27;lm[15].y=lm[16].y=.45;
  assert.equal(menuPose(lm),"back");
});
test("a held pose never advances two steps, even after a camera drop",()=>{
  for(const fps of [8,15,30,60]){
    const state={};
    let choices=0;
    for(let i=0;i<fps*6;i++){
      const t=i*1000/fps;
      if(t>1000&&t<1650)continue;
      const move=t>=3200&&t<3800?"down":"pick";
      if(holdMenu(state,{move},t).pct===100)choices++;
      if(t<3200)assert.ok(choices<=1);
    }
    assert.equal(choices,2);
  }
});
test("missing samples, switching players and lowering a hand cancel half-finished picks",()=>{
  const state={};
  for(const ms of [0,100,200,300,400])holdMenu(state,{move:"pick",owner:.3},ms);
  assert.equal(holdMenu(state,{move:"pick",owner:.7},500).pct,0);
  assert.equal(holdMenu(state,{move:"pick",owner:.7},880).pct,0);
  assert.equal(holdMenu(state,{move:"missing"},1000).pct,0);
  assert.equal(holdMenu(state,{move:"down"},1150).pct,0);
});
test("two players join independently and only the active child moves the menu",()=>{
  const pair=[.24,.76].map(cx=>({lm:pose(cx,.08),cx}));
  const f={people:pair,w:1280,h:720};
  const {move,bodies}=readMenu(f,[],0);
  assert.equal(move,"pair");
  pair[1].lm[16].y=.68;
  assert.equal(readMenu(f,bodies,0).move,"pick");
  assert.equal(readMenu(f,bodies,1).move,"left");
  f.people.pop();
  assert.equal(readMenu(f,bodies,0).move,"missing");
  assert.equal(readMenu(f,bodies,1).move,"missing");
  assert.equal(readMenu(f,[],0).bodies.length,1);
});
test("cropped hands can release the latch but elbows cannot choose",()=>{
  const lm=pose();
  for(const k of [15,16]){
    lm[k].visibility=0;
    lm[k-2]={x:lm[k].x,y:.61,visibility:.9};
  }
  assert.equal(menuPose(lm),"down");
  lm[13].y=.2;
  assert.equal(menuPose(lm),"missing");
});
test("returning from results requires a deliberate two-hand hold after lowering",()=>{
  const pt=(x,y)=>({x,y,visible:true});
  const p={smoothedLandmarks:{l_shoulder:pt(40,45),r_shoulder:pt(60,45),left_hand:pt(36,20),right_hand:pt(62,20)}};
  const signal=()=>replaySignal([p],100,100,true),state={};
  assert.equal(updateVote(state,signal(),0).side,-1);
  updateVote(state,"ready",100);
  for(let t=200;t<1800;t+=100)assert.ok(updateVote(state,signal(),t).pct<100);
  assert.deepEqual(updateVote(state,signal(),1800),{side:2,split:false,pct:100,armed:true});
});
test("relaxed outstretched arms go back, raised arms still choose",()=>{
  const p=pose();
  p[15].x=.74;p[16].x=.26;
  for(const y of [.4,.46,.51]){
    p[15].y=p[16].y=y;
    assert.equal(menuPose(p),y===.4?"pick":"back");
  }
});
test("joining explains why raised hands cannot calibrate",()=>{
  const lm=pose(),read=()=>readMenu({people:[{lm,cx:.5}],w:1280,h:720},[],0);
  lm[15].y=-.04;
  assert.equal(read().hint,"Step back a little");
  lm[15].y=.2;lm[0].visibility=0;
  assert.equal(read().hint,"Face the camera");
});
