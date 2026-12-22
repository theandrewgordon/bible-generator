import {PoseLandmarker} from "@mediapipe/tasks-vision";
import {refinePeople} from "./colorAssist.js";
import {tuneResolution} from "./motionQuality.js";

let detector,delegate,canvas,context,small,states=[];
const quality={limit:960};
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
    const start=performance.now();
    const width=frame.displayWidth||frame.width,height=frame.displayHeight||frame.height;
    const scale=Math.min(1,quality.limit/Math.max(width,height));
    const w=Math.round(width*scale),h=Math.round(height*scale);
    if(canvas?.width!==w||canvas.height!==h){
      canvas=new OffscreenCanvas(w,h);
      context=canvas.getContext("2d",{alpha:false});
    }
    context.drawImage(frame,0,0,w,h);
    let {landmarks}=detector.detectForVideo(canvas,ms);
    // Inspect the same image as the pose, never a later video frame.
    const sh=Math.min(480,Math.round(320*h/w));
    if(small?.canvas.height!==sh)small=new OffscreenCanvas(320,sh).getContext("2d",{willReadFrequently:true});
    small.drawImage(canvas,0,0,320,sh);
    const pixels=small.getImageData(0,0,320,sh).data;
    let light=0,n=0;
    for(let i=0;i<pixels.length;i+=124){light+=(pixels[i]+2*pixels[i+1]+pixels[i+2])/4;n++;}
    landmarks=refinePeople(states,landmarks,pixels,320,sh,ms);
    const cuffFixes=states.filter(s=>s?.corrected).length;
    const cost=performance.now()-start;
    tuneResolution(quality,cost);
    self.postMessage({id,ms,landmarks,cuffFixes,light:light/n,cost,mode:"Worker "+delegate,width:w,height:h});
  }catch{self.postMessage({error:true});}
  finally{frame?.close();}
};
