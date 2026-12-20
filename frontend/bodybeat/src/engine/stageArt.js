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
