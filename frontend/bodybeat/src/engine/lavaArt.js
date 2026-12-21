// A tile of basalt plates. Cut each plate along the bisectors between
// nearby seeds so adjacent edges fit together like fractured rock.
let crust;
function rockTile(){
  if(crust) return crust;
  const tile=document.createElement("canvas");
  tile.width=1024;
  tile.height=256;
  const c=tile.getContext("2d");
  let seed=151;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const seeds=[];
  for(let row=0;row<6;row++){
    const count=22-row*3;
    for(let i=0;i<count;i++) seeds.push([(i+random()*.85)*1024/count,8+row*row*9+random()*(9+row*5)]);
  }
  const neighbors=[-1024,0,1024].flatMap(dx=>seeds.map(([x,y])=>[x+dx,y]));
  for(const [x,y] of seeds){
    let points=[[-300,-300],[300,-300],[300,300],[-300,300]];
    for(const [u,v] of neighbors){
      const a=u-x,b=(v-y)*2,limit=(a*a+b*b)/2;
      if(!limit||limit>180000) continue;
      const cut=[];
      let [px,py]=points.at(-1),prev=a*px+b*py-limit;
      for(const [qx,qy] of points){
        const next=a*qx+b*qy-limit;
        if((prev>0)!==(next>0)){
          const f=prev/(prev-next);
          cut.push([px+f*(qx-px),py+f*(qy-py)]);
        }
        if(next<=0) cut.push([qx,qy]);
        px=qx;py=qy;prev=next;
      }
      points=cut;
    }
    const scale=.69+random()*.26;
    const shade=random();
    const facets=points.map(()=>random());
    for(const dx of [-1024,0,1024]){
      if(x+dx < -300 || x+dx>1324) continue;
      c.save();c.translate(x+dx,y);c.scale(scale,scale*.5);
      const polygon=(path,color)=>{
        c.beginPath();for(const p of path)c.lineTo(...p);
        c.closePath();c.fillStyle=color;c.fill();
      };
      polygon(points,"#ff5513");
      c.scale(.91,.91);
      polygon(points,"#8b1d24");
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length];
        polygon([[0,0],p,q],facets[i]<.33?"#ce3019":facets[i]<.65?"#63142a":"#a52022");
      });
      c.translate(0,-3);c.scale(.86,.83);
      polygon(points,shade<.35?"#4c1326":"#2b1022");
      points.forEach((p,i)=>{
        if(facets[i]>.48) polygon([[0,0],p,points[(i+1)%points.length]],"#ff55211c");
      });
      c.restore();
    }
  }
  crust=tile;
  return tile;
}

export function moltenFloor(c,w,h,top,mode,theme,time,calm){
  const t=calm?0:time;
  const depth=h*.24;
  const k=depth/200;
  c.save();
  c.translate(0,top);
  const wash=(from,to,colors)=>{
    const g=c.createLinearGradient(0,from,0,to);
    colors.forEach(([offset,color])=>g.addColorStop(offset,color));
    c.fillStyle=g;c.fillRect(0,from,w,to-from);
  };
  wash(-depth*.44,0,[[0,"#ff390000"],[.78,"#ff480035"],[1,"#ffad3077"]]);
  wash(0,depth,[[0,"#fffdd5"],[.08,"#ff9b14"],[.29,"#ff4204"],[.65,"#ffbf19"],[1,"#ff5010"]]);
  const width=depth*4;
  const tile=rockTile();
  for(let x=-(t*19*k%width);x<w;x+=width) c.drawImage(tile,x,0,width+.5,depth);
  wash(0,depth,[[0,"#fff799"],[.065,"#ff840adc"],[.34,"#ff35002a"],[1,"#2b001229"]]);
  // Keep the leading edge aligned with the foot test.
  c.fillStyle="#fffdda";c.fillRect(0,0,w,3*k);
  for(let i=0;i<52;i++){
    const x=w*((i*.618034+t*.014)%1);
    const y=depth*(.03+.31*((i*.38273)%1)) + k*3*Math.sin(i+t*3);
    c.fillStyle=i%3?"#ffcb32ad":"#fff79a";
    c.beginPath();c.ellipse(x,y,k*(6+i%17),k*(1+i%3),0,0,2*Math.PI);c.fill();
  }
  if(!calm) for(let i=0;i<58;i++){
    const age=(i*.73+t*(.52+i%7*.08))%1;
    const x=w*(i*.618034%1)+Math.sin(t*3+i)*k*13;
    const y=-depth*age*(.15+i%9*.055);
    const r=k*(1+i%4)*Math.sin(age*Math.PI);
    c.fillStyle="#ff550059";c.beginPath();c.arc(x,y,2*r,0,7);c.fill();
    c.fillStyle=i%2?"#fff298":"#ffad35";c.beginPath();c.ellipse(x,y,r*.65,r*1.55,.34,0,7);c.fill();
  }
  const text=(mode==="hands"?theme.floorTextHands:theme.floorTextFull).replaceAll("🔥","").trim();
  const size=Math.max(13,Math.min(32,h*.033,w*.043));
  c.font="900 "+size+"px system-ui,sans-serif";
  c.textAlign="center";c.textBaseline="middle";
  const half=Math.min(w*.48,c.measureText(text).width/2+size*1.9);
  c.translate(w/2,size*1.6);
  c.beginPath();
  for(const side of [-1,1]){
    c.lineTo(side*(half-size*.7),side*size);
    c.lineTo(side*half,0);
    c.lineTo(side*(half-size*.7),-side*size);
  }
  c.closePath();c.fillStyle="#280d22f5";c.fill();
  c.strokeStyle="#ffda70";c.lineWidth=size*.1;c.stroke();
  c.fillStyle="#fff";
  c.fillText(text,0,0,half*2-size*3);
  for(const side of [-1,1]){
    const x=side*(half-size);
    c.beginPath();c.moveTo(x-size*.35,2);c.lineTo(x,-size*.26);c.lineTo(x+size*.35,2);
    c.stroke();
  }
  c.restore();
}
