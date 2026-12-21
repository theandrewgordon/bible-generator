// A colored cuff can stabilize a visible joint. Never create a pose, restore
// a missing joint, or change MediaPipe's confidence or player assignment.
const joints=[15,16,27,28];
function patch(data,w,h,x,y,r){
  const cx=Math.round(x),cy=Math.round(y);
  if(cx<r||cy<r||cx>=w-r||cy>=h-r)return null;
  const bins=new Uint16Array(12);
  const labels=new Int8Array((r*2+1)**2);
  let n=0,peak=0;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++,n++){
    const k=((cy+j)*w+cx+i)*4;
    const a=data[k],b=data[k+1],c=data[k+2];
    const hi=Math.max(a,b,c),d=hi-Math.min(a,b,c);
    if(hi<85||d<65||d<hi*.47)continue;
    const hue=hi===a?(b-c)/d:hi===b?2+(c-a)/d:4+(a-b)/d;
    const bin=(Math.round(hue*2)+12)%12;
    labels[n]=bin+1;
    if(++bins[bin]>bins[peak])peak=bin;
  }
  let sx=0,sy=0,count=0,edge=0;
  n=0;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const bin=labels[n++]-1;
    if(bin<0||Math.min(Math.abs(bin-peak),12-Math.abs(bin-peak))>1)continue;
    if(Math.abs(i)===r||Math.abs(j)===r)edge++;
    count++;sx+=i;sy+=j;
  }
  // Reject isolated pixels, broad clothing and patches crossing the window.
  if(count<Math.max(6,r*r*.13)||count>r*r*1.85||edge>r||Math.hypot(sx,sy)>count*r*.72)return null;
  return {x:cx+sx/count,y:cy+sy/count,hue:peak};
}

export function refineJoints(state,lm,pixels,w,h,ms){
  const span=Math.abs(lm?.[11]?.x-lm?.[12]?.x)*w;
  if(!lm||!(span>=12)||![11,12].every(i=>lm[i]?.visibility>.55)){
    state.points={};return lm;
  }
  if(!state.points||ms-state.ms>180||ms<=state.ms)state.points={};
  state.ms=ms;
  const r=Math.max(4,Math.min(16,Math.round(span*.19)));
  const matches=[];
  for(const i of joints){
    const p=lm[i],old=state.points[i];
    delete state.points[i];
    if(!(p?.visibility>.55))continue;
    const x=p.x*w,y=p.y*h;
    const dot=patch(pixels,w,h,x,y,r);
    if(!dot)continue;
    const dx=x-dot.x,dy=y-dot.y;
    const difference=old?Math.abs(old.hue-dot.hue):12;
    const follow=old&&Math.min(difference,12-difference)<=1&&
      Math.hypot(dot.x-old.x,dot.y-old.y)<span*.68&&Math.hypot(dx-old.dx,dy-old.dy)<r*.83;
    const start=follow?old.start:{x,y,bx:dot.x,by:dot.y};
    const moved=Math.hypot(x-start.x,y-start.y)>r&&Math.hypot(dot.x-start.bx,dot.y-start.by)>r;
    const match=state.points[i]={...dot,start,i,frames:follow?old.frames+1:1,
      moving:moved||!!(follow&&old.moving),dx:follow?.86*old.dx+.14*dx:dx,dy:follow?.86*old.dy+.14*dy:dy};
    if(match.frames>=4&&match.moving)matches.push(match);
  }
  if(!matches.some(a=>matches.some(b=>Math.abs(a.hue-b.hue)>1&&Math.abs(a.hue-b.hue)<11)))return lm;
  const result=lm.slice();
  for(const m of matches){
    const p=lm[m.i];
    result[m.i]={...p,x:p.x*.35+(m.x+m.dx)/w*.65,y:p.y*.35+(m.y+m.dy)/h*.65};
  }
  return result;
}

// One local, reduced-resolution sample for both players. No frame history,
// network, or persistent calibration. Fall back immediately on readback errors.
export function colorAssist(){
  let ctx,stream,last=0,states=[],failed=false;
  return (video,poses,ms)=>{
    if(video?.srcObject!==stream){
      stream=video?.srcObject;ctx=null;states=[];failed=false;last=0;
    }
    if(!poses.some(Boolean)){states=[];return poses;}
    if(!stream||failed||ms-last<15)return poses;
    last=ms;
    try{
      if(!ctx){
        const canvas=document.createElement("canvas");
        canvas.width=320;canvas.height=Math.min(480,Math.round(320*video.videoHeight/video.videoWidth));
        ctx=canvas.getContext("2d",{willReadFrequently:true,alpha:false});
      }
      const {width:w,height:h}=ctx.canvas;
      ctx.drawImage(video,0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h).data;
      return poses.map((lm,i)=>refineJoints(states[i]??={},lm,pixels,w,h,ms));
    }catch{
      failed=true;ctx=null;states=[];return poses;
    }
  };
}
