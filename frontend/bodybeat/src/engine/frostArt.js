// Paint the expensive facets once per camera size. Only the glints change.
let frame;

function polygon(c,fill,...xy){
  c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();
}

function flake(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/40,r/40);
  c.lineCap=c.lineJoin="round";
  c.beginPath();
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3,cos=Math.cos(angle),sin=Math.sin(angle);
    const point=(u,v)=>[u*cos-v*sin,u*sin+v*cos];
    c.moveTo(0,0);c.lineTo(...point(0,-39));
    c.moveTo(...point(-9,-32));c.lineTo(...point(0,-24));c.lineTo(...point(9,-32));
    c.moveTo(...point(-6,-22));c.lineTo(...point(0,-16));c.lineTo(...point(6,-22));
    c.moveTo(...point(0,-12));c.lineTo(...point(10.39,-6));
  }
  for(const [width,color] of [[7,"#16428a"],[5,"#66dfff"],[2.6,"#ffffff"]]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  polygon(c,"#64fcff",0,-9,8,0,0,9,-8,0);
  polygon(c,"white",0,-9,0,0,-8,0);
  polygon(c,"#4068dc",0,0,8,0,0,9);
  c.restore();
}

function crystal(c,x,y,angle,length,width){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(width,length);
  polygon(c,"#293aab",-1,0,-.88,.72,0,1,1,.69,.92,0);
  polygon(c,"#5695ee",-1,0,-.88,.72,-.2,.61,.14,0);
  polygon(c,"#90faff",-.2,.61,.14,0,.92,0,1,.69);
  polygon(c,"#327cdd",.14,0,.92,0,1,.69);
  polygon(c,"#d7ffff",-.88,.72,0,1,-.2,.61);
  polygon(c,"#66cfff",-.2,.61,0,1,1,.69);
  polygon(c,"white",-.88,.72,0,1,-.69,.71,-.2,.61);
  polygon(c,"#f2ffff",1,.69,0,1,.89,.68,.77,.13);
  polygon(c,"#b5fcff",-1,0,-.88,.72,-.71,.68);
  c.restore();
}

function shelf(c,width,seed){
  let n=seed;
  const random=()=> (n=n*16807%2147483647)/2147483647;
  const wash=c.createLinearGradient(0,0,0,68);
  wash.addColorStop(0,"#4066f9dc");wash.addColorStop(.4,"#58deff50");wash.addColorStop(1,"#84ffff00");
  c.fillStyle=wash;c.fillRect(0,0,width,68);
  for(let x=0;x<width;){
    const span=14+random()*36,depth=8+random()**3*30;
    polygon(c,"#95ecffae",x,0,x+span*.6,depth,x+span+12,0);
    polygon(c,"#e6ffff",x,0,x+span*.6,depth,x+span*.18,0);
    x+=span;
  }
  for(let i=0;i<width/7;i++){
    const x=random()*width,y=7+random()**2*49,r=.5+random()**3*2;
    polygon(c,"#e1ffffc0",x-r,y,x,y-r,x+r,y,x,y+r);
  }
  c.fillStyle="#edffff";c.fillRect(0,0,width,3);
}

export function paintFrost(c,w,h){
  const unit=Math.min(w,h)/600, width=w/unit,height=h/unit;
  c.save();c.scale(unit,unit);
  for(let i=0;i<4;i++){
    c.save();c.translate(i===1||i===2?width:0,i>=2?height:0);
    c.rotate(i*Math.PI/2);
    shelf(c,i%2?height:width,43+i*23);
    c.restore();
  }
  for(const sx of [1,-1])for(const sy of [1,-1]){
    c.save();c.translate(sx<0?width:0,sy<0?height:0);c.scale(sx,sy);
    polygon(c,"#273b95",0,0,168,0,72,61,0,144);
    for(const [x,y,a,len,r] of [[9,80,-.22,61,10],[30,1,-.24,119,16],
      [90,5,-1.28,85,12],[58,4,-.99,92,17],[0,0,-.77,118,26],
      [4,34,-.47,68,12],[36,2,-1.28,73,12]]){
      crystal(c,x,y,a,len,r);
    }
    flake(c,48,48,39);
    flake(c,28,164,14);
    flake(c,202,22,10);
    c.restore();
  }
  c.restore();
}

export function drawFrost(c,w,h,time,calm){
  if(w<=0||h<=0)return;
  if(typeof document==="undefined"){
    paintFrost(c,w,h);
  }else{
    if(!frame || frame.width!==w || frame.height!==h){
      frame=document.createElement("canvas");
      frame.width=w;frame.height=h;
      paintFrost(frame.getContext("2d"),w,h);
    }
    c.drawImage(frame,0,0);
  }
  const unit=Math.min(w,h)/600;
  for(const sx of [1,-1])for(const sy of [1,-1]){
    c.save();c.translate(sx<0?w:0,sy<0?h:0);c.scale(unit*sx,unit*sy);
    for(const [x,y,r] of [[86,74,11],[52,117,7],[138,36,8],[17,202,5],[239,24,6]]){
      const s=r*(calm?1:.8+.35*Math.sin(time*3+x+sx+sy*2));
      polygon(c,"#fff",x-s,y,x-s*.18,y-s*.18,x,y-s*1.45,x+s*.18,y-s*.18,
        x+s,y,x+s*.18,y+s*.18,x,y+s*1.45,x-s*.18,y+s*.18);
    }
    c.restore();
  }
}
