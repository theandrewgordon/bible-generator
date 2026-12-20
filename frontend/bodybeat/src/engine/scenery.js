import {mountView,isDeer,tack,bells} from "./mount.js";
import {encounterAt,steering} from "./encounter.js";

const images={};
export function loadCourseArt(spaceOnly=false){
  if(typeof Image==="undefined")return;
  for(const id of spaceOnly?["orbit","space"]:["lands","items","pov","pony","herd","stable","kingdoms","magic","friends","deer","seasons"]){
    if(images[id])continue;
    const image=images[id]=new Image();
    image.onerror=()=>{delete images[id];};
    image.src="/static/labs/bodybeat/art/"+id+((id==="lands"||id==="kingdoms"||id==="space")?".jpg":".png");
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
  const [left,top,w,h]=key==="orbit"?[210*(id%2),id<2?0:202,210,id<2?202:211]:key==="magic"?[140*(id%3),[0,134,262][Math.floor(id/3)],140,[134,128,158][Math.floor(id/3)]]:key==="herd"?[140*(id%3),140*Math.floor(id/3),140,140]:
    key==="deer"?[[3,2,143,118],[155,0,113,126],[300,0,112,125],[22,138,112,113],[160,137,106,121],[281,139,137,116],[10,268,119,148],[160,265,105,101],[282,281,134,121]][id]:
    key==="friends"||key==="seasons"?[210*(id%2)+1,210*Math.floor(id/2)+1,208,208]:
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
function sideCourse(c,w,h,id,t,events,action,calm,mount,lean,r){
  const base=.81*h,x=.29*w,unit=Math.min(.205*w,.36*h);
  const lift=action?.lift||0;
  if(id===5&&r)paintedSky(c,w,h,r,t,calm,0);
  else backdrop(c,id,w,h,t,calm,0);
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
    if(id===5&&e.type==="jump"){magicalJump(c,e,w*e.x,base,size,calm?0:t);continue;}
    drawItem(c,obstacleArt(id,e,e.type),w*e.x,base+h*offset,size,!e.hit&&e.dt>.19,e.gold);
  }
  if(id===5&&r){
    for(const star of r.stars)for(const lane of star.lanes)
      sprite(c,star.key?"magic":"items",star.key?2:11,w*(1-star.age*.38),base+h*(lane*.115-.1),unit*.38);
  }
  const jump=action?.type==="jump";
  const pose=jump?(action.u<.3?6:action.u<.7?7:8):calm?0:Math.floor(t*12)%6;
  const y=base-lift*h+(id===5&&r?r.lane*.085*h:0)+(calm||id===5?0:Math.sin(t*9)*h*.012);
  if(!calm)for(let i=0;i<7;i++){
    const f=(i/7+t*1.5)%1;
    oval(c,x-unit*(.32+f*.52),y-unit*(.24+.12*Math.sin(i*5+f*4)),unit*.037*(1-f),unit*.037*(1-f),spectrum[i%6]);
  }
  if(id===5){
    c.save();
    if(isDeer(mount)){
      const size=unit*[1,.81,.78,.8,.76,.98,.84,.78,.99][pose];
      if(mount===13)c.filter="brightness(1.14) saturate(.8)";
      if(mount===14)c.filter="brightness(.78) saturate(1.3)";
      sprite(c,"deer",pose,x,y,size);
      c.filter="none";
      const colors=mount===7?bells:[mount===13?"#ff55b6":"#37cf6c"];
      colors.forEach((color,i)=>tack(c,x+size*(.15+i*.038),y-size*[.36,.62,.6,.51,.58,.42,.68,.49,.4][pose],calm?0:t,color,size*(mount===7?.021:.06)));
    }else{
    if(mount)c.filter=["none","sepia(1) hue-rotate(270deg) saturate(5)","sepia(1) hue-rotate(155deg) saturate(5)","sepia(1) hue-rotate(225deg) saturate(6)","sepia(1) hue-rotate(315deg) saturate(8)",... [327,342,0,155,266,25,2,190].map(a=>"sepia(.83) hue-rotate("+a+"deg) saturate(3)")][mount];
    sprite(c,"pony",pose,x,y,unit);
    }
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
  if(id===5)mountView(c,w,h,mount,action?.type==="jump"?action.arc:0,calm?0:t,calm,sprite);
  else sprite(c,"pov",id,0,h*.055,width);
  c.restore();
  if(action&&!calm)burst(c,w*.5,h*.58,h*.38,(action.dt-.34)*1.6);
}
// Project every road strip, prop and lane through the same camera.
// z is inverse depth, from the horizon (0) to the rider's hooves (1).
export function roadPoint(w,h,r,z,lane,lift,calm){
  const distance=calm?0:r.travel;
  const far=1-z;
  const bend=.155*Math.sin(distance*.65+far*2.4)+.065*Math.sin(distance*.94+far*5);
  const hill=.072*Math.sin(distance*1.3+far*4.8)*far;
  const width=w*(.053+.63*z);
  const x=w*(.5+far*bend)-r.lane*w*.35*z;
  const y=h*(.466+z*(.56+hill)+lift*(.34+.7*z));
  return {x:x+width*.56*lane,y,width};
}
function paintedSky(c,w,h,r,t,calm,lift){
  const level=r.secret?3:r.level;
  const img=images.kingdoms;
  if(level==null||!img?.naturalWidth)return backdrop(c,5,w,h,t,calm,lift);
  const sw=img.naturalWidth/2,sh=img.naturalHeight/2;
  const scale=Math.max(w/(sw-10),h/(sh-10))*1.13;
  const dx=(sw-10-w/scale)*(.5+(calm?0:.22*Math.sin(t*.26)));
  c.drawImage(img,(level%2)*sw+5+dx,Math.floor(level/2)*sh+5+(sh-10-h/scale)*(.5-lift),
    w/scale,h/scale,0,0,w,h);
}
function rainbowRoad(c,w,h,r,project,calm){
  const travel=calm?0:r.travel;
  const colors=r.secret?["#bb73ff","#a662ec","#755aff","#5c90ff","#59c8ef","#49efd8"]:spectrum;
  let a=project(0);
  for(let i=1;i<=22;i++){
    const b=project(i/22);
    const stripe=(lo,hi,color)=>quad(c,a.x+a.width*lo,a.y-.8,a.x+a.width*hi,a.y-.8,
      b.x+b.width*lo,b.y,b.x+b.width*hi,b.y,color);
    stripe(-1.04,1.04,"#fffbee");
    for(let k=0;k<6;k++)stripe(k/3-1,(k+1)/3-1,colors[k]);
    if(i%2)stripe(-1,1,"#ffffff13");
    a=b;
  }
  for(let i=0;i<14;i++){
    const z=(((i+travel*5)%14)/14)**2;
    const {x,y,width}=project(z),size=(.002+.011*z)*h;
    for(const sign of [-1,1]){
      oval(c,x+sign*width,y,size*2,size*2,"#fff8ac55");
      oval(c,x+sign*width,y,size,size,"#fffef1");
    }
  }
}
function herdRace(c,w,h,r,project,t,calm){
  const clock=calm?0:r.travel;
  for(let i=0;i<8;i++){
    const stream=i%2?1:-1;
    const z=.06+.032*i+.038*Math.sin(clock*1.12+i);
    const lane=stream*(1+.23*Math.sin(clock*1.33+i*2));
    const {x,y,width}=project(z,lane);
    const jump=calm?0:Math.max(0,Math.sin(clock*2.6+i*4))**6;
    const size=Math.min(width*.48,h*(.042+.31*z));
    runner(c,t+i*.3,x,y-jump*size*.32,size,i%3,calm);
  }
  // A passing pair trades lanes on the far stretch, then overtakes the rider.
  if(!calm){
    const phase=(clock%8)/8,sign=Math.floor(clock/8)%2?1:-1;
    const z=1.17-phase;
    const {x,y,width}=project(z,sign*1.32*(phase<.7?1:Math.cos((phase-.7)*10)));
    const size=Math.min(width*.55,h*(.05+z*.35));
    runner(c,t,x,y,size,Math.floor(clock/8)%3,false);
  }
}
function magicalJump(c,e,x,y,size,t){
  if(e.hazard==="candy"){
    c.save();c.translate(x,y-size*.45);c.rotate(Math.sin(t*5)*.85);
    sprite(c,"magic",0,0,size*.5,size);c.restore();
  }else if(e.hazard==="cloud")sprite(c,"magic",1,x,y-size*(.08+.12*Math.sin(t*6)),size);
  else if(e.hazard==="star")sprite(c,"magic",3,x,y-size*Math.max(0,.52-e.dt),size);
  else drawItem(c,9,x,y,size,!e.hit&&e.dt>.05,e.gold);
}
function unicornCourse(c,w,h,t,events,action,calm,mount,r){
  const flying=r.power>0&&mount===3;
  const frameTime=calm?0:r.travel;
  const arc=action?.type==="jump"?action.arc:0;
  const lift=(flying?.26:0)+arc*(calm?.09:.27);
  const project=(z,lane=0)=>roadPoint(w,h,r,z,lane,lift,calm);
  paintedSky(c,w,h,r,t,calm,lift);
  for(let i=0;i<4;i++){
    const f=((frameTime*.12+i*.25)%1);
    const {x,y,width}=project(.05+f*f*.75);
    const size=Math.min(w,h)*(.1+f*.46);
    sprite(c,"magic",6,x+(i%2?1:-1)*(width+size*.56),y+size*.48,size);
  }
  rainbowRoad(c,w,h,r,project,calm);
  herdRace(c,w,h,r,project,frameTime,calm);
  const gate=r.clock%20;
  if(gate>17.4&&!r.practice&&r.level!=null){
    const z=((gate-17.4)/2.6)**2;
    const {x,y,width}=project(z);
    sprite(c,"magic",4,x,y,width*2);
  }
  if(r.secret>5||r.clock%16>13.5&&gate<17.4){
    const age=r.secret>5?8-r.secret:r.clock%16-13.5;
    const {x,y,width}=project((age/2.5)**2);
    sprite(c,"magic",r.secret>5?2:5,x,y,width*2.08);
  }
  for(const e of [...events].reverse()){
    if(e.dt>.52||e.hit&&e.type==="collect"&&e.dt>.32)continue;
    const z=Math.max(0,(1.12-e.x)/.83)**2;
    const {x,y,width}=project(z);
    const size=Math.min(width*1.15,h*(.12+.63*z));
    c.save();
    if(!e.hit&&e.dt>.04)c.globalAlpha=.43;
    if(e.type==="dodge"){
      const lanes=e.open?[0]:herdLanes(e.name);
      const frozen=r.power>0&&mount===2;
      const body=Math.min(width*.54,h*(.075+.46*z));
      for(const lane of lanes){
        const pos=project(z,lane);
        runner(c,frozen?0:frameTime,pos.x,pos.y,body,(e.beat+lane+1)%3,calm||frozen);
        if(frozen)sprite(c,"magic",7,pos.x,pos.y-body*.38,body*.58);
      }
      for(const lane of [-1,1])if(!lanes.includes(lane)){
        const pos=project(z,lane);
        oval(c,pos.x,pos.y,body*.31,body*.11,"#fff8b4");
        oval(c,pos.x,pos.y,body*.23,body*.07,"#41efcc");
      }
    }else if(e.type==="jump"){
      const freeze=r.power>0&&mount===2;
      magicalJump(c,e,x,y,size,freeze?0:frameTime);
      if(freeze)sprite(c,"magic",7,x,y-size*.2,size*.5);
    }else sprite(c,"magic",8,x,y-size*.12,size*.75);
    c.restore();
  }
  for(const star of r.stars){
    for(const lane of star.lanes){
      const z=(star.age/2.05)**2;
      const magnet=r.power>0&&[1,8,11].includes(mount);
      const {x,y,width}=project(z,magnet?lane+(r.lane-lane)*z:lane);
      const size=Math.min(width*.45,h*(.055+z*.22));
      oval(c,x,y-size*.48,size*.55,size*.55,star.key?"#d83aff99":"#fff09a88");
      sprite(c,star.key?"magic":"items",star.key?2:11,x,y,size);
    }
  }
  const boost=r.power>0&&[4,7,10].includes(mount);
  if(!calm)for(let i=0;i<(boost?38:14);i++){
    const f=((frameTime*(boost?1.7:.75)+i*.291)%1);
    const x=w*(.5+(i%2?1:-1)*(.17+.36*f));
    const y=h*(.53+f*(.54*Math.sin(i*12)));
    oval(c,x,y,h*.004,h*(boost?.027:.005)*f,boost?"#fff473":"#ffffffae");
  }
  const bob=calm?0:h*.012*Math.sin(frameTime*13);
  const landing=action?.type==="jump"&&action.u>.82?Math.sin((action.u-.82)*Math.PI/.18):0;
  c.save();c.translate(w*(.5+r.lane*.037),h*(.982+landing*.016)+bob);
  if(!calm)c.rotate(r.lane*.088+.018*Math.sin(frameTime*6));
  mountView(c,w,h,mount,Math.max(flying?.72:0,arc),frameTime,calm,sprite);
  if(!calm){
    for(let i=0;i<10;i++){
      const f=(frameTime*1.6+i*.1)%1,sign=i%2?1:-1;
      const x=sign*h*(.062+.11*f)+Math.sin(frameTime*8+i)*h*.015;
      oval(c,x,h*(-.135+.14*f),h*.012*(1-f),h*.007*(1-f),spectrum[i%6]);
    }
  }
  c.restore();
  if(action&&!calm)burst(c,w*.5,h*.58,h*.31,(action.dt-.38)*1.8);
}

function patrolView(c,w,h,t,p,events,calm,viewWidth){
  const bg=images.space;
  c.fillStyle="#130e37";c.fillRect(0,0,w,h);
  const shift=steering(p,viewWidth);
  if(bg?.naturalWidth){
    const scale=1.08*Math.max(w/bg.naturalWidth,h/bg.naturalHeight);
    const pad=(bg.naturalWidth-w/scale)*.5;
    c.drawImage(bg,pad*(1+shift*.35),(bg.naturalHeight-h/scale)/2,w/scale,h/scale,0,0,w,h);
  }
  const x=w*.5,y=h*.51,unit=Math.min(h,w);
  if(!calm)for(let i=0;i<55;i++){
    const z=((t*.48+i*.618)%1)**3;
    const dx=Math.cos(i*31)*w,dy=Math.sin(i*31)*h;
    oval(c,x+dx*z,y+dy*z,unit*(.0009+.003*z),unit*(.0009+.003*z),"#b9faff");
  }
  const gun=p.gun||{},fired=t-gun.visual;
  for(const e of events){
    const z=Math.max(0,(1.12-e.x)/.83)**2;
    const size=unit*(.095+.47*z);
    const blast=e.name==="blast",duck=e.name==="squat";
    const px=x+(blast||duck?0:(e.name.endsWith("left")?1:-1)*w*(.09+.58*e.arc)*z);
    const py=y-(duck?e.arc*z*h*.74:0);
    if(e.hit&&blast){
      if(e.dt<.58){
        burst(c,px,py,unit*.45,e.dt/.58);
        if(!calm)for(let i=0;i<10;i++){
          const r=e.dt*unit*.85;
          sprite(c,"orbit",e.beat%8?0:1,px+r*Math.cos(i*2.4),py+r*Math.sin(i*2.4),unit*.085*(1-e.dt/.58));
        }
      }
      continue;
    }
    c.save();
    if(!e.hit&&e.dt>0)c.globalAlpha=Math.max(0,1-e.dt*1.8);
    c.translate(px,py);
    if(!calm)c.rotate(t*.63);
    sprite(c,"orbit",e.beat%8?0:1,0,size*.5,size);
    c.restore();
    if(duck){
      quad(c,0,py-6,w,py-6,0,py+6,w,py+6,"#ff306ebb");
      c.fillStyle="white";c.fillRect(0,py-1,w,2);
    }
  }
  const radius=unit*.103;
  c.strokeStyle=gun.armed?"#88ffd8":"#ffdc78";c.lineWidth=unit*.005;
  for(let i=0;i<4;i++){
    c.beginPath();c.arc(x,y,radius,i*Math.PI/2+.23,i*Math.PI/2+1.34);c.stroke();
  }
  const size=Math.min(w*.39,h*.45);
  for(const side of [-1,1]){
    const recoil=fired<.24?Math.sin(Math.max(0,fired)*Math.PI/.24)*.05*h:0;
    const muzzle=w*.5+side*(w*.49-size*.39);
    const top=h-size*.79+recoil;
    if(fired>=0&&fired<.2){
      for(const [color,thick] of [["#46e9ff99",.031],["white",.009]]){
        c.beginPath();c.strokeStyle=color;c.lineWidth=unit*thick;
        c.moveTo(muzzle,top);c.lineTo(x,y);c.stroke();
      }
    }
    c.save();c.translate(w*(side>0?1:0),h+recoil);c.scale(side,1);
    sprite(c,"orbit",3,-size*.47,size*.025,size);c.restore();
    if(gun.armed)oval(c,muzzle,top,unit*.029,unit*.029,"#9cffffbc");
  }
}

export function drawFlight(c,w,h,time,g,calm,video,side=false,mount=0){
  const id=g.world??0,indices=g.activePlayerIndices?.length?g.activePlayerIndices:[0];
  const width=w/indices.length;
  indices.forEach((i,lane)=>{
    c.save();c.translate(width*lane,0);c.beginPath();c.rect(0,0,width,h);c.clip();
    const events=(g.players[i].encounters||[]).filter(e=>e.world===id)
      .map(e=>({...e,...encounterAt(e,time)})).filter(e=>e.visible);
    const action=events.find(e=>e.hit&&e.arc>0);
    const horse=Array.isArray(mount)?mount[i]:mount;
    const r=g.players[i].race;
    if(id===7)patrolView(c,width,h,time,g.players[i],events,calm,w);
    else if(id===5&&r&&!side)unicornCourse(c,width,h,time,events,action,calm,horse,r);
    else (side?sideCourse:ride)(c,width,h,id,time,events,action,calm,horse,steering(g.players[i],w),r);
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

// Use the racing artwork for both the character picker and the companion
// badge. Only mark a portrait ready after its atlas has decoded.
export function portrait(c,size,mount){
  const key=isDeer(mount)?"friends":mount>8?"seasons":mount>4?"friends":mount?"stable":"pov";
  if(!images[key]?.naturalWidth)return false;
  c.clearRect(0,0,size,size);
  c.save();c.translate(size/2,size*.78);
  mountView(c,size*1.2,size*2.16,mount,0,0,true,sprite);
  c.restore();
  return true;
}
