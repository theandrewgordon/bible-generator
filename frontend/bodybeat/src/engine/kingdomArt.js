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
    c.save();c.clip();c.globalAlpha=r.level===3||r.secret?.34:.26;
    c.translate(0,top+h*.62);c.scale(1,-1);
    c.drawImage(sky,0,0,sky.naturalWidth,sky.naturalHeight*.62,0,0,w,h*.62);
    c.restore();
  }
  if(!side){
    // Cut each pane into translucent facets. Keep the bevels on the same
    // quadratic depth grid as the curb lights, including partial end panes.
    const phase=(travel*.31%1)*9%1;
    const edge=(p,k)=>[p.x+p.width*k,p.y];
    c.save();c.clip();
    for(let j=-1;j<9;j++){
      const f=(j+phase)/9,near=(j+phase+1)/9;
      const p=project(Math.max(0,f)**2),q=project(near**2);
      if(q.y-p.y<2)continue;
      const mid=project(((Math.max(0,f)+near)*.5)**2);
      for(let i=0;i<6;i++){
        const left=i/3-1,right=left+1/3;
        const A=edge(p,left),B=edge(p,right),C=edge(q,right),D=edge(q,left);
        const center=edge(mid,left+1/6);
        polygon(c,[A,B,center],"#fffbee36");
        polygon(c,[B,C,center],a.shade+"20");
        polygon(c,[D,A,center],"#ffffff1d");
        polygon(c,[C,D,center],a.light+"12");
        const lip=Math.min((q.y-p.y)*.1,h*.006);
        polygon(c,[A,B,[B[0],B[1]+lip],[A[0],A[1]+lip]],"#fffbed88");
      }
      // Paired gilded diamond chains outside the three playable lanes.
      for(const sign of [-1,1]){
        const jewel=(k,span,color)=>polygon(c,[edge(p,sign*k),edge(mid,sign*(k+span)),
          edge(q,sign*k),edge(mid,sign*(k-span))],color);
        jewel(.843,.084,a.shade+"84");
        jewel(.843,.075,a.metal);
        jewel(.843,.06,a.rim);
        jewel(.843,.041,a.light);
        polygon(c,[edge(p,sign*.843),edge(mid,sign*.884),edge(mid,sign*.843)],"#ffffff");
        polygon(c,[edge(q,sign*.843),edge(mid,sign*.802),edge(mid,sign*.843)],a.shade+"52");
      }
    }
    c.restore();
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
    if(!side){
      stripe(.752,.76,a.metal);stripe(.76,.925,a.shade+"24");
      stripe(.312,.318,a.metal);stripe(.338,.345,a.metal);
    }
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

// Follow the same road projection as the herd. Shrink the number of
// chevrons as the gap closes so the last arrow never stacks on another.
export function safeLane(c,project,z,lane,time){
  if(z>=1)return;
  const at=f=>project(z+(1-z)*f,lane);
  const path=Array.from({length:13},(_,i)=>at(i/12));
  const top=path[0].y,bottom=path[12].y,span=bottom-top;
  if(span<1)return;
  const strip=(lo,hi,ink)=>{
    c.beginPath();
    for(const [i,p] of path.entries()){
      const x=p.x+p.width*lo;
      if(i)c.lineTo(x,p.y);else c.moveTo(x,p.y);
    }
    for(let i=12;i>=0;i--){
      const p=path[i];c.lineTo(p.x+p.width*hi,p.y);
    }
    c.closePath();c.fillStyle=ink;c.fill();
  };
  c.save();
  strip(-.196,.196,gradient(c,top,bottom,[[0,"#086585df"],[.43,"#17246bdd"],[1,"#32126aca"]]));
  for(const s of [-1,1]){
    strip(s*.132,s*.19,"#2cf4ff33");
    strip(s*.166,s*.19,"#4effee88");
    strip(s*.18,s*.188,"#e2ffff");
    strip(s*.192,s*.196,"#ffd37e");
  }
  const count=Math.max(1,Math.min(3,Math.round(span/(path[6].width*.135))));
  for(let i=0;i<count;i++){
    const f=(i+.36)/count,p=at(f);
    const pulse=.5+.5*Math.cos(time*4+f*4);
    const w=p.width*.14,h=Math.min(w*.85,Math.max(w*.51,span/count*.24),span/count*.62);
    const x=p.x,y=p.y-h*.47;
    glow(c,x,y+h*.5,Math.min(w,h*1.8),"#41ffef");
    // Gold frame with an ivory crown and split turquoise facets.
    for(const s of [-1,1]){
      const point=(u,v)=>[x+s*w*u,y+h*v];
      const facet=(ink,...points)=>polygon(c,points,ink);
      facet("#151347",point(0,-.08),point(1.1,.5),point(.84,1.16),point(0,.66));
      facet("#ffbf4d",point(0,-.04),point(1.06,.51),point(.82,1.05),point(0,.57));
      facet("#fff7cc",point(0,0),point(1,.54),point(.8,.94),point(0,.48));
      facet("#5edcf7",point(0,.23),point(.94,.56),point(.79,.85),point(0,.43));
      facet("#ffffff",point(0,.025),point(.98,.53),point(0,.24));
      if(w>18){
        const rail=x+s*p.width*.184;
        gleam(c,rail,p.y,h*(.19+.14*pulse),"#ffffff");
      }
    }
    gleam(c,x,y+h*.18,h*(.17+.14*pulse),"#fffde4");
  }
  c.restore();
}

// Draw at the current projection size so the arch stays sharp at the crossing.
// A quadratic with its crown at u=0 shares the same curve with the glints.
export function rainbowJump(c,x,y,size,time,progress){
  c.save();
  c.translate(x,y);c.scale(size,size);
  const crown=u=>-.49+.29*u*u;
  const band=(offset,depth,fill)=>{
    c.beginPath();c.moveTo(-.89,-.2+offset);
    c.quadraticCurveTo(0,-.78+offset,.89,-.2+offset);
    c.lineTo(.89,-.2+offset+depth);
    c.quadraticCurveTo(0,-.78+offset+depth,-.89,-.2+offset+depth);
    c.closePath();c.fillStyle=fill;c.fill();
  };
  const gold=gradient(c,-.54,-.04,[[0,"#fffde0"],[.28,"#ffce4d"],[.53,"#fff8b9"],[.79,"#ee8e25"],[1,"#fff9d0"]]);
  band(-.034,.34,"#54205d");
  band(-.023,.309,gold);
  const colors=["#ff265f","#ff8128","#ffe82d","#39ed98","#1cceff","#4254ff","#ae3cff"];
  colors.forEach((ink,i)=>band(i*.036,.042,ink));
  band(.01,.012,"#ffffffaa");
  band(.237,.019,"#60239488");
  // Gloss catches along the outer curve and rolls toward the cloud banks.
  const sheen=c.createLinearGradient(-.9,0,.9,0);
  for(const [at,color] of [[0,"#45116477"],[.2,"#ffffff05"],[.42,"#ffffff66"],[.6,"#ffffff05"],[.81,"#ffffff44"],[1,"#54124c88"]])sheen.addColorStop(at,color);
  band(0,.252,sheen);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    glow(c,.8,-.12,.36,"#ffe793");
    for(const [cx,cy,r] of [[.78,-.165,.19],[.945,-.105,.15],[.62,-.09,.12],[.83,-.062,.126],[.715,-.065,.097]]){
      const pearl=c.createRadialGradient(cx-r*.22,cy-r*.52,0,cx,cy,r);
      pearl.addColorStop(0,"#fffef5");pearl.addColorStop(.55,"#fff0fa");
      pearl.addColorStop(.85,"#c7cafc");pearl.addColorStop(1,"#897bce");
      c.fillStyle=pearl;c.beginPath();c.ellipse(cx,cy,r,r*.84,0,0,Math.PI*2);c.fill();
    }
    gleam(c,.8,-.34,.115,gold);gleam(c,.8,-.34,.074,"#ffffeb");
    gleam(c,1,-.25,.047,"#fffde4");
    const u=.48+.24*Math.sin(time*2.6+side);
    gleam(c,u*.89,crown(u)-.018,.058,"#ffffff");
    c.restore();
  }
  if(progress>0&&progress<1){
    // Two fronts of light meet at the apex, then scatter into colored sparks.
    const f=Math.min(1,progress*1.65);
    for(const s of [-1,1]){
      const u=s*(1-f)*.84;
      glow(c,.89*u,crown(u)+.09,.24*(1-progress),"#fffdbd");
      for(let i=0;i<7;i++){
        const v=u+s*progress*(.12+i*.09);
        const cy=crown(v)-Math.sin(progress*Math.PI)*(.12+.14*(i%3));
        glow(c,v*.89,cy,.11*(1-progress),colors[i]);
        gleam(c,v*.89,cy,.067*(1-progress),"#ffffff");
      }
    }
  }
  c.restore();
}
