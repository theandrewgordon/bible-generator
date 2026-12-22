import test from "node:test";
import assert from "node:assert/strict";
import {pose} from "./testPose.js";
import {adaptBody,displayPoint,lockPlayer,reins} from "../src/engine/motion.js";
import {framingAdvice,tuneResolution} from "../src/engine/motionQuality.js";
import {cameraFeed} from "../src/engine/motionFeed.js";
import {armReplay,lastReplay,replayArmed,replayMoves} from "../src/engine/replay.js";
import {startReport,lastReport} from "../src/engine/trackingReport.js";
import {measure,judge} from "../src/engine/movement.js";
import {trackFrame,followRider,confirmGesture} from "../src/engine/tracking.js";
import {cleared} from "../src/engine/sky.js";
import {newRace,advanceRace} from "../src/engine/race.js";
import {ALL_LIMBS,EXTRA_LANDMARKS} from "../src/constants/gameConfig.js";
const w=1280,h=720;
const items=[...ALL_LIMBS,...EXTRA_LANDMARKS];
const player=()=>({body:measure(pose(),w,h),smoothedLandmarks:{}});
const item=(cx,size=.1,cy=.46)=>({cx,cy,lm:pose(cx,size)});
function frame(p,lm,ms){
  trackFrame(p,lm,items,w,h,ms);
  adaptBody(p,w,h,ms);
  followRider(p,w,h,ms);
}

test("solo lock ignores a crossing spectator and stays empty through an occlusion",()=>{
  const p=player(),child=item(.5);
  for(let i=0;i<=100;i++){
    const other=item(.15+.007*i,.16,.58);
    const found=lockPlayer(p,i%2?[other,child]:[child,other],33*i);
    assert.equal(found[0],child);
  }
  for(let i=0;i<20;i++)assert.equal(lockPlayer(p,[item(.85,.18)],3500+i*40).length,0);
  assert.deepEqual(lockPlayer(p,[child,item(.51)],4400),[]);
  assert.equal(lockPlayer(p,[child],4460)[0],child);
});
test("stable reposition after a gap requires several observations",()=>{
  const p=player(),side=item(.79);
  lockPlayer(p,[item(.5)],0);
  for(let t=100;t<520;t+=60)assert.deepEqual(lockPlayer(p,[side],t),[]);
  assert.equal(lockPlayer(p,[side],550)[0],side);
});
test("moving towards the lens updates reach and a turned shoulder cannot erase it",()=>{
  const p=player(),initial=p.body.rx;
  for(let i=0;i<90;i++)frame(p,pose(.5,.132),i*33);
  assert.ok(p.body.rx>initial*1.25);
  const reach=p.body.rx;
  for(let i=90;i<180;i++)frame(p,pose(.5,.035),i*33);
  assert.equal(p.body.rx,reach);
});
test("a fading cursor cannot score and extrapolation stays bounded",()=>{
  const p=player();frame(p,pose(),0);
  const lm=pose();lm[15].x=.8;frame(p,lm,33);
  const wrist=p.smoothedLandmarks.left_hand;
  assert.ok(displayPoint(wrist,60,200).x<wrist.x);
  assert.ok(displayPoint(wrist,60,200).x>=wrist.x-42);
  frame(p,null,66);
  assert.ok(displayPoint(wrist,90,200).fade<1);
  assert.equal(displayPoint(wrist,150,200),null);
  assert.equal(judge({outside:true},wrist,1,w,h),null);
});
test("cropped hops need hips, shoulders and knees rising together",()=>{
  for(const missing of [null,23,26,11]){
    const lm=pose(),p=player();
    for(const k of [15,16,27,28])lm[k].visibility=0;
    for(const k of [23,24,25,26])lm[k]={x:.5,y:k<25?.66:.85,visibility:k===missing?0:1};
    if(missing===11)lm[11].visibility=0;
    frame(p,lm,0);
    for(const k of [11,12,23,24,25,26])lm[k].y-=.09;
    frame(p,lm,80);
    assert.equal(!!cleared("leap",p,w,h),missing===null);
  }
});
test("duck can use both shoulders when the face disappears",()=>{
  const p=player(),lm=pose();
  lm[0].visibility=0;lm[11].y=lm[12].y=.62;frame(p,lm,0);
  assert.ok(cleared("tunnel",p,w,h));
  lm[12].visibility=0;frame(p,lm,50);
  assert.ok(!cleared("tunnel",p,w,h));
});
test("reins bridge one brief wrist occlusion only after gathering",()=>{
  const p=player(),lm=pose();
  lm[15].y=lm[16].y=.5;
  frame(p,lm,0);
  lm[15].x=.54;lm[16].x=.46;
  frame(p,lm,67);lm[16].visibility=0;frame(p,lm,134);
  assert.ok(reins(p,p.body,w,h));
  frame(p,lm,234);
  assert.ok(!reins(p,p.body,w,h));
});
test("a fast target crossing counts only across nearby visible samples",()=>{
  for(const gap of [67,200,null]){
    const target={x:.5,y:.5,hitTime:1,window:.4,radius:30};
    const point={x:500,y:h/2,visible:true,ms:0};
    assert.equal(judge(target,point,.93,w,h),null);
    if(gap===null)judge(target,null,.96,w,h);
    assert.equal(!!judge(target,{...point,x:780,ms:gap??75},1,w,h),gap===67);
  }
});
test("star sweep cannot score a stale or previously untracked interval",()=>{
  for(const tracked of [true,false]){
    const r=newRace({});
    Object.assign(r,{lane:-1,lastTracked:tracked,stars:[{age:1.96,lanes:[0]}]});
    assert.equal(advanceRace(r,.14,1,true),+tracked);
    assert.equal(advanceRace(r,.02,1,true),0);
  }
});
test("resolution adapts gradually with hysteresis, framing advice never requires feet for hands",()=>{
  const q={limit:960};
  for(let i=0;i<90;i++)tuneResolution(q,60);
  assert.equal(q.limit,640);
  for(let i=0;i<135;i++)tuneResolution(q,10);
  assert.equal(q.limit,1280);
  for(let i=0;i<180;i++)tuneResolution(q,28);
  assert.equal(q.limit,1280);
  assert.match(framingAdvice(35,null,false,false),/light/);
  assert.match(framingAdvice(90,[],true,true),/feet/);
  assert.equal(framingAdvice(90,[],true,false),null);
});
test("one in-flight frame, no stale stream response, fallback once and clean release",()=>{
  const old=globalThis.VideoFrame;
  globalThis.VideoFrame=class{close(){}};
  const queue=[];
  let cb,failed=0,closed=0;
  const video={readyState:4,videoWidth:640,srcObject:{},requestVideoFrameCallback(fn){cb=fn;return 1;}};
  const worker={postMessage({id,ms}){queue.push({id,ms});},terminate(){closed++;}};
  const feed=cameraFeed(video,worker,()=>failed++);
  try{
    feed.read();
    for(let i=1;i<=500;i++)cb(i,{mediaTime:i,presentedFrames:i});
    assert.equal(queue.length,1);
    video.srcObject={};feed.read();
    worker.onmessage({data:queue.shift()});assert.equal(feed.read(),null);
    cb(501,{mediaTime:501,presentedFrames:501});
    worker.onmessage({data:queue.shift()});
    assert.equal(feed.read().dropped,499);assert.equal(feed.read(),null);
    worker.onerror();worker.onerror();
    assert.equal(failed,1);assert.equal(closed,1);
  }finally{if(old)globalThis.VideoFrame=old;else delete globalThis.VideoFrame;}
});
test("opt-in skeleton replays repeat deterministically without camera data",()=>{
  armReplay(true);
  const p=player(),report=startReport(1);
  p.poseGoal={name:"leap",beat:3};
  assert.equal(replayArmed(),false);
  for(const ms of [0,33,67,99,132,166,70000]){
    const lm=pose();
    report.draw(ms);
    report.sample(ms,[p],[lm],false,1,{cost:10,captures:ms,dropped:0,mode:"test",width:w,height:h},w,h);
  }
  report.outcome("leap","hit");report.finish();
  assert.match(lastReport(),/leap · hit/);
  const data=lastReplay();
  assert.equal(data.length,6);
  for(let i=0;i<100;i++)assert.deepEqual(replayMoves(data),[{t:67,lane:0,move:"leap"}]);
  assert.deepEqual(replayMoves(data,()=>false),[]);
  armReplay(false);assert.equal(lastReplay(),null);
});
for(const fps of [5,8,12,15,24,30,60])test("noisy room at "+fps+" fps: 200 gestures and 200 negative controls",()=>{
  let seed=12345;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let run=0;run<400;run++){
    const positive=run%2===0,move=["bank_left","bank_right","leap","tunnel"][Math.floor(run/2)%4];
    const p=player(),goal={name:move};
    p.poseGoal=goal;
    let hit=false;
    for(let i=0;i<=fps;i++){
      const lm=pose();
      for(const k of [0,11,12,15,16,27,28]){
        lm[k].x+=(random()-.5)*.012;
        lm[k].y+=(random()-.5)*.015;
      }
      lm[15].y=lm[16].y=.68;
      if(positive&&i>=fps*.2){
        if(move==="leap")lm[15].y=lm[16].y=.23;
        if(move==="tunnel")lm[0].y=.49;
        if(move.startsWith("bank"))lm[0].x+=move==="bank_left"?.075:-.075;
      }
      const ms=1000*i/fps;
      frame(p,i===Math.floor(fps*.4)?null:lm,ms);
      if(confirmGesture(goal,cleared(move,p,w,h),ms))hit=true;
    }
    assert.equal(hit,positive,move);
  }
});
import {holdMove} from "../src/engine/encounter.js";
test("rendering the same dance pose cannot build a hold without a second camera observation",()=>{
  const g={held:0};
  for(let i=0;i<100;i++)assert.equal(holdMove(g,true,.05,50),false);
  assert.equal(holdMove(g,true,.05,450),false);
  assert.equal(holdMove(g,true,.05,650),true);
});
test("sustained model stalls request processor fallback once",()=>{
  const video={readyState:4,videoWidth:640,srcObject:{},currentTime:0};
  let fallback=0;
  const worker={terminate(){},postMessage({id,seq}){worker.onmessage({data:{id,seq,cost:300}});}};
  const old=globalThis.VideoFrame;
  globalThis.VideoFrame=class{};
  try{
    const feed=cameraFeed(video,worker,()=>fallback++);
    for(let i=0;i<10;i++){video.currentTime=i;feed.read();}
    assert.equal(fallback,1);
  }finally{if(old)globalThis.VideoFrame=old;else delete globalThis.VideoFrame;}
});
