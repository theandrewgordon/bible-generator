import {pose} from "./testPose.js";
export const PoseLandmarker={
  async createFromOptions(){
    return {close(){},detectForVideo(){
      if(window.noPlayers)return {landmarks:[]};
      const p=pose();
      if(document.querySelector(".motion-deck")){
        p[15].y=window.menuMove==="pick"||window.menuMove==="left"?.18:.66;
        p[16].y=window.menuMove==="pick"||window.menuMove==="right"?.18:.66;
      }
      if(document.querySelector("#hud")){
        p[15].x=.72;
        p[15].y=.43;
      }
      const cue=document.querySelector(".ride-cue")?.textContent||"";
      if(cue.includes("Hold the reins")){
        p[15].x=.54;p[16].x=.46;
        p[15].y=p[16].y=.56;
      }else if(cue.includes("Hop or lift hands")){
        // A hop with the rider's hands below the shoulders.
        p[15].y=p[16].y=.68;
        for(const k of [0,11,12,15,16,27,28])p[k].y-=.1;
      }else if(cue.includes("Lean left"))p[0].x=.58;
      if(document.querySelector(".gun-bar")||document.querySelector(".bb-fit strong")?.textContent==="Practice blast"){
        const fire=document.body.textContent.includes("Spread arms wide!")||
          (cue.includes("Spread arms to blast")&&!cue.includes("✓")&&document.querySelector(".gun-bar .armed"));
        p[15].x=fire?.76:.54;p[16].x=fire?.24:.46;
        p[15].y=p[16].y=.44;
        if(cue.includes("Step left"))for(const i of [0,11,12])p[i].x+=.08;
        if(cue.includes("Squat"))for(const i of [0,11,12])p[i].y+=.12;
      }
      if(window.cropSetupFeet&&document.querySelector(".bb-fit")){
        p[27].visibility=p[28].visibility=0;
      }
      if(window.resumePose)p[15].y=p[16].y=window.resumePose==="down"?.65:.17;
      return {landmarks:[p]};
    }};
  }
};
Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{
  async getUserMedia(){
    const canvas=document.createElement("canvas");
    canvas.width=1280;canvas.height=720;
    const ctx=canvas.getContext("2d");
    const stream=canvas.captureStream(30);
    const id=setInterval(()=>{
      ctx.fillStyle="#2e3866";
      ctx.fillRect(0,0,1280,720);
      if(!stream.active)clearInterval(id);
    },33);
    return stream;
  }
}});
