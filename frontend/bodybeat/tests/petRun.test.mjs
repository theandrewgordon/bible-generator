import test from "node:test";
import assert from "node:assert/strict";
import {runFrame,fullBody,companions,petWorld} from "../src/engine/petRun.js";
function pose(side){
  const a=Array.from({length:33},()=>({x:.5,y:.5,visibility:.95}));
  a[0].y=.16;
  for(const i of [0,1]){
    const up=side===(i?1:-1);
    a[11+i].y=.3;a[23+i].y=.55;a[25+i].y=up?.65:.72;
    a[27+i].y=up?.78:.9;a[31+i].y=up?.81:.93;
  }
  return a;
}
const fresh=()=>({lanes:[],seconds:0});
test("head, wrists, legs and feet must remain in frame",()=>{
  for(const i of [0,11,14,15,23,26,27,28,31,32]){
    const p=pose(0);p[i].visibility=.1;assert.equal(fullBody(p),i===31||i===32);
    p[i].visibility=.95;p[i].y=1.02;assert.equal(fullBody(p),false);
  }
});
test("still, held, slow and jittery legs cannot move the trail",()=>{
  for(const period of [0,1,14,100]){
    const run=fresh();
    for(let i=0;i<100;i++)runFrame(run,[pose(period?Math.floor(i/period)%2?1:-1:0)],[0],50*i);
    assert.equal(run.seconds,0);
  }
});
test("running at 6–30fps, then cropped, missing and stale frames",()=>{
  for(const fps of [6,10,15,30]){
    const run=fresh();
    for(let i=0;i<fps*5;i++)runFrame(run,[pose(Math.floor(i*3/fps)%2?1:-1)],[0],1000*i/fps);
    assert.ok(run.seconds>3.6);
    const before=run.seconds,bad=pose(1);bad[27].visibility=bad[31].visibility=0;
    runFrame(run,[bad],[0],5000);runFrame(run,[],[0],5100);runFrame(run,[pose(-1)],[0],7000);
    assert.equal(run.seconds,before);
  }
});
test("two players must both run and stopping freezes progress",()=>{
  const run=fresh();
  for(let i=0;i<100;i++)runFrame(run,[pose(i%2?1:-1),pose(0)],[0,1],i*200);
  assert.equal(run.seconds,0);
  for(let i=100;i<115;i++)runFrame(run,[pose(i%2?1:-1),pose(i%2?1:-1)],[0,1],i*200);
  assert.ok(run.seconds>1);
  for(let i=115;i<120;i++)runFrame(run,[pose(0),pose(0)],[0,1],i*200);
  const stopped=run.seconds;
  runFrame(run,[pose(0),pose(0)],[0,1],24000);
  assert.equal(run.seconds,stopped);
  assert.ok(companions(petWorld).includes("Snowdrop"));
  assert.ok(companions(4).includes("Dolphin"));
});
import {appleMove} from "../src/engine/petRun.js";
test("either arm or high knee launches one apple per opponent",()=>{
  for(const joint of [15,16,25,26]){
    const p=pose(0),lane={};
    assert.equal(appleMove(lane,p,.7),false);
    p[joint].y=joint<20?.12:.54;
    assert.equal(appleMove(lane,p,1.5),true);
    assert.equal(appleMove(lane,p,1.9),false);
    assert.equal(appleMove(lane,pose(0),2),false);
    assert.equal(appleMove(lane,p,3),false);
    assert.equal(appleMove(lane,p,6),false);
    appleMove(lane,pose(0),6.2);
    assert.equal(appleMove(lane,p,6.5),true);
  }
});
import {sampleJump,jumpArc} from "../src/engine/petRun.js";
test("a two-foot jump lifts the pet even from rest and lands once",()=>{
  const lane={};
  sampleJump(lane,pose(0),100);
  sampleJump(lane,pose(1),200);
  assert.equal(jumpArc(lane,300),0);
  const jump=pose(0);
  for(const p of jump)p.y-=.075;
  sampleJump(lane,jump,400);
  assert.equal(jumpArc(lane,660),1);
  sampleJump(lane,jump,900);
  assert.equal(jumpArc(lane,930),0);
  sampleJump(lane,pose(0),1000);sampleJump(lane,jump,1200);
  assert.equal(jumpArc(lane,1460),1);
});
import {park,petPortrait} from "../src/engine/friendArt.js";
import {pets} from "../src/engine/petRun.js";
test("five pet sheets show grounded, running and airborne frames",()=>{
  const draws=[];
  const ctx=new Proxy({drawImage:(img,...args)=>draws.push([img.src,...args])},{get:(o,k)=>o[k]||(()=>{})});
  globalThis.Image=class{
    set src(url){
      this.url=url;
      this.naturalWidth=url.includes("dogs")?2172:url.includes("pair")?1774:1254;
      this.naturalHeight=1254;
    }
    get src(){return this.url;}
  };
  try{
    for(const name of pets){
      assert.ok(petPortrait(ctx,name,144));
      const dog=pets.indexOf(name)<3,cell=dog?418:627;
      for(const [runner,stride] of [[{stopped:true},0],[{},2],[{takeoff:performance.now()-260},1]]){
        park(ctx,800,450,.22,name,"",false,runner);
        const col=dog?stride:(stride+1)%2,row=dog?pets.indexOf(name):Math.floor((stride+1)/2);
        assert.deepEqual(draws.at(-1).slice(1,5),[col*cell,row*cell,cell,cell]);
      }
    }
  }finally{delete globalThis.Image;}
});
