// Run with node tests/living-room.cjs after installing frontend dev dependencies.
// Mount the real React app. Replace the camera, audio device and animation clock,
// and drive it entirely with poses once the first course starts.
const {JSDOM}=require("jsdom");
const {build}=require("esbuild");
const assert=require("node:assert/strict");
const path=require("node:path");
async function run(name){
  const duo=["duo","left","right","split","menu-duo"].includes(name);
  const menu=name.startsWith("menu");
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
            k==="ensureContext"?async()=>{}:k==="startLoop"?window.playLoop:k==="stopLoop"?window.stopLoop:()=>{}})}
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
  if(name==="menu-unlocked")w.localStorage.setItem("bodybeat.family.v1",JSON.stringify({
    players:["Sky","Sunny","River"].map((name,i)=>({name,stars:0,best:0,rounds:0,rideStars:i===1?220:0})),turn:0
  }));
  let starts=0,blocked=false;
  if(name.startsWith("menu-song")){
    w.localStorage.setItem("bodybeat.family.v1",JSON.stringify({
      players:["Sky","Sunny","River"].map(name=>({name,stars:0,best:0,rounds:0})),turn:0,
      songs:[{id:"abcdefghi12",title:"Moon beat"}]}));
    w.console.info=()=>{};
    w.YT={Player:class{
      constructor(node,{events,videoId}){
        this.id=videoId;this.events=events;this.at=0;this.state=5;
        schedule(()=>events.onReady({target:this}),120);
      }
      getVideoData(){return {video_id:this.id,title:"Moon beat"}}
      getCurrentTime(){return this.state===1?(now-this.at)/1000:this.saved||0}
      getPlayerState(){return this.state}
      playVideo(){
        if(this.state===1)return;
        if(name==="menu-song-blocked"&&!blocked){blocked=true;return;}
        this.at=now-(this.saved||0)*1000;this.state=1;starts++;
        schedule(()=>this.events.onStateChange({target:this,data:1}),30);
      }
      pauseVideo(){this.saved=this.getCurrentTime();this.state=2}
      destroy(){this.state=-1}
    }};
  }
  const token="a".repeat(32),videoId="abcdefghij2";
  let sent;
  if(name==="phone")w.location.hash="#song="+token;
  if(name==="phone"||name==="approve"){
    w.fetch=async(url,opts)=>{
      const data=JSON.parse(opts?.body||"{}");
      if(data.action==="songSend")sent=data;
      const response={songPair:{token,png:"abcd"},songRead:{videoId,title:"Sky beat"}}[data.action]||{csrf:"mock"};
      return {ok:true,headers:{get:()=>"application/json"},json:async()=>response};
    };
  }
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
  if(name==="tracking"){
    const click=async label=>{
      const btn=[...d.querySelectorAll("button")].find(b=>b.textContent.includes(label));
      assert.ok(btn,label);btn.click();await flush();
    };
    await click("Parents");await click("Check my tracking");
    const lab=()=>find(".motion-lab");
    assert.ok(lab());
    const body=()=>{
      const p=pose();
      for(const i of [0,1])for(const [k,y] of [[13,.54],[15,.63],[23,.62],[25,.76],[31,.93]])
        p[k+i]={x:.5,y,visibility:.95};
      return p;
    };
    w.people=[body()];await flush();await flush();await flush();
    for(let n=0;n<4;n++){
      const p=body();
      p[15+n%2]={x:n%2?.328:.672,y:n<2?.225:.67,visibility:.95};
      w.people=[p];await flush();w.people=[body()];await flush();
    }
    assert.match(lab().textContent,/steps/);
    for(let i=0;i<160;i++){
      const p=body(),k=Math.floor(i/5)%2;
      p[27+k].y-=.08;p[25+k].y-=.05;
      w.people=[p];await tick();
    }
    assert.match(lab().textContent,/Tracking check complete/);
    assert.match(lab().textContent,/[89]\.\d of 10/);
    await click("Try again");assert.match(lab().textContent,/0 \/ 4/);
    await click("Camera off");assert.ok(!lab()&&find(".bb-home"));
    assert.equal(find("video").srcObject,null);
    w.close();console.log("tracking passed");return;
  }
  if(name==="phone"||name==="approve"){
    const click=async label=>{
      const button=[...d.querySelectorAll("button")].find(b=>b.textContent.includes(label));
      assert.ok(button,label);button.click();await flush();
    };
    const paste=async id=>{
      const input=find(".song-form input");
      Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,"value").set.call(input,"https://youtu.be/"+id);
      input.dispatchEvent(new w.Event("input",{bubbles:true}));await flush();
    };
    if(name==="phone"){
      await paste(videoId);await click("Send to game");
      assert.equal(sent.token,token);assert.equal(sent.videoId,videoId);
      assert.match(d.body.textContent,/Approve it/);
    }else{
      await click("Choose music");await click("Scan from phone");
      assert.ok(find(".song-pair img"));
      for(let i=0;i<10;i++)await flush();
      assert.equal(find(".song-item"),null);
      await click("Approve song");await click("♡");
      await click("YouTube song");await paste("zyxwvutsrq1");await click("Save & select");
      assert.equal(find(".song-item span").textContent,"Sky beat");
      assert.match(d.body.textContent,/Dance playlist · 2 songs/);
      await click("Pick adventure");assert.ok(find(".bb-atlas"));
    }
    assert.equal(streams,0);
    w.close();console.log(name,"passed");return;
  }
  if(name==="pets"||name==="reef"){
    const pets=name==="pets",friend=pets?"Snowdrop":"Sea turtle";
    const click=async label=>{
      const btn=[...d.querySelectorAll("button")].find(b=>b.textContent.includes(label));
      assert.ok(btn,label);btn.click();await flush();
    };
    await click("Adventures");await click(pets?"Pet Run":"Coral Reef");
    assert.equal(d.querySelectorAll(".friend-picker button").length,pets?5:4);
    await click(friend);await click(pets?"Start Pet Run":"Start Coral Reef");
    let playing=0;
    for(let frame=0;frame<15*65&&!find(".bb-end");frame++){
      const p=pose();
      if(pets&&frame>=65){
        for(let i=0;i<2;i++){
          const raised=Math.floor(frame/5)%2===i;
          for(const [k,y] of [[13,.48],[23,.6],[25,raised?.67:.76],[27,raised?.8:.9],[31,raised?.83:.93]])
            p[k+i]={...p[k+i],visibility:.95,y};
        }
      }
      if(frame===60&&pets)assert.ok(find(".bb-fit"),"cropped setup stays blocked");
      if(find(".adventure-meter")){
        playing++;
        assert.ok(find(".adventure-meter").textContent.includes(friend));
        p[15].y=p[16].y=.63;
        if(playing<55)for(const k of [25,26,27,28,31,32])p[k].y=p[k%2===0?k:k+1].y;
        if(pets&&playing===50)assert.match(find(".course-stats").textContent,/0:40/);
        if(playing%20===1)p[15].y=.15;
        if(pets&&playing>110){
          p[31].visibility=p[32].visibility=.1;
          for(const i of [0,1]){
            p[25+i].y=.76-(Math.floor((frame+1)/5)%2===i?.022:0);
            p[27+i].y=.90-(Math.floor(frame/5)%2===i?.029:0);
          }
        }
        if(pets&&playing%15===3)p[15].visibility=.1;
        if(pets&&playing%15===8)p[27].visibility=.1;
        if(pets&&playing>80&&playing<98){w.people=[];await tick();assert.ok(find(".adventure-meter"));continue;}
      }
      w.people=[p];await tick();
    }
    assert.ok(find(".bb-end"),d.body.textContent.slice(0,300));
    assert.ok(playing>=590);
    if(pets)assert.ok(JSON.parse(w.localStorage.getItem("bodybeat.family.v1")).players[0].best>0);
    w.close();console.log(name,"passed");return;
  }
  if(menu)find(".camera-start").click();
  else if(dance)find(".bb-start .go").click();
  else{
    find(".featured-ride").click();
    await flush();
    find(".launch-detail .go").click();
  }
  const start=now,courseLog=[],waits={};
  let last="",since=now,round=0,returning=false,splitHint=false;
  d.addEventListener("click",()=>assert.fail("unexpected click"));
  // Script poses in camera frames, then read the UI like a child would.
  // Include long holds, a wrong choice, Back, and the other player waving.
  let queue=[],menus=0;
  function sequence(){
    menus++;
    const moves=[];
    const add=(pose,n,lane=0)=>{for(let i=0;i<n;i++)moves.push([pose,lane]);};
    const act=(pose,lane=0)=>{add("down",6,lane);add(pose,pose==="pick"?29:pose==="back"?24:16,lane);};
    if(name==="menu-break"&&menus===1){
      add("pair",33);add("alone",82);
    }
    add("join",33);
    if(menus===1){
      act("right");act("pick");act("back");act("pick");act("left");
    }
    if(menus>1)act("pick");
    act("pick");
    if(duo){
      if(menus===1)act("right",1);
      act("pick",1);act("pick",1);
    }
    if(name.startsWith("menu-song")){
      if(menus===1)act("right");
      act("pick");
    }
    if(menus===1)act("right");
    act("pick");
    return moves;
  }
  // A longer confirmation dwell can put the 15-minute boundary on
  // results. Require the next round to actually start within ten seconds.
  const durationFrames=15*(name==="menu-song-blocked"?910:900);
  for(let frame=0;frame<durationFrames+150;frame++){
    if(frame>=durationFrames&&last==="playing")break;
    const time=(now-start)/1000;
    const status=find(".motion-menu")?"menu":find(".bb-end")?"result":find(".bb-return")?"return":find(".bb-fit")?"setup":
      find(".countdown-overlay")?"countdown":find(".adventure-meter,#hud")?"playing":find(".bb-home")?"home":"loading";
    if(last!==status){
      if(status==="menu")queue=sequence();
      if(last==="result")round++;
      if(status==="return")returning=true;
      if(returning&&status==="countdown"){
        assert.match(find(".countdown-overlay.returning .countdown-sub").textContent,/✓ (Both players|Back) in view/);
      }
      since=now;last=status;
      if(status==="playing"){
        const title=dance?"Dance":find(".adventure-meter strong").textContent;
        if(!returning)courseLog.push([Math.round(time),title]);
        returning=false;
      }
    }
    const age=(now-since)/1000;
    waits[status]=(waits[status]||0)+1;
    if(status==="result"&&find(".bb-vote").textContent.includes("Pick the same move"))splitHint=true;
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
        if(menu&&round===0)hands(.55,.17);
        else p[split!==replay?15:16].y=.19;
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
    if(status==="menu"){
      assert.ok(queue.length,"stuck in "+find(".motion-menu").textContent);
      const [gesture,lane]=queue.shift();

      if(gesture==="pair"||gesture==="alone"){
        people[0]=pose(.26,.075);
        if(gesture==="pair")people.push(pose(.74,.075));
        for(const p of people){
          p[15].y=p[16].y=gesture==="pair"?.17:.66;
        }
      }
      if(name!=="menu-unlocked"&&find("[data-stage=rider]")){
        assert.doesNotMatch(find(".motion-deck").textContent,/Lollipop|Midnight|Fawn/);
      }
      for(const [i,p] of people.entries()){
        if(gesture==="pair"||gesture==="alone")continue;
        if(name==="menu-cropped"&&gesture==="down"){
          for(const k of [15,16])p[k].visibility=0;
          for(const k of [13,14])p[k]={x:p[k+2].x,y:.6,visibility:.88};
        }
        if(gesture==="join"||i===lane&&gesture==="pick")p[15].y=p[16].y=.17;
        else if(gesture==="back"&&i===lane){
          p[15].x+=.12;p[16].x-=.12;p[15].y=p[16].y=name==="menu-cropped"?.51:.46;
        }else if(i===lane&&gesture==="left"||i!==lane)p[15].y=.16;
        else if(i===lane&&gesture==="right")p[16].y=.17;
      }
    }
    if(name==="menu-jitter"&&status==="menu"&&frame%9===0)people[0][15].visibility=0;
    w.people=time>32&&time<34?[]:people;
    await tick();
  }
  const family=JSON.parse(w.localStorage.getItem("bodybeat.family.v1"));
  const seconds=Object.fromEntries(Object.entries(waits).map(([k,v])=>[k,Math.round(v/15)]));
  const rounds=family?.players.map(p=>p.rounds);
  console.log({name,seconds,streams,rounds,end:last});
  w.close();
  assert.equal(streams,1);
  assert.ok(seconds.playing>750);
  if(menu){
    assert.equal(last,"playing");
    assert.equal(menus,2);
    if(name.startsWith("menu-song")){
      assert.equal(family.players[1].song,"abcdefghi12");
      if(name==="menu-song-blocked")assert.ok(blocked&&seconds.loading>=10);
      assert.ok(starts>=17,"custom music actually played each round");
    }
    assert.equal(family.turn,1);
    assert.equal(family.players[1].mount,name==="menu-unlocked"?"Midnight":"Blossom");
    assert.equal(courseLog[0][1],"Space Patrol");
    assert.equal(courseLog[1][1],"Unicorn Ride");
    assert.equal(rounds[2],0);
    assert.ok(rounds[1]>=18);
    if(duo){
      assert.equal(family.second,0);
      assert.ok(rounds[0]>=18);
      assert.equal(family.players[0].mount,"Rainbow");
    }
    return;
  }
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
  const cases=["tracking","pets","reef","phone","approve","solo","duo","left","right","newbie","split","dance","menu","menu-duo","menu-cropped","menu-break","menu-unlocked","menu-jitter","menu-song","menu-song-blocked"];
  for(const name of process.argv.length>2?process.argv.slice(2):cases){
    assert.ok(cases.includes(name));
    await run(name);
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
