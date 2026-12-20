import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

test("BodyBeat starts with synthetic landmarks, pauses and returns home",async({page})=>{
  test.setTimeout(150000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const bundle=await build({
    absWorkingDir:fileURLToPath(new URL("../bodybeat/",import.meta.url)),
    entryPoints:["src/main.jsx"],outdir:"fixture",write:false,jsx:"automatic",bundle:true,
    define:{"process.env.NODE_ENV":'"production"'},
    plugins:[{name:"synthetic-pose",setup(b){
      b.onResolve({filter:/^@mediapipe\//},({path})=>path.includes("?url")?
        {path,namespace:"mock-url"}:{path:fileURLToPath(new URL("../bodybeat/tests/mockCamera.js",import.meta.url))});
      b.onLoad({filter:/.*/,namespace:"mock-url"},()=>({contents:'export default ""'}));
    }}]
  });
  await page.route("**/bodybeat-qa",r=>r.fulfill({contentType:"text/html",body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div>'}));
  await page.route("**/static/labs/bodybeat/art/*",r=>{
    const name=new URL(r.request().url()).pathname.split("/").pop();
    return r.fulfill({path:fileURLToPath(new URL("../bodybeat/public/art/"+name,import.meta.url))});
  });
  await page.goto("/bodybeat-qa");
  await page.addStyleTag({content:bundle.outputFiles.find(f=>f.path.endsWith(".css")).text});
  await page.addScriptTag({content:bundle.outputFiles.find(f=>f.path.endsWith(".js")).text});
  const button=name=>page.getByRole("button",{name});
  await expect(page.getByText(/Shuffle · 10 songs/)).toBeVisible();
  await button(/Hands-free play/).click();
  const focus=page.locator(".motion-deck [data-move=pick] strong");
  const poseMenu=async(move,expected)=>{
    await page.evaluate(()=>{window.menuMove="down";});
    await expect(page.locator(".motion-status")).toContainText("Raise one hand");
    await page.evaluate(m=>{window.menuMove=m;},move);
    await expect(focus).toHaveText(expected);
  };
  await expect(focus).toHaveText("Sky",{timeout:10000});
  await poseMenu("right","Sunny");
  await poseMenu("pick","Rainbow");
  await poseMenu("right","Blossom");
  await poseMenu("pick","Unicorn Ride");
  const pickerFits=await page.locator(".motion-menu button").evaluateAll(nodes=>nodes.every(node=>{
    const b=node.getBoundingClientRect();
    return b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1;
  }));
  expect(pickerFits).toBe(true);
  await page.evaluate(()=>{window.menuMove="down";});
  await expect(page.locator(".motion-status")).toContainText("Raise one hand");
  await page.evaluate(()=>{window.menuMove="pick";});
  await expect(page.locator(".adventure-meter")).toContainText("Sunny",{timeout:12000});
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await expect(page.locator(".rider-tag")).toContainText("Sunny");
  await page.evaluate(()=>{window.menuMove=null;});
  await button(/Choose music/).click();
  await button(/Moonwalk/).click();
  await expect(page.getByText(/Moonwalk ·/)).toBeVisible();
  await button(/Choose music/).click();
  await button(/Shuffle · New song/).click();
  await button(/Play together/i).click();
  await expect(button(/Teamwork/)).toHaveAttribute("aria-pressed","true");
  await button(/Back/).click();
  await button(/Dance Along/).click();
  await button(/Beat Match/).click();
  await button(/Play now/i).click();
  await expect(page.locator("#hud")).toBeVisible({timeout:12000});
  await expect(page.locator(".guided-cue")).toBeVisible({timeout:7500});
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await expect(button(/Play now/i)).toBeVisible();
  await button(/Adventures/).click();
  for(const name of ["Lava Escape","Dinosaur Dash","Treasure Island","Coral Reef","Unicorn Ride","Adventure Marathon"]){
    await expect(button(new RegExp(name))).toBeVisible();
  }
  const fits=async selector=>{
    const sizes=await page.locator(selector).evaluateAll(nodes=>nodes.map(node=>{
      const box=node.getBoundingClientRect();
      return box.left>=-1&&box.right<=innerWidth+1&&box.width>0;
    }));
    expect(sizes.length).toBeGreaterThan(0);
    expect(sizes.every(Boolean)).toBe(true);
  };
  await fits(".bb-courses button");
  await button(/Sky Rescue/).click();
  await fits(".launch-scene button, .pick-grid button");
  await button(/Blossom/).click();
  await expect(button(/Blossom/)).toHaveAttribute("aria-pressed","true");
  await button(/^Start Sky Rescue/).click();
  await expect(page.locator(".mix-meter")).toContainText("Sky Rescue",{timeout:12000});
  await expect(page.locator(".guided-cue")).toContainText(/Lean left|Reach left/);
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await button(/Adventures/).click();
  await button(/Adventure Marathon/).click();
  await button(/^Start Adventure Marathon/).click();
  await expect(page.locator(".adventure-meter")).toContainText("1/6",{timeout:12000});
  await expect(page.locator(".guided-cue")).toContainText("March in place");
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await button(/My unicorns/).click();
  await expect(button(/Pinkbell/)).toBeDisabled();
  await expect(button(/Mystery/)).toBeDisabled();
  await expect(button(/Midnight/)).toBeDisabled();
  await expect(button(/Midnight/)).toContainText("220");
  await button(/Back/).click();
  await button(/Unicorn Ride/).click();
  await page.evaluate(()=>{window.cropSetupFeet=true;});
  await button(/^Start Unicorn Ride/).click();
  await expect(page.locator(".adventure-meter")).toContainText("Unicorn Ride",{timeout:12000});
  async function checkHud(){
    const bars=await page.locator(".course-stats,.course-controls,.adventure-meter,.ride-cue").evaluateAll(
      nodes=>nodes.map(node=>node.getBoundingClientRect().toJSON()));
    expect(bars).toHaveLength(4);
    for(const [i,a] of bars.entries())for(const b of bars.slice(i+1))
      expect(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom).toBe(true);
  }
  const confirmed=page.locator(".ride-cue.confirmed");
  await expect(confirmed).toContainText("Hold the reins");
  await checkHud();
  await expect(confirmed).toContainText("Hop or lift hands");
  await page.evaluate(()=>{window.cropSetupFeet=false;});
  await expect(confirmed).toContainText("Lean left");
  await expect(page.locator(".adventure-meter")).toContainText("★ 3 / 30");
  // A stopped camera and a player leaving mid-countdown must both keep
  // the round paused. A stable return needs no tap or replay of setup.
  await page.locator("video").first().evaluate(video=>video.pause());
  await expect(page.getByText("Waiting for camera")).toBeVisible();
  await page.locator("video").first().evaluate(video=>video.play());
  await expect(page.locator(".countdown-num")).toBeVisible();
  await page.evaluate(()=>{window.noPlayers=true;});
  await expect(page.getByText("Step back into view")).toBeVisible();
  await page.evaluate(()=>{window.noPlayers=false;});
  await expect(page.locator(".adventure-meter")).toContainText("Unicorn Ride",{timeout:9000});
  await expect(page.locator(".adventure-meter")).toContainText(/★ ([3-9]|[1-9]\d+) \/ 30/);
  await button(/Side view/).click();
  await button(/First person/).click();
  await button(/Chase view/).click();
  await expect(button(/Side view/)).toBeVisible();
  await button(/PAUSE/).click();
  await expect(page.getByText("Lower both hands",{exact:true})).toBeVisible();
  await page.evaluate(()=>{window.resumePose="down";});
  await expect(page.getByText("Hold both hands up to play")).toBeVisible();
  await page.evaluate(()=>{window.resumePose="up";});
  await expect(page.locator(".adventure-meter")).toContainText("Unicorn Ride",{timeout:6000});
  await page.evaluate(()=>{window.resumePose=null;});
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await button(/Adventures/).click();
  await button(/Space Patrol/).click();
  await button(/^Start Space Patrol/).click();
  await expect(page.getByText("Practice blast")).toBeVisible({timeout:8000});
  await expect(page.locator(".adventure-meter")).toContainText("Space Patrol",{timeout:14000});
  await expect(confirmed).toContainText("Spread arms to blast");
  await expect(confirmed).toContainText("Step left");
  await expect(confirmed).toContainText("Squat");
  await expect(confirmed).toContainText("Spread arms to blast");
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await button(/Ride campaign/).click();
  await expect(button(/Moon Palace/)).toBeDisabled();
  await button(/Practice riding/).click();
  await button(/^Start Riding school/).click();
  await expect(page.locator(".adventure-meter")).toContainText("Riding school",{timeout:12000});
  await expect(confirmed).toContainText("Hop or lift hands");
  await button(/^Reins$/).click();
  await expect(confirmed).toContainText("Hold the reins");
  await checkHud();
  await button(/^Done$/).click();
  const calls=[];
  await page.route("**/labs/voice/session",r=>r.fulfill({json:{csrf:"test"}}));
  await page.route("**/labs/bodybeat/coach",route=>{
    const data=route.request().postDataJSON();
    calls.push(data.action);
    if(data.action==="partyPack") return route.fulfill({json:{
      date:new Date().toISOString().slice(0,10),moves:["star","heart","reach_left","bolt_right",
      "reach_up","bolt_left","heart","star","star","reach_left","heart","bolt_left"]
    }});
    const map={version:1,revision:1,bpm:120,firstBeatSeconds:0,confidence:95,verified:true,
      beats:[0,500,1000],plays:4,moves:["reach_up","freeze","reach_left","reach_right"]};
    return route.fulfill({json:data.action==="mapLibrary"?{songs:[]}:{map}});
  });
  await page.route("**/iframe_api",r=>r.fulfill({contentType:"application/javascript",
    body:"window.YT={Player: class {destroy(){}}};window.onYouTubeIframeAPIReady()"}));
  await button(/Remix Rush/).click();
  await expect(page.getByText(/Today's AI choreography/)).toBeVisible();
  await button(/Neon Pop/).click();
  await expect(page.locator(".mix-meter")).toContainText("Neon Pop",{timeout:12000});
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await button(/Remix Rush/).click();
  await expect(page.getByText(/Today's AI choreography/)).toBeVisible();
  expect(calls.filter(a=>a==="partyPack")).toHaveLength(1);
  await button(/Back/).click();
  await button(/Choose music/i).click();
  await button(/YouTube, files/).click();
  await page.locator(".yt-url-input").fill("https://youtu.be/a1234567890");
  await expect(page.getByText(/120 BPM · Confirmed · AI dance/)).toBeVisible();
  expect(calls.filter(a=>a==="mapLookup")).toHaveLength(1);
  expect(calls).not.toContain("mapDance");
  expect(errors).toEqual([]);
});
