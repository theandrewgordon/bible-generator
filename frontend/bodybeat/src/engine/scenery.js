import {encounterAt,steering} from "./encounter.js";

const images={};
export function loadCourseArt(){
  if(typeof Image==="undefined")return;
  for(const id of ["lands","items","pov","pony","herd","stable"]){
    if(images[id])continue;
    const image=images[id]=new Image();
    image.onerror=()=>{delete images[id];};
    image.src="/static/labs/bodybeat/art/"+id+(id==="lands"?".jpg":".png");
  }
}
// Trimmed bounds in the artists' atlas. Bottom anchors keep the hooves planted.
const gait=[[3,25,136,83],[142,23,136,91],[281,25,138,89],
  [2,163,136,89],[139,159,137,92],[281,155,138,86],
  [3,291,125,114],[139,284,128,88],[278,291,135,105]];
const cockpit=[[0,39,270,78],[271,39,269,78],[0,143,270,88],
  [271,118,269,113],[0,238,270,121],[271,233,269,126]];
const heroes=[0,12,3,5,7];
const loot=[12,10,14,13,15,11];
const hazards=[[1,2],[2,10],[4,2],[6,4],[8,10],[9,10]];
const colors=["#36c8ff","#ff551d","#70cf32","#13dacd","#3673ed","#fd66be"];
const spectrum=["#ff4587","#ffa746","#ffe95e","#4debb9","#48b5ff","#986af9"];
export function obstacleArt(world,event,type){
  if(type==="collect")return loot[world];
  if(world===5 && type==="jump")return 9;
  if(type==="duck")return [1,2,4,6,8,1][world];
  return hazards[world][type==="dodge"?0:1];
}
function sprite(c,key,id,x,base,width){
  const img=images[key];
  if(!img?.naturalWidth)return false;
  const [left,top,w,h]=key==="herd"?[140*(id%3),140*Math.floor(id/3),140,140]:
    key==="stable"?[210*(id%2),210*Math.floor(id/2),210,206]:
    key==="pony"?gait[id]:key==="pov"?cockpit[id]:
    [105*(id%4),105*Math.floor(id/4),105,105];
  const scale=img.naturalWidth/(key==="pov"?540:420);
  c.drawImage(img,left*scale,top*scale,w*scale,h*scale,x-width/2,base-width*h/w,width,width*h/w);
  return true;
}
function oval(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill();
}
function quad(c,x,y,r,b,x2,y2,r2,b2,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(r,b);c.lineTo(r2,b2);c.lineTo(x2,y2);c.closePath();c.fill();
}
function burst(c,x,y,size,phase){
  if(phase<0||phase>=1)return;
  c.save();c.globalAlpha=1-phase*phase;
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    const d=size*(.12+phase*(i%2?.6:1));
    const a=x+d*Math.cos(angle),b=y+d*Math.sin(angle),r=size*(1-phase)*.085;
    if(i%3===0)sprite(c,"items",11,a,b+r,3*r);
    else{oval(c,a,b,r,.24*r,"white");oval(c,a,b,.24*r,r,"#fff297");}
  }
  c.restore();
}
function backdrop(c,id,w,h,t,calm,lift){
  const img=images.lands;
  c.fillStyle=colors[id];c.fillRect(0,0,w,h);
  if(!img?.naturalWidth)return;
  const sw=img.naturalWidth/2,sh=img.naturalHeight/3;
  const zoom=Math.max(w/(sw-10),h/(sh-10))*1.12;
  const dx=(sw-10-w/zoom)*(.5+(calm?0:.35*Math.sin(t*.32)));
  const dy=(sh-10-h/zoom)*(.5-lift);
  c.drawImage(img,sw*(id%2)+5+dx,sh*Math.floor(id/2)+5+dy,w/zoom,h/zoom,0,0,w,h);
}
// Project road stripes and paired rail lights from a single vanishing point.
function runway(c,id,w,h,t,horizon,turn,side){
  const x=w*(.5+turn),y=horizon*h,extent=h-y;
  const paint=(a,b,color)=>{
    if(side){c.fillStyle=color;c.fillRect(0,y+a*extent,w,(b-a)*extent+1);}
    else quad(c,x+a*w*.055,y,x+b*w*.055,y,w*(.5+a*.68+turn),h,w*(.5+b*.68+turn),h,color);
  };
  c.save();c.globalAlpha=id===5?.84:.55;
  if(id===5)spectrum.forEach((color,i)=>paint(side?i/6:i/3-1,side?(i+1)/6:(i+1)/3-1,color));
  else paint(side?0:-1,1,colors[id]);
  c.globalAlpha=1;
  for(const a of side?[0,.64]:[-1,.96])paint(a,a+.04,"#fffff6");
  if(!side){
    paint(-.92,.92,"#ffffff29");
    // A translucent fade ties the far end of the track into the scenery.
    const sheen=c.createLinearGradient(0,y,0,h);
    sheen.addColorStop(0,"#fff9ecbb");sheen.addColorStop(.48,"#ffffff00");sheen.addColorStop(1,"#23084b44");
    paint(-1,1,sheen);
  }
  for(let i=0;i<14;i++){
    const f=((i+t*5)%14)/14,z=f*f;
    const r=(.002+.009*z)*h;
    if(side)oval(c,(1-f)*w,y+.04*extent,r*2,r,"#ffffdd");
    else{
      const d=(.055+.625*z)*w;
      for(const sign of [-1,1]){
        oval(c,x+sign*d,y+z*extent,r*2,r*2,"#fff99d60");
        oval(c,x+sign*d,y+z*extent,r,r,"#ffffe8");
      }
    }
  }
  c.restore();
}
function drawItem(c,id,x,y,size,miss,gold){
  c.save();
  if(miss)c.globalAlpha=.39;
  if(gold)oval(c,x,y-size*.5,size*.55,size*.55,"#ffdf4677");
  if(!sprite(c,"items",id,x,y,size)){
    oval(c,x,y-size*.5,size*.45,size*.45,"#ffffff");
    oval(c,x,y-size*.5,size*.4,size*.4,"#ff4d74");
  }
  if(id===9&&!miss)sprite(c,"items",11,x,y-size*.84,size*.33);
  c.restore();
}
function sideCourse(c,w,h,id,t,events,action,calm,mount){
  const base=.81*h,x=.29*w,unit=Math.min(.205*w,.36*h);
  const lift=action?.lift||0;
  backdrop(c,id,w,h,t,calm,0);
  runway(c,id,w,h,calm?0:t,.81,0,true);
  oval(c,x,base,unit*(.42-.42*lift),unit*.05,"#29134366");
  for(const e of events){
    if(id===5&&e.type==="dodge"){
      for(let i=1;i>=0;i--){
        const px=w*e.x+unit*i*.52;
        const py=base+h*(e.name.endsWith("left")?.067:-.24)-i*.026*h;
        sprite(c,"pony",calm?0:Math.floor(t*12+i*3)%6,px,py,unit*.68);
      }
      continue;
    }
    const size=Math.min(w*.15,h*(e.type==="collect"?.15:.195));
    const offset=e.type==="duck"?-.26:e.type==="dodge"?(e.name.endsWith("left")?.075:-.224):e.type==="collect"?-.1:.018;
    if(e.type==="collect"&&e.hit&&e.dt>.46)continue;
    drawItem(c,obstacleArt(id,e,e.type),w*e.x,base+h*offset,size,!e.hit&&e.dt>.19,e.gold);
  }
  const jump=action?.type==="jump";
  const pose=jump?(action.u<.3?6:action.u<.7?7:8):calm?0:Math.floor(t*12)%6;
  const y=base-lift*h+(calm||id===5?0:Math.sin(t*9)*h*.012);
  if(!calm)for(let i=0;i<7;i++){
    const f=(i/7+t*1.5)%1;
    oval(c,x-unit*(.32+f*.52),y-unit*(.24+.12*Math.sin(i*5+f*4)),unit*.037*(1-f),unit*.037*(1-f),spectrum[i%6]);
  }
  if(id===5){
    c.save();
    if(mount)c.filter=["none","sepia(1) hue-rotate(270deg) saturate(5)","sepia(1) hue-rotate(155deg) saturate(5)","sepia(1) hue-rotate(225deg) saturate(6)","sepia(1) hue-rotate(315deg) saturate(8)"][mount];
    sprite(c,"pony",pose,x,y,unit);
    c.restore();
  }
  else sprite(c,"items",heroes[id],x,y,unit);
  if(action&&!calm)burst(c,x,y-.12*h,h*.24,(action.dt-.42)*1.8);
}
// The herd runs in three lanes. Leave the requested lane open for the player.
export function herdLanes(move){
  return move.endsWith("left")?[0,1]:[-1,0];
}
function runner(c,t,x,y,size,coat,calm){
  const phase=calm?0:t*3.25+coat*.35;
  const frame=coat*3+Math.floor(phase*3)%3;
  oval(c,x,y,size*.39,size*.055,"#39216855");
  sprite(c,"herd",frame,x-size*.16,y+size*.024,size);
}
// Use the actual runway edges at each animal's hooves, including on turns.
// The sprite's tail extends farther left than its hooves.
export function lanePoint(w,h,horizon,turn,z,lane,size){
  const half=w*(.055+.625*z);
  const room=Math.max(0,half*.94-.66*size);
  return {x:w*(.5+turn)+lane*room,y:h*(horizon+(1-horizon)*z)};
}
function pack(c,w,h,t,horizon,turn,calm){
  for(let i=0;i<8;i++){
    const sign=i%2?1:-1;
    const z=.06+.039*i+(calm?0:.014*Math.sin(t*1.63+i));
    const size=Math.min(h,w)*(.047+z*.31);
    const {x,y}=lanePoint(w,h,horizon,turn,z,sign*(.72+.1*(i%3)),size);
    runner(c,t+i*.43,x,y,size,i%3,calm);
  }
}
function passHerd(c,e,w,h,t,horizon,turn,z,calm){
  const size=Math.min(h*.44,w*.32)*(.19+z);
  const point=slot=>lanePoint(w,h,horizon,turn,z,slot*.84,size);
  const lanes=herdLanes(e.name);
  if(e.dt<.1){
    const {x,y}=point(lanes[0]===0?-1:1);
    const r=size*.34;
    oval(c,x,y,r,r*.29,"#49ffebaa");
    oval(c,x,y,r*.69,r*.14,"#ffffff");
  }
  c.save();
  if(!e.hit&&e.dt>.02)c.globalAlpha=.36;
  lanes.forEach((slot,i)=>{
    const {x,y}=point(slot);
    runner(c,t+i*.3,x,y,size,(e.beat/4+i)%3,calm);
  });
  c.restore();
}
function ride(c,w,h,id,t,events,action,calm,mount,lean){
  const lift=action?.lift||0;
  const dodge=action?.type==="dodge"?action.arc:0;
  const turn=(lift>0?1:-1)*dodge*.31-lean*.075*(1-dodge);
  const horizon=.49+(action?.type==="dodge"?0:lift)*(calm?.16:.39);
  backdrop(c,id,w,h,t,calm,lift);
  runway(c,id,w,h,calm?0:t,horizon,turn,false);
  if(id===5)pack(c,w,h,t,horizon,turn,calm);
  for(const e of [...events].reverse()){
    const caught=e.hit&&e.type==="collect";
    if(caught&&e.dt>.36)continue;
    const f=Math.max(0,(1.12-e.x)/.83);
    const z=f*f*f;
    if(id===5&&e.type==="dodge"){
      passHerd(c,e,w,h,t,horizon,turn,z,calm);
      continue;
    }
    const size=Math.min(h*.85,w*.83)*(.11+z*(e.type==="collect"?.37:.63));
    const x=w*(.5+turn);
    const y=h*(horizon+.52*z+(e.type==="jump"?lift*1.1*z:e.type==="duck"?-z*(.26+.64*e.arc):e.type==="collect"?-.16*z:0));
    drawItem(c,obstacleArt(id,e,e.type),x,y,size,!e.hit&&e.dt>.05,e.gold);
  }
  const width=Math.min(.98*w,h*[1.19,1.34,1.25,1,.95,.62][id]);
  const bob=calm?0:h*.009*Math.sin(t*(id===5?14:7));
  c.save();
  c.translate(w*(.5+.049*lean),h*1.025+bob-Math.max(0,lift)*.14*h);
  if(!calm)c.rotate(turn*.23+lean*.12);
  if(id!==5||!mount||!sprite(c,"stable",mount-1,0,h*.028,Math.min(w*.68,h*.36)))
    sprite(c,"pov",id,0,id===5?h*.012:h*.055,width);
  c.restore();
  if(action&&!calm)burst(c,w*.5,h*.58,h*.38,(action.dt-.34)*1.6);
}
export function drawFlight(c,w,h,time,g,calm,video,side=false,mount=0){
  const id=g.world??0,indices=g.activePlayerIndices?.length?g.activePlayerIndices:[0];
  const width=w/indices.length;
  indices.forEach((i,lane)=>{
    c.save();c.translate(width*lane,0);c.beginPath();c.rect(0,0,width,h);c.clip();
    const events=(g.players[i].encounters||[]).filter(e=>e.world===id)
      .map(e=>({...e,...encounterAt(e,time)})).filter(e=>e.visible);
    const action=events.find(e=>e.hit&&e.arc>0);
    (side?sideCourse:ride)(c,width,h,id,time,events,action,calm,Array.isArray(mount)?mount[i]:mount,steering(g.players[i],w));
    c.restore();
  });
  if(indices.length>1){c.fillStyle="white";c.fillRect(width-2,0,4,h);}
  if(video?.readyState>=2&&video.videoWidth){
    const vw=Math.min(w*.245,h*.41),vh=vw*video.videoHeight/video.videoWidth;
    c.save();c.translate(vw+h*.022,h*.978-vh);c.scale(-1,1);
    c.beginPath();c.roundRect(0,0,vw,vh,h*.022);c.clip();
    c.drawImage(video,0,0,vw,vh);
    c.strokeStyle="white";c.lineWidth=h*.009;c.stroke();
    // Landmarks already use mirrored screen coordinates.
    c.translate(vw,0);c.scale(-1,1);
    for(const i of indices){
      const player=g.players[i];
      const lm=player.smoothedLandmarks;
      const color=i?"#ff87dd":"#50ffcb";
      for(const key of ["nose","left_hand","right_hand"]){
        const pt=lm?.[key];
        if(!pt?.visible)continue;
        const x=pt.x*vw/w,y=pt.y*vh/h,r=vh*(key==="nose"?.028:.04);
        oval(c,x,y,r*1.3,r*1.3,"#181635");
        oval(c,x,y,r,r,color);
      }
    }
    c.restore();
  }
}
