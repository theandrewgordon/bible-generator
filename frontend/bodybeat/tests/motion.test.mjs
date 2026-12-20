import {test} from "node:test";
import assert from "node:assert/strict";
import {measure,targetFor,judge,gateCharge,duckLine,recordAttempt,tune,survived,mirrorPose} from "../src/engine/movement.js";
import {phraseChart,modes} from "../src/engine/phrases.js";
import {award,loadFamily} from "../src/storage/family.js";

import {pose} from "./testPose.js";
test("camera fits two bodies independently and rejects invisible hands",()=>{
  const small=measure(pose(.25,.06),1280,720);
  const tall=measure(pose(.75,.12),1280,720);
  assert.ok(small.rx<tall.rx && duckLine(small)<duckLine(tall));
  const lm=pose(); lm[16].visibility=0;
  assert.equal(measure(lm,1280,720,true),null);
  for(const w of [640,1280,1920]){
    const a=targetFor(small,"left_hand",.16,.41,0,true,0,w,w*9/16);
    const b=targetFor(tall,"right_hand",.84,.41,1,true,0,w,w*9/16);
    assert.ok(a.x<.25 && a.x>0 && b.x>.75 && b.x<1);
    assert.equal(a.radius/w,43/1280);
  }
});
test("stationary, very early and invisible hits are rejected",()=>{
  const t={x:.2,y:.5,radius:40,hitTime:2,window:.4};
  const hand={x:200,y:250,visible:true};
  const hit=(l,time)=>judge(t,l,time,1000,500);
  assert.equal(hit(hand,2),null);
  hit({...hand,x:500},1);
  assert.equal(hit(hand,1.1),null);
  assert.equal(hit({...hand,visible:false},2),null);
  assert.equal(hit(hand,1.7),"GREAT!");
  assert.equal(hit(hand,2),"PERFECT!");
});
test("gate duration is stable at 24, 30, 60 and 120 FPS",()=>{
  for (const fps of [24,30,60,120]) {
    let value=0;
    for(let i=0;i<fps;i++) value=gateCharge(value,1/fps,true);
    assert.ok(value>.999);
    assert.ok(gateCharge(value,.05,false)<value);
  }
});
test("unobserved challenges never earn points",()=>{
  assert.equal(survived({survivedChallenge:true,seen:.2,required:2}),false);
  assert.equal(survived({survivedChallenge:true,seen:2,required:2}),true);
});
test("difficulty is player specific and gentle mode caps intensity",()=>{
  for(const [n,level] of [[3,-2],[6,-1],[8,0],[9,1],[10,2]]){
    const p={};
    for(let i=0;i<10;i++) recordAttempt(p,i<n);
    assert.equal(tune(p,{adapt:true}),level);
    assert.ok(tune(p,{adapt:true,gentle:true})<=-1);
  }
});
test("all five charts fit the song without collisions",()=>{
  const charts=new Set();
  for(const style in modes) {
    const chart=phraseChart({style,duration:90,bpm:118});
    charts.add(JSON.stringify(chart));
    for (const [beat,m] of Object.entries(chart)) {
      if(["gate","freeze","lava","duck"].includes(m)) assert.ok(!chart[Number(beat)+4]);
      assert.ok(+beat<177);
    }
  }
  assert.equal(charts.size,5);
});
test("mirror prompts opposite reaches and family rewards rotate",()=>{
  const p={smoothedLandmarks:{left_hand:{visible:true,y:20},right_hand:{visible:true,y:490}}};
  assert.equal(mirrorPose(p,720),"reach_right");
  const family=loadFamily();
  family.turn=2;
  const result={score:120,maxCombo:6,perfect:5};
  const next=award(family,[result,result],{daily:true});
  assert.equal(next.players[2].stars,3);
  assert.equal(next.players[0].best,120);
  assert.equal(next.players[1].stars,0);
});
