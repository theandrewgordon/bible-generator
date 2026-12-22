import {drawFriend,park} from "./friendArt.js";
import {petWorld} from "./petRun.js";
import {landingArt} from "./landingArt.js";
import {pickupArt} from "./pickupArt.js";
import {atmosphere,bridge,gleam,glow,safeLane,rainbowJump} from "./kingdomArt.js";
import {mountView,isDeer,tack,bells} from "./mount.js";
import {encounterAt,steering} from "./encounter.js";

const images={};
// A menu portrait only needs its own sheet. Avoid decoding every world
// while the family is still on the home screen.
export function loadCourseArt(world,mounts=[],preview=false,level){
  if(typeof Image==="undefined")return;
  const keys=mounts.map(m=>frames[m][0]);
  if(world===7)keys.push("orbit","space","terrain","world-5");
  else if(world!=null){
    keys.push("lands","items");
    if(world==="tour")keys.push("world-0","world-1","world-2","world-3","world-4");
    else if(world<5)keys.push("world-"+world);
    if(world!==5)keys.push("pov","terrain");
    if(world===5||world==="tour"){
      keys.push("swift","gems","kingdoms","magic","realm");
      keys.push("sky-"+(level??0));
      if(!preview){
        keys.push("sky-3");
        keys.push("pov","pony","herd");
        for(const m of mounts){
          if(isDeer(m))keys.push("deer","friends");
          else if(m)keys.push(m>8?"seasons":m>4?"friends":"stable");
        }
      }
    }
  }
  for(const id of keys){
    if(images[id])continue;
    const image=images[id]=new Image();
    image.onerror=()=>{delete images[id];};
    image.src="/static/labs/bodybeat/art/"+id+(/^(sky|world)-/.test(id)?".webp":(id==="lands"||id==="kingdoms"||id==="space")?".jpg":".png");
  }
  return keys.map(key=>images[key]).filter(Boolean);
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
  const [left,top,w,h]=key==="terrain"||key==="realm"?[105*(id%4)+1,105*Math.floor(id/4)+1,103,103]:key==="orbit"?[210*(id%2),id<2?0:202,210,id<2?202:211]:key==="magic"?[140*(id%3),[0,134,262][Math.floor(id/3)],140,[134,128,158][Math.floor(id/3)]]:key==="herd"?[140*(id%3),140*Math.floor(id/3),140,140]:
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
  const full=images["world-"+id];
  if(full?.naturalWidth){
    const iw=full.naturalWidth,ih=full.naturalHeight;
    const scale=Math.max(w/iw,h/ih)*(calm?1:1.06);
    const sw=w/scale,sh=h/scale;
    const dx=(iw-sw)*(.5+(calm?0:.31*Math.sin(t*.23)));
    c.drawImage(full,dx,(ih-sh)*(.46-lift),sw,sh,0,0,w,h);
    return;
  }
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
// Each world has its own surface. The horizon stays behind the target,
// while nearer rocks, clouds and spray pass faster than the distant sky.
function oceanDepth(c,id,w,h,t,y,turn,side){
  const unit=Math.min(w,h);
  if(id===4){
    // Sunbeams and shoals stay behind the central swim path.
    const sun=c.createLinearGradient(0,0,0,h*.77);
    sun.addColorStop(0,"#d9ffff52");sun.addColorStop(1,"#73eaff00");
    for(let i=0;i<6;i++){
      const x=w*(.08+i*.19+.025*Math.sin(t*.68+i));
      quad(c,x,0,x+w*.027,0,x-w*.29,h*.77,x-w*.12,h*.77,sun);
    }
    for(const sign of [-1,1]){
      const x=w*(.5+sign*(.36+.044*Math.sin(t*.48+sign)));
      const base=h*((sign<0?.37:.57)+.038*Math.sin(t*1.5+sign));
      c.save();c.translate(x,base);c.scale(-sign,1);
      sprite(c,"terrain",9,0,0,unit*.135);c.restore();
    }
  }else if(!side){
    // Foamy ridges broaden toward the bow and curve with the helm.
    for(const sign of [-1,1]){
      for(let i=0;i<18;i++){
        const f=(i/18+t*.46)%1,z=f*f;
        const x=w*(.5+turn*(1-z)+sign*(.058+.52*z));
        const py=y+(h-y)*z,d=unit*(.008+.068*z);
        c.beginPath();c.moveTo(x,py);
        c.quadraticCurveTo(x+sign*d*.5,py-d*.26,x+sign*d,py+d*.32);
        c.strokeStyle="#caffffa6";c.lineWidth=d*.12;c.stroke();
        oval(c,x+sign*d*.32,py-d*.22,d*.12,d*.055,"#ffffffcf");
      }
    }
  }
}

function habitat(c,id,w,h,t,horizon,turn,side=false){
  const y=h*horizon;
  const land=id===1||id===2,sea=id===3||id===4;
  const point=z=>{
    const bend=Math.sin(t*.7+z*3)*.055*(1-z);
    return {x:w*(.5+turn*(1-z)+bend),half:w*(.065+.72*z),base:y+(h-y)*z};
  };
  if(land&&!side){
    const soil=c.createLinearGradient(0,y,0,h);
    const lava=id===1;
    soil.addColorStop(0,lava?"#f89a4caa":"#dce69daa");
    soil.addColorStop(.4,lava?"#682039":"#ad7544");
    soil.addColorStop(1,lava?"#250f24":"#563121");
    const line=Array.from({length:25},(_,i)=>point(i/24));
    const trail=(l,r,color)=>{
      c.beginPath();
      c.moveTo(line[0].x+l*line[0].half,y);
      for(const p of line)c.lineTo(p.x+l*p.half,p.base);
      for(let j=line.length-1;j>=0;j--)c.lineTo(line[j].x+r*line[j].half,line[j].base);
      c.closePath();c.fillStyle=color;c.fill();
    };
    trail(-1.17,1.17,lava?"#fc501a":"#4c8935");
    trail(-1.06,1.06,lava?"#ffd35b":"#a6be4e");
    trail(-1,1,soil);
    for(const s of [-1,1]){
      trail(s*.46,s*.74,"#ffecb112");
      trail(s*.89,s*.99,lava?"#ff530940":"#30151538");
    }
    for(let i=0;i<26;i++){
      const f=(i*.618+t*.43)%1,z=f*f,p=point(z);
      const s=i%2?1:-1,x=p.x+s*p.half*(.68+.3*Math.sin(i*4));
      const size=h*z*.054;
      if(lava){
        c.beginPath();c.moveTo(p.x+s*p.half,p.base);
        c.lineTo(x,p.base-size*.22);c.lineTo(x+s*size,p.base+size*.22);c.lineTo(x-s*size,p.base+size*.4);
        c.lineWidth=h*(.0005+z*.003);c.strokeStyle="#ff9933ac";c.stroke();
      }else{
        oval(c,x,p.base,size*.55,size*.14,"#451a1838");
        oval(c,x,p.base-size*.1,size*.42,size*.1,"#dda36399");
      }
    }
  }else if(sea||side){
    const water=c.createLinearGradient(0,y,0,h);
    water.addColorStop(0,"#ffffff00");
    water.addColorStop(.35,["#d6f1ff99","#ff6e28","#83ab38","#06c1caad","#096f98a6"][id]);
    water.addColorStop(1,["#427abb","#550d28","#583a1e","#063e78","#04284e"][id]);
    c.fillStyle=water;c.fillRect(0,y,w,h-y);
  }
  if(sea){
    oceanDepth(c,id,w,h,t,y,turn,side);
    for(let i=0;i<32;i++){
      const f=(i*.619+t*.28)%1,z=f*f;
      const px=w*((i*.371)%1),py=y+(h-y)*z;
      const d=w*(.01+z*.05);
      c.beginPath();c.moveTo(px-d,py);
      c.quadraticCurveTo(px,py-z*h*.022,px+d,py);
      c.strokeStyle=id===3?"#c2fcff80":"#7bffff35";c.lineWidth=1+z*h*.003;c.stroke();
    }
  }
  if(!side&&id===0){
    const z=(t*.38)%1;
    const size=h*(.12+z**3*1.55);
    c.save();c.globalAlpha=Math.min(1,z*8,(1-z)*6);
    sprite(c,"terrain",11,w*(.5+turn),y+size*.52,size);c.restore();
  }
  for(let i=0;i<10;i++){
    const f=(i+t*2.2)%10/10,z=f*f,sign=i%2?1:-1;
    const {x,half,base}=point(z);
    const size=Math.min(h,w)*(.066+z*.66);
    const px=side?w*(1-f):x+sign*(half*.98+size*.31);
    const py=side?y+.1*size:base+size*(land?.08:.24);
    const prop=id*2+Number(id===2?i===3:i%3===0);
    if(!side||i%2===0||prop===5)sprite(c,"terrain",prop,px,py,size);
  }
  for(let i=0;i<42;i++){
    const f=(i*.619+t*.52)%1,z=f*f;
    const {x,half,base}=point(z);
    const px=side?w*(1-f):x+half*Math.sin(83*i);
    const radius=h*(.001+.006*z);
    if(land||id===3){
      const py=side?y+(h-y)*((i*.37)%1):base;
      oval(c,px,py,radius*(land?2:9),radius*.65,land?"#2d0d2080":"#d6fffd99");
    }
    if(id===1||id===4){
      const py=h*(1-(t*.23+i*.317)%1);
      const bx=w*((i*.775)%1)+Math.sin(i+t*2)*h*.017;
      if(id===4){
        oval(c,bx,py,radius*2,radius*2,"#bffaff50");
        oval(c,bx-radius*.7,py-radius*.7,radius*.6,radius*.6,"#ffffffbc");
      }else oval(c,bx,py,radius*.75,radius*1.6,"#ffb446cf");
    }
  }
}
function runway(c,id,w,h,t,horizon,turn,side){
  if(id!==5)return habitat(c,id,w,h,t,horizon,turn,side);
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
function pickupSparkles(c,x,y,size,t){
  for(let i=0;i<6;i++){
    const a=t*2+i*Math.PI/3;
    oval(c,x+Math.cos(a)*size*.55,y-size*(.5+.55*Math.sin(a)),size*.023,size*.023,"#fffacf");
  }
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
// The wings stay level so only the arrow signals the direction of travel.
function moveMarker(c,e,w,h,x,top){
  if(e.hit||e.open&&e.type==="dodge"||e.type==="collect"||e.dt>.1)return;
  if(x<0||x>w)return;
  const radius=Math.min(w*.082,h*.073);
  const wings=radius>=13 && x>radius*1.94 && x<w-radius*1.94;
  const cx=Math.max(radius*1.18,Math.min(w-radius*1.18,x));
  const cy=Math.max(radius*1.18,top-radius*1.14);
  const angle=e.type==="jump"?0:e.type==="duck"?Math.PI:
    (e.name.endsWith("left")?-1:1)*Math.PI/2;
  c.save();c.translate(cx,cy);c.scale(radius,radius);
  c.lineJoin="round";
  const gold=c.createLinearGradient(0,-1,.25,1);
  for(const [p,color] of [[0,"#fffde6"],[.2,"#ffcd51"],[.43,"#fff8b4"],
    [.61,"#d5771f"],[.85,"#ffdd66"],[1,"#fffbc4"]])gold.addColorStop(p,color);

  if(wings){
    const pearl=c.createLinearGradient(0,-.7,0,.5);
    pearl.addColorStop(0,"#fffef4");pearl.addColorStop(.52,"#a6f7ff");pearl.addColorStop(1,"#7681e9");
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=2;i>=0;i--){
        const y=i*.29,tip=1.84-i*.21;
        c.beginPath();c.moveTo(.77,y-.39);
        c.bezierCurveTo(1.18,y-.48,tip-.24,y-.47,tip,y-.73);
        c.quadraticCurveTo(tip-.09,y-.12,.86,y+.04);c.closePath();
        c.lineWidth=.135;c.strokeStyle="#48204e";c.stroke();
        c.lineWidth=.077;c.strokeStyle=gold;c.stroke();
        c.fillStyle=pearl;c.fill();
      }
      c.restore();
    }
  }
  oval(c,0,.045,1.055,1.055,"#201441");
  oval(c,0,0,1,1,gold);
  const glass=c.createRadialGradient(-.24,-.68,0,0,0,.9);
  glass.addColorStop(0,"#7161dd");glass.addColorStop(.5,"#302173");
  glass.addColorStop(.91,"#100c39");glass.addColorStop(1,"#433590");
  oval(c,0,0,.86,.86,glass);
  if(wings){
    for(const side of [-1,1]){
      oval(c,side*.98,0,.17,.19,gold);
      oval(c,side*.98,0,.104,.126,"#1672ba");
      oval(c,side*.98,-.035,.083,.078,"#50ffff");
    }
    gleam(c,-.59,-.74,.23,"#ffffff");
  }
  c.rotate(angle);
  c.beginPath();c.moveTo(0,-.69);c.lineTo(.61,-.05);c.lineTo(.37,.16);
  c.lineTo(.17,-.06);c.lineTo(.17,.56);c.lineTo(-.17,.56);
  c.lineTo(-.17,-.06);c.lineTo(-.37,.16);c.lineTo(-.61,-.05);c.closePath();
  c.strokeStyle="#100e39";c.lineWidth=.15;c.stroke();
  const light=c.createLinearGradient(0,-.65,0,.56);
  light.addColorStop(0,"#ffffff");light.addColorStop(.48,"#fff598");light.addColorStop(1,"#ffb426");
  c.fillStyle=light;c.fill();c.lineWidth=.042;c.strokeStyle="#ffffed";c.stroke();
  c.restore();
}

// Pitch follows vertical velocity, returning to neutral at the apex.
// The landing response uses the race clock even after the event expires.
export function riderPose(r,action,calm){
  const jump=action?.type==="jump";
  const air=jump?action.arc:0;
  const age=r?r.clock-r.landing:Infinity;
  const impact=calm||!(age>=0&&age<.23)?0:Math.sin(age*Math.PI/.23)*(1-age/.23);
  return {air,impact,pitch:calm||!jump?0:-.135*Math.sin(action.u*2*Math.PI)};
}

function sideCourse(c,w,h,id,t,events,action,calm,mount,lean,r,friend){
  const base=.81*h,x=.29*w,unit=Math.min(.34*w,.36*h);
  const lift=action?.lift||0;
  const {air,impact,pitch}=riderPose(r,action,calm);
  if(id===5&&r)paintedSky(c,w,h,r,t,calm,0);
  else backdrop(c,id,w,h,t,calm,0);
  if(id===5&&r){
    atmosphere(c,w,h,r,calm?0:r.travel,true,sprite);
    bridge(c,w,h,r,null,calm,true);
    const gate=r.clock%20;
    if(gate>17.4&&!r.practice&&r.level!=null){
      const x=w*(1.24-(gate-17.4)*.49);
      sprite(c,"magic",4,x,h*.85,Math.min(w*.52,h*.48));
    }
  }else runway(c,id,w,h,calm?0:t,.81,0,true);
  const floor=base+(id===5&&r?(.063+r.lane*.071)*h:0);
  oval(c,x,floor,unit*(.42-.17*air),unit*.05,"#29134366");
  for(const e of events){
    if(id===5&&e.type==="dodge"){
      const laneY=base+h*(e.name.endsWith("left")?.067:-.24);
      moveMarker(c,e,w,h,w*e.x,laneY-unit*.68);
      for(let i=1;i>=0;i--){
        const px=w*e.x+unit*i*.52;
        const py=laneY-i*.026*h;
        sprite(c,"pony",calm?0:Math.floor(t*12+i*3)%6,px,py,unit*.68);
      }
      continue;
    }
    const size=Math.min(w*.24,h*(e.type==="collect"?.15:.195));
    const offset=e.type==="duck"?-.26:e.type==="dodge"?(e.name.endsWith("left")?.075:-.224):e.type==="collect"?-.1:.018;
    if(e.type==="collect"&&e.hit&&e.dt>.46)continue;
    if(id===5&&e.type==="jump"){magicalJump(c,e,w*e.x,floor,size,calm?0:t,w,h,calm);continue;}
    drawItem(c,obstacleArt(id,e,e.type),w*e.x,base+h*offset,size,!e.hit&&e.dt>.19,e.gold);
    moveMarker(c,e,w,h,w*e.x,base+h*offset-size);
  }
  if(id===5&&r){
    for(const star of r.stars)for(const lane of star.lanes)
      sprite(c,star.key?"magic":"items",star.key?2:11,w*(1-star.age*.38),base+h*(lane*.115-.1),unit*.38);
  }
  const jump=action?.type==="jump";
  const pose=jump?(action.u<.3?6:action.u<.7?7:8):calm?0:Math.floor(t*12)%6;
  const y=floor-lift*h+(calm||id===5?0:Math.sin(t*9)*h*.012);
  if(!calm)for(let i=0;i<7;i++){
    const f=(i/7+t*1.5)%1;
    oval(c,x-unit*(.32+f*.52),y-unit*(.24+.12*Math.sin(i*5+f*4)),unit*.037*(1-f),unit*.037*(1-f),spectrum[i%6]);
  }
  if(id===5){
    if(r)landingArt(c,r,x,floor,unit*.86,hoofColors[mount]||spectrum,calm);
    c.save();
    c.translate(x,y);c.rotate(pitch);c.scale(1+impact*.045,1-impact*.11);c.translate(-x,-y);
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
  else if(id===4)drawFriend(c,friend||"Dolphin",x,y,unit,calm?0:t);
  else sprite(c,"items",heroes[id],x,y,unit);
  if(id===5)pickupArt(c,r,x,y-unit*.95,unit*.17,calm,sprite);
  if(action&&!calm)burst(c,x,y-.12*h,h*.24,(action.dt-.42)*1.8);
}
// The herd runs in three lanes. Leave the requested lane open for the player.
export function herdLanes(move){
  return move.endsWith("left")?[0,1]:[-1,0];
}
// Row order follows the stable's permanent artwork IDs, independent of unlock order.
// Each four-frame strip has a fixed spine anchor so the tail never steers the horse.
const frames=[
  ["swift",0,.38],["swift",1,.38],["swift",2,.38],
  ["gems",0,.46],["gems",1,.46],["gems",2,.46],
  ["garden",0,.58],["forest",0,.54],["garden",1,.58],["garden",2,.58],
  ["leaf",0,.60],["leaf",1,.60],["leaf",2,.60],["forest",1,.54],["forest",2,.54]
];
// Transparent margins below the last hoof differ by sheet and pose.
// Keep the suspension phase of the stride, without adding lift twice on a jump.
const ground={swift:[.03,.035,.13,.30],gems:[.06,.055,.15,.26],
  garden:[.05,.05,.16,.27],forest:[.04,.065,.18,.30],leaf:[.03,.05,.11,.26]};
function gallop(c,mount,x,y,size,clock,air=0,calm=false){
  const [key,row,spine]=frames[mount]||frames[0];
  const sheet=images[key];
  if(!sheet?.naturalWidth)return false;
  const cycle=calm?0:clock*2.25%1;
  const frame=air>.62?3:air>.18?2:[0,1,2,1][Math.floor(cycle*4)];
  const sw=sheet.naturalWidth/4,sh=sheet.naturalHeight/3;
  const rise=size*(ground[key][frame]-(frame===2&&air<=.18?.052:0));
  c.drawImage(sheet,sw*frame+1,sh*row+1,sw-2,sh-2,x-size*spine,y-size+rise,size,size);
  return true;
}
// Match the stable artwork IDs. The prism starter splits its rainbow across both hooves.
const hoofColors=[
  spectrum,["#ff3987","#ff83cf","#ffe797"],["#4486ff","#55edff","#e3ffff"],
  ["#714aff","#ca69ff","#77eaff"],["#ff332c","#ff8c16","#fff162"],
  ["#ee176a","#ff75ae","#fff0d1"],["#d71a53","#ff6357","#ffdc87"],
  ["#07846c","#5de995","#ffe882"],["#5054fc","#2df3b3","#9bfaff"],
  ["#ac51e6","#ff85db","#ffef9a"],["#f35c18","#ffc628","#fffac2"],
  ["#bf4827","#ff932d","#f4e366"],["#599bfc","#b2f1ff","#ffffff"],
  ["#bb3878","#ff8976","#ffe7ab"],["#00a878","#b0ef36","#fff58e"]
];
function hoofTrail(c,r,mount,x,y,size,t,air,impact){
  const colors=hoofColors[mount]||spectrum;
  const power=r.power>0,energy=Math.max(power?1:0,air,impact);
  const bend=Math.tanh(r.velocity*.09)*.29;
  c.save();
  for(const side of [-1,1]){
    const phase=(r.stride+(side<0?.48:0))%1;
    const beat=(1-air)*Math.exp(-phase*6);
    const reach=.63+.32*energy+.08*beat;
    const origin=x+side*size*.052;
    const color=i=>colors[colors===spectrum&&side>0?5-i:i];
    // The outer strands lag behind the rider on a turn. The curved lower
    // edge leaves the screen even at the highest point of a leap.
    const px=f=>origin+size*(side*reach*f-bend*f*f);
    const py=f=>y+size*(f*(.27+air*.7)-(.084+energy*.048)*Math.sin(f*Math.PI));
    const width=f=>size*(.034+.041*energy+.018*beat)*Math.sin(Math.PI*f)**.65;
    const ribbon=(a,b,ink)=>{
      c.beginPath();
      for(let i=0;i<=16;i++){
        const f=i/16;
        if(i)c.lineTo(px(f),py(f)+width(f)*a);
        else c.moveTo(origin,y);
      }
      for(let i=16;i>=0;i--){
        const f=i/16;c.lineTo(px(f),py(f)+width(f)*b);
      }
      c.closePath();c.fillStyle=ink;c.fill();
    };
    for(let j=-1;j<4;j++){
      const tint=color(Math.max(0,j)%3);
      const g=c.createLinearGradient(origin,0,px(1),0);
      g.addColorStop(0,"#ffffff");g.addColorStop(.22,tint);
      g.addColorStop(.6,tint+"cc");g.addColorStop(1,tint+"00");
      c.globalAlpha=j<0?.28:.94;
      if(j<0)ribbon(-1.7,1.7,g);
      else if(j===3)ribbon(-1.12,-.94,"#fffce7cb");
      else ribbon(-1+j*.67,-.28+j*.67,g);
    }
    c.globalAlpha=1;
    glow(c,origin,y,size*(.11+.065*beat+.09*impact),color(1));
    gleam(c,origin,y,size*(.036+.046*beat+.04*impact),"#fffdeb");
    // Use travel time for deterministic sparks, including during a replay.
    for(let i=0;i<12;i++){
      const f=(t*1.75+i*.417+side*.13+1)%1;
      const u=px(f),v=py(f)-size*Math.sin(f*Math.PI)*(.04+(i%5)*.036);
      const radius=size*(.014+.008*energy)*Math.sin(f*Math.PI);
      c.globalAlpha=1-f*f;
      if(i%3===0){
        glow(c,u,v,radius*3.7,color(1));
        gleam(c,u,v,radius*1.95,"#ffffff");
      }else oval(c,u,v,radius*.59,radius*.59,color(i%3));
    }
  }
  c.restore();
}
function chase(c,w,h,r,mount,t,action,flying,calm){
  const {air:jump,impact}=riderPose(r,action,calm);
  const air=flying?.8:jump;
  const size=Math.min(w*.57,h*.438);
  // During a rapid reversal the camera can still be in the opposite
  // lane. Keep the visible coat and tail clear of the split boundary.
  const projected=roadPoint(w,h,r,.89,r.lane,0,calm).x;
  const margin=size*.46;
  const x=Math.max(margin,Math.min(w-margin,projected)),base=h*.962;
  const lift=(calm?.105:.208)*h*air;
  for(let i=1;i<=4;i++){
    oval(c,x,base-size*.015,size*(.075*i-.016*air*i),size*.014*i,air>.5?"#391a5616":"#27064338");
  }
  if(!calm)hoofTrail(c,r,mount,x,base-lift-size*.068,size,t,air,impact);
  if(!flying)landingArt(c,r,x,base-size*.045,size,hoofColors[mount]||spectrum,calm);
  glow(c,x,base-lift-size*.47,size*.56,r.power>0?"#ffe780":"#fff1d4");
  c.save();c.translate(x,base-lift);
  c.scale(1+impact*.065,1-impact*.135);
  if(!calm)c.rotate(Math.max(-.12,Math.min(.12,r.velocity*.012))+.04*r.lane);
  const drawn=gallop(c,mount,0,0,size,r.stride/2.25,air,calm);
  c.restore();
  if(!drawn)return false;
  // Stay on the same shoulder through lane changes and clear of the cue.
  const radius=Math.min(size*.17,w*.072);
  const offset=Math.min(size*.87,w*.25);
  pickupArt(c,r,x+(r.pickup?.side??1)*offset,base-lift-size*.61,radius,calm,sprite);
  return true;
}
function runner(c,t,x,y,size,coat,calm,jump=0){
  const phase=calm?0:t*3.25+coat*.35;
  const frame=coat*3+Math.floor(phase*3)%3;
  oval(c,x,y,size*(.25-.08*jump),size*.038,"#39216853");
  oval(c,x,y,size*(.18-.07*jump),size*.023,"#28093552");
  y-=jump*size*.32;
  if(!gallop(c,[1,2,4][coat],x,y,size,t+coat*.35,0,calm))sprite(c,"herd",frame,x-size*.16,y+size*.024,size);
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
function ride(c,w,h,id,t,events,action,calm,mount,lean,r,friend){
  const lift=action?.lift||0;
  const dodge=action?.type==="dodge"?action.arc:0;
  const turn=(lift>0?1:-1)*dodge*.31-lean*.075*(1-dodge);
  const horizon=.49+(action?.type==="dodge"?0:lift)*(calm?.16:.39);
  backdrop(c,id,w,h,t,calm,lift);
  runway(c,id,w,h,calm?0:t,horizon,turn,false);
  if(id===5)pack(c,w,h,t,horizon,turn,calm);
  for(const e of [...events].reverse()){
    const caught=e.hit&&e.type==="collect";
    if(e.dt>(caught?.32:.62))continue;
    const f=Math.max(0,(1.12-e.x)/.83);
    const z=f*f*f;
    if(id===5&&e.type==="dodge"){
      passHerd(c,e,w,h,t,horizon,turn,z,calm);
      continue;
    }
    const grab=caught?Math.min(1,e.dt/.32):0;
    const size=Math.min(h*.85,w*.83)*(.15+z*(e.type==="collect"?.36:.59))*(1-.82*grab);
    const x=w*(.5+turn*(1-grab));
    const y=h*(horizon+.52*z+(e.type==="jump"?lift*1.1*z:e.type==="duck"?-z*(.27+.64*e.arc):e.type==="collect"?-.17*z-.25*grab:0));
    moveMarker(c,e,w,h,x,y-size*(id===2&&e.type==="duck"?.8:1));
    if(id===2&&e.type==="duck"){
      // A low canopy crosses the trail. Its supports give the log a height cue.
      const span=size*2.35;
      for(const s of [-1,1])sprite(c,"terrain",4,x+s*span*.47,y+size*.48,size*1.2);
      c.save();c.translate(x,y);c.scale(1,.42);
      sprite(c,"items",4,0,0,span);c.restore();
    }else{
      if(e.type==="collect"){
        glow(c,x,y-size*.51,size*.74,"#ffef9b");
        pickupSparkles(c,x,y,size,calm?0:t);
      }else if(id===1||id===2)oval(c,x,y,size*.37,size*.045,"#2c0b266e");
      if(id===3&&e.type!=="collect"&&e.type!=="duck"){
        oval(c,x,y,size*.47,size*.052,"#00385496");
        oval(c,x,y,size*.51,size*.035,"#adfcffb0");
      }
      if(id===4&&e.type!=="collect")glow(c,x,y-size*.48,size*.65,"#330868");
      drawItem(c,obstacleArt(id,e,e.type),x,y,size,!e.hit&&e.dt>.05,e.gold);
    }
  }
  const width=Math.min(.98*w,h*[1.19,1.34,1.25,1,.95,.62][id]);
  const bob=calm?0:h*.009*Math.sin(t*(id===5?14:7));
  c.save();
  // Anchor the cropped cockpit to its own width. A height-based offset
  // can push the entire plane below a tall, narrow player viewport.
  const inset=Math.min(h*.08,width*.07);
  c.translate(w*(.5+.049*lean),h+inset+bob-Math.max(0,lift)*.14*h);
  if(!calm)c.rotate(turn*.23+lean*.12);
  if(id===5)mountView(c,w,h,mount,action?.type==="jump"?action.arc:0,calm?0:t,calm,sprite);
  else if(id===4)drawFriend(c,friend||"Dolphin",0,-inset-h*.03,width*.53,calm?0:t);
  else sprite(c,"pov",id,0,0,width);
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
  const x=w*(.5+far*bend)-(r.camera??r.lane)*w*(r.saddle?.35:.145)*z;
  const y=h*(.466+z*(.56+hill)+lift*(.34+.7*z));
  return {x:x+width*.56*lane,y,width};
}
function paintedSky(c,w,h,r,t,calm,lift){
  const level=r.secret?3:r.level;
  const panorama=images["sky-"+(level??0)];
  if(panorama?.naturalWidth){
    const iw=panorama.naturalWidth,ih=panorama.naturalHeight;
    const zoom=Math.max(w/iw,h/ih)*(calm?1:1.045);
    const width=w/zoom,height=h/zoom;
    const x=(iw-width)*(.5+(calm?0:.21*Math.sin(t*.19)+.14*(r.camera||0)));
    const y=(ih-height)*Math.max(0,.28-lift*.8);
    c.drawImage(panorama,x,y,width,height,0,0,w,h);
    return;
  }
  const img=images.kingdoms;
  if(level==null||!img?.naturalWidth)return backdrop(c,5,w,h,t,calm,lift);
  const sw=img.naturalWidth/2,sh=img.naturalHeight/2;
  const scale=Math.max(w/(sw-10),h/(sh-10))*1.13;
  const dx=(sw-10-w/scale)*(.5+(calm?0:.22*Math.sin(t*.26)));
  c.drawImage(img,(level%2)*sw+5+dx,Math.floor(level/2)*sh+5+(sh-10-h/scale)*(.5-lift),
    w/scale,h/scale,0,0,w,h);
}
function herdRace(c,w,h,r,project,t,calm,clear){
  const clock=calm?0:r.travel;
  for(let i=0;i<8;i++){
    const stream=i%2?1:-1;
    const z=.06+.032*i+.038*Math.sin(clock*1.12+i);
    const lane=stream*(1+.23*Math.sin(clock*1.33+i*2));
    const {x,y,width}=project(z,lane);
    const jump=calm?0:Math.max(0,Math.sin(clock*2.6+i*4))**6;
    const size=Math.min(width*.48,h*(.042+.31*z));
    runner(c,t+i*.3,x,y,size,i%3,calm,jump);
  }
  // A passing pair trades lanes on the far stretch, then overtakes the rider.
  if(!calm&&clear>0){
    const phase=(clock%8)/8,sign=Math.floor(clock/8)%2?1:-1;
    const z=1.17-phase;
    c.save();c.globalAlpha=Math.min(clear,phase*14,(1-phase)*10);
    const {x,y,width}=project(z,sign*1.32*(phase<.7?1:Math.cos((phase-.7)*10)));
    const size=Math.min(width*.55,h*(.05+z*.35));
    runner(c,t,x,y,size,Math.floor(clock/8)%3,false);
    c.restore();
  }
}
function magicalJump(c,e,x,y,size,t,w,h,still){
  const solid=["candy","cloud","star"].includes(e.hazard);
  size=Math.min(size,solid?h*.19:w*.44);
  moveMarker(c,e,w,h,x,y-size*(solid?1:.54));

  oval(c,x,y,size*(solid?.34:.78),size*.052,"#27104255");
  if(!solid){
    rainbowJump(c,x,y,size,t,e.hit&&!still?e.dt/.54:0);
  }else if(e.hazard==="candy"){
    c.save();c.translate(x,y-size*.45);c.rotate(Math.sin(t*5)*.32);
    sprite(c,"magic",0,0,size*.5,size);c.restore();
  }else if(e.hazard==="cloud")sprite(c,"magic",1,x,y-size*(.055+.055*Math.sin(t*4)),size);
  else if(e.hazard==="star")sprite(c,"magic",3,x,y-size*(.05+.05*Math.sin(t*4)),size);

}
function unicornCourse(c,w,h,t,events,action,calm,mount,r,firstPerson){
  const flying=r.power>0&&mount===3;
  const frameTime=calm?0:r.travel;
  const arc=action?.type==="jump"?action.arc:0;
  const lift=firstPerson?(flying?.16:0)+arc*(calm?.06:.18):arc*.035;
  const view={...r,saddle:firstPerson};
  const project=(z,lane=0)=>roadPoint(w,h,view,z,lane,lift,calm);
  paintedSky(c,w,h,r,t,calm,lift);
  atmosphere(c,w,h,r,frameTime,false,sprite);
  for(let i=0;i<8;i++){
    const f=(frameTime*.155+i*.125)%1;
    const {x,y,width}=project(.05+f*f*.75);
    const size=Math.min(w,h)*(.075+f*f*.84);
    const island=x+(i%2?1:-1)*(width+size*(i%4<2?.49:.89));
    const level=r.secret?3:r.level??0;
    if(!sprite(c,"realm",level*2+((i+Math.floor(i/2))%2),island,y+size*.38,size))
      sprite(c,"magic",6,island,y+size*.48,size);
  }
  bridge(c,w,h,r,project,calm,false,images["sky-"+(r.secret?3:r.level??0)]);
  // Fade passing traffic out before an obstacle reaches the rider.
  const clear=events.reduce((v,e)=>Math.min(v,Math.max(0,(e.x-.54)*4)),1);
  herdRace(c,w,h,r,project,frameTime,calm,clear);
  const gate=r.clock%20;
  if(gate>17.4&&!r.practice&&r.level!=null){
    const z=((gate-17.4)/2.6)**2;
    const {x,y,width}=project(z);
    const span=width*2.26;
    c.save();
    // An upright arch stays anchored to the two rails on ultrawide screens.
    c.translate(x,y);c.scale(1,Math.min(1,h*.94/span));c.translate(-x,-y);
    glow(c,x,y-span*.54,span*.53,gate>19.6?"#fff6ac":"#ffbe60");
    sprite(c,"magic",4,x,y,span);
    c.restore();
    if(!calm&&gate>19.1)burst(c,x,y-Math.min(h*.51,span*.63),Math.min(h*.58,span*.7),(gate-19.1)/.9);
  }
  if(r.secret>5||r.clock%16>13.5&&gate<17.4){
    const age=r.secret>5?8-r.secret:r.clock%16-13.5;
    const {x,y,width}=project((age/2.5)**2);
    sprite(c,"magic",r.secret>5?2:5,x,y,width*2.08);
  }
  for(const e of [...events].reverse()){
    if(e.dt>(e.type==="jump"?.63:.52)||e.hit&&e.type==="collect"&&e.dt>.32)continue;
    const z=Math.max(0,(1.12-e.x)/.83)**2;
    const {x,y,width}=project(z,e.type==="jump"?r.lane:0);
    const size=Math.min(width*1.15,h*(.12+(e.type==="jump"?.24:.45)*z));
    c.save();
    if(!e.hit&&e.dt>.04)c.globalAlpha=.43;
    if(e.type==="dodge"){
      const lanes=e.open?[0]:herdLanes(e.name);
      const frozen=r.power>0&&mount===2;
      const body=Math.min(width*.54,h*(.075+.46*z));
      moveMarker(c,e,w,h,x,y-body*.93);
      for(const lane of lanes){
        const pos=project(z,lane);
        runner(c,frozen?0:frameTime,pos.x,pos.y,body,(e.beat+lane+1)%3,calm||frozen);
        if(frozen)sprite(c,"magic",7,pos.x,pos.y-body*.38,body*.58);
      }
      for(const lane of [-1,1])if(z<1&&!lanes.includes(lane)){
        safeLane(c,project,z,lane,frameTime);
      }
    }else if(e.type==="jump"){
      const freeze=r.power>0&&mount===2;
      magicalJump(c,e,x,y,size,freeze?0:frameTime,w,h,calm||freeze);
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
      oval(c,x,y,size*.34,size*.062,"#3c195b59");
      glow(c,x,y-size*.48,size*.83,star.key?"#f770ff":"#fff392");
      for(let i=0;i<3;i++){
        const a=frameTime*2.5+i*2.094;
        gleam(c,x+Math.cos(a)*size*.51,y-size*(.48+.44*Math.sin(a)),size*.094,"#ffffff");
      }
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
  if(!firstPerson&&chase(c,w,h,r,mount,frameTime,action,flying,calm)){
    if(action&&!calm)burst(c,w*.5,h*.72,h*.42,(action.dt-.54)*2.1);
    return;
  }
  const {impact,pitch}=riderPose(r,action,calm);
  const bob=calm?0:h*.012*Math.sin(frameTime*13)*(1-arc);
  c.save();c.translate(w*(.5+r.lane*.037),h+Math.min(h,w*1.6)*(.024+impact*.028+pitch*.1)+bob);
  if(!calm)c.rotate(r.lane*.088+.018*Math.sin(frameTime*6)*(1-arc));
  if(!flying)landingArt(c,r,0,-h*.12,Math.min(w*.48,h*.46),hoofColors[mount]||spectrum,calm);
  mountView(c,w,h,mount,arc,frameTime,calm,sprite);
  if(!calm){
    for(let i=0;i<10;i++){
      const f=(frameTime*1.6+i*.1)%1,sign=i%2?1:-1;
      const x=sign*h*(.062+.11*f)+Math.sin(frameTime*8+i)*h*.015;
      oval(c,x,h*(-.135+.14*f),h*.012*(1-f),h*.007*(1-f),spectrum[i%6]);
    }
  }
  c.restore();
  pickupArt(c,r,w*.5,h*.6,Math.min(h*.066,w*.105),calm,sprite);
  if(action&&!calm)burst(c,w*.5,h*.58,h*.31,(action.dt-.38)*1.8);
}

function patrolView(c,w,h,t,p,events,calm,viewWidth){
  const bg=images["world-5"]?.naturalWidth?images["world-5"]:images.space;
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
    c.beginPath();c.moveTo(x+dx*z,y+dy*z);
    const end=z*(1+z*.09);
    c.lineTo(x+dx*end,y+dy*end);c.strokeStyle=i%2?"#b9faffcf":"#edaaffbf";
    c.lineWidth=unit*(.001+.003*z);c.stroke();
  }
  const drift=calm?0:t;
  for(let i=0;i<6;i++){
    const f=(i/6+drift*.19)%1,z=f**3;
    const px=x+(i%2?1:-1)*w*(.14+.56*z)-shift*w*.06;
    const py=y+Math.sin(3+i*4)*h*(.1+.56*z);
    const size=unit*(.025+.34*z);
    c.save();c.globalAlpha=.58;c.translate(px,py);c.rotate(i+drift*.25);
    sprite(c,"terrain",10,0,size*.5,size);c.restore();
  }
  const gun=p.gun||{},fired=t-gun.visual;
  let targetRadius=0;
  for(const e of events){
    if(e.dt>.58)continue;
    const z=Math.max(0,(1.12-e.x)/.83)**2;
    const size=unit*(.095+.47*z);
    const blast=e.name==="blast",duck=e.name==="squat";
    const px=x+(blast||duck?0:(e.name.endsWith("left")?1:-1)*w*(.09+.58*e.arc)*z);
    const py=y-(duck?e.arc*z*h*.74:0);
    if(e.hit&&blast){
      if(e.dt<.58){
        if(!calm){
          const progress=e.dt/.58;
          c.save();c.globalAlpha=1-progress;
          glow(c,px,py,unit*(.14+progress*.24),"#57eaff");
          c.beginPath();c.arc(px,py,unit*(.06+.34*progress),0,Math.PI*2);
          c.lineWidth=unit*.011;c.strokeStyle="#b3ffff";c.stroke();c.restore();
          burst(c,px,py,unit*.45,progress);
        }
        if(!calm)for(let i=0;i<10;i++){
          const r=e.dt*unit*.85;
          sprite(c,"orbit",e.beat%8?0:1,px+r*Math.cos(i*2.4),py+r*Math.sin(i*2.4),unit*.085*(1-e.dt/.58));
        }
      }
      continue;
    }
    c.save();
    if(!e.hit&&e.dt>0)c.globalAlpha=Math.max(0,1-e.dt*1.8);
    if(blast&&!e.hit&&e.dt<=.1)targetRadius=Math.max(unit*.09,size*.56);
    glow(c,px,py,size*.74,blast?"#16bcff":"#ff4079");
    c.translate(px,py);
    if(!calm)c.rotate(t*.63);
    sprite(c,"orbit",e.beat%8?0:1,0,size*.5,size);
    c.restore();
    if(duck){
      const band=unit*.021;
      c.fillStyle="#ff306ebb";c.fillRect(0,py-band,w,band*2);
      c.fillStyle="white";c.fillRect(0,py-band*.16,w,band*.32);
    }
    if(!blast)moveMarker(c,e,w,h,px,py-size*.55);
  }
  // The two chevrons point in to charge, then out to fire. Hide the
  // reticle during movement cues so it never suggests shooting a dodge.
  if(targetRadius){
    const ink=gun.armed?"#88ffd8":"#ffdc78";
    c.save();c.translate(x,y);
    c.strokeStyle=ink;c.lineWidth=unit*.008;c.lineCap="round";
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(0,0,targetRadius,i*Math.PI/2+.23,i*Math.PI/2+1.34);c.stroke();
    }
    for(const sign of [-1,1]){
      const tip=sign*(targetRadius+unit*(gun.armed?.094:.03));
      const tail=tip+(gun.armed?-1:1)*sign*unit*.045;
      c.beginPath();c.moveTo(tail,-unit*.039);c.lineTo(tip,0);c.lineTo(tail,unit*.039);
      c.strokeStyle="#110932";c.lineWidth=unit*.028;c.stroke();
      c.strokeStyle=ink;c.lineWidth=unit*.015;c.stroke();
    }
    c.restore();
  }
  const size=Math.min(w*.39,h*.45);
  for(const side of [-1,1]){
    const recoil=!calm&&fired<.24?Math.sin(Math.max(0,fired)*Math.PI/.24)*.05*h:0;
    const muzzle=w*.5+side*(w*.5-size*.55);
    const top=h-size*.72+recoil;
    if(fired>=0&&fired<.2){
      for(const [color,thick] of [["#46e9ff99",.031],["white",.009]]){
        c.beginPath();c.strokeStyle=color;c.lineWidth=unit*thick;
        c.moveTo(muzzle,top);c.lineTo(x,y);c.stroke();
      }
    }
    c.save();c.translate(w*(side>0?1:0),h+recoil);c.scale(side,1);
    sprite(c,"orbit",3,-size*.47,size*.025,size);c.restore();
    if(gun.armed||fired>=0&&fired<.2){
      glow(c,muzzle,top,unit*(gun.armed?.076:.16),"#46edff");
      gleam(c,muzzle,top,unit*(gun.armed?.033:.085),"#ffffff");
    }
  }
}

// A shared preview stays above both players' controls and below the score.
export function cameraFrame(w,h,aspect,split,chaseView){
  const upper=split||chaseView;
  const width=Math.min(w*(split?.145:chaseView?.19:.245),h*.39,
    aspect*h*(split?.15:.23));
  const height=width/aspect;
  const gap=Math.min(w,h)*.022;
  return {left:gap,top:upper?h*(split?.215:.29):h-gap-height,width,height};
}

export function drawFlight(c,w,h,time,g,calm,video,side=false,mount=0,firstPerson=false,trackingW=w,trackingH=h){
  const id=g.world??0,indices=g.activePlayerIndices?.length?g.activePlayerIndices:[0];
  const width=w/indices.length;
  indices.forEach((i,lane)=>{
    c.save();c.translate(width*lane,0);c.beginPath();c.rect(0,0,width,h);c.clip();
    const events=(g.players[i].encounters||[]).filter(e=>e.world===id)
      .map(e=>({...e,...encounterAt(e,time)})).filter(e=>e.visible);
    const action=events.find(e=>e.hit&&e.arc>0);
    const horse=Array.isArray(mount)?mount[i]:mount;
    const r=g.players[i].race;
    const friend=g.friends?.[i];
    if(id===petWorld){
      const run=g.run;
      const clock=run?.seconds??time;
      const hint=run&&(run.hint?(run.last-run.missingSince>650?run.hint:""):(clock%5>=1&&clock%5<4.45&&run.lanes[i]?.wave!==Math.floor(clock/5)?"Throw high or lift a knee":""));
      park(c,width,h,clock,friend||"Love",hint,calm,run?.lanes[i]);
    }
    else if(id===7)patrolView(c,width,h,time,g.players[i],events,calm,trackingW);
    else if(id===5&&r&&!side)unicornCourse(c,width,h,time,events,action,calm,horse,r,firstPerson);
    else (side?sideCourse:ride)(c,width,h,id,time,events,action,calm,horse,steering(g.players[i],trackingW),r,friend);
    if(action?.chorus&&!calm){
      for(const edge of [.18,.82])burst(c,width*edge,h*.45,Math.min(width*.21,h*.28),action.u);
    }
    c.restore();
  });
  if(indices.length>1){c.fillStyle="white";c.fillRect(width-2,0,4,h);}
  if(video?.readyState>=2&&video.videoWidth&&video.videoHeight){
    const {left,top,width:vw,height:vh}=cameraFrame(w,h,video.videoWidth/video.videoHeight,
      indices.length>1,id===5&&!side&&!firstPerson);
    c.save();c.translate(left+vw,top);c.scale(-1,1);
    c.beginPath();c.roundRect(0,0,vw,vh,Math.min(h*.022,vh*.16));c.clip();
    c.drawImage(video,0,0,vw,vh);
    const tracked=indices.every(i=>g.players[i].smoothedLandmarks?.nose?.visible);
    c.strokeStyle=tracked?"#74ffd4":"#ffbe51";c.lineWidth=Math.min(h*.009,vh*.07);c.stroke();
    // Landmarks already use mirrored screen coordinates.
    c.translate(vw,0);c.scale(-1,1);
    for(const i of indices){
      const player=g.players[i];
      const lm=player.smoothedLandmarks;
      const color=i?"#ff87dd":"#50ffcb";
      for(const key of ["nose","left_hand","right_hand","left_foot","right_foot"]){
        const pt=lm?.[key];
        if(!pt?.visible)continue;
        const x=pt.x*vw/trackingW,y=pt.y*vh/trackingH,r=vh*(key==="nose"?.028:.04);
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
  const key=frames[mount]?.[0];
  if(!images[key]?.naturalWidth)return false;
  c.clearRect(0,0,size,size);
  return gallop(c,mount,size*frames[mount][2],size,size,0,0,true);
}
