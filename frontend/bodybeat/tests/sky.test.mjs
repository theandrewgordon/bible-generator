import {test} from "node:test";
import assert from "node:assert/strict";
import {flightChart,flightMove,cleared,obstacles,routes,drawFlight} from "../src/engine/sky.js";

test("three courses keep four rescues and the same opening",()=>{
  const charts=routes.map((_,i)=>flightChart(false,i));
  assert.equal(new Set(charts.map(c=>JSON.stringify(c))).size,3);
  for(const chart of charts){
    assert.equal(Object.keys(chart).length,19);
    assert.equal(chart[4],"bank_left");
    assert.equal(Object.keys(chart).filter(b=>b>=64).length,4);
    for(const m of Object.values(chart)){
      assert.ok(obstacles[m]);
      assert.ok(["steer_left","steer_right","boost","wings"].includes(flightMove(m,true)));
    }
  }
  assert.deepEqual(flightChart(true,0),flightChart(true,2));
});
test("calibration and visibility constrain steering, ducking and flying",()=>{
  const nose={x:500,y:140,visible:true},left_hand={x:300,y:160,visible:true},right_hand={x:700,y:160,visible:true};
  const p={body:{x:.5,y:.5,span:.2,ry:.4,nose:.28},smoothedLandmarks:{nose,left_hand,right_hand}};
  const hit=m=>cleared(m,p,1000,500);
  assert.ok(!hit("bank_left")&&!hit("tunnel"));
  nose.x=415;assert.ok(hit("bank_left")&&!hit("bank_right"));
  nose.x=590;assert.ok(hit("bank_right"));
  nose.y=200;assert.ok(hit("tunnel"));
  nose.visible=false;assert.ok(!hit("tunnel")&&!hit("bank_right"));
  for(const m of ["boost","wings","steer_left","steer_right"])assert.ok(hit(m));
  right_hand.visible=false;assert.ok(!hit("boost")&&!hit("wings"));
});
test("every obstacle renders in both lanes including calm mode and finale",()=>{
  let depth=0;
  const ctx=new Proxy({save(){depth++},restore(){depth--},createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}},
    {get:(obj,k)=>obj[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
  for(const name of Object.keys(obstacles))for(const calm of [true,false]){
    const player={encounters:[{name,due:32,beat:64,world:5}]};
    for(const side of [true,false])drawFlight(ctx,1280,720,31.7,{world:5,flightRoute:0,currentBeatNum:63,effectivePlayers:2,activePlayerIndices:[0,1],players:[player,player]},calm,null,side);
    assert.equal(depth,0);
  }
});

import {beginEncounter,landMove,shiftEncounters,encounterAt} from "../src/engine/encounter.js";
import {obstacleArt,herdLanes} from "../src/engine/scenery.js";
import {mounts,stable,riderAt,selectMount,splitStable} from "../src/storage/stable.js";
import {award,loadFamily,saveFamily} from "../src/storage/family.js";

test("a scored rainbow survives the next prompt through landing and pause",()=>{
  for(const time of [1.85,2,2.42]){
    const p={poseGoal:{name:"leap",beat:8,due:2}};
    beginEncounter(p,5);
    const rainbow=p.encounters[0];
    assert.equal(obstacleArt(5,rainbow,"jump"),9);
    assert.equal(encounterAt(rainbow,2.52).lift,0);
    landMove(p,p.poseGoal,time);
    p.poseGoal={name:"bank_left",beat:12,due:4};
    beginEncounter(p,5);
    shiftEncounters(p,3);
    const apex=encounterAt(p.encounters[0],time+3.52);
    assert.ok(apex.visible&&apex.lift>.3&&Math.abs(apex.x-.29)<.001);
    assert.ok(encounterAt(rainbow,time+4.04).lift<.001);
    assert.equal(encounterAt(rainbow,time+4.2).visible,false);
  }
});
test("herd leaves exactly the signaled lane open including seated play",()=>{
  for(const move of ["bank_left","steer_left"])assert.deepEqual(herdLanes(move),[0,1]);
  for(const move of ["bank_right","steer_right"])assert.deepEqual(herdLanes(move),[-1,0]);
});
test("riders earn, unlock and select independently across reloads",()=>{
  const previous=globalThis.localStorage;
  let saved;
  globalThis.localStorage={setItem:(_,v)=>saved=v,getItem:()=>saved};
  try{
    let f={...loadFamily(),turn:2};
    assert.deepEqual(mounts.map(m=>m.stars),[0,0,30,40,50,70,80,90,100,120,130,160,180,190,220]);
    assert.equal(mounts.at(-1).name,"Midnight");
    for(let n=0;n<12;n++){
      const results=[19,4].map(rideStars=>({score:100,rideStars}));
      f=award(f,results,{remix:{index:8}});
      if(n===10)assert.equal(selectMount(f,0,"Midnight"),f);
    }
    f=selectMount(f,0,"Midnight");
    f=selectMount(f,1,"Lollipop");
    assert.equal(selectMount(f,1,"Midnight"),f);
    saveFamily(f);
    f=loadFamily();
    assert.deepEqual(f.players.map(p=>p.rideStars||0),[48,0,228]);
    assert.deepEqual([0,1].map(l=>stable(riderAt(f,l)).chosen.art),[3,1]);
    assert.equal(stable(f.players[0]).next.name,"Heart");
    assert.equal(f.players[2].bestRide,19);
    assert.equal(f.players[0].rides,12);
    assert.equal(stable(f.players[1]).chosen.name,"Rainbow");
  }finally{globalThis.localStorage=previous;}
});
test("legacy shared checkpoint survives once and new riders start fresh",()=>{
  const f=splitStable({turn:0,players:[{},{}],rideStars:32,mount:"Midnight"});
  assert.equal(stable(f.players[1]).chosen.name,"Midnight");
  assert.equal(stable(f.players[0]).next.name,"Pinkbell");
  assert.equal(splitStable(f),f);
  f.players.push({});
  assert.equal(stable(f.players[2]).stars,0);
  assert.equal(stable(f.players[2]).chosen.name,"Rainbow");
});

import {holdMove,steering} from "../src/engine/encounter.js";
import {lanePoint} from "../src/engine/scenery.js";
import {measure,riderCandidates} from "../src/engine/movement.js";
import {pose} from "./testPose.js";

test("herd stays on the road through turns, jumps and split screen",()=>{
  for(const w of [320,640,1280])for(const horizon of [.42,.49,.62])for(const turn of [-.31,0,.31]){
    for(let i=0;i<=100;i++){
      const z=i/100;
      const size=Math.min(720*.44,w*.32)*(.19+z);
      for(const lane of [-1,0,1]){
        const {x,y}=lanePoint(w,720,horizon,turn,z,lane,size);
        const edge=w*(.055+.625*(y/720-horizon)/(1-horizon));
        assert.ok(Math.abs(x-w*(.5+turn))+.66*size<=edge);
      }
    }
  }
});
test("foreground spectator is rejected and a small mirrored lean registers",()=>{
  const lm=pose(.61,.07),body=measure(lm,1280,720);
  const rider={lm,cx:.61,cy:.46};
  const spectator={lm:pose(.45,.24),cx:.45,cy:.46};
  assert.deepEqual(riderCandidates([spectator,rider],body),[rider]);
  assert.deepEqual(riderCandidates([spectator],body),[]);
  const p={body,smoothedLandmarks:{nose:{visible:true,x:.57*1280}}};
  assert.ok(steering(p,1280)<-.48);
  assert.ok(cleared("bank_left",p,1280));
  assert.ok(!cleared("bank_right",p,1280));
});
test("a dance hold restarts on release",()=>{
  const goal={held:0};
  assert.ok(!holdMove(goal,true,.1));
  assert.ok(!holdMove(goal,false,.04));
  assert.equal(goal.held,0);
  assert.ok(!holdMove(goal,true,.1));
  assert.ok(holdMove(goal,true,.07));
});
test("choosing a different partner credits the correct profile",()=>{
  const f={turn:0,second:2,players:[0,1,2].map(()=>({best:0,stars:0,rounds:0}))};
  const next=award(f,[8,15].map(rideStars=>({rideStars,score:55})),{remix:{index:8}});
  assert.deepEqual(next.players.map(p=>p.rideStars||0),[8,0,15]);
  assert.notEqual(riderAt({...next,turn:2},1),next.players[2]);
});
