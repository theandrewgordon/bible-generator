import {pose} from "./testPose.js";
export const PoseLandmarker={
  async createFromOptions(){
    return {close(){},detectForVideo(){
      const p=pose();
      if(document.querySelector("#hud")){
        p[15].x=.72;
        p[15].y=.43;
      }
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
