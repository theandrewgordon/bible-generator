// Adapt image transfer cost with a dead band. Never change camera coordinates.
export function tuneResolution(q,cost){
  q.average=q.average==null?cost:q.average*.9+cost*.1;
  q.samples=(q.samples||0)+1;
  if(q.samples<45)return;
  const sizes=[640,960,1280],i=sizes.indexOf(q.limit);
  const next=q.average>43?Math.max(0,i-1):q.average<19?Math.min(2,i+1):i;
  q.limit=sizes[next];q.samples=0;
}

// Give one actionable setup hint. Low light or cropped feet never block
// hands-only play or prevent an otherwise good calibration.
export function framingAdvice(light,lm,valid,needsFeet){
  if(!valid&&Number.isFinite(light)&&light<43)return "Turn on a light in front of you";
  if(valid&&needsFeet&&[27,28].some(i=>!(lm?.[i]?.visibility>.5)||lm[i].y>.99))
    return "Step back to show your feet, or lift hands to jump";
  return null;
}

// Sample the torso and outer strips in the same reduced-resolution image.
// No warning from an isolated bright frame, an empty scene or a stale stream.
export function roomLight(state,data,w,h,lm,ms){
  const torso=[11,12,23,24].map(i=>lm?.[i]);
  const valid=torso.every(p=>p?.visibility>.5);
  const cx=valid?torso.reduce((n,p)=>n+p.x,0)/4:.5;
  const half=valid?Math.max(.035,Math.abs(torso[0].x-torso[1].x)*.35):.1;
  let sum=0,n=0,mid=0,m=0,edge=0,e=0;
  for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){
    const k=(j*w+i)*4,y=(data[k]+2*data[k+1]+data[k+2])/4;
    n++;sum+=y;
    if(valid&&Math.abs(i/w-cx)<half&&j/h>torso[0].y&&j/h<torso[2].y){mid+=y;m++;}
    else if(i/w<.14||i/w>.86){edge+=y;e++;}
  }
  if(ms-state.last>800||!m||!e||mid/m>=95||edge/e-mid/m<60)state.since=null;
  if(m&&e&&mid/m<95&&edge/e-mid/m>=60)state.since??=ms;
  state.last=ms;
  return {light:sum/n,backlit:state.since!=null&&ms-state.since>=1000};
}

// Browsers without a worker can still give setup advice. Read at most twice
// per second and discard the pixels immediately after measuring the light.
export function setupLight(){
  let context,stream,state={},room={};
  return (video,lm,ms)=>{
    if(stream!==video.srcObject){stream=video.srcObject;state={};room={};}
    if(ms-state.last<500)return room;
    try{
      if(!context){
        const canvas=document.createElement("canvas");
        canvas.width=160;canvas.height=90;
        context=canvas.getContext("2d",{willReadFrequently:true});
      }
      context.drawImage(video,0,0,160,90);
      room=roomLight(state,context.getImageData(0,0,160,90).data,160,90,lm,ms);
    }catch{state.last=ms;room={};}
    return room;
  };
}
