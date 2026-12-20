// Cache the feathered scenery for the current world. Keep the player's face and hands clear.
const art={};
let backdrop;
export function drawSet(ctx,w,h,id){
  if(typeof Image==="undefined")return;
  const src=id===5?"ride":"worlds";
  if(!art[src]){
    const image=new Image();
    image.src="/static/labs/bodybeat/art/"+src+".jpg";
    art[src]=image;
  }
  const image=art[src];
  if(!image.naturalWidth)return;
  if(backdrop?.id!==id){
    const layer=document.createElement("canvas");
    layer.width=1280;layer.height=720;
    const c=layer.getContext("2d");
    const sw=image.naturalWidth/(id===5?1:2),sh=image.naturalHeight/(id===5?1:3);
    const i=id===5?0:id+1;
    c.drawImage(image,sw*(i%2)+3,sh*Math.floor(i/2)+3,sw-6,sh-6,0,0,1280,720);
    c.globalCompositeOperation="destination-in";
    const mask=c.createLinearGradient(0,0,1280,0);
    for(const [x,a] of [[0,.92],[.13,.63],[.32,.21],[.5,.16],[.68,.21],[.87,.63],[1,.92]])
      mask.addColorStop(x,"rgba(0,0,0,"+a+")");
    c.fillStyle=mask;c.fillRect(0,0,1280,720);
    backdrop={id,layer};
  }
  ctx.drawImage(backdrop.layer,0,0,w,h);
}
export function danceLights(ctx,w,h,time,pulse,calm){
  ctx.save();
  ctx.globalCompositeOperation="screen";
  for(let side=0;side<2;side++){
    ctx.save();
    if(side){ctx.translate(w,0);ctx.scale(-1,1);}
    const color=side?"#ff449f":"#32edff";
    const wash=ctx.createLinearGradient(0,0,w*.28,0);
    wash.addColorStop(0,color+"77");wash.addColorStop(1,color+"00");
    ctx.fillStyle=wash;ctx.fillRect(0,0,w*.28,h);
    if(!calm){
      ctx.fillStyle=color+"32";
      const x=w*(.25+.18*Math.sin(time*1.4));
      ctx.beginPath();ctx.moveTo(.06*w,0);ctx.lineTo(x,h);ctx.lineTo(x+.18*w,h);ctx.closePath();ctx.fill();
      ctx.fillStyle=color;
      for(let i=0;i<17;i++){
        const height=.012+(.03+.048*pulse)*(.5+.5*Math.cos(i*.63-time*5));
        ctx.fillRect(i*w*.016,h*(1-height),w*.011,h*height);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

const rainbow=["#ff589e","#ffb743","#fff9a4","#53ffc7","#6cefff","#a07cff"];
export function trail(c,t){
  for(let i=0;i<6;i++){
    const x=i-3;
    c.fillStyle=rainbow[i]+"9c";c.beginPath();
    c.moveTo(.5+x*.038,.56);c.lineTo(.5+(x+1)*.038,.56);
    c.lineTo(.5+(x+1)*.17,1);c.lineTo(.5+x*.17,1);c.fill();
  }
  for(let i=0;i<26;i++){
    const z=((i/26+t*.57)%1)**2;
    star(c,.5+(i%2?-1:1)*(.13+.36*z),.55+.44*z,.004+.017*z);
  }
}
export function star(c,x,y,r){
  c.fillStyle="#fff498";c.strokeStyle="#fa9b30";c.lineWidth=r*.1;
  c.beginPath();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,scale=i%2?.45:1;
    c.lineTo(x+r*scale*Math.sin(a),y-r*scale*1.3*Math.cos(a));
  }
  c.closePath();c.fill();c.stroke();
}
export function unicorn(c,x,t,jump,calm){
  const lift=jump>0&&jump<.82?Math.sin(jump*Math.PI/.82):0;
  c.save();
  c.translate(x,.96+(calm?0:.016*Math.sin(t*12)-lift*.13));
  c.rotate((x-.5)*.32);
  c.lineJoin="round";c.lineWidth=.006;c.strokeStyle="#69378c";
  for(const d of [-1,1]){
    c.fillStyle="#fff2ff";c.beginPath();c.moveTo(d*.035,-.09);
    c.quadraticCurveTo(d*.055,-.21,d*.104,-.225);
    c.quadraticCurveTo(d*.11,-.089,d*.072,-.055);c.closePath();c.fill();c.stroke();
    c.fillStyle="#ff99cf";c.beginPath();c.moveTo(d*.065,-.11);
    c.lineTo(d*.095,-.193);c.lineTo(d*.084,-.102);c.fill();
    c.strokeStyle="#ffe29a";c.lineWidth=.012;c.beginPath();c.moveTo(d*.089,-.055);
    c.quadraticCurveTo(d*.17,.04,d*.26,.09);c.stroke();
    c.strokeStyle="#69378c";c.lineWidth=.006;
  }
  c.fillStyle="#fff";c.beginPath();c.ellipse(0,.026,.105,.16,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle="#ffe389";c.beginPath();c.moveTo(-.025,-.117);c.lineTo(0,-.315);c.lineTo(.025,-.117);c.fill();c.stroke();
  for(let i=0;i<4;i++){
    c.lineWidth=.006;c.strokeStyle="#e79838";c.beginPath();c.moveTo(-.018+i*.003,-.13-i*.035);c.lineTo(.018-i*.003,-.157-i*.035);c.stroke();
  }
  for(let i=0;i<6;i++){
    c.strokeStyle=rainbow[i];c.lineWidth=.021;c.beginPath();
    c.moveTo((i-3)*.012,-.105);c.quadraticCurveTo(.02+(i-3)*.017,-.05,(i-3)*.019+.018*Math.sin(t*6),.12);c.stroke();
  }
  if(lift>0)star(c,0,-.32,.028);
  c.restore();
}
