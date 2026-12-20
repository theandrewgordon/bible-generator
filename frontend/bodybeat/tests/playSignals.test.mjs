import {test} from "node:test";
import assert from "node:assert/strict";
import {readyPlayers,framingCue,inFrame,replaySignal,updateVote} from "../src/engine/playSignals.js";
import {pose} from "./testPose.js";
import {measure} from "../src/engine/movement.js";

test("the ready child wins setup over a centered bystander",()=>{
  const child={cx:.23,lm:pose(.23,.07)},bystander={cx:.5,lm:pose()};
  bystander.lm[15].y=.72;
  assert.deepEqual(readyPlayers([bystander,child],1280,720,false),{pair:false,candidates:[child]});
});
test("auto pairing requires a left and right player even with lower reach",()=>{
  const at=cx=>({cx,lm:pose(cx,.06)});
  const a=at(.15),b=at(.45),c=at(.72);
  assert.equal(readyPlayers([a,b],640,360,false).pair,false);
  c.lm[16].y=.6;
  assert.equal(readyPlayers([a,c],640,360,false).pair,false);
  assert.equal(readyPlayers([c,a],640,360,true).pair,true);
});
test("setup asks for the missing action without blocking a player with cropped feet",()=>{
  const p=pose();p[27].visibility=0;
  const b=measure(p,1280,720);
  assert.equal(framingCue([p],[b],false,false),"Hold it!");
  assert.match(framingCue([p,null],[b,null],false,false),/Right player/);
  p[15].y=.7;
  assert.match(framingCue([p],[null],false,false),/above/);
  p[15].y=0;
  assert.match(framingCue([p],[null],false,false),/back/);
});
test("lost shoulders, missing partner and overlap block automatic resume",()=>{
  const p=pose();
  assert.ok(inFrame([p,null],1,false));
  assert.ok(!inFrame([p,null],2,false));
  assert.ok(!inFrame([p,p],2,true));
  p[12].visibility=.1;
  assert.ok(!inFrame([p],1,false));
});
function player(x,l,r){
  const pt=(dx,y)=>({x:x+dx,y,visible:true});
  return {smoothedLandmarks:{l_shoulder:pt(-6,40),r_shoulder:pt(6,40),left_hand:pt(-7,l),right_hand:pt(7,r)}};
}
test("each player can vote from their own lane and victory poses do not choose",()=>{
  const vote=(...players)=>replaySignal(players,100,100);
  assert.equal(vote(player(78,16,60)),0);
  assert.equal(vote(player(19,60,15)),1);
  assert.equal(vote(player(78,16,16)),-1);
  assert.equal(vote(player(20,16,60),player(76,60,16)),"split");
  assert.equal(vote(player(20,60,16),player(76,60,16)),1);
  assert.equal(vote(player(20,16,60),player(76,16,60)),0);
  assert.equal(vote(player(20,60,60)),"ready");
});
test("results need lowered hands and an uninterrupted hold",()=>{
  const state={};
  const hold=(s,t)=>updateVote(state,s,t).pct;
  for(let i=0;i<2000;i+=100)assert.equal(hold(0,i),0);
  hold("ready",2000);
  hold(1,2100);
  assert.equal(hold(1,3500),0);
  assert.equal(hold(0,3600),0);
  for(let i=3700;i<4800;i+=100)assert.ok(hold(0,i)<100);
  assert.equal(hold(0,4800),100);
  assert.equal(hold(-1,4900),0);
});

import {resumeProgress} from "../src/engine/playSignals.js";
test("pause ignores a held victory pose and waits for both players to opt in",()=>{
  const state={},down=player(25,70,70),up=player(25,18,18);
  for(let t=0;t<1500;t+=100)assert.equal(resumeProgress(state,[up,up],100,t),-1);
  for(let t=1500;t<=1800;t+=100)resumeProgress(state,[down,down],100,t);
  for(let t=1900;t<=3000;t+=100)assert.equal(resumeProgress(state,[up,down],100,t),0);
  for(let t=3100;t<4100;t+=100)assert.ok(resumeProgress(state,[up,up],100,t)<100);
  assert.equal(resumeProgress(state,[up,up],100,4100),100);
});
test("a missing partner or camera freeze cancels resume",()=>{
  for(const lost of [true,false]){
    const state={},down=player(25,70,70),up=player(25,18,18);
    for(let t=0;t<=300;t+=100)resumeProgress(state,[down],100,t);
    for(let t=400;t<=1300;t+=100)resumeProgress(state,[up],100,t);
    if(lost)resumeProgress(state,[],100,1350);
    assert.equal(resumeProgress(state,[up],100,lost?1400:1800),-1);
  }
});

import {returningLanes,teamBreak} from "../src/engine/playSignals.js";
test("reusing calibration requires a matching lane, distance and clear view",()=>{
  const pair=[pose(.25,.08),pose(.75,.09)];
  const players=pair.map(lm=>({body:measure(lm,1280,720)}));
  assert.deepEqual(returningLanes(players,pair,false),[0,1]);
  assert.deepEqual(returningLanes(players,[null,pair[1]],false),[1]);
  assert.deepEqual(returningLanes(players,pair,true),[]);
  assert.deepEqual(returningLanes(players,[pose(.44,.08),null],false),[]);
  assert.deepEqual(returningLanes(players,[pose(.25,.16),null],false),[]);
});
test("overlap cannot start solo mode and a returning partner regains their own lane",()=>{
  const state={},both=[pose(.25),pose(.75)];
  const tick=(poses,t,y,overlap=false)=>teamBreak(state,poses,[player(25,y,y),player(75,y,y)],overlap,100,t,true);
  for(let t=0;t<6000;t+=100)assert.equal(tick(both,t,t<4500?70:15,true).present,false);
  for(let t=6000;t<11000;t+=100)tick([null,both[1]],t,t<9600?70:15);
  assert.deepEqual(tick([null,both[1]],11000,15).indices,[1]);
  assert.equal(tick([both[0],null],11100,15).present,false);
  assert.deepEqual(tick(both,11200,15).indices,[1]);
  for(let t=11300;t<=11800;t+=100)tick(both,t,15);
  assert.deepEqual(tick(both,11900,15).indices,[0,1]);
});
test("low elbows can arm pause with cropped wrists, but cannot confirm a vote or resume",()=>{
  const state={},p=player(50,70,70),l=p.smoothedLandmarks;
  l.left_hand.visible=l.right_hand.visible=false;
  l.left_elbow={visible:true,y:58};
  l.right_elbow={visible:true,y:59};
  for(let t=0;t<=300;t+=100)resumeProgress(state,[p],100,t);
  assert.equal(state.armed,true);
  l.left_hand={visible:true,x:40,y:20};
  l.right_elbow.y=28;
  assert.equal(replaySignal([p],100,100,true),-1);
  for(let t=400;t<=1800;t+=100)assert.ok(resumeProgress(state,[p],100,t)<100);
  l.right_hand={visible:true,x:60,y:20};
  for(let t=1900;t<=2900;t+=100)resumeProgress(state,[p],100,t);
  assert.equal(resumeProgress(state,[p],100,3000),100);
});
