// Original vector scenery in normalized stage coordinates.
export function scenery(c,id,t,calm,progress){
  c.save();
  const wave=calm?0:Math.sin(t*3);
  const drift=calm?0:t;
  const oval=(x,y,a,b,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
  };
  const poly=(color,...points)=>{
    c.fillStyle=color;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fill();
  };
  const ground=["","#ed46216b","#16634973","#0ed3ec66","#272c8a88"][id];
  c.fillStyle=ground;c.fillRect(0,.64,1,.36);
  if(id===1){
    // Caldera, flowing magma and rising sparks.
    poly("#441337",[0,.64],[.08,.21],[.19,.21],[.34,.64]);
    poly("#ff7028",[.052,.36],[.08,.21],[.19,.21],[.29,.49],[.178,.295],[.16,.49],[.115,.27]);
    oval(.135,.21,.06,.022,"#ffe453");
    for(let k=0;k<21;k++){
      const p=(k*.671+drift*.71)%1;
      oval(.135+Math.sin(k*32)*p*.12,.206-p*(1-p)*.72,.005,.009,k%2?"#ff8b21":"#fff38d");
    }
    for(let k=0;k<7;k++){
      const p=(k/7+drift*.38)%1;
      oval(.5+Math.sin(k*64)*.44,.65+p*.36,.03+p*.06,.005+p*.012,"#ffb12a");
    }
  }else if(id===2){
    for(let k=0;k<8;k++){
      const x=k%2?.95:.05,y=(k*.24+drift*.18)%1;
      poly("#165340",[x-.15,y],[x+.15,y-.11],[x,y+.11]);
    }
    // A pursuing dinosaur closes the distance as the trail ends.
    c.translate(.835+.018*wave,.4+.024*wave);
    const s=.72+.45*progress;c.scale(s,s);
    poly("#194732",[.06,.03],[.18,-.11],[.15,.16],[.03,.25]);
    for(let i=0;i<4;i++)poly("#ffc955",[i*.04-.055,-.08],[i*.04-.035,-.178],[i*.04-.012,-.08]);
    oval(.025,0,.108,.135,"#79c84c");oval(-.058,.038,.096,.083,"#a1ec64");
    oval(-.014,-.05,.036,.052,"#fffde0");oval(-.025,-.048,.017,.032,"#251638");
    oval(-.116,.022,.009,.011,"#154a31");
    oval(-.041,.088,.084,.022+.012*wave,"#572045");
    for(let i=0;i<4;i++)poly("white",[-.108+.036*i,.069],[-.082+.036*i,.069],[-.098+.036*i,.096]);
  }else if(id===3){
    oval(.8,.24,.077,.108,"#ffe087");
    oval(.835,.632,.168,.052,"#ffc566");
    poly("#8a472a",[.82,.63],[.87,.23],[.89,.23],[.86,.63]);
    for(let i=-2;i<=2;i++)poly("#36b36d",[.875,.255],[.875+i*.048,.13+Math.abs(i)*.045],[.875+i*.083,.36+.02*wave]);
    c.translate(.13,.53+wave*.018);
    poly("#8a4427",[-.11,0],[.11,0],[.065,.095],[-.062,.095]);
    c.fillStyle="#763f27";c.fillRect(-.005,-.27,.01,.28);
    poly("#fff9cf",[.008,-.266],[.094,-.025],[.008,-.025]);
    poly("#ff625f",[-.01,-.212],[-.084,-.025],[-.01,-.025]);
  }else if(id===4){
    for(let k=0;k<16;k++){
      const x=.5+.45*Math.sin(94*k),y=1-(k*.45+drift*.14)%1;
      oval(x,y,.012,.018,"#99ffff6b");oval(x-.005,y-.006,.003,.005,"white");
    }
    for(const x of [.11,.87]){
      const y=.4+.07*Math.sin(x*65+drift*2);
      for(let j=-2;j<=2;j++){
        c.beginPath();c.moveTo(x+.026*j,y);c.quadraticCurveTo(x+.034*j+.04*wave,y+.08,x+.03*j,y+.17);
        c.strokeStyle="#ff97eb";c.lineWidth=.009;c.stroke();
      }
      oval(x,y,.088,.094,"#d881ff");oval(x,y+.036,.092,.041,"#ffaff4");
      for(const d of [-1,1])oval(x+d*.026,y,.01,.018,"#191745");
    }
  }
  c.restore();
}
export function token(ctx,id,x,y){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle=["","#ffe66e","#fff7c6","#ffcf32","#e0ffff"][id];
  ctx.strokeStyle=["","#ef5831","#44b476","#da781c","#92aaff"][id];ctx.lineWidth=.008;
  ctx.beginPath();
  if(id===1){ctx.moveTo(0,-.072);ctx.lineTo(.043,-.014);ctx.lineTo(0,.07);ctx.lineTo(-.043,-.014);ctx.closePath();}
  else ctx.ellipse(0,0,.044,id===2?.076:.06,0,0,Math.PI*2);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=id===2?"#46af74":"#fff";ctx.fillRect(-.018,-.033,.014,.023);
  if(id===2)ctx.fillRect(.008,.01,.018,.025);
  ctx.restore();
}
