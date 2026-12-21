// The road, inlays and bridge lights use the rider's projection, including
// banking and jump height. All distances across the track are half-widths.
const styles=[
  {lanes:["#f44788","#ff7988","#ffac76","#ffcd82","#ee83c6","#ad60dd"],rim:"#d83068",metal:"#ffdf88",light:"#ffebac",shade:"#661442",mist:"#ffcdad"},
  {lanes:["#166aaa","#17b5c4","#23d7b1","#7ce3b4","#27c3c5","#3584d1"],rim:"#09607b",metal:"#ffd581",light:"#dffff2",shade:"#012e58",mist:"#d9fff1"},
  {lanes:["#655ddb","#698bf2","#6fcffd","#93f8ff","#69b6ff","#a784ed"],rim:"#525ac8",metal:"#d5faff",light:"#dbffff",shade:"#222381",mist:"#d8faff"},
  {lanes:["#4a278f","#734acc","#473296","#2f3486","#455cc0","#456fc8"],rim:"#441974",metal:"#ffc562",light:"#ffe9a4",shade:"#15093e",mist:"#d7adff"},
  {lanes:["#ff4587","#ffa746","#ffe95e","#4debb9","#48b5ff","#986af9"],rim:"#753caa",metal:"#ffdb70",light:"#fff9c9",shade:"#351459",mist:"#ffecdc"}
];
const skyway={...styles[3],lanes:["#bc4ada","#885bf1","#5266d3","#3686c4","#38bac5","#6befd0"],metal:"#89ffef",light:"#9fffff"};
function theme(r){return r.secret?skyway:styles[r.level]||styles[4];}
function gradient(c,y,end,stops){
  const g=c.createLinearGradient(0,y,0,end);
  for(const [p,color] of stops)g.addColorStop(p,color);
  return g;
}
function polygon(c,points,fill){
  c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
  c.closePath();c.fillStyle=fill;c.fill();
}
export function gleam(c,x,y,s,color){
  polygon(c,[[x,y-s],[x+s*.18,y-s*.15],[x+s*.8,y],[x+s*.18,y+s*.15],
    [x,y+s],[x-s*.18,y+s*.15],[x-s*.8,y],[x-s*.18,y-s*.15]],color);
}
export function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+"bb");g.addColorStop(.45,color+"55");g.addColorStop(1,color+"00");
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
export function atmosphere(c,w,h,r,t,side,sprite){
  const a=theme(r),level=r.secret?3:r.level;
  const horizon=h*(side?.78:.47);
  c.fillStyle=gradient(c,0,h,[[0,a.shade+"20"],[.28,a.light+"00"],[horizon/h,a.mist+"52"],[.85,a.shade+"00"],[1,a.shade+"52"]]);
  c.fillRect(0,0,w,h);
  if(level===1||level===2){
    for(let i=0;i<4;i++){
      const x=w*(.18+.08*i+.03*Math.sin(t*.34));
      polygon(c,[[x,0],[x+w*.04,0],[x-w*.19,horizon],[x-w*.32,horizon]],
        gradient(c,0,horizon,[[0,"#fffdd832"],[1,"#ffffff00"]]));
    }
  }
  // Windblown petals, spray, snow or starlight. Leave the cue area clear.
  for(let i=0;i<32;i++){
    const phase=(i*.618+t*(.07+.015*(i%4)))%1;
    const x=w*((.337*i+.08*Math.sin(i+phase*5)+1)%1);
    const y=h*(level===1?1-phase:phase);
    if(x>w*.31&&x<w*.69&&y<h*.76)continue;
    const size=Math.min(w,h)*(.0025+.007*(i%5)/4)*Math.sin(phase*Math.PI);
    if(level===0){
      c.beginPath();c.ellipse(x,y,size*1.5,size*.65,i+phase*9,0,Math.PI*2);
      c.fillStyle=i%2?"#ff99ceeb":"#ffededda";c.fill();
    }else gleam(c,x,y,size*1.6,i%2?a.light:"#ffffffda");
  }
  if(!side)return;
  for(let i=0;i<6;i++){
    const near=i>=3;
    const f=(i/3+t*(near?.19:.075))%1;
    const size=Math.min(w,h)*(near?.32:.145);
    c.save();c.globalAlpha=near?.94:.56;
    sprite(c,"realm",level==null?9:level*2+i%2,w*1.22*(1-f)-w*.11,h*(near?.785:.65)+size*.12,size);
    c.restore();
  }
}

export function bridge(c,w,h,r,project,calm,side=false,sky){
  const a=theme(r),travel=calm?0:r.travel;
  const path=side?null:Array.from({length:33},(_,i)=>project(i/32));
  const top=side?h*.78:path[0].y;
  const band=(lo,hi,color)=>{
    if(side){
      c.fillStyle=color;c.fillRect(0,top+(1+lo)*h*.11,w,(hi-lo)*h*.11+.45);
      return;
    }
    c.beginPath();
    c.moveTo(path[0].x+lo*path[0].width,top);
    for(let i=1;i<path.length;i++){
      const p=path[i];c.lineTo(p.x+lo*p.width,p.y);
    }
    for(let i=path.length-1;i>=0;i--){
      const p=path[i];c.lineTo(p.x+hi*p.width,p.y);
    }
    c.closePath();c.fillStyle=color;c.fill();
  };
  band(-1.05,1.05,a.shade);
  band(-1.036,1.036,a.metal);
  band(-1.014,1.014,a.rim);
  for(let i=0;i<6;i++)band(i/3-1,(i+1)/3-1+.002,a.lanes[i]);
  band(-1,1,gradient(c,top,h,[[0,a.mist+"f0"],[.18,a.light+"38"],[.4,"#ffffff06"],[.75,a.shade+"24"],[1,a.shade+"83"]]));
  if(!side&&sky?.naturalWidth){
    // Reflect the sky only on the glass track. The track outline stays
    // attached to the projected bends when the rider leans or takes off.
    c.save();c.clip();c.globalAlpha=r.level===3||r.secret?.29:.19;
    c.translate(0,top);c.scale(1,-1);
    c.drawImage(sky,0,0,sky.naturalWidth,sky.naturalHeight*.62,0,0,w,h*.62);
    c.restore();
  }
  if(!side){
    // Bevel the glass panels with a fine highlight along the leading lip.
    for(let j=0;j<10;j++){
      const f=(j/10+travel*.31)%1,z=f*f;
      const p=project(z),d=h*(.0006+z*.003);
      const l=p.x-p.width*.99,b=p.x+p.width*.99;
      polygon(c,[[l,p.y],[b,p.y],[b,p.y+d],[l,p.y+d]],a.shade+"37");
      polygon(c,[[l,p.y+d],[b,p.y+d],[b,p.y+2*d],[l,p.y+2*d]],"#fffbed4a");
    }
    for(let i=0;i<6;i++){
      const k=i/3-1;
      band(k+.003,k+.026,"#ffffff30");
      band(k+.26,k+.332,a.shade+"16");
    }
  }
  for(const s of [-1,1]){
    const stripe=(l,r,color)=>band(s<0?-r:l,s<0?-l:r,color);
    stripe(.928,.952,a.metal);stripe(.921,.93,a.shade);
    stripe(.94,.99,"#ffffff68");stripe(.984,.997,"#fffde7");
    stripe(.313,.351,a.shade+"4d");stripe(.321,.337,"#fffdeaba");
    stripe(.36,.42,"#ffffff18");stripe(.87,.91,"#ffffff38");
  }
  // Receding jewels set into the curb. Details move with road speed.
  for(let i=0;i<18;i++){
    const f=(i/18+travel*.31)%1,z=f*f;
    if(side){
      const x=(1-f)*w;
      polygon(c,[[x,top],[x+w*.026,top],[x-w*.03,h],[x-w*.056,h]],"#ffffff20");
      gleam(c,x,top,h*.016,a.light);
      continue;
    }
    const p=project(z);
    for(const s of [-1,1]){
      const x=p.x+s*p.width*1.02,y=p.y,sz=Math.min(p.width*.072,h*(.004+z*.036));
      const dx=p.width*s;
      if(a===styles[0]){
        polygon(c,[[x,y],[x-.075*dx,y],[x-.052*dx,y+sz],[x+.019*dx,y+sz]],a.rim);
      }else if(a===styles[2]){
        polygon(c,[[x,y],[x-dx*.3,y+sz],[x-dx*.15,y-sz*1.4]],"#d1ffff55");
        polygon(c,[[x-dx*.3,y+sz],[x-dx*.15,y-sz*1.4],[x-dx*.48,y]],"#535bc732");
      }else if(a===styles[1]){
        for(let j=0;j<3;j++){
          const k=x-dx*(.12+.54*((i*.27+j*.32)%1));
          polygon(c,[[k,y],[k+sz*2,y+sz*.2],[k+sz*4,y],[k+sz*2,y-sz*.08]],"#e8fffe75");
        }
      }else gleam(c,x-dx*(.17+.58*(i*.61%1)),y,sz*.67,a.light);
      if(i%3)continue;
      polygon(c,[[x-sz*.64,y],[x-sz*.43,y-sz*1.75],[x+sz*.43,y-sz*1.75],[x+sz*.64,y]],a.rim);
      polygon(c,[[x-sz*.6,y-sz],[x,y-sz*2.72],[x+sz*.6,y-sz],[x,y-sz*.56]],a.metal);
      glow(c,x,y-sz*1.7,sz*2.45,a.light);
      gleam(c,x,y-sz*1.7,sz*1.13,"#ffffff");
    }
  }
}
