// At most one image in flight. Busy camera ticks are intentionally dropped.
// The render loop only consumes completed poses and never waits for the worker.
export function cameraFeed(video,worker,onFailure){
  let busy=false,closed=false,callback,timer,latest,previous,source,epoch=0,active=false;
  let sequence=0,pending,config={};
  let captures=0,dropped=0,lastPresented,slow=0;
  const rvfc=typeof video.requestVideoFrameCallback==="function";
  function fail(){
    if(closed)return;
    close();
    onFailure();
  }
  function close(){
    closed=true;
    clearTimeout(timer);
    if(rvfc)video.cancelVideoFrameCallback?.(callback);
    worker.terminate();
    latest=null;
  }
  function capture(now,meta){
    if(closed||!active)return;
    if(rvfc)callback=video.requestVideoFrameCallback(capture);
    if(video.readyState<2||!video.videoWidth||!video.srcObject)return;
    const stamp=meta?.mediaTime??video.currentTime;
    if(previous!=null&&stamp<=previous)return;
    previous=stamp;
    const count=meta?.presentedFrames;
    captures+=lastPresented!=null?Math.max(1,count-lastPresented):1;
    lastPresented=count;
    if(busy){dropped++;return;}
    busy=true;
    const id=epoch,seq=++sequence;
    pending={id,seq};
    const ms=performance.now();
    timer=setTimeout(fail,3000);
    const send=frame=>{
      if(closed||epoch!==id){
        frame.close();busy=false;clearTimeout(timer);return;
      }
      try{worker.postMessage({frame,ms,id,seq,mediaTime:stamp,...config},[frame]);}
      catch{frame.close();fail();}
    };
    try{
      if(typeof VideoFrame==="function")send(new VideoFrame(video,{timestamp:Math.round(ms*1000)}));
      else createImageBitmap(video).then(send,fail);
    }catch{fail();}
  }
  worker.onerror=fail;
  worker.onmessage=({data})=>{
    if(closed||!busy||!pending)return;
    if(!data.error&&(data.id!==pending.id||data.seq!=null&&data.seq!==pending.seq))return;
    pending=null;
    clearTimeout(timer);
    busy=false;
    if(data.error)return fail();
    if(data.id===epoch&&!closed){
      // Sustained stalls can produce a stream of unusable old poses even
      // though the camera itself is fine. Fail over before gameplay freezes.
      slow=data.cost>185?slow+1:0;
      if(slow>=5)return fail();
      if(latest)dropped++;
      latest={...data,arrival:performance.now(),captures,dropped};
    }
  };
  function stop(){
    if(!active)return;
    if(rvfc)video.cancelVideoFrameCallback?.(callback);
    epoch++;slow=0;active=false;latest=null;previous=undefined;lastPresented=undefined;
  }
  return {close,stop,read(options={}){
    config=options;
    if(source!==video.srcObject){stop();source=video.srcObject;}
    if(closed)return null;
    if(!active){
      active=true;
      if(rvfc)callback=video.requestVideoFrameCallback(capture);
    }
    if(!rvfc)capture();
    const result=latest;
    latest=null;
    return result;
  }};
}

export function openWorker(vision,options){
  const worker=new Worker(new URL("./pose.worker.js",import.meta.url));
  return new Promise((resolve,reject)=>{
    const fail=()=>{clearTimeout(timer);worker.terminate();reject(new Error("Vision worker unavailable"));};
    const timer=setTimeout(fail,15000);
    worker.onerror=fail;
    worker.onmessage=({data})=>{
      if(!data.ready)return fail();
      clearTimeout(timer);
      resolve(worker);
    };
    try{worker.postMessage({vision,options});}catch{fail();}
  });
}
