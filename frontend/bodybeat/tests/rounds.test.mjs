import {adventureChart,marathonIndex} from "../src/engine/adventure.js";
import {remixChart,builtIn} from "../src/engine/remix.js";
// Exercise the real engine callbacks with a virtual audio clock and synthetic camera frames.
import {test} from "node:test";
import {registerHooks} from "node:module";
import assert from "node:assert/strict";
import {modes} from "../src/engine/phrases.js";
import {pose} from "./testPose.js";

const stub = source=>({url:"data:text/javascript,"+encodeURIComponent(source),shortCircuit:true});
const hooks=registerHooks({resolve(name,context,next){
  if(name==="react") return stub(`
    export function useState(v){const i=states.push(v)-1;return [v,x=>states[i]=typeof x==="function"?x(states[i]):x]}
    export function useRef(current){refs.push(current);return {current}}
    export const useCallback=f=>f, useEffect=f=>effects.push(f);
  `);
  if(name.endsWith("?url")) return stub("export default ''");
  if(name==="@mediapipe/tasks-vision") return stub("export const PoseLandmarker={createFromOptions:async()=>({detectForVideo:()=>({landmarks:poses})})}");
  if(name.endsWith("/SoundEngine")) return stub(`export class SoundEngine {
    constructor(){return new Proxy(this,{get:(s,k)=>k==="currentTime"?seconds:k==="startLoop"?opts=>globalThis.onBeat=opts.onVisualBeat:()=>{}})}
  }`);
  if(name.startsWith(".")&&!name.endsWith(".js")) return next(name+".js",context);
  return next(name,context);
}});
const {useVolcanoEngine}=await import("../src/engine/useVolcanoEngine.js");
hooks.deregister();
const noop=()=>{};
const context=new Proxy({},{get:(s,k)=>s[k]||(()=>context)});
globalThis.localStorage={getItem:()=>null,setItem:noop};
globalThis.requestAnimationFrame=f=>globalThis.frame=f;
globalThis.cancelAnimationFrame=noop;
Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia:async()=>({getTracks:()=>[]})}});
globalThis.performance={now:()=>seconds*1000};
globalThis.setTimeout=(fn)=>{queueMicrotask(fn);return 0;};

const tours={sky:3,lava:4,dinosaur:5,adventure:6,coral:7,unicorn:8,patrol:10,marathon:marathonIndex,
  candy:8,falls:8,ice:8,palace:8};
const cases=[...Object.keys(modes),"mirror","free","remix",...Object.keys(tours)].map(style=>({style}));
for(const rate of [6,10,15,30])cases.push({style:"unicorn",rate});
for(const {style,rate} of cases) test("synthetic calibrated round • "+style+(rate?" worker "+rate+" fps":""), async()=>{
  const two=style==="marathon"||style==="mirror"||style==="praise";
  Object.assign(globalThis,{states:[],effects:[],refs:[],seconds:1,poses:two?[pose(.25,.075),pose(.75,.085)]:[pose()]});
  const portrait=style==="falls";
  Object.assign(globalThis,{innerWidth:portrait?390:1920,innerHeight:portrait?844:1080,devicePixelRatio:portrait?2:1});
  const video={setAttribute:noop,play:async()=>{},readyState:4,videoWidth:1280,videoHeight:720,currentTime:0};
  const canvas={width:1280,height:720,getContext:()=>context};
  const settings={style,team:style==="mirror"?"mirror":"team",numPlayers:two?2:1,bpm:120,duration:60,themeId:"worship",audioSource:style==="free"?"mp3":"synth",gameMode:"auto",difficulty:"normal",adapt:true};
  if(style==="remix") Object.assign(settings,{duration:40,remix:{index:0},activeRoutine:{guidedMoves:remixChart(builtIn,0)}});
  if(tours[style]){
    const marathon=style==="marathon";
    const level=["candy","falls","ice","palace"].indexOf(style);
    const remix={index:tours[style],flight:true,marathon,route:level>0?level%3:0};
    if(level>=0)Object.assign(remix,{level});
    Object.assign(settings,{style:"dance",duration:marathon?900:40,remix,activeRoutine:{guidedMoves:adventureChart(remix,false)}});
  }
  const api=useVolcanoEngine({settings,videoRef:{current:video},canvasRef:{current:canvas},latencyMs:0});
  effects.forEach(f=>f());
  await new Promise(setImmediate);
  const start=api.startGame();
  await new Promise(setImmediate);
  if(rate){
    // Return completed packets one display tick late while graphics keep
    // running at 30 Hz. Repeated reads between frames must not score.
    const engine=refs.find(r=>r?.players);
    engine.poseLandmarker=null;
    let n=0,pending;
    engine.feed={stop(){},read(){
      const packet=pending;
      pending=null;
      if(n++%(30/rate)===0)pending={landmarks:structuredClone(poses),ms:seconds*1000,
        mode:"test",width:1280,height:720,cost:24,captures:n,dropped:0};
      return packet;
    }};
  }
  const tick=()=>{seconds+=1/30;video.currentTime=seconds;frame();};
  for(let i=0;i<(rate?39:30);i++) tick();
  if(style==="patrol"){
    for(let i=0;i<50;i++){
      for(const k of [15,16]){
        poses[0][k].x=.5+(k===15?1:-1)*(i>10?.26:.035);
        poses[0][k].y=.46;
      }
      tick();
    }
  }
  await start;
  const game=refs.find(r=>r?.players);
  assert.ok(game.isPlaying && game.players[0].body);
  for(let i=0;i<settings.duration*30+18;i++){
    if(i%15===0 && game.isPlaying) onBeat(i/15);
    for(const [j,lm] of poses.entries()){
      if(style==="patrol"){
        const active=game.players[j].poseGoal?.name;
        const x=active==="slide_left"?.42:active==="slide_right"?.58:.5;
        const pilot=pose(x);
        if(active==="squat")for(const k of [0,11,12])pilot[k].y+=.11;
        const wide=active==="blast"&&game.players[j].gun.armed;
        for(const k of [15,16]){
          pilot[k].x=1-x+(k===15?1:-1)*(wide?.26:.035);
          pilot[k].y=.46;
        }
        poses[j]=pilot;
        continue;
      }
      for(const index of [15,16]){
        const target=game.targets.find(t=>t.playerIdx===j && t.limbId===(index===15?"left_hand":"right_hand"));
        const goal=game.players[j].poseGoal;
        if(settings.remix?.flight && goal){
          const m=goal.name,side=index===15?-1:1;
          const x=1-game.players[j].body.x;
          lm[0].x=x+(m==="bank_left"?.07:m==="bank_right"?-.07:0);
          lm[0].y=m==="tunnel"?.49:.32;
          lm[index].x=x-side*(["pull","dig","reins"].includes(m)?.025:game.players[j].body.span*.94);
          lm[index].y=["boost","leap"].includes(m)?.19:m==="dig"?.68:/[AB]$/.test(m)?((side===-1)===m.endsWith("A")?.19:.65):.46;
        }else if(goal && seconds>goal.due-.3){
          const sign=index===15?-1:1;
          lm[index].x=lm[0].x-sign*(goal.name==="heart"?.018:.19);
          lm[index].y=goal.name==="star"?.46:goal.name==="heart"?.5:
            (sign<0)===(goal.name==="bolt_left")?.27:.66;
        } else if(target && seconds>target.hitTime-.16){
          lm[index].x=1-target.x;lm[index].y=target.y;
        } else {lm[index].x=lm[0].x;lm[index].y=game.activeChallenge?.type==="GATE"||(style==="mirror" && i%120>12 && i%120<80) ? .18 : .68;}
      }
    }
    tick();
    if(i===4){
      const expected=settings.remix?.flight?(portrait?[780,1688]:[1920,1080]):[1280,720];
      assert.deepEqual([canvas.width,canvas.height],expected);
    }
  }
  assert.equal(game.isPlaying,false);
  assert.ok(states.includes("podium"));
  assert.ok(game.players[0].hits>0);
  if(two) assert.ok(game.players[1].hits>0);
  if(settings.remix?.flight){
    for(const p of game.players.slice(0,two?2:1))assert.equal(p.rideStars-(p.race?.loot||0),style==="marathon"?57:tours[style]===8?19:0);
    assert.equal(game.gold.size,style==="marathon"?24:4);
    for(const p of game.players.slice(0,two?2:1))assert.equal(p.hits,style==="marathon"?342:19);
  }
  if(style==="remix")assert.equal(game.gold.size,4);
});
