// Run with node tests/living-room.cjs after installing frontend dev dependencies.
// Mount the real React app. Replace the camera, audio device and animation clock,
// and drive it entirely with poses once the first course starts.
const {JSDOM}=require("jsdom");
const {build}=require("esbuild");
const assert=require("node:assert/strict");
const path=require("node:path");
async function run(name){
  const duo=["duo","left","right","split"].includes(name);
  const dance=name==="dance";
  const {pose}=await import("./testPose.js");
  const bundle=await build({
    absWorkingDir:path.join(__dirname,".."),entryPoints:["src/main.jsx"],bundle:true,
    write:false,outdir:"fixture",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},
    plugins:[{name:"devices",setup(b){
      b.onResolve({filter:/^@mediapipe\/|\/SoundEngine$/},({path})=>({path,namespace:"fake"}));
      b.onLoad({filter:/.*/,namespace:"fake"},({path})=>({contents:path.endsWith("?url")?"export default ''":
        path.endsWith("SoundEngine")?`export class SoundEngine {
          constructor(){return new Proxy(this,{get:(s,k)=>k==="currentTime"?performance.now()/1000:
            k==="startLoop"?window.playLoop:k==="stopLoop"?window.stopLoop:()=>{}})}
        }`:`export const PoseLandmarker={createFromOptions:async()=>({
          close(){},detectForVideo(){return {landmarks:window.people}}
        })}`}));
    }}]
  });
  const {window:w}=new JSDOM('<div id="root"></div>',{url:"https://example.test",runScripts:"outside-only",pretendToBeVisual:true});
  let now=1000,id=0,loop,streams=0;
  const tasks=new Map(),d=w.document,find=s=>d.querySelector(s);
  const schedule=(fn,delay=0,interval=0)=>{tasks.set(++id,{fn,at:now+delay,interval});return id;};
  w.performance.now=()=>now;
  w.Date.now=()=>1800000000000+now;
  w.setTimeout=schedule;w.setInterval=(f,t)=>schedule(f,t,t);
  w.clearInterval=w.clearTimeout=w.cancelAnimationFrame=i=>tasks.delete(i);
  w.requestAnimationFrame=f=>schedule(()=>f(now),16);
  w.IntersectionObserver=class{observe(){}disconnect(){}};
  w.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
  w.navigator.mediaDevices={getUserMedia:async()=>{streams++;return {getTracks:()=>[]}}};
  w.HTMLMediaElement.prototype.play=async()=>{};
  for(const [k,v] of Object.entries({readyState:4,videoWidth:1280,videoHeight:720,currentTime:0}))
    Object.defineProperty(w.HTMLVideoElement.prototype,k,{get:()=>k==="currentTime"?now/1000:v});
  const ctx=new Proxy({},{get:(s,k)=>s[k]||(()=>ctx)});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  w.playLoop=opts=>{loop={...opts,beat:opts.firstBeat,at:now+100}};
  w.stopLoop=()=>{loop=null};
  const errors=[];
  w.addEventListener("error",e=>errors.push(e.error));
  w.eval(bundle.outputFiles.find(f=>f.path.endsWith(".js")).text);
  async function tick(){
    now+=1000/15;
    if(loop&&now>=loop.at){
      const l=loop;l.at+=60000/l.bpm;l.onVisualBeat(l.beat++);
    }
    for(let pass=0;pass<5;pass++){
      await Promise.resolve();
      for(const [key,t] of [...tasks]){
        if(!tasks.has(key)||t.at>now)continue;
        if(t.interval)t.at=now+t.interval;else tasks.delete(key);
        t.fn();
      }
    }
    if(errors.length)throw errors[0];
  }
  const flush=async()=>{for(let i=0;i<8;i++)await tick()};
  await flush();
  if(dance)find(".bb-start .go").click();
  else{
    find(".featured-ride").click();
    await flush();
    find(".launch-detail .go").click();
  }
  const start=now,courseLog=[],waits={};
  let last="",since=now,round=0,returning=false,splitHint=false;
  d.addEventListener("click",()=>assert.fail("unexpected click"));
  for(let frame=0;frame<15*900;frame++){
    const time=(now-start)/1000;
    const status=find(".bb-end")?"result":find(".bb-return")?"return":find(".bb-fit")?"setup":
      find(".countdown-overlay")?"countdown":find(".adventure-meter,#hud")?"playing":find(".bb-home")?"home":"loading";
    if(last!==status){
      if(last==="result")round++;
      if(status==="return")returning=true;
      since=now;last=status;
      if(status==="playing"){
        const title=dance?"Dance":find(".adventure-meter strong").textContent;
        if(!returning)courseLog.push([Math.round(time),title]);
        returning=false;
      }
    }
    const age=(now-since)/1000;
    waits[status]=(waits[status]||0)+1;
    if(status==="result"&&find(".bb-vote").textContent.includes("Choose the same side"))splitHint=true;
    const cue=find(".ride-cue")?.textContent||"";
    const help=find(".bb-fit")?.textContent||"";
    const people=duo?[pose(.26,.075),pose(.74,.075)]:[pose()];
    for(const p of people){
      const x=p[0].x,span=p[11].x-p[12].x;
      const hands=(wide,y)=>{p[15].x=x+wide*span;p[16].x=x-wide*span;p[15].y=p[16].y=y};
      hands(.55,.66);
      if(status==="return"&&help.includes("Hold both hands up"))hands(.55,.18);
      if(status==="setup"){
        if(help.includes("Practice blast")&&name==="newbie")hands(.7,.45);
        else if(help.includes("Practice blast"))hands(help.includes("Spread arms")?1.2:.2,.48);
        else hands(.55,.22);
      }else if(status==="result"&&age>1){
        const split=name==="split"&&p===people[0]&&age<2;
        const replay=round===4;
        p[split!==replay?15:16].y=.19;
      }else if(status==="playing"){
        if(dance){
          const beat=Math.floor(time*2)%4;
          hands(.9,beat===0?.24:.51);
          p[15+beat%2].y=.17;
        }
        if(/reins|Pull/.test(cue))hands(.18,.5);
        if(/Hop|Hands high/.test(cue))hands(.6,.15);
        if(/wide|Row/.test(cue))hands(1,.45);
        if(/Lean|Step|Pick a side/.test(cue))for(const k of [0,11,12])p[k].x+=span*(cue.includes("right")?-.36:.36);
        if(/Squat|Duck/.test(cue))for(const k of [0,11,12])p[k].y+=.14;
        if(/Pump|Climb/.test(cue))p[cue.includes("left")?15:16].y=.17;
        if(/Dig/.test(cue))hands(.2,.72);
        if(find(".gun-bar"))hands(cue.includes("blast")&&find(".gun-bar .armed")?1.1:.2,.47);
      }
    }
    if(["left","right"].includes(name)&&time>65&&time<120){
      if(name==="right")people.shift();else people.pop();
    }
    w.people=time>17&&time<19?[]:people;
    await tick();
  }
  const family=JSON.parse(w.localStorage.getItem("bodybeat.family.v1"));
  const seconds=Object.fromEntries(Object.entries(waits).map(([k,v])=>[k,Math.round(v/15)]));
  const rounds=family?.players.map(p=>p.rounds);
  console.log({name,seconds,streams,rounds,end:last});
  w.close();
  assert.equal(streams,1);
  assert.ok(seconds.playing>750);
  assert.equal(family.turn,0,"original profile order");
  assert.equal(rounds[2],0);
  if(dance)assert.ok(rounds[0]>=9);
  else{
    assert.equal(new Set(courseLog.map(c=>c[1])).size,7);
    assert.equal(courseLog[4][1],courseLog[5][1],"left hand replays the same course");
    if(name==="split")assert.ok(splitHint);
    assert.ok(seconds.setup<12,"avoid repeated calibration");
    assert.ok(rounds[0]>=18);
    if(duo)assert.ok(rounds[1]>=18);
    if(name==="left")assert.equal(rounds[0],rounds[1]+1);
    if(name==="right")assert.equal(rounds[1],rounds[0]+1);
  }
  assert.equal(last,"playing");
  assert.ok(family.players[0].best>0);
}
async function main(){
  const cases=["solo","duo","left","right","newbie","split","dance"];
  for(const name of process.argv.length>2?process.argv.slice(2):cases){
    assert.ok(cases.includes(name));
    await run(name);
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
