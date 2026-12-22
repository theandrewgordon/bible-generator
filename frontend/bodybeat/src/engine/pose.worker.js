import {PoseLandmarker} from "@mediapipe/tasks-vision";
import {refinePeople} from "./colorAssist.js";
import {tuneResolution,roomLight} from "./motionQuality.js";

let detector,delegate,canvas,context,small,states=[];
let quality={limit:960},lighting={},epoch,capacity=2,room={};
self.onmessage=async({data})=>{
  const {frame,ms,id,options,vision}=data;
  try{
    if(options){
      const hardware=new OffscreenCanvas(1,1).getContext("webgl2",{failIfMajorPerformanceCaveat:true});
      const renderer=hardware?.getExtension("WEBGL_debug_renderer_info");
      const software=renderer&&/SwiftShader|llvmpipe|software/i.test(hardware.getParameter(renderer.UNMASKED_RENDERER_WEBGL));
      hardware?.getExtension("WEBGL_lose_context")?.loseContext();
      const useGPU=hardware&&!software&&options.baseOptions.delegate!=="CPU";
      for(delegate of useGPU?["GPU","CPU"]:["CPU"]){
        try{
          detector=await PoseLandmarker.createFromOptions(vision,{
            ...options,baseOptions:{...options.baseOptions,delegate},canvas:new OffscreenCanvas(1,1)
          });
          break;
        }catch{if(delegate==="CPU")throw new Error("No detector");}
      }
      self.postMessage({ready:true});
      return;
    }
    if(epoch!==id){
      epoch=id;states=[];lighting={};room={};quality={limit:960};
    }
    if(data.capacity&&capacity!==data.capacity){
      await detector.setOptions({numPoses:data.capacity});
      capacity=data.capacity;states=[];
    }
    const start=performance.now();
    const width=frame.displayWidth||frame.width,height=frame.displayHeight||frame.height;
    const scale=Math.min(1,(data.limit||quality.limit)/Math.max(width,height));
    const w=Math.round(width*scale),h=Math.round(height*scale);
    if(canvas?.width!==w||canvas.height!==h){
      canvas=new OffscreenCanvas(w,h);
      context=canvas.getContext("2d",{alpha:false});
    }
    context.drawImage(frame,0,0,w,h);
    let {landmarks}=detector.detectForVideo(canvas,ms);
    // Inspect the same image as the pose, never a later video frame.
    const pixelStart=performance.now();
    let cuffFixes=0;
    if(data.cuffs||data.setup&&(lighting.last==null||ms-lighting.last>=500)){
      const sh=Math.min(480,Math.round(320*h/w));
      if(small?.canvas.height!==sh)small=new OffscreenCanvas(320,sh).getContext("2d",{willReadFrequently:true});
      small.drawImage(canvas,0,0,320,sh);
      const pixels=small.getImageData(0,0,320,sh).data;
      if(data.setup)room=roomLight(lighting,pixels,320,sh,landmarks[0],ms);
      if(data.cuffs){
        landmarks=refinePeople(states,landmarks,pixels,320,sh,ms);
        cuffFixes=states.filter(s=>s?.corrected).length;
      }
    }
    if(!data.cuffs&&states.length)states=[];
    const pixelsMs=performance.now()-pixelStart;
    const cost=performance.now()-start;
    tuneResolution(quality,cost);
    self.postMessage({id,ms,seq:data.seq,mediaTime:data.mediaTime,landmarks,cuffFixes,...room,pixelsMs,cost,mode:"Worker "+delegate,width:w,height:h});
  }catch{self.postMessage({error:true});}
  finally{frame?.close();}
};
