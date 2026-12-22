import {pets,swimmers,jumpArc} from "./petRun.js";

// Source rectangles keep tails and ears clear of neighboring portraits.
const portraits={
  Love:["dogs",0,712],Bernard:["dogs",712,1520],Joy:["dogs",1520,2172],
  Winterfred:["pair",0,743],Flowers:["pair",743,1774]
};
const sheets=new Map();
function asset(key){
  if(typeof Image==="undefined")return null;
  if(!sheets.has(key)){
    const img=new Image();
    img.src="/static/labs/bodybeat/art/pet-"+key+".webp";
    sheets.set(key,img);
  }
  return sheets.get(key);
}
export function petSheets(name,icon=false){
  if(!pets.includes(name))return [];
  return (icon?[asset(portraits[name][0])]:[asset("orchard"),asset(name.toLowerCase()),asset("apple")]).filter(Boolean);
}
export function petPortrait(c,name,size){
  const [sheet]=petSheets(name,true);
  if(!sheet?.naturalWidth)return false;
  const [,left,right]=portraits[name];
  const width=right-left,height=sheet.naturalHeight;
  const scale=.96*size/Math.max(width,height);
  c.drawImage(sheet,left,0,width,height,(size-width*scale)/2,(size-height*scale)/2,width*scale,height*scale);
  return true;
}

const ink="#241942",milk="#fff7e8";
function oval(c,x,y,w,h,color,tilt=0){
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function shape(c,color,...points){
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1)){
    if(p.length===2)c.lineTo(...p);
    else c.bezierCurveTo(...p);
  }
  c.fillStyle=color;c.fill();
}
function line(c,color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1))c.lineTo(...p);
  c.stroke();
}
function eye(c,x,y,color=ink){
  oval(c,x,y,5.2,6.6,color);oval(c,x-1,y-2,2,2,"white");oval(c,x+2,y+2,1,1,"#fff8");
}
function bloom(c,x,y,r,color){
  for(let i=0;i<5;i++)oval(c,x+r*Math.cos(i*1.257),y+r*Math.sin(i*1.257),r*.82,r*.82,color);
  oval(c,x,y,r*.72,r*.72,"#ffd544");
}
const coats={
  Love:["#86442c","#51261e","#ff4388"],
  Bernard:["#353449","#1d1b32","#279eff"],
  Joy:["#8995ac","#475370","#ef3493"],
  Winterfred:["#f8fbff","#cad8e8","#148384"],
  Flowers:["#e2a54e","#ae602b","#ffedc3"]
};

// Same rig for portraits and running. Opposite fore and hind legs move together.
function pet(c,name,t){
  const [fur,shade,collar]=coats[name]||coats.Love;
  const cat=name==="Winterfred",fluffy=name==="Bernard",pony=name==="Flowers",joy=name==="Joy";
  const phase=t*12,step=t?Math.sin(phase):0;
  const rump=pony?-43:joy?-26:-32,hip=pony?-39:joy?-22:-31;
  if(!joy){
    const wag=6*Math.sin(phase*.55);
    line(c,pony?collar:fur,pony?15:fluffy?14:8,[rump+8,hip],[rump-10,hip-5],[rump-20,hip+(pony?5:-16)+wag],[rump-22,hip+(pony?22:-32)+wag]);
    if(fluffy)oval(c,rump-22,hip-32+wag,8,9,milk);
  }
  function legs(far){
    for(const d of [-1,1]){
      const x=d*(pony?26:18),s=d*(far?-1:1),swing=step*s;
      const lift=t?Math.max(0,s*Math.cos(phase))*11:0;
      const toe=x+swing*14+(far?-5:3);
      line(c,far?shade:fur,pony?9:12,[x,hip],[x+swing*8-d*4,hip*.5-lift*.45],[toe,-5-lift]);
      oval(c,toe+2,-5-lift,pony?6:8,5,pony?ink:far?"#e0d5d5":milk);
    }
  }
  legs(true);
  c.save();c.translate(0,-Math.abs(step)*4);
  oval(c,0,hip,pony?39:joy?30:34,pony?21:20,fur);
  oval(c,-6,hip-9,19,6,"#ffffff20");
  oval(c,19,hip+1,15,18,milk);
  if(name==="Love")for(let j=0;j<6;j++)oval(c,12+(j%3)*6,hip+6+Math.floor(j/3)*5,1.5,1.5,shade);
  if(pony){
    line(c,fur,25,[19,hip],[25,-70]);
    for(let i=0;i<6;i++)oval(c,10-i*2,-77+i*6,11,7,collar,-.5);
  }else{
    oval(c,24,hip-12,20,7,collar);
    oval(c,30,hip-6,4,5,"#ffd653");
  }
  c.translate(pony?30:25,pony?-78:hip-35);
  c.rotate(step*.045);
  for(const d of [-1,1]){
    if(cat||pony||joy){
      if(joy){
        oval(c,19*d,-19,11,19,shade,d*.26);
        oval(c,19*d,-20,6,13,"#ed9ba2",d*.26);
      }else{
        shape(c,fur,[d*25,-4],[d*24,-34],[d*4,-16]);
        shape(c,"#f49d9b",[d*21,-10],[d*21,-27],[d*10,-15]);
      }
    }else oval(c,d*24,-1,11,22,shade,-d*.31);
  }
  oval(c,0,0,pony?22:26,pony?24:23,fur);
  if(fluffy){
    for(let i=0;i<9;i++)oval(c,-23+i*5.8,-14-6*Math.sin(i*.39),8,8,i===4?milk:fur);
    for(let i=0;i<6;i++)oval(c,-19+i*8,13,9,9,milk);
  }
  if(cat){
    for(const d of [-1,1])line(c,shade,3,[d*9,-18],[d*7,-12]);
  }else if(!joy)oval(c,2,-2,fluffy?7:4,20,milk);
  if(pony)for(let i=-2;i<=2;i++)bloom(c,i*9,-21+i*i,3.6,i%2?"#ca89ff":"#ff83af");
  for(const d of [-1,1]){
    eye(c,3+d*12,-3,cat?"#124658":ink);
    oval(c,3+d*16,6,4,2,"#ff9fa880");
    if(cat)for(const y of [8,12])line(c,"#91a6bb",1.3,[d*13,y],[d*31,y+(y-10)*1.4]);
  }
  oval(c,5,12,pony?17:13,pony?13:10,joy?shade:milk);
  if(pony){for(const d of [-1,1])oval(c,6+d*7,12,2,3,shade);}
  else{
    if(!cat)oval(c,6,19,4,6,"#ff7b99");
    oval(c,6,8,cat?4:6,4,cat?"#ed9382":ink);
    line(c,ink,1.6,[1,14],[6,12],[11,14]);
  }
  c.restore();legs(false);
}

function swim(c,name,t){
  const wave=9*Math.sin(t*5);
  c.translate(0,-42+wave*.4);
  if(name==="Sea turtle"){
    oval(c,-17,13,20,8,"#3dc695",-.55);
    oval(c,11,14,11,23,"#2ba683",.55+wave*.045);
    oval(c,-9,0,39,23,"#ffe687");
    oval(c,-10,-6,36,21,"#157965");
    for(const x of [-30,-11,9])oval(c,x,-8,8,13,"#77cf65",x*.016);
    oval(c,33,0,20,17,"#88e689");eye(c,40,-3);
  }else if(name==="Manta ray"){
    line(c,"#342965",4,[-12,0],[-43,3],[-65,wave]);
    shape(c,"#7965ed",[-37,0],[-7,-11,-1,-39,31,-41+wave],[12,-8,60,-18,49,4],[34,14,18,8,13,39-wave],[-10,33,-3,8,-37,0]);
    oval(c,18,2,29,15,"#b0acff");eye(c,33,0);eye(c,10,0);
  }else if(name==="Clownfish"){
    oval(c,-45,wave*.5,13,20,"#ff6a1b");
    oval(c,0,-20,22,11,"#ff9636");
    oval(c,0,0,44,27,"#ff7827");
    for(const x of [-23,9]){
      oval(c,x,0,9, x<0?23:27,ink,-.11);
      oval(c,x,0,6,x<0?23:27,milk,-.11);
    }
    oval(c,-7,10,14,7,"#ffad2c",-.4+wave*.035);eye(c,29,-4);
  }else{
    shape(c,"#3385da",[-39,2],[-63,-21+wave],[-57,wave],[-67,16+wave]);
    shape(c,"#47c2ff",[-51,3+wave],[-20,-13,-13,-15,-22,-37],[0,-32,0,-23,9,-22],[38,-27,46,-10,46,-4],[71,-3,60,6,43,8],[11,26,-18,7,-51,3+wave]);
    shape(c,"#d1f8ff",[-39,3+wave],[3,-3,23,12,54,4],[37,23,9,16,-39,3+wave]);
    oval(c,4,15,8,19,"#3586db",.73+wave*.025);eye(c,32,-7);
  }
}

export function drawFriend(c,name,x,y,width,time=0){
  c.save();c.translate(x,y);c.scale(width/144,width/144);
  if(swimmers.includes(name))swim(c,name,time);
  else pet(c,name,time);
  c.restore();
}

function fallbackPark(c,w,h,time,t,u){
  const sky=c.createLinearGradient(0,0,0,h*.67);
  sky.addColorStop(0,"#49b7fd");sky.addColorStop(1,"#fffbc4");
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  oval(c,.77*w,.32*h,u*.087,u*.087,"#fff9bc");
  for(let i=0;i<6;i++){
    const x=((i*.31+1.3-t*.012)%1.5-.15)*w,y=(.31+.09*Math.sin(i*4))*h;
    for(let j=-1;j<=1;j++)oval(c,x+j*u*.07,y,u*.09,u*(j?.036:.067),"#ffffffbd");
  }
  c.fillStyle="#97d85c";c.fillRect(0,.6*h,w,.4*h);
  for(let i=0;i<9;i++){
    const x=((i*.19+3-t*.029)%1.52-.26)*w;
    oval(c,x,.65*h,.26*w,h*(.14+.055*Math.cos(i*3)),"#54b980");
  }
  for(let i=0;i<8;i++){
    const x=((i*.22+7-t*.12)%1.76-.26)*w,y=h*(.64+.028*Math.sin(i));
    line(c,"#855144",u*.025,[x,y],[x,y-u*.16]);
    for(let j=-1;j<=1;j++)oval(c,x+j*.046*u,y-u*(j?.15:.22),u*.077,u*.093,j?"#279966":"#54c954");
    oval(c,x-u*.024,y-u*.253,u*.042,u*.037,"#88dd56");
  }
  c.fillStyle="#ffda91";c.fillRect(0,h*.72,w,h*.2);
  c.fillStyle="#edaf69";c.fillRect(0,h*.88,w,h*.04);
  for(let i=0;i<30;i++){
    const x=((i/30+13-time*.27)%1)*w;
    oval(c,x,h*(.76+.1*Math.sin(i*6.9)),u*.016,u*.005,"#eeb571");
    if(i%2===0)bloom(c,x,h*(.95+.032*Math.cos(i)),u*.012,i%4?"#fff":"#ff86aa");
  }
}

export function park(c,w,h,time,name,hint,calm,runner){
  const u=Math.min(w,h),t=calm?0:time;
  const [orchard,poses]=petSheets(name);
  if(orchard?.naturalWidth){
    // Mirror adjacent tiles to keep the horizon and path continuous.
    // Join at the center of each trunk, keeping a single tree at each seam.
    const sourceWidth=orchard.naturalWidth-208;
    const tile=Math.ceil(Math.max(w,sourceWidth*h/orchard.naturalHeight));
    const travel=(tile-w)/2+t*u*.18;
    const start=Math.floor(travel/tile);
    for(let i=start;i<=start+1;i++){
      c.save();
      c.translate(Math.round(i*tile-travel)+(i%2?tile:0),0);
      if(i%2)c.scale(-1,1);
      c.drawImage(orchard,102,0,sourceWidth,orchard.naturalHeight,0,0,tile,h);c.restore();
    }
  }else fallbackPark(c,w,h,time,t,u);
  const size=Math.min(w*.48,h*.51);
  const jump=jumpArc(runner,performance.now());
  oval(c,w*.46,h*.84,size*(.39-.13*jump),size*.043,"#94503162");
  const y=h*.84-u*.21*jump;
  if(poses?.naturalWidth){
    const cell=poses.naturalWidth/2;
    const frame=jump>.12?0:!t||runner?.stopped?1:Math.floor(t*10)%4;
    const base=name==="Flowers"?.855:name==="Bernard"?.81:.835;
    c.drawImage(poses,frame%2*cell,Math.floor(frame/2)*cell,cell,cell,
      w*.46-size/2,y-size*base,size,size);
  }else drawFriend(c,name,w*.46,y,size,t);
  encounter(c,w,h,time,runner);
  if(hint){
    c.font="bold "+Math.min(w*.054,h*.04)+"px sans-serif";
    c.textAlign="center";c.fillStyle=ink;
    const labelWidth=Math.min(c.measureText(hint).width+w*.06,w*.99);
    c.beginPath();c.roundRect((w-labelWidth)/2,h*.37,labelWidth,h*.085,h*.04);
    c.fillStyle="#fffaf0ec";c.fill();c.fillStyle=ink;
    c.fillText(hint,w*.5,h*.425,w*.92);
  }
}

function raccoon(c,x,y,size,hit){
  c.save();c.translate(x,y);c.scale(size/100,size/100);
  c.rotate(hit*.4);
  const sheet=asset("apple");
  if(sheet?.naturalWidth){
    c.drawImage(sheet,0,0,980,sheet.naturalHeight,-53,-96,106,96);
    c.restore();return;
  }
  for(let i=0;i<7;i++)oval(c,15+4*i,-16-i*5,10,10,i%2?ink:"#a4aabc");
  oval(c,0,-23,21,24,"#686885");
  oval(c,0,-21,14,16,milk);
  for(const s of [-1,1]){
    oval(c,12*s,-4,10,5,ink);
    oval(c,21*s,-68,10,13,ink);
    oval(c,21*s,-68,6,8,"#ffa2a4");
  }
  oval(c,0,-49,32,26,"#999bb5");
  for(const s of [-1,1]){
    oval(c,13*s,-48,17,11,ink,-s*.38);
    eye(c,s*12,-49,"#060522");
  }
  oval(c,0,-37,13,9,milk);oval(c,0,-42,6,4,ink);
  c.restore();
}
function apple(c,x,y,r){
  const sheet=asset("apple");
  if(sheet?.naturalWidth){
    c.drawImage(sheet,995,0,sheet.naturalWidth-995,sheet.naturalHeight,x-r*1.35,y-r*1.75,r*2.7,r*3);
    return;
  }
  line(c,"#683727",r*.21,[x,y],[x+r*.12,y-r*1.25]);
  oval(c,x+r*.46,y-r*1.02,r*.52,r*.24,"#54ba3b",-.46);
  for(const d of [-1,1])oval(c,x+d*r*.33,y,r*.7,r*.89,"#fa3049",d*.26);
  oval(c,x-r*.46,y-r*.41,r*.21,r*.13,"#ffdfbc",-.65);
}
function encounter(c,w,h,t,runner){
  const phase=t%5;
  if(phase<.4)return;
  const x=w*(.83+.22*Math.max(0,1.4-phase)),y=h*.83;
  const u=Math.min(w,h);
  const age=t-(runner?.shot??-10);
  const hit=runner?.wave===Math.floor(t/5)?Math.max(0,(age-.43)*2):0;
  if(hit<1)raccoon(c,x+hit*w*.25,y-Math.sin(hit*Math.PI)*u*.21,u*.27,hit);
  if(age>=0&&age<.43){
    const a=age/.43;
    apple(c,w*(.55+.28*a),y-u*(.16+.27*4*a*(1-a)),u*.047);
  }else if(!hit&&phase>=1&&phase<4.45)apple(c,w*.58,y-u*.16,u*.042);
  if(hit>0&&hit<1)for(let i=0;i<7;i++){
    const angle=i*6.28/7;
    bloom(c,x+u*.18*hit*Math.cos(angle),y-u*(.15+.18*hit*Math.sin(angle)),u*.018*(1-hit),"#fff");
  }
}
