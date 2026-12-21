import test from "node:test";
import assert from "node:assert/strict";
import {saveFlags,unlocked,newRace,raceHit,advanceRace} from "../src/engine/race.js";
import {fire,weapon} from "../src/engine/patrol.js";

test("flags persist across retries but cannot skip kingdoms",()=>{
  const rider={};
  saveFlags(rider,2,[10,10]);
  assert.equal(rider.flags,undefined);
  saveFlags(rider,0,[3,2]);
  assert.equal(unlocked(rider),0);
  saveFlags(rider,0,[0,3]);
  assert.equal(unlocked(rider),1);
  saveFlags(rider,1,[4,4]);
  assert.equal(unlocked(rider),1);
});
test("two purple gates open a temporary skyway",()=>{
  const r=newRace({});
  for(let i=0;i<450;i++)advanceRace(r,1/30,i<240?-1:1);
  assert.ok(r.secret>0);
  for(let i=0;i<250;i++)advanceRace(r,1/30,0);
  assert.equal(r.secret,0);
});
test("Lollipop attracts off-lane stars and Flame gains speed",()=>{
  const rides=[0,1,4].map(id=>newRace({},id));
  for(const r of rides){
    for(let i=0;i<4;i++)raceHit(r);
    for(let i=0;i<90;i++)advanceRace(r,1/30,1);
  }
  assert.deepEqual(rides.map(r=>r.loot),[0,1,0]);
  assert.ok(rides[2].travel>rides[0].travel);
});
test("held arms and gaps in camera input cannot repeat a blast",()=>{
  const point=x=>({visible:true,x,y:40});
  const l={l_shoulder:point(40),r_shoulder:point(60),nose:point(50)};
  const p={body:{span:.2,ry:.3},smoothedLandmarks:l,gun:weapon()};
  function frame(ms,d){
    l.left_hand=point(50-d);l.right_hand=point(50+d);
    return fire(p,100,100,ms);
  }
  for(const t of [0,60,120])assert.equal(frame(t,25),false);
  frame(180,3);frame(240,3);frame(300,25);
  assert.equal(frame(600,25),false);
  assert.equal(frame(660,25),true);
  assert.equal(frame(730,25),false);
  assert.equal(frame(800,25),false);
  assert.equal(p.gun.count,1);
});

import {mounts,stable,selectMount} from "../src/storage/stable.js";
import {isDeer} from "../src/engine/mount.js";
import {readFileSync} from "node:fs";
import {drawFlight,loadCourseArt,portrait,riderPose,cameraFrame} from "../src/engine/scenery.js";
test("deer belong to the player who earned them, secret name stays hidden",()=>{
  const f={turn:0,players:[{rideStars:189},{rideStars:39}]};
  assert.equal(stable(f.players[0]).next.name,"Mystery rider");
  assert.equal(selectMount(f,0,"Aurora"),f);
  for(const m of mounts.filter(m=>isDeer(m.art))){
    assert.equal(selectMount(f,1,m.name),f);
    assert.equal(selectMount(f,0,m.name).players[0].mount,m.name);
  }
  assert.equal(stable({rideStars:190,mount:"Aurora"}).chosen.name,"Aurora");
  assert.equal(new Set(mounts.map(m=>m.season).filter(Boolean)).size,4);
});
test("all rider views draw through takeoff, apex and landing in split screen",()=>{
  const previous=globalThis.Image;
  globalThis.Image=class {
    set src(url){
      const data=readFileSync(new URL("../public/art/"+url.split("/").at(-1),import.meta.url));
      if(url.endsWith(".png")){
        this.naturalWidth=data.readUInt32BE(16);
        this.naturalHeight=data.readUInt32BE(20);
      }
    }
  };
  try{loadCourseArt(5,mounts.map(m=>m.art));}finally{globalThis.Image=previous;}
  let depth=0;
  const c=new Proxy({drawImage(img,x,y,w,h,...dest){
    assert.ok(x>=0&&y>=0&&x+w<=img.naturalWidth+.01&&y+h<=img.naturalHeight+.01);
    assert.ok(dest.every(Number.isFinite));
  },save(){depth++},restore(){depth--},createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}},
    {get:(obj,k)=>obj[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
  for(const m of mounts)assert.equal(portrait(c,144,m.art),true);
  for(const m of mounts)for(const view of ["side","chase","saddle"])for(const dt of [0,.17,.52,.9,1.04]){
    const p={race:newRace({level:1},m.art),encounters:[{world:5,name:"leap",due:2,hit:2,beat:8,hazard:"rainbow"}]};
    drawFlight(c,720,1080,2+dt,{world:5,players:[p,p],activePlayerIndices:[0,1]},false,null,view==="side",[m.art,m.art],view==="saddle");
    assert.equal(depth,0);
  }
});

import {rideMotion} from "../src/engine/race.js";
import {encounterAt} from "../src/engine/encounter.js";
test("turn response is bounded and stable at 15, 30, 60 and 120 fps",()=>{
  const turns=[15,30,60,120].map(fps=>{
    const r=newRace({});
    for(let i=0;i<fps/5;i++)advanceRace(r,1/fps,1);
    assert.ok(r.lane>.94&&r.camera<r.lane);
    for(let i=0;i<fps/5;i++){
      advanceRace(r,1/fps,-1);
      assert.ok(Math.abs(r.lane)<=1);
    }
    return r.lane;
  });
  assert.ok(Math.max(...turns)-Math.min(...turns)<1e-8);
  assert.ok(turns.every(x=>x<-.90));
});
test("a short lean carries through the passing herd, then lets go",()=>{
  const r=newRace({});
  rideMotion(r,"bank_right");
  for(let i=0;i<16;i++)advanceRace(r,1/30,0);
  assert.ok(r.lane>.99);
  for(let i=0;i<14;i++)advanceRace(r,1/30,0);
  assert.ok(Math.abs(r.lane)<.01);
});
test("airborne strides stay quiet and the landing occurs once",()=>{
  const r=newRace({});
  rideMotion(r,"leap");
  let landings=0;
  for(let i=0;i<90;i++){
    advanceRace(r,1/60,0);
    if(r.clock<1.04)assert.ok(!r.hoof&&!r.justLanded);
    if(r.justLanded)landings++;
  }
  assert.equal(landings,1);
  assert.equal(r.landing,1.04);
});
test("a stale camera cannot bank a pickup even with a magnet",()=>{
  const r=newRace({},1);r.power=5;
  for(let i=0;i<100;i++)advanceRace(r,1/30,-1,false);
  assert.equal(r.loot,0);
});
test("early and late jumps approach continuously and cross at the apex",()=>{
  for(const hit of [.57,1.86,2.42]){
    const at=t=>encounterAt({hit,name:"leap",due:2},t).x;
    for(const t of [hit,hit+.52]){
      assert.ok(Math.abs(2*at(t)-at(t-.001)-at(t+.001))<.000005);
      assert.ok(at(t-.001)>at(t+.001));
    }
    assert.ok(Math.abs(at(hit+.52)-.29)<1e-6);
  }
});

import {course} from "../src/engine/adventure.js";
import {kingdoms,rideEvent} from "../src/engine/race.js";
test("all kingdom routes render both legs with distinct track colors and balanced canvas state",()=>{
  let depth=0;
  const colors=new Set(),palettes=new Set();
  const grad=()=>({addColorStop(){}});
  const c=new Proxy({save(){depth++},restore(){assert.ok(--depth>=0)},
    createLinearGradient:grad,createRadialGradient:grad,
    fill(){if(typeof this.fillStyle==="string")colors.add(this.fillStyle)},
    drawImage(img,...args){assert.ok(args.every(Number.isFinite))}},
    {get:(obj,k)=>obj[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
  for(const [level] of kingdoms.entries()){
    for(const route of [0,1,2]){
      const race=newRace({level,route}),p={race},chart=course(5,route,false);
      for(let n=0;n<160;n++){
        const time=(n+1)/4,beat=4*Math.ceil(time/2);
        advanceRace(race,.25,Math.sin(time*2),false);
        const due=beat/2;
        p.encounters=chart[beat]?[{world:5,beat,due,name:chart[beat],hit:null,...rideEvent(beat,level,route)}]:[];
        colors.clear();
        drawFlight(c,route===2?390:1280,720,time,{world:5,players:[p]},false,null,route===1,0,route===2);
        assert.equal(depth,0);
        if(route===0&&n===0)palettes.add([...colors].sort().join());
      }
    }
  }
  assert.equal(palettes.size,kingdoms.length);
});

test("rider levels at the apex and absorbs impact only after landing",()=>{
  const r={clock:0,landing:1.04};
  const pose=(u,calm=false)=>riderPose(r,{type:"jump",u,arc:4*u*(1-u)},calm);
  assert.ok(pose(.25).pitch<0&&pose(.75).pitch>0);
  assert.ok(Math.abs(pose(.5).pitch)<1e-8);
  assert.equal(pose(.5).air,1);
  assert.equal(pose(.9).impact,0);
  assert.equal(pose(.25,true).pitch,0);
  r.clock=1.12;
  assert.ok(riderPose(r,null,false).impact>0);
  assert.equal(riderPose(r,null,true).impact,0);
  r.clock=1.28;
  assert.equal(riderPose(r,null,false).impact,0);
});

test("the shared preview stays in the upper corner and preserves camera aspect",()=>{
  for(const [w,h] of [[1920,1080],[1280,720],[390,844],[720,1080],[960,400]]){
    for(const aspect of [16/9,4/3,9/16]){
      const box=cameraFrame(w,h,aspect,true,false);
      assert.ok(box.left>0&&box.left+box.width<w*.18);
      assert.ok(box.top>=h*.2&&box.top+box.height<h*.37);
      assert.ok(Math.abs(box.width/box.height-aspect)<1e-8);
    }
  }
});

test("direction markers resolve independently in each split lane across all courses",()=>{
  const gradient={addColorStop(){}};
  let markers=0,depth=0;
  const c=new Proxy({
    fill(){if(this.fillStyle==="#201441")markers++;},
    save(){depth++;},restore(){depth--;},
    createRadialGradient:()=>gradient,createLinearGradient:()=>gradient
  },{get:(target,key)=>target[key]??(()=>{})});
  for(const world of [0,1,2,3,4,5,7]){
    for(const [w,h] of [[1280,720],[390,844]]){
      for(const side of [false,true]){
        const players=[0,1].map(i=>({
          race:newRace({level:0},0),gun:weapon(),
          encounters:[{world,beat:4,due:2,hit:i?1.9:null,
            name:world===7?"slide_left":world===5?"leap":"boost",hazard:"rainbow"}]
        }));
        const g={world,players,activePlayerIndices:[0,1]};
        markers=0;
        drawFlight(c,w,h,2,g,false,null,side);
        assert.equal(markers,1);
        assert.equal(depth,0);
        players[0].encounters[0].hit=2;
        markers=0;
        drawFlight(c,w,h,2.12,g,true,null,side);
        assert.equal(markers,0);
        assert.equal(depth,0);
      }
    }
  }
});
