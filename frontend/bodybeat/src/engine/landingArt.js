import {glow,gleam} from "./kingdomArt.js";

// Draw in rider units. Sampling the race clock keeps the splash in sync
// across split screens and prevents particles advancing during a pause.
export function landingArt(c,r,x,y,size,colors,calm){
  const t=(r.clock-r.landing)/.56;
  if(calm||!(t>=0&&t<1)||r.airUntil>r.clock)return;
  c.save();
  c.translate(x,y);
  c.scale(size,size);
  const fade=1-t*t;
  const spread=1-(1-t)**3;
  c.globalAlpha=fade;
  c.save();
  c.scale(1,.19);
  glow(c,0,0,.34+.42*spread,colors[1]);
  for(let i=0;i<2;i++){
    const radius=.13+(.93-.27*i)*spread;
    c.beginPath();c.arc(0,0,radius,0,2*Math.PI);
    for(const [width,color,alpha] of [[.11,colors[0],.36],[.053,colors[1],.92],[.019,"#fffce3",1]]){
      c.lineWidth=width*(1-t);
      c.strokeStyle=color;c.globalAlpha=alpha*fade;c.stroke();
    }
  }
  c.restore();
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const ink=i=>colors[(i+(side>0?3:0))%colors.length];
    // Ballistic paths with short tapered tails. Stagger the launch so
    // the first glints appear at contact and the last fall into the ring.
    for(let i=0;i<15;i++){
      const seed=(i*.618+side*.07+1)%1;
      const u=(t-.15*seed)/(.61+.23*seed);
      if(u<=0||u>=1)continue;
      const reach=.35+.81*((i*7)%15)/14;
      const height=.1+.39*seed;
      const px=f=>.09+reach*f;
      const py=f=>-4*height*f*(1-f);
      const a=px(u),b=py(u),tail=Math.max(0,u-.19);
      const s=(i%3===0?.066:.026)*Math.sin(u*Math.PI)**.55;
      c.globalAlpha=fade;
      if(i%3===0){
        const g=c.createLinearGradient(px(tail),py(tail),a,b);
        g.addColorStop(0,ink(i)+"00");g.addColorStop(.72,ink(i));g.addColorStop(1,"#fffde0");
        c.beginPath();c.moveTo(px(tail),py(tail));
        const mid=(u+tail)/2;
        const control=2*py(mid)-(py(tail)+b)/2;
        c.quadraticCurveTo(px(mid),control-s*.15,a,b-s*.28);
        c.lineTo(a,b+s*.28);
        c.quadraticCurveTo(px(mid),control+s*.15,px(tail),py(tail));
        c.fillStyle=g;c.fill();
        glow(c,a,b,s*2.9,ink(i+1));
        c.save();c.translate(a,b);c.rotate(u*3+seed);
        c.beginPath();c.moveTo(0,-s);c.lineTo(s*.58,0);c.lineTo(0,s);c.lineTo(-s*.58,0);c.closePath();
        c.fillStyle=ink(i);c.fill();c.lineWidth=.004;c.strokeStyle="#fff4c3";c.stroke();
        c.beginPath();c.moveTo(0,-s);c.lineTo(s*.58,0);c.lineTo(0,s*.18);c.closePath();
        c.fillStyle="#ffffffdc";c.fill();
        c.restore();
      }else{
        glow(c,a,b,s*3,ink(i));
        gleam(c,a,b,s*1.4,"#ffffea");
      }
    }
    gleam(c,.11+.86*spread,-.01,.084*fade,"#fffceb");
    c.restore();
  }
  c.restore();
}
